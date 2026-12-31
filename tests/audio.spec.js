import {test,expect} from '@playwright/test'
import fs from 'node:fs'
const evidence=process.env.EVIDENCE
const button=(page,name)=>page.getByRole('button',{name,exact:true})
function wave(body,rate) {
 const pcm=Buffer.from(body,'base64')
 const h=Buffer.alloc(44)
 h.write('RIFF');h.writeUInt32LE(36+pcm.length,4)
 h.write('WAVEfmt ',8);h.writeUInt32LE(16,16)
 h.writeUInt16LE(1,20);h.writeUInt16LE(1,22)
 h.writeUInt32LE(rate,24);h.writeUInt32LE(rate*2,28)
 h.writeUInt16LE(2,32);h.writeUInt16LE(16,34)
 h.write('data',36);h.writeUInt32LE(pcm.length,40)
 return Buffer.concat([h,pcm])
}

test('render the shipping Wasm score to PCM with a separate click reference',async({page,browserName,browser})=>{
 test.setTimeout(240000)
 const loops=browserName==='chromium'&&!process.env.SOUND_QUICK?50:1
 await page.route('**/test-root',route=>route.fulfill({contentType:'text/html',body:'<div id="app"></div>'}))
 await page.goto('/test-root')
 const result=await page.evaluate(async loops=>{
   const {mountWasm}=await import('./blood-dom.js')
   const {Rack}=await import('./audio.js')
   const root=document.getElementById('app')
   const notes=[]
   let mix,gen,now=0,lead=99
   const ui=await mountWasm('./studio.wasm',root,{initialOutCap:262144})
   root.addEventListener('bw-port',({detail})=>{
     if(detail.startsWith('mix ')) mix=JSON.parse(detail.slice(4))
     if(detail.startsWith('start ')) gen=+detail.slice(6)
     if(detail.startsWith('audio '))for(const n of JSON.parse(detail.slice(6))) {
       lead=Math.min(lead,n.t-now)
       notes.push(n)
     }
   })
   root.querySelector('.play-btn').click()
   ui.notify(1,gen,'0')
   const start=notes[0].t,cutoff=start+3+loops*12
   for(now=.156;now<cutoff;now+=.157) ui.notify(2,gen,String(now))
   ui.close()
   const rate=24000
   const ctx=new OfflineAudioContext(2,Math.ceil(rate*(cutoff+.4)),rate)
   const rack=new Rack(ctx)
   rack.mix(mix)
   // Channel zero is the entire mix, channel one a tap on the click bus.
   const merger=ctx.createChannelMerger(2)
   rack.master.disconnect()
   rack.master.connect(merger,0,0)
   rack.bus[3].connect(merger,0,1)
   merger.connect(ctx.destination)
   const played=notes.filter(n=>n.t<cutoff-1e-7)
   for(const n of played) rack.schedule(n)
   const rendered=await ctx.startRendering()
   const full=rendered.getChannelData(0)
   const clicks=rendered.getChannelData(1)
   const edges=[]
   let peak=0,tail=0,first=-1,above=0,sum=0
   const rms={count:0,part:0}
   for(let i=0;i<full.length;i++){
      const x=Math.abs(full[i])
      if(x>0.0001&&first<0) first=i
      if(x>=1) above++
      peak=Math.max(peak,x)
      if(i>full.length-rate*.2) tail=Math.max(x,tail)
      if(i<rate*3) rms.count+=x*x
      if(i>=rate*3.1&&i<rate*15.1) rms.part+=x*x
      sum+=x*x
      if(Math.abs(clicks[i])>.0001&&(!edges.length||i-edges.at(-1)>rate*.15)) edges.push(i)
   }
   const assigned=played.filter(n=>n.part===3).map(n=>n.t)
   const drift=(a,b)=>(b-a-(edges.length-1)*.75)*1000
   let raw=''
   const pcm=new Int16Array(Math.floor((start+15)*rate))
   for(let i=0;i<pcm.length;i++) pcm[i]=Math.round(Math.max(-1,Math.min(1,full[i]))*32767)
   const bytes=new Uint8Array(pcm.buffer)
   for(let i=0;i<bytes.length;i+=8192) raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
   return {body:btoa(raw),rate,seconds:loops*12,events:played.length,scheduled:assigned.length,
     clicks:edges.length,firstSound:first/rate,firstClick:edges[0]/rate,minLeadMs:lead*1000,
     scheduledDriftMs:drift(assigned[0],assigned.at(-1)),renderDriftMs:drift(edges[0]/rate,edges.at(-1)/rate),
     maxOnsetMs:Math.max(...edges.map((x,i)=>Math.abs(x/rate-assigned[i])*1000)),
     peak,clippedSamples:above,tail,rms:Math.sqrt(sum/full.length),countRms:Math.sqrt(rms.count/(3*rate)),
     bandRms:Math.sqrt(rms.part/(12*rate)),firstFourChanges:played.filter(n=>n.part===1).slice(0,8).filter((_,i)=>i%2===0).map(n=>n.t)}
 },loops)
 const {body,...stats}=result
 if(evidence) {
   fs.writeFileSync(evidence+'/render-'+browserName+'.json',JSON.stringify({engine:browser.version(),...stats},null,2))
   if(browserName==='chromium')fs.writeFileSync(evidence+'/first-loop.wav',wave(body,stats.rate))
 }
 expect(stats.scheduled).toBe(loops*16+4)
 expect(stats.clicks).toBe(stats.scheduled)
 expect(Math.abs(stats.scheduledDriftMs)).toBeLessThan(10)
 expect(Math.abs(stats.renderDriftMs)).toBeLessThan(10)
 expect(stats.maxOnsetMs).toBeLessThan(2)
 expect(stats.minLeadMs).toBeGreaterThan(20)
 expect(stats.peak).toBeLessThan(.95)
 expect(stats.clippedSamples).toBe(0)
 expect(stats.tail).toBeLessThan(.0001)
 expect(stats.bandRms).toBeGreaterThan(.02)
 expect(stats.countRms).toBeGreaterThan(.0003)
 for(const [i,t] of stats.firstFourChanges.entries()) expect(t-stats.firstClick).toBeCloseTo((i+1)*3,3)
})

