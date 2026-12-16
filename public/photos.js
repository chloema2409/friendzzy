import { esc, icon, picture } from './ui.js'
import { covers } from './rules.js'
import { framing, googleImages, maxPhotoLength, sizes, validPhoto } from './photo-rules.js'

const photoTag=photo=>`<img class="cover" src="${esc(photo)}" alt="">`
export function coverForSet(set) {
  return validPhoto(set.photo)?photoTag(set.photo):picture(set.cover)
}

function thumbnail(photo) {
  if(!photo)return `<button type="button" class="photo-drop" data-upload>
    ${icon('photo',32)}<span>Drop a photo here</span></button>`
  return `<label class="photo-preview">
    <input type="radio" name="cover" value="photo" aria-label="My photo" class="visually-hidden" checked>
    ${photoTag(photo)}<span>${icon('check',15)} Selected</span>
  </label>
  <button type="button" class="remove-photo" data-remove-photo>${icon('trash',15)} Remove photo</button>`
}

export function coverPicker(set) {
  const photo=validPhoto(set.photo)?set.photo:null
  return `<fieldset id="cover-picker"><legend>Cover</legend>
    <div class="photo-tools">
      <div class="photo-slot">${thumbnail(photo)}</div>
      <div class="photo-actions">
        <input type="file" id="photo-file" accept="image/*" aria-label="Choose a photo file" hidden>
        <div class="photo-buttons">
          <button type="button" class="btn purple" data-upload>${icon('upload',17)} Upload Photo</button>
          <button type="button" class="btn lilac" data-paste>${icon('paste',17)} Paste Image</button>
        </div>
        <div class="photo-search">
          ${icon('search',18)}
          <input type="search" placeholder="Search Google Images" aria-label="Search Google Images" autocomplete="off" maxlength="150">
          <a href="${googleImages('')}" rel="noopener noreferrer" target="_blank" aria-label="Open Google Images in a new tab">Search ${icon('external',16)}</a>
        </div>
        <p class="photo-tip">Choose <strong>Copy Image</strong> on Google, then paste here with ⌘V or Ctrl+V.</p>
        <textarea class="paste-target" aria-label="Paste an image here" placeholder="Touch and hold here to paste an image" rows="1" hidden></textarea>
      </div>
    </div>
    <p class="photo-status" role="status"></p>
    <div class="covers">${covers.map((name,i)=>`<label title="${name}"><input class="visually-hidden" type="radio" aria-label="${name}" name="cover" value="${i}" ${!photo&&set.cover===i?'checked':''}>${picture(i)}</label>`).join('')}</div>
  </fieldset>`
}

const copyHelp='Copy the picture itself with “Copy Image”, then paste it here.'
const failed='This photo couldn’t open. Try a JPG, PNG or WebP image.'
const raster=type=>type?.startsWith('image/')&&type!=='image/svg+xml'

export async function clipboardPhoto(items) {
  for(const item of items) {
    const type=item.types.find(raster)
    if(type)return item.getType(type)
  }
}

export async function decodePhoto(file) {
  if(!raster(file?.type))throw new Error(failed)
  if(file.size>20*1024*1024)throw new Error('Choose a photo smaller than 20 MB.')
  try {
    if(typeof createImageBitmap==='function')return await createImageBitmap(file)
    const image=new Image()
    image.src=await new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result)
      reader.onerror=reject
      reader.readAsDataURL(file)
    })
    await image.decode()
    return image
  } catch {throw new Error(failed)}
}

function compress(source) {
  // Only pixels drawn on the canvas survive, without the original file's metadata.
  const small=document.createElement('canvas')
  for(const [w,h] of sizes) {
    small.width=w
    small.height=h
    const ctx=small.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(source,0,0,w,h)
    for(const quality of [.86,.72,.55]){
      const photo=small.toDataURL('image/jpeg',quality)
      if(photo.length<=maxPhotoLength&&validPhoto(photo))return photo
    }
  }
  throw new Error('Couldn’t shrink that photo. Please choose a different picture.')
}

