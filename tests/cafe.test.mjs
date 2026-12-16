import test from 'node:test'
import assert from 'node:assert/strict'
import { menu, refill, shopStart, salePrice, shopPrice, newCafe, shiftSize } from '../public/cafe.js'
import { clearAnswer, startPlayer, revealAnswer, playTurn, validArcade } from '../public/modes.js'
import { turnScreen } from '../public/mode-ui.js'
import { foodShop } from '../public/cafe-ui.js'
import { instructions } from '../public/how-to.js'
import { Rooms } from '../public/rooms.js'
import { createSharedGame } from '../public/pass-play.js'

const question={text:'Pick the animal',answers:['Dog','Car'],correct:0}
const set={title:'Animals',questions:[question]}
const players=[{name:'Bee',avatar:0},{name:'Rex',avatar:1}]
function open(p=startPlayer('cafe'),choice=0){
  clearAnswer(p)
  p.answer=choice
  revealAnswer('cafe',p,question,p.hits)
  return p
}
const act=(p,move)=>playTurn('cafe',p,move)
const serve=(p,i)=>act(p,p.turn.seats.findIndex(s=>s.food===i))
const display=me=>turnScreen({me,gameMode:'cafe',index:0,total:10})

test('café starts empty, refills every unlocked dish and serves the tapped customer',()=>{
  const p=open(),c=p.arcade.cafe
  const original=structuredClone(p)
  assert.match(instructions('cafe'),/Space.*Refill.*Shop/)
  assert.match(display(p),/aria-keyshortcuts="Space"/)
  assert.match(display(p),/Refill first/)
  for(const move of [0,1,2,shopStart,shopStart+2,shopStart+menu.length,-1,1.5,'0']){
    assert.throws(()=>act(p,move),{status:400})
    assert.deepEqual(p,original)
  }
  act(p,refill)
  assert.deepEqual(c.stock,[1,1,0,0,0,0])
  assert.throws(()=>act(p,refill))
  assert.equal(c.cash,0)
  const first=p.turn.seats[0]
  act(p,0)
  assert.notEqual(first.pal,p.turn.seats[0].pal)
  assert.equal(c.stock[first.food],0)
  assert.equal(c.stock[1-first.food],1)
  assert.equal(c.cash,salePrice(first.food,1))
  assert.equal(c.served,1)
  assert.equal(p.turn.served,1)
  assert.equal(p.turn.step,2)
  assert.equal(new Set(p.turn.seats.map(s=>s.pal)).size,3)
  assert.equal(p.result,undefined)
})

test('buying a donut produces an immediate order and toast upgrades carry across questions',()=>{
  const p=open(),c=p.arcade.cafe
  act(p,refill)
  serve(p,0)
  serve(p,1)
  assert.equal(c.cash,11)
  assert.match(foodShop(p),/Buy Donut for \$10/)
  assert.throws(()=>act(p,shopStart+5))
  act(p,shopStart+2)
  assert.equal(c.cash,1)
  assert.equal(c.levels[2],1)
  serve(p,2)
  assert.equal(c.cash,9)
  act(p,shopStart)
  assert.equal(c.cash,3)
  assert.equal(c.levels[0],2)
  assert.equal(c.stock[0],2)
  assert.match(display(p),/Toast, 2 of 2 left/)
  // The next order varies when the visitor changes. Record its exact reward.
  let seat=p.turn.seats.findIndex(s=>s.food===0)
  if(seat<0){act(p,refill);seat=0}
  const food=p.turn.seats[seat].food
  const price=salePrice(food,c.levels[food])
  act(p,seat)
  assert.equal(c.cash,3+price)
  assert.equal(p.result.bonus,2*(19+price))
  assert.equal(p.score,100+p.result.bonus)
  assert.throws(()=>act(p,seat))
  const snapshot=structuredClone(c)
  open(p,1)
  assert.equal(p.turn,undefined)
  open(p)
  assert.deepEqual(p.arcade.cafe,snapshot)
  assert.equal(p.turn.served,0)
  assert.deepEqual(startPlayer('cafe').arcade.cafe,newCafe())
})

test('all six menu items can reach level three with no charges past the limit',()=>{
  const p=open(),c=p.arcade.cafe
  c.cash=1000
  for(let i=0;i<menu.length;i++) {
    while(c.levels[i]<3) {
      const level=c.levels[i],before=c.cash
      act(p,shopStart+i)
      assert.equal(c.cash,before-shopPrice(i,level))
      assert.equal(c.stock[i],level+1)
      assert.equal(salePrice(i,level+1),menu[i].price+3*level)
      assert.ok(validArcade('cafe',p))
    }
    const snapshot=structuredClone(p)
    assert.throws(()=>act(p,shopStart+i))
    assert.deepEqual(p,snapshot)
  }
  assert.equal((foodShop(p).match(/at max level/g)||[]).length,6)
  assert.doesNotMatch(display(p),/undefined|NaN|Shop for/)
})

