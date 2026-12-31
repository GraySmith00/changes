import {mountWasm} from './blood-dom.js'
import {hydrateCharts,chartIO,copyLink} from './files.js'
import {hydrateLocal,dataIO} from './local.js'
import {installation,registerOffline} from './install.js'
import {inputHost} from './input.js'
import {audioHost} from './audio.js'

const root=document.getElementById('app')
const tooltip=document.getElementById('tooltip')
const notify=(...args)=>ui.notify(...args)
const sound=audioHost(notify)
const mic=inputHost(notify,sound.context)
let ui, saved='', storage=true, prior, dialog, panelId, bar
try { saved=localStorage.getItem('changes.setup')||'';if(saved.length>32768) saved='?' }
catch { storage=false }

root.addEventListener('bw-port',({detail})=>{
  const split=detail.indexOf(' ')
  const op=split<0?detail:detail.slice(0,split)
  const arg=detail.slice(split+1)
  switch(op){
    case 'frame': $('.head')?.style.setProperty('--pos',arg+'%');break
    case 'book':case 'download':case 'import':case 'link':case 'personal':
      chartIO(op,arg,notify);break
    case 'capture':case 'disable':case 'calibrate':mic(op,arg);break
    case 'update':case 'install': installation(op,notify);break
    case 'save':case 'other':case 'history':case 'backup':case 'restore':case 'reset':case 'replace':
      dataIO(op,arg,notify);break
    case 'tap': notify(6,Math.round(performance.now()),'');break
    default: sound(op,arg)
  }
})

root.addEventListener('click',e=>{if(e.target.closest('[data-copy-link]')) copyLink(notify)})
const $=s=>root.querySelector(s)
const click=label=>$('[aria-label="'+label+'"]')?.click()
// Keep the active measure clear of both fixed controls on compact layouts.
// Only move on a change of bar or when resuming, never on every note.
let lastLesson, lastMeasure, followingTab
function followTab(panel){
  const lesson=$('.tab-lesson')
  if(lesson?.dataset.solo!==lastLesson){
    lastLesson=lesson?.dataset.solo
    lastMeasure=null
    window.scrollTo(0,0)
  }
  if(!lesson||panel){followingTab=false;return}
  const measure=$('.tab-measure.active')
  const playing=lesson.dataset.follow==='on'
  if(measure&&((lastMeasure&&measure!==lastMeasure)||(playing&&!followingTab))){
    const header=$('.tab-header')
    const top=getComputedStyle(header).position==='sticky'?header.offsetHeight+6:6
    const bottom=$('.transport').getBoundingClientRect().top-6
    const r=measure.getBoundingClientRect()
    if(r.top<top||r.bottom>bottom) window.scrollBy(0,r.top-top)
  }
  lastMeasure=measure
  followingTab=playing
}
function afterPatch(){
  const panel=$('.drawer')
  if(panel!==dialog || panel?.dataset.panel!==panelId){
    if(panel && !dialog) prior=document.activeElement
    for(const el of root.querySelectorAll('.mast,.workspace,.transport')) el.inert=!!panel
    if(panel){
      panel.scrollTop=0
      panel.querySelector('button')?.focus({preventScroll:true})
    } else if(prior?.isConnected) prior.focus({preventScroll:true})
    dialog=panel
    panelId=panel?.dataset.panel
    tooltip.hidden=true
  }
  followTab(panel)
  const next=$('.bar.active')
  if(bar!==next && next) {
    bar=next
    const parent=next.parentElement
    const a=next.getBoundingClientRect(), b=parent.getBoundingClientRect()
    if(a.right>b.right+1 || a.left<b.left-1) parent.scrollLeft+=a.left-b.left-(b.width-a.width)/2
  }
}
const shortcuts={ArrowLeft:'Previous chord',ArrowRight:'Next chord',ArrowUp:'Faster',ArrowDown:'Slower',m:'Metronome',l:'Loop',t:'Tap tempo',f:'Focus view',Enter:'Restart'}
document.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.isComposing) return
  const t=event.target, k=event.key.length===1?event.key.toLowerCase():event.key
  if(k==='Escape'){
    if(dialog) click('Close')
    else if($('.focused')) click('Focus view')
    else t.blur?.()
    tooltip.hidden=true
    return
  }
  if(dialog && k==='Tab') {
    const items=dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea,select')
    const first=items[0],last=items[items.length-1]
    if(!dialog.contains(t) || event.shiftKey&&t===first || !event.shiftKey&&t===last) {
      event.preventDefault()
      ;(event.shiftKey?last:first)?.focus()
    }
    return
  }
  if(dialog || t.closest('input,select,textarea,[contenteditable="true"]')) return
  if(t.classList.contains('tab-fret') && (k==='ArrowRight'||k==='ArrowLeft')){
    const notes=[...root.querySelectorAll('.tab-fret')]
    notes[notes.indexOf(t)+(k==='ArrowRight'?1:-1)]?.focus()
    event.preventDefault()
    return
  }
  if(t.classList.contains('cell') && k.startsWith('Arrow')) {
    const s=+t.dataset.string+(k==='ArrowDown')-(k==='ArrowUp')
    const f=+t.dataset.fret+((k==='ArrowRight')-(k==='ArrowLeft'))*($('.lefty')?-1:1)
    $('.cell[data-string="'+s+'"][data-fret="'+f+'"]')?.focus()
    event.preventDefault()
    return
  }
  if((k===' '||k==='Enter')&&t.closest('button,a[href]')) return
  if(k===' '){event.preventDefault();if(!event.repeat) $('.play-btn')?.click()}
  else if(k==='h'&&!event.repeat) {
    if($('.tab-lesson')) click($('.chart-only')?'Learn':'Improvise')
    else $('.eyes')?.click()
  }
  else if((k==='n'||k==='v')&&!$('.tab-lesson')){event.preventDefault();if(!event.repeat) notify(8,k==='n'?1:2,'')}
  else if(shortcuts[k]) {event.preventDefault();click(shortcuts[k])}
})

