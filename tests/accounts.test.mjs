import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { accountService } from '../lib/accounts.js'
import { localStore } from '../lib/local-store.js'
import { starterSets } from '../public/sets.js'
import { freshWallet } from '../public/collection.js'
import { cover } from '../public/art.js'
import { covers } from '../public/rules.js'
import { coverForSet, coverPicker } from '../public/photos.js'

const credentials={username:'TestPal',password:'test-only value'}
function setup(t) {
  const path=mkdtempSync(join(tmpdir(),'quiz-test-'))
  t.after(()=>rmSync(path,{recursive:true,force:true}))
  const accounts=accountService(localStore(path))
  return (action,fields={},cookie,origin='https://friendzzy.com')=>accounts.request({
    method:'POST',headers:{host:'friendzzy.com',origin,'x-quizpals':'1','content-type':'application/json',cookie},
    ip:'127.0.0.1',body:{action,...fields}
  })
}
const token=r=>r.cookie.split(';')[0]
test('signed-out players cannot save and credentials never appear in game data',async t=>{
  const request=setup(t)
  assert.deepEqual((await request('load')).body,{username:null})
  assert.equal((await request('save')).status,401)
  assert.equal((await request('create',credentials,null,'https://example.com')).status,403)
  assert.equal((await request('create',{...credentials,username:'bad name'})).status,400)
  assert.equal((await request('create',{...credentials,password:'bad'})).status,400)
  const created=await request('create',credentials)
  assert.equal(created.status,200)
  assert.match(created.cookie,/^__Host-quizpals=.*HttpOnly; SameSite=Lax; Max-Age=604800; Secure$/)
  assert.deepEqual(Object.keys(created.body).sort(),['progress','revision','username'])
  const lower={...credentials,username:'testpal'}
  assert.equal((await request('create',lower)).status,409)
  assert.equal((await request('login',{...lower,password:'wrong value'})).status,401)
  assert.equal((await request('login',lower)).body.username,credentials.username)
})

test('a player can return on a second device and stale or mixed saves cannot overwrite progress',async t=>{
  const request=setup(t)
  const one=await request('create',credentials)
  const two=await request('login',credentials)
  const other=await request('create',{...credentials,username:'AnotherPal'})
  const data=one.body
  data.progress.sets[0].title='Private quiz'
  data.progress.wallet.coins=58
  data.progress.user.avatar=2
  const result=await request('save',data,token(one))
  assert.equal(result.status,200)
  assert.notEqual(result.body.revision,data.revision)
  assert.equal((await request('save',two.body,token(two))).status,409)
  assert.equal((await request('save',data,token(other))).status,401)
  assert.equal((await request('load',{},token(other))).body.progress.wallet.coins,25)
  assert.deepEqual((await request('load',{},token(two))).body.progress,data.progress)
  assert.equal((await request('logout',{username:credentials.username},token(one))).status,200)
  assert.equal((await request('load',{},token(one))).body.username,null)
  assert.deepEqual((await request('login',credentials)).body.progress,data.progress)
  assert.equal((await request('delete',{...credentials,password:'incorrect'},token(two))).status,401)
  assert.equal((await request('delete',credentials,token(two))).status,200)
  assert.equal((await request('load',{},token(two))).body.username,null)
  assert.equal((await request('login',credentials)).status,401)
  assert.equal((await request('load',{},token(other))).body.username,'AnotherPal')
})

test('existing browser games can be imported and malformed imports are rejected',async t=>{
  const request=setup(t)
  const progress={sets:starterSets(),user:{name:'Star',avatar:3},order:1,sound:false,wallet:freshWallet()}
  progress.sets[0].title='My original quiz'
  progress.wallet.owned.push(18)
  const player=await request('create',{...credentials,progress})
  assert.equal(player.status,200)
  assert.deepEqual(player.body.progress,progress)
  progress.sets[0].id='invalid"id'
  assert.equal((await request('save',{...player.body,progress},token(player))).status,400)
  assert.equal((await request('create',{...credentials,username:'another',progress})).status,400)
})

test('all six quiz covers have distinct scalable illustrations',()=>{
  const pictures=covers.map((_,id)=>cover(id))
  assert.equal(new Set(pictures).size,6)
  for(const picture of pictures) {
    assert.match(decodeURIComponent(picture),/image\/svg\+xml,<svg .*viewBox=/)
  }
})

test('private cover photos round-trip, bad replacements leave the last save intact, and presets remove them',async t=>{
  const request=setup(t)
  const player=await request('create',credentials)
  const cookie=token(player)
  const data=player.body
  const first=data.progress.sets[0]
  // Uniform grey 304 x 136 JPEG at the smallest supported cover size.
  const photo='data:image/jpeg;base64,/9j/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAALCACIATABAREA/8QAJgABAAAAAAAAAAAAAAAAAAAAABABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//2Q=='
  first.photo=photo
  const saved=await request('save',data,cookie)
  assert.equal(saved.status,200)
  const loaded=(await request('load',{},cookie)).body
  const set=loaded.progress.sets[0]
  assert.deepEqual(set,first)
  assert.ok(coverForSet(set).includes(photo))
  assert.match(coverPicker(set),/value="photo"[^>]+checked/)
  const wrongSize=Buffer.from(photo.split(',')[1],'base64')
  wrongSize.writeUInt16BE(6000,78)
  for(const invalid of ['https://example.com/image.jpg','data:image/jpeg;base64,'+wrongSize.toString('base64'),photo.slice(0,-4)]){
    set.photo=invalid
    assert.equal((await request('save',loaded,cookie)).status,400)
  }
  assert.equal((await request('load',{},cookie)).body.progress.sets[0].photo,photo)
  delete set.photo
  set.cover=4
  assert.equal((await request('save',loaded,cookie)).status,200)
  assert.deepEqual((await request('load',{},cookie)).body.progress.sets[0],set)
})
