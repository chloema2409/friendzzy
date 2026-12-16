import test from 'node:test'
import assert from 'node:assert/strict'
import { Rooms } from '../public/rooms.js'
import { createSharedGame } from '../public/pass-play.js'
import { vaultScreen, turnScreen, turnResult, creditRecap, modeGallery } from '../public/mode-ui.js'
import { validChoices, loot } from '../public/cyber.js'
import { validArcade } from '../public/modes.js'
import { canPlay } from '../public/library.js'
import { answeredWrong } from '../public/rules.js'

const question={text:'Pick the planet',answers:['Mars','Moon'],correct:0}
const set={title:'Planets',questions:[question,question,question]}
function start(shared=false,wrongWait=0){
  const players=[{name:'Jax',avatar:0},{name:'Ari',avatar:6}]
  const game=shared?createSharedGame(set,players,'cyber',[0,6]):{room:new Rooms()}
  let {room}=game
  const host=game.seats?.[0]??room.handle('host',{set,gameMode:'cyber',...players[0]},1000)
  const other=game.seats?.[1]??room.handle('join',{code:host.code,...players[1]},1000)
  const see=(who,now=1000)=>room.handle('state',who,now)
  const send=(who,action,fields={},now=1000)=>{
    const {index,phase,round}=see(who,now)
    return room.handle(action,{code:who.code,key:who.key,index,phase,round,...fields},now)
  }
  const restore=()=>{
    const saved=room.sessions.get(host.code)
    room=new Rooms()
    room.restore(JSON.parse(JSON.stringify({...saved,players:[...saved.players]})))
  }
  const move=(who,n,step=0)=>send(who,'bonus',{step,move:n})
  const lock=who=>{
    const word=see(who).me.vaultChoices[0]
    send(who,'lock',{choice:0})
    return word
  }
  const answer=(a=0,b=0)=>{
    send(host,'answer',{choice:a})
    send(other,'answer',{choice:b})
  }
  const guess=(who,word)=>{
    const {options}=move(who,1).me.turn
    return move(who,options.indexOf(word),1)
  }
  send(host,'start',{time:shared?0:10,wrongWait})
  return {host,other,see,send,restore,move,lock,answer,guess}
}
test('timer waits for private picks and no real passwords are accepted or broadcast',()=>{
  const {host,other,see,send}=start()
  const first=see(host)
  assert.equal(first.phase,'vault')
  assert.ok(validChoices(first.me.vaultChoices))
  assert.equal(first.question,undefined)
  assert.deepEqual(first.waiting,[1,2])
  assert.equal(see(other,90000).phase,'vault')
  assert.doesNotMatch(vaultScreen(first),/<input|Hide & play|Remember/)
  assert.equal(vaultScreen(first).match(/data-do="lock"/g).length,3)
  for(const choice of ['invalid',null,-1,3,0.5])assert.throws(()=>send(host,'lock',{choice}),/Choose one/)
  assert.throws(()=>send(other,'answer',{choice:0}),{status:409})
  const locked=send(host,'lock',{choice:0})
  assert.equal(locked.me.vaultChoices,undefined)
  assert.equal(locked.me.vault,undefined)
  assert.throws(()=>send(host,'lock',{choice:2}))
  assert.deepEqual(see(other).waiting,[2])
  assert.ok(!see(other).players.some(p=>'vault' in p||'vaultChoices' in p||'pick' in p))
  assert.match(vaultScreen(locked),/Password locked/)
  const ready=send(other,'lock',{choice:1},90000)
  assert.equal(ready.phase,'question')
  assert.equal(ready.remaining,10000)
  assert.equal(see(host,91000).remaining,9000)
  assert.throws(()=>send(other,'lock',{choice:2},91000),{status:409})
})

test('only two humans can play, with a playing host or a spectator host',()=>{
  assert.equal(canPlay('solo','cyber'),false)
  assert.doesNotMatch(modeGallery('Solo','solo'),/Cyber Hack/)
  for(const kind of [undefined,'shared','host'])assert.match(modeGallery('Play',kind),/2 players/)
  const a={name:'Alex',avatar:0},b={name:'Ben',avatar:1},c={name:'Cam',avatar:2}
  for(const players of [[a],[a,b,c]])assert.throws(()=>createSharedGame(set,players,'cyber',[0,1,2]),/two players/)
  const room=new Rooms()
  const h=room.handle('host',{set,gameMode:'cyber',...a})
  const join=p=>room.handle('join',{code:h.code,...p})
  assert.throws(()=>room.handle('start',{...h,time:0}),/two players/)
  const one=join(b)
  assert.throws(()=>join(c),/two players/)
  room.handle('participate',h)
  assert.throws(()=>room.handle('start',{...h,time:0}),/two players/)
  const two=join(c)
  assert.throws(()=>room.handle('participate',{...h,...a}),/two players/)
  const picking=room.handle('start',{...h,time:0})
  assert.doesNotMatch(vaultScreen(picking),/data-do="lock"/)
  assert.throws(()=>room.handle('lock',{...h,phase:'vault',choice:0}))
  for(const seat of [one,two])room.handle('lock',{...seat,phase:'vault',choice:0})
  assert.equal(room.handle('state',h).phase,'question')
})

