import { avatars, times, maxWrongWait, answeredWrong, validate, gameLengths, gameQuestions } from './rules.js'
import { newCafe, openCafe } from './cafe.js'
import { lockVault } from './cyber.js'
import { canPlay } from './library.js'
import { stepOf } from './arcade.js'
import { startPlayer, clearAnswer, revealAnswer, publicPlayer, playTurn } from './modes.js'

const token = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), n=>n.toString(16).padStart(2,'0')).join('')
const randomInt = (min,max) => min+Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/2**32*(max-min))
function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status })
}

function addPlayer(room, key, { name, avatar }) {
  if(room.gameMode==='cyber')check(room.players.size<2,'Cyber Hack has two players already.')
  check(typeof name === 'string' && name.trim() && name.length <= 16 && Number.isInteger(avatar) && avatars[avatar], 'Choose a name and a pal.')
  check(![...room.players.values()].some(p => p.name.toLowerCase() === name.trim().toLowerCase()), 'That name is taken. Try another one.')
  check(room.players.size < 40, 'This room is full.')
  room.players.set(key, { id: ++room.lastId, name: name.trim(), avatar, ...startPlayer(room.gameMode) })
}

function resetLobby(room) {
  room.phase='lobby'
  delete room.penalty
  delete room.finalStandings
  if(room.original) {
    room.questions=room.original
    delete room.original
  }
  room.questionCount??=gameLengths(room.questions.length)[0]
  room.round++
  room.index=-1
  for(const p of room.players.values()) {
    clearAnswer(p)
    Object.assign(p,startPlayer(room.gameMode||'classic'))
  }
}

function removePlayer(room,key,now) {
  if(room.gameMode==='cyber'&&room.phase==='results')
    room.finalStandings??=snapshot(room,key,now).players
  room.players.delete(key)
  if(room.gameMode==='cyber'&&!['lobby','results'].includes(room.phase))resetLobby(room)
}

function startQuestion(room, now) {
  for (const p of room.players.values()) clearAnswer(p)
  if(room.gameMode==='cyber'&&[...room.players.values()].some(p=>p.vault.pick===null)) {
    room.phase='vault'
    return
  }
  room.phase = 'question'
  room.index++
  room.deadline = room.time ? now + room.time * 1000 : null
}

function reveal(room, now) {
  const question = room.questions[room.index]
  room.phase = 'reveal'
  const players=[...room.players.values()]
  for (const p of players) revealAnswer(room.gameMode,p,question,room.index,players)
  // Everyone sees the solution at the same time. Only players who submitted
  // a wrong answer carry any remaining wait into the next question.
  delete room.penalty
  if(room.wrongWait && room.index+1<room.questions.length) {
    const ids=players.filter(answeredWrong).map(p=>p.id)
    if(ids.length)room.penalty={ids,until:now+room.wrongWait*1000}
  }
}

function waitRemaining(room,player,now) {
  if(!player||!room.penalty?.ids.includes(player.id))return 0
  return Math.max(0,room.penalty.until-now)
}

function advanceIfReady(room, now) {
  if(room.phase==='vault') {
    if(room.players.size===2&&[...room.players.values()].every(p=>p.vault.pick!==null)) startQuestion(room,now)
    return
  }
  if (room.phase === 'question' && ((room.deadline && room.deadline <= now) ||
      [...room.players.values()].every(p => p.answer != null))) reveal(room, now)
}

// Send each participant just the current prompt, their own answer and the public scoreboard.
function snapshot(room, key, now) {
  const me = room.players.get(key)
  const host = key === room.host
  const players=[...room.players.values()]
  const settled=room.gameMode==='cyber'&&room.phase==='reveal'&&!players.some(p=>p.turn)
  const state = {
    host, code: room.code, title: room.title, phase: room.phase, index: room.index,
    gameMode:room.gameMode||'classic',
    time: room.time, total: room.questionCount??room.questions.length, me: me ? publicPlayer(me) : null, round: room.round,
    players: room.finalStandings??players.map(({ id, name, avatar, score, answer, hits, turn, arcade, result }) =>
      ({ id, name, avatar, score, hits, answered: answer !== null, playing:!!turn, bonus:arcade?.bonus||0,
        ...(settled&&result?{creditAction:result.action,creditGain:result.bonus}:{}) })).sort((a, b) => b.score - a.score)
  }
  if(room.phase==='vault') {
    if(me?.vault.pick===null) state.me.vaultChoices=[...me.vault.options]
    state.waiting=[...room.players.values()].filter(p=>p.vault.pick===null).map(p=>p.id)
  }
  if (room.phase === 'question' || room.phase === 'reveal') {
    const { text, answers, correct } = room.questions[room.index]
    const waitMs=waitRemaining(room,me,now)
    if(waitMs)state.waitMs=waitMs
    state.question = { text, answers }
    if (room.phase === 'reveal') state.question.correct = correct
    else if (room.deadline) state.remaining = Math.max(0, room.deadline - now)
  }
  return state
}

export class Rooms {
  sessions = new Map()

