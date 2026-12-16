import test from 'node:test'
import assert from 'node:assert/strict'
import { framing, googleImages, maxPhotoLength, maxSaveBytes, photoPrefix, setSizeError, validPhoto } from '../public/photo-rules.js'
import { clipboardPhoto, coverForSet, coverPicker, decodePhoto } from '../public/photos.js'

test('crop fills the card, stays in bounds under drag and can fit the whole photo',()=>{
  assert.deepEqual(framing(100,100),{left:0,top:-210,width:760,height:760,x:0,y:0})
  const zoomed=framing(760,340,2,-5000,5000)
  assert.equal(zoomed.left+zoomed.width,760)
  assert.equal(zoomed.top,0)
  const wide=framing(1200,340,1,5000,250)
  assert.equal(wide.left,0)
  assert.equal(wide.top,0)
  assert.deepEqual(framing(100,100,3,0,0,true),{left:210,top:0,width:340,height:340,x:0,y:0})
})

test('Google Images receives only the entered search and keeps special characters together',()=>{
  const text='moon & stars + 夏 #1'
  const link=new URL(googleImages('  '+text+' '))
  assert.equal(link.origin,'https://www.google.com')
  assert.deepEqual(Object.fromEntries(link.searchParams),{safe:'active',tbm:'isch',q:text})
  const empty=new URL(googleImages(' '))
  assert.equal(empty.origin,'https://images.google.com')
  assert.equal(empty.searchParams.has('q'),false)
  const markup=coverPicker({title:'My private title',cover:3})
  assert.doesNotMatch(markup,/My private title/)
  assert.match(markup,/rel="noopener noreferrer" target="_blank"/)
  assert.match(markup,/name="cover" value="3" checked/)
  assert.equal(markup.match(/type="radio"/g).length,6)
})

test('paste selects an image file and ignores HTML, text links and SVG',async()=>{
  const png=new Blob(['png'],{type:'image/png'})
  const text={types:['text/html','text/plain','image/svg+xml'],getType:()=>assert.fail('should not read text')}
  assert.equal(await clipboardPhoto([text]),undefined)
  const image={types:['text/plain','image/png'],getType:type=>{assert.equal(type,'image/png');return png}}
  assert.equal(await clipboardPhoto([text,image]),png)
})

test('uploads reject oversized or unsupported files before decoding',async()=>{
  for(const type of ['text/plain','image/svg+xml',''])await assert.rejects(decodePhoto({type,size:10}),/JPG/)
  await assert.rejects(decodePhoto({type:'image/png',size:20*1024*1024+1}),/20 MB/)
})

test('invalid covers never become an image URL in the editor or on the card',()=>{
  const url='https://example.com/picture.jpeg'
  for(const value of [url,null,{},photoPrefix+'not-an-image',photoPrefix+'/9j/AAAA',photoPrefix+'A'.repeat(maxPhotoLength)]) {
    assert.equal(validPhoto(value),false)
    assert.equal(coverForSet({photo:value,cover:1}),coverForSet({cover:1}))
  }
  assert.doesNotMatch(coverPicker({photo:url,cover:0}),/example\.com|My photo/)
})

test('set size guard measures UTF-8 and leaves space for future progress',()=>{
  assert.equal(setSizeError([{title:'A very small set'}]),undefined)
  assert.match(setSizeError(Array(1001).fill({})),/1,000/)
  assert.match(setSizeError([{title:'猫'.repeat(Math.ceil(maxSaveBytes/3))}]),/too large/)
  assert.match(setSizeError([{photo:'a'.repeat(maxSaveBytes-10000)}]),/built-in cover/)
})