test('rejects invalid café values sent to the display',()=>{
  const p=open()
  for(const mutate of [
    q=>q.arcade.cafe.cash=-1,q=>q.arcade.cafe.stock[0]=2,q=>q.arcade.cafe.levels[1]=4,
    q=>q.turn.seats[0].food=4,q=>q.turn.seats[0].pal='bad',q=>q.turn.seats.pop(),
    q=>q.turn.last={move:0,price:'bad'},q=>q.turn.served=4,q=>q.turn.step=500
  ]) {
    const copy=structuredClone(p)
    mutate(copy)
    assert.equal(validArcade('cafe',copy),false)
  }
})

test('shared and hosted players keep separate shops, reject duplicate taps and resume after reload',()=>{
  const {room,seats:[a,b]}=createSharedGame(set,players,'cafe',[0,1])
  const state=seat=>room.handle('state',seat)
  const play=(seat,action,opts={})=>{
    const {index,phase,round,me}=state(seat)
    return room.handle(action,{key:seat.key,code:seat.code,index,phase,round,step:me.turn?.step,...opts})
  }
  play(a,'start',{time:0})
  for(const seat of [a,b])play(seat,'answer',{choice:0})
  play(b,'bonus',{move:refill})
  assert.throws(()=>play(b,'bonus',{move:0,step:0}),{status:409})
  play(b,'bonus',{move:state(b).me.turn.seats.findIndex(x=>x.food===1)})
  play(b,'bonus',{move:shopStart})
  assert.equal(state(b).me.arcade.cafe.levels[0],2)
  assert.deepEqual(state(a).me.arcade.cafe,newCafe())
  assert.equal(state(a).players.some(x=>x.arcade||x.cafe),false)
  const saved=room.sessions.get(a.code)
  const reloaded=new Rooms()
  reloaded.restore(JSON.parse(JSON.stringify({...saved,players:[...saved.players]})))
  assert.deepEqual(reloaded.handle('state',b),state(b))
  for(const seat of [a,b]){
    while(state(seat).me.turn){
      const {turn,arcade}=state(seat).me
      const i=turn.seats.findIndex(s=>arcade.cafe.stock[s.food])
      play(seat,'bonus',{move:i<0?refill:i})
    }
    assert.equal(state(seat).me.arcade.cafe.served,shiftSize)
  }
  assert.equal(play(a,'next').index,1)
  for(let i=1;i<10;i++){play(a,'reveal');play(a,'next')}
  play(a,'again')
  for(const seat of [a,b])assert.deepEqual(state(seat).me.arcade.cafe,newCafe())
})

test('a refreshed pre-update café gets a playable counter without losing quiz points',()=>{
  const rooms=new Rooms()
  const host=rooms.handle('host',{set,gameMode:'cafe',...players[0]})
  const s=rooms.handle('start',{...host,time:0})
  rooms.handle('answer',{...s,key:host.key,choice:0})
  const saved=rooms.sessions.get(host.code)
  const p=saved.players.get(host.key)
  delete p.arcade.cafe
  p.turn={order:[36,37],ready:36,options:[37,38,39]}
  rooms.restore(saved)
  const me=rooms.handle('state',host).me
  assert.equal(me.score,100)
  assert.ok(validArcade('cafe',me))
  assert.match(display(me),/Refill/)
})

test('a full 100-question café keeps play, upgrades and scores within room limits',()=>{
  const p=startPlayer('cafe'),c=p.arcade.cafe
  for(let q=0;q<100;q++){
    open(p)
    while(p.turn) {
      assert.ok(validArcade('cafe',p))
      const upgrade=c.levels.findIndex((level,i)=>level<3&&c.cash>=shopPrice(i,level))
      if(upgrade!==-1)act(p,shopStart+upgrade)
      else {
        const seat=p.turn.seats.findIndex(({food})=>c.stock[food])
        assert.ok(new Set(p.turn.seats.map(s=>s.food)).size>=2)
        act(p,seat<0?refill:seat)
      }
    }
    assert.ok(validArcade('cafe',p))
    assert.equal(c.served,(q+1)*4)
  }
  assert.deepEqual(c.levels,[3,3,3,3,3,3])
  assert.equal(p.score,14850+p.arcade.bonus)
})
