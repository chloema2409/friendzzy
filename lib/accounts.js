// Shared by the HTTPS function and the standalone Mac server. The account
// record is private. Only the player-facing snapshot ever leaves this module.
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { avatars, freshWallet, starterIds } from '../public/collection.js'
import { rewardBook } from './rewards.js'
import { starterSets } from '../public/sets.js'
import { maxSaveBytes, validPhoto } from '../public/photo-rules.js'
import { validate, covers } from '../public/rules.js'

const derive = promisify(scrypt)
const nonce = () => randomBytes(32).toString('hex')
const digest = value => createHash('sha256').update(value).digest('hex')
const sessionLifetime = 7 * 86400
export const maxBytes = maxSaveBytes
const usernamePattern = /^[A-Za-z0-9_]{3,16}$/
const hashPassword = (word, salt) => derive(word, salt, 32, {N: 32768, r: 8, p: 3, maxmem: 64*1024*1024})
const deny = (status, message) => { throw Object.assign(new Error(message), {accountStatus:status}) }
const notSignedIn = () => deny(401,'Please log in again.')
const wrongPassword = () => deny(401,'Check your username and password and try again.')
const limited = () => deny(429,'Too many tries. Wait a few minutes and try again.')
const conflict = () => deny(409,'Your account changed in another window. Reload to get your latest progress.')

// Validate all values that can affect game markup or paths, including old saves.
export function checkProgress(data) {
  const {sets, user, sound, order, wallet}=data || {}
  const validId = n => Number.isInteger(n) && n>=0 && n<avatars.length
  if (!Array.isArray(sets) || sets.length>1000 ||
      sets.some(s=>!s || typeof s.id!=='string' || !/^[\w-]{1,80}$/.test(s.id) ||
        !Number.isInteger(s.cover) || !covers[s.cover] || (s.photo!==undefined&&!validPhoto(s.photo)) ||
        !Number.isFinite(s.updated) || validate(s)) ||
      new Set(sets.map(s=>s.id)).size!==sets.length ||
      typeof user?.name!=='string' || !user.name.trim() || user.name.length>16 ||
      typeof sound!=='boolean' || ![0,1,2].includes(order) ||
      !Number.isSafeInteger(wallet?.coins) || wallet.coins<0 ||
      !Array.isArray(wallet.owned) || wallet.owned.length>avatars.length ||
      !wallet.owned.every(validId) || new Set(wallet.owned).size!==wallet.owned.length ||
      !starterIds.every(n=>wallet.owned.includes(n)) || !wallet.owned.includes(user.avatar) ||
      !Array.isArray(wallet.completed) || wallet.completed.length>256 ||
      wallet.completed.some(id=>typeof id!=='string'||id.length>100)) {
    deny(400,'This save is incomplete. Please check your sets and try again.')
  }
  return {sets, user:{name:user.name,avatar:user.avatar}, sound, order,
    wallet:{coins:wallet.coins,owned:wallet.owned,completed:wallet.completed}}
}

