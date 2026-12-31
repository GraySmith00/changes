// scripts/b embeds a content revision and the digest of every runtime file.
const revision='__REVISION__'
const shell=/*ASSETS*/{}
const scope=self.registration.scope
const prefix='changes:'+new URL(scope).pathname+':'
const cacheName=prefix+revision
const urls=new Map(Object.entries(shell).map(([path,digest])=>[new URL(path,scope).href,digest]))
const index=new URL('index.html',scope).href

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const responses=await Promise.all([...urls].map(async([url,expected])=>{
      const response=await fetch(url,{cache:'reload'})
      if(!response.ok) throw Error('Missing offline asset')
      const hash=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
      const hex=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
      if(hex!==expected) throw Error('Inconsistent offline version')
      return [url,response]
    }))
    const cache=await caches.open(cacheName)
    await Promise.all(responses.map(([url,response])=>cache.put(url,response)))
  })())
})

self.addEventListener('message',event=>{
  if(event.data!=='activate') return
  event.waitUntil((async()=>{
    const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true})
    if(tabs.some(t=>t.url.startsWith(scope)&&t.id!==event.source.id)) {
      event.source.postMessage('close-other-tabs')
      return
    }
    await self.skipWaiting()
  })())
})

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys()
    await Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==cacheName).map(n=>caches.delete(n)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch',event=>{
  const {request}=event
  if(request.method!=='GET') return
  const url=new URL(request.url)
  url.search=''
  url.hash=''
  const key=url.href===scope?index:url.href
  if(!urls.has(key)) return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    return (await cache.match(key)) || fetch(request)
  })())
})
