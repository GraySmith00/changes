import {download, openFile} from './files.js'

const keys=['changes.setup','changes.charts','changes.history','changes.other','changes.reflections']
const dateCode=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()

function calendar(notify) {
  const today=new Date()
  const recent=Array.from({length:28},(_,i)=>new Date(today.getFullYear(),today.getMonth(),today.getDate()-27+i,12))
  notify(15,0,JSON.stringify(recent.map(dateCode)))
  notify(15,4,String(recent[0].getDay()))
  const next=new Date(today.getFullYear(),today.getMonth(),today.getDate()+1)
  return setTimeout(()=>calendar(notify),Math.max(100,next-Date.now()+100))
}

function store(notify,key,data) {
  try {localStorage.setItem(key,data)}
  catch {notify(15,3,'')}
}

// Import only after validation in Blood and explicit confirmation. Roll back
// earlier writes on a quota failure. Never clear unrelated origin storage.
function replace(notify,backup) {
  const values=backup?[backup.personal,backup.charts,backup.history].map(x=>JSON.stringify(x)):[]
  if(backup?.other) values.push(JSON.stringify(backup.other))
  let old
  try {
    old=keys.map(k=>localStorage.getItem(k))
    keys.forEach(k=>localStorage.removeItem(k))
    values.forEach((v,i)=>localStorage.setItem(keys[i],v))
    location.replace(location.pathname)
  } catch {
    if(old) {
      try {
        keys.forEach(k=>localStorage.removeItem(k))
        old.forEach((v,i)=>{if(v!==null) localStorage.setItem(keys[i],v)})
      } catch {}
    }
    notify(15,3,'')
  }
}

export function hydrateLocal(notify) {
  calendar(notify)
  try {
    const other=localStorage.getItem(keys[3])
    if(other&&other.length<=32768) notify(15,9,other)
    const data=localStorage.getItem(keys[2])
    if(data) notify(15,1,data.length<=2097152?data:'?')
  } catch {notify(15,3,'')}
  addEventListener('pagehide',()=>notify(15,8,''))
}

export function dataIO(op,arg,notify) {
  switch(op){
    case 'save': store(notify,keys[0],arg);break
    case 'other': store(notify,keys[3],arg);break
    case 'history': store(notify,keys[2],arg);break
    case 'backup': download(arg,'changes-backup.json');break
    case 'restore': openFile(notify,15,4194304,2);break
    case 'reset': replace(notify,null);break
    case 'replace': replace(notify,JSON.parse(arg));break
  }
}