function cropPhoto(image,showDialog,onUse) {
  const [width,height]=sizes[0]
  showDialog(`<div id="crop-photo">
    <canvas width="${width}" height="${height}" tabindex="0" aria-label="Cover preview. Drag or use the arrow keys to position your photo."></canvas>
    <p>Drag to move the photo or use the arrow keys.</p>
    <div class="crop-controls">
      <label>Zoom <input type="range" min="1" max="3" value="1" step="0.05" aria-label="Zoom"></label>
      <button type="button" data-fit aria-pressed="false">Fit whole photo</button>
    </div>
    <p class="form-error" role="alert"></p>
    <div class="actions">
      <button type="button" class="btn" data-do="close">Cancel</button>
      <button type="button" class="btn purple" data-use>${icon('check',17)} Use Photo</button>
    </div>
  </div>`,'Adjust cover')
  const dialog=document.querySelector('#dialog')
  const crop=dialog.querySelector('#crop-photo')
  const canvas=crop.querySelector('canvas')
  const ctx=canvas.getContext('2d')
  const zoom=crop.querySelector('input')
  const fit=crop.querySelector('[data-fit]')
  let frame,drag,whole=false
  function draw(x=0,y=0) {
    frame=framing(image.width,image.height,Number(zoom.value),x,y,whole)
    ctx.fillStyle='#f3edff'
    ctx.fillRect(0,0,width,height)
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,frame.left,frame.top,frame.width,frame.height)
  }
  canvas.onpointerdown=e=>{
    if(whole||!e.isPrimary)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY}
  }
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return
    const scale=width/canvas.getBoundingClientRect().width
    draw(frame.x+(e.clientX-drag.x)*scale,frame.y+(e.clientY-drag.y)*scale)
    drag={x:e.clientX,y:e.clientY}
  }
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onkeydown=e=>{
    const move={ArrowUp:[0,-15],ArrowDown:[0,15],ArrowLeft:[-15,0],ArrowRight:[15,0]}[e.key]
    if(!move||whole)return
    e.preventDefault()
    draw(frame.x+move[0],frame.y+move[1])
  }
  zoom.oninput=()=>draw(frame.x,frame.y)
  fit.onclick=()=>{
    whole=!whole
    zoom.disabled=whole
    fit.setAttribute('aria-pressed',String(whole))
    canvas.classList.toggle('whole',whole)
    draw()
  }
  crop.querySelector('[data-use]').onclick=()=>{
    try {
      const photo=compress(canvas)
      onUse(photo)
      dialog.close()
    } catch(err){crop.querySelector('.form-error').textContent=err.message}
  }
  dialog.addEventListener('close',()=>{
    image.close?.()
    crop.remove()
  },{once:true})
  draw()
}

// Listeners on the picker disappear when the editor closes. The document paste
// listener also needs to stop, so normal paste works elsewhere in the game.
export function setupCovers(set,showDialog) {
  const picker=document.getElementById('cover-picker')
  const slot=picker.querySelector('.photo-slot')
  const file=picker.querySelector('#photo-file')
  const tip=picker.querySelector('.photo-status')
  const pasteTarget=picker.querySelector('.paste-target')
  const search=picker.querySelector('input[type=search]')
  const google=picker.querySelector('a')
  const active=()=>picker.isConnected&&!document.querySelector('dialog[open]')
  let pending=0

  function choose(photo) {
    if(photo)set.photo=photo
    else delete set.photo
    set.dirty=true
    slot.innerHTML=thumbnail(photo)
    if(photo)slot.querySelector('input').checked=true
    else picker.querySelector('input[value="'+set.cover+'"]').checked=true
    tip.textContent=''
    pasteTarget.hidden=true
  }

  async function openFile(source) {
    const current=++pending
    picker.setAttribute('aria-busy','true')
    tip.textContent='Preparing photo…'
    try {
      const image=await decodePhoto(source)
      if(current!==pending||!active()){image.close?.();return}
      tip.textContent=''
      cropPhoto(image,showDialog,choose)
    } catch(err) {
      if(current===pending)tip.textContent=err.message
    } finally {
      if(current===pending)picker.removeAttribute('aria-busy')
    }
  }

  file.onchange=()=>{
    const photo=file.files[0]
    file.value=''
    if(photo)openFile(photo)
  }
  picker.onclick=e=>{
    const button=e.target.closest('button')
    if(button?.hasAttribute('data-upload'))file.click()
    if(button?.hasAttribute('data-remove-photo'))choose(null)
  }
  picker.onchange=e=>{
    if(e.target.name!=='cover')return
    if(e.target.value!=='photo')set.cover=Number(e.target.value)
    set.dirty=true
    tip.textContent=''
  }
  search.oninput=()=>{google.href=googleImages(search.value)}
  search.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();google.click()}
  }
  picker.ondragover=e=>{e.preventDefault();slot.classList.add('over')}
  picker.ondragleave=e=>{if(!picker.contains(e.relatedTarget))slot.classList.remove('over')}
  picker.ondrop=e=>{
    e.preventDefault()
    slot.classList.remove('over')
    const item=e.dataTransfer.files[0]
    if(item)openFile(item)
    else tip.textContent=copyHelp
  }

  picker.querySelector('[data-paste]').onclick=async()=>{
    try {
      const photo=await clipboardPhoto(await navigator.clipboard.read())
      if(!active())return
      if(photo)openFile(photo)
      else tip.textContent=copyHelp
    } catch {
      if(!active())return
      pasteTarget.hidden=false
      pasteTarget.focus()
      tip.textContent='Paste with ⌘V or Ctrl+V, or touch and hold the box to paste.'
    }
  }

  function paste(e) {
    if(!active())return
    const photo=Array.from(e.clipboardData?.files||[]).find(f=>raster(f.type))
    if(photo) {
      e.preventDefault()
      openFile(photo)
    } else if(e.target===pasteTarget||!e.target.closest?.('input,textarea,[contenteditable]')) {
      e.preventDefault()
      tip.textContent=copyHelp
    }
  }
  document.addEventListener('paste',paste)
  return ()=>document.removeEventListener('paste',paste)
}
