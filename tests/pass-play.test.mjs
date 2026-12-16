import test from 'node:test'
import assert from 'node:assert/strict'
import { createSharedGame } from '../public/pass-play.js'
import { avatars, starterIds } from '../public/collection.js'
import { modes } from '../public/modes.js'

const set={title:'Space',questions:[{text:'Pick the planet',answers:['Mars','Ice'],correct:0}]}
const players=(...ids)=>ids.map((avatar,i)=>({name:'Player '+(i+1),avatar}))
const owl=avatars.indexOf('Owl')

test('every shared player needs one distinct Pal from the collection',()=>{
  const create=(...ids)=>createSharedGame(set,players(...ids),'classic',starterIds)
  for(const missing of [null,undefined,'0',-1,owl]) assert.throws(()=>create(1,missing),/collection/)
  assert.throws(()=>create(0,0),/different Pal/)
  assert.throws(()=>create(2,7,1,7),/different Pal/)
  assert.throws(()=>create(0),/2 to 8/)
  assert.throws(()=>create(...starterIds.slice(0,9)),/2 to 8/)
})

test('every shared mode allows its full roster including the first starter and an unlocked Pal',()=>{
  const owned=Object.freeze([...starterIds,owl])
  for(const {id} of modes) {
    const picks=id==='cyber'?players(owl,0):players(owl,7,5,3,11,0,1,6)
    const {room,seats}=createSharedGame(set,picks,id,owned)
    room.handle('start',{...seats[0],time:0})
    assert.deepEqual(seats.map(seat=>{
      const {name,avatar}=room.handle('state',seat).me
      return {name,avatar}
    }),picks)
  }
})

test('choices follow the player through bonus turns, a change of rank and Play Again',()=>{
  const owned=[...starterIds,owl]
  const picks=players(owl,0)
  const game=createSharedGame(set,picks,'treasure',owned)
  const {room,seats:[first,second]}=game
  const act=(seat,action,fields={})=>{
    const {index,phase,round}=room.handle('state',seat)
    return room.handle(action,{...seat,index,phase,round,...fields})
  }
  act(first,'start',{time:0})
  act(first,'answer',{choice:1})
  const reveal=act(second,'answer',{choice:0})
  assert.ok(reveal.me.turn)
  assert.equal(reveal.me.avatar,0)
  act(second,'bonus',{step:0,move:1})
  let results=act(first,'next')
  assert.equal(results.total,10)
  for(let i=1;i<10;i++){
    assert.equal(results.index,i)
    act(first,'reveal')
    results=act(first,'next')
  }
  assert.equal(results.phase,'results')
  assert.deepEqual(results.players.map(({name,avatar})=>({name,avatar})),[picks[1],picks[0]])
  const replay=createSharedGame(set,game.players,game.gameMode,owned)
  assert.deepEqual(replay.seats.map(({me:{name,avatar}})=>({name,avatar})),picks)
})
