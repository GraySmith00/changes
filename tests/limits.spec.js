import {test,expect} from '@playwright/test'
import fs from 'node:fs'

const press=(p,name)=>p.getByRole('button',{name,exact:true}).click()
const field=(p,name)=>p.getByLabel(name,{exact:true})

test('large split chart round trip and oversized link fallback',async({page,browserName})=>{
 test.setTimeout(90000)
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto('/')
 await press(page,'Edit chart')
 const dense='| '+Array.from({length:64},(_,i)=>i%2?'A♭maj13/G♭ B♭maj13/A♭':'D♭maj13/C♭ E♭maj13/D♭').join(' | ')+' |'
 await field(page,'Chord sequence').fill(dense)
 await expect(page.locator('.edit-row')).toHaveCount(128)
 const duration=await page.evaluate(()=>{
    const t=performance.now()
    Array.from(document.querySelectorAll('.drawer button')).find(el=>el.textContent==='Use chart').click()
    return performance.now()-t
 })
 await expect(page.locator('.bar')).toHaveCount(128)
 await page.locator('.bar').last().click()
 await expect(page.locator('h1')).toHaveText('B♭maj13/A♭')
 await press(page,'Share')
 await expect(page.getByRole('dialog')).toContainText(/long chart|too long|too large|long for|too big/i)
 const dl=page.waitForEvent('download')
 await press(page,'Export JSON')
 const file=await (await dl).path()
 const text=fs.readFileSync(file,'utf8')
 const chart=JSON.parse(text)
 expect(chart.last).toBe(127)
 await press(page,'Close')
 await page.reload()
 await expect(page.locator('.bar')).toHaveCount(128)
 await expect(page.locator('.marker.target')).toHaveCount(1)
 if(process.env.EVIDENCE) fs.writeFileSync(process.env.EVIDENCE+'/limits-'+browserName+'.json',JSON.stringify({changes:128,bytes:Buffer.byteLength(text),duration},null,2))
 console.log(browserName,JSON.stringify({duration,bytes:Buffer.byteLength(text)}))
 expect(errors).toEqual([])
})
