import {test,expect} from '@playwright/test'
import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const hit=(page,name)=>page.getByRole('button',{name,exact:true}).click()
const digest=x=>createHash('sha256').update(x).digest('hex')
const mime={'.html':'text/html','.js':'text/javascript','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.css':'text/css','.webmanifest':'application/manifest+json','.pdf':'application/pdf'}
const fromFolder=file=>fs.readFileSync(path.join('dist',file))

test('nested static deployment, offline boot, exercises and atomic upgrade',async({page,context,browserName,browser})=>{
 test.setTimeout(45000)
 const original=fromFolder('index.html').toString()
 const upgraded=original.replace('<title>Changes','<title>Updated Changes')
 const worker=fromFolder('sw.js').toString()
 const events=[]
 const requests=[]
 const errors=[]
 let version=1,connected=true
 const serve=createServer((req,res)=>{
  const route=new URL(req.url,'http://local.test').pathname
  if(!route.startsWith('/guitar/')) return res.writeHead(404).end()
  const file=route.slice(8)||'index.html'
  requests.push({file,version,connected})
  if(!connected) return res.writeHead(503).end()
  if(!/^[a-zA-Z0-9_.-]+$/.test(file)||!fs.existsSync(path.join('dist',file))) return res.writeHead(404).end()
  let body=fromFolder(file)
  if(version!==1) {
    if(file==='index.html') body=upgraded
    if(file==='sw.js') body=worker.replace(/const revision='[^']+'/, "const revision='test-upgrade-"+version+"'").replace(digest(original),digest(upgraded))
    if(version===2&&file==='studio.wasm') body=Buffer.from('incomplete deployment')
  }
  res.writeHead(200,{'content-type':mime[path.extname(file)]||'text/plain','cache-control':'no-store'})
  res.end(body)
 })
 await new Promise(resolve=>serve.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+serve.address().port+'/guitar/'
 page.on('pageerror',e=>errors.push(String(e)))
 try {
   await page.goto(url)
   await expect(page.locator('h1')).toHaveText('Dm7')
   const supported=await page.evaluate(()=>!!navigator.serviceWorker)
   if(!supported) {
     events.push('Service worker unavailable in this browser context')
     await hit(page,'Settings')
     await expect(page.locator('.offline-status')).toContainText('unavailable')
     test.skip(true,'This browser context exposes no serviceWorker')
   }
   await page.waitForFunction(()=>!!navigator.serviceWorker?.controller,null,{timeout:10000})
   const cache=await page.evaluate(async()=>{
     const manifest=await (await fetch('./manifest.webmanifest')).json()
     const names=await caches.keys()
     const cache=await caches.open(names[0])
     const urls=(await cache.keys()).map(r=>new URL(r.url).pathname)
     const mime=(await cache.match('./studio.wasm')).headers.get('content-type')
     return {names,urls,manifest,mime}
   })
   events.push(cache)
   expect(cache.mime).toEqual('application/wasm')
   expect(cache.urls).toContain('/guitar/studio.wasm')
   expect(cache.urls).toContain('/guitar/tick.js')
   expect(cache.urls).toContain('/guitar/Changes-Solo-Tabs.pdf')
   expect(cache.manifest.icons.map(i=>i.sizes)).toEqual(['192x192','512x512'])
   expect(cache.names).toHaveLength(1)
   await hit(page,'Exercises')
   await page.locator('.library').nth(3).click()
   await hit(page,'Start exercise')
   await page.getByLabel('Key',{exact:true}).selectOption('2')
   await hit(page,'Reflect')
   await hit(page,'Confident · mark complete')
   await expect(page.getByRole('status')).toContainText('saved')
   connected=false
   await context.setOffline(true)
   await page.reload()
   await expect(page.locator('h1')).toHaveText('Em7')
   await hit(page,'Solo tabs')
   const pdf=await page.getByRole('link',{name:'Download practice book'}).evaluate(async a=>{
     const r=await fetch(a.href)
     const bytes=await r.arrayBuffer()
     return [r.status,r.headers.get('content-type'),bytes.byteLength,new TextDecoder().decode(bytes.slice(0,5))]
   })
   expect(pdf).toEqual([200,'application/pdf',fromFolder('Changes-Solo-Tabs.pdf').length,'%PDF-'])
   await hit(page,'Studio')
   await hit(page,'Progress')
   await expect(page.getByRole('dialog')).toContainText('Confident')
   await hit(page,'Close')
   await hit(page,'Exercises')
   await page.locator('.library').nth(1).click()
   await hit(page,'Start exercise')
   await expect(page.locator('.chart-name')).toContainText('Major and minor')
   await hit(page,'Play')
   await expect(page.locator('.position')).toContainText('Bar 1',{timeout:7000})
   await hit(page,'Stop')
   await page.goto(url+'?v=1&p=major251&key=C&bpm=95&mode=guides&line=2')
   await expect(page.getByLabel('Tempo',{exact:true})).toHaveValue('95')
   await page.reload()
   await expect(page.locator('.cell:has(.target)')).toHaveAttribute('data-string','3')
   await hit(page,'Return to my setup')
   await expect(page.locator('.chart-name')).toContainText('Major and minor')
   events.push('Offline restart, saved completion, switch exercise, unlock, deep link, refresh and return to personal setup')
   connected=true
   await context.setOffline(false)
   const update=()=>page.evaluate(async()=>{
     const reg=await navigator.serviceWorker.ready
     await reg.update()
     const w=reg.installing
     if(!w) return reg.waiting?'installed':'none'
     return new Promise(resolve=>{
       const current=()=>{if(['installed','redundant'].includes(w.state)) resolve(w.state)}
       w.addEventListener('statechange',current)
       current()
     })
   })
   version=2
   const failed=await update()
   expect(failed).toBe('redundant')
   await page.reload()
   await expect(page).toHaveTitle(/^Changes/)
   await expect(page.locator('h1')).toBeVisible()
   expect(await page.evaluate(()=>caches.keys())).toEqual(cache.names)
   events.push('Partial deploy rejected, previous cache still usable')
   version=3
   await hit(page,'Play')
   const installed=await update()
   expect(installed).toBe('installed')
   await hit(page,'Settings')
   await expect(page.getByRole('dialog')).toContainText('Stop playback to apply')
   await hit(page,'Close')
   await hit(page,'Stop')
   await hit(page,'Update ready')
   await Promise.all([page.waitForEvent('load'),hit(page,'Update and reload')])
   await expect(page).toHaveTitle(/^Updated Changes/)
   await expect(page.locator('.chart-name')).toContainText('Major and minor')
   await hit(page,'Progress')
   await expect(page.getByRole('dialog')).toContainText('Confident')
   const names=await page.evaluate(()=>caches.keys())
   expect(names).toEqual(['changes:/guitar/:test-upgrade-3'])
   events.push('Update offered after Stop, new shell loaded, old cache retired, history and setup preserved')
   expect(errors).toEqual([])
 } finally {
   if(process.env.EVIDENCE) fs.writeFileSync(process.env.EVIDENCE+'/offline-'+browserName+'.json',JSON.stringify({browser:browser.version(),events,errors,requests},null,2))
   await context.setOffline(false)
   serve.closeAllConnections()
   serve.close()
 }
})
