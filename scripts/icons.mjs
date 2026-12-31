// Rasterize the studio's own vector mark for the install manifest.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
const mark=readFileSync('public/mark.svg','utf8').replace('rx="9"','rx="0"')
const browser=await chromium.launch({channel:'chrome'})
try {
 const page=await browser.newPage()
 for(const n of [180,192,512]){
  await page.setViewportSize({width:n,height:n})
  await page.setContent('<style>body{margin:0;background:#181a1d;display:grid;place-items:center;height:100vh}svg{width:90%}</style>'+mark)
  await page.screenshot({path:'public/icon-'+n+'.png'})
 }
} finally {await browser.close()}
