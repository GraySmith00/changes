// Browser synthesis and routing only. Blood supplies the voice, pitch,
// velocity, channel, onset and duration of every note, including the click.
export class Rack {
  constructor(ctx) {
    this.ctx = ctx
    // Reserve 12 dB at the shaper input for simultaneous audition and
    // ensemble peaks. Gain is exactly linear up to 0.75, then approaches
    // 0.95 smoothly. There is no lookahead delay on the practice clock.
    this.level = ctx.createGain()
    this.level.gain.value = .65/4
    this.master = ctx.createWaveShaper()
    const curve = new Float32Array(16385)
    for(let i=0;i<curve.length;i++){
      const x=i/2048-4
      const amplitude=Math.abs(x)
      curve[i]=amplitude<=.75 ? x : Math.sign(x)*(.75+.2*Math.tanh((amplitude-.75)/.2))
    }
    this.master.curve=curve
    this.level.connect(this.master).connect(ctx.destination)
    this.bus = Array.from({length:6}, () => {
      const node = ctx.createGain()
      node.connect(this.level)
      return node
    })
    this.live = new Set()
    this.noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    const noise=this.noise.getChannelData(0)
    let seed=127
    for(let i=0;i<noise.length;i++){
      seed=seed*16807%2147483647
      noise[i]=2*seed/2147483647-1
    }
    this.waves = [
      [0,1,.23,.085,.048,.021,.008,.003],
      [0,1,.32,.11,.025,.01],
      [0,1,.55,.29,.17,.09,.045,.025,.015],
      [0,1,.28,.13],
      [0,1,.42,.17,.08,.091,.069,.012,.034,.008,.015]
    ].map(spectrum=>ctx.createPeriodicWave(new Float32Array(spectrum.length),new Float32Array(spectrum)))
  }

  mix({levels,muted}) {
    const now=this.ctx.currentTime
    ;[...this.bus,this.level].forEach((node,i)=>{
      const target=(muted & (1<<i))?0:levels[i]/(node===this.level ? 400 : 100)
      node.gain.cancelScheduledValues(now)
      node.gain.setTargetAtTime(target,now,.005)
    })
  }

  percussion(voice,hz,v,start,t) {
    const ctx=this.ctx, kick=voice===5
    const duration=[.31,.17,.063,.51][voice-5]
    const amp=ctx.createGain(), gate=ctx.createGain()
    const osc=kick?ctx.createOscillator():ctx.createBufferSource()
    if(kick) {
      osc.frequency.setValueAtTime(hz*2.8,start)
      osc.frequency.exponentialRampToValueAtTime(hz,start+.06)
      osc.connect(amp)
    } else {
      osc.buffer=this.noise
      const filter=ctx.createBiquadFilter()
      filter.type=voice===6?'bandpass':'highpass'
      filter.frequency.value=voice===6?2100:voice===8?4900:hz
      filter.Q.value=voice===8?2.2:.65
      osc.connect(filter).connect(amp)
    }
    const level=[.38,.27,.14,.135][voice-5]*v
    amp.gain.setValueAtTime(0,start)
    amp.gain.linearRampToValueAtTime(level,start+.002)
    amp.gain.exponentialRampToValueAtTime(.00001,start+duration)
    amp.connect(gate).connect(this.bus[2])
    const item={t,amp,osc,gate,part:2}
    this.live.add(item)
    osc.onended=()=>{this.live.delete(item);osc.disconnect();amp.disconnect();gate.disconnect()}
    osc.start(start)
    osc.stop(start+duration+.004)
  }

