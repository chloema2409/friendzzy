import { answeredWrong, maxWrongWait } from './rules.js'
import { icon } from './ui.js'

export function waitOptions(time,selected) {
  return Array.from({length:maxWrongWait(time)+1},(_,n)=>{
    const label=n===0?'No wait':n===1?'1 second':n+' seconds'
    return `<option value="${n}"${selected===n?' selected':''}>${label}</option>`
  }).join('')
}

export function answerBanner({phase,me,waitMs},sharedMisses) {
  const reveal=phase==='reveal'
  const missed=reveal&&(sharedMisses==null?answeredWrong(me):sharedMisses>0)
  if(!missed&&!waitMs)return ''
  const title=!reveal?'Answers unlock in':sharedMisses==null?'Not quite!':
    sharedMisses===1?'1 wrong answer':sharedMisses+' wrong answers'
  return `<div class="answer-miss" role="status">
    <strong>${icon(reveal?'close':'clock',23)} ${title}</strong>
    ${waitMs?`<span class="wait-clock" role="timer">${reveal?'Wait ':''}<b>${Math.ceil(waitMs/1000)}</b>s</span>`:''}
  </div>`
}

// Only controls disabled for a wait can be unlocked. Revealed answers stay locked.
export function updateWait(root,seconds){
  const clock=root.querySelector('.wait-clock')
  if(!clock)return
  if(seconds>0){
    const label=clock.querySelector('b')
    if(label.textContent!==String(seconds))label.textContent=String(seconds)
    return
  }
  const choices=root.querySelectorAll('[data-wait]')
  if(!choices.length) {
    clock.remove()
    return
  }
  const banner=clock.parentElement
  banner.className='answer-ready'
  banner.innerHTML=`<strong>${icon('check',23)} You can answer now!</strong>`
  root.querySelector('.next-row strong').textContent='Choose an answer'
  for(const button of choices) {
    button.disabled=false
    button.removeAttribute('data-wait')
  }
}
