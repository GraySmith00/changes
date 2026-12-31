import {test,expect} from '@playwright/test'
import fs from 'node:fs'

test('CDP foreground playback sample',async({page,browserName,browser})=>{
 test.skip(browserName!=='chromium'||!process.env.PROFILE)
 const seconds=Number(process.env.PROFILE)
 test.setTimeout((seconds+25)*1000)
 const cdp=await page.context().newCDPSession(page)
 await cdp.send('Performance.enable')
 const sample=async()=>{
  const {metrics}=await cdp.send('Performance.getMetrics')
  return Object.fromEntries(metrics.filter(m=>['Timestamp','TaskDuration','ScriptDuration','JSHeapUsedSize','JSHeapTotalSize','Nodes','LayoutDuration','RecalcStyleDuration'].includes(m.name)).map(m=>[m.name,m.value]))
 }
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto('/')
 await page.locator('.play-btn').waitFor()
 await page.evaluate(()=>{
  const schedule=[]
  const frames=[]
  let start=performance.now()
  function tick(ts){
   if(ts-start>0) frames.push(ts-start)
   start=ts
   requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  document.getElementById('app').addEventListener('bw-port',e=>{
   if(e.detail.startsWith('audio ')) for(const note of JSON.parse(e.detail.slice(6))) if(note.part===3) schedule.push(note.t)
  })
  window.report=()=>{
   const sorted=frames.slice().sort((a,b)=>a-b)
   return {fps:frames.length*1000/frames.reduce((n,x)=>n+x,0),p95:sorted[Math.floor(sorted.length*.95)],slowFrames:sorted.filter(x=>x>50).length,clicks:schedule.length,driftMs:(schedule.at(-1)-schedule[0]-(schedule.length-1)*.75)*1000}
  }
 })
 await page.locator('.play-btn').click()
 await expect(page.locator('.position')).toContainText('Bar 1')
 const measurements=[await sample()]
 const start=Date.now()
 for(let i=1;i<=seconds;i++){
   await page.waitForTimeout(Math.max(1,start+i*1000-Date.now()))
   if(i%10===0||i===seconds) measurements.push(await sample())
 }
 const {fps,p95,slowFrames,clicks,driftMs}=await page.evaluate(()=>window.report())
 await page.getByRole('button',{name:'Stop',exact:true}).click()
 const a=measurements[0],b=measurements.at(-1)
 const data={version:browser.version(),seconds,fps,p95,slowFrames,clicks,driftMs,
  taskPercentage:100*(b.TaskDuration-a.TaskDuration)/(b.Timestamp-a.Timestamp),
  errors,measurements}
 const output=process.env.EVIDENCE||'test-results'
 fs.mkdirSync(output,{recursive:true})
 fs.writeFileSync(output+'/profile.json',JSON.stringify(data,null,2))
 expect(Math.abs(driftMs)).toBeLessThan(10)
 expect(clicks).toBeGreaterThan(seconds/.75)
 expect(errors).toEqual([])
})
