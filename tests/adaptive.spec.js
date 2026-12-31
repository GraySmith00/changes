import {test,expect} from '@playwright/test'
import fs from 'node:fs'

test.use({hasTouch:true,reducedMotion:'reduce'})

function audit(){
 const box=el=>el.getBoundingClientRect()
 const overlap=(x,y)=>Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2
 const issues=[]
 const controls=['.mast .brand,.mast button','.toolbar button,.toolbar .key','.segment,.route,.demo,.coach-head .plain','.tools button,.tools .choice,.legend','.deck button,.tempo input,.unit,.position,.meter,.count-mode,.time']
 const title=e=>e.ariaLabel||e.className
 for(const row of controls){
   const items=Array.from(document.querySelectorAll(row)).filter(el=>box(el).width&&box(el).height)
   for(const [i,el] of items.entries()){
     const rect=box(el)
     if(rect.left<-.5||rect.right>innerWidth+.5)issues.push(title(el)+' exceeds viewport')
     for(const second of items.slice(i+1)) if(overlap(rect,box(second))) issues.push(title(el)+' overlaps '+title(second))
   }
 }
 const target=box(document.querySelector('.marker.target'))
 const footer=box(document.querySelector('footer'))
 const cue=document.getElementById('cue')
 if(target.bottom>footer.top)issues.push('target below transport')
 if(cue.scrollHeight>cue.clientHeight+2)issues.push('cue clipped')
 if(box(document.querySelector('.fret-num')).bottom>footer.top+1)issues.push('fret numbers below transport')
 if(document.documentElement.scrollWidth>innerWidth+1)issues.push('horizontal overflow')
 return {width:innerWidth,height:innerHeight,issues}
}

test('shared lesson stays playable across compact, tablet and full layouts',async({page,browserName})=>{
 test.setTimeout(60000)
 await page.goto('/?v=1&p=major251&key=C&bpm=80&mode=guides&line=1')
 await page.getByRole('button',{name:'Dismiss'}).click()
 const results=[]
 for(const width of [320,350,360,375,390,414,510,540,600,710,760,761,768,800,820,845,846,900,945,946,975,976,988,1024,1100,1140,1160,1180,1280,1366,1440,1920]){
   const height=width<=360?670:width<=760?844:width<=1024?768:width<=1366?720:900
   await page.setViewportSize({width,height})
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
   const data=await page.evaluate(audit)
   if(data.issues.length)console.log(browserName,JSON.stringify(data))
   results.push(data)
 }
 if(process.env.EVIDENCE) fs.writeFileSync(process.env.EVIDENCE+'/shared-layout-'+browserName+'.json',JSON.stringify(results,null,2))
 expect(results.filter(d=>d.issues.length)).toEqual([])
})
