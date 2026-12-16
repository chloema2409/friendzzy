import {get, put, del, BlobPreconditionFailedError} from '@vercel/blob'
import {accountService} from '../lib/accounts.js'

const file=key=>(process.env.VERCEL_ENV==='production'?'live/':'preview/')+key+'.json'
const accounts=accountService({
  async read(key) {
    const result=await get(file(key),{access:'private',useCache:false})
    if(!result) return null
    return {tag:result.blob.etag,value:await new Response(result.stream).json()}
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
