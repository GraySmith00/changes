import {test,expect} from '@playwright/test'

// No call to the browser's capture implementation is made. Every test checks
// the replacement is installed in this document before clicking Enable.
async function boot(page,mode='tone'){
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.addInitScript(mode=>{
   const fake=new EventTarget()
   const state={calls:[],mode,streams:[],media:fake}
   const Native=AudioContext
   window.AudioContext=class extends Native {
     constructor(opts){super(opts);state.ctx=this}
   }
   fake.getUserMedia=async options=>{
     state.calls.push(options)
     if(state.mode==='denied') throw new DOMException('Test denial','NotAllowedError')
     const ctx=state.ctx
     const sink=ctx.createMediaStreamDestination()
     const osc=ctx.createOscillator()
     const gain=ctx.createGain()
     gain.gain.value=state.mode==='tone'?.25:0
     osc.frequency.value=349.228231
     osc.connect(gain).connect(sink)
     osc.start()
     state.gain=gain
     state.osc=osc
     state.streams.push(sink.stream)
     if(state.mode==='pending') return new Promise(r=>state.grant=()=>r(sink.stream))
     return sink.stream
   }
   fake.enumerateDevices=async()=>[{kind:'audioinput',label:'Synthetic instrument',deviceId:'mock-only-private-id'}]
   Object.defineProperty(navigator,'mediaDevices',{value:fake,configurable:false})
   window.fixture=state
 },mode)
 await page.goto('/')
 await expect(page.locator('.play-btn')).toBeVisible()
 expect(await page.evaluate(()=>window.fixture?.media===navigator.mediaDevices&&!!navigator.mediaDevices)).toBeTruthy()
 expect(await page.evaluate(()=>fixture.calls.length)).toBe(0)
 return errors
}
const btn=(p,name)=>p.getByRole('button',{name,exact:true})
const click=(p,name)=>btn(p,name).click()
const field=(p,name)=>p.getByLabel(name,{exact:true})
const tracks=p=>p.evaluate(()=>fixture.streams.flatMap(s=>s.getTracks().map(t=>t.readyState)))
const toggle=(p,name)=>p.getByRole('switch',{name,exact:true}).click()
async function enable(p){
 await click(p,'Guitar input')
 expect(await p.evaluate(()=>fixture.calls.length)).toBe(0)
 await click(p,'Enable input')
}
test('synthetic stream through worklet, Wasm, target evaluation and device switch',async({page,browserName})=>{
 const errors=await boot(page)
 await field(page,'Count-in').selectOption('0')
 await field(page,'Tempo').fill('240')
 await field(page,'Tempo').press('Tab')
 await enable(page)
 await expect(page.locator('.pitch-readout')).toContainText('F4',{timeout:7000})
 await expect(page.locator('.locations')).toContainText('2/6')
 await expect(page.locator('.locations')).toContainText('1/1')
 await expect(page.locator('.pitch-readout')).toContainText('confidence')
 await field(page,'Input device').selectOption('1')
 await expect(page.locator('.pitch-readout')).toContainText('F4')
 expect(await tracks(page)).toEqual(['ended','live'])
 expect(await page.evaluate(()=>fixture.calls[1].audio.deviceId.exact)).toBe('mock-only-private-id')
 await toggle(page,'Check target notes')
 await click(page,'Close')
 await click(page,'Play')
 await expect(page.locator('.mic-btn')).toContainText('2/2')
 await page.evaluate(()=>{fixture.osc.frequency.value=329.627557})
 await expect(page.locator('.mic-btn')).toContainText('3/3')
 await click(page,'Pause')
 await click(page,'Guitar input')
 await expect(page.locator('.results')).toContainText('3/3')
 await expect(page.getByRole('dialog')).toContainText('resolving down to thirds · 1')
 if(process.env.EVIDENCE&&browserName==='chromium') await page.screenshot({path:process.env.EVIDENCE+'/feedback.png'})
 await click(page,'Disable input')
 expect(await tracks(page)).toEqual(['ended','ended'])
 await click(page,'Keep practicing manually')
 await click(page,'Share')
 expect(await field(page,'Exercise link').inputValue()).not.toContain('mock-only-private-id')
 await click(page,'Close')
 expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toMatch(/mock-only-private-id|Synthetic instrument|confidence|\bpcm\b/)
 await page.reload()
 await click(page,'Guitar input')
 await expect(btn(page,'Enable input')).toBeVisible()
 expect(await page.evaluate(()=>fixture.calls.length)).toBe(0)
 await click(page,'Close')
 await click(page,'Progress')
 await expect(page.getByRole('dialog')).toContainText('3 / 3 eligible')
 expect(errors).toEqual([])
})

test('denied capture, retry, silence without penalty and stop on leaving',async({page})=>{
 const errors=await boot(page,'denied')
 await field(page,'Count-in').selectOption('0')
 await enable(page)
 await expect(page.getByRole('dialog')).toContainText('Permission denied')
 await click(page,'Keep practicing manually')
 await click(page,'Play')
 await expect(page.locator('.time')).toContainText('00:01')
 await click(page,'Stop')
 await page.evaluate(()=>{fixture.mode='silent'})
 await click(page,'Guitar input')
 await click(page,'Try input again')
 await expect(page.locator('.pitch-readout')).toContainText('—')
 await toggle(page,'Check target notes')
 await click(page,'Close')
 await click(page,'Play')
 await page.waitForTimeout(700)
 await click(page,'Guitar input')
 await expect(page.locator('.results strong')).toHaveText(['0/0','0','1'])
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
 await expect(btn(page,'Try input again')).toBeVisible()
 expect(await tracks(page)).toEqual(['ended'])
 await click(page,'Keep practicing manually')
 await expect(btn(page,'Play')).toBeVisible()
 expect(errors).toEqual([])
})

test('cancel pending request cleans up a late permission grant',async({page})=>{
 const errors=await boot(page,'pending')
 await enable(page)
 await expect(btn(page,'Cancel input')).toBeVisible()
 await click(page,'Cancel input')
 await page.evaluate(()=>fixture.grant())
 await expect.poll(()=>tracks(page)).toEqual(['ended'])
 await expect(btn(page,'Enable input')).toBeVisible()
 expect(errors).toEqual([])
})

test('six-click latency estimate with six generated attacks',async({page})=>{
 const errors=await boot(page,'silent')
 await enable(page)
 await expect(btn(page,'Calibrate with clicks')).toBeVisible()
 await page.evaluate(()=>{
   document.getElementById('app').addEventListener('bw-port',e=>{
     if(!e.detail.startsWith('audio ')) return
     const notes=JSON.parse(e.detail.slice(6))
     for(const note of notes){
       fixture.gain.gain.setValueAtTime(.24,note.t+.08)
       fixture.gain.gain.setValueAtTime(0,note.t+.30)
     }
   })
 })
 await click(page,'Calibrate with clicks')
 const apply=page.getByRole('button',{name:/Use estimated delay/})
 await expect(apply).toBeVisible({timeout:7000})
 await apply.click()
 const estimate=Number(await field(page,'Input delay in ms').inputValue())
 expect(estimate).toBeGreaterThan(5)
 expect(estimate).toBeLessThan(250)
 await click(page,'Disable input')
 expect(await tracks(page)).toEqual(['ended'])
 expect(errors).toEqual([])
})
