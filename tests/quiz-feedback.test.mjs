import test from 'node:test'
import assert from 'node:assert/strict'
import { Rooms } from '../public/rooms.js'
import { maxWrongWait, times } from '../public/rules.js'
import { waitOptions, answerBanner, updateWait } from '../public/quiz-feedback.js'

const set={title:'Two right answers',questions:Array.from({length:10},(_,i)=>({
  text:'Pick a colour '+i,answers:['Dog','Red','Blue'],correct:[1,2]
}))}

function setup(gameMode='classic'){
  let room=new Rooms(),now=10000
  const host=room.handle('host',{set,name:'Jo',avatar:0,gameMode},now)
  const guest=room.handle('join',{name:'Sam',avatar:1,code:host.code},now)
  const state=who=>room.handle('state',who,now)
  const send=(who,action,extra={})=>{
    const {index,phase,round}=state(who)
    return room.handle(action,{index,phase,round,key:who.key,code:host.code,...extra},now)
  }
  const refresh=()=>{
    const saved=room.sessions.get(host.code)
    room=new Rooms()
    room.restore(JSON.parse(JSON.stringify({...saved,players:[...saved.players]})))
  }
  return {host,guest,send,state,refresh,wait:ms=>now+=ms}
}

test('only the player who chose a wrong answer waits, starting at the reveal',()=>{
  const {host,guest,send,state,wait,refresh}=setup()
  send(host,'start',{time:10,wrongWait:5})
  const pending=send(guest,'answer',{choice:0})
  assert.equal(pending.waitMs,undefined)
  assert.equal(pending.question.correct,undefined)
  assert.equal(answerBanner(pending),'')
  wait(2200)
  const correct=send(host,'answer',{choice:2})
  assert.equal(correct.me.earned,100)
  assert.equal(correct.waitMs,undefined)
  assert.equal(answerBanner(correct),'')
  assert.equal(state(guest).waitMs,5000)
  assert.match(answerBanner(state(guest)),/Not quite!.*Wait <b>5<\/b>s/s)
  wait(1300)
  assert.equal(state(guest).waitMs,3700)
  const next=send(host,'next')
  assert.equal(next.waitMs,undefined)
  assert.equal(next.remaining,10000)
  assert.equal(next.players.some(p=>'waitMs' in p),false)
  assert.match(answerBanner(state(guest)),/Answers unlock in.*<b>4<\/b>s/s)
  send(host,'answer',{choice:1})
  refresh()
  wait(3699)
  assert.equal(state(guest).waitMs,1)
  assert.throws(()=>send(guest,'answer',{choice:1,waitMs:0,wrongWait:0}),{status:409})
  assert.equal(state(guest).me.answer,null)
  wait(1)
  assert.equal(state(guest).waitMs,undefined)
  assert.equal(send(guest,'answer',{choice:2}).me.score,100)
  assert.equal(state(host).me.score,210)
})

test('a playing host can get a wait without delaying a guest or their bonus turn',()=>{
  const {host,guest,send,state,wait}=setup('factory')
  send(host,'start',{time:0,wrongWait:7})
  send(host,'answer',{choice:0})
  const correct=send(guest,'answer',{choice:1})
  assert.ok(correct.me.turn)
  assert.equal(correct.waitMs,undefined)
  assert.equal(state(host).waitMs,7000)
  wait(2000)
  send(guest,'bonus',{step:0,move:1})
  assert.equal(send(host,'next').waitMs,5000)
  send(guest,'answer',{choice:1})
  assert.throws(()=>send(host,'answer',{choice:1}),{status:409})
  wait(5000)
  assert.ok(send(host,'answer',{choice:1}).me.turn)
})

test('manual reveal, missed deadlines and nonplaying hosts do not count as wrong picks',()=>{
  const {host,guest,send,state,wait}=setup()
  send(host,'start',{time:10,wrongWait:3})
  send(guest,'answer',{choice:0})
  assert.equal(send(host,'reveal').waitMs,undefined)
  assert.equal(state(guest).waitMs,3000)
  assert.equal(answerBanner(state(host)),'')
  wait(5000)
  send(host,'next')
  assert.equal(state(guest).waitMs,undefined)
  send(host,'answer',{choice:0})
  wait(10000)
  assert.equal(state(guest).phase,'reveal')
  assert.equal(state(guest).waitMs,undefined)
  assert.equal(state(host).waitMs,3000)
  const second=setup()
  second.send(second.host,'participate')
  second.send(second.host,'start',{time:0,wrongWait:8})
  second.send(second.guest,'answer',{choice:0})
  const spectator=second.state(second.host)
  assert.equal(spectator.me,null)
  assert.equal(spectator.waitMs,undefined)
  assert.equal(answerBanner(spectator),'')
})

test('hosts can turn the wait off and the last question never delays results or replay',()=>{
  for(const wrongWait of [0,3,undefined]){
    const {host,guest,send,state,wait}=setup()
    send(host,'start',{time:0,wrongWait})
    for(let i=0;i<10;i++){
      send(host,'answer',{choice:1})
      const missed=send(guest,'answer',{choice:0})
      assert.equal(missed.waitMs,wrongWait&&i!==9?3000:undefined)
      assert.match(answerBanner(missed),/Not quite!/)
      wait(3000)
      send(host,'next')
    }
    assert.equal(state(host).phase,'results')
    send(host,'again')
    send(host,'start',{time:0,wrongWait:0})
    assert.equal(state(guest).waitMs,undefined)
  }
})

test('only hosts set a valid wait and timed games allow at least five seconds to answer',()=>{
  for(const time of times){
    const {send,host,guest}=setup()
    const max=maxWrongWait(time)
    assert.equal(max,time?Math.min(time-5,30):30)
    assert.equal(waitOptions(time,0).split('<option').length-1,max+1)
    assert.match(waitOptions(time,0),/selected>No wait/)
    assert.match(waitOptions(time,1),/selected>1 second</)
    assert.throws(()=>send(guest,'start',{time,wrongWait:2}),{status:403})
    for(const wrongWait of [-1,null,'2',2.1,max+1,Infinity]){
      assert.throws(()=>send(host,'start',{time,wrongWait}),{status:400})
    }
    send(host,'start',{time,wrongWait:max})
  }
})

test('a shared recap can flag a mistake by any player without revealing one early',()=>{
  const me={answer:1,earned:100}
  assert.equal(answerBanner({phase:'question',me},1),'')
  assert.match(answerBanner({phase:'reveal',me},1),/1 wrong answer/)
  assert.match(answerBanner({phase:'reveal',me},2),/2 wrong answers/)
  assert.equal(answerBanner({phase:'reveal',me},0),'')
})

test('expiry unlocks only buttons disabled by the wait and leaves revealed answers locked',()=>{
  const text={textContent:'3'},notice={}
  const clock={parentElement:{},querySelector:()=>text,remove(){this.removed=true}}
  const choices=[]
  const root={querySelector:q=>q==='.wait-clock'?clock:notice,querySelectorAll:q=>q==='[data-wait]'?choices:[]}
  updateWait(root,2)
  assert.equal(text.textContent,'2')
  updateWait(root,0)
  assert.ok(clock.removed)
  choices.push({disabled:true,removeAttribute(key){assert.equal(key,'data-wait')}})
  updateWait(root,0)
  assert.equal(choices[0].disabled,false)
  assert.match(clock.parentElement.innerHTML,/answer now/)
  assert.equal(notice.textContent,'Choose an answer')
})