function showTip(el) {
  if(!el?.dataset.detail) return
  const r=el.getBoundingClientRect()
  tooltip.textContent=el.dataset.detail
  tooltip.hidden=false
  const x=Math.min(innerWidth-tooltip.offsetWidth-10,Math.max(10,r.x+r.width/2-tooltip.offsetWidth/2))
  tooltip.style.left=x+'px'
  tooltip.style.top=(r.top>tooltip.offsetHeight+12?r.top-tooltip.offsetHeight-7:r.bottom+7)+'px'
}
let hover
function clearTip(){clearTimeout(hover);tooltip.hidden=true}
root.addEventListener('pointerover',e=>{
  const cell=e.target.closest('.cell')
  if(cell && e.pointerType==='mouse'){clearTip();hover=setTimeout(()=>showTip(cell),360)}
})
root.addEventListener('pointerout',clearTip)
root.addEventListener('pointerdown',e=>{
  clearTip()
  const cell=e.target.closest('.cell')
  if(cell && e.pointerType!=='mouse') hover=setTimeout(()=>showTip(cell),450)
})
root.addEventListener('pointerup',()=>clearTimeout(hover))
root.addEventListener('focusin',e=>{if(e.target.matches('.cell:focus-visible')) showTip(e.target)})
root.addEventListener('focusout',clearTip)
addEventListener('resize',()=>{clearTip();notify(5,innerWidth,'')})
try {
  ui=await mountWasm('./studio.wasm',root,{state:saved,initialOutCap:262144})
  const observer=new MutationObserver(afterPatch)
  observer.observe(root,{childList:true,attributes:true,subtree:true,attributeFilter:['class','data-panel','data-solo','data-follow']})
  notify(5,innerWidth,'')
  hydrateCharts(notify)
  hydrateLocal(notify)
  if(!storage) notify(15,3,'')
  afterPatch()
  performance.mark('changes-ready')
  registerOffline(notify)
} catch(error){
  root.textContent='Changes could not load. Reload with a connection to try again.'
  console.error(error)
}
