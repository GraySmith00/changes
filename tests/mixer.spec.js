import {test,expect} from '@playwright/test'
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const click=(p,name)=>button(p,name).click()
const field=(p,name)=>p.getByLabel(name,{exact:true})
test('grooves, meter, selected loop, audible voices and mixer recall',async({page,browserName})=>{
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto('/')
 await page.locator('.play-btn').waitFor()
 await page.evaluate(()=>{
   window.voices=[]
   document.getElementById('app').addEventListener('bw-port',({detail})=>{
    if(detail.startsWith('audio ')) window.voices.push(...JSON.parse(detail.slice(6)).map(e=>e.voice))
   })
   const orig=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(dest,...args){
    if(dest===this.context.destination){window.meter=this.context.createAnalyser();orig.call(this,window.meter)}
    return orig.call(this,dest,...args)
   }
 })
 await field(page,'Meter').selectOption('2')
 await field(page,'Count-in').selectOption('0')
 await click(page,'Playback settings')
 await page.getByRole('combobox',{name:'Harmony',exact:true}).selectOption('2')
 await field(page,'Bass').selectOption('2')
 await field(page,'Drums').selectOption('2')
 await field(page,'From change').selectOption('1')
 await field(page,'Through change').selectOption('2')
 await click(page,'Loop selection')
 await expect(page.locator('.outside')).toHaveCount(2)
 await expect(page.locator('h1')).toHaveText('G7')
 await click(page,'Play')
 await expect.poll(()=>page.evaluate(()=>[...new Set(window.voices)].sort())).toEqual([1,3,4,5,6,7,8])
 await click(page,'Playback settings')
 await click(page,'Mixer')
 await click(page,'Mute Drums')
 await field(page,'Bass level').press('End')
 await expect(field(page,'Bass level')).toHaveValue('100')
 if(process.env.EVIDENCE&&browserName==='chromium') await page.screenshot({path:process.env.EVIDENCE+'/mixer.png'})
 await click(page,'Silence all')
 await expect.poll(()=>page.evaluate(()=>{const a=new Float32Array(2048);meter.getFloatTimeDomainData(a);return Math.max(...a)})).toBeLessThan(0.0001)
 await click(page,'Close')
 await click(page,'Stop')
 await page.reload()
 await click(page,'Playback settings')
 await expect(page.getByRole('combobox',{name:'Harmony',exact:true})).toHaveValue('2')
 await click(page,'Mixer')
 await expect(button(page,'Unmute Drums')).toBeVisible()
 await expect(field(page,'Bass level')).toHaveValue('100')
 expect(errors).toEqual([])
})
