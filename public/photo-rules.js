export const maxSaveBytes=2_000_000
export const maxPhotoLength=48_000
export const photoPrefix='data:image/jpeg;base64,'
export const sizes=[[760,340],[608,272],[456,204],[304,136]]

// Only the small JPEG produced by the cropper belongs in a save. Never load
// a remote URL or embed pasted HTML as a cover.
export function validPhoto(photo) {
  if(typeof photo!=='string'||photo.length>maxPhotoLength||!photo.startsWith(photoPrefix))return false
  const text=photo.slice(photoPrefix.length)
  if(text.length%4||!/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(text))return false
  const jpeg=atob(text)
  const word=i=>jpeg.charCodeAt(i)*256+jpeg.charCodeAt(i+1)
  if(word(jpeg.length-2)!==0xffd9)return false
  // Check image bounds before an account can sync a cover to another device.
  for(let i=2;i+8<jpeg.length;){
    const marker=word(i),length=word(i+2)
    if(marker<0xff00||length<2||i+length+2>jpeg.length)return false
    if(marker===0xffc0||marker===0xffc2)
      return length>=8&&sizes.some(([w,h])=>word(i+7)===w&&word(i+5)===h)
    if(marker===0xffda)return false
    i+=length+2
  }
  return false
}

// Reserve space for the account, wallet, and future game rewards.
export function setSizeError(sets) {
  if(sets.length>1000)return 'You can save up to 1,000 sets.'
  if(new TextEncoder().encode(JSON.stringify(sets)).length>maxSaveBytes-32000)
    return 'Your sets are too large to save together. Try a built-in cover or remove an unused photo.'
}

export function googleImages(query) {
  const term=query.trim()
  const url=new URL(term?'https://www.google.com/search':'https://images.google.com/')
  url.searchParams.set('safe','active')
  if(term) {
    url.searchParams.set('tbm','isch')
    url.searchParams.set('q',term)
  }
  return url.href
}

export function framing(width,height,zoom=1,x=0,y=0,fit=false) {
  const [w,h]=sizes[0]
  const scale=fit?Math.min(w/width,h/height):Math.max(w/width,h/height)*zoom
  const dw=width*scale,dh=height*scale
  const clamp=(offset,max)=>Math.max(-max,Math.min(offset,max))
  const dx=clamp(x,Math.max(0,(dw-w)/2)),dy=clamp(y,Math.max(0,(dh-h)/2))
  return {left:(w-dw)/2+dx,top:(h-dh)/2+dy,width:dw,height:dh,x:dx,y:dy}
}
