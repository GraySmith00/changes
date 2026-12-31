// Request capture in response to a distinct user action only. Device IDs
// live in this closure until disable. No microphone audio is monitored.
export function inputHost(notify,context) {
  let serial=0,stream,node,source,worker,devices=[],audio,loaded,heartbeat
  const dispatch=(id,raw='')=>notify(16,id,raw)
  const stopTracks=media=>media?.getTracks().forEach(t=>{t.onended=null;t.stop()})
  function dispose(keep=false) {
    ++serial
    clearInterval(heartbeat)
    stopTracks(stream)
    if(node){node.onprocessorerror=null;node.disconnect();node.port.close()}
    source?.disconnect()
    worker?.terminate()
    stream=node=source=worker=undefined
    if(!keep) devices=[]
    navigator.mediaDevices?.removeEventListener?.('devicechange',refresh)
    audio?.removeEventListener('statechange',interrupted)
  }
  function fail(message){dispose();dispatch(2,message)}
  function interrupted(){
    if(audio?.state!=='running') fail('Audio input was interrupted. Enable it again when you’re ready.')
  }
  async function refresh(){
    const ticket=serial
    let choices=[]
    try {
      choices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput').slice(0,24)
    } catch {}
    if(ticket!==serial||!stream) return
    devices=choices
    const names=devices.map((d,i)=>(d.label||('Input '+(i+1))).slice(0,100))
    dispatch(1,JSON.stringify(['Default input',...names]))
  }
  async function enable(index) {
    const id=devices[index-1]?.deviceId
    dispose(true)
    const ticket=serial
    if(!isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode){
      fail('Input needs a secure page and Web Audio capture support. Manual practice is available.')
      return
    }
    const options={echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}
    if(id) options.deviceId={exact:id}
    let acquired
    try {
      // Both requests start in the enabling gesture.
      const unlocked=context()
      const recording=navigator.mediaDevices.getUserMedia({audio:options,video:false}).then(media=>{
        if(ticket!==serial) {stopTracks(media);return}
        acquired=stream=media
        return media
      })
      const [ctx,media]=await Promise.all([unlocked,recording])
      if(ticket!==serial||!media) {stopTracks(media);return}
      audio=ctx
      if(!ctx.audioWorklet) throw Error('worklet')
      if(loaded!==ctx) {
        await ctx.audioWorklet.addModule('./capture-processor.js')
        loaded=ctx
      }
      if(ticket!==serial) return
      media.getAudioTracks()[0].onended=()=>fail('Input disconnected. Reconnect your device, then try again.')
      audio.addEventListener('statechange',interrupted)
      source=ctx.createMediaStreamSource(media)
      node=new AudioWorkletNode(ctx,'changes-capture',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]})
      node.onprocessorerror=()=>fail('Input processing stopped. Try enabling input again.')
      worker=new Worker('./pitch-worker.js')
      const link=new MessageChannel()
      worker.onerror=()=>fail('Pitch analysis is unavailable. You can keep practicing manually.')
      let last=ctx.currentTime
      worker.onmessage=({data})=>{
        if(ticket!==serial) return
        if(data==='failed') {fail('Pitch analysis could not load. Reload with a connection.');return}
        if(data==='ready'){
          source.connect(node).connect(ctx.destination)
          // A disconnected or digitally silent source may provide no
          // blocks at all. Report clock progress without inventing samples.
          heartbeat=setInterval(()=>{
            const now=ctx.currentTime
            if(ticket===serial && now-last>.20) dispatch(6,String(now-(ctx.outputLatency||ctx.baseLatency||0)))
          },200)
          navigator.mediaDevices.addEventListener?.('devicechange',refresh)
          refresh()
          return
        }
        last=ctx.currentTime
        data.end-=ctx.outputLatency||ctx.baseLatency||0
        dispatch(0,JSON.stringify(data))
      }
      node.port.postMessage(link.port1,[link.port1])
      worker.postMessage({link:link.port2,rate:ctx.sampleRate},[link.port2])
    } catch(error){
      stopTracks(acquired)
      if(ticket!==serial) return
      fail(error.name==='NotAllowedError'?'Permission denied. Allow the microphone in site settings, then try again.':
        error.name==='NotFoundError'?'No input device found. Connect an input and try again.':
        'Could not start input. Check your device and browser settings, then try again.')
    }
  }
  function exit(){
    if(stream || devices.length || pending) {dispose();pending=false;dispatch(3)}
  }
  let pending=false
  addEventListener('pagehide',exit)
  document.addEventListener('visibilitychange',()=>{if(document.hidden) exit()})
  return (op,arg)=>{
    if(op==='capture') {
      pending=true
      enable(Number(arg)).finally(()=>{pending=false})
    } else if(op==='calibrate'&&audio) {
      dispatch(5,String(audio.currentTime))
    } else if(op==='disable') {pending=false;dispose()}
  }
}
