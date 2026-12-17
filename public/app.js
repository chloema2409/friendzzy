import { signedIn, saver } from './accounts.js'
import { showCodes } from './redeem.js'
import { coverForSet, coverPicker, setupCovers } from './photos.js'
import { setSizeError } from './photo-rules.js'
import { times, maxWrongWait, answeredWrong, validate, gameQuestions, gameLengths, accepts, correctIds } from './rules.js'
import { answerBanner, waitOptions, updateWait } from './quiz-feedback.js'
import { modeInfo, startPlayer, clearAnswer, revealAnswer, playTurn } from './modes.js'
import { instructions, factoryDemo, setupPractice, lengthOptions, lengthNote } from './how-to.js'
import { refill, shopStart } from './cafe.js'
import { foodShop } from './cafe-ui.js'
import { allModes, canPlay } from './library.js'
import { stepOf } from './arcade.js'
import { credits } from './cyber.js'
import { modeGallery, modeCards, filterGames, modeBanner, vaultScreen, turnScreen, turnResult, creditRecap } from './mode-ui.js'
import { avatars, packs, price, packIds, reward, finish, openPack } from './collection.js'
import { icon, esc, pal, logo, soundButton, avatarList } from './ui.js'
import qrcode from './vendor/qrcode.mjs'
import { createSharedGame, setupPlayers } from './pass-play.js'
const hosted=location.protocol==='https:'

const app = document.querySelector('#app')
const dialog = document.querySelector('#dialog')
const toast = document.querySelector('#toast')
const $ = selector => document.querySelector(selector)
// Only the public game catalogue and its rules are available before Log In.
function dashboardGames() {
  const section=$('.dashboard-games')
  const preview=section.querySelector('dialog')
  const grid=$('#game-previews')
  const toggle=section.querySelector('[aria-expanded]')
  function display(expanded) {
    toggle.setAttribute('aria-expanded',String(expanded))
    toggle.innerHTML=expanded?'Show fewer '+icon('up',17):'See all '+allModes.length+' '+icon('down',17)
    grid.innerHTML=modeCards(expanded?allModes:allModes.slice(0,4))
  }
  display(false)
  section.hidden=$('.entry').classList.contains('has-form')
  toggle.onclick=()=>display(toggle.getAttribute('aria-expanded')!=='true')
  grid.onclick=event=>{
    const id=event.target.closest('button')?.dataset.id
    if(!id)return
    preview.innerHTML=`<h2 id="preview-heading">How to play</h2>
      <div class="play-guide">${modeBanner(id)}${instructions(id)}</div>
      <form method="dialog"><button class="btn purple wide">Got it</button></form>`
    preview.showModal()
  }
}
dashboardGames()
const account=await signedIn
const sync=saver(account)
let {sets,user,sound,order,wallet}=account.progress
function save() {
  return sync.save({sets,user,sound,order,wallet})
}

let toastHandle, audio
function notice(message) {
  ;(dialog.open ? dialog : document.body).append(toast)
  toast.textContent = message
  toast.classList.add('show')
  clearTimeout(toastHandle)
  toastHandle = setTimeout(()=>toast.classList.remove('show'),3000)
}
function prepareSound() {
  if (!sound || !window.AudioContext) return
  audio ||= new AudioContext()
  if(audio.state==='suspended') audio.resume()
  return audio
}
function beep(notes=[540], duration=.08, gap=0) {
  if(!prepareSound())return
  notes.forEach((hz,i)=>{
    const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime+i*(duration+gap)
    osc.type='triangle'
    osc.frequency.value=hz
    osc.connect(gain).connect(audio.destination)
    gain.gain.setValueAtTime(.001,t)
    gain.gain.exponentialRampToValueAtTime(.1,t+.013)
    gain.gain.exponentialRampToValueAtTime(.001,t+duration+.04)
    osc.start(t)
    osc.stop(t+duration+.045)
  })
}

