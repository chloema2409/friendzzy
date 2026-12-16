import test from 'node:test'
import assert from 'node:assert/strict'
import { instructions, factoryDemo, lengthOptions, lengthNote } from '../public/how-to.js'
import { allModes } from '../public/library.js'
import { turnScreen } from '../public/mode-ui.js'
import { startPlayer, clearAnswer, revealAnswer, playTurn } from '../public/modes.js'
import { accepts, gameLengths, gameQuestions } from '../public/rules.js'
import { Rooms } from '../public/rooms.js'
import { createSharedGame } from '../public/pass-play.js'

const questions=[
  {text:'Pick a planet',answers:['Mars','Moon'],correct:0},
  {text:'Pick a colour',answers:['Dog','Red','Cat','Pink'],correct:[1,3]},
  {text:'Pick a number',answers:['One','Two','Tree'],correct:[0,1]}
]
const set={title:'Mix',questions}
const players=[{name:'A',avatar:0},{name:'B',avatar:1}]

test('every mode has its own three-step guide',()=>{
  const guides=allModes.map(({id})=>instructions(id))
  assert.equal(new Set(guides).size,allModes.length)
  for(const guide of guides) {
    assert.equal(guide.match(/<li>/g).length,3)
    assert.doesNotMatch(guide,/undefined|NaN/)
  }
  assert.match(instructions('cyber'),/password/)
  assert.match(instructions('classic'),/no bonus turns/)
})

test('Pal Factory shows the points each choice will actually pay',()=>{
  assert.match(instructions('factory'),/20 points.*Ship crate.*65 extra points/)
  assert.match(factoryDemo(),/Practice · no score[\s\S]*Build · \+0[\s\S]*Ship crate · \+65/)
  const me=startPlayer('factory')
  const screen=index=>{
    clearAnswer(me)
    me.answer=0
    revealAnswer('factory',me,questions[0],index)
    return turnScreen({me,index,total:10,gameMode:'factory'})
  }
  assert.match(screen(0),/\+0 now · \+1 machine.*Ship crate<small>\+65 pts now/)
  playTurn('factory',me,0)
  assert.equal(me.result.bonus,0)
  const second=screen(1)
  assert.match(second,/Ship crate<small>\+85 pts now/)
  assert.match(second,/How to play/)
  playTurn('factory',me,1)
  assert.equal(me.result.bonus,85)
  assert.equal(me.arcade.meter,1)
  assert.match(screen(9),/Last question! Ship a crate/)
})

test('game lengths start at 10 and always include the whole set',()=>{
  assert.deepEqual(gameLengths(8),[10,15,20,30,50,100])
  assert.deepEqual(gameLengths(12),[12,15,20,30,50,100])
  assert.deepEqual(gameLengths(50),[50,100])
  assert.deepEqual(gameLengths(100),[100])
  assert.match(lengthOptions(12),/^<option value="12">12 questions/)
  assert.match(lengthNote(8,10),/all 8, then repeat 2/)
  assert.match(lengthNote(12,12),/full set once/)
  const long=Array.from({length:12},(_,i)=>({...questions[0],text:String(i)}))
  assert.deepEqual(gameQuestions(long),long)
  assert.equal(gameQuestions([questions[0]]).length,10)
  assert.throws(()=>gameQuestions(long,10),/game length/)
  assert.throws(()=>gameQuestions([]),/game length/)
})

test('each lap uses the whole set, moves answers and keeps single and multiple keys correct',()=>{
  const saved=structuredClone(questions)
  for(const shuffle of [false,true]) {
    const list=gameQuestions(questions,100,shuffle)
    assert.equal(list.length,100)
    const prior=new Map()
    for(const [i,q] of list.entries()) {
      if(i%questions.length===0) {
        const lap=list.slice(i,i+questions.length)
        assert.equal(new Set(lap.map(item=>item.text)).size,lap.length)
      }
      assert.notEqual(q.text,list[i-1]?.text)
      const original=saved.find(item=>item.text===q.text)
      if(prior.has(q.text))assert.notDeepEqual(q.answers,prior.get(q.text))
      prior.set(q.text,q.answers)
      assert.deepEqual([...q.answers].sort(),[...original.answers].sort())
      q.answers.forEach((answer,j)=>assert.equal(accepts(q,j),accepts(original,original.answers.indexOf(answer))))
    }
  }
  assert.deepEqual(questions,saved)
})

test('host, guests and replays share the chosen length even after a host refresh',()=>{
  const rooms=new Rooms()
  const host=rooms.handle('host',{set,...players[0],questionCount:15})
  const guest=rooms.handle('join',{code:host.code,...players[1]})
  const send=(action,data={})=>rooms.handle(action,{...rooms.handle('state',host),key:host.key,...data})
  assert.equal(host.total,15)
  assert.equal(guest.total,15)
  send('start',{time:0})
  const room=rooms.sessions.get(host.code)
  rooms.restore(JSON.parse(JSON.stringify({...room,players:[...room.players]})))
  for(let i=0;i<15;i++) {
    const s=rooms.handle('state',guest)
    assert.equal(s.index,i)
    assert.equal(s.total,15)
    assert.equal(s.question.correct,undefined)
    assert.equal(s.questions,undefined)
    assert.equal(s.original,undefined)
    send('reveal')
    send('next')
  }
  assert.equal(rooms.handle('state',guest).phase,'results')
  assert.equal(send('again').total,15)
  assert.deepEqual(rooms.sessions.get(host.code).questions,questions)
  assert.equal(send('start',{time:0}).total,15)
  assert.equal(rooms.sessions.get(host.code).questions.length,15)
})

test('Pass & Play uses the length picker and rooms reject invalid lengths',()=>{
  const shared=createSharedGame(set,players,'factory',[0,1],20)
  assert.equal(shared.room.handle('start',{...shared.seats[0],time:0}).total,20)
  assert.equal(shared.room.handle('state',shared.seats[1]).total,20)
  for(const questionCount of [9,101,'10',null]) {
    assert.throws(()=>shared.room.handle('host',{set,...players[0],questionCount}),{status:400})
  }
})
