// File, clipboard and URL capabilities. The document schema and chart
// validation live in Blood. The URL envelope is restricted to public fields.
export function hydrateCharts(notify){
  try {
    const book=localStorage.getItem('changes.charts')
    if(book) notify(10,0,book.length<=2097152?book:'?')
  } catch {}
  if(!location.search) return
  const params=new URLSearchParams(location.search)
  const allowed=['v','p','key','bpm','mode','line','meter','capo','d']
  const ok=location.search.length<=6000 && [...params.keys()].every(k=>allowed.includes(k)&&params.getAll(k).length===1)
  notify(13,0,ok?JSON.stringify(Object.fromEntries(params)):'?')
}
export function download(body,name){
  const blob=new Blob([body],{type:'application/json'})
  const a=document.createElement('a')
  const url=URL.createObjectURL(blob)
  a.href=url
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export function openFile(notify,kind,limit,id=0){
  const input=document.createElement('input')
  input.type='file'
  input.accept='application/json,.json'
  input.onchange=async()=>{
    const file=input.files[0]
    if(!file) return
    if(file.size>limit) return notify(7,0,'File exceeds the size limit.')
    try { notify(kind,id,await file.text()) }
    catch { notify(7,0,'Cannot read this file.') }
  }
  input.click()
}
export function chartIO(op,arg,notify){
  switch(op){
    case 'book':
      try {localStorage.setItem('changes.charts',arg)}
      catch {notify(7,0,'Chart storage failed. Export JSON to keep this exercise.')}
      break
    case 'download': download(arg,'changes-exercise.json');break
    case 'import': openFile(notify,12,32768);break
    case 'personal': location.assign(location.pathname);break
    case 'link': {
      const [key,mode,meter,...rest]=arg.split(' ')
      const data=rest.join(' ')
      const a=JSON.parse(data).setup
      const url=new URL(location.pathname,location.origin)
      url.search=new URLSearchParams({v:1,p:a.preset,key,bpm:a.bpm,mode,line:a.line,meter,capo:a.neck.capo,d:data})
      notify(11,0,url.href.length>5500?'':url.href)
      break
    }
  }
}
export async function copyLink(notify){
  const input=document.querySelector('[name="link"]')
  if(!input) return
  input.select()
  try {
    await navigator.clipboard.writeText(input.value)
    notify(7,0,'Link copied.')
  } catch {notify(7,0,'Link selected. Use your device’s Copy command.')}
}
