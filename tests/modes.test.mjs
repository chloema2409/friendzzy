import test from 'node:test'
import assert from 'node:assert/strict'
import { allModes, availableModes } from '../public/library.js'
import { prismMask } from '../public/arcade.js'
import { Rooms } from '../rooms.mjs'
import { modes, startPlayer, clearAnswer, revealAnswer, playTurn, validArcade, publicPlayer } from '../public/modes.js'
import { modeGallery, modeBanner, turnScreen, turnResult } from '../public/mode-ui.js'

const q={text:'Choose the planet',answers:['Mars','Ice'],correct:0}
const set={title:'Space',questions:[q,q]}
function room(id) {
  const game=new Rooms()
  const h=game.handle('host',{set,gameMode:id,name:'Tess',avatar:1})
  const g=game.handle('join',{code:h.code,name:'Pip',avatar:3})
  const see=who=>game.handle('state',who)
  const send=(who,action,fields={})=>{
    const {index,phase,round}=see(who)
    return game.handle(action,{code:who.code,key:who.key,index,phase,round,...fields})
  }
  return {game,h,g,see,send}
}
const answer=(id,p,index=0,right=true)=>{
  clearAnswer(p)
  p.answer=right?0:1
  revealAnswer(id,p,q,index)
}
const best=(id,t)=>({
  cafe:()=>t.options.findIndex(x=>t.order.includes(x)),
  drift:()=>t.lanes[t.step].findIndex((n,i)=>n&&Math.abs(t.lane-i)<=1),
  beat:()=>t.track[t.step],dive:()=>0,snow:()=>50,orchard:()=>0,volt:()=>2,
  warp:()=>(t.from+(t.clockwise?1:-1)*t.steps+8)%8,
  brew:()=>t.ingredients.findIndex((v,i)=>t.step?i!==t.picks[0]&&v+t.ingredients[t.picks[0]]===t.target:
    t.ingredients.some((other,j)=>j!==i&&other+v===t.target)),
  ghost:()=>t.lit[t.step],trail:()=>t.route.at(-1),mine:()=>t.step*3+1,
  prism:()=>{
    const toggles=Array.from({length:16},(_,n)=>prismMask.filter((_,i)=>n&(1<<i)))
    const solution=toggles.find(seq=>seq.reduce((v,mask)=>v^mask,t.lights)===15)
    return prismMask.indexOf(solution[0])
  },
  reef:()=>t.tiles.findIndex(n=>t.tiles.indexOf(n)===t.tiles.lastIndexOf(n)),
  mail:()=>t.ports.indexOf(t.parcels[t.step]),vault:()=>Math.floor((t.low+t.high)/2),
  dig:()=>t.digs.length,treasure:()=>1,fish:()=>t.center,keep:()=>0,rally:()=>1,factory:()=>1
})[id]()
test('gallery and mode banners include every mode',()=>{
  const html=modeGallery('Solo <Quiz>')
  assert.equal(modes.length,24)
  assert.equal(allModes.length,36)
  assert.equal(new Set(allModes.map(m=>m.id)).size,36)
  for(const kind of ['host','shared','solo',undefined]){
    const gallery=modeGallery('Quiz',kind)
    assert.equal((gallery.match(/data-do="pick-mode"/g)||[]).length,availableModes(kind).length)
    assert.equal(gallery.includes('undefined'),false)
    assert.equal(gallery.includes('Solo only'),kind!=='host'&&kind!=='shared')
  }
  assert.match(html,/Solo &lt;Quiz&gt;/)
  for(const {id,name} of allModes) {
    assert.ok(modeBanner(id).includes(name))
    assert.ok(html.includes('aria-label="'+name+'"'))
    assert.ok(html.includes('art-'+id))
  }
})
for(const {id,name} of modes) test(name+' works for both players, guards turns and resets on replay',()=>{
  const {h,g,see,send}=room(id)
  assert.equal(see(g).gameMode,id)
  const start=send(h,'start',{time:0})
  let hostWord
  if(id==='cyber') {
    hostWord=start.me.vaultChoices[0]
    send(h,'lock',{choice:0})
    send(g,'lock',{choice:1})
  }
  assert.throws(()=>send(h,'bonus',{step:0,move:1}),{status:409})
  send(g,'answer',{choice:0})
  assert.equal(see(g).me.turn,undefined)
  const reveal=send(h,'answer',{choice:1})
  assert.equal(reveal.me.turn,undefined)
  assert.equal(reveal.me.score,0)
  assert.throws(()=>send(h,'bonus',{step:0,move:1}),{status:409})
  assert.equal(see(g).me.earned,100)
  assert.equal(see(g).me.score,100)
  assert.equal(see(g).me.secret,undefined)
  if(id!=='classic') {
    assert.throws(()=>send(h,'next'),/Wait/)
    assert.throws(()=>send(g,'bonus',{step:0,move:-1}),/available move/)
    assert.throws(()=>send(g,'bonus',{step:0,move:5000}),/available move/)
    assert.throws(()=>send(g,'bonus',{step:1,move:1}),{status:409})
    assert.equal(see(h).players.find(p=>p.id===g.me.id).turn,undefined)
    for(let i=0;i<6&&see(g).me.turn;i++) {
      const s=see(g)
      assert.ok(validArcade(id,s.me))
      assert.match(turnScreen(s),/mini-game/)
      const move=id==='cyber'?s.me.turn.options.indexOf(hostWord):best(id,s.me.turn)
      send(g,'bonus',{step:i,move})
      assert.throws(()=>send(g,'bonus',{step:i,move}),{status:409})
    }
    const p=see(g).me
    assert.ok(validArcade(id,p))
    assert.ok(p.result.bonus>0)
    assert.ok(turnResult(p).includes('bonus pts'))
    assert.equal(p.score,100+p.result.bonus)
    assert.throws(()=>send(g,'bonus',{step:0,move:1}),{status:409})
    assert.equal(see(h).players[0].score,p.score)
  }
  send(h,'next')
  assert.equal(see(g).me.result,undefined)
  send(h,'answer',{choice:0})
  send(g,'answer',{choice:0})
  assert.throws(()=>send(g,'next',{skip:true}),{status:403})
  let end=send(h,'next',{skip:true})
  assert.equal(end.total,10)
  for(let i=2;i<10;i++){
    assert.equal(end.index,i)
    send(h,'reveal')
    end=send(h,'next')
  }
  assert.equal(end.phase,'results')
  assert.equal(end.me.turn,undefined)
  assert.ok(!end.players.some(p=>p.playing))
  send(h,'again')
  for(const p of [h,g]){
    assert.equal(see(p).me.score,0)
    assert.equal(see(p).me.arcade?.bonus||0,0)
    assert.equal(see(p).me.result,undefined)
  }
})