test('failed activation, rapid controls, pause position, interruption and restart',async({page})=>{
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.addInitScript(()=>{
   const Real=window.AudioContext
   let attempts=0
   window.AudioContext=class extends Real {
     constructor(opts) {
       if(!attempts++) throw new Error('Fixture refuses activation')
       super(opts)
       window.ctx=this
     }
   }
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(to,...args){
     if(to===this.context.destination) {
       const ana=this.context.createAnalyser()
       ana.fftSize=512
       connect.call(this,ana)
       window.peak=()=>{
         const a=new Float32Array(512)
         ana.getFloatTimeDomainData(a)
         return Math.max(...a)
       }
     }
     return connect.call(this,to,...args)
   }
 })
 await page.goto('/')
 const click=name=>button(page,name).click()
 await click('Play')
 await expect(page.getByRole('status')).toContainText('retry')
 await click('Play')
 await expect(page.locator('.count')).toBeVisible()
 await page.getByLabel('Tempo',{exact:true}).fill('200')
 await page.getByLabel('Tempo',{exact:true}).press('Tab')
 await expect(page.locator('.position')).toContainText('Bar 1')
 await expect.poll(()=>page.evaluate(()=>peak())).toBeGreaterThan(.01)
 await page.waitForTimeout(310)
 await click('Pause')
 const pos=()=>page.locator('.head').evaluate(h=>parseFloat(h.style.getPropertyValue('--pos')))
 const stopped=await pos()
 expect(stopped).toBeGreaterThan(5)
 await page.waitForTimeout(160)
 expect(await pos()).toBe(stopped)
 await click('Play')
 await expect.poll(pos).toBeGreaterThan(stopped)
 await page.evaluate(()=>ctx.suspend())
 await expect(button(page,'Play')).toBeVisible()
 await expect(page.getByRole('status')).toContainText('Audio paused')
 await click('Play')
 await expect.poll(()=>page.evaluate(()=>ctx.state)).toBe('running')
 await page.evaluate(()=>{
   Object.defineProperty(document,'hidden',{configurable:true,value:true})
   document.dispatchEvent(new Event('visibilitychange'))
   delete document.hidden
 })
 await expect(button(page,'Play')).toBeVisible()
 await page.evaluate(()=>{
   const button=name=>document.querySelector('[aria-label="'+name+'"]').click()
   for(let i=0;i<20;i++){
      button('Restart')
      button(i%2?'Previous chord':'Next chord')
      button('Stop')
   }
 })
 await expect(page.locator('.bar.active .symbol')).toHaveText('Dm7')
 await expect.poll(()=>page.evaluate(()=>peak())).toBeLessThan(.00001)
 await page.waitForTimeout(650)
 expect(await page.evaluate(()=>peak())).toBeLessThan(.00001)
 expect(errors).toEqual([])
})

