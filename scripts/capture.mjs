// Record an isolated local studio page and its generated master bus only.
// No device or desktop capture, existing profile, microphone or external URL.
import { chromium } from '@playwright/test'
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import path from 'node:path'

const base='http://127.0.0.1:4173'
const output=process.env.EVIDENCE||'test-results'
mkdirSync(output,{recursive:true})
mkdirSync('.tools',{recursive:true})
const scratch=mkdtempSync('.tools/capture-')
process.on('exit',()=>rmSync(scratch,{recursive:true,force:true}))
const size={width:1440,height:900}
const browser=await chromium.launch({channel:'chrome'})
let center,info
const frames=[]
try {
 const context=await browser.newContext({viewport:size,serviceWorkers:'block'})
 await context.route('**/*',route=>new URL(route.request().url()).origin===base ? route.continue() : route.abort())
 const page=await context.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.addInitScript(()=>{
   Object.defineProperty(navigator,'mediaDevices',{value:undefined})
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(dest,...args){
     if(dest===this.context.destination&&!window.take){
       const ctx=this.context
       const sink=ctx.createMediaStreamDestination()
       connect.call(this,sink)
       const buffer=[]
       // Keep the browser master uncompressed until the final AAC encode.
       const recorder=new MediaRecorder(sink.stream,{mimeType:'audio/webm;codecs=pcm'})
       recorder.ondataavailable=e=>buffer.push(e.data)
       const done=new Promise(resolve=>{
         recorder.onstop=()=>{
           const reader=new FileReader()
           reader.onload=()=>resolve(reader.result.split(',')[1])
           reader.readAsDataURL(new Blob(buffer))
         }
       })
       recorder.start()
       window.take={ctx,recorder,done,starts:[],clock:[]}
       const sample=()=>{
         take.clock.push([Date.now()/1000,ctx.currentTime])
         if(recorder.state!=='inactive') requestAnimationFrame(sample)
       }
       sample()
     }
     return connect.call(this,dest,...args)
   }
   addEventListener('DOMContentLoaded',()=>document.getElementById('app').addEventListener('bw-port',({detail})=>{
     if(detail.startsWith('start '))window.starting=true
     if(detail.startsWith('audio ')&&window.starting){
        window.starting=false
        window.take.starts.push(Math.min(...JSON.parse(detail.slice(6)).map(e=>e.t)))
     }
   }))
 })
 const press=name=>page.getByRole('button',{name,exact:true}).click()
 const until=(i,t)=>page.waitForFunction(([i,t])=>window.take?.ctx.currentTime>window.take?.starts[i]+t,[i,t],{timeout:24000})
 await page.goto(base+'/')
 await page.locator('.play-btn').waitFor()
 const box=await page.locator('.play-btn').boundingBox()
 center=[Math.round(box.x+box.width/2),Math.round(box.y+box.height/2)]
 const cdp=await context.newCDPSession(page)
 cdp.on('Page.screencastFrame',({data,metadata,sessionId})=>{
   cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
   frames.push({time:metadata.timestamp,jpeg:Buffer.from(data,'base64')})
 })
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:96,maxWidth:size.width,maxHeight:size.height,everyNthFrame:1})
 await page.waitForTimeout(1500)
 await page.keyboard.press('Space')
 await until(0,.78)
 await press('Hear demonstration')
 await page.mouse.move(10,20)
 await until(0,14.89)
 await press('Stop')
 await page.waitForTimeout(400)
 await press('Line 2')
 await page.waitForTimeout(550)
 await page.getByLabel('Count-in',{exact:true}).selectOption('0')
 await press('Play')
 await page.mouse.move(10,20)
 await until(1,9.15)
 await page.keyboard.press('h')
 await until(1,11.9)
 await press('Stop')
 await page.mouse.move(10,20)
 await page.waitForTimeout(900)
 await cdp.send('Page.stopScreencast')
 const {audio,...stats}=await page.evaluate(async()=>{
    take.recorder.stop()
    return {audio:await take.done,clock:take.clock,starts:take.starts,rate:take.ctx.sampleRate,latency:take.ctx.outputLatency||take.ctx.baseLatency||0}
 })
 info=stats
 assert.equal(info.starts.length,2)
 assert.deepEqual(errors,[])
 writeFileSync(path.join(scratch,'master.webm'),Buffer.from(audio,'base64'))
 await context.close()
} finally {await browser.close()}