test('café orders have one solution and build a tip streak',()=>{
  const id='cafe'
  const p=startPlayer(id)
  for(let i=0;i<14;i++){
    answer(id,p,i)
    const t=p.turn
    assert.equal(new Set(t.options).size,3)
    const choice=best(id,t)
    assert.ok(choice>=0)
    assert.ok(!t.options.includes(t.ready))
    playTurn(id,p,choice)
    assert.equal(p.arcade.meter,i+1)
  }
  answer(id,p)
  playTurn(id,p,(best(id,p.turn)+1)%3)
  assert.equal(p.result.bonus,0)
  assert.equal(p.arcade.meter,0)
})

test('fuel, production and shields carry over with different tradeoffs',()=>{
  const p=startPlayer('rally')
  for(let i=0;i<3;i++){answer('rally',p,i);playTurn('rally',p,i===2?1:0)}
  assert.equal(p.result.bonus,230)
  assert.equal(p.arcade.meter,0)
  answer('rally',p)
  assert.throws(()=>playTurn('rally',p,1))
  const factory=startPlayer('factory')
  answer('factory',factory)
  playTurn('factory',factory,0)
  assert.equal(factory.result.bonus,0)
  answer('factory',factory)
  playTurn('factory',factory,1)
  assert.equal(factory.result.bonus,85)
  const keep=startPlayer('keep')
  answer('keep',keep,0)
  playTurn('keep',keep,2)
  assert.equal(keep.result.bonus,130)
  answer('keep',keep,1)
  playTurn('keep',keep,2)
  assert.equal(keep.result.bonus,0)
  assert.equal(keep.arcade.meter,0)
})
test('digs give distance clues, reject repeats and keep the egg hidden',()=>{
  const p=startPlayer('dig')
  answer('dig',p)
  p.secret=8
  playTurn('dig',p,0)
  assert.equal(p.turn.digs[0].heat,3)
  assert.equal(publicPlayer(p).secret,undefined)
  assert.throws(()=>playTurn('dig',p,0))
  playTurn('dig',p,7)
  assert.equal(p.turn.digs[1].heat,1)
  playTurn('dig',p,8)
  assert.equal(p.result.bonus,70)
})
test('Dino Dig shows the baby Rex on the card, the banner and a successful dig',()=>{
  const p=startPlayer('dig')
  answer('dig',p)
  p.secret=0
  const rex=/class="hatchling"/
  assert.match(modeGallery('Solo','solo'),rex)
  assert.match(modeBanner('dig'),rex)
  assert.match(turnScreen({gameMode:'dig',me:p,index:0,total:1}),rex)
  playTurn('dig',p,0)
  assert.equal(p.result.bonus,150)
  assert.equal(validArcade('dig',p),true)
  assert.match(turnResult(publicPlayer(p)),rex)
  answer('dig',p,1)
  p.secret=0
  for(const tile of [1,2,3]) playTurn('dig',p,tile)
  assert.equal(p.result.bonus,15)
  assert.doesNotMatch(turnResult(p),rex)
  assert.match(turnResult(p),/egg was in tile 1/)
  assert.equal(validArcade('dig',p),true)
  p.result.hatched='yes'
  assert.equal(validArcade('dig',p),false)
})
test('fishing rewards accuracy and offers a steady, untimed option',()=>{
  for(const [move,points] of [[0,15],[30,80],[50,135],[101,55]]){
    const p=startPlayer('fish')
    answer('fish',p)
    p.turn.center=50
    playTurn('fish',p,move)
    assert.equal(p.result.bonus,points)
  }
})
test('unknown modes and invalid peer puzzle values are refused',()=>{
  assert.throws(()=>room('unknown'),/Choose a game mode/)
  assert.equal(validArcade('bad',{}),false)
  const p=startPlayer('cyber')
  answer('cyber',p)
  p.turn.options[0]='invalid'
  assert.equal(validArcade('cyber',p),false)
})
