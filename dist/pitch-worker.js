// The shipping Blood module also owns YIN. No raw samples reach the page.
self.onmessage=async({data:{link,rate}})=>{
  try {
    const {instance}=await WebAssembly.instantiateStreaming(fetch('./studio.wasm'))
    const w=instance.exports
    const ptr=w.blood_alloc(32768*4,16)
    const out=w.blood_alloc(32,16)
    link.onmessage=({data:{window,end}})=>{
      const count=window.length
      new Float32Array(w.memory.buffer,ptr,count).set(window)
      link.postMessage(window,[window.buffer])
      w.bw_detect(ptr,count,rate,out,4)
      const [hz,confidence,rms,recent]=new Float64Array(w.memory.buffer,out,4)
      self.postMessage({end,half:count/rate/2,hz,confidence,rms,recent})
    }
    self.postMessage('ready')
  } catch {self.postMessage('failed')}
}
