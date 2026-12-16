import { esc, icon } from './ui.js'

const gift=`<svg class="gift-art" viewBox="0 0 120 90" fill="none" stroke="#31244c" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <ellipse cx="60" cy="82" rx="39" ry="4" fill="#d4b5f1" stroke="none"/>
  <g transform="rotate(-7 60 53)">
    <path fill="#fe688e" d="M61 28C14 33 33-17 55 15L60 26C84-18 104 30 61 28Z"/>
    <path d="M45 17L53 24M78 16L68 24" stroke="#b63261" stroke-width="4"/>
    <rect x="52" y="18" width="16" height="13" rx="6" fill="#ff99ac"/>
    <rect x="29" y="33" width="62" height="46" rx="7" fill="#ffce37"/>
    <path d="M31 48H89V55H31Z" fill="#ffa22d" stroke="none"/>
    <rect x="24" y="27" width="72" height="20" rx="5" fill="#ffde56"/>
    <path fill="#ff6790" d="M52 27H68V79H52Z"/>
    <path d="M31 33H43M36 61V68" stroke="#fff4b0" stroke-width="4"/>
  </g>
  <path fill="#ffd750" stroke-width="2" d="M14 45Q16 55 23 55Q15 57 14 65Q12 57 6 55Q13 53 14 45ZM104 10Q105 19 113 20Q105 21 104 30Q103 22 95 20Q102 19 104 10Z"/>
  <path d="M16 15L21 22M103 61L109 56" stroke="#9454e6" stroke-width="5"/>
  <circle cx="100" cy="74" r="3" fill="#ff6896" stroke="none"/>
</svg>`

function hint(example) {
  if(!example)return '<p>Guess a secret word to win coins! You can use each code once.</p>'
  return `<p>Try your first code for <b>2 coins!</b></p><strong class="sample-word">${esc(example)}</strong>`
}

export function showCodes(dialog,showDialog,account,redeem) {
  showDialog(`<form id="redeem" method="post" autocomplete="off">
    <div class="code-hint">${gift}<div>${hint(account.exampleCode)}</div></div>
    <label for="reward-word">Your code</label>
    <div class="code-field">
      <input id="reward-word" type="password" placeholder="Enter a code" maxlength="64" autocapitalize="off"
        autocomplete="one-time-code" spellcheck="false" autocorrect="off" autofocus required>
      <button class="plain" type="button" aria-label="Show code">${icon('eye',22)}</button>
    </div>
    <p class="form-error" role="alert"></p>
    <button type="submit" class="btn purple wide">${icon('gift')} Redeem</button>
  </form>`,'Redeem Codes')

  const form=dialog.querySelector('#redeem')
  const input=form.querySelector('input')
  const toggle=form.querySelector('.plain')
  const submit=form.querySelector('[type=submit]')
  const dismiss=dialog.querySelector('.dismiss')
  const error=form.querySelector('.form-error')
  const preventClose=e=>{if(submit.disabled)e.preventDefault()}
  dialog.addEventListener('close',()=>form.reset(),{once:true})
  toggle.onclick=()=>{
    const hidden=input.type==='password'
    input.type=hidden?'text':'password'
    toggle.innerHTML=icon(hidden?'hidden':'eye',22)
    toggle.setAttribute('aria-label',hidden?'Hide code':'Show code')
    input.focus()
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(submit.disabled)return
    const code=input.value.trim()
    input.value=''
    if(input.type==='text')toggle.click()
    if(!code){error.textContent='Enter a word first.';input.focus();return}
    error.textContent=''
    dialog.addEventListener('cancel',preventClose)
    submit.disabled=dismiss.disabled=input.disabled=toggle.disabled=true
    const label=submit.innerHTML
    submit.textContent='Checking…'
    try {
      const {amount,coins}=await redeem(code)
      if(!form.isConnected||!dialog.open)return
      showDialog(`<div class="code-prize" role="status">
        <div class="prize-burst"><i class="coin" aria-hidden="true"></i></div>
        <strong>+${amount} coins!</strong>
        <p>You now have <b>${coins} coins</b>.</p>
      </div>
      <div class="actions">
        <button class="btn" data-do="redeem">Another code</button>
        <button class="btn purple" data-do="close" autofocus>Done</button>
      </div>`,'You got a prize!')
      dialog.querySelector('[autofocus]').focus()
    } catch(err) {
      error.textContent=err.message
    } finally {
      dialog.removeEventListener('cancel',preventClose)
      submit.disabled=dismiss.disabled=input.disabled=toggle.disabled=false
      submit.innerHTML=label
      if(form.isConnected&&dialog.open)input.focus()
    }
  }
  input.focus({preventScroll:true})
}