export function accountService(store, secure = true, rewards = rewardBook()) {
  const cookieName=secure?'__Host-quizpals':'local-quizpals'
  const cookie=(value, age=sessionLifetime) =>
    cookieName+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+age+(secure?'; Secure':'')
  const readToken=header=>header?.split(/;\s*/).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1)
  const output=({username,progress,revision,claimed})=>({
    username,progress,revision,exampleCode:claimed?.length?null:rewards.example
  })
  async function throttle(key,interval=600000) {
    const path='limits/'+digest(key)
    for(let i=0;i<3;i++){
      const entry=await store.read(path)
      const count=entry?.value.until>Date.now()?entry.value:{tries:0,until:Date.now()+interval}
      if(++count.tries>30) limited()
      if(await store.write(path,count,entry?.tag)) return
    }
    limited()
  }
  // Only the first account can use the private prize. A retry on that same
  // account is safe if its save conflicts or the connection drops.
  async function reservePrize(id,player) {
    const path='prizes/'+id
    const owner=digest(id+player.salt)
    const existing=await store.read(path)
    if(!existing&&await store.write(path,{owner}))return
    const reservation=existing||await store.read(path)
    if(reservation?.value.owner!==owner)deny(400,'That code didn’t match. Try another word!')
  }
  async function authenticate(header) {
    const token=readToken(header)
    if(!/^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(token)) return
    const [id,key]=token.split('.')
    const path='players/'+id
    const entry=await store.read(path)
    const hash=digest(key)
    if(!entry?.value.sessions.some(s=>s.hash===hash && s.until>Date.now())) return
    return {...entry,path,hash}
  }
  async function handle(body,header,ip) {
    const {action,username,password}=body||{}
    if(action==='create'||action==='login') {
      if(typeof username!=='string'||!usernamePattern.test(username))
        deny(400,'Use 3–16 letters, numbers or underscores for your username.')
      if(typeof password!=='string'||password.length<8||password.length>128||!password.trim())
        deny(400,'Use a password with 8–128 characters.')
      await throttle(ip)
      const id=digest(username.toLowerCase())
      const path='players/'+id
      const entry=await store.read(path)
      const salt=entry?.value.salt || nonce()
      const hash=await hashPassword(password,salt)
      let player=entry?.value
      if(action==='create') {
        if(player) deny(409,'That username is taken. Try another or log in.')
        const progress=body.progress ? checkProgress(body.progress) :
          {sets:starterSets(),user:{name:username,avatar:0},sound:true,order:0,wallet:freshWallet()}
        player={username,salt,verifier:hash.toString('hex'),progress,revision:nonce(),sessions:[]}
      } else if(!player||!timingSafeEqual(hash,Buffer.from(player.verifier,'hex'))) wrongPassword()
      const key=nonce()
      player.sessions=player.sessions.filter(s=>s.until>Date.now()).slice(-7)
      player.sessions.push({hash:digest(key),until:Date.now()+sessionLifetime*1000})
      if(!await store.write(path,player,entry?.tag)) conflict()
      return {body:output(player),cookie:cookie(id+'.'+key)}
    }

    const account=await authenticate(header)
    if(action==='load') return {body:account?output(account.value):{username:null}}
    if(action==='logout'&&!account) return {body:{},cookie:cookie('',0)}
    if(!account || account.value.username!==username) notSignedIn()
    const {path,tag,value:player,hash}=account
    if(action==='logout') {
      player.sessions=player.sessions.filter(s=>s.hash!==hash)
      if(!await store.write(path,player,tag)) conflict()
      return {body:{},cookie:cookie('',0)}
    }
    if(action==='delete') {
      if(typeof password!=='string'||password.length>128) wrongPassword()
      await throttle(ip)
      const given=await hashPassword(password,player.salt)
      if(!timingSafeEqual(given,Buffer.from(player.verifier,'hex'))) wrongPassword()
      if(!await store.remove(path,tag)) conflict()
      return {body:{},cookie:cookie('',0)}
    }
    if(action==='redeem') {
      if(body.revision!==player.revision) conflict()
      await throttle('redeem/'+path,60000)
      const prize=rewards.lookup(body.code,player.username)
      if(!prize) deny(400,'That code didn’t match. Try another word!')
      // The claim history is private and survives normal saves and game replays.
      // Commit the claim and the coins together under the same account version.
      const claimed=(player.claimed??=[])
      if(claimed.includes(prize.id)||(prize.starter&&claimed.includes('starter')))
        deny(400,'You’ve already used that code. Try a different one!')
      const coins=player.progress.wallet.coins+prize.amount
      if(!Number.isSafeInteger(coins)) deny(400,'Your wallet is full.')
      if(prize.private)await reservePrize(prize.id,player)
      claimed.push(prize.id)
      if(prize.starter)claimed.push('starter')
      player.progress.wallet.coins=coins
      player.revision=nonce()
      if(!await store.write(path,player,tag)) conflict()
      return {body:{revision:player.revision,amount:prize.amount,coins}}
    }
    if(action!=='save') deny(400,'Unknown account action.')
    if(body.revision!==player.revision) conflict()
    player.progress=checkProgress(body.progress)
    player.revision=nonce()
    if(!await store.write(path,player,tag)) conflict()
    return {body:{revision:player.revision}}
  }
  return {
    signedIn:async header=>!!(await authenticate(header)),
    async request({method,headers,body,ip}) {
      try {
        const origin=(secure?'https://':'http://')+headers.host
        if(method!=='POST' || headers.origin!==origin || headers['x-quizpals']!=='1' ||
           headers['content-type']?.split(';')[0]!=='application/json') deny(403,'Use the game on this site.')
        if(Buffer.byteLength(JSON.stringify(body??{}))>maxBytes) deny(413,'Your sets are too large to save together.')
        return {status:200,...await handle(body,headers.cookie,ip)}
      } catch(err) {
        if(err.accountStatus) return {status:err.accountStatus,body:{error:err.message}}
        // No request bodies, credentials or storage URLs in logs.
        console.error('Account storage failed',err.name)
        return {status:503,body:{error:'Accounts are temporarily unavailable. Try again shortly.'}}
      }
    }
  }
}