for(const shared of [false,true])test((shared?'Pass & Play':'Host')+' offers two moves, crosses out misses and transfers credits only for the correct password',()=>{
  const {host,other,see,send,move,lock,answer}=start(shared)
  const options=see(other).me.vaultChoices
  lock(host)
  lock(other)
  for(let i=0;i<2;i++) {
    answer(0,1)
    const s=see(host)
    assert.ok(validArcade('cyber',s.me))
    assert.equal(s.me.score,100)
    assert.equal(s.me.earned,0)
    assert.equal(s.me.turn.options,undefined)
    assert.equal(see(other).me.turn,undefined)
    assert.throws(()=>move(other,0),{status:409})
    assert.throws(()=>move(host,2),/available move/)
    assert.throws(()=>move(host,1,1),{status:409})
    const html=turnScreen(s)
    assert.match(html,/Get Credits.*50 credits/s)
    assert.match(html,/Hack.*Steal 50 credits/s)
    assert.doesNotMatch(html,/password-card|pts|Byte Bot/)
    const hacking=move(host,1)
    const {turn}=hacking.me
    assert.equal(turn.name,'Ari')
    assert.equal(turn.step,1)
    assert.ok(validArcade('cyber',hacking.me))
    assert.equal(hacking.me.secret,undefined)
    assert.equal(hacking.me.vault,undefined)
    assert.equal(turn.pick,undefined)
    assert.deepEqual(new Set(turn.options),new Set(options))
    assert.equal(turnScreen(hacking).match(/class="password-card"/g).length,3)
    assert.throws(()=>move(host,0),{status:409})
    assert.throws(()=>move(host,3,1),/available move/)
    if(i===1) {
      assert.deepEqual(turn.misses,[options[1]])
      assert.match(turnScreen(hacking),/disabled/)
      assert.throws(()=>move(host,turn.options.indexOf(options[1]),1),/available move/)
    }
    const done=move(host,turn.options.indexOf(options[1-i]),1)
    assert.equal(done.me.score,i?150:100)
    assert.equal(see(other).me.score,i?50:100)
    assert.equal(done.me.result.bonus,i?50:0)
    assert.match(turnResult(done.me),i?/Hack successful/:/Access denied/)
    assert.match(creditRecap(done.players),i?/stole 50 credits from Ari/:/guessed wrong/)
    assert.throws(()=>move(host,0,1),{status:409})
    send(host,'next')
  }
  const renewal=see(other)
  assert.equal(renewal.phase,'vault')
  assert.deepEqual(renewal.waiting,[2])
  assert.match(vaultScreen(renewal),/Choose a new password/)
  assert.equal(see(host).me.vaultChoices,undefined)
  assert.equal(renewal.question,undefined)
  assert.equal(renewal.me.result,undefined)
  assert.ok(renewal.me.vaultChoices.every(word=>!options.includes(word)))
  const newWord=lock(other)
  assert.equal(see(host).index,2)
  answer(0,1)
  const next=move(host,1).me.turn
  assert.deepEqual(next.misses,[])
  assert.equal(next.name,'Ari')
  assert.equal(move(host,next.options.indexOf(newWord),1).me.score,175)
  assert.equal(see(other).me.score,25)
})

for(const bankFirst of [true,false])test('both moves use starting balances when '+(bankFirst?'Get Credits':'Hack')+' goes first',()=>{
  const {host,other,see,move,lock,answer,guess,send,restore}=start()
  const word=lock(host)
  lock(other)
  answer()
  const bank=()=>move(host,0),hack=()=>guess(other,word)
  const pending=bankFirst?bank():hack()
  assert.deepEqual(pending.players.map(p=>p.score),[100,100])
  assert.ok(pending.players.every(p=>!p.creditAction&&!p.creditGain))
  assert.throws(()=>send(host,'next',{skip:true}),/Wait/)
  restore()
  const settled=bankFirst?hack():bank()
  assert.equal(see(host).me.score,100)
  assert.equal(see(other).me.score,150)
  assert.equal(settled.players[0].name,'Ari')
  assert.match(creditRecap(settled.players),/collected 50 credits/)
  assert.match(creditRecap(settled.players),/stole 50 credits from Jax/)
  assert.deepEqual(send(host,'next').waiting,[1])
})

