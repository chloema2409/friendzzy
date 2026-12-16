import test from 'node:test'
import assert from 'node:assert/strict'
import { Rooms } from '../rooms.mjs'
import { starterSets } from '../public/sets.js'
import { validate } from '../public/rules.js'

const set={title:'Secret',questions:[
  {text:'First',answers:['a','b'],correct:1},
  {text:'Last',answers:['c','d'],correct:0}
]}
function session() {
  const rooms=new Rooms()
  let now=1000
  const host=rooms.handle('host',{set,name:'Alex',avatar:0},now)
  const join=(name='Sam')=>rooms.handle('join',{code:host.code,name,avatar:1},now)
  const send=(who,action,options={})=>rooms.handle(action,{
    key:who.key,code:who.code,phase:who.phase,index:who.index,round:who.round,...options
  },now)
  const state=who=>({...send(who,'state'),key:who.key})
  return {rooms,host,join,send,state,wait:ms=>now+=ms}
}
test('starter sets and basic authoring rules',()=>{
  starterSets().forEach(s=>assert.equal(validate(s),undefined))
  assert.ok(validate({...set,title:'  '}))
  for (const question of [{correct:-1},{answers:['Yes',' YES ']},{answers:['Only one']},{text:''}])
    assert.ok(validate({...set,questions:[{...set.questions[0],...question}]}))
})
test('rooms need an invite and a private session key, controls are host-only',()=>{
  const {host,join,send}=session()
  const guest=join()
  assert.throws(()=>send({...guest,code:'000000'},'state'),{status:404})
  assert.throws(()=>send({...guest,key:'wrong'},'state'),{status:403})
  assert.throws(()=>send(guest,'start',{time:20}),{status:403})
  assert.throws(()=>join(' SAM '),/taken/)
  assert.ok(!JSON.stringify(guest).includes(host.key))
  assert.equal(guest.question,undefined)
  assert.equal(guest.questions,undefined)
  send(host,'remove',{id:guest.me.id})
  assert.throws(()=>send(guest,'state'),{status:403})
})
test('no answer keys, future questions or other player choices before reveal',()=>{
  const {host,join,send,state}=session()
  const guest=join()
  send(host,'start',{time:0})
  const h=state(host)
  const g=state(guest)
  assert.equal(g.question.correct,undefined)
  assert.equal(h.question.correct,undefined)
  assert.ok(!JSON.stringify(g).includes('Last'))
  assert.throws(()=>join('Late'),/started/)
  send(g,'answer',{choice:1})
  assert.throws(()=>send(g,'answer',{choice:0}),{status:409})
  assert.equal(state(host).players.find(x=>x.name==='Sam').answer,undefined)
  assert.equal(state(guest).me.score,0)
  const res=send(h,'answer',{choice:0})
  assert.equal(res.phase,'reveal')
  assert.equal(res.question.correct,1)
  assert.equal(res.me.score,0)
  assert.equal(state(guest).me.score,100)
  send(state(host),'next')
  assert.throws(()=>send(h,'answer',{choice:1}),{status:409})
  send(state(guest),'answer',{choice:0})
  send(state(host),'reveal')
  let result=send(state(host),'next')
  assert.equal(result.total,10)
  for(let i=2;i<10;i++){
    assert.equal(result.index,i)
    send(state(host),'reveal')
    result=send(state(host),'next')
  }
  assert.equal(result.phase,'results')
  assert.equal(result.players[0].name,'Sam')
  assert.equal(result.players[0].score,210)
  assert.equal(result.players[0].hits,2)
  send(state(host),'again')
  assert.equal(state(guest).me.score,0)
  assert.throws(()=>send(host,'start',{time:0}),{status:409})
  send(host,'leave')
  assert.throws(()=>state(guest),{status:404})
})
test('deadlines reject late answers even when nobody is polling',()=>{
  const {host,send,wait,state}=session()
  send(host,'start',{time:10})
  const before=state(host)
  assert.equal(before.remaining,10000)
  wait(10001)
  assert.throws(()=>send(before,'answer',{choice:1}),{status:409})
  assert.equal(state(host).phase,'reveal')
  assert.equal(state(host).me.score,0)
})
test('nonplaying host and expiry',()=>{
  const {rooms,host,join,send,wait,state}=session()
  send(host,'participate')
  assert.throws(()=>send(host,'start',{time:0}),/Wait for a player/)
  const guest=join()
  send(host,'start',{time:0})
  assert.equal(state(host).me,null)
  assert.throws(()=>send(state(host),'answer',{choice:0}))
  send(state(guest),'answer',{choice:1})
  assert.equal(state(guest).me.hits,1)
  rooms.expire(wait(16*60000))
  assert.equal(rooms.sessions.size,0)
})
