import { neighbours, patch, ringTop, tideCost, tidePoints, tideUsed, words } from './arcade.js'
import { icon, pal, esc } from './ui.js'
import { prop } from './mode-art.js'
import { avatars } from './collection.js'

const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const info=(title,desc)=>`<h2>${title}</h2><p>${desc}</p>`
const status=text=>`<div class="game-readout" role="status">${text}</div>`
const board=(width,html,style='')=>`<div class="bonus-board ${style}" style="--cols:${width}">${html}</div>`
const tile=(move,html,style='',disabled=false,label='')=>`<button type="button" data-do="bonus" data-id="${move}" class="tile ${style}" ${disabled?'disabled':''} ${label?'aria-label="'+esc(label)+'"':''}>${html}</button>`
const pad=(html,style='')=>`<span class="tile ${style}">${html}</span>`
const options=names=>board(names.length,names.map((text,i)=>tile(i,text,'word-tile')).join(''))
const symbols=['◆','●','▲','★']
const chip=i=>pad(symbols[i],'swatch hue'+i)
const memory=(step,show,play)=>step?play:
  `<div class="signal-show">${show}<button data-do="hide-signal" class="btn purple">Got it ${icon('right',18)}</button></div><div class="signal-guess" hidden>${play}</div>`
const numbers=(a,picks)=>a.reduce((n,v,i)=>n+(picks.includes(i)?v:0),0)
const bits=value=>[4,2,1].map(bit=>value&bit?'☀':'☾').join(' ')
const frozen=(centre,layer,moving=false)=>`<span class="ice ${moving?'moving-ice':''}" style="left:${centre}%;bottom:${layer*22}px">❄</span>`
const highlight=on=>on?'lit':''
const sprite=id=>`<span class="sprite">${pal(id)}</span>`
function constellation(t) {
  const points=Array.from({length:t.next-1},(_,i)=>{
    const cell=t.tiles.indexOf(i+1)
    return (cell%3*100+50)+','+(Math.floor(cell/3)*100+50)
  })
  return `<svg class="star-lines" aria-hidden="true" viewBox="0 0 300 300"><polyline points="${points.join(' ')}" fill="none" stroke="#a3fff1" stroke-width="5"/></svg>`
}
const lamp=i=>i?prop('gem'):'○'