test('two simultaneous hacks work after refresh, including an odd balance',()=>{
  const {host,other,see,move,lock,answer,guess,send,restore}=start()
  let one=lock(host)
  const two=lock(other)
  answer()
  move(host,0)
  move(other,0)
  send(host,'next')
  answer(1,0)
  guess(other,one)
  send(host,'next')
  one=lock(host)
  assert.equal(see(host).me.score,75)
  assert.equal(see(other).me.score,225)
  answer()
  const options=move(host,1).me.turn.options
  restore()
  assert.deepEqual(see(host).me.turn.options,options)
  move(host,options.indexOf(two),1)
  guess(other,one)
  assert.equal(see(host).me.score,75+112-37)
  assert.equal(see(other).me.score,225+37-112)
  assert.deepEqual(send(host,'next').waiting,[1,2])
  assert.equal(loot(1),0)
})

test('correct answers unlock choices without a wrong-answer wait or quiz points',()=>{
  const {host,other,lock,answer,see,send,move}=start(false,3)
  lock(host)
  lock(other)
  answer(0,1)
  assert.equal(answeredWrong(see(host).me),false)
  assert.equal(see(host).waitMs,undefined)
  assert.equal(see(other).waitMs,3000)
  assert.equal(see(host).me.hits,1)
  assert.equal(move(host,0).me.score,150)
  send(host,'next')
  assert.throws(()=>send(other,'answer',{choice:0}),/countdown/)
  send(host,'answer',{choice:0})
  send(other,'answer',{choice:1},4000)
  assert.equal(see(host).me.score,150)
  assert.equal(move(host,0).me.score,200)
})

test('leaving or removing a player returns an unfinished duel to the lobby without a bot',()=>{
  for(const phase of ['vault','question','reveal','remove']){
    const {host,other,lock,answer,see,send}=start()
    lock(host)
    if(phase==='question'||phase==='reveal')lock(other)
    if(phase==='reveal')answer()
    if(phase==='remove')send(host,'remove',{id:2})
    else send(other,'leave')
    assert.equal(see(host).phase,'lobby')
    assert.equal(see(host).players.length,1)
    assert.throws(()=>send(host,'start',{time:0}),/two players/)
  }
})

test('a final tie remains a tie after a player leaves the results screen',()=>{
  const {host,other,lock,send,see}=start()
  lock(host)
  lock(other)
  for(let i=0;i<10;i++){
    send(host,'reveal')
    send(host,'next')
  }
  send(other,'leave')
  assert.deepEqual(see(host).players.map(p=>p.score),[100,100])
  assert.equal(send(host,'again').players.length,1)
})

test('old points rooms reopen in the lobby with no bot or stale password turn',()=>{
  const source=new Rooms()
  const h=source.handle('host',{set,gameMode:'cyber',name:'Sky',avatar:0})
  const room=source.sessions.get(h.code)
  const player=room.players.get(h.key)
  room.phase='reveal'
  room.index=0
  player.vault={pick:1,attempts:[]}
  player.turn={bot:true}
  player.score=300
  const restored=new Rooms()
  restored.restore({...room,players:[...room.players]})
  const lobby=restored.handle('state',h)
  assert.equal(lobby.phase,'lobby')
  assert.equal(lobby.me.score,100)
  assert.equal(lobby.me.turn,undefined)
  assert.equal(lobby.me.vault,undefined)
})

test('credits decide the final ranking even with fewer hits, then Play Again deals fresh choices',()=>{
  const {host,other,lock,answer,move,see,send,guess}=start()
  const word=lock(host)
  lock(other)
  for(let i=0;i<9;i++) {
    if(i<2) {
      answer(0,1)
      move(host,0)
    } else send(host,'reveal')
    send(host,'next')
  }
  send(other,'answer',{choice:see(other).question.answers.indexOf('Mars')})
  send(host,'reveal')
  guess(other,word)
  const done=send(host,'next')
  assert.equal(done.phase,'results')
  assert.deepEqual(done.players.map(p=>[p.name,p.score,p.hits]),[['Ari',200,1],['Jax',100,2]])
  send(host,'again')
  const replay=send(host,'start',{time:0})
  assert.deepEqual(replay.waiting,[1,2])
  assert.ok(validChoices(replay.me.vaultChoices))
  assert.ok(replay.players.every(p=>p.score===100&&p.hits===0))
})
