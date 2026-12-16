// HTTPS deployment: the host tab runs the same room engine as the LAN server.
// PeerJS brokers a data channel. Sets and host credentials stay on the host.
import './vendor/peerjs.min.js'
import { maxWrongWait } from './rules.js'
import { Rooms } from './rooms.js'
import { avatars } from './collection.js'
import { validChoices } from './cyber.js'
import { validArcade } from './modes.js'

let peer, link, game, code, serial=0, connecting
const pending=new Map()
const connected=new Set()
let ended=false
const storeKey='quizpals-host'
const address=code=>'friendzzy-quizpals-v1-'+code
const error=(message,status=503)=>Object.assign(new Error(message),{status})
const unavailable=()=>error('Couldn’t reach the host. Check the code and make sure the host has this game open.')
const identity=()=>crypto.randomUUID()
function clear() {
  ended=false
  connected.clear()
  for(const job of pending.values()) job.reject(unavailable())
  pending.clear()
  peer?.destroy()
  peer=link=game=code=connecting=null
  sessionStorage.removeItem(storeKey)
}
function persist() {
  const room=game.sessions.get(code)
  if(room) sessionStorage.setItem(storeKey,JSON.stringify({...room,players:[...room.players]}))
}
function restore() {
  const room=JSON.parse(sessionStorage.getItem(storeKey)||'null')
  if(!room) return false
  game=new Rooms()
  code=room.code
  game.restore(room)
  return true
}
function receive(channel) {
  if(!game) return channel.close()
  connected.add(channel)
  channel.on('close',()=>connected.delete(channel))
  channel.on('error',()=>channel.close())
  channel.on('data',msg=>{
    if(!game || !Number.isSafeInteger(msg?.n)) return
    const {n,action,data}=msg
    try {
      if(!['join','state','lock','answer','bonus','leave'].includes(action) || data?.code!==code || data?.key===game.sessions.get(code)?.host) throw error('Invalid player request.',403)
      const result=game.handle(action,data)
      if(action!=='state' || result.phase==='reveal') persist()
      channel.send({n,result})
    }catch(e) {
      channel.send({n,status:e.status || 400,message:e.status?e.message:'Invalid request.'})
    }
  })
}
function receiveReply({n,result,status,message}) {
  if(status===410) { ended=true; return }
  const job=pending.get(n)
  if(!job) return
  pending.delete(n)
  if(status) job.reject(error(String(message).slice(0,160),Number(status)))
  else job.resolve(result)
}
// Treat the peer's data as untrusted even in a code-only room.
function checkState(s, expectedCode) {
  const integer=n=>Number.isSafeInteger(n) && n>=-1
  const player=p=>integer(p.id)&&integer(p.avatar)&&avatars[p.avatar]&&typeof p.name==='string'&&
    integer(p.score)&&integer(p.hits)
  if(!s || s.host!==false || s.code!==expectedCode || !/^\d{6}$/.test(s.code) ||
    typeof s.title!=='string'|| !['lobby','vault','question','reveal','results'].includes(s.phase) ||
    ![s.total,s.index,s.round,s.time].every(integer) || !Array.isArray(s.players) ||
    (s.waitMs!=null&&(!Number.isSafeInteger(s.waitMs)||s.waitMs<0||s.waitMs>maxWrongWait(0)*1000))||
    s.players.length>40 || !s.players.every(player) || !s.me || !player(s.me) ||
    (s.gameMode==='cyber'&&((s.phase!=='lobby'&&s.players.length!==2)||
      s.players.some(p=>p.creditAction!=null&&(!['bank','hack'].includes(p.creditAction)||
        !Number.isSafeInteger(p.creditGain)||p.creditGain<0||p.creditGain>100000))))||
    !integer(s.me.earned)|| !integer(s.me.streak) || !validArcade(s.gameMode,s.me) ||
    (s.phase==='vault'&&(s.gameMode!=='cyber'||!Array.isArray(s.waiting)||s.waiting.length>40||
      !s.waiting.every(integer)||(s.waiting.includes(s.me.id)&&!validChoices(s.me.vaultChoices))))||
    (s.key && !/^[a-f0-9]{48}$/.test(s.key)) ||
    (['question','reveal'].includes(s.phase) && (!Array.isArray(s.question?.answers) || s.question.answers.length>4))) {
    throw error('Invalid game information.',403)
  }
  return s
}
function connect(host) {
  if(peer?.open && (host || link?.open)) return
  if(connecting) return connecting
  peer?.destroy()
  connecting=new Promise((resolve,reject)=>{
    const instance=peer=new window.Peer(host?address(code):identity(), {secure:true,debug:0})
    const fail=()=>reject(unavailable())
    const timeout=setTimeout(fail,12000)
    const ready=()=>{clearTimeout(timeout);resolve()}
    instance.on('error',err=>{
      if(err.type==='peer-unavailable' || err.type==='unavailable-id') fail()
      else if(!instance.open) fail()
    })
    instance.on('connection',receive)
    instance.on('open',()=>{
      if(host) return ready()
      const channel=link=instance.connect(address(code),{reliable:true,serialization:'json'})
      channel.on('open',ready)
      channel.on('data',receiveReply)
      channel.on('error',fail)
      channel.on('close',()=>{ if(link===channel) link=null })
    })
  }).finally(()=>{connecting=null})
  return connecting
}
async function remote(action,data) {
  await connect(false)
  const n=++serial
  const result=await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>{pending.delete(n);reject(unavailable())},6500)
    pending.set(n,{resolve:r=>{clearTimeout(timeout);resolve(r)},reject:e=>{clearTimeout(timeout);reject(e)}})
    link.send({n,action,data})
  })
  if(action==='leave') return {}
  return checkState(result,data.code)
}
export async function online(action,data) {
  if(action==='host') {
    clear()
    game=new Rooms()
    const result=game.handle(action,data)
    code=result.code
    try {await connect(true);persist()} catch(e){ clear();throw error('Couldn’t start an online room. Try again or play on one screen.') }
    return {...result,invite:location.origin}
  }
  if(action==='join') clear()
  if(ended) {clear();throw error('The host has ended the game.',404)}
  if(!code && action!=='join') restore()
  code=data.code
  try {
    if(!game) {
      if(action==='leave' && !link?.open) return {}
      return await remote(action,data)
    }
    if(action==='leave') {
      for(const channel of connected) if(channel.open) channel.send({status:410})
      await new Promise(resolve=>setTimeout(resolve,140))
      return {}
    }
    await connect(true)
    const result=game.handle(action,data)
    if(action!=='leave') persist()
    if(result.phase==='lobby') result.invite=location.origin
    return result
  } finally {
    if(action==='leave') clear()
  }
}
