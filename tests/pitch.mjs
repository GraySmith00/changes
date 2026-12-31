// Synthetic fixtures only. The unit under test is the shipping Wasm export.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const bytes=readFileSync('dist/studio.wasm')
const {instance}=await WebAssembly.instantiate(bytes)
const wasm=instance.exports
const input=wasm.blood_alloc(8192*4,16)
const out=wasm.blood_alloc(32,16)
const records=[]
let seed=64783
const random=()=>((seed=seed*16807%2147483647)/1073741824)-1
const sizes=[]
function sample({rate=48000,level=.15,midi=65,shift=0,noise=.002,second=.3,leak=0,vibrato=0,bend=0,attack=false,group}){
 const n=rate>=88200?8192:4096
 const block=new Float32Array(wasm.memory.buffer,input,n)
 const hz=440*2**((midi-69+shift/100)/12)
 let phase=.7
 for(let i=0;i<n;i++) {
    const t=i/rate
    const offset=vibrato*Math.sin(t*2*Math.PI*5.5)+bend*i/n
    phase+=2*Math.PI*hz*2**(offset/1200)/rate
    const env=attack?Math.min(1,t*33):1
    const reflected=leak?leak*(Math.sin(2*Math.PI*73.416*t)+.8*Math.sin(2*Math.PI*174.614*t)+.72*Math.sin(2*Math.PI*220*t)+.65*Math.sin(2*Math.PI*261.626*t)):0
    block[i]=env*level*(Math.sin(phase)+second*Math.sin(2*phase+.42)+.12*Math.sin(3*phase+.8)) + noise*random()+reflected
 }
 const before=performance.now()
 wasm.bw_detect(input,n,rate,out,4)
 sizes.push(performance.now()-before)
 const [detected,confidence,rms]=new Float64Array(wasm.memory.buffer,out,4)
 const expected=hz*2**((bend*.5+vibrato*Math.sin(n/rate*Math.PI*5.5))/1200)
 const voiced=detected>0&&confidence>=.85&&rms>=.004
 records.push({group,rate,midi,level,shift,detected,confidence,voiced,err:voiced&&level>0?Math.abs(1200*Math.log2(detected/expected)):null})
}
for(const rate of [44100,48000,96000]) for(let midi=38;midi<=88;midi++) {
 for(const level of [.009,.08,.55]) for(const shift of [-23,0,27]) sample({rate,level,midi,shift,noise:level*.02,group:'guitar'})
 for(const second of [1,2.6,4]) sample({rate,midi,second,group:'partial'})
 sample({rate,midi,attack:true,group:'attack'})
 sample({rate,midi,vibrato:20,group:'vibrato'})
 sample({rate,midi,bend:90,group:'bend'})
 sample({rate,midi,leak:.012,group:'quietBacking'})
 sample({rate,midi,leak:.095,group:'loudBacking'})
}
for(let i=0;i<32;i++){
 sample({level:0,noise:0,group:'silence'})
 sample({level:0,noise:.1,group:'noiseOnly'})
 sample({level:.001,noise:0,group:'underGate'})
 sample({level:0,noise:.002,leak:.03,group:'backingOnly'})
}
const quantile=(a,q)=>a.length?a.slice().sort((a,b)=>a-b)[Math.floor((a.length-1)*q)]:null
const summary={moduleBytes:bytes.length,frames:records.length,ms:{median:quantile(sizes,.5),p95:quantile(sizes,.95),max:Math.max(...sizes)},memoryBytes:wasm.memory.buffer.byteLength,groups:{}}
for(const group of new Set(records.map(r=>r.group))){
 const all=records.filter(r=>r.group===group)
 const voiced=all.filter(r=>r.voiced)
 const errors=voiced.filter(r=>r.err!==null).map(r=>r.err)
 summary.groups[group]={tested:all.length,accepted:voiced.length,within25c:errors.filter(e=>e<=25).length,medianCents:quantile(errors,.5),p95Cents:quantile(errors,.95),worstCents:errors.length?Math.max(...errors):null}
}
const destination=process.env.EVIDENCE||'test-results'
if(process.env.EVIDENCE) writeFileSync(destination+'/pitch.json',JSON.stringify(summary,null,2))
console.table(summary.groups)
console.log(summary.ms,summary.memoryBytes)
const g=summary.groups
assert.equal(g.guitar.tested,g.guitar.accepted)
assert(g.guitar.worstCents<8)
assert.equal(g.silence.accepted+g.noiseOnly.accepted+g.underGate.accepted,0)
for(const key of ['partial','attack','vibrato','bend','quietBacking'])
 assert.equal(g[key].within25c,g[key].tested,key+' accuracy')
assert.equal(g.loudBacking.accepted+g.backingOnly.accepted,0)
wasm.blood_free(input,8192*4)
wasm.blood_free(out,32)
