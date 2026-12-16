import { createHash } from 'node:crypto'

// Words are case insensitive. Printed codes may have spaces or dashes between groups.
function normalized(value) {
  return typeof value==='string' && value.length<=64 ?
    value.normalize('NFKC').toUpperCase().replace(/[\s-]/gu,'') : ''
}
export function codeDigest(value,username='') {
  const word=normalized(value)
  if(!word)return ''
  return createHash('sha256').update(JSON.stringify([username.toLowerCase(),word])).digest('hex')
}

// Only the example is shown to a player. All other matches stay on the server.
export function rewardBook(env=process.env) {
  const example=normalized(env.QUIZPALS_STARTER_WORD)?env.QUIZPALS_STARTER_WORD.trim():'DINO'
  const starter=codeDigest(example)
  const words=new Set((env.QUIZPALS_BONUS_HASHES||'').split(',').map(s=>s.trim()).filter(s=>/^[a-f0-9]{64}$/.test(s)))
  const secret=env.QUIZPALS_PRIVATE_PRIZE
  return {
    example,
    lookup(value,username) {
      const id=codeDigest(value)
      if(!id)return null
      if(id===starter)return {id,amount:2,starter:true}
      if(secret&&(secret===id||secret===codeDigest(value,username)))return {id,amount:60,private:true}
      if(words.has(id))return {id,amount:60}
      return null
    }
  }
}
