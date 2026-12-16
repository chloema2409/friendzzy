import { shuffle } from './rules.js'

const random=n=>Math.floor(Math.random()*n)
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const range=n=>list(n,i=>i)
const sample=(n,k)=>shuffle(range(n)).slice(0,k)
const check=ok=>{if(!ok) throw Object.assign(new Error('Choose an available move.'),{status:400})}
const sum=values=>values.reduce((a,b)=>a+b,0)
export const neighbours=(cell,width,size)=>[cell-width,cell+width,cell-1,cell+1].filter(n=>
  n>=0&&n<size&&Math.abs(n%width-cell%width)+Math.abs(Math.floor(n/width)-Math.floor(cell/width))===1)
export const words=['PANDA','KOALA','BUNNY','BEAR','CHICK','HUSKY','FROG','FOX','OTTER','TIGER','ZEBRA','WHALE','SHARK','EAGLE','SNAKE','GECKO']
export const tideCost=[1,1,2,2,3,4]
export const tideUsed=t=>sum(t.picks.map(i=>tideCost[i]))
export const tidePoints=t=>sum(t.picks.map(i=>t.values[i]))
export const ringTop=(pegs,peg)=>pegs.indexOf(peg)
export const burstScore=n=>n*n*2
export const prismMask=[7,11,13,14] // The tapped crystal and its two neighbours.
export const stepOf=t=>t?.step??t?.digs?.length??0

// A connected component of a four-by-four garden or jewel board.
export function patch(tiles,start) {
  const cells=new Set([start])
  for(const cell of cells) for(const n of neighbours(cell,4,16)) {
    if(tiles[n]===tiles[start]) cells.add(n)
  }
  return [...cells]
}

function slideBoard() {
  const board=[1,2,3,4,5,0]
  let gap=5,prev=-1
  // Scrambling with legal moves guarantees a solution within eight taps.
  for(let i=0;i<8;i++) {
    const next=shuffle(neighbours(gap,3,6).filter(n=>n!==prev))[0]
    board[gap]=board[next]
    board[next]=0
    prev=gap
    gap=next
  }
  return board
}
function mazeBoard() {
  const route=shuffle([1,1,1,4,4,4])
  const open=[0]
  for(const step of route) open.push(open.at(-1)+step)
  return shuffle(range(16).filter(i=>!open.includes(i))).slice(0,6)
}
function trail() {
  const route=[random(9)]
  for(let i=0;i<4;i++) {
    const next=neighbours(route.at(-1),3,9).filter(n=>n!==route.at(-2))
    route.push(shuffle(next)[0])
  }
  return route
}
export function makeTurn(id,p,index) {
  const turn={step:0}
  switch(id) {
    case 'drift':return {...turn,lane:1,lanes:list(3,()=>shuffle([0,1,2])),stars:0}
    case 'beat':return {...turn,track:list(Math.min(5,3+Math.floor(p.arcade.wins/2)),()=>random(4))}
    case 'dive':return {...turn,air:6,pearls:25}
    case 'snow':return {...turn,centres:[50],points:0}
    case 'warp':return {...turn,from:random(8),steps:1+random(7),clockwise:random(2)}
    case 'orchard':return {...turn,sun:index%3===2?1:0}
    case 'brew':{
      const ingredients=sample(9,4).map(n=>n+1)
      return {...turn,ingredients,target:sum(shuffle(ingredients).slice(0,2)),picks:[]}
    }
    case 'ghost':return {...turn,lit:sample(9,3),picks:[]}
    case 'volt':return {...turn,last:1+random(9),charge:25}
    case 'prism':return {...turn,lights:sample(4,2+random(2)).reduce((v,i)=>v^prismMask[i],15)}
    case 'reef':{
      const [one,...others]=sample(6,5)
      return {...turn,tiles:shuffle([one,...others,...others])}
    }
    case 'mine':return {...turn,values:list(9,()=>1+random(9)),picks:[]}
    case 'trail':return {...turn,route:trail()}
    case 'mail':return {...turn,ports:shuffle([0,1,2,3]),parcels:list(4,()=>random(4)),sent:0}
    case 'vault':p.secret=1+random(15);return {...turn,low:1,high:15}
    case 'stars':return {...turn,tiles:shuffle([1,2,3,4,5,6,0,0,0]),misses:0,next:1}
    case 'tide':return {...turn,picks:[],values:tideCost.map(n=>12*n+5+random(31))}
    case 'pairs':{
      const pals=sample(12,3)
      return {...turn,tiles:shuffle([...pals,...pals]),picks:[],matched:[]}
    }
    case 'spell':{
      const word=random(words.length)
      const letters=shuffle([...words[word]])
      if(letters.join('')===words[word]) letters.push(letters.shift())
      return {...turn,word,letters,picks:[],misses:0}
    }
    case 'slide':return {...turn,tiles:slideBoard()}
    case 'mirror':return {...turn,lit:sample(9,4),picks:[]}
    case 'maze':return {...turn,walls:mazeBoard(),pos:0}
    case 'scale':{
      const cakes=sample(8,5).map(n=>n+1)
      return {...turn,cakes,total:sum(shuffle(cakes).slice(0,3)),picks:[]}
    }
    case 'logic':p.secret=random(8);return {...turn,clues:[]}
    case 'tower':return {...turn,pegs:[0,0,0],held:-1}
    case 'bloom':return {...turn,tiles:shuffle(range(16).map(n=>n%4))}
    case 'crush':return {...turn,tiles:shuffle(range(16).map(n=>n%3)),points:0}
    default:throw new Error('Choose a game mode.')
  }
}