  restore(room) {
    room.players=new Map(room.players)
    if(room.phase==='lobby')room.questionCount??=gameLengths(room.questions.length)[0]
    // Keep an older host's score if they refresh mid-order after the café update.
    if(room.gameMode==='cafe')for(const p of room.players.values()) {
      if(!p.arcade.cafe) {
        p.arcade.cafe=newCafe()
        if(p.turn)p.turn=openCafe(p.arcade.cafe)
      }
    }
    // A saved points game cannot resume as a two-player credit match.
    if(room.gameMode==='cyber'&&[...room.players.values()].some(p=>!p.vault?.misses))resetLobby(room)
    this.sessions.set(room.code,room)
  }

  expire(now = Date.now()) {
    for (const [code, room] of this.sessions) {
      if (now - room.lastHost > 15 * 60_000 || now - room.activity > 2 * 60 * 60_000) this.sessions.delete(code)
    }
  }

  handle(action, data, now = Date.now()) {
    check(data && typeof data === 'object', 'Missing details.')
    if (action === 'host') {
      const problem = validate(data.set)
      check(!problem, problem)
      check(this.sessions.size < 50, 'Too many games. Close another room first.')
      let code
      do { code = String(randomInt(100000, 1000000)) } while (this.sessions.has(code))
      const key = token()
      const gameMode=data.gameMode??'classic'
      check(canPlay('host',gameMode),'Choose a game mode.')
      const lengths=gameLengths(data.set.questions.length)
      const {questionCount=lengths[0]}=data
      check(lengths.includes(questionCount),'Choose a game length.')
      const room = {
        code, gameMode, questionCount, host: key, title: data.set.title, questions: data.set.questions, players: new Map(),
        phase: 'lobby', index: -1, lastHost: now, activity: now, time: 20, lastId: 0, round: 1
      }
      addPlayer(room, key, data)
      this.sessions.set(code, room)
      return { key, ...snapshot(room, key, now) }
    }
    const room = this.sessions.get(data.code)
    check(room, 'That game has closed or the code is incorrect.', 404)
    if (action === 'join') {
      check(room.phase === 'lobby', 'This game has already started.')
      const key = token()
      addPlayer(room, key, data)
      return { key, ...snapshot(room, key, now) }
    }
    const key = data.key
    const host = room.host === key
    const player = room.players.get(key)
    check(host || player, 'You’re no longer in this game.', 403)
    if (host) room.lastHost = now
    advanceIfReady(room, now)
    if (action === 'state') return snapshot(room, key, now)
    if (action === 'leave') {
      if (host) this.sessions.delete(room.code)
      else removePlayer(room,key,now)
      return {}
    }
    check(host || action === 'lock' || action === 'answer' || action === 'bonus', 'Only the host can do that.', 403)
    check(data.round === room.round && data.index === room.index && data.phase === room.phase, 'The game has moved on.', 409)
    switch (action) {
      case 'participate':
        check(room.phase === 'lobby', 'Wait for the lobby.')
        if (player) room.players.delete(key)
        else addPlayer(room, key, data)
        break
      case 'remove':
        check(room.phase==='lobby'||room.phase==='vault','Wait for the lobby.')
        for (const [k,p] of room.players) if(p.id===data.id&&k!==key&&
          (room.phase==='lobby'||p.vault.pick===null)) removePlayer(room,k,now)
        break
      case 'start': {
        check(room.phase === 'lobby' && room.players.size, 'Wait for a player to join.')
        if(room.gameMode==='cyber')check(room.players.size===2,'Cyber Hack needs exactly two players.')
        check(times.includes(data.time), 'Choose a time limit.')
        const wait=data.wrongWait===undefined?0:data.wrongWait
        check(Number.isInteger(wait)&&wait>=0&&wait<=maxWrongWait(data.time),'Choose a valid wait after a wrong answer.')
        room.wrongWait=wait
        room.time = data.time
        room.original??=room.questions
        room.questionCount??=gameLengths(room.original.length)[0]
        room.questions=gameQuestions(room.original,room.questionCount,data.shuffle)
        startQuestion(room, now)
        break
      }
      case 'lock':
        check(room.phase==='vault'&&player,'Password selection is closed.',409)
        lockVault(player,data.choice)
        advanceIfReady(room,now)
        break
      case 'answer':
        check(player && room.phase === 'question' && player.answer === null, 'Already answered.', 409)
        check(!waitRemaining(room,player,now),'Wait for the countdown to finish.',409)
        check(Number.isInteger(data.choice) && room.questions[room.index].answers[data.choice], 'Choose an answer.')
        player.answer = data.choice
        advanceIfReady(room, now)
        break
      case 'bonus':
        check(room.phase==='reveal' && player?.turn, 'This turn is over.',409)
        check(data.step===stepOf(player.turn),'The turn has moved on.',409)
        playTurn(room.gameMode,player,data.move,[...room.players.values()])
        break
      case 'reveal':
        check(room.phase === 'question', 'No question to reveal.')
        reveal(room, now)
        break
      case 'next':
        check(room.phase === 'reveal', 'Finish this question first.')
        for (const p of room.players.values()) {
          if(!p.turn) continue
          check(data.skip===true&&room.gameMode!=='cyber','Wait for the bonus turns to finish.')
          delete p.turn
          delete p.secret
        }
        if (room.index + 1 === room.questions.length) room.phase = 'results'
        else startQuestion(room, now)
        break
      case 'again':
        check(room.phase === 'results', 'Finish this game first.')
        resetLobby(room)
        break
      default: check(false, 'Unknown action.')
    }
    room.activity = now
    return snapshot(room, key, now)
  }
}
