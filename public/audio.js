// Browser synthesis and routing only. Blood supplies the voice, pitch,
// velocity, channel, onset and duration of every note, including the click.
export class Rack {
  constructor(ctx) {
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = .65
    this.master.connect(ctx.destination)
    this.bus = Array.from({length:6}, () => {
      const node = ctx.createGain()
      node.connect(this.master)
      return node
    })
    this.live = new Set()
    this.waves = [
      [0,1,.28,.085,.053,.022,.008,.003],
      [0,1,.32,.11,.025,.01],
      [0,1,.55,.29,.17,.09,.045,.025,.015],
      [0,1,.28,.13]
    ].map(spectrum=>ctx.createPeriodicWave(new Float32Array(spectrum.length),new Float32Array(spectrum)))
  }

  schedule({t,d,hz,v,voice,part}) {
    const ctx = this.ctx
    if(!Number.isFinite(hz) || t+d<=ctx.currentTime) return
    const start = Math.max(ctx.currentTime,t)
    const end = Math.max(start+.035,t+d)
    const amp = ctx.createGain()
    const osc = ctx.createOscillator()
    const release = [.11,.075,.085,.025][voice]
    const peak = [.145,.22,.19,.076][voice]*v
    const attack = [.009,.014,.005,.0015][voice]
    osc.setPeriodicWave(this.waves[voice])
    osc.frequency.setValueAtTime(hz,start)
    amp.gain.setValueAtTime(0,start)
    amp.gain.linearRampToValueAtTime(peak,start+attack)
    if(voice===3) amp.gain.exponentialRampToValueAtTime(.00001,start+.042)
    else {
      const body = Math.min(end,start+.12)
      amp.gain.exponentialRampToValueAtTime(peak*.78,body)
      amp.gain.exponentialRampToValueAtTime(peak*(voice===2?.49:.22),end)
      amp.gain.exponentialRampToValueAtTime(.00001,end+release)
    }
    const gate = ctx.createGain()
    osc.connect(amp).connect(gate).connect(this.bus[part])
    const item={osc,amp,gate,t,part}
    this.live.add(item)
    osc.onended=()=>{
      osc.disconnect()
      amp.disconnect()
      gate.disconnect()
      this.live.delete(item)
    }
    osc.start(start)
    osc.stop(end+release+.003)
  }

  cancel(after=0) {
    const now=this.ctx.currentTime
    for(const note of this.live) {
      if(note.t<after-1e-7) continue
      const {gate,osc}=note
      gate.gain.cancelScheduledValues(now)
      gate.gain.setValueAtTime(note.t>now?0:1,now)
      gate.gain.linearRampToValueAtTime(0,now+.018)
      osc.stop(now+.019)
      this.live.delete(note)
    }
  }
}

export function audioHost(notify) {
  let ctx,rack,gen=0,raf=0
  const worker=new Worker('./tick.js')
  worker.onmessage=({data})=>{
    if(data===gen && gen) notify(2,gen,String(ctx.currentTime))
  }

  function unlock() {
    if(!ctx || ctx.state==='closed') {
      ctx=new AudioContext({latencyHint:'interactive'})
      rack=new Rack(ctx)
      ctx.onstatechange=()=>{
        if(gen && ctx.state!=='running') notify(4,gen,'')
      }
      ctx.addEventListener?.('sinkchange',()=>{if(gen) notify(4,gen,'')})
    }
    if(ctx.state!=='running') return ctx.resume()
    return Promise.resolve()
  }
  function draw() {
    if(!gen) return
    const latency=ctx.outputLatency||ctx.baseLatency||0
    notify(3,gen,String(ctx.currentTime-latency))
    if(gen) raf=requestAnimationFrame(draw)
  }
  function stop() {
    gen=0
    cancelAnimationFrame(raf)
    worker.postMessage(0)
    rack?.cancel()
    document.querySelector('.head')?.style.setProperty('--pos','0%')
  }
  async function start(id) {
    stop()
    gen=id
    try {
      await unlock()
      if(gen!==id) return
      if(ctx.state!=='running') throw Error('inactive')
      notify(1,id,String(ctx.currentTime))
      worker.postMessage(id)
      draw()
    } catch {
      if(gen===id) notify(4,id,'')
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && gen) notify(4,gen,'')
  })
  addEventListener('pagehide',()=>{if(gen) notify(4,gen,'');stop()})
  return (op,args)=>{
    switch(op){
      case 'start': start(+args);break
      case 'stop': stop();break
      case 'audio': for(const e of JSON.parse(args)) rack.schedule(e);break
      case 'cut': rack?.cancel(+args);break
      case 'note':
        try {
          unlock().then(()=>rack.schedule({t:ctx.currentTime,d:.95,hz:+args,v:1,voice:2,part:5}))
            .catch(()=>notify(7,0,'Tap a note to retry audio.'))
        } catch {notify(7,0,'Audio could not start. Tap a note to retry.')}
        break
    }
  }
}
