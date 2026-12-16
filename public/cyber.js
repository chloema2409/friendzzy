import { shuffle } from './rules.js'
import { avatars } from './collection.js'

// Fictional game pieces. A player sends only a tile index, never a typed password.
const passwords=['AuraFarm','LockedIn','SixSeven','ClutchMode','NoCap','Lowkey','MainChar','WChat',
  'InfiniteAura','InMyEra','OnLoop','SideQuest','PeakForm','ZeroPing','LevelMax','VibeCheck']
const deal=()=>shuffle(passwords).slice(0,3)
const randomPick=()=>Math.floor(Math.random()*3)
export const newVault=()=>({options:deal(),pick:null,attempts:[]})
export const validChoices=options=>Array.isArray(options)&&options.length===3&&
  new Set(options).size===3&&options.every(word=>passwords.includes(word))

export function lockVault(player,choice) {
  const vault=player?.vault
  if(!vault||vault.pick!==null||!Number.isInteger(choice)||choice<0||choice>=3)
    throw Object.assign(new Error('Choose one game password.'),{status:400})
  vault.pick=choice
}

// Each player sees a shuffled list. The chosen tile, attempted guesses and
// solved rivals belong to the room engine and stay out of player snapshots.
export function vaultTurn(player,players,index) {
  const vault=player.vault
  const opponents=players.filter(other=>other!==player&&other.vault?.pick!=null&&
    !vault.attempts.some(a=>a.id===other.id&&a.solved))
  const rival=opponents.length?opponents[index%opponents.length]:null
  const bot=!rival
  const target=bot?{name:'Byte Bot',avatar:91,vault:{options:deal(),pick:randomPick()}}:rival
  const answer=target.vault.options[target.vault.pick]
  const options=shuffle(target.vault.options)
  const misses=bot?[]:vault.attempts.filter(a=>a.id===target.id).map(a=>a.word)
  player.secret={answer,id:target.id}
  return {name:target.name,avatar:target.avatar,bot,options,misses}
}

export function resolveVault(player,move,win) {
  const {turn,secret,vault}=player
  const word=turn.options[move]
  if(!word||turn.misses.includes(word))
    throw Object.assign(new Error('Choose an available move.'),{status:400})
  const solved=word===secret.answer
  let points=solved?120:0
  let message=solved?'Vault open!':'That password didn’t work.'
  if(turn.bot) {
    const defended=randomPick()!==vault.pick
    if(defended)points+=30
    message+=defended?' Your password held! +30 pts.':' Byte Bot guessed your password.'
  } else {
    vault.attempts.push({id:secret.id,word,solved})
    if(!solved) message+=' That guess is crossed off for next time.'
  }
  win(points,message)
}

export function validVaultTurn(t) {
  return validChoices(t.options)&&typeof t.name==='string'&&t.name.length<=16&&
    Number.isInteger(t.avatar)&&!!avatars[t.avatar]&&typeof t.bot==='boolean'&&
    Array.isArray(t.misses)&&t.misses.length<=2&&t.misses.every(word=>t.options.includes(word))
}
