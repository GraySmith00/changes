// scripts/b embeds a content revision and the digest of every runtime file.
const revision='0a9aab942d4c4f82e0cc'
const shell={"audio.js": "ae12ff342fcd765d43bfdb5bb1d73ce4c843168194bc15009bde5cf5ad3723b4", "blood-dom.js": "13332e31e39780a1b18000c5ddd99fa2fd9d5c6ec47f0a7333909cbe1f3a589a", "browser.js": "6a5d077befe6e75e45353d1786b4fe28d2f6c955817f4f05fdc7e60b001255ed", "capture-processor.js": "d8481ec4daea0261b463b32135e14da5d8c26d2d8ec83f8f90b33bac83a2f08b", "files.js": "383c1d44b00232568cbfeee19c0e3dbe2acf47e9209c5a29a3df51d16aa5a120", "icon-180.png": "325c749accc875c849b04602470d087b8ef021c439c57743ab2308ab696ec804", "icon-192.png": "e476c7199334576e72ad4cd58972b7bb53f1d121fd4794787e421cfbe5412644", "icon-512.png": "a71282699a2031b96e60d783352906c7bda216e7939dc977bff7078e0a4b4a35", "index.html": "37f03890ee32171909b279eb40ab0227428c2717e5af9ab9dac7e031a2ef71fc", "input.js": "c287f665949d9e8bcdd6cb88cebf71ef181572fa5c369688b23902fe51894037", "install.js": "3661b469ce12e8b6b2f4c260056d4ab45dbec3750fa3d366bb94ea3900be0a64", "local.js": "338d5f344b450539dd725795f50010cea4721b4dc852b81f1ee26cd3e65f882c", "manifest.webmanifest": "c30c1df04dc9ff472c4533110dbcbc86fa282d497e9794ec51f37d8699839c91", "mark.svg": "f8375a7714bbd85de5adc8367e1d972a4e88b57485b0212862e868cf33783ef8", "pitch-worker.js": "91ff9e198bfceec6115982c088b68a30811f3139f56f9029f91e94fe0fdca9df", "studio.css": "c538eaaec6578988acb5b75cae30eebb4f9aefdb941b1a62104e82863a29acec", "studio.wasm": "d1f3c2dfaf463ece52ad03c60fca43aaaeebb98f169004b40257cd389b69ccd4", "tick.js": "cab2191a104e4f16fe9bc3f7eeaa9eda3b4b3b8cfe2ac3ba70cc616e8e9c677b"}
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
