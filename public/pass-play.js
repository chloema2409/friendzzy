import { avatars } from './collection.js'
import { Rooms } from './rooms.js'
import { esc, icon, pal } from './ui.js'

const maxPlayers=8

// Shared games use one collection. Online players have their own collections
// and can still wear the same Pal as a friend.
export function createSharedGame(set,players,gameMode,owned,questionCount) {
  if(gameMode==='cyber'&&players.length!==2)throw new Error('Cyber Hack needs exactly two players.')
  if(players.length<2 || players.length>maxPlayers) throw new Error('Choose 2 to 8 players.')
  const chosen=new Set()
  for(const {avatar} of players) {
    if(!Number.isInteger(avatar)||!avatars[avatar]||!owned.includes(avatar))
      throw new Error('Pick a Pal from your collection for every player.')
    if(chosen.has(avatar)) throw new Error('Each player needs a different Pal.')
    chosen.add(avatar)
  }
  const room=new Rooms()
  const owner=room.handle('host',{set,gameMode,questionCount,name:players[0].name,avatar:players[0].avatar})
  const seats=[owner,...players.slice(1).map(({name,avatar})=>room.handle('join',{code:owner.code,name,avatar}))]
  return {room,set,players,seats,seat:0,gameMode,questionCount}
}

export function setupPlayers(form,firstName,owned,onStart,gameMode) {
  const limit=gameMode==='cyber'?2:Math.min(maxPlayers,owned.length)
  const players=[{name:firstName,avatar:null}]
  let active=0
  const rows=form.querySelector('#seats')
  const grid=form.querySelector('.seat-pals')
  const title=form.querySelector('#pick-for')
  const clear=form.querySelector('[data-clear]')
  const add=form.querySelector('[data-add]')
  const start=form.querySelector('[type=submit]')
  const error=form.querySelector('.form-error')
  const name=i=>players[i].name.trim()||'Player '+(i+1)

  function selectSeat(i) {
    active=i
    for(const [index,row] of Array.from(rows.children).entries()){
      row.classList.toggle('picking',index===i)
      row.querySelector('button').setAttribute('aria-pressed',String(index===i))
    }
    title.textContent='Pick for '+name(i)
    clear.hidden=players[i].avatar===null
    for(const button of grid.children) {
      const avatar=Number(button.dataset.pick)
      const owner=players.findIndex(p=>p.avatar===avatar)
      const mine=owner===i
      button.disabled=owner>=0&&!mine
      button.setAttribute('aria-pressed',String(mine))
      const label=avatars[avatar]+(button.disabled?' · Taken by '+name(owner):'')
      button.title=label
      button.setAttribute('aria-label',label)
      button.querySelector('.pal-badge').innerHTML=mine?icon('check',15):button.disabled?'P'+(owner+1):''
    }
  }

  function render(i) {
    rows.innerHTML=players.map(({name,avatar},j)=>{
      const picked=avatar!==null
      return `<div class="seat-row">
        <b class="seat-number">P${j+1}</b>
        <input name="player" aria-label="Player ${j+1}" placeholder="Player ${j+1}" maxlength="16" autocomplete="off" value="${esc(name)}" required>
        <button type="button" data-seat="${j}" aria-label="Choose a Pal for player ${j+1}${picked?', '+avatars[avatar]:''}">
          ${picked?pal(avatar):'<span class="unknown-pal">?</span>'}
          <span>${picked?avatars[avatar]:'Pick a Pal'}</span>${icon(picked?'edit':'right',15)}
        </button>
        ${players.length>2?`<button class="remove-seat" type="button" data-remove="${j}" aria-label="Remove player ${j+1}">${icon('close',19)}</button>`:''}
      </div>`
    }).join('')
    const count=players.filter(p=>p.avatar!==null).length
    form.querySelector('.seat-count').textContent=count+' of '+players.length+' ready'
    start.disabled=count!==players.length
    add.hidden=players.length>=limit
    selectSeat(i)
    const current=rows.children[i]
    if(current.offsetTop<rows.scrollTop) rows.scrollTop=current.offsetTop
    else if(current.offsetTop+current.offsetHeight>rows.scrollTop+rows.clientHeight)
      rows.scrollTop=current.offsetTop+current.offsetHeight-rows.clientHeight
  }

  function addPlayer(select=players.length) {
    if(players.length>=limit) return
    let n=players.length+1
    while(players.some(p=>p.name.trim().toLowerCase()==='player '+n)) n++
    players.push({name:'Player '+n,avatar:null})
    render(select)
  }
  grid.innerHTML=owned.map(id=>`<button type="button" data-pick="${id}">
    ${pal(id)}<span>${avatars[id]}</span><b class="pal-badge" aria-hidden="true"></b>
  </button>`).join('')
  addPlayer(0)
  rows.querySelector('[data-seat]').focus({preventScroll:true})

  rows.addEventListener('focusin',e=>{
    if(e.target.name==='player') selectSeat([...rows.children].indexOf(e.target.parentElement))
  })
  rows.addEventListener('input',e=>{
    const i=[...rows.children].indexOf(e.target.parentElement)
    players[i].name=e.target.value
    title.textContent='Pick for '+name(i)
    error.textContent=''
  })
  form.addEventListener('click',e=>{
    const btn=e.target.closest('button[type=button]')
    if(!btn||btn.disabled) return
    error.textContent=''
    const data=btn.dataset
    if('seat' in data) {
      selectSeat(Number(data.seat))
      if(e.detail===0) grid.querySelector('button:enabled')?.focus()
    }
    if('add' in data) addPlayer()
    if('remove' in data && players.length>2) {
      const removed=Number(data.remove)
      players.splice(removed,1)
      render(Math.min(active-Number(removed<active),players.length-1))
    }
    if('clear' in data) {
      players[active].avatar=null
      render(active)
    }
    if('pick' in data) {
      const id=Number(data.pick)
      if(!owned.includes(id)||players.some((p,i)=>i!==active&&p.avatar===id)) return
      players[active].avatar=id
      const next=players.findIndex(p=>p.avatar===null)
      render(next===-1?active:next)
      if(e.detail===0) {
        if(next===-1) start.focus()
        else grid.querySelector('button:enabled')?.focus()
      }
    }
  })
  form.addEventListener('submit',e=>{
    e.preventDefault()
    try {onStart(players.map(({name,avatar})=>({name:name.trim(),avatar})))}
    catch(err) {error.textContent=err.message}
  })
}
