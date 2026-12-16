import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { accountService } from '../lib/accounts.js'
import { rewardBook, codeDigest } from '../lib/rewards.js'
import { localStore } from '../lib/local-store.js'
import { starterSets } from '../public/sets.js'
import { freshWallet } from '../public/collection.js'
import { cover } from '../public/art.js'
import { covers } from '../public/rules.js'
import { coverForSet, coverPicker } from '../public/photos.js'

const credentials={username:'TestPal',password:'test-only value'}
function setup(t,env={}) {
  const path=mkdtempSync(join(tmpdir(),'quiz-test-'))
  t.after(()=>rmSync(path,{recursive:true,force:true}))
  const accounts=accountService(localStore(path),true,rewardBook(env))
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
  assert.deepEqual(Object.keys(created.body).sort(),['exampleCode','progress','revision','username'])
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

test('each word pays once per player, even after an ordinary save or a second login',async t=>{
  const hidden='test-only-word'
  const request=setup(t,{QUIZPALS_STARTER_WORD:'TestExample',QUIZPALS_BONUS_HASHES:codeDigest(hidden)})
  const first=await request('create',credentials)
  const cookie=token(first)
  const load=async()=> (await request('load',{},cookie)).body
  const redeem=(code,revision)=>request('redeem',{username:credentials.username,revision,code},cookie)
  const {revision}=first.body
  assert.equal(first.body.exampleCode,'TestExample')
  assert.equal((await request('redeem',{code:hidden,revision})).status,401)
  assert.equal((await redeem('wrong',revision)).status,400)
  assert.deepEqual(await load(),first.body)
  const small=await redeem('  testexample  ',revision)
  assert.equal(small.body.amount,2)
  assert.equal(small.body.coins,27)
  const snapshot=await load()
  assert.equal(snapshot.exampleCode,null)
  assert.equal((await redeem('testEXAMPLE',snapshot.revision)).status,400)
  assert.equal((await redeem(hidden,revision)).status,409)
  const big=await redeem('TEST ONLY WORD',snapshot.revision)
  assert.equal(big.body.amount,60)
  assert.equal(big.body.coins,87)
  const saved=await load()
  assert.equal(saved.progress.wallet.coins,87)
  assert.ok(!JSON.stringify([saved,big]).includes(hidden))
  assert.ok(!JSON.stringify([saved,big]).includes(codeDigest(hidden)))
  saved.progress.sound=false
  saved.progress.claimed=[]
  assert.equal((await request('save',{...saved,claimed:[]},cookie)).status,200)
  const second=await request('login',credentials)
  assert.equal(second.body.exampleCode,null)
  assert.equal(second.body.progress.wallet.coins,87)
  assert.equal((await request('redeem',{...second.body,code:hidden},token(second))).status,400)
  const other=await request('create',{...credentials,username:'ThirdPal'})
  assert.equal(other.body.exampleCode,'TestExample')
  assert.equal((await request('redeem',{...other.body,code:hidden},token(other))).body.coins,85)
})

test('private player codes can be bound to the login and cannot be claimed twice in a race',async t=>{
  const word='test-secret'
  const request=setup(t,{QUIZPALS_PRIVATE_PRIZE:codeDigest(word,credentials.username.toLowerCase())})
  const one=await request('create',credentials)
  const other=await request('create',{...credentials,username:'OtherPal'})
  const redeem=player=>request('redeem',{...player.body,code:word},token(player))
  assert.equal((await redeem(other)).status,400)
  const attempts=await Promise.all([redeem(one),redeem(one)])
  assert.deepEqual(attempts.map(r=>r.status).sort(),[200,409])
  const after=(await request('load',{},token(one))).body
  assert.equal(after.progress.wallet.coins,85)
  assert.equal((await request('redeem',{...after,code:word},token(one))).status,400)
  assert.equal((await request('load',{},token(other))).body.progress.wallet.coins,25)
})

test('invalid codes do not match missing settings, and word guesses have a separate limit',async t=>{
  const book=rewardBook({})
  for(const input of [null,{},undefined,'   ','-','a'.repeat(65),'abc'])assert.equal(book.lookup(input,'player'),null)
  const request=setup(t)
  const one=await request('create',credentials)
  const submit=code=>request('redeem',{...one.body,code},token(one))
  for(let i=0;i<30;i++)assert.equal((await submit('wrong')).status,400)
  assert.equal((await submit('another')).status,429)
  assert.equal((await request('login',credentials)).status,200)
})

test('only one account can win the private prize, even when two players try together',async t=>{
  const code='private-test-fixture'
  const request=setup(t,{QUIZPALS_PRIVATE_PRIZE:codeDigest(code)})
  const players=[await request('create',credentials),await request('create',{...credentials,username:'OtherPal'})]
  const submit=p=>request('redeem',{...p.body,code},token(p))
  const result=await Promise.all(players.map(submit))
  assert.deepEqual(result.map(r=>r.status).sort(),[200,400])
  const winner=players[result.findIndex(r=>r.status===200)]
  const loser=players[result.findIndex(r=>r.status===400)]
  assert.equal((await request('load',{},token(winner))).body.progress.wallet.coins,85)
  assert.equal((await request('load',{},token(loser))).body.progress.wallet.coins,25)
  assert.equal((await submit(loser)).status,400)
})
