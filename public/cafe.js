import { shuffle } from './rules.js'

// Cash, stock and recipes belong to this player for one game.
export const menu=[
  {pal:72,name:'Toast',price:5,cost:0},
  {pal:77,name:'Milk',price:6,cost:0},
  {pal:41,name:'Donut',price:8,cost:10},
  {pal:73,name:'Pancakes',price:10,cost:24},
  {pal:36,name:'Cupcake',price:13,cost:46},
  {pal:39,name:'Sundae',price:17,cost:80}
]
const customers=[0,1,2,4,5,6,7,8,9,10,11,42,43,44,45,46,67,68,69,70,71]
export const shiftSize=4
export const maxLevel=3
// The first three moves are the seats. The rest are refill and the six recipes.
export const refill=3
export const shopStart=4
export const salePrice=(food,level)=>menu[food].price+3*(level-1)
export const shopPrice=(food,level)=>level===0?menu[food].cost:level===maxLevel?null:
  (menu[food].price+1)*(level===1?1:3)
export const needsRefill=c=>c.stock.some((n,i)=>n<c.levels[i])
export function newCafe(){
  return {cash:0,served:0,levels:menu.map(item=>item.cost?0:1),stock:menu.map(()=>0)}
}
function visitor(seats,c,replacing,food) {
  const pal=shuffle(customers).find(id=>!seats.some(s=>s.pal===id))
  // Favour dishes that nobody else has ordered, including new unlocks.
  const choices=shuffle(c.levels.flatMap((level,i)=>level?[i]:[]))
  return {pal,food:food??choices.find(i=>!seats.some((s,j)=>j!==replacing&&s.food===i))??choices[0]}
}
export function openCafe(c) {
  const seats=[]
  while(seats.length<3)seats.push(visitor(seats,c))
  return {step:0,seats,served:0,sales:0,last:null}
}
const check=ok=>{if(!ok)throw Object.assign(new Error('Choose an available move.'),{status:400})}

export function playCafe(p,move,win) {
  const t=p.turn,c=p.arcade.cafe
  if(move===refill){
    check(needsRefill(c))
    c.stock=c.levels.slice()
    t.last={move}
  } else if(move>=shopStart) {
    const food=move-shopStart
    check(food<menu.length)
    const level=c.levels[food]
    const cost=shopPrice(food,level)
    check(cost!==null&&c.cash>=cost)
    c.cash-=cost
    c.levels[food]++
    c.stock[food]=c.levels[food]
    if(!level){
      // A new customer asks for the special right away. Prefer a duplicate order.
      const duplicate=t.seats.findIndex((s,i)=>t.seats.some((other,j)=>j!==i&&s.food===other.food))
      const seat=duplicate<0?2:duplicate
      t.seats[seat]=visitor(t.seats,c,seat,food)
    }
    t.last={move}
  } else {
    const {food}=t.seats[move]
    check(c.stock[food]>0)
    const price=salePrice(food,c.levels[food])
    c.stock[food]--
    c.cash+=price
    c.served++
    t.served++
    t.sales+=price
    if(t.served===shiftSize){
      win(2*t.sales,`You served ${shiftSize} customers and earned $${t.sales}! Your café has $${c.cash}.`)
      return
    }
    t.last={move,price}
    t.seats[move]=visitor(t.seats,c,move)
  }
  t.step++
}

const number=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
const items=(list,size,valid)=>Array.isArray(list)&&list.length===size&&Array.from(list).every(valid)
export function validCafe(c,t) {
  if(!c||!number(c.cash,10000)||!number(c.served,400)||
    !items(c.levels,menu.length,(n,i)=>number(n,maxLevel)&&(n>0||menu[i].cost>0))||
    !items(c.stock,menu.length,(n,i)=>number(n,c.levels[i])))return false
  if(!t)return true
  const last=t.last
  return number(t.step,30)&&number(t.served,shiftSize-1)&&number(t.sales,100)&&
    items(t.seats,3,s=>customers.includes(s?.pal)&&number(s.food,menu.length-1)&&c.levels[s.food]>0)&&
    (last===null||number(last?.move,shopStart+menu.length-1)&&(last.move>=refill||number(last.price,23)))
}
