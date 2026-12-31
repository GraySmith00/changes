import {test,expect} from '@playwright/test'
import fs from 'node:fs'

test('CDP foreground playback sample',async({page,browserName,browser})=>{
 test.skip(browserName!=='chromium'||!process.env.PROFILE)
 const seconds=Number(process.env.PROFILE)
 test.setTimeout((seconds+60)*1000)
 const target=await browser.newBrowserCDPSession()
 const cpu=async()=>{
   const {processInfo}=await target.send('SystemInfo.getProcessInfo')
   return processInfo.map(({type,id,cpuTime})=>({type,id,cpuTime}))
 }
 const delta=(before,after,kind)=>
   after.filter(a=>!kind||a.type===kind).reduce((acc,p)=>{
      const old=before.find(v=>v.id===p.id)
      return acc+(old?p.cpuTime-old.cpuTime:0)
   },0)
 await page.addInitScript(()=>{
   const Real=window.AudioContext
   window.AudioContext=class extends Real {
     constructor(opts){super(opts);window.clock=this}
   }
   const create=WebAssembly.instantiate
   WebAssembly.instantiate=async(...args)=>{
     const answer=await create(...args)
     window.heap=(answer.instance||answer).exports.memory
     return answer
   }
 })
 const cdp=await page.context().newCDPSession(page)
 await cdp.send('Performance.enable')
 const sample=async()=>{
  const {metrics}=await cdp.send('Performance.getMetrics')
  const extra=await page.evaluate(()=>({wasmBytes:window.heap?.buffer.byteLength}))
  return {...extra,...Object.fromEntries(metrics.filter(m=>['Timestamp','TaskDuration','ScriptDuration','JSHeapUsedSize','JSHeapTotalSize','Nodes','LayoutDuration','RecalcStyleDuration'].includes(m.name)).map(m=>[m.name,m.value]))}
 }
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto('/')
 await page.locator('.play-btn').waitFor()
 await page.evaluate(()=>{
  const schedule=[]
  const frames=[],visual=[],minimum=[]
  let previous='01'
  const observer=new MutationObserver(()=>{
   const bar=document.querySelector('.bar.active .measure')?.textContent
   if(window.clock&&bar&&bar!==previous){
     previous=bar
     const heard=clock.currentTime-(clock.outputLatency||clock.baseLatency||0)
     visual.push({bar,heard,deltaMs:(heard-schedule[0]-6-visual.length*3)*1000})
   }
  })
  observer.observe(document.getElementById('app'),{subtree:true,attributes:true,attributeFilter:['class']})
  let start=performance.now()
  function tick(ts){
   if(ts-start>0) frames.push(ts-start)
   start=ts
   requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  document.getElementById('app').addEventListener('bw-port',e=>{
   if(e.detail.startsWith('audio ')) for(const note of JSON.parse(e.detail.slice(6))) if(note.part===3) {schedule.push(note.t);minimum.push(note.t-clock.currentTime)}
  })
  window.report=()=>{
   const sorted=frames.slice().sort((a,b)=>a-b)
   const errors=visual.map(e=>Math.abs(e.deltaMs)).sort((a,b)=>a-b)
   return {changes:visual.length,visualMaxMs:errors.at(-1),visualP95Ms:errors[Math.floor(errors.length*.95)],
     visualOver50:errors.filter(e=>e>50).length,worstVisual:visual.sort((a,b)=>Math.abs(b.deltaMs)-Math.abs(a.deltaMs)).slice(0,4),
     minLeadMs:Math.min(...minimum)*1000,firstClick:schedule[0],lastClick:schedule.at(-1),fps:frames.length*1000/frames.reduce((n,x)=>n+x,0),p95:sorted[Math.floor(sorted.length*.95)],slowFrames:sorted.filter(x=>x>50).length,clicks:schedule.length,driftMs:(schedule.at(-1)-schedule[0]-(schedule.length-1)*.75)*1000}
  }
 })
 await page.locator('.play-btn').click()
 await expect(page.locator('.position')).toContainText('Bar 1')
 const startCPU=await cpu()
 const measurements=[await sample()]
 const start=Date.now()
 for(let i=1;i<=seconds;i++){
   await page.waitForTimeout(Math.max(1,start+i*1000-Date.now()))
   if(i%10===0||i===seconds) measurements.push(await sample())
 }
 const endCPU=await cpu()
 const report=await page.evaluate(()=>window.report())
 const {clicks,driftMs}=report
 await page.getByRole('button',{name:'Stop',exact:true}).click()
 const a=measurements[0],b=measurements.at(-1)
 await cdp.send('HeapProfiler.collectGarbage')
 const afterGC=await sample()
 const data={version:browser.version(),seconds,...report,
  rendererPercentage:100*delta(startCPU,endCPU,'renderer')/(b.Timestamp-a.Timestamp),
  processesPercentage:100*delta(startCPU,endCPU)/(b.Timestamp-a.Timestamp),
  afterGC,
  taskPercentage:100*(b.TaskDuration-a.TaskDuration)/(b.Timestamp-a.Timestamp),
  errors,measurements}
 const output=process.env.EVIDENCE||'test-results'
 fs.mkdirSync(output,{recursive:true})
 fs.writeFileSync(output+'/profile.json',JSON.stringify(data,null,2))
 expect(Math.abs(driftMs)).toBeLessThan(10)
 expect(clicks).toBeGreaterThan(seconds/.75)
 expect(report.visualP95Ms).toBeLessThan(50)
 expect(report.changes).toBeGreaterThanOrEqual(Math.floor(seconds/3)-1)
 expect(report.minLeadMs).toBeGreaterThan(0)
 expect(errors).toEqual([])
})