export function playArcade(id,p,move,win) {
  const t=p.turn,a=p.arcade
  const attempt=t.step+1
  const pick=(size,arr=t.picks)=>{
    check(move<size&&!arr.includes(move))
    arr.push(move)
  }
  switch(id) {
    case 'drift':{
      check(move<3&&Math.abs(move-t.lane)<=1)
      const item=t.lanes[t.step][move]
      if(item===0) return win(15+25*t.stars,'Asteroid! You kept your collected stars.')
      if(item===2) t.stars++
      t.lane=move
      if(attempt===3) return win(55+30*t.stars,'Clear skies! Stars collected · '+t.stars)
      break
    }
    case 'beat':
      check(move<4)
      if(move!==t.track[t.step]) return win(15*t.step,'Off beat! You matched '+t.step+' notes.')
      if(attempt===t.track.length) return win(75+15*attempt,'Perfect track! Every beat matched.')
      break
    case 'dive':
      check(move<2)
      if(!move) return win(t.pearls,'Surfaced with your pearls!')
      t.air-=1+random(3)
      if(t.air<0) return win(10,'Out of air! The rescue crew saved one pearl.')
      t.pearls+=30
      if(!t.air) return win(t.pearls,'Just in time! Your haul is safe.')
      break
    case 'snow':{
      check(move===101||(move>=15&&move<=85))
      const steady=move===101,centre=t.centres.at(-1)
      const distance=steady?0:Math.abs(move-centre)
      if(distance>22) return win(t.points,'The block slipped! The rest of your tower held.')
      t.points+=steady?20:distance<=5?50:30
      t.centres.push(steady?centre:move)
      if(attempt===3) return win(t.points,'Three blocks stacked!')
      break
    }
    case 'warp':{
      check(move<8)
      const target=(t.from+(t.clockwise?1:-1)*t.steps+8)%8
      return win(move===target?125:10,'Landing gate · '+(target+1))
    }
    case 'orchard':{
      check(move<3)
      if(move===0){
        check(a.meter<5)
        a.meter+=1
        return win(35,'Planted a tree! Trees growing · '+a.meter)
      }
      if(move===1) {
        check(a.meter>0)
        const points=a.meter*(t.sun?60:35)
        a.meter=0
        return win(points,'Sold your fruit and cleared the orchard!')
      }
      return win(40+10*a.meter,'Made juice and kept your trees.')
    }
    case 'brew':
      pick(4)
      if(attempt===2) {
        const total=sum(t.picks.map(n=>t.ingredients[n]))
        return win(total===t.target?130:15,'Your potion made '+total+' of '+t.target+' drops.')
      }
      break
    case 'ghost':
      pick(9)
      if(attempt===3) {
        const hits=t.picks.filter(i=>t.lit.includes(i)).length
        return win([0,25,65,145][hits],'You found '+hits+' of 3 ghosts!')
      }
      break
    case 'volt':{
      check(move<3)
      if(move===2) return win(t.charge,'Charge stored!')
      const value=shuffle(range(9).map(n=>n+1).filter(n=>n!==t.last))[0]
      if((value>t.last)!==Boolean(move))return win(10,'Overload! The next number was '+value+'.')
      t.last=value
      t.charge+=45
      if(attempt===3)return win(t.charge,'Full power! The last number was '+value+'.')
      break
    }
    case 'prism':
      check(move<4)
      t.lights^=prismMask[move]
      if(t.lights===15)return win(160-t.step*10,'All four crystals are glowing!')
      if(attempt===4)return win(10*range(4).filter(i=>t.lights&(1<<i)).length,'Out of switches. Each lit crystal earned 10 points.')
      break
    case 'reef':{
      check(move<9)
      const lone=t.tiles.find(n=>t.tiles.indexOf(n)===t.tiles.lastIndexOf(n))
      return win(t.tiles[move]===lone?120:10,t.tiles[move]===lone?'Rescue complete!':'That one had a twin. Here’s the one you missed.',{fish:30+lone})
    }
    case 'mine':
      check(Math.floor(move/3)===t.step&&(!t.step||Math.abs(move%3-t.picks.at(-1)%3)<=1))
      t.picks.push(move)
      if(attempt===3){
        const gems=sum(t.picks.map(i=>t.values[i]))
        return win(6*gems,'You mined '+gems+' crystals!')
      }
      break
    case 'trail':
      check(move<9)
      return win(move===t.route.at(-1)?125:10,'The ranger stopped at tile '+(t.route.at(-1)+1)+'.')
    case 'mail':
      check(move<4)
      if(t.ports[move]===t.parcels[t.step])t.sent++
      if(attempt===4)return win(35*t.sent,t.sent+' of 4 packages delivered!')
      t.ports=shuffle(t.ports)
      break
    case 'vault':
      check(move>=t.low&&move<=t.high)
      if(move===p.secret)return win(150-20*t.step,'Vault open! The number was '+move+'.')
      if(attempt===4)return win(10,'The vault number was '+p.secret+'.')
      if(move<p.secret)t.low=move+1
      else t.high=move-1
      break
    case 'stars':
      check(move<9&&t.tiles[move]>=t.next)
      if(t.tiles[move]===t.next)t.next++
      else t.misses++
      if(t.next===7)return win(150-25*t.misses,'Constellation complete!')
      if(t.misses===3)return win(10*(t.next-1),'Three misses. You joined '+(t.next-1)+' stars.')
      break
    case 'tide':
      if(move===6)return win(tidePoints(t),'Your catch is on board!')
      check(move<6&&tideUsed(t)+tideCost[move]<=5)
      pick(6)
      if(tideUsed(t)===5)return win(tidePoints(t),'Your net is full!')
      break
    case 'pairs':{
      check(move<6&&!t.matched.includes(move))
      if(t.picks.length===2)t.picks=[]
      pick(6)
      if(t.picks.length===2) {
        if(t.tiles[t.picks[0]]===t.tiles[move])t.matched.push(...t.picks)
        if(t.matched.length===6)return win(150-5*(attempt-6),'All three pairs found!')
        if(attempt===12)return win(t.matched.length*15,'You found '+t.matched.length/2+' pairs.')
      }
      break
    }
    case 'spell':{
      check(move<t.letters.length&&!t.picks.includes(move))
      const word=words[t.word]
      if(t.letters[move]===word[t.picks.length]) t.picks.push(move)
      else t.misses++
      if(t.misses===3||t.picks.length===word.length)
        return win(150-45*t.misses,'The animal was '+word+'!')
      break
    }
    case 'slide':{
      const gap=t.tiles.indexOf(0)
      check(neighbours(gap,3,6).includes(move))
      t.tiles[gap]=t.tiles[move]
      t.tiles[move]=0
      if(t.tiles.join('')==='123450')return win(160-4*attempt,'Tiles in order!')
      if(attempt===14)return win(10,'Out of slides. Try clearing the top row first.')
      break
    }
    case 'mirror':
      pick(9)
      if(attempt===4){
        const hits=t.picks.filter(i=>t.lit.includes(i+2-2*(i%3))).length
        return win(hits===4?150:hits*25,hits+' of 4 reflections matched.')
      }
      break
    case 'maze':
      check(neighbours(t.pos,4,16).includes(move)&&!t.walls.includes(move))
      t.pos=move
      if(move===15)return win(180-5*attempt,'You made it to the exit!')
      if(attempt===10)return win(10,'The spark ran out of energy.')
      break
    case 'scale':
      pick(5)
      if(attempt===3){
        const weight=sum(t.picks.map(i=>t.cakes[i]))
        return win(weight===t.total?135:10,'Your tray weighed '+weight+'. Target · '+t.total)
      }
      break
    case 'logic':{
      check(move<8&&!t.clues.some(c=>c.value===move))
      if(move===p.secret)return win(150-15*t.step,'You cracked the pattern!')
      const hits=[1,2,4].filter(bit=>(move&bit)===(p.secret&bit)).length
      t.clues.push({value:move,hits})
      if(attempt===5)return win(15,'The pattern was '+[4,2,1].map(bit=>p.secret&bit?'Sun':'Moon').join(' · ')+'.')
      break
    }
    case 'tower':{
      check(move<3)
      const top=ringTop(t.pegs,move)
      if(t.held<0){check(top>=0);t.held=top}
      else {
        check(top<0||top>=t.held)
        t.pegs[t.held]=move
        t.held=-1
      }
      if(t.pegs.every(n=>n===2))return win(150-(attempt-14)*4,'Tower complete!')
      if(attempt===28)return win(15,'Out of moves! Start by sending the smallest ring to the right.')
      break
    }
    case 'bloom':{
      check(move<4&&move!==t.tiles[0])
      for(const cell of patch(t.tiles,0))t.tiles[cell]=move
      const size=patch(t.tiles,0).length
      if(size===16)return win(180-8*attempt,'The garden is in full bloom!')
      if(attempt===7)return win(5*size,'You grew a garden of '+size+' flowers.')
      break
    }
    case 'crush':{
      check(move<16&&t.tiles[move]!==-1)
      const group=patch(t.tiles,move)
      t.points+=burstScore(group.length)
      for(const i of group)t.tiles[i]=-1
      for(let x=0;x<4;x++){
        const column=[x+12,x+8,x+4,x]
        const gems=column.map(i=>t.tiles[i]).filter(n=>n!==-1)
        column.forEach((cell,i)=>{t.tiles[cell]=gems[i]??-1})
      }
      if(attempt===4||t.tiles.every(n=>n===-1))return win(t.points,'Big groups earn more points!')
      break
    }
    default:check(false)
  }
  t.step=attempt
}

