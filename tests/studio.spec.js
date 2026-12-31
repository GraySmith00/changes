import {test,expect} from '@playwright/test'
import fs from 'node:fs'
const dest=process.env.EVIDENCE||'test-results'
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const field=(p,name)=>p.getByLabel(name,{exact:true})
const target=p=>p.locator('.cell:has(.target)')
async function open(page){
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto('/')
 await expect(page.locator('h1')).toHaveText('Dm7')
 return errors
}

test('M2 benchmark | transpose, seek, edit and constrain',async({page})=>{
 const errors=await open(page)
 await expect(page.locator('.cell')).toHaveCount(138)
 await expect(target(page)).toHaveAttribute('data-string','2')
 await expect(target(page)).toHaveAttribute('data-fret','6')
 await field(page,'Key').selectOption('2')
 await expect(page.locator('.bar .symbol')).toHaveText(['Em7','A7','Dmaj7','Dmaj7'])
 await expect(page.locator('.route span')).toHaveText(['G','G','F♯','F♯'])
 await page.locator('.bar').nth(2).click()
 await expect(page.locator('h1')).toHaveText('Dmaj7')
 await button(page,'Fret range').click()
 for(const [name,n] of [['First fret',5],['Last fret',9]]){
   await field(page,name).fill(String(n))
   await field(page,name).press('Tab')
 }
 await button(page,'Close').click()
 await expect(page.locator('.column')).toHaveCount(5)
 await expect(target(page)).toHaveAttribute('data-fret',/^[5-9]$/)
 await field(page,'Tempo').fill('160')
 await field(page,'Tempo').press('Tab')
 await expect(field(page,'Tempo')).toHaveValue('160')
 await button(page,'Edit chart').click()
 const draft=field(page,'Chord sequence')
 await draft.fill('| C | Bbzz |')
 await expect(page.locator('.error')).toContainText('Bbzz')
 await expect(draft).toHaveValue('| C | Bbzz |')
 await draft.fill('| C | F | Am | G |')
 await button(page,'Use chart').click()
 await expect(page.locator('.bar .symbol')).toHaveText(['C','F','Am','G'])
 await button(page,'Fretboard layers').click()
 await button(page,'Nearest chord tone').click()
 await page.keyboard.press('Escape')
 await expect(target(page)).toHaveAttribute('data-fret',/^[5-9]$/)
 await page.reload()
 await expect(page.locator('.bar .symbol')).toHaveText(['C','F','Am','G'])
 await expect(page.locator('.column')).toHaveCount(5)
 expect(errors).toEqual([])
})

test('M2 first minute | real audio, three changes and return',async({page,browserName,browser})=>{
 test.setTimeout(45000)
 await page.addInitScript(()=>{
  window.scheduled=[]
  window.frames=[]
  window.transitions=[]
  window.peak=0
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(to,...args){
   if(to===this.context.destination) {
    const ana=this.context.createAnalyser()
    connect.call(this,ana)
    const buffer=new Float32Array(2048)
    window.ctx=this.context
    function tick(t) {
     ana.getFloatTimeDomainData(buffer)
     for(const amp of buffer) window.peak=Math.max(window.peak,Math.abs(amp))
     window.frames.push(t)
     const bar=document.querySelector('.bar.active .measure')?.textContent
     if(bar && window.transitions.at(-1)?.bar!==bar) window.transitions.push({bar,at:ana.context.currentTime})
     requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
   }
   return connect.call(this,to,...args)
  }
  addEventListener('DOMContentLoaded',()=>document.querySelector('#app').addEventListener('bw-port',({detail})=>{
   if(detail.startsWith('audio ')) window.scheduled.push(...JSON.parse(detail.slice(6)))
  }))
 })
 const errors=await open(page)
 await page.keyboard.press('Space')
 await expect(page.locator('.count')).toBeVisible()
 await expect(page.locator('.position')).toContainText('Bar 1')
 await expect(page.locator('h1')).toHaveText('G7',{timeout:7000})
 await expect(target(page)).toHaveAttribute('aria-label',/minor seventh/)
 await expect(target(page)).toHaveAttribute('data-fret','6')
 if(browserName==='chromium') await page.screenshot({path:dest+'/transition.png'})
 await expect(page.locator('h1')).toHaveText('Cmaj7')
 await expect(target(page)).toHaveAttribute('data-fret','5')
 await expect(target(page)).toHaveAttribute('aria-label',/major third/)
 await expect(page.locator('.position')).toContainText('Bar 4')
 await expect(page.locator('h1')).toHaveText('Dm7')
 await button(page,'Pause').click()
 const stats=await page.evaluate(()=>{
   const bass=scheduled.filter(e=>e.part===1)
   const deltas=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b)
   return {ready:performance.getEntriesByName('changes-ready')[0].startTime,frames:frames.length,
     frameP95:deltas[Math.floor(deltas.length*.95)],fps:1000*(frames.length-1)/(frames.at(-1)-frames[0]),
     peak,transitions,latency:window.ctx.outputLatency||window.ctx.baseLatency||0,
     count:scheduled.filter(e=>e.part===3).map(e=>e.t).slice(0,4),bass:bass.map(e=>e.t),
     parts:[...new Set(scheduled.map(e=>e.part))],memory:performance.memory?.usedJSHeapSize}
 })
 fs.mkdirSync(dest,{recursive:true})
 fs.writeFileSync(dest+'/time-'+browserName+'.json',JSON.stringify({engine:browser.version(),...stats},null,2))
 expect(stats.peak).toBeGreaterThan(.03)
 expect(stats.peak).toBeLessThan(1)
 expect(stats.parts.sort()).toEqual([0,1,3])
 expect(stats.bass[0]-stats.count[0]).toBeCloseTo(3,4)
 expect(stats.bass[8]-stats.bass[0]).toBeCloseTo(12,4)
 await button(page,'Stop').click()
 await button(page,'Line 2').click()
 await expect(target(page)).toHaveAttribute('data-fret','5')
 await button(page,'Next chord').click()
 await expect(target(page)).toHaveAttribute('data-string','3')
 await expect(target(page)).toHaveAttribute('data-fret','4')
 await button(page,'Hide notes').click()
 await expect(page.locator('.marker')).toHaveCount(0)
 await button(page,'Show notes').click()
 await expect(target(page)).toBeVisible()
 await button(page,'Loop section').click()
 await button(page,'Current and next chord').click()
 await expect(page.locator('.outside')).toHaveCount(2)
 expect(errors).toEqual([])
})

test('M2 layouts | sizing matrix',async({page,browserName})=>{
 test.skip(browserName!=='chromium')
 const errors=await open(page)
 for(const [width,height] of [[1440,900],[1280,720],[1024,768],[1920,1080],[768,1024],[390,844],[320,670]]){
   await page.setViewportSize({width,height})
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
   await page.screenshot({path:dest+'/studio-'+width+'.png'})
   let sizes=await page.evaluate(()=>{
     const box=s=>document.querySelector(s).getBoundingClientRect()
     return {width:document.documentElement.scrollWidth,bottom:box('.fret-num').bottom,top:box('footer').top,head:box('.marker.target').top}
   })
   console.log(width,JSON.stringify(sizes))
   expect.soft(sizes.width).toBeLessThanOrEqual(width+1)
   expect.soft(sizes.head+30).toBeLessThan(sizes.top)
   expect.soft(sizes.bottom).toBeLessThanOrEqual(sizes.top)
 }
 expect(errors).toEqual([])
})
