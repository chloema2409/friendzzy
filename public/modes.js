// The room owner (or the solo game) generates each turn and awards all points.
import {points, shuffle, accepts} from './rules.js'

import { makeTurn, playArcade, validBoard } from './arcade.js'
import { modeInfo } from './library.js'
export { modeInfo, modes } from './library.js'

const handles=['AuraFarm','LockedIn','SixSeven','ClutchMode','NoCap','Lowkey','MainChar','WChat','InfiniteAura','InMyEra','OnLoop','SideQuest','PeakForm','ZeroPing','LevelMax','VibeCheck']
function signal(p,index) {
  const tag=handles[(index+(p.id||1)-1)%handles.length]
  const other=shuffle(handles.filter(h=>h!==tag))[0]
  const digits=Array.from({length:Math.min(5,2+Math.floor(p.arcade.wins/2))},()=>random(10))
  const code=tag+'_'+digits.join('')
  const position=random(digits.length)
  const decoy=other+'_'+digits.join('')
  digits[position]=(digits[position]+1+random(9))%10
  return {code,options:shuffle([code,decoy,tag+'_'+digits.join('')])}
}
const isSignal=value=>typeof value==='string'&&(/^[1-6]{3,6}$/.test(value)||
  (handles.includes(value.split('_')[0])&&/^[A-Za-z]+_[0-9]{2,5}$/.test(value)))

export const desserts=[36,37,38,39,40,41]
const random=n=>Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]*n/4294967296)
const check=ok=>{if(!ok) throw Object.assign(new Error('Choose an available move.'),{status:400})}

export function startPlayer(id) {
  return {score:0,hits:0,answer:null,earned:0,streak:0,
    ...(id==='classic'?{}:{arcade:{meter:id==='rally'?1:id==='keep'?2:0,bonus:0,wins:0}})}
}
export function clearAnswer(p) {
  p.answer=null
  p.earned=0
  delete p.turn
  delete p.result
  delete p.secret
}
export function publicPlayer(p) {
  const {secret,...rest}=p
  return structuredClone(rest)
}

function challenge(id,p,index) {
  switch(id) {
    case 'cyber':return signal(p,index)
    case 'cafe': {
      const food=shuffle(desserts)
      const order=shuffle(food.slice(0,2))
      return {customer:random(12),order,ready:food[0],options:shuffle([food[1],food[2],food[3]])}
    }
    case 'treasure':
      p.secret=shuffle([25,75,145])
      return {}
    case 'dig':
      p.secret=random(9)
      return {digs:[]}
    case 'fish': return {center:25+random(51)}
    case 'keep': return {flames:1+(index%3)}
    case 'rally': return {comet:index%3===2}
    case 'factory':return {}
    default:return makeTurn(id,p,index)
  }
}
export function revealAnswer(id,p,question,index) {
  if(!accepts(question,p.answer)) {
    p.streak=0
    if(id==='cyber'||id==='cafe') p.arcade.meter=0
    return
  }
  p.hits++
  p.earned=points(++p.streak)
  p.score+=p.earned
  if(id && id!=='classic') p.turn=challenge(id,p,index)
}

