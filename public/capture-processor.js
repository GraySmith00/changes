// Silent capture node. A small transferable buffer pool avoids waiting on
// the worker. Late frames can drop, audio playback cannot wait for analysis.
class CaptureWindow extends AudioWorkletProcessor {
  constructor() {
    super()
    this.size=Math.min(32768,Math.round(sampleRate*.085))
    this.hop=Math.round(sampleRate*.020)
    this.ring=new Float32Array(this.size)
    this.at=0
    this.since=0
    this.full=false
    this.pool=Array.from({length:3},()=>new Float32Array(this.size))
    this.port.onmessage=({data})=>{
      this.link=data
      this.link.onmessage=({data})=>this.pool.push(data)
    }
  }
  process(inputs,outputs) {
    // Firefox may omit the entire channel for digital silence.
    const src=inputs[0]?.[0]||outputs[0]?.[0]
    if(!src) return true
    for(let i=0;i<src.length;i++){
      this.ring[this.at++]=src[i]
      if(this.at===this.size) {this.at=0;this.full=true}
    }
    this.since+=src.length
    if(this.full && this.since>=this.hop && this.link && this.pool.length) {
      this.since%=this.hop
      const window=this.pool.pop()
      for(let i=0,j=this.at;i<this.size;i++){
        window[i]=this.ring[j++]
        if(j===this.size) j=0
      }
      this.link.postMessage({window,end:currentTime+src.length/sampleRate},[window.buffer])
    }
    return true
  }
}
registerProcessor('changes-capture',CaptureWindow)
