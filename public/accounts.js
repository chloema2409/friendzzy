import { icon, esc } from './ui.js'
import { freshWallet } from './collection.js'

const app=document.getElementById('app')
const banner=document.getElementById('sync')
const signal='quizpals-account-event'
const local=location.protocol!=='https:'
const invite=new URLSearchParams(location.search).get('join')
const accountPath='/api/account'

async function request(action,fields={}) {
  let response
  try {
    response=await fetch(accountPath,{
      method:'POST',headers:{'Content-Type':'application/json','X-QuizPals':'1'},
      credentials:'same-origin',cache:'no-store',body:JSON.stringify({action,...fields}),
      signal:AbortSignal.timeout(25000)
    })
  } catch { throw new Error('Can’t reach QuizPals. Check your connection and try again.') }
  const data=await response.json().catch(()=>null)
  if(!response.ok || !data) throw Object.assign(new Error(data?.error||'QuizPals is unavailable. Try again shortly.'),{status:response.status})
  return data
}

function previousGame() {
  try {
    if(localStorage.getItem('quizpals-imported')) return
    const game=JSON.parse(localStorage.getItem('quizpals-1'))
    const wallet=JSON.parse(localStorage.getItem('quizpals-collection-1'))||freshWallet()
    if(game && (game.user.name!=='Player 1'||game.user.avatar!==0||wallet.owned.length>12||
        wallet.completed.length||game.sets.length!==3||game.sets.some(s=>s.edited||!s.id.startsWith('sample-'))))
      return {...game,wallet}
  } catch { /* Private browsing may disable old browser storage. */ }
}
function announceChange() {
  try { localStorage.setItem(signal,crypto.getRandomValues(new Uint32Array(3)).join('-')) } catch {}
}
function clearRoom() {
  for(const key of ['room','quizpals-host','quizpals-owner']) sessionStorage.removeItem(key)
}
function refresh() {
  clearRoom()
  // A different player signed in or out on this browser. Clear the old view immediately.
  document.querySelector('dialog')?.close()
  app.replaceChildren()
  location.reload()
}

