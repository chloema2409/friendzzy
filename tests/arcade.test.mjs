import test from 'node:test'
import assert from 'node:assert/strict'
import { Rooms } from '../public/rooms.js'
import { allModes } from '../public/library.js'
import { makeTurn, neighbours, stepOf, words } from '../public/arcade.js'
import { startPlayer, revealAnswer, playTurn, validArcade } from '../public/modes.js'
import { turnScreen, turnResult } from '../public/mode-ui.js'

const question={text:'Pick a planet',answers:['Mars','Moon'],correct:0}
const begin=id=>{
  const p=startPlayer(id)
  p.answer=0
  revealAnswer(id,p,question,0)
  return p
}
const draw=(id,p)=>turnScreen({gameMode:id,me:p,index:0,total:2})
const enabled=html=>[...html.matchAll(/<button [^>]*data-do="bonus" data-id="(\d+)"[^>]*>/g)]
  .filter(([tag])=>!tag.includes('disabled')).map(([,move])=>Number(move))

test('every game can finish using its own displayed buttons, with scores awarded once',()=>{
  for(const {id,soloOnly} of allModes) {
    if(id==='classic')continue
    for(let run=0;run<10;run++) {
      const p=begin(id)
      let i=0
      while(p.turn) {
        assert.ok(i<30,id)
        assert.equal(stepOf(p.turn),i,id)
        assert.equal(validArcade(id,p),!soloOnly,id)
        const html=draw(id,p)
        assert.doesNotMatch(html,/undefined|NaN/)
        const moves=enabled(html)
        assert.ok(moves.length>0,id)
        playTurn(id,p,moves[(run+i)%moves.length])
        i++
      }
      assert.equal(p.score,100+p.result.bonus,id)
      assert.ok(Number.isInteger(p.score)&&p.score>=100,id)
      assert.equal(p.arcade.bonus,p.result.bonus,id)
      assert.ok(turnResult(p).includes('bonus pts'),id)
      assert.throws(()=>playTurn(id,p,0),/available move/)
    }
  }
})

test('solo exclusives cannot be hosted even with a direct room request',()=>{
  const room=new Rooms()
  for(const {id} of allModes.filter(m=>m.soloOnly)){
    assert.throws(()=>room.handle('host',{gameMode:id,name:'Player',avatar:0,set:{title:'Test',questions:[question]}}),/Choose a game mode/)
  }
})

test('Cyber Hack rotates handles and has exactly one match for both parts',()=>{
  const p=startPlayer('cyber')
  const seen=new Set()
  for(let i=0;i<16;i++) {
    const {code,options}=beginSignal(i)
    const [handle,digits]=code.split('_')
    seen.add(handle)
    assert.match(digits,/^\d{2,5}$/)
    assert.equal(options.filter(v=>v===code).length,1)
    assert.equal(options.filter(v=>v.startsWith(handle+'_')).length,2)
    assert.equal(options.filter(v=>v.endsWith('_'+digits)).length,2)
  }
  function beginSignal(i){p.answer=0;revealAnswer('cyber',p,question,i);return p.turn}
  assert.equal(seen.size,16)
  assert.ok(['AuraFarm','LockedIn','SixSeven'].every(s=>seen.has(s)))
})

test('room board data rejects missing, oversized or non-numeric fields',()=>{
  for(const [id,fields] of [['drift',{lanes:[[1,2,0]]}],['brew',{target:'evil'}],['beat',{track:Array(20).fill(1)}],['mine',{step:5}],['vault',{low:-1}]]){
    const p=begin(id)
    Object.assign(p.turn,fields)
    assert.equal(validArcade(id,p),false)
  }
})

test('Star Map draws a line between the stars tapped in order',()=>{
  const p=begin('stars')
  p.turn.tiles=[1,3,0,4,0,0,5,6,2]
  playTurn('stars',p,0)
  playTurn('stars',p,8)
  assert.match(draw('stars',p),/polyline points="50,50 250,250"/)
})

test('the tower and garden games allow multi-step wins',()=>{
  const tower=begin('tower')
  for(const i of [0,2,0,1,2,1,0,2,1,0,1,2,0,2]) playTurn('tower',tower,i)
  assert.equal(tower.result.bonus,150)
  const garden=begin('bloom')
  garden.turn.tiles=[0,0,1,1, 0,1,1,2, 1,1,2,3, 1,2,3,3]
  for(const i of [1,2,3])playTurn('bloom',garden,i)
  assert.equal(garden.result.bonus,156)
})

test('maze and slide boards always have a solution within the move limit',()=>{
  for(let run=0;run<20;run++) {
    const {walls}=makeTurn('maze')
    const open=new Set([0])
    for(const cell of open)for(const n of neighbours(cell,4,16))if(!walls.includes(n)&&n>cell)open.add(n)
    assert.ok(open.has(15))
    const p=begin('slide')
    const queue=[{board:p.turn.tiles,steps:[]}]
    const seen=new Set()
    for(const {board,steps} of queue){
      const key=board.join('')
      if(key==='123450') {
        assert.ok(steps.length>0&&steps.length<=8)
        for(const i of steps)playTurn('slide',p,i)
        break
      }
      if(seen.has(key))continue
      seen.add(key)
      const gap=board.indexOf(0)
      for(const i of neighbours(gap,3,6)){
        const next=[...board]
        next[gap]=board[i]
        next[i]=0
        queue.push({board:next,steps:[...steps,i]})
      }
    }
    assert.ok(p.result?.bonus>0)
  }
})

test('scrambled words support repeated letters and reject reusing a tile',()=>{
  const p=begin('spell')
  const word=words[p.turn.word]
  for(const letter of word){
    const move=p.turn.letters.findIndex((v,i)=>v===letter&&!p.turn.picks.includes(i))
    playTurn('spell',p,move)
    if(p.turn)assert.throws(()=>playTurn('spell',p,move))
  }
  assert.equal(p.result.bonus,150)
})
