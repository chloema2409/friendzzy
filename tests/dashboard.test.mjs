import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'

test('first HTML includes the illustrated dashboard and its account buttons',async()=>{
  // The shared game selector serves this same page at /frenzy.html.
  const frenzy=new URL('../public/frenzy.html',import.meta.url)
  const page=await readFile(existsSync(frenzy)?frenzy:new URL('../public/index.html',import.meta.url),'utf8')
  assert.match(page,/id="dashboard"/)
  assert.match(page,/<img[^>]+src="\/friends.svg"/)
  assert.match(page,/data-page="login"[^>]*>[\s\S]*?Log In/)
  assert.match(page,/data-page="create"[^>]*>[\s\S]*?Create Account/)
  assert.doesNotMatch(page,/Getting ready|My Sets|type="password"/)
})

// Exercise the real dashboard listeners with a tiny stand-in for the entry
// controls. The account API is intercepted so an eager load fails this test.
async function dashboard(t,search='') {
  const handlers={}, calls=[], screens=[]
  const login={dataset:{page:'login'},setAttribute(){},removeAttribute(){},hasAttribute(){return false}}
  const controls={insertAdjacentHTML:(_,html)=>screens.push(html),querySelector:()=>({focus(){}})}
  const elements={'.entry-buttons':controls,'.invite-note':{hidden:true},'.entry-error':{},'.dashboard-games':{}}
  const scene={
    classList:{toggle(){}},querySelector:key=>elements[key],querySelectorAll:()=>[login],
    addEventListener:(event,handler)=>{handlers[event]=handler}
  }
  elements['.entry']=scene
  const globals={
    document:{getElementById:()=>scene},
    window:{scrollTo(){},addEventListener(){}},
    location:{protocol:'https:',search},
    sessionStorage:{getItem(){},setItem(){},removeItem(){}},
    fetch:(url,options)=>new Promise(resolve=>calls.push({url,body:JSON.parse(options.body),resolve}))
  }
  for(const [key,value] of Object.entries(globals)){
    const before=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{value,configurable:true})
    t.after(()=>before?Object.defineProperty(globalThis,key,before):delete globalThis[key])
  }
  const {signedIn}=await import('../public/accounts.js?test='+encodeURIComponent(t.name))
  const tap=()=>handlers.click({target:{closest:()=>login}})
  return {signedIn,login,calls,tap,screens,elements}
}

test('a remembered account waits for one explicit tap even with an invite',async t=>{
  const {calls,tap,login,signedIn,screens,elements}=await dashboard(t,'?join=123456')
  assert.equal(calls.length,0)
  assert.match(elements['.invite-note'].textContent,/123 456/)
  const click=tap()
  assert.equal(login.disabled,true)
  tap()
  assert.equal(calls.length,1)
  assert.equal(calls[0].url,'/api/account')
  assert.deepEqual(calls[0].body,{action:'load'})
  calls[0].resolve(Response.json({username:'TestPal'}))
  await click
  assert.equal((await signedIn).username,'TestPal')
  assert.equal(screens.length,0)
})

test('a failed check can be retried and an expired session opens the sign-in form',async t=>{
  const {calls,tap,login,screens,elements}=await dashboard(t)
  assert.equal(calls.length,0)
  const first=tap()
  calls[0].resolve(Response.json({error:'Try again'},{status:503}))
  await first
  assert.equal(login.disabled,false)
  assert.equal(elements['.entry-error'].textContent,'Try again')
  assert.equal(screens.length,0)
  const retry=tap()
  calls[1].resolve(Response.json({username:null}))
  await retry
  assert.equal(screens.length,1)
  assert.match(screens[0],/autocomplete="current-password"/)
  assert.equal(elements['.entry-error'].hidden,true)
})