// Bind the static dashboard independently of the game modules. A saved session
// is only checked after an explicit Log In, even for invites and room restores.
export const signedIn=enter()
async function enter() {
  let resolveLogin
  const ready=new Promise(resolve=>{resolveLogin=resolve})
  const dashboard=document.getElementById('dashboard')
  const scene=dashboard.querySelector('.entry')
  const controls=scene.querySelector('.entry-buttons')
  const warning=scene.querySelector('.entry-error')
  const hint=scene.querySelector('.invite-note')
  const games=dashboard.querySelector('.dashboard-games')
  if(/^\d{6}$/.test(invite)) {
    hint.hidden=false
    hint.textContent='Log in to join game '+invite.slice(0,3)+' '+invite.slice(3)+'.'
  }
  let old,submitting=false
  function show(page='welcome') {
    if(submitting) return
    const welcome=page==='welcome'
    const create=page==='create'
    const title=create?'Create Account':'Log In'
    document.title=(welcome?'Dashboard':title)+' · QuizPals'
    scene.classList.toggle('has-form',!welcome)
    controls.hidden=!welcome
    games.hidden=!welcome
    warning.hidden=true
    scene.querySelector('form')?.remove()
    window.scrollTo(0,0)
    if(welcome) {
      controls.querySelector('button').focus({preventScroll:true})
      return
    }
    if(create)old=previousGame()
    controls.insertAdjacentHTML('afterend',`<form class="panel auth-form" method="post">
        <button type="button" class="plain dismiss" data-page="welcome" aria-label="Back">${icon('close',23)}</button>
        <h2>${title}</h2>
        <label>Username<input type="text" autocomplete="username" name="username" autocapitalize="none" spellcheck="false" required maxlength="16" placeholder="${create?'Pick a username':'Your username'}"></label>
        ${create?'<p class="field-hint">Use 3–16 letters, numbers or underscores. Keep your real name private.</p>':''}
        <label>Password<span class="password-field"><input type="password" name="password" required minlength="8" maxlength="128" autocomplete="${create?'new-password':'current-password'}" placeholder="${create?'At least 8 characters':'Your password'}"><button type="button" class="plain" data-show aria-label="Show password">${icon('eye',21)}</button></span></label>
        ${create?'<label>Confirm password<input type="password" name="confirm" autocomplete="new-password" required maxlength="128" placeholder="Type it again"></label>':''}
        ${create&&old?'<label class="bring"><input name="bring" type="checkbox"> Bring my quizzes and Pals from this browser</label>':''}
        ${local?'<p class="field-hint">Local game on this Mac only. Use a separate game password. Local Wi-Fi is unencrypted.</p>':''}
        ${create?'<p class="field-hint">Save your login somewhere safe. There’s no email reset.</p>':''}
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn wide purple">${title}${icon('right',20)}</button>
        <button type="button" class="switch-account" data-page="${create?'login':'create'}">${create?'Already have an account? <strong>Log In</strong>':'New here? <strong>Create Account</strong>'}</button>
      </form>`)
    scene.querySelector('input')?.focus({preventScroll:true})
  }
  async function logIn(button) {
    if(submitting)return
    submitting=true
    warning.hidden=true
    button.setAttribute('aria-busy','true')
    const buttons=scene.querySelectorAll('button')
    for(const control of buttons)control.disabled=true
    try {
      const current=await request('load')
      if(current.username) {
        resolveLogin(current)
        return
      }
    } catch(err) {
      warning.textContent=err.message
      warning.hidden=false
      return
    } finally {
      button.removeAttribute('aria-busy')
      for(const control of buttons)control.disabled=false
      submitting=false
    }
    show('login')
  }
  scene.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(button?.dataset.page==='login')return logIn(button)
    if(button?.dataset.page) show(button.dataset.page)
    if(button?.hasAttribute('data-show')){
      const input=button.previousElementSibling
      input.type=input.type==='password'?'text':'password'
      button.setAttribute('aria-label',input.type==='password'?'Show password':'Hide password')
      button.innerHTML=icon(input.type==='password'?'eye':'hidden',21)
    }
  })
  scene.addEventListener('submit',async e=>{
    e.preventDefault()
    if(submitting) return
    const form=e.target
    const error=form.querySelector('.form-error')
    const data=new FormData(form)
    const username=data.get('username').trim()
    const password=data.get('password')
    const create=data.has('confirm')
    if(!/^[A-Za-z0-9_]{3,16}$/.test(username)) {
      error.textContent='Use 3–16 letters, numbers or underscores for your username.'
      return
    }
    if(create && password!==data.get('confirm')) {
      error.textContent='Those passwords don’t match. Try again.'
      return
    }
    error.textContent=''
    const button=form.querySelector('[type=submit]')
    const original=button.innerHTML
    submitting=button.disabled=true
    button.textContent=create?'Creating account…':'Logging in…'
    try {
      const progress=create&&data.has('bring')?old:undefined
      const result=await request(create?'create':'login',{username,password,progress})
      if(progress) try {localStorage.setItem('quizpals-imported','yes')} catch {}
      form.reset()
      clearRoom()
      announceChange()
      resolveLogin(result)
    } catch(err) {
      error.textContent=err.message
      submitting=button.disabled=false
      button.innerHTML=original
    }
  })
  const account=await ready
  dashboard.querySelector('dialog')?.close()
  dashboard.inert=true
  if(sessionStorage.getItem('quizpals-owner')!==account.username) clearRoom()
  sessionStorage.setItem('quizpals-owner',account.username)
  window.addEventListener('storage',e=>{if(e.key===signal) refresh()})
  window.addEventListener('pageshow',e=>{if(e.persisted) refresh()})
  return account
}

export function saver(account) {
  let queued, writing, redeeming=false, stale=false
  const username=account.username
  const pending=e=>{if(queued||writing||redeeming){e.preventDefault();e.returnValue=true}}
  window.addEventListener('beforeunload',pending)
  function flush() {
    if(writing) return writing
    if(!queued||stale) return Promise.resolve(!stale)
    banner.hidden=false
    banner.textContent='Saving…'
    writing=(async()=>{
      while(queued){
        const progress=queued
        queued=null
        try {
          const result=await request('save',{username,revision:account.revision,progress})
          account.revision=result.revision
        } catch(err) {
          queued ||= progress
          stale=[401,409].includes(err.status)
          banner.innerHTML='Unsaved changes. '+esc(err.message)+' <button>'+(stale?'Reload':'Retry')+'</button>'
          banner.querySelector('button').onclick=stale?()=>location.reload():flush
          return false
        }
      }
      banner.hidden=true
      return true
    })().finally(()=>{writing=null})
    return writing
  }
  window.addEventListener('online',flush)
  return {
    save(progress) {
      queued=structuredClone(progress)
      return flush()
    },
    async redeem(code) {
      if(redeeming)throw new Error('Checking your code…')
      redeeming=true
      try {
        if(!await flush())throw new Error('Finish saving your progress before redeeming a code.')
        const result=await request('redeem',{username,revision:account.revision,code})
        account.revision=result.revision
        account.exampleCode=null
        return result
      } finally { redeeming=false }
    },
    async signOut(password) {
      if(!await flush()) throw new Error('Finish saving your progress before leaving.')
      await request(password===undefined?'logout':'delete',{username,password})
      announceChange()
      refresh()
    }
  }
}
