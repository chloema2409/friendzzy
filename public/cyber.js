import { shuffle } from './rules.js'
import { avatars } from './collection.js'

// Fictional game pieces. A player sends only a tile index, never a typed password.
const passwords=['AuraFarm','LockedIn','SixSeven','ClutchMode','NoCap','Lowkey','MainChar','WChat',
  'InfiniteAura','InMyEra','OnLoop','SideQuest','PeakForm','ZeroPing','LevelMax','VibeCheck']
export const startingCredits=100
export const payday=50
export const loot=credits=>Math.floor(credits/2)
export const credits=n=>n+' credit'+(n===1?'':'s')
export const newVault=(exclude=[])=>({options:shuffle(passwords.filter(word=>!exclude.includes(word))).slice(0,3),pick:null,misses:[]})
export const validChoices=options=>Array.isArray(options)&&options.length===3&&
  new Set(options).size===3&&options.every(word=>passwords.includes(word))

function check(ok,message='Choose an available move.') {
  if(!ok) throw Object.assign(new Error(message),{status:400})
}
export function lockVault(player,choice) {
  const vault=player?.vault
  check(vault&&vault.pick===null&&Number.isInteger(choice)&&choice>=0&&choice<3,'Choose one game password.')
  vault.pick=choice
}

function opponent(player,players) {
  const other=players.find(p=>p!==player)
  check(players.length===2&&players.includes(player)&&other?.vault?.pick!=null&&player.vault.pick!=null,
    'Cyber Hack needs two players with locked passwords.')
  return other
}
export function vaultTurn(player,players) {
  const {name,avatar,score}=opponent(player,players)
  return {step:0,name,avatar,credits:score}
}

// Both decisions use the opening balances. Until the last turn is finished,
// even the second player on a shared screen sees no change to either balance.
export function resolveVault(player,move,players) {
  const rival=opponent(player,players)
  const {turn}=player
  const {vault}=rival
  if(turn.step===0) {
    check(move===0||move===1)
    if(move===1) {
      check(loot(rival.score)>0)
      Object.assign(turn,{step:1,options:shuffle(vault.options),misses:[...vault.misses]})
      return
    }
    player.result={action:'bank',bonus:payday,message:'You collected '+credits(payday)+'!'}
  } else {
    const word=turn.options[move]
    check(word&&!vault.misses.includes(word))
    const solved=word===vault.options[vault.pick]
    if(!solved)vault.misses.push(word)
    const bonus=solved?loot(rival.score):0
    player.result={action:'hack',bonus,message:solved?'You stole '+credits(bonus)+' from '+rival.name+'!':
      'Wrong password. That guess is crossed off for next time.'}
  }
  delete player.turn
  if(rival.turn)return
  for(const p of players) {
    if(!p.result?.bonus)continue
    p.score+=p.result.bonus
    if(p.result.action==='hack') {
      const target=p===player?rival:player
      target.score-=p.result.bonus
      target.vault=newVault(target.vault.options)
    }
  }
}

export function validVaultTurn(t) {
  if(typeof t.name!=='string'||t.name.length>16||!Number.isInteger(t.avatar)||!avatars[t.avatar]||
    !Number.isInteger(t.credits)||t.credits<0||t.credits>100000)return false
  if(t.step===0)return !t.options&&!t.misses
  return t.step===1&&validChoices(t.options)&&Array.isArray(t.misses)&&t.misses.length<=2&&
    new Set(t.misses).size===t.misses.length&&t.misses.every(word=>t.options.includes(word))
}