export function arcadePuzzle(id,p) {
  const t=p.turn,s=t.step,a=p.arcade
  switch(id){
    case 'drift':return info('Fly through the next row','Tap your lane or one beside it. Dodge the rocks, grab stars and fly through all three rows.')+
      board(3,[s+2,s+1,s].map(i=>i>2?list(3,()=>pad('✦','passed')):t.lanes[i].map((v,x)=>{
        const item=[prop('rock'),'·',prop('star')][v]
        return i===s?tile(x,item,'flight',Math.abs(x-t.lane)>1,['Asteroid','Clear','Star'][v]+' · lane '+(x+1)):pad(item,'ahead')
      }).join('')).join('')+list(3,i=>pad(i===t.lane?prop('ship'):'','ship')),'space-board')+
      status('Flight '+(s+1)+'/3 · '+t.stars+' stars')
    case 'beat':return memory(s,
      info('Remember the beat','Read the pads from left to right. You’ll play them back from memory.')+board(t.track.length,t.track.map(chip).join('')),
      info('Play the beat','Tap the symbols in order.')+status(s+' of '+t.track.length+' notes')+
      board(2,symbols.map((v,i)=>tile(i,v,'hue'+i)).join(''),'square-board'))
    case 'dive':return info('How deep will you go?','Diving adds 30 pts and uses 1 to 3 air. At zero you surface safely. Below zero you keep just 10 pts.')+
      board(6,list(6,i=>pad(i<t.air?'◉':'○',i<t.air?'ocean':'dim')))+
      status(t.air+' air · '+t.pearls+' pts in pearls')+options(['Surface','Dive deeper'])
    case 'snow':return info('Stack the ice','Drop three blocks. A close landing earns 50 pts, an overlap 30. A steady drop guarantees 20.')+
      `<div class="ice-stack">${t.centres.map((c,i)=>frozen(c,i)).join('')}${frozen(15,s+2,true)}</div>`+
      status(s+'/3 stacked · '+t.points+' pts')+
      `<div class="catch-actions"><button data-do="stack-ice" class="btn purple">Drop!</button>${tile(101,'Steady drop','word-tile')}</div>`
    case 'warp':return info('Where will you land?','Start at gate '+(t.from+1)+'. Move '+t.steps+' '+(t.steps===1?'gate':'gates')+(t.clockwise?' clockwise.':' anticlockwise.'))+
      board(3,[0,1,2,7,-1,3,6,5,4].map(i=>i<0?pad(t.clockwise?'↻':'↺','spin-arrow'):tile(i,i+1,i===t.from?'lit':'')).join(''),'square-board')
    case 'orchard':return info(t.sun?'Sunshine sale!':'Grow your orchard','Fruit sales clear your trees. Every third question, fruit sells for 60 pts per tree. Juice lets you keep growing.')+
      board(5,list(5,i=>i<a.meter?pad(sprite(65),'lit'):pad('+','dim')))+status(a.meter+' of 5 trees')+
      board(3,tile(0,'Plant<small>+35 pts</small>','word-tile',a.meter===5)+tile(1,'Sell fruit<small>+'+a.meter*(t.sun?60:35)+' pts</small>','word-tile',!a.meter)+tile(2,'Juice<small>+'+(40+a.meter*10)+' pts</small>','word-tile'))
    case 'brew':return info('Brew '+t.target+' drops','Pick two different bottles that add up to exactly '+t.target+'.')+
      status(numbers(t.ingredients,t.picks)+' / '+t.target+' drops')+
      board(4,t.ingredients.map((v,i)=>tile(i,sprite(85)+'<b>'+v+'</b>','recipe '+highlight(t.picks.includes(i)),t.picks.includes(i))).join(''))
    case 'ghost':return memory(s,info('Watch the windows','Remember all three ghosts before the lights go out.')+
      board(3,list(9,i=>pad(t.lit.includes(i)?sprite(55):'·',t.lit.includes(i)?'lit':'dim')),'square-board'),
      info('Where were the ghosts?','Tap the three windows you remember.')+
      board(3,list(9,i=>tile(i,t.picks.includes(i)?'✓':'?',highlight(t.picks.includes(i)),t.picks.includes(i),'Window '+(i+1))),'square-board')+status(s+' of 3 selected'))
    case 'volt':return info('Higher or lower?','Next number · 1 to 9, never the same. Each right call adds 45 pts. Bank early or risk dropping to 10.')+
      status(prop('bolt')+' '+t.last+' · '+t.charge+' pts')+options(['Lower','Higher','Bank'])
    case 'prism':return info('Light every crystal','Tap a tile to flip it and its two neighbours. The diagonal stays the same.')+
      board(2,list(4,i=>{
        const on=!!(t.lights&(1<<i))
        return tile(i,lamp(on),on?'lit':'night',false,'Crystal '+(i+1)+(on?' lit':' dark'))
      }),'square-board')+status((4-s)+' switches left')
    case 'reef':return info('Who’s alone?','Everyone has a twin except one. Tap the sea creature that needs a buddy.')+
      board(3,t.tiles.map((v,i)=>tile(i,sprite(30+v),'ocean',false,avatars[30+v])).join(''),'square-board')
    case 'mine':return info('Mine the richest path','Pick one crystal per row. Go straight down or diagonally. Each gem is worth 6 pts.')+
      board(3,t.values.map((v,i)=>{
        const allowed=Math.floor(i/3)===s&&(!s||Math.abs(i%3-t.picks.at(-1)%3)<=1)
        return tile(i,prop('gem')+v,allowed?'mineral':t.picks.includes(i)?'lit':'dim',!allowed)
      }).join(''),'square-board')+status('Collected · '+numbers(t.values,t.picks)+' gems')
    case 'trail':return info('Follow the trail','Start on the green tile. Follow each arrow one square, then tap your final stop.')+
      status(t.route.slice(1).map((n,i)=>({'-3':'↑','3':'↓','1':'→','-1':'←'})[n-t.route[i]]).join('  '))+
      board(3,list(9,i=>tile(i,i+1,highlight(i===t.route[0]))),'square-board')
    case 'mail':return info('Sort the air mail','Send the package to the matching symbol. The ports move after every delivery!')+
      board(1,chip(t.parcels[s]),'single-symbol')+
      board(4,t.ports.map((v,i)=>tile(i,symbols[v],'hue'+v)).join(''))+status(t.sent+' delivered · Package '+(s+1)+' of 4')
    case 'vault':return info('Find the vault number','Make a guess. The numbers left in play show where to look next.')+
      status('Try '+t.low+'–'+t.high+' · '+(4-s)+' guesses left')+
      board(5,list(15,i=>tile(i+1,i+1,'',i+1<t.low||i+1>t.high)))
    case 'stars':return info('Trace a constellation','Tap the stars from 1 to 6. Three mistakes end your turn.')+
      board(3,t.tiles.map((n,i)=>n?tile(i,n,n<t.next?'lit':'star-dot',n<t.next):pad('✧','sky-dot')).join('')+constellation(t),'square-board space-board')+
      status('Next star · '+t.next+' · '+(3-t.misses)+' lives')
    case 'tide':return info('Fill your net','Pick fish worth the most points. Each fish takes up 1 to 4 spaces. Land your catch when you’re ready.')+
      board(3,t.values.map((v,i)=>tile(i,sprite(i+30)+v+' pts<small>Size '+tideCost[i]+'</small>','word-tile '+highlight(t.picks.includes(i)),t.picks.includes(i)||tideCost[i]+tideUsed(t)>5)).join(''))+
      status(tideUsed(t)+'/5 spaces · '+tidePoints(t)+' pts')+tile(6,'Land catch','word-tile')
    case 'pairs':return info('Find three pairs','Turn over two cards at a time. Tap a new card to hide a missed pair.')+
      board(3,t.tiles.map((n,i)=>{
        const done=t.matched.includes(i),open=done||t.picks.includes(i)
        return tile(i,open?sprite(n):'?',done?'lit':open?'':'night',done||t.picks.length===1&&open,open?avatars[n]:'Card '+(i+1))
      }).join(''),'square-board')+status((6-Math.floor(s/2))+' attempts left')
    case 'spell':return info('Name the animal','Unscramble the letters. Correct letters stick. You have three lives.')+
      status(t.picks.map(i=>t.letters[i]).join(' ')+' _'.repeat(words[t.word].length-t.picks.length))+
      board(3,t.letters.map((v,i)=>tile(i,v,highlight(t.picks.includes(i)),t.picks.includes(i))).join(''),'square-board')+status((3-t.misses)+' lives')
    case 'slide':return info('Fix the tiles','Slide a neighbour into the gap. Make 1, 2, 3 on top and 4, 5, blank below.')+
      board(3,t.tiles.map((v,i)=>tile(i,v||'',!v?'dim':highlight(v===i+1),!neighbours(t.tiles.indexOf(0),3,6).includes(i))).join(''),'square-board')+status((14-s)+' slides left')
    case 'mirror':return info('Mirror the stars','Flip left and right. Tap four squares on the right to reflect the stars on the left.')+
      `<div class="reflections">${board(3,list(9,i=>pad(t.lit.includes(i)?'★':'·','night')))}${board(3,list(9,i=>tile(i,t.picks.includes(i)?'★':'·',highlight(t.picks.includes(i)),t.picks.includes(i),'Square '+(i+1))))}</div>`+
      status(s+' of 4 reflections')
    case 'maze':return info('Find the exit','Move the spark one square at a time. Reach the flag before you run out of energy.')+
      board(4,list(16,i=>t.walls.includes(i)?pad('×','maze-wall'):tile(i,i===t.pos?prop('bolt'):i===15?'⚑':'·',i===15?'lit':'',!neighbours(t.pos,4,16).includes(i),'Square '+(i+1)+(i===15?' exit':''))),'square-board')+status((10-s)+' moves left')
    case 'scale':return info('Balance the cakes','Pick exactly three cakes that weigh the same as the tray on the left.')+
      status(t.total+' g   ⇄   '+numbers(t.cakes,t.picks)+' g')+board(5,t.cakes.map((v,i)=>tile(i,sprite(36+i)+v+'g','recipe '+highlight(t.picks.includes(i)),t.picks.includes(i))).join(''))
    case 'logic':return info('Find the sun and moon code','Pick a pattern. Each clue tells you how many symbols are in the right spot. You have five tries.')+
      board(2,list(8,i=>{
        const clue=t.clues.find(c=>c.value===i)
        return tile(i,bits(i)+(clue?'<small>'+clue.hits+' right</small>':''),'code-tile',!!clue)
      }))+status((5-s)+' guesses left')
    case 'tower':return info('Move the rings','Tap one tower to lift its top ring, then another to place it. Move all rings to the right. Smaller rings go on top.')+
      board(3,list(3,i=>{
        const top=ringTop(t.pegs,i)
        const rings=list(3,r=>t.pegs[r]===i?`<i class="ring ring${r} ${t.held===r?'lift':''}"></i>`:'')
        return tile(i,rings,'tower-post',t.held<0?top<0:top>=0&&top<t.held,'Tower '+(i+1)+(t.held>=0&&top===t.held?' selected':''))
      }))+status((14-Math.floor(s/2))+' moves left · '+(t.held<0?'Pick a ring':'Place the ring'))
    case 'bloom':{
      const garden=patch(t.tiles,0)
      return info('Grow from the top left','Choose a symbol below to change your patch. Touching flowers of the same kind join it. Fill the garden!')+
        board(4,t.tiles.map((v,i)=>pad(symbols[v],'hue'+v+(garden.includes(i)?' growing':''))).join(''),'garden')+
        board(4,symbols.map((v,i)=>tile(i,v,'hue'+i,i===t.tiles[0])).join(''))+status(garden.length+'/16 flowers · '+(7-s)+' moves left')
    }
    case 'crush':return info('Pop the biggest groups','Tap any gem to pop it and matching neighbours. A group of 3 earns 18 pts, a group of 6 earns 72!')+
      board(4,t.tiles.map((v,i)=>v<0?pad('','dim'):tile(i,symbols[v],'hue'+v)).join(''),'square-board')+
      status(t.points+' pts · '+(4-s)+' taps left')
  }
}
