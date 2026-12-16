import { cover } from './art.js'
import { avatars } from './rules.js'

const paths = {
  upload:'M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  photo:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 17l6-6 5 5 3-3 4 4M15 8a1.4 1.4 0 1 0 .01 0Z',
  paste:'M9 5H6q-2 0-2 2v12q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-3M9 3h6v5H9zM8 13h8m-8 4h5',
  external:'M14 4h6v6M20 4 10 14M10 5H6q-2 0-2 2v11q0 2 2 2h11q2 0 2-2v-4',
  addPlayer:'M14 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM19 8v6m-3-3h6',
  login:'M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M3 12h12M10 7l5 5-5 5',
  eye:'M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  hidden:'M3 3l18 18M3 9l-1 3q6 9 14 6M9 6q7-3 13 6l-2 3',
  gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C0 8 5-3 10 4L12 8ZM12 8C24 8 19-3 14 4L12 8Z',
  shop:'M3 9h18L19 3H5zM4 10v11h16V10M9 21v-7h6v7M3 9q1 5 6 1 3 4 6 0 5 4 6-1',
  plus:'M5 12h14M12 5v14',
  close:'M6 6l12 12M6 18L18 6',
  left:'M20 12H4m7 7-7-7 7-7',
  right:'M4 12h16m-7-7 7 7-7 7',
  down:'M6 9l6 6 6-6',
  up:'M6 15l6-6 6 6',
  check:'m4 12 5 5L20 6',
  game:'M9 5h6q5-1 6 5l1 6q0 6-4 3l-3-3H9l-3 3q-4 3-4-3l1-6q1-6 6-5ZM6 11h4m-2-2v4m7-1h.1M18 10h.1',
  sound:'M10 4 5 9H2v6h3l5 5zM14 8q4 4 0 8m3-11q7 7 0 14',
  muted:'M10 4 5 9H2v6h3l5 5zM15 9l6 6m-6 0 6-6',
  lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2zM8 10V7a4 4 0 0 1 8 0v3m-4 5v1',
  search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0Zm-2.2 5.3L21 21',
  sort:'M3 6h14M3 11h10M3 16h6m9-6v11m-4-4 4 4 4-4',
  host:'M8 7a7 7 0 0 0 0 10m-3 3a11 11 0 0 1 0-16m11 3a7 7 0 0 1 0 10m3 3a11 11 0 0 0 0-16M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  play:'M6 4.3Q6 2 8 3.2l12 7.5q2 1.3 0 2.6L8 20.8Q6 22 6 19.7Z',
  more:'M5 12h.01M12 12h.01M19 12h.01',
  stack:'M5 7h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V9q0-2 2-2zM6 3h12M10 12a2 2 0 1 1 3 1.7L12 15m0 2.5h.01',
  edit:'m15 5 4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z',
  copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2zM3 15V5q0-2 2-2h10',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  people:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1m0-16q6 4 0 8m2 3q3 1 3 5',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
  again:'M3 5v6h6M3 11a9 9 0 1 1 2 7',
  trophy:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 8 6 7m10-7h4q0 8-6 7m-4 3v5m-5 1h10',
  exit:'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5'
}
export const icon = (name, size=20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='more'?4.5:name==='plus'?3:2.3}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
export const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
import { pal } from './pals.js'
export { pal }
export const picture = id => cover(id)
export const logo = '<button class="logo" data-do="home" aria-label="QuizPals home"><img alt="" src="/star.svg"><span>Quiz<em>Pals</em></span></button>'
export const soundButton = sound => `<button class="control round" data-do="sound" aria-label="Turn sound ${sound?'off':'on'}" title="Turn sound ${sound?'off':'on'}">${icon(sound?'sound':'muted',23)}</button>`
export const avatarList = (id, owned) => `<fieldset class="avatar-list"><legend>Choose your Pal · ${owned.length}/${avatars.length}</legend><div>${owned.map(i=>`
  <label title="${avatars[i]}"><input class="visually-hidden" type="radio" aria-label="${avatars[i]}" name="avatar" value="${i}" ${id===i?'checked':''}>${pal(i)}</label>`).join('')}</div></fieldset>`
