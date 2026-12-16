import {mkdirSync,readFileSync,writeFileSync,renameSync,unlinkSync} from 'node:fs'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'

// Only the standalone Node server uses this directory, outside the web root.
// Check and replace in one synchronous step on this single-process server.
export function localStore(root) {
  const file=key=>join(root,key.replace('/','-')+'.json')
  function read(key) {
    try { return JSON.parse(readFileSync(file(key),'utf8')) }
    catch(err) { if(err.code==='ENOENT') return null; throw err }
  }
  return {
    read,
    write(key,value,tag) {
      if(read(key)?.tag!==tag) return false
      mkdirSync(root,{recursive:true,mode:0o700})
      const next=file(key)+'.'+randomUUID()
      writeFileSync(next,JSON.stringify({tag:randomUUID(),value}),{mode:0o600,flag:'wx'})
      renameSync(next,file(key))
      return true
    },
    remove(key,tag) {
      if(read(key)?.tag!==tag) return false
      unlinkSync(file(key))
      return true
    }
  }
}
