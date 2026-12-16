import {get, head, put, del, BlobNotFoundError, BlobPreconditionFailedError} from '@vercel/blob'
import {accountService} from '../lib/accounts.js'

const file=key=>(process.env.VERCEL_ENV==='production'?'live/':'preview/')+key+'.json'
const accounts=accountService({
  async read(key) {
    // Use the storage API's version for conditional writes. A streamed HTTP
    // response can have a different ETag after compression. Read metadata
    // first so a change between requests fails the write instead of winning.
    const path=file(key)
    let meta
    try { meta=await head(path) }
    catch(err) { if(err instanceof BlobNotFoundError) return null;throw err }
    if(!meta.etag) throw new Error('Missing version')
    const result=await get(path,{access:'private',useCache:false})
    if(!result) return null
    return {tag:meta.etag,value:await new Response(result.stream).json()}
  },
  async write(key,value,tag) {
    try {
      await put(file(key),JSON.stringify(value),{
        access:'private',contentType:'application/json',addRandomSuffix:false,
        ...(key.startsWith('limits/')?{ttlDays:1}:{}),
        ...(tag?{allowOverwrite:true,ifMatch:tag}:{allowOverwrite:false})
      })
      return true
    } catch(err) {
      if(err instanceof BlobPreconditionFailedError || (!tag && /already exists/i.test(err.message))) return false
      throw err
    }
  },
  async remove(key,tag) {
    try { await del(file(key),{ifMatch:tag});return true }
    catch(err) { if(err instanceof BlobPreconditionFailedError) return false;throw err }
  }
})

export default async function account(req,res) {
  const ip=req.headers['x-vercel-forwarded-for']?.split(',')[0] || req.socket.remoteAddress
  const result=await accounts.request({method:req.method,headers:req.headers,body:req.body,ip})
  res.setHeader('Cache-Control','private, no-store')
  if(result.cookie) res.setHeader('Set-Cookie',result.cookie)
  res.status(result.status).json(result.body)
}
