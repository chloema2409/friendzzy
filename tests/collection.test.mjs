import test from 'node:test'
import assert from 'node:assert/strict'
import {avatars,packs,packIds,freshWallet,openPack,price,finish} from '../public/collection.js'
import {validate, accepts} from '../public/rules.js'
import {Rooms} from '../rooms.mjs'

test('the wallet rewards a completed round once, including across refreshes',()=>{
  const wallet=finish(freshWallet(),'match-1',3)
  assert.equal(wallet.coins,41)
  assert.equal(finish(structuredClone(wallet),'match-1',3).coins,41)
  assert.equal(finish(wallet,'match-2',0).coins,51)
})
test('all 96 Pals are obtainable without duplicates and full packs cannot charge',()=>{
  let wallet={...freshWallet(),coins:5000}
  assert.equal(wallet.owned.length,12)
  for(const pack of packs) {
    assert.equal(packIds(pack).length,6)
    for(let i=0;i<6;i++) {
      const next=openPack(wallet,pack)
      assert.ok(packIds(pack).includes(next.owned.at(-1)))
      assert.equal(wallet.coins-next.coins,price(pack))
      wallet=next
    }
    assert.equal(openPack(wallet,pack),null)
  }
  assert.equal(new Set(wallet.owned).size,96)
  assert.equal(new Set(avatars).size,96)
  assert.equal(openPack({...freshWallet(),coins:0},packs[1]),null)
})
test('seasonal packs discount the right month only',()=>{
  assert.equal(price(packs[0],12),15)
  assert.equal(price(packs[1],12),25)
  assert.equal(price(packs[1],3),15)
  assert.equal(price(packs[0],3),25)
  assert.equal(price(packs[7],10),15)
})
test('all four boxes can be correct and legacy questions still play',()=>{
  const question={text:'Pick one',answers:['A','B','C','D'],correct:[0,1,2,3]}
  const set={title:'All four',questions:[question]}
  assert.equal(validate(set),undefined)
  assert.ok(validate({...set,questions:[{...question,correct:[]}]}))
  assert.ok(validate({...set,questions:[{...question,correct:[4]}]}))
  assert.equal(accepts({...question,correct:1},0),false)
  assert.equal(accepts({...question,correct:1},1),true)
  for(const choice of question.correct) {
    const rooms=new Rooms()
    const owner=rooms.handle('host',{set,name:'Player',avatar:59})
    const state=rooms.handle('start',{...owner,time:0})
    assert.equal(state.question.correct,undefined)
    const reveal=rooms.handle('answer',{...state,key:owner.key,choice})
    assert.equal(reveal.me.score,100)
    assert.equal(state.me.answer,null)
    assert.deepEqual(reveal.question.correct,question.correct)
  }
})