  schedule({t,d,hz,v,voice,part}) {
    const ctx = this.ctx
    if(!Number.isFinite(hz) || t+d<=ctx.currentTime) return
    const start = Math.max(ctx.currentTime,t)
    if(voice>=5) return this.percussion(voice,hz,v,start,t)
    const end = Math.max(start+.035,t+d)
    const amp = ctx.createGain()
    const osc = ctx.createOscillator()
    const release = [.11,.075,.085,.025,.105][voice]
    const peak = [.145,.22,.19,.098,.153][voice]*v
    const tail = peak*(voice===2 ? .37 : voice===4 ? .07 : .22)
    const attack = [.006,.014,.005,.0015,.003][voice]
    osc.setPeriodicWave(this.waves[voice])
    osc.frequency.setValueAtTime(hz,start)
    if(voice===0) {
      // A short inharmonic tine strike gives way to the mellow body.
      // Frequency modulation is isolated to this one key's oscillator.
      const tine=ctx.createOscillator(),depth=ctx.createGain()
      tine.frequency.setValueAtTime(hz*6.987,start)
      depth.gain.setValueAtTime(hz*.94*v,start)
      depth.gain.exponentialRampToValueAtTime(.0001,start+.53)
      tine.connect(depth).connect(osc.frequency)
      tine.onended=()=>{tine.disconnect();depth.disconnect()}
      tine.start(start)
      tine.stop(start+.54)
    }
    amp.gain.setValueAtTime(0,start)
    amp.gain.linearRampToValueAtTime(peak,start+attack)
    if(voice===3) amp.gain.exponentialRampToValueAtTime(.00001,start+.055)
    else {
      const body = Math.min(end,start+.12)
      amp.gain.exponentialRampToValueAtTime(peak*.78,body)
      amp.gain.exponentialRampToValueAtTime(tail,end)
      amp.gain.exponentialRampToValueAtTime(.00001,end+release)
    }
    const gate = ctx.createGain()
    // Upper partials fall away sooner than the fundamental of a pluck.
    // The demonstration can sustain across chords without a second attack.
    let wood
    if(voice===2||voice===4){
      wood=ctx.createBiquadFilter()
      wood.type='lowpass'
      wood.Q.value=-3
      wood.frequency.setValueAtTime(Math.min(ctx.sampleRate*.44,10*hz+650),start)
      wood.frequency.exponentialRampToValueAtTime(Math.min(ctx.sampleRate*.43,1.92*hz+150),start+(voice===2 ? .85 : .21))
      osc.connect(wood).connect(amp)
    } else osc.connect(amp)
    amp.connect(gate).connect(this.bus[part])
    const item={osc,amp,gate,t,part,voice,end,release,anchor:Math.min(end,start+.12),
      body:peak*.78,tail}
    this.live.add(item)
    osc.onended=()=>{
      osc.disconnect()
      wood?.disconnect()
      amp.disconnect()
      gate.disconnect()
      this.live.delete(item)
    }
    osc.start(start)
    osc.stop(end+release+.003)
  }

  tempo(time,ratio) {
    this.cancel(time)
    for(const note of this.live) {
      if(note.voice===undefined || note.voice===3 || note.part===5 || note.end<=time) continue
      const {amp,osc,anchor,body,tail,end,release}=note
      const cut=Math.max(anchor,time)
      const value=anchor<end ? body*(tail/body)**((cut-anchor)/(end-anchor)) : tail
      // Recreate the existing ramp up to the boundary. This works without
      // cancelAndHoldAtTime and does not re-attack a held guide tone.
      amp.gain.cancelScheduledValues(cut+1e-7)
      if(cut>anchor) amp.gain.exponentialRampToValueAtTime(value,cut)
      note.anchor=cut
      note.body=value
      note.end=Math.max(cut+.001,time+(end-time)*ratio)
      amp.gain.exponentialRampToValueAtTime(tail,note.end)
      amp.gain.exponentialRampToValueAtTime(.00001,note.end+release)
      osc.stop(note.end+release+.003)
    }
  }

  cancel(after=0,mask=63) {
    const now=this.ctx.currentTime
    for(const note of this.live) {
      if(note.t<after-1e-7 || !(mask & (1<<note.part))) continue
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
  let ctx,rack,mix,gen=0,raf=0
  const worker=new Worker('./tick.js')
  worker.onmessage=({data})=>{
    if(data===gen && gen) notify(2,gen,String(ctx.currentTime))
  }

  function unlock() {
    if(!ctx || ctx.state==='closed') {
      ctx=new AudioContext({latencyHint:'interactive'})
      rack=new Rack(ctx)
      if(mix) rack.mix(mix)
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
  function stop(reset=true) {
    gen=0
    cancelAnimationFrame(raf)
    worker.postMessage(0)
    rack?.cancel()
    if(reset) document.querySelector('.head')?.style.setProperty('--pos','0%')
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
  const send=(op,args)=>{
    switch(op){
      case 'start': start(+args);break
      case 'stop': stop();break
      case 'pause': stop(false);break
      case 'mix': mix=JSON.parse(args);rack?.mix(mix);break
      case 'audio': for(const e of JSON.parse(args)) rack.schedule(e);break
      case 'replace-parts': rack?.cancel(0,+args);break
      case 'trim': rack?.cancel(+args,31);break
      case 'cut': rack?.tempo(...args.split(' ').map(Number));break
      case 'preview':
        try {
          const chord=JSON.parse(args)
          unlock().then(()=>{
            const time=ctx.currentTime+.01
            for(const e of chord) rack.schedule({...e,t:time+e.t})
          }).catch(()=>notify(7,0,'Tap Listen to retry audio.'))
        } catch {notify(7,0,'Audio could not start. Tap Listen to retry.')}
        break
      case 'note':
        try {
          unlock().then(()=>rack.schedule({t:ctx.currentTime,d:.95,hz:+args,v:1,voice:2,part:5}))
            .catch(()=>notify(7,0,'Tap a note to retry audio.'))
        } catch {notify(7,0,'Audio could not start. Tap a note to retry.')}
        break
    }
  }
  send.context=async()=>{await unlock();return ctx}
  return send
}