let mode='home', query='', editing, releaseCovers, solo, session, state
const sortNames = ['Last edited','Name A–Z','Most questions']
const findSet = id => sets.find(s=>s.id===id)
const uniqueId = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), v=>v.toString(36)).join('')
const countLabel = n => n+' question'+(n===1?'':'s')
function paint(content, title) {
  app.innerHTML = content
  document.title = title+' · QuizPals'
}
function showDialog(body, title) {
  if(dialog.contains(toast)) document.body.append(toast)
  dialog.innerHTML = `<button class="dismiss plain" data-do="close" aria-label="Close">${icon('close',24)}</button>
  <h2 id="modal-title">${esc(title)}</h2>${body}`
  dialog.setAttribute('aria-labelledby','modal-title')
  if(!dialog.open) dialog.showModal()
}
function confirmAction(title, description, label, action) {
  showDialog(`<p>${esc(description)}</p><div class="actions">
  <button class="btn" data-do="close">Cancel</button>
  <button class="btn red" id="confirm-action">${label}</button></div>`,title)
  $('#confirm-action').onclick=()=>{ dialog.close(); action() }
}
function profileForm(join=false, code='') {
  const name = join && user.name==='Player 1' ? '' : user.name
  showDialog(`<form id="${join?'join':'profile'}">
    ${join?`<label>Game code<input required name="code" value="${esc(code)}" autocomplete="off" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" placeholder="6-digit code" ${code?'':'autofocus'}></label>`:''}
    <label>Nickname<input required name="nickname" value="${esc(name)}" maxlength="16" autocomplete="off" placeholder="Enter a name" ${(!join || code)?'autofocus':''}></label>
    ${avatarList(user.avatar,wallet.owned)}
    <p class="form-error" role="alert"></p>
    <button class="btn purple wide">${join?icon('game')+' Join Game':'Save Profile'}</button>
  </form>
  ${join?'':`<div class="account-tools"><span>Signed in as <strong>${esc(account.username)}</strong></span>
    <button class="btn lilac" data-do="logout">${icon('exit',17)} Log Out</button>
    <button class="delete-account" data-do="delete-account">Delete account</button></div>`}`,join?'Join Game':'Your Profile')
}

function storeWallet(next) {
  wallet=next
  save()
}
function earnings(me) {
  const id=solo?.id || shared?.id || session.key.slice(-24)+'-'+state.round
  const next=finish(wallet,id,me.hits)
  if(next!==wallet) storeWallet(next)
  return `<div class="earnings"><strong>${coin} +${reward(me.hits)} coins</strong>
    <button data-do="shop-results">Visit Market ${icon('right',16)}</button></div>`
}
const coin='<i class="coin" aria-hidden="true"></i>'
function marketButton() {
  return `<button class="control market-button" data-do="market">${icon('shop',21)} Market <span class="balance">${coin}${wallet.coins}</span></button>`
}
function market(collection=false) {
  mode='market'
  const list=collection ? `<div class="closet">${[...wallet.owned].reverse().map(i=>`
    <button class="panel pal-tile ${i===user.avatar?'wearing':''}" data-do="equip" data-id="${i}">${pal(i)}<span>${avatars[i]}</span>${i===user.avatar?icon('check',18):''}</button>`).join('')}</div>` :
    `<div class="pack-grid">${[12,13,0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{
      const pack=packs[i]
      const ids=packIds(pack)
      const owned=ids.filter(id=>wallet.owned.includes(id)).length
      return `<button class="panel pack ${pack.book?'book-pack':''}" data-do="pack" data-id="${i}" style="--pack:${pack.color};--shade:${pack.dark};--tint:${pack.tint}">
        <div class="packet-art">${price(pack)===15?'<strong>EVENT SALE</strong>':''}
          <div class="foil">${pack.book?'<span class="mystery">?</span>':pal(ids[i===7?5:0])}<i>✦</i><i>✦</i><i>✦</i></div></div>
        <div class="pack-title">${pack.book?'<small>Mystery Book</small>':''}${pack.name}</div>
        <div class="row"><span>${owned}/6 Pals</span><b>${owned===6?icon('check')+' Complete':coin+price(pack)}</b></div>
      </button>`
    }).join('')}</div>`
  paint(bar('back-home','My Sets',`<div class="control wallet">${coin} <span id="market-coins">${wallet.coins} coins</span></div>`)+`
    <section class="wrap market">
      <div class="row"><h2>Pal Market</h2><div class="tabs">
      <button class="btn ${collection?'':'purple'}" data-do="market">Packs</button>
      <button class="btn ${collection?'purple':''}" data-do="collection">My Pals · ${wallet.owned.length}/${avatars.length}</button></div>
      <button class="btn yellow redeem-button" data-do="redeem">${icon('gift')} Redeem Codes</button></div>
      <p>${collection?'Pick a Pal to use as your profile picture.':'Open a pack or a Mystery Book for one new Pal. Earn 10 coins per game, plus 2 for every correct answer.'}</p>
      ${list}
    </section>`,'Pal Market')
  window.scrollTo(0,0)
}
function packDetails(i) {
  const pack=packs[i], ids=packIds(pack), cost=price(pack)
  const complete=ids.every(id=>wallet.owned.includes(id))
  const missing=cost-wallet.coins
  const event=pack.month ? 'Special price in '+({3:'March',10:'October',12:'December'})[pack.month]+' · 15 coins.' : ''
  showDialog(`<p>${complete?'You collected every Pal!':'Get one random new Pal. No repeats.'} ${event}</p>
    <div class="preview-pals">${ids.map(id=>`<div>${pack.book&&!wallet.owned.includes(id)?'<span class="mystery">?</span>Secret Pal':pal(id)+avatars[id]}${wallet.owned.includes(id)?icon('check',18):''}</div>`).join('')}</div>
    ${complete?'<button class="btn lilac wide" data-do="collection">See My Pals</button>':
    `<button class="btn yellow wide" data-do="buy" data-id="${i}" data-cost="${cost}" ${missing>0?'disabled':''}>${missing>0?'You need '+missing+' more coins':'Buy & Open · '+coin+cost}</button>`}
    <p class="pocket">Your balance · ${wallet.coins} coins</p>`,pack.name+(pack.book?' · Mystery Book':' Pack'))
}
function buy(i,cost) {
  if(price(packs[i])!==cost) return packDetails(i)
  const next=openPack(wallet,packs[i])
  if(!next) return packDetails(i)
  const id=next.owned.at(-1)
  storeWallet(next)
  market()
  beep([523,659,784,1046],.115)
  showDialog(`<div class="unlocked">${pal(id)}<h2>${avatars[id]}</h2><p>${packs[i].name} ${packs[i].book?'Mystery Book':'Pack'}</p></div>
    <div class="actions"><button class="btn" data-do="close">Keep Browsing</button>
    <button class="btn purple" data-do="equip" data-id="${id}">Use This Pal</button></div>`,'New Pal!')
}

function home() {
  releaseCovers?.()
  releaseCovers=null
  mode='home'
  editing=solo=shared=state=session=null
  sessionStorage.removeItem('room')
  query=''
  paint(`<section class="hero">
    <div class="landscape" aria-hidden="true"></div>
    <div class="wrap">
      <header class="bar">${logo}
        <div class="tools home-tools">${marketButton()}${soundButton(sound)}
        <button class="control profile" aria-label="Your profile, ${esc(user.name)}, ${avatars[user.avatar]}" data-do="profile">${pal(user.avatar)}<span>${esc(user.name)}</span>${icon('down',17)}</button></div>
      </header>
      <div class="welcome">
        <h1>Ready to play?</h1>
        <div class="actions">
          <button class="btn purple big" data-do="create">${icon('plus',27)} Create Set</button>
          <button class="btn yellow big" data-do="join">${icon('game',27)} Join Game</button>
        </div>
      </div>
    </div>
    <img class="mascot" alt="" src="/friends.svg">
  </section>
  <section class="wrap library">
    <div class="library-head">
      <div class="section-title"><h2>My Sets</h2><span title="Only visible to your account">${icon('lock',16)} Private</span>
        <button class="btn mode-launch" data-do="modes">${icon('game',20)} Game Modes</button></div>
      <div class="filters">
        <label class="search">${icon('search',21)}<input id="query" type="search" placeholder="Search sets..." aria-label="Search sets" autocomplete="off"></label>
        <div class="dropdown">
          <button class="sort" data-do="menu" aria-label="Sort sets" aria-expanded="false">${icon('sort',20)}<span>${sortNames[order]}</span>${icon('down',16)}</button>
          <div class="menu" hidden>${sortNames.map((n,i)=>`<button data-do="sort" data-id="${i}">${n} ${i===order?icon('check',16):''}</button>`).join('')}</div>
        </div>
      </div>
    </div>
    <div id="grid"></div>
  </section>`,'My Sets')
  renderCards()
  window.scrollTo(0,0)
}
function renderCards() {
  const grid=$('#grid')
  let shown=sets.filter(s=>s.title.toLowerCase().includes(query.toLowerCase().trim()))
  shown.sort([(a,b)=>b.updated-a.updated,(a,b)=>a.title.localeCompare(b.title),(a,b)=>b.questions.length-a.questions.length][order])
  grid.innerHTML=shown.map(s=>`<article class="set panel" data-set="${s.id}">
    <button class="art-button" data-do="edit" aria-label="Edit ${esc(s.title)}">${coverForSet(s)}</button>
    <div class="set-body">
      <div class="set-heading">
        <h3><button title="${esc(s.title)}" data-do="edit">${esc(s.title)}</button></h3>
        <div class="dropdown">
          <button class="plain" data-do="menu" aria-label="Options for ${esc(s.title)}" aria-expanded="false">${icon('more',23)}</button>
          <div class="menu" hidden>
            <button data-do="shared">${icon('people',17)} Pass & Play</button>
            <button data-do="edit">${icon('edit',17)} Edit</button>
            <button data-do="duplicate">${icon('copy',17)} Duplicate</button>
            <button class="danger" data-do="delete">${icon('trash',17)} Delete</button>
          </div>
        </div>
      </div>
      <div class="meta">${icon('stack',17)} ${countLabel(s.questions.length)}${s.id.startsWith('sample-') && !s.edited?' · Example':''}</div>
      <div class="actions">
        <button class="btn purple" data-do="host">${icon('host',21)} Host</button>
        <button class="btn lilac" data-do="solo">${icon('play',16)} Solo</button>
      </div>
    </div>
  </article>`).join('') || `<div class="empty">${pal(1)}<h3>${sets.length?'No sets found':'Create your first set'}</h3>
  <button class="btn lilac" data-do="${sets.length?'clear':'create'}">${sets.length?'Clear search':'+ Create Set'}</button></div>`
}
function closeMenus(keep) {
  for (const menu of document.querySelectorAll('.menu:not([hidden])')) if(menu!==keep) {
    menu.hidden = true
    menu.previousElementSibling.setAttribute('aria-expanded','false')
  }
}
document.addEventListener('keydown',event=>{
  if(event.key==='Escape') closeMenus()
})
document.addEventListener('input',e=>{
  if(e.target.id==='query') {
    query=e.target.value
    renderCards()
  }
})

function bar(action, label, extra='') {
  return `<section class="sub-header"><div class="wrap bar">
      <button class="control sub-back" data-do="${action}">${icon('left',19)} ${label}</button>
      ${logo}<div class="tools">${extra || soundButton(sound)}</div>
    </div></section>`
}
function questionEditor(q,i,length) {
  return `<section class="panel question-editor" data-index="${i}">
    <div class="row">
      <h3>Question ${i+1}</h3><div class="tools">
      <button type="button" class="plain" data-do="up" ${i===0?'disabled':''} aria-label="Move question up">${icon('up')}</button>
      <button type="button" class="plain" data-do="down" ${i+1===length?'disabled':''} aria-label="Move question down">${icon('down')}</button>
      <button type="button" class="plain" data-do="copy-question" aria-label="Duplicate question">${icon('copy',18)}</button>
      <button type="button" class="plain danger" data-do="delete-question" aria-label="Delete question" ${length===1?'disabled':''}>${icon('trash',18)}</button>
    </div></div>
    <textarea aria-label="Question ${i+1}" maxlength="240" placeholder="Type your question here…">${esc(q.text)}</textarea>
    <div class="answer-inputs">${Array.from({length:4},(_,j)=>`
      <div class="answer-field answer${j}">
        <input type="text" aria-label="Answer ${j+1}" maxlength="120" placeholder="Answer ${j+1}${j>1?' (optional)':''}" value="${esc(q.answers[j] || '')}">
        <label title="Mark answer ${j+1} as correct"><input class="visually-hidden" type="checkbox" name="correct${i}" value="${j}" aria-label="Answer ${j+1} is correct" ${accepts(q,j)?'checked':''}><span>${icon('check',18)}</span></label>
      </div>`).join('')}</div>
      <p>Enter at least two answers. Tick up to four. Players can choose any ticked answer to score.</p>
    </section>`
}
const emptyQuestion = () => ({text:'',answers:[],correct:-1})
function editor(set) {
  mode='editor'
  editing = set ? structuredClone(set) : {title:'', cover:0, questions:[emptyQuestion()]}
  const title=set?'Edit Set':'Create Set'
  paint(bar('cancel-editor','My Sets','<button class="btn purple" data-do="save">Save Set</button>')+`
  <div class="wrap narrow">
    <div class="section-title"><h2>${title}</h2><span>${icon('lock',16)} Private</span></div>
    <section class="panel details">
      <label>Set title<input id="set-title" placeholder="Give your set a name" value="${esc(editing.title)}" maxlength="64" autocomplete="off"></label>
      ${coverPicker(editing)}
    </section>
    <div id="questions"></div>
    <div class="row">
      <button class="btn lilac" data-do="add">${icon('plus')} Add Question</button>
      <button class="btn purple" data-do="save">${icon('check')} Save Set</button>
    </div>
  </div>`,title)
  releaseCovers=setupCovers(editing,showDialog)
  updateQuestions()
  window.scrollTo(0,0)
  if(!set) $('#set-title').focus({preventScroll:true})
}
function updateQuestions() {
  $('#questions').innerHTML=editing.questions.map((q,i,all)=>questionEditor(q,i,all.length)).join('')
}
function collect() {
  editing.title=$('#set-title').value
  editing.questions=Array.from(document.querySelectorAll('.question-editor'),el=>({
    text:el.querySelector('textarea').value,
    answers:Array.from(el.querySelectorAll('[type=text]'),el=>el.value),
    correct:Array.from(el.querySelectorAll('input:checked'),el=>Number(el.value))
  }))
}
function changeQuestion(action,i) {
  collect()
  const list=editing.questions
  if (['add','copy-question'].includes(action) && list.length>=100) return notice('A set can have up to 100 questions.')
  if (action==='add') i=list.push(emptyQuestion())-1
  if (action==='copy-question') {
    list.splice(i+1,0,structuredClone(list[i]))
    i++
  }
  if (action==='delete-question') {
    list.splice(i,1)
    i=Math.min(i,list.length-1)
  }
  if(action==='up' || action==='down') {
    const to=i+(action==='up'?-1:1)
    list.splice(to,0,list.splice(i,1)[0])
    i=to
  }
  editing.dirty=true
  updateQuestions()
  const el=$('[data-index="'+i+'"]')
  el.scrollIntoView({block:'center'})
  if(action==='add') el.querySelector('textarea').focus({preventScroll:true})
}
function saveSet() {
  if($('#cover-picker').hasAttribute('aria-busy'))return notice('Wait for the photo preview before saving.')
  collect()
  const set = {
    id: editing.id || uniqueId(), title:editing.title.trim(), cover:editing.cover, updated: Date.now(), edited:true,
    ...($('[name=cover]:checked')?.value==='photo'?{photo:editing.photo}:{}),
    questions: editing.questions.map(q=>{
      const answers=q.answers.map(s=>s.trim())
      const ids=q.correct.map(i=>answers[i]?answers.slice(0,i).filter(Boolean).length:-1)
      const correct=ids.length===1?ids[0]:ids
      return {text:q.text.trim(), answers:answers.filter(Boolean), correct}
    })
  }
  const error=validate(set)
  if(error) {
    const index=error.match(/^Question (\d+)/)?.[1]
    const el=index ? $('[data-index="'+(Number(index)-1)+'"]') : $('#set-title')
    el.scrollIntoView({block:'center'})
    el.classList.add('invalid')
    el.addEventListener('input',()=>el.classList.remove('invalid'),{once:true})
    notice(error)
    return
  }
  const next=[set,...sets.filter(s=>s.id!==set.id)]
  const problem=setSizeError(next)
  if(problem)return notice(problem)
  sets=next
  save().then(ok=>{ if(ok) notice('Set saved!') })
  home()
  beep([500,750])
}
document.addEventListener('input',e=>{
  if(editing&&!e.target.closest('.photo-tools,#crop-photo'))editing.dirty=true
})
window.addEventListener('beforeunload',e=>{
  if(editing?.dirty){ e.preventDefault(); e.returnValue=true }
})

let selection
function chooseMode(kind,set) {
  mode='gallery'
  selection={kind,set}
  const title={solo:'Solo',host:'Host',shared:'Pass & Play'}[kind]
  paint(bar('back-home','My Sets')+modeGallery(set?title+' · '+set.title:'Choose a mode, then pick a quiz to play.',kind),'Game Modes')
  window.scrollTo(0,0)
}
async function launchGame(kind,set,id,btn) {
  if(!set||!canPlay(kind,id)||selection.starting) return
  const count=Number($('#game-length').value)
  if(!gameLengths(set.questions.length).includes(count))return
  if(kind==='solo') {dialog.close();return newSolo(set,id,count)}
  if(kind==='shared') return setupShared(set,id,count)
  if(kind!=='host') return
  const current=selection
  current.starting=true
  const controls=dialog.querySelectorAll('select, [data-do=launch]')
  for(const control of controls)control.disabled=true
  const original=btn.innerHTML
  btn.textContent='Opening room…'
  try {
    const room=await post('host',{set:{title:set.title,questions:set.questions},questionCount:count,...user,gameMode:id})
    if(mode!=='gallery'||selection!==current||!dialog.open||!btn.isConnected) {
      await post('leave',{key:room.key,code:room.code})
      return
    }
    dialog.close()
    setRoom(room)
  } catch(err) {notice(messageFor(err))}
  finally {
    current.starting=false
    for(const control of controls)control.disabled=false
    btn.innerHTML=original
  }
}
function showGuide(id,options='') {
  showDialog(`<div class="play-guide">
    ${modeBanner(id)}
    ${instructions(id)}
    ${id==='factory'?factoryDemo():''}
    ${options||'<button class="btn purple wide" data-do="close">Got it</button>'}
  </div>`,'How to play')
  if(id==='factory')setupPractice(dialog.querySelector('.factory-demo'))
  dialog.scrollTop=0
}
function pickMode(id) {
  if(selection.starting||!canPlay(selection.kind,id))return
  selection.id=id
  if(!sets.length)return showGuide(id,'<button class="btn purple wide" data-do="create">Create your first set</button>')
  const {kind,set}=selection
  const choices=kind?[kind]:['host','solo','shared'].filter(option=>canPlay(option,id))
  const names={solo:'Play Solo',host:'Host',shared:'Pass & Play'}
  const symbols={solo:'play',host:'host',shared:'people'}
  showGuide(id,`<div class="play-options">
    <label>Quiz set<select id="play-set">${sets.map(s=>`<option value="${esc(s.id)}" ${s===set?'selected':''}>${esc(s.title)}</option>`).join('')}</select></label>
    <label>Game length<select id="game-length" aria-describedby="length-note"></select></label>
  </div>
  <p id="length-note" aria-live="polite"></p>
  <div class="play-actions">${choices.map((action,i)=>`<button class="btn ${i===0?'purple':i===1?'lilac':''}" data-do="launch" data-id="${action}">${icon(symbols[action],18)} ${names[action]}</button>`).join('')}</div>`)
  const quiz=$('#play-set'),length=$('#game-length'),note=$('#length-note')
  const size=()=>findSet(quiz.value).questions.length
  const describe=()=>{note.textContent=lengthNote(size(),Number(length.value))}
  function updateLengths() {
    const previous=Number(length.value)
    length.innerHTML=lengthOptions(size())
    if(gameLengths(size()).includes(previous))length.value=String(previous)
    describe()
  }
  quiz.onchange=updateLengths
  length.onchange=describe
  updateLengths()
}

// Pass & Play keeps all players on one screen and hides the answer until everyone has played.
let shared
function setupShared(set,id,count) {
  showDialog(`<form id="shared">
    ${modeBanner(id)}
    <p class="seat-hint">${countLabel(count)} · Each player picks a different Pal.</p>
    <div class="seat-layout">
      <section>
        <div class="seat-heading"><h3>Players</h3><button type="button" data-add>${icon('plus',17)} Add Player</button></div>
        <div id="seats"></div>
      </section>
      <section>
        <div class="seat-heading"><h3 id="pick-for" aria-live="polite"></h3><button type="button" data-clear hidden>Clear</button></div>
        <div class="seat-pals" role="group" aria-labelledby="pick-for"></div>
      </section>
    </div>
    <p class="form-error" role="alert"></p>
    <div class="seat-footer"><strong class="seat-count" role="status"></strong>
      <button type="submit" class="btn purple" disabled>${icon('play',16)} Start Game</button></div>
  </form>`,'Pass & Play')
  setupPlayers($('#shared'),user.name,wallet.owned,players=>startShared(set,players,id,count),id)
  dialog.scrollTop=0
}
function startShared(set,players,gameMode,count) {
  shared={...createSharedGame(set,players,gameMode,wallet.owned,count),id:uniqueId()}
  dialog.close()
  mode='shared'
  state=shared.room.handle('start',{...shared.seats[0],time:0})
  pass()
}
function pass() {
  const current=shared.seats[shared.seat]
  state=shared.room.handle('state',current)
  const prompt=state.phase==='vault'?'Let this player pick in private.':
    !state.me.turn?'Let this player answer privately.':
    state.gameMode==='cyber'?'Choose a move in private.':modeInfo(state.gameMode).name+' · Bonus turn'
  paint(bar('exit','My Sets')+`<div class="wrap results-page game"><section class="panel results pass">
    <p>${state.phase==='vault'?'Cyber Hack · Choose a password':'Question '+(state.index+1)+' of '+state.total}</p>${pal(state.me.avatar)}
    <h2>Pass to ${esc(state.me.name)}</h2><p>${prompt}</p>
    <button class="btn purple" data-do="ready">I’m Ready ${icon('right')}</button>
    <button class="guide-link" data-do="guide">How to play</button></section></div>`,'Pass & Play')
  window.scrollTo(0,0)
}
function sharedAction(action,choice) {
  const {room,seats,seat}=shared
  const current=seats[seat]
  state=room.handle(action,{...current,choice,move:choice,step:stepOf(state.me?.turn),index:state.index,phase:state.phase})
  if(state.phase==='vault') {
    shared.seat=seats.findIndex(s=>state.waiting.includes(s.me.id))
    return pass()
  }
  if(state.phase==='question') {
    shared.seat=action==='answer'?seat+1:0
    return pass()
  }
  if(action==='bonus') {
    shared.showPrize=!!state.me.result
    if(state.me.result) bonusSound()
    return game()
  }
  if(state.phase==='reveal' && nextSeat()) return
  sharedSummary()
}
function nextSeat() {
  const index=shared.seats.findIndex(s=>state.players.some(p=>p.id===s.me.id&&p.playing))
  if(index<0) return false
  shared.seat=index
  pass()
  return true
}
function sharedSummary() {
  shared.seat=0
  state=shared.room.handle('state',shared.seats[0])
  if(state.phase==='reveal') {
    // Keep answers private until everyone has taken a turn on this device.
    shared.misses=shared.seats.map(seat=>shared.room.handle('state',seat).me)
      .filter(answeredWrong).map(player=>player.answer)
    if(shared.misses.length)wrongSound()
    else beep([524,660,784])
  } else beep([392,493,587,784],.14)
  game()
}

// The local solo game and live rooms share the same question and results screens.
function newSolo(set,gameMode,count) {
  mode='solo'
  solo={set, questions:gameQuestions(set.questions,count,true), history:[], id:uniqueId()}
  state={title:set.title, gameMode, players:[], phase:'question', index:-1, total:solo.questions.length, time:0,
    me:{...user,...startPlayer(gameMode)}}
  nextSolo()
}
function nextSolo() {
  if(state.index+1===state.total) {
    state.phase='results'
    beep([392,493,587,784],.14)
  } else {
    state.phase='question'
    state.index++
    state.question=solo.questions[state.index]
    clearAnswer(state.me)
  }
  game()
}
function answerSolo(choice) {
  if (state.phase!=='question') return
  state.phase='reveal'
  const me=state.me
  me.answer=choice
  solo.history.push(choice)
  revealAnswer(state.gameMode,me,state.question,state.index)
  feedback()
  game()
}
function bonusSound(){
  if(state.me?.result?.bonus) beep([590,785,989,1175],.09)
  else beep([420,335],.11)
}
function bonusMove(move){
  if(!state?.me?.turn||state.phase!=='reveal')return
  if(shared) return sharedAction('bonus',move)
  if(solo){
    playTurn(state.gameMode,state.me,move)
    if(state.me.result) bonusSound()
    return game()
  }
  return live('bonus',{move,step:stepOf(state.me.turn)})
}
// Keep the shortcut inside a visible café turn. It must never play for the
// next person on the pass screen, or buy anything from a focused shop button.
document.addEventListener('keydown',event=>{
  if((event.code!=='Space'&&event.key!==' ')||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey||
    event.isComposing||dialog.open||event.target.closest('input,textarea,select,[contenteditable]'))return
  const button=app.querySelector('.cafe-refill')
  if(!button||(event.target.closest('button')&&!event.target.closest('.play-cafe')))return
  event.preventDefault()
  if(!event.repeat&&!button.disabled)bonusMove(refill)
})
function refreshShop(){
  const shop=dialog.querySelector('#food-shop')
  const pos=dialog.scrollTop
  shop.outerHTML=foodShop(state.me)
  dialog.scrollTop=pos
  dialog.querySelector('#food-shop .wide').focus({preventScroll:true})
}
function wrongSound() {
  beep([370,260],.14,.10)
}
function feedback() {
  if(answeredWrong(state.me))wrongSound()
  else if(state.me?.streak)beep([660,880,1100],.095)
  else beep([440])
}
function playerTag(p,extra='') {
  return `<span class="player-tag">${pal(p.avatar)}<span>${esc(p.name)}</span>${extra}</span>`
}
function ranking() {
  return `<ol class="ranking">${state.players.map((p,i,list)=>`
    <li class="${state.me?.id===p.id?'self':''}"><span class="place">${list.findIndex(x=>x.score===p.score)+1}</span>
     ${playerTag(p)}<b>${p.playing?'Playing…':state.gameMode==='cyber'?credits(p.score):p.score+' pts'}</b></li>`).join('')}</ol>`
}
function results() {
  const {me,players,total,host}=state
  const cyber=state.gameMode==='cyber'
  const winners=players.filter(p=>p.score===players[0].score)
  const headline=solo ? (me.hits===total?'Perfect score!':'Game complete!') :
    winners.length===1 ? esc(winners[0].name)+' wins!' : 'It’s a tie!'
  return `<section class="panel results">
    <div class="trophy">${icon('trophy',54)}</div>
    <h2>${headline}</h2>
    ${cyber?`<div class="mode-total">Cyber Hack · ${credits(players[0].score)}</div>`:me?.arcade?`<div class="mode-total">${modeInfo(state.gameMode).name} · +${me.arcade.bonus} bonus pts</div>`:''}
    ${me?`<p>${shared?esc(me.name):'You'} got <strong>${me.hits} of ${total}</strong> right and finished with <strong>${cyber?credits(me.score):me.score+' points'}</strong>.</p>`:''}
    ${state.gameMode==='cafe'&&me?.arcade?.cafe?`<p>Customers served <strong>${me.arcade.cafe.served}</strong> · Foods unlocked <strong>${me.arcade.cafe.levels.filter(Boolean).length}</strong></p>`:''}
    ${me?earnings(me):''}
    ${!solo?ranking():''}
    <div class="actions">
      <button class="btn" data-do="exit">${host&&!shared?'Close Room':'My Sets'}</button>
      ${solo||host?`<button class="btn purple" data-do="again">${icon('again')} Play Again</button>`:''}
    </div>
    ${solo?`<details><summary>Review answers</summary>
    ${solo.questions.map((q,i)=>`<div class="review"><strong>${i+1}. ${esc(q.text)}</strong>
    ${!accepts(q,solo.history[i])?`<div class="danger">${icon('close',16)} ${esc(q.answers[solo.history[i]])}</div>`:''}
    ${correctIds(q).map(j=>`<div>${icon('check',16)} ${esc(q.answers[j])}</div>`).join('')}</div>`).join('')}</details>`:''}
  </section>`
}
function game() {
  if(dialog.open&&dialog.querySelector('.play-guide'))dialog.close()
  const {me,question:q,index,total,phase,players,host,time}=state
  if(dialog.open&&dialog.querySelector('#food-shop')){
    if(state.gameMode==='cafe'&&me?.turn&&phase==='reveal')refreshShop()
    else dialog.close()
  }
  const top = bar('exit',solo||shared?'My Sets':host?'End Game':'Leave')
  if(phase==='vault') {
    paint(top+vaultScreen(state),'Cyber Hack')
    window.scrollTo(0,0)
    return
  }
  if(phase==='results') {
    paint(top+`<div class="wrap game results-page">${results()}</div>`,'Results')
    window.scrollTo(0,0)
    return
  }
  const revealed=phase==='reveal'
  const theme=modeInfo(state.gameMode||'classic')
  const cyber=theme.id==='cyber'
  const pending=players.filter(p=>p.playing).length
  const canAnswer=me && me.answer===null && !revealed
  const answered=players.filter(p=>p.answered).length
  const waiting=canAnswer&&state.waitMs>0
  const missed=shared?shared.misses?.length>0:answeredWrong(me)
  const feedbackText = missed ? 'Look for the check mark' : shared ? 'Everyone got it right!' :
    !me ? 'Answer revealed' : !me.streak ? 'No answer this time' : cyber ? 'Correct!' : 'Correct! +'+me.earned+' pts'
  const info= revealed ? feedbackText : !me ? 'Waiting for answers…' : waiting ? 'Get ready…' :
    canAnswer ? (me.streak ? me.streak+' in a row!':'Choose an answer') : 'Answer locked in!'
  const progress=Math.round(100*(index+(revealed?1:0))/total)
  const header=top+`<div class="wrap game theme-${theme.id} ${me?.arcade?'arcade-game':''}">
    <div class="row game-info">
      <div class="game-title">${theme.id!=='classic'?'<strong class="mode-label">'+theme.name+'</strong> ':''}${shared&&(!revealed||me.turn||shared.showPrize)?esc(me.name)+'’s turn':esc(state.title)}</div>
      ${me?`<span class="score">${cyber?credits(me.score):'<img alt="" width="23" src="/star.svg">'+me.score+' pts'}</span>`:''}
    </div>
    <div class="track"><div style="width:${progress}%"></div>${pal(me?.avatar??0)}</div>`
  if(revealed&&me?.turn) {
    const scroll=stepOf(me.turn)>0?window.scrollY:0
    paint(header+turnScreen(state)+'</div>',theme.name)
    if(theme.id==='cafe'&&me.turn.last){
      const move=me.turn.last.move
      beep(move>=shopStart?[523,659,784]:move===refill?[420,600]:[830,1050],.06)
    }
    window.scrollTo(0,scroll)
    return
  }
  if(shared?.showPrize) {
    paint(header+`<section class="panel results">${turnResult(me)}${cyber&&pending?'<p>Balances update after both turns.</p>':''}<button class="btn purple" data-do="pass-bonus">${pending?'Next Player':'Show Scores'} ${icon('right')}</button></section></div>`,theme.name)
    window.scrollTo(0,0)
    return
  }
  const recap=cyber&&!pending?creditRecap(players):shared?'':turnResult(me)
  const waitingText=cyber?'Waiting for all moves before updating credits.':
    pending+(pending===1?' player is':' players are')+' taking a bonus turn.'
  const nextLabel=pending?'End Bonus Turns':index+1===total?'See Results':'Next Question'
  const nextControl=cyber&&pending?'':solo||host?
    `<button class="btn purple" data-do="next">${nextLabel} ${icon('right',19)}</button>`:'<span>Waiting for host…</span>'
  paint(header+`
    ${answerBanner(state,shared?.misses?.length)}
    ${revealed?recap:''}
    ${pending?`<div class="pending-turns">${waitingText}</div>`:''}
    <section class="panel play-panel">
      <div class="row">
        <strong>Question ${index+1} of ${total}</strong>
        ${!solo?`<span class="answered">${icon('people',19)} ${answered}/${players.length} answered</span>`:''}
        ${time&&!revealed?`<span class="timer">${icon('clock')} <b id="timer">${Math.ceil(state.remaining/1000)}</b>s</span>`:''}
      </div>
      <h2>${esc(q.text)}</h2>
      <div class="choices">${q.answers.map((a,i)=>{
        const chosen=shared&&revealed?shared.misses.includes(i):me?.answer===i
        const correct=revealed && accepts(q,i)
        return `<button class="choice answer${i} ${chosen?'chosen':''} ${correct?'right-answer':''} ${revealed&&!correct?chosen?'wrong-answer':'faded':''}"
          data-do="answer" data-id="${i}" ${waiting?'disabled data-wait':canAnswer?'':'disabled'}>
          <span>${correct||chosen ? icon(revealed&&!correct?'close':'check',23):'ABCD'[i]}</span>${esc(a)}</button>`
      }).join('')}</div>
      <div class="row next-row">
        <strong class="${revealed&&me?(missed?'danger':me.streak?'correct':''):''}">${info}</strong>
        ${revealed ? nextControl :
          host&&!shared?'<button class="btn" data-do="reveal">Reveal Answer</button>':''}
      </div>
    </section>
    ${revealed&&!solo?`<section class="panel scores"><h3>Leaderboard</h3>${ranking()}</section>`:''}
  </div>`,state.title)
  window.scrollTo(0,0)
}

const defaultSettings=()=>({time:20,wrongWait:3,shuffle:false})
let settings=defaultSettings()
function lobby() {
  const {host, me, title, total, code, invite, players}=state
  const cyber=state.gameMode==='cyber'
  const ready=cyber?players.length===2:players.length>0
  const link=invite ? invite+'/?join='+code : ''
  let qr=''
  if (link) {
    const matrix = qrcode(0,'M')
    matrix.addData(link)
    matrix.make()
    qr=matrix.createSvgTag({cellSize:4,margin:9,scalable:true})
  }
  paint(bar('exit',host?'Close Room':'Leave')+`
    <div class="wrap lobby">
      <div class="lobby-title"><h2>${esc(title)}</h2><span>${countLabel(total)}</span>${modeBanner(state.gameMode)}
        ${host?'<button class="guide-link" data-do="guide">How to play</button>':`<section class="guest-guide"><h3>How to play</h3>${instructions(state.gameMode||'classic')}</section>`}</div>
      <div class="lobby-grid">
        <section class="panel room">
          <h3>Game code</h3>
          <div class="code">${code.slice(0,3)} ${code.slice(3)}</div>
          ${host ? (link?`
            <div class="qr" role="img" aria-label="Scan to join this game">${qr}</div>
            <p>${hosted?'Keep this tab open. Friends can scan or visit':'On the same Wi-Fi, scan to join or open'}<br><b>${esc(invite)}</b><br>and enter the code.</p>
            <button class="btn lilac" data-do="copy-link" data-link="${esc(link)}">${icon('copy',17)} Copy Invite Link</button>`:
            '<p>Connect to Wi-Fi to invite other devices. You can still play on this Mac.</p>') :
          `<div class="joined">${pal(me.avatar)}<h3>You’re in, ${esc(me.name)}!</h3><p>Waiting for the host to start…</p></div>`}
        </section>
        <section class="panel roster">
          <h3>Players (${players.length}${cyber?'/2':''})</h3>
          <div class="players">${players.map(p=>playerTag(p,host&&p.id!==me?.id?`<button data-do="remove" data-id="${p.id}" aria-label="Remove ${esc(p.name)}">${icon('close',14)}</button>`:'')).join('')||'Waiting for players…'}</div>
          ${host?`<div class="settings">
            <label>Time per question<select id="time">${times.map(t=>`<option value="${t}" ${settings.time===t?'selected':''}>${t?t+' seconds':'No timer'}</option>`).join('')}</select></label>
            <label>Wrong answer wait<select id="wrong-wait" aria-describedby="wait-help">${waitOptions(settings.time,settings.wrongWait)}</select></label>
            <p id="wait-help">Only players who answer incorrectly have to wait. The countdown starts when the answer is revealed.</p>
            <label>Shuffle questions<input type="checkbox" id="shuffle" ${settings.shuffle?'checked':''}></label>
            <label>Play as ${esc(user.name)}<input type="checkbox" id="participate" ${me?'checked':''} ${cyber&&!me&&players.length>=2?'disabled':''}></label>
            <button class="btn purple wide" data-do="start" ${ready?'':'disabled'}>${icon('play',17)} ${cyber&&!ready?'Waiting for 2 players':'Start Game'}</button>
          </div>`:`<p>Stay on this page. ${cyber?'You’ll pick your game password here.':'The first question will appear here.'}</p>`}
        </section>
      </div>
    </div>`,'Game Lobby')
}

let polling, timer, revision=0, inFlight=false, failed=false
async function post(action, details) {
  if(hosted) return (await import('./online.js')).online(action, details)
  const response=await fetch('/api/'+action, {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(details),
    signal:AbortSignal.timeout(6500)
  })
  const data=await response.json()
  if(!response.ok) throw Object.assign(new Error(data.error),{status:response.status})
  return data
}
const messageFor = err => err.status?err.message:'Can’t connect. Check that the game is running and you’re on the same Wi-Fi.'
function setRoom(data) {
  session={key:data.key,code:data.code}
  sessionStorage.setItem('room',JSON.stringify(session))
  settings=defaultSettings()
  mode='live'
  updateRoom(data)
  schedule()
}
function schedule() {
  clearTimeout(polling)
  if(session) polling=setTimeout(()=>live('state'),failed?2000:700)
}
function updateRoom(data) {
  delete data.key
  const prev=state
  const old=JSON.stringify({...prev,remaining:null,waitMs:null})
  const fresh=JSON.stringify({...data,remaining:null,waitMs:null})
  state=data
  if(old!==fresh) {
    if(data.phase==='lobby') {
      lobby()
      if(!prev || prev.players.length<data.players.length) beep([520,780])
    } else if(data.phase==='question' && prev?.phase==='question' && prev.round===data.round &&
        prev.index===data.index && prev.me?.answer===data.me?.answer) {
      // Other people answering shouldn't replace a button under the player's finger.
      $('.answered').lastChild.textContent=' '+data.players.filter(p=>p.answered).length+'/'+data.players.length+' answered'
    } else if(data.me?.turn && prev?.me?.turn && data.round===prev.round && data.index===prev.index &&
        JSON.stringify(data.me.turn)===JSON.stringify(prev.me.turn)) {
      // Preserve the player's current puzzle while others finish their turns.
    } else {
      if(data.phase==='reveal' && (prev?.phase!=='reveal'||prev.index!==data.index||prev.round!==data.round))feedback()
      // A fast host can move on between polls before a guest sees the reveal.
      if(data.phase==='question'&&data.waitMs&&prev?.phase==='question'&&prev.index!==data.index)wrongSound()
      if(data.me?.result&&prev?.me?.turn) bonusSound()
      if(data.phase==='results') beep([392,493,587,784],.14)
      const scroll=window.scrollY
      game()
      if(prev?.index===state.index && prev?.phase===state.phase) window.scrollTo(0,scroll)
    }
  }
  clearInterval(timer)
  const start=performance.now()
  function tick(){
    const elapsed=performance.now()-start
    const el=$('#timer')
    if(el&&data.remaining!=null){
      const seconds=String(Math.max(0,Math.ceil((data.remaining-elapsed)/1000)))
      if(el.textContent!==seconds)el.textContent=seconds
    }
    updateWait(app,Math.max(0,Math.ceil(((data.waitMs||0)-elapsed)/1000)))
  }
  tick()
  if(data.remaining!=null||data.waitMs)timer=setInterval(tick,100)
}
function leaveRoom() {
  clearTimeout(polling)
  clearInterval(timer)
  revision++
  failed=inFlight=false
  dialog.close()
  home()
}
async function live(action,extra={}) {
  if(!session || inFlight) return
  const request=++revision
  const poll=action==='state'
  if(!poll) inFlight=true
  clearTimeout(polling)
  try {
    const data=await post(action,{...session, index:state?.index, phase:state?.phase,round:state?.round,...extra})
    if (revision!==request) return
    if(failed) notice('Connected again.')
    failed=false
    if(action==='leave') return leaveRoom()
    updateRoom(data)
  } catch(err) {
    if(revision!==request) return
    if(err.status===404||err.status===403) {
      leaveRoom()
      return notice(err.status===404 ? 'This game has ended.' : err.message)
    }
    if(!err.status || err.status===503) {
      failed=true
      if(!state || hosted) {
        state=null
        paint('<div class="empty"><h2>Reconnecting…</h2><button class="btn" data-do="forget">My Sets</button></div>','Reconnecting')
      }
    }
    if(action==='participate') lobby()
    if(err.status!==409) notice(messageFor(err))
  } finally {
    if(revision===request) {
      inFlight=false
      schedule()
    }
  }
}

async function copyLink(link) {
  try {
    await navigator.clipboard.writeText(link)
    notice('Invite link copied!')
  } catch {
    const input=document.createElement('input')
    input.className='copy-input'
    input.value=link
    document.body.append(input)
    input.select()
    const ok=document.execCommand('copy')
    input.remove()
    if (ok) notice('Invite link copied!')
    else showDialog(`<p>Send this link to friends you trust.</p><input autofocus readonly value="${esc(link)}">`,'Invite Link')
  }
}
dialog.addEventListener('submit',async e=>{
  if(e.defaultPrevented) return
  e.preventDefault()
  const form=e.target
  const data=new FormData(form)
  if(form.id==='confirm-delete') {
    const button=form.querySelector('button[type=submit]')
    button.disabled=true
    try {await sync.signOut(data.get('password'))}
    catch(err){form.querySelector('.form-error').textContent=err.message;button.disabled=false}
    return
  }
  const person={name:data.get('nickname').trim(),avatar:Number(data.get('avatar'))}
  const error=form.querySelector('.form-error')
  if(!person.name) {error.textContent='Enter a nickname.'; return}
  if(form.id==='profile') {
    user=person
    save()
    dialog.close()
    home()
    return
  }
  form.querySelector('button').disabled=true
  try {
    const result=await post('join',{code:data.get('code').trim(),...person})
    if(!dialog.open || !form.isConnected) {
      post('leave',{code:result.code,key:result.key}).catch(()=>{})
      return
    }
    user=person
    save()
    dialog.close()
    setRoom(result)
  } catch(err) { error.textContent=messageFor(err) }
  finally { form.querySelector('button').disabled=false }
})
app.addEventListener('change',event=>{
  const el=event.target
  if(el.id==='time'){
    settings.time=Number(el.value)
    settings.wrongWait=Math.min(settings.wrongWait,maxWrongWait(settings.time))
    $('#wrong-wait').innerHTML=waitOptions(settings.time,settings.wrongWait)
  }
  if(el.id==='wrong-wait')settings.wrongWait=Number(el.value)
  if(el.id==='shuffle') settings.shuffle=el.checked
  if(el.id==='participate') live('participate',user)
})
document.addEventListener('click',async event=>{
  const btn=event.target.closest('button[data-do]')
  const action=btn?.dataset.do
  closeMenus(action==='menu'?btn.nextElementSibling:null)
  if(!btn) return
  const id=btn.dataset.id
  const set=findSet(btn.closest('article')?.dataset.set)
  switch(action) {
    case 'home':
      if(mode==='home') home()
      else app.querySelector('.sub-back').click()
      break
    case 'close': dialog.close(); break
    case 'market': market();break
    case 'redeem':
      showCodes(dialog,showDialog,account,async code=>{
        const result=await sync.redeem(code)
        wallet.coins=result.coins
        $('#market-coins').textContent=wallet.coins+' coins'
        beep([523,659,784,1046],.10)
        return result
      })
      break
    case 'collection': dialog.close();market(true);break
    case 'back-home': home();break
    case 'pack': packDetails(Number(id));break
    case 'buy': buy(Number(id),Number(btn.dataset.cost));break
    case 'equip':
      if(!wallet.owned.includes(Number(id))) return
      user.avatar=Number(id)
      save()
      dialog.close()
      home()
      notice(avatars[user.avatar]+' is your new profile Pal!')
      break
    case 'shop-results':
      if(solo||shared) { home();market() }
      else if(state.host) confirmAction('Close room and visit Market?', 'This ends the game for everyone.', 'Close Room', async()=>{await live('leave');if(!session)market()})
      else { await live('leave'); if(!session)market() }
      break
    case 'profile': profileForm(); break
    case 'logout':
      btn.disabled=true
      try { await sync.signOut() } catch(err) { notice(err.message);btn.disabled=false }
      break
    case 'delete-account':
      showDialog(`<form id="confirm-delete" method="post">
        <p>This permanently deletes ${esc(account.username)}’s quizzes, coins and Pals. You can’t undo it.</p>
        <label>Password<input type="password" name="password" autocomplete="current-password" required maxlength="128"></label>
        <p class="form-error" role="alert"></p>
        <div class="actions"><button class="btn" type="button" data-do="close">Cancel</button>
        <button class="btn red" type="submit">Delete account</button></div></form>`,'Delete account?')
      break
    case 'sound':
      sound=!sound
      save()
      btn.outerHTML=soundButton(sound)
      beep([620,820])
      break
    case 'menu':
      btn.nextElementSibling.hidden=!btn.nextElementSibling.hidden
      btn.setAttribute('aria-expanded',String(!btn.nextElementSibling.hidden))
      break
    case 'sort':
      order=Number(id)
      $('.sort span').textContent=sortNames[order]
      for(const [i,b] of document.querySelectorAll('.filters .menu button').entries()) b.innerHTML=sortNames[i]+(i===order?icon('check',16):'')
      save()
      renderCards()
      break
    case 'clear': query=$('#query').value='';renderCards();break
    case 'duplicate': {
      const copy={...structuredClone(set),id:uniqueId(),title:(set.title.slice(0,57)+' (copy)'),updated:Date.now()}
      const problem=setSizeError([copy,...sets])
      if(problem)return notice(problem)
      sets.unshift(copy)
      save()
      home()
      notice('Set duplicated.')
      break
    }
    case 'delete':
      confirmAction('Delete Set?', '“'+set.title+'” and its questions will be deleted from your account.', 'Delete', ()=>{
        sets=sets.filter(s=>s!==set)
        save()
        renderCards()
      })
      break
    case 'edit': case 'create': dialog.close();editor(set);break
    case 'save': saveSet();break
    case 'cancel-editor':
      if(editing.dirty) confirmAction('Discard changes?', 'Any unsaved edits to this set will be lost.', 'Discard', home)
      else home()
      break
    case 'up': case 'down': case 'copy-question': case 'add': case 'delete-question': {
      const i=Number(btn.closest('[data-index]')?.dataset.index)
      if(action==='delete-question' && btn.closest('section').querySelector('textarea').value)
        confirmAction('Delete question?', 'Remove question '+(i+1)+' from this set?', 'Delete', ()=>changeQuestion(action,i))
      else changeQuestion(action,i)
      break
    }
    case 'join': profileForm(true);break
    case 'modes': chooseMode();break
    case 'host': case 'solo': case 'shared': chooseMode(action,set);break
    case 'filter-games': filterGames(app,id);break
    case 'pick-mode': pickMode(id);break
    case 'guide': showGuide(state.gameMode||'classic');break
    case 'launch': await launchGame(id,findSet($('#play-set').value),selection.id,btn);break
    case 'copy-link': copyLink(btn.dataset.link); break
    case 'remove': live('remove',{id:Number(id)});break
    case 'start': live('start',settings);break
    case 'ready': game();break
    case 'lock':
      if(state?.phase!=='vault') break
      if(shared) sharedAction('lock',Number(id))
      else live('lock',{choice:Number(id)})
      break
    case 'hide-signal':
      $('.signal-show').hidden=true
      $('.signal-guess').hidden=false
      $('.signal-guess button').focus({preventScroll:true})
      break
    case 'food-shop':
      if(state?.gameMode==='cafe'&&state.me?.turn)showDialog(foodShop(state.me),'Food shop')
      break
    case 'bonus': bonusMove(Number(id));break
    case 'stack-ice': {
      const block=$('.moving-ice').getBoundingClientRect()
      const track=$('.ice-stack').getBoundingClientRect()
      bonusMove(Math.max(15,Math.min(85,Math.round((block.left+block.width/2-track.left)*100/track.width))))
      break
    }
    case 'reel': {
      const marker=$('#bobber').getBoundingClientRect()
      const cast=$('.cast').getBoundingClientRect()
      bonusMove(Math.round(100*(marker.left+marker.width/2-cast.left)/cast.width))
      break
    }
    case 'pass-bonus': shared.showPrize=false;if(!nextSeat()) sharedSummary();break
    case 'reveal':
      if(state.me?.answer===null) confirmAction('Reveal now?', 'You haven’t answered yet. Revealing ends this question for everyone.', 'Reveal', ()=>live('reveal'))
      else live('reveal')
      break
    case 'answer':
      prepareSound()
      if(shared)sharedAction('answer',Number(id))
      else if(solo)answerSolo(Number(id))
      else live('answer',{choice:Number(id)})
      break
    case 'next':
      if(state.players.some(p=>p.playing)) {
        const current=state.index,round=state.round
        confirmAction('End bonus turns?', 'Players still playing will miss out on this bonus.', 'End Turns', ()=>{
          if(state?.index===current&&state?.round===round&&state?.phase==='reveal') live('next',{skip:true})
        })
      } else shared?sharedAction('next'):solo?nextSolo():live('next')
      break
    case 'again': shared?startShared(shared.set,shared.players,shared.gameMode,shared.questionCount):solo?newSolo(solo.set,state.gameMode,state.total):live('again');break
    case 'forget': leaveRoom();break
    case 'exit':
      if(shared) {
        if(state.phase==='results') home()
        else confirmAction('End Pass & Play?', 'Everyone on this device will lose their current scores.', 'End Game', home)
        break
      }
      if(state.phase==='results') solo ? home() : live('leave')
      else if(state.host) confirmAction('Close this room?', 'The game will end for everyone.', 'Close Room', ()=>live('leave'))
      else confirmAction('Leave game?', 'You’ll lose your progress in this game.', 'Leave', ()=>solo?home():live('leave'))
      break
  }
})
const invite = new URLSearchParams(location.search).get('join')
const remembered = sessionStorage.getItem('room')
if(invite) {
  history.replaceState(null,'',location.pathname)
  home()
  profileForm(true,/^\d{6}$/.test(invite)?invite:'')
} else if(remembered) {
  mode='live'
  session=JSON.parse(remembered)
  live('state')
} else home()
