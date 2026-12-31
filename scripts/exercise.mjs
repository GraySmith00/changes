// Export the slow version from the real UI. Check a fresh student session
// for each combination of browser and delivery channel. Never send a link.
import {chromium,webkit,firefox,expect} from '@playwright/test'
import fs from 'node:fs'
const url='http://127.0.0.1:4173/'
const dir=process.env.EXAMPLE_DIR||'test-results/lesson'
fs.mkdirSync(dir,{recursive:true})
const path=dir+'/hold-and-resolve.json'
const click=(page,name)=>page.getByRole('button',{name,exact:true}).click()
const field=(page,name)=>page.getByLabel(name,{exact:true})
const set=async(page,name,value)=>{
  await field(page,name).fill(String(value))
  await field(page,name).press('Tab')
}
let link,original
const teacher=await chromium.launch({channel:'chrome'})
try {
  const page=await teacher.newPage()
  await page.goto(url)
  await set(page,'Tempo',60)
  await click(page,'Fret range')
  await set(page,'First fret',5)
  await set(page,'Last fret',9)
  await click(page,'Close')
  await click(page,'Fretboard layers')
  await set(page,'Fade after loops · 0 off',2)
  await page.getByRole('switch',{name:'Thirds and sevenths only'}).click()
  await click(page,'Close')
  await click(page,'Share')
  const download=page.waitForEvent('download')
  await click(page,'Export JSON')
  await (await download).saveAs(path)
  original=JSON.parse(fs.readFileSync(path,'utf8'))
  expect(original.setup.bpm).toBe(60)
  expect(original.setup.study.fade).toBe(2)
  expect(original.setup.guides_only).toBe(true)
  expect(original.setup.demo).toBe(false)
  expect(original.setup.neck.lo).toBe(5)
  expect(original.setup.neck.hi).toBe(9)
  link=await field(page,'Exercise link').inputValue()
  expect(new URL(link).origin).toBe(new URL(url).origin)
} finally {await teacher.close()}
const results=[]
for(const engine of [chromium,firefox,webkit]){
  const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
  try {
   for(const channel of ['file','link']){
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.name))
    if(channel==='file'){
       await page.goto(url)
       await click(page,'Share')
       const choose=page.waitForEvent('filechooser')
       await click(page,'Import JSON')
       await (await choose).setFiles(path)
       await expect(page.getByRole('dialog')).toHaveCount(0)
    } else await page.goto(link)
    await expect(field(page,'Tempo')).toHaveValue('60')
    await expect(page.locator('.column')).toHaveCount(5)
    await expect(page.locator('.route span')).toHaveText(['F','F','E','E'])
    const frets=[]
    for(let i=0;i<4;i++){
      await page.locator('.bar').nth(i).click()
      frets.push(await page.locator('.cell:has(.target)').getAttribute('data-fret'))
    }
    expect(frets).toEqual(['6','6','5','5'])
    await click(page,'Fretboard layers')
    await expect(field(page,'Fade after loops · 0 off')).toHaveValue('2')
    await expect(page.getByRole('switch',{name:'Thirds and sevenths only'})).toHaveAttribute('aria-checked','true')
    await click(page,'Close')
    if(channel==='file'){
       await click(page,'Share')
       const dl=page.waitForEvent('download')
       await click(page,'Export JSON')
       const txt=fs.readFileSync(await (await dl).path(),'utf8')
       expect(JSON.parse(txt)).toEqual(original)
    }
    expect(errors).toEqual([])
    results.push({browser:engine.name(),version:browser.version(),channel,frets,tempo:60,fade:2,errors})
    await page.close()
   }
  } finally {await browser.close()}
}
fs.writeFileSync(dir+'/student.json',JSON.stringify(results,null,2)+'\n')
console.log('Validated',results.length,'isolated recipient sessions')
