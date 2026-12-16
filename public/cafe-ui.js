import { avatars } from './collection.js'
import { icon, pal } from './ui.js'
import { menu, maxLevel, shiftSize, refill, shopStart, salePrice, shopPrice, needsRefill } from './cafe.js'

function customer({pal:id,food},seat,c,last){
  const dish=menu[food],price=salePrice(food,c.levels[food])
  const ready=c.stock[food]>0,arriving=last?.move===seat
  const label=`Serve ${avatars[id]} · ${dish.name} · $${price}${ready?'':' · Refill first'}`
  return `<button class="cafe-guest${arriving?' arriving':''}" data-do="bonus" data-id="${seat}"
      aria-label="${label}" ${ready?'':'disabled'}>
    <span class="order-ticket">${pal(dish.pal)}<span>${dish.name}<b>$${price}</b></span></span>
    ${pal(id)}
    <span class="serve-tag">${ready?'Serve':'Refill first'}</span>
    ${arriving?`<span class="tip-pop" aria-hidden="true">+$${last.price}</span>`:''}
  </button>`
}
function shelf(c){
  return menu.map(({pal:id,name},i)=>{
    const level=c.levels[i],left=c.stock[i]
    return level?`<span class="dish-slot${left?'':' sold-out'}" aria-label="${name}, ${left} of ${level} left" role="img">
      ${pal(id)}<b>${left}/${level}</b></span>`:
      `<button class="dish-slot locked" data-do="food-shop" aria-label="Shop for ${name}">${pal(id)}${icon('lock',17)}</button>`
  }).join('')
}
export function cafeCounter({me,index,total}){
  const c=me.arcade.cafe,t=me.turn
  const available=t.seats.some(({food})=>c.stock[food])
  const refillable=needsRefill(c)
  const hint=!available?'Press Space or tap Refill to stock up.':
    t.served===shiftSize-1?'Serve one more customer!':'Tap a customer to serve their order.'
  return `<section class="panel mini-game play-cafe" aria-label="Pal Café">
    <div class="cafe-top">
      <div><h3>Pal Café</h3><strong>${icon('check',16)} Correct! +${me.earned} pts</strong></div>
      <b class="cafe-cash" aria-label="Café cash $${c.cash}">$${c.cash}</b>
      <button class="cafe-shop-button" data-do="food-shop">${icon('shop')} Shop</button>
    </div>
    <div class="cafe-window">
      <div class="awning" aria-hidden="true">${'<i></i>'.repeat(14)}</div>
      ${t.seats.map((order,seat)=>customer(order,seat,c,t.last)).join('')}
    </div>
    <div class="cafe-counter">
      <div class="dish-shelf" aria-label="Food in stock">${shelf(c)}</div>
    </div>
    <div class="cafe-service">
      <div role="status">
        <strong>${t.served}/${shiftSize} served <i>·</i> $${t.sales} earned</strong>
        <span>${hint}</span>
      </div>
      <button class="cafe-refill" data-do="bonus" data-id="${refill}" aria-keyshortcuts="Space" ${refillable?'':'disabled'}>
        ${icon(refillable?'again':'check')} ${refillable?'Refill':'Stock full'} <kbd>Space</kbd>
      </button>
    </div>
    <div class="turn-footer">Question ${index+1} of ${total} <button class="guide-link" data-do="guide">How to play</button></div>
  </section>`
}
export function foodShop(me){
  const c=me.arcade.cafe
  const last=me.turn.last?.move
  const message=last>=shopStart?menu[last-shopStart].name+' is now level '+c.levels[last-shopStart]+'!':'Spend café cash from this game.'
  return `<div id="food-shop">
    <div class="shop-wallet" role="status"><strong>$${c.cash}</strong> ${message}</div>
    <div class="cafe-recipes">
    ${menu.map(({pal:id,name},i)=>{
      const level=c.levels[i],cost=shopPrice(i,level)
      const next=Math.min(level+1,maxLevel)
      const verb=level?'Upgrade':'Buy'
      const price=salePrice(i,next)
      const label=cost===null?name+' at max level':`${verb} ${name} for $${cost}`
      return `<div class="cafe-recipe">
        ${pal(id)}
        <div><strong>${name}</strong> <b>${level?'Lv. '+level:'New'}</b>
          <small>${level&&cost!==null?'Next · ':''}$${price} each · holds ${next}</small></div>
        <button data-do="bonus" data-id="${i+shopStart}" aria-label="${label}"
          ${cost===null||c.cash<cost?'disabled':''}>${cost===null?'Max level':verb+' $'+cost}</button>
      </div>`
    }).join('')}
    </div>
    <button class="btn purple wide" data-do="close">${icon('left',17)} Back to café</button>
  </div>`
}
