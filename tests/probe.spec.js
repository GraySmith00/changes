import {test,expect} from '@playwright/test'
import fs from 'node:fs'
test.use({hasTouch:true})
test('pointer chord, touch pitch and audio loop', async({page,browser,browserName})=>{
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
   const proto=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(dest,...args){
    if(dest===this.context.destination){
     const a=this.context.createAnalyser()
     proto.call(this,a)
     window.meter=a
    }
    return proto.call(this,dest,...args)
   }
 })
 await page.goto('/')
 const proof=await page.evaluate(async()=>{
  let r=await fetch('studio.wasm'), m=await WebAssembly.compileStreaming(r)
  return {type:r.headers.get('Content-Type'),imports:WebAssembly.Module.imports(m),exports:WebAssembly.Module.exports(m).map(x=>x.name)}
 })
 expect(proof.type).toBe('application/wasm')
 expect(proof.exports).toContain('bw_event')
 expect(proof.imports).toHaveLength(0)
 await expect(page.locator('p')).toHaveText('D F A C')
 await page.getByText('Change').click()
 await expect(page.locator('p')).toHaveText('G B D F')
 await page.setViewportSize({width:390,height:800})
 await expect(page.locator('#app>div>div')).toHaveCount(6)
 await page.locator('#app>div>div').first().getByText('A',{exact:true}).tap()
 await expect(page.locator('output')).toContainText('440.0 Hz')
 const level=()=>page.evaluate(()=>{const a=new Float32Array(2048);window.meter.getFloatTimeDomainData(a);return Math.max(...a)})
 await expect.poll(level).toBeGreaterThan(.002)
 const peak=await level()
 await page.getByText('Play').tap()
 await expect.poll(level).toBeGreaterThan(.01)
 await expect(page.locator('h1')).toHaveText('Dm7')
 await page.screenshot({path:'evidence/M0/'+browserName+'.png'})
 await expect(page.locator('h1')).toHaveText('G7')
 await page.getByText('Stop').tap()
 expect(errors).toEqual([])
 fs.writeFileSync('evidence/M0/'+browserName+'.json',JSON.stringify({version:browser.version(),...proof,peak,errors},null,2))
})
