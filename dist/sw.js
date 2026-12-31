// scripts/b embeds a content revision and the digest of every runtime file.
const revision='382be0773aaf88dc0e6d'
const shell={"audio.js": "733e7981c017ae5e8217f36b822b9f8f2890d53bfa227337aa4064a0482fc50b", "blood-dom.js": "13332e31e39780a1b18000c5ddd99fa2fd9d5c6ec47f0a7333909cbe1f3a589a", "browser.js": "51db1e8a134e128c70e418989b1f269118c39f43cfea101dd1c7eb1650a052a2", "files.js": "6387ea96008d061e3d79040d4d7ebb13b18c8944d5508b7fb8637e852b0d8a68", "icon-180.png": "325c749accc875c849b04602470d087b8ef021c439c57743ab2308ab696ec804", "icon-192.png": "e476c7199334576e72ad4cd58972b7bb53f1d121fd4794787e421cfbe5412644", "icon-512.png": "a71282699a2031b96e60d783352906c7bda216e7939dc977bff7078e0a4b4a35", "index.html": "37f03890ee32171909b279eb40ab0227428c2717e5af9ab9dac7e031a2ef71fc", "install.js": "3661b469ce12e8b6b2f4c260056d4ab45dbec3750fa3d366bb94ea3900be0a64", "local.js": "338d5f344b450539dd725795f50010cea4721b4dc852b81f1ee26cd3e65f882c", "manifest.webmanifest": "c30c1df04dc9ff472c4533110dbcbc86fa282d497e9794ec51f37d8699839c91", "mark.svg": "f8375a7714bbd85de5adc8367e1d972a4e88b57485b0212862e868cf33783ef8", "studio.css": "6c0b7b4aaccf6a55b2b84ee4835c51bfbb44db715945ba4786784f2ea3aed704", "studio.wasm": "ea5676c08067ac8da5ff36d194427dfdfd0d8eab5cc9732701ed84c9e711d5ba", "tick.js": "cab2191a104e4f16fe9bc3f7eeaa9eda3b4b3b8cfe2ac3ba70cc616e8e9c677b"}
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
