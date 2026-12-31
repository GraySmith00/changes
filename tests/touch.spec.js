import {test,expect} from '@playwright/test'
import fs from 'node:fs'

test.use({hasTouch:true,reducedMotion:'reduce'})
const btn=(p,name)=>p.getByRole('button',{name,exact:true})
const tap=(p,name)=>btn(p,name).tap()
const widths=[[1024,768],[768,1024],[430,932],[412,915],[399,895],[390,844],[375,812],[360,740],[320,670]]
const probe=()=> {
 const box=s=>document.querySelector(s).getBoundingClientRect()
 const intersects=(a,b)=>a.right>b.left+1 && b.right>a.left+1 && a.bottom>b.top+1 && b.bottom>a.top+1
 const issues=[]
 const top=box('footer').top
 for(const el of document.querySelectorAll('.mast button,.toolbar button,.board-tools button,.deck button,.deck select,.position,.chord,.up-next strong,.segment,.demo,.coach-head,.legend,.marker.target,.tools,.chord-name')){
   const r=el.getBoundingClientRect()
   if(!r.width || !r.height) continue
   if(r.left<-.5 || r.right>innerWidth+.5) issues.push((el.ariaLabel||el.className)+' over edge')
   if(!el.closest('footer')&&r.bottom>top+1) issues.push((el.ariaLabel||el.className)+' behind transport')
 }
 for(const [a,b] of [['.chord','.up-next strong'],['.position','.player'],['.extras','.meter'],['.tempo','.meter'],['.chord-name','.coach'],['.up-next strong','.coach'],['.tools','.legend'],['.segment','.demo']]){
   if(intersects(box(a),box(b)))issues.push(a+' overlaps '+b)
 }
 const r=box('.marker.target')
 if(box('.fret-num').bottom>top+1)issues.push('numbers behind transport')
 if(document.documentElement.scrollWidth>innerWidth+1)issues.push('document overflow')
 return {width:innerWidth,chord:document.querySelector('h1').textContent,neck:Math.round(box('.neck').top),target:Math.round(r.top),available:Math.round(top-box('.fret-num').bottom),issues}
}

test('touch layouts, all guide changes, tap to audition, pause and resume',async({page,browserName})=>{
 const errors=[],metrics=[]
 page.on('pageerror',err=>errors.push(String(err)))
 await page.goto('/')
 await expect(page.locator('h1')).toHaveText('Dm7')
 for(const [width,height] of widths){
   await page.setViewportSize({width,height})
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
   for(let i=0;i<4;i++){
     await page.locator('.bar').nth(i).tap()
     const data=await page.evaluate(probe)
     metrics.push(data)
     expect.soft(data.issues,JSON.stringify(data)).toEqual([])
     if(process.env.EVIDENCE&&browserName==='webkit'&&i===2) await page.screenshot({path:process.env.EVIDENCE+'/touch-'+width+'.png'})
   }
   const tops=metrics.slice(-4).map(m=>m.neck)
   expect.soft(Math.max(...tops)-Math.min(...tops),'neck moved at '+width+'px, '+tops).toBeLessThanOrEqual(1)
   await tap(page,'Stop')
   if(width<800){
     await tap(page,'Menu')
     await tap(page,'Explorer')
     await expect(page.getByRole('dialog')).toHaveAccessibleName('Explorer')
     await tap(page,'Close')
   }
 }
 if(process.env.EVIDENCE) fs.writeFileSync(process.env.EVIDENCE+'/touch-'+browserName+'.json',JSON.stringify(metrics,null,2))
 await page.setViewportSize({width:1024,height:768})
 await tap(page,'Line 2')
 await page.locator('.cell:has(.target)').tap()
 await expect(page.locator('.readout')).toContainText('string 3')
 await tap(page,'Play')
 await expect(page.locator('.count')).toBeVisible()
 await tap(page,'Pause')
 await tap(page,'Play')
 await expect(page.locator('.position')).toContainText('Bar 1',{timeout:6000})
 await tap(page,'Stop')
 await tap(page,'Fret range')
 await page.getByRole('switch',{name:'Left-handed'}).tap()
 await page.getByRole('switch',{name:'Proportional spacing'}).tap()
 await page.getByLabel('Capo',{exact:true}).fill('2')
 await page.getByLabel('Capo',{exact:true}).press('Tab')
 await tap(page,'Close')
 await expect(page.locator('.neck.lefty .target')).toBeVisible()
 await expect(page.locator('.cell:has(.target)')).toHaveAttribute('data-detail',/physical/)
 await tap(page,'Fretboard layers')
 await page.getByLabel('Context',{exact:true}).selectOption('3')
 await tap(page,'Close')
 if(process.env.EVIDENCE&&browserName==='webkit') await page.screenshot({path:process.env.EVIDENCE+'/lefty.png'})
 expect(errors).toEqual([])
})

test('dense symbols and split bars stay legible in narrow views',async({page,browserName})=>{
 await page.goto('/')
 await tap(page,'Edit chart')
 await page.getByLabel('Chord sequence').fill('| F#m7b5 B7b9 | Emaj13/G# | C7alt | Bbmaj7 |')
 await tap(page,'Use chart')
 for(const [width,height] of [[1280,720],...widths]){
   await page.setViewportSize({width,height})
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
   for(let i=0;i<5;i++){
     await page.locator('.bar').nth(i).tap()
     const data=await page.evaluate(probe)
     expect.soft(data.issues,JSON.stringify(data)).toEqual([])
     if(process.env.EVIDENCE&&browserName==='chromium'&&i===2) await page.screenshot({path:process.env.EVIDENCE+'/extended-'+width+'.png'})
   }
 }
})
