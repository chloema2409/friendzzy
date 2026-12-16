import test from 'node:test'
import assert from 'node:assert/strict'
import { Rooms } from '../public/rooms.js'
import { createSharedGame } from '../public/pass-play.js'
import { vaultScreen, turnScreen } from '../public/mode-ui.js'
import { lockVault, validChoices } from '../public/cyber.js'
import { startPlayer, revealAnswer, playTurn, publicPlayer, validArcade } from '../public/modes.js'

const question={text:'Pick the planet',answers:['Mars','Moon'],correct:0}
const set={title:'Planets',questions:[question,question,question]}
function start(shared=false,spectate=false){
  const players=[{name:'Jax',avatar:0},{name:'Ari',avatar:6}]
  const game=shared?createSharedGame(set,players,'cyber',[0,6]):{room:new Rooms()}
  const {room}=game
  const host=game.seats?.[0]??room.handle('host',{set,gameMode:'cyber',...players[0]},1000)
  const other=game.seats?.[1]??room.handle('join',{code:host.code,...players[1]},1000)
  const see=(who,now=1000)=>room.handle('state',who,now)
  const send=(who,action,fields={},now=1000)=>{
    const {index,phase,round}=see(who,now)
    return room.handle(action,{code:who.code,key:who.key,index,phase,round,...fields},now)
  }
  if(spectate)send(host,'participate')
  send(host,'start',{time:shared?0:10})
  return {host,other,see,send}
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
for(const shared of [false,true]) test((shared?'Pass & Play':'Host')+' guesses the chosen password, crosses off misses and resets on replay',()=>{
  const {host,other,see,send}=start(shared)
  const options=see(other).me.vaultChoices
  send(host,'lock',{choice:2})
  send(other,'lock',{choice:0})
  for(let i=0;i<3;i++){
    send(host,'answer',{choice:0})
    send(other,'answer',{choice:1})
    const state=see(host)
    const {turn}=state.me
    assert.equal(state.me.secret,undefined)
    assert.equal(state.me.vault,undefined)
    assert.equal(see(other).me.turn,undefined)
    assert.ok(validArcade('cyber',state.me))
    assert.doesNotMatch(turnScreen(state),/hide-signal|Remember|Which handle/)
    if(i<2){
      assert.deepEqual(new Set(turn.options),new Set(options))
      assert.equal(turn.name,'Ari')
      assert.equal(turn.bot,false)
      if(i===1){
        assert.deepEqual(turn.misses,[options[1]])
        assert.throws(()=>send(host,'bonus',{step:0,move:turn.options.indexOf(options[1])}),/available move/)
      }
      const result=send(host,'bonus',{step:0,move:turn.options.indexOf(options[1-i])})
      assert.equal(result.me.result.bonus,i===0?0:120)
    } else {
      assert.equal(turn.bot,true)
      send(host,'bonus',{step:0,move:0})
    }
    send(host,'next')
  }
  assert.equal(see(host).total,10)
  for(let i=3;i<10;i++) {
    send(host,'reveal')
    send(host,'next')
  }
  send(host,'again')
  const replay=send(host,'start',{time:0})
  assert.equal(replay.phase,'vault')
  assert.deepEqual(replay.waiting,[1,2])
  assert.equal(replay.me.score,0)
  assert.ok(validChoices(replay.me.vaultChoices))
})
test('a non-playing host needs no pick and a departing player cannot stall the quiz',()=>{
  const {host,other,see,send}=start(false,true)
  assert.doesNotMatch(vaultScreen(see(host)),/data-do="lock"/)
  assert.throws(()=>send(host,'lock',{choice:0}))
  assert.equal(send(other,'lock',{choice:0}).phase,'question')
  for(const leave of [true,false]){
    const g=start()
    g.send(g.host,'lock',{choice:1})
    if(leave)g.send(g.other,'leave')
    else g.send(g.host,'remove',{id:2})
    assert.equal(g.see(g.host).phase,'question')
  }
})
test('Solo chooses a word and plays against a fictional bot with one correct answer',()=>{
  const me={name:'Zed',avatar:1,...startPlayer('cyber')}
  assert.ok(validChoices(me.vault.options))
  assert.match(vaultScreen({me,players:[]},true),/Byte Bot/)
  lockVault(me,0)
  me.answer=0
  revealAnswer('cyber',me,question,0)
  const {turn}=publicPlayer(me)
  assert.ok(turn.bot)
  assert.equal(turn.options.filter(n=>n===me.secret.answer).length,1)
  assert.equal(publicPlayer(me).secret,undefined)
  playTurn('cyber',me,turn.options.indexOf(me.secret.answer))
  assert.ok([120,150].includes(me.result.bonus))
})

test('a restored room preserves locked picks and upgrades older games without losing scores',()=>{
  const source=new Rooms()
  const host=source.handle('host',{set,gameMode:'cyber',name:'Sky',avatar:0})
  const room=source.sessions.get(host.code)
  const resume=()=>{
    const game=new Rooms()
    game.restore(JSON.parse(JSON.stringify({...room,players:[...room.players]})))
    return game
  }
  const started=source.handle('start',{...host,time:0})
  source.handle('lock',{...host,...started,choice:1})
  const restored=resume().handle('state',host)
  assert.equal(restored.phase,'question')
  assert.equal(restored.me.vaultChoices,undefined)
  const player=room.players.get(host.key)
  delete player.vault
  room.index=1
  player.score=200
  const legacy=resume()
  const picking=legacy.handle('state',host)
  assert.equal(picking.phase,'vault')
  const resumed=legacy.handle('lock',{...host,...picking,choice:0})
  assert.equal(resumed.phase,'question')
  assert.equal(resumed.index,1)
  assert.equal(resumed.me.score,200)
  room.phase='reveal'
  player.turn={code:'123'}
  const past=resume()
  const reveal=past.handle('state',host)
  assert.equal(reveal.me.turn,undefined)
  assert.equal(past.handle('next',{...host,...reveal}).phase,'vault')
})