test('demo, guide and click edits preserve ensemble time and held keys',async({page})=>{
 await page.goto('/')
 await page.locator('.play-btn').waitFor()
 await page.getByLabel('Count-in',{exact:true}).selectOption('0')
 await page.evaluate(()=>{
   window.ports=[]
   window.events=[]
   document.getElementById('app').addEventListener('bw-port',({detail})=>{
     if(detail.startsWith('audio ')) window.events.push(...JSON.parse(detail.slice(6)))
     if(/^(start|replace-parts|stop|pause|trim)\b/.test(detail)) window.ports.push(detail)
   })
 })
 const click=name=>button(page,name).click()
 await click('Play')
 await expect.poll(()=>page.evaluate(()=>events.length)).toBeGreaterThan(3)
 await page.waitForTimeout(220)
 await click('Hear demonstration')
 await expect.poll(()=>page.evaluate(()=>events.some(e=>e.part===4))).toBeTruthy()
 await click('Line 2')
 await click('Mute demonstration')
 await click('Metronome')
 await click('Metronome')
 await click('Loop')
 const data=await page.evaluate(()=>({ports,keys:events.filter(e=>e.part===0),demo:events.filter(e=>e.part===4)}))
 expect(data.ports.filter(t=>t.startsWith('start'))).toHaveLength(1)
 expect(data.ports.slice(1)).toEqual(['replace-parts 16','replace-parts 16','replace-parts 16','replace-parts 8','replace-parts 8'])
 expect(new Set(data.keys.map(n=>n.t)).size).toBe(1)
 expect(data.demo[0].hz).toBeCloseTo(349.23,1)
 expect(data.demo[1].hz).toBeCloseTo(261.63,1)
 await click('Stop')
})

test('headroom at full mixer levels with a simultaneous chord audition',async({page,browserName})=>{
 await page.route('**/test-root',route=>route.fulfill({contentType:'text/html',body:'<div id="app"></div>'}))
 await page.goto('/test-root')
 const results=await page.evaluate(async()=>{
  const {mountWasm}=await import('./blood-dom.js')
  const {Rack}=await import('./audio.js')
  const root=document.getElementById('app')
  const report=[]
  for(let piano=0;piano<3;piano++){
    const state=JSON.stringify({text:'| Dbmaj13 Ab7alt | Gbmaj9 Ebm11 | C7#9 B13 | E7b13 Fmaj13 |',
      bpm:240, count:0, demo:true, preset:'custom',band:{levels:[100,100,100,100,100,100,100],piano,groove:piano+1,bass:2}})
    const notes=[],audition=[]
    let gen,mix
    const ui=await mountWasm('./studio.wasm',root,{state,initialOutCap:262144})
    const listen=({detail})=>{
      if(detail.startsWith('start ')) gen=Number(detail.slice(6))
      if(detail.startsWith('mix ')) mix=JSON.parse(detail.slice(4))
      if(detail.startsWith('audio ')) notes.push(...JSON.parse(detail.slice(6)))
      if(detail.startsWith('preview ')) audition.push(...JSON.parse(detail.slice(8)))
    }
    root.addEventListener('bw-port',listen)
    root.querySelector('.formula').click()
    root.querySelector('[aria-label="Listen to chord"]').click()
    root.querySelector('[aria-label="Close"]').click()
    root.querySelector('.play-btn').click()
    ui.notify(1,gen,'0')
    for(let now=.15;now<3.61;now+=.15) ui.notify(2,gen,String(now))
    root.removeEventListener('bw-port',listen)
    ui.close()
    const ctx=new OfflineAudioContext(1,44100*5,44100)
    const rack=new Rack(ctx)
    rack.mix(mix)
    for(const note of notes) if(note.t<4.04) rack.schedule(note)
    for(const note of audition) rack.schedule({...note,t:.045})
    const rendered=await ctx.startRendering()
    const samples=rendered.getChannelData(0)
    let peak=0,clipped=0,tail=0
    for(let i=0;i<samples.length;i++){
      const amp=Math.abs(samples[i])
      peak=Math.max(peak,amp)
      if(amp>=1) clipped++
      if(i>=samples.length-4410) tail=Math.max(tail,amp)
    }
    report.push({piano,notes:notes.length,audition:audition.length,peak,clipped,tail,levels:mix.levels})
  }
  return report
 })
 if(evidence) fs.writeFileSync(evidence+'/headroom-'+browserName+'.json',JSON.stringify(results,null,2))
 for(const r of results){
   expect(r.notes).toBeGreaterThan(80)
   expect(r.audition).toBeGreaterThanOrEqual(4)
   expect(r.levels).toEqual([100,100,100,100,100,100,100])
   expect(r.peak).toBeGreaterThan(.05)
   expect.soft(r.peak).toBeLessThan(1)
   expect.soft(r.clipped).toBe(0)
   expect.soft(r.tail).toBeLessThan(.0001)
 }
})