const run=(name,args)=>execFileSync(name,args,{maxBuffer:20*1024*1024})
const ff=(...args)=>run('ffmpeg',['-hide_banner','-loglevel','error','-y',...args])
// Fit each actual frame to the audio clock sampled by the app on that
// display refresh. Hold the latest still when Chrome emits no new frame.
const reference=info.clock
delete info.clock
const video=path.join(scratch,'studio.mp4')
const source=path.join(scratch,'master.webm')
const pcm=ff('-xerror','-i',source,'-ac','1','-ar','48000','-f','f32le','-')
let first=0
while(first<pcm.length&&Math.abs(pcm.readFloatLE(first))<.001) first+=4
const onset=first/(4*48000)
const lead=1.1
const delay=Math.round((lead-onset)*1000)
console.log({frames:frames.length,first:frames[0]?.time,wall:reference[0],onset,scratch,...info})
assert(onset<.25 && frames.length>240 && Math.abs(frames[0].time-reference[0][0])<3)
let j=0
for(const f of frames){
  while(j+1<reference.length-1 && reference[j+1][0]<f.time) j++
  const [a,x]=reference[j], [b,y]=reference[j+1]
  const sample=f.time<a||b<=a ? x+f.time-a : x+(f.time-a)*(y-x)/(b-a)
  f.seek=sample-info.latency-info.starts[0]+lead
}
const rate=30
const total=Math.floor((pcm.length/4/48000+delay/1000-.10)*rate)
let frame=0
for(let i=0;i<total;i++){
  while(frame+1<frames.length && frames[frame+1].seek<=(i+.5)/rate)frame++
  writeFileSync(path.join(scratch,String(i).padStart(4,'0')+'.jpg'),frames[frame].jpeg)
}
writeFileSync(path.join(scratch,'track.pcm'),pcm)
ff('-framerate',String(rate),'-i',path.join(scratch,'%04d.jpg'),'-f','f32le','-ar','48000','-ac','1','-i',path.join(scratch,'track.pcm'),
   '-af','adelay='+delay+':all=1','-map_metadata','-1','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',video)
const pixels=ff('-i',video,'-vf','crop=4:4:'+(center[0]-2)+':'+(center[1]-2)+',scale=1:1','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-')
const times=Array.from({length:total},(_,i)=>i/rate)
const on=times.map((_,i)=>pixels[i*3+1]>135&&pixels[i*3+2]<175)
const marks=times.filter((_,i)=>on[i]&&!on[i-1]&&on[i+1]&&on[i+2])
// Reject discontinuities introduced by an overloaded screen capture.
const decoded=ff('-xerror','-i',video,'-vn','-ac','1','-ar','48000','-f','f32le','-')
const slope=audio=>{
  let high=0,previous=0
  for(let i=0;i<audio.length;i+=4){
    const sample=audio.readFloatLE(i)
    high=Math.max(high,Math.abs(sample-previous))
    previous=sample
  }
  return high
}
const stats={...info,sourceFormat:'PCM master',sourceMaxStep:slope(pcm),encodedMaxStep:slope(decoded),frameCount:total,sourceFrames:frames.length,firstAudioSeconds:onset,pauseIconSeconds:marks,
 secondStartDifferenceMs:1000*(marks[1]-marks[0]-info.starts[1]+info.starts[0]),masterDelayMs:delay}
// Read the highlight back from the *encoded* video independently from
// the click and transport messages. This also detects a timing jump after
// stopping the first pass and switching to the second line.
const strip=ff('-i',video,'-vf','crop=1332:4:54:350,format=rgb24,scale=4:1:flags=area','-pix_fmt','rgb24','-f','rawvideo','-')
const changes=[]
let previous=0
for(let i=0;i<total;i++){
 const levels=[0,1,2,3].map(j=>strip[i*12+3*j+1])
 const next=levels.indexOf(Math.max(...levels))
 if(next!==previous && next>0){
   const pass=changes.length>=3 ? 1 : 0
   const expected=lead+info.starts[pass]-info.starts[0]+(pass===0?3:0)+3*next
   changes.push({bar:next+1,seconds:i/rate,errorMs:Math.round(1000*(i/rate-expected))})
 }
 previous=next
}
stats.encodedChanges=changes
console.log(stats)
assert(stats.sourceMaxStep<.055 && stats.encodedMaxStep<.055)
assert.equal(changes.length,6)
assert(changes.every(b=>Math.abs(b.errorMs)<=60))
assert.equal(marks.length,2)
assert(Math.abs(stats.secondStartDifferenceMs)<120)
assert(Math.abs(marks[0]-lead)<.14)
const {copyFileSync}=await import('node:fs')
copyFileSync(video,path.join(output,'demo.mp4'))
writeFileSync(path.join(output,'capture.json'),JSON.stringify(stats,null,2)+'\n')
