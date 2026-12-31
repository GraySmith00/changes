let prompt,registration,requested=false,report
addEventListener('beforeinstallprompt',event=>{
  event.preventDefault()
  prompt=event
  report?.(6,'1')
})
addEventListener('appinstalled',()=>{prompt=null;report?.(6,'2')})

export async function registerOffline(notify){
  report=(id,raw='')=>notify(15,id,raw)
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone) report(6,'2')
  else if(prompt) report(6,'1')
  if(!('serviceWorker' in navigator)||!isSecureContext) return report(5,'2')
  const manager=navigator.serviceWorker
  manager.addEventListener('controllerchange',()=>{
    if(requested) location.reload()
  })
  manager.addEventListener('message',({data})=>{
    if(data!=='close-other-tabs') return
    requested=false
    notify(7,0,'Close other Changes tabs before updating.')
  })
  try {
    registration=await manager.register('./sw.js',{scope:'./',updateViaCache:'none'})
    const watch=()=>{
      const worker=registration.installing
      if(!worker) return
      worker.addEventListener('statechange',()=>{
        if(worker.state==='installed' && manager.controller) report(7)
        if(worker.state==='redundant' && !registration.active) report(5,'2')
      })
    }
    if(registration.waiting && manager.controller) report(7)
    registration.addEventListener('updatefound',watch)
    watch()
    await manager.ready
    report(5,'1')
  } catch {report(5,'2')}
}
export async function installation(op,notify){
  if(op==='update') {
    if(!registration?.waiting) return notify(7,0,'Update no longer pending. Reload to check.')
    requested=true
    registration.waiting.postMessage('activate')
  } else if(prompt){
    const request=prompt
    prompt=null
    try {await request.prompt();const choice=await request.userChoice
      report(6,choice.outcome==='accepted'?'2':'0')
    } catch {report(6,'0')}
  }
}