// Remote hosts may send only the small, bounded boards used by multiplayer games.
export function validBoard(id,t) {
  const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max
  const array=(a,len,test)=>Array.isArray(a)&&a.length===len&&a.every(test)
  const cells=(a,len,max,min=0)=>array(a,len,n=>int(n,max,min))
  if(!int(t.step,5))return false
  switch(id) {
    case 'drift':return t.step<3&&int(t.lane,2)&&int(t.stars,3)&&array(t.lanes,3,a=>cells(a,3,2))
    case 'beat':return Array.isArray(t.track)&&int(t.track.length,5,3)&&t.step<t.track.length&&cells(t.track,t.track.length,3)
    case 'dive':return t.step<=5&&int(t.air,6,1)&&int(t.pearls,175)
    case 'snow':return t.step<3&&cells(t.centres,t.step+1,85,15)&&int(t.points,100)
    case 'warp':return int(t.from,7)&&int(t.steps,7,1)&&int(t.clockwise,1)
    case 'orchard':return int(t.sun,1)
    case 'brew':return t.step<2&&cells(t.ingredients,4,9,1)&&int(t.target,17)&&cells(t.picks,t.step,3)
    case 'ghost':return t.step<3&&cells(t.lit,3,8)&&cells(t.picks,t.step,8)
    case 'volt':return t.step<3&&int(t.last,9,1)&&int(t.charge,115)
    case 'prism':return t.step<4&&int(t.lights,15)
    case 'reef':return cells(t.tiles,9,5)
    case 'mine':return t.step<3&&cells(t.values,9,9,1)&&cells(t.picks,t.step,8)
    case 'trail':return cells(t.route,5,8)
    case 'mail':return t.step<4&&cells(t.parcels,4,3)&&cells(t.ports,4,3)&&int(t.sent,4)
    case 'vault':return t.step<4&&int(t.low,15,1)&&int(t.high,15,t.low)
    default:return false
  }
}
