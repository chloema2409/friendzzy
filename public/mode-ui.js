import { availableModes } from './library.js'
import { arcadePuzzle } from './arcade-ui.js'
import { modeInfo, signalPrize, tipPrize, rallyPoints, factoryIncome, shieldChoices } from './modes.js'
import { scene, prop } from './mode-art.js'
import { icon, esc, pal } from './ui.js'
import { avatars } from './collection.js'

export function modeGallery(context,kind) {
  const games=availableModes(kind)
  const filters=['All','Space','Ocean','Arcade','Strategy','Puzzles','Memory',...(games.some(m=>m.soloOnly)?['Solo only']:[])]
  return `<section class="wrap mode-page">
    <div class="mode-heading"><h2>Choose a game mode</h2><p>${esc(context)}</p></div>
    <div class="game-filters" role="group" aria-label="Filter games">${filters.map((label,i)=>`<button data-do="filter-games" data-id="${label}" aria-pressed="${!i}">${label}${!i?' <b>'+games.length+'</b>':''}</button>`).join('')}</div>
    <div class="mode-grid">${games.map(m=>`<button class="panel mode-card" data-do="pick-mode" data-id="${m.id}" aria-label="${m.name}" ${m.soloOnly?'aria-description="Solo only"':''}>
      ${scene(m.id)}
      ${m.soloOnly?'<span class="exclusive">Solo only</span>':''}
      <span class="mode-caption"><strong>${m.name}</strong><small>${m.description}</small></span>
    </button>`).join('')}</div>
  </section>`
}
export function filterGames(app,category) {
  for(const button of app.querySelectorAll('[data-do=filter-games]'))
    button.setAttribute('aria-pressed',String(button.dataset.id===category))
  for(const card of app.querySelectorAll('.mode-card')) {
    const m=modeInfo(card.dataset.id)
    card.hidden=category==='Solo only'?!m.soloOnly:category!=='All'&&m.category!==category
  }
}
export function modeBanner(id) {
  const m=modeInfo(id||'classic')
  return `<div class="mode-banner">${scene(m.id)}<div><h3>${m.name}</h3><p>${m.description}</p></div></div>`
}
const smallPal=id=>`<span class="food">${pal(id)}<b>${avatars[id]}</b></span>`
const button=(move,name,detail='',disabled=false)=>`<button data-do="bonus" data-id="${move}" class="mini-choice" ${disabled?'disabled':''}>${name}${detail?'<small>'+detail+'</small>':''}</button>`
const row=content=>`<div class="mini-options">${content}</div>`
const heading=(title,desc)=>`<h2>${title}</h2><p>${desc}</p>`
const handle=code=>`<span class="signal-code"><b>@${esc(code.split('_')[0])}</b>${code.includes('_')?'_'+esc(code.split('_')[1]):''}</span>`
const meter=(full,total)=>`<div class="cells">${Array.from({length:total},(_,i)=>`<i class="${i<full?'charged':''}"></i>`).join('')}</div>`
function puzzle(id,p) {
  const t=p.turn, n=p.arcade.meter
  switch(id) {
    case 'cyber':
      return `<div class="signal-show">${heading('Lock in the handle','Remember the name and digits for '+signalPrize(n)+' bonus points.')}
        ${handle(t.code)}<button data-do="hide-signal" class="btn purple">Hide & play ${icon('right',18)}</button></div>
        <div class="signal-guess" hidden>${heading('Which handle did you see?','Match both the name and the digits.')}
        ${row(t.options.map((code,i)=>button(i,handle(code))).join(''))}</div>`
    case 'cafe':
      return heading('Finish the order','One treat is ready. Pick the missing one for a '+tipPrize(n)+' point tip.')+
        `<div class="cafe-order">${pal(t.customer)}<div class="order-bubble">${t.order.map(smallPal).join('<b>+</b>')}</div>
        <div class="tray"><span>Ready</span>${smallPal(t.ready)}</div></div>`+
        row(t.options.map((food,i)=>button(i,smallPal(food))).join(''))
    case 'treasure':
      return heading('Choose one chest','The chests hide 25, 75 and 145 points. Which one holds the crown jewel?')+
        row(['Ruby','Emerald','Sapphire'].map((s,i)=>button(i,prop('chest')+s)).join(''))
    case 'rally':
      return heading(t.comet?'Comet boost!':'Ready for launch?',t.comet?'A boost uses all your fuel and earns 35 extra points.':'A boost uses all fuel for 65 points per cell. Every third question gives a comet boost.')+
        `<div class="machine">${prop('bolt')}<div>Fuel · ${n}/3${meter(n,3)}</div></div>`+
        row(button(0,'Charge',n===3?'Tank full':'+1 fuel · +30 pts',n===3)+button(1,'Boost',n?'+'+rallyPoints(n,t.comet)+' pts':'No fuel',!n)+button(2,'Cruise','+60 pts'))
    case 'fish':
      return heading('Reel in a catch!','Tap when the marker hits gold for 135 pts or green for 80. A steady catch always earns 55.')+
        `<div class="cast" style="--target:${t.center}%"><i></i><em></em><b id="bobber"></b></div>
        <div class="catch-actions"><button class="btn purple" data-do="reel">Reel in!</button>${button(101,'Steady catch')}</div>`
    case 'factory':
      return heading('Run the factory','Each machine makes 20 points every bonus turn, starting next turn.')+
        `<div class="machine">${prop('gear')}<div>Production · +${factoryIncome(n)} pts${meter(n,4)}</div></div>
        ${row(button(0,'Build',n===4?'Factory full':'+1 machine',n===4)+button(1,'Ship crate','+65 pts'))}`
    case 'dig': {
      const dug=t.digs.length
      return heading('Find the dino egg','Hot is one step away, warm is two, cold is farther. Count across and down.')+
        '<div class="dig-grid">'+Array.from({length:9},(_,i)=>{
          const clue=t.digs.find(d=>d.cell===i)
          return clue?`<span class="dug warm${clue.heat}">${['','Hot','Warm','Cold'][clue.heat]}</span>`:
            `<button data-do="bonus" data-id="${i}" aria-label="Dig tile ${i+1}">${i+1}</button>`
        }).join('')+'</div><strong>'+ (3-dug)+' digs left · Find it now for '+[150,105,70][dug]+' pts</strong>'
    }
    case 'keep':
      return heading('Defend the castle','Each flame uses one shield. Block all the flames for points. You can store four shields.')+
        `<div class="machine">${pal(24)}<div>Shields · ${n}/4${meter(n,4)}</div><div class="flames">${t.flames} ${t.flames===1?'flame':'flames'}</div></div>`+
        row(shieldChoices.map((c,i)=>button(i,c.name,'+'+c.gain+' shield'+(c.gain===1?'':'s')+' · '+c.prize+' pts')).join(''))
    default:return arcadePuzzle(id,p)
  }
}
export function turnScreen(s) {
  const {me,gameMode:id,index,total}=s
  const m=modeInfo(id)
  return `<section class="panel mini-game play-${id}">
    <div class="mini-banner">${scene(id)}<div><h3>${m.name}</h3><strong>${icon('check',18)} Correct! +${me.earned} pts</strong></div></div>
    <div class="puzzle">${puzzle(id,me)}</div>
    <div class="turn-footer">Question ${index+1} of ${total}${index+1===total?' · Last turn':''}</div>
  </section>`
}
export function turnResult(p) {
  const r=p?.result
  if(!r) return ''
  const art=r.food!=null?smallPal(r.food):r.fish!=null?pal(r.fish):r.egg!=null?prop('egg'):''
  const prizes=r.chests?`<div class="opened">${r.chests.map((v,i)=>`<span class="${i===r.pick?'picked':''}">${prop('chest')}${v}</span>`).join('')}</div>`:''
  return `<div class="bonus-outcome" role="status">${art}<div><strong>+${r.bonus} bonus pts</strong><p>${esc(r.message)}</p></div>${prizes}</div>`
}