export const rallyPoints=(fuel,comet)=>65*fuel+(comet?35:0)
export const factoryIncome=machines=>20*machines
export const shieldChoices=[{name:'Fortify',gain:2,prize:55},{name:'Patrol',gain:1,prize:85},{name:'Collect',gain:0,prize:130}]
export const signalPrize=chain=>80+Math.min(chain,4)*15
export const tipPrize=chain=>75+Math.min(chain,5)*10
// Hidden prizes and answers stay on the host.
// Players submit a selection, never a score.
export function playTurn(id,p,move) {
  const t=p.turn, a=p.arcade
  check(t && a && Number.isInteger(move) && move>=0)
  const win=(bonus,message,extra={})=>{
    p.result={bonus,message,...extra}
    p.score+=bonus
    a.bonus+=bonus
    if(bonus>0) a.wins++
    delete p.turn
    delete p.secret
  }
  switch(id) {
    case 'cyber':
      check(move<3)
      if(t.options[move]===t.code) {
        const prize=signalPrize(a.meter++)
        win(prize,'Connected! '+t.code+' lit up the city.')
      } else {a.meter=0;win(0,'Signal lost. The code was '+t.code+'.')}
      break
    case 'cafe': {
      check(move<3)
      if(t.order.includes(t.options[move])) {
        win(tipPrize(a.meter++),'Order complete! Your customer left a tip.',{food:t.options[move]})
      } else {a.meter=0;win(0,'Oops! The missing treat was',{food:t.order.find(n=>n!==t.ready)})}
      break
    }
    case 'treasure':
      check(move<3)
      win(p.secret[move],p.secret[move]===145?'You found the crown jewel!':p.secret[move]===75?'A pouch of rubies!':'A handful of pearls!',{chests:p.secret,pick:move})
      break
    case 'rally':
      check(move<3)
      if(move===0) {
        check(a.meter<3)
        a.meter++
        win(30,'Charged up! You have '+a.meter+' of 3 fuel cells.')
      } else if(move===1) {
        check(a.meter>0)
        win(rallyPoints(a.meter,t.comet),t.comet?'Comet boost!':'Blast off!')
        a.meter=0
      } else win(60,'Cruising through the stars. Fuel saved!')
      break
    case 'fish': {
      check(move<=101)
      const distance=Math.abs(t.center-move)
      const level=move===101?1:distance<=8?3:distance<=20?2:0
      win([15,55,80,135][level],['A little nibble!','A steady catch!','Great catch!','Right on target!'][level],{fish:30+[0,1,4,3][level]})
      break
    }
    case 'factory': {
      check(move<=1)
      const income=factoryIncome(a.meter)
      if(move===0) {
        check(a.meter<4)
        a.meter++
        win(income,'New machine! Your factory now makes '+factoryIncome(a.meter)+' pts per turn.')
      } else win(income+65,'Shipped a crate for 65 pts plus '+income+' production points!')
      break
    }
    case 'dig': {
      check(move<9&&!t.digs.some(d=>d.cell===move))
      const delta=Math.abs(move%3-p.secret%3)+Math.abs(Math.floor(move/3)-Math.floor(p.secret/3))
      if(!delta) win([150,105,70][t.digs.length],'You hatched a baby dino!',{egg:p.secret})
      else {
        t.digs.push({cell:move,heat:Math.min(3,delta)})
        if(t.digs.length===3) win(15,'A fossil fragment! The egg was in tile '+(p.secret+1)+'.',{egg:p.secret})
      }
      break
    }
    case 'keep': {
      const choice=shieldChoices[move]
      check(choice)
      const shields=Math.min(a.meter+choice.gain,4)
      const held=shields>=t.flames
      a.meter=Math.max(0,shields-t.flames)
      win(held?choice.prize:0,held?'Castle safe! '+a.meter+' shields left.':'The dragon got through. Build more shields next turn.')
      break
    }
    default:playArcade(id,p,move,win)
  }
}

// Peer-provided display values are limited to the same small game vocabulary.
export function validArcade(id,p) {
  if(id==null || id==='classic') return !p.turn&&!p.result
  const int=(v,max=100000)=>Number.isInteger(v)&&v>=0&&v<=max
  const a=p.arcade,t=p.turn,r=p.result
  if(!modeInfo(id)||modeInfo(id).soloOnly||!a||!int(a.meter,100)||!int(a.bonus)||!int(a.wins,100)) return false
  if(r && (!int(r.bonus)||typeof r.message!=='string'||r.message.length>150||
    (r.chests&&(!Array.isArray(r.chests)||r.chests.length!==3||!r.chests.every(v=>int(v,200))))||
    (r.food!=null&&!desserts.includes(r.food))||(r.fish!=null&&!int(r.fish,35)))) return false
  if(!t) return true
  if(typeof t!=='object'||r) return false
  const trio=test=>Array.isArray(t.options)&&t.options.length===3&&t.options.every(test)
  switch(id){
    case 'cyber':return isSignal(t.code)&&trio(isSignal)
    case 'cafe':return int(t.customer,11)&&Array.isArray(t.order)&&t.order.length===2&&t.order.every(n=>desserts.includes(n))&&desserts.includes(t.ready)&&trio(n=>desserts.includes(n))
    case 'fish':return int(t.center,75)
    case 'keep':return int(t.flames,3)
    case 'rally':return typeof t.comet==='boolean'
    case 'dig':return Array.isArray(t.digs)&&t.digs.length<=2&&t.digs.every(d=>int(d?.cell,8)&&[1,2,3].includes(d.heat))
    case 'treasure':case 'factory':return true
    default:return validBoard(id,t)
  }
}
