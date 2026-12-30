import {score} from './road-music.js'
import Composer from './composer.js?worker&inline'
import {asset} from './assets.js'
import cues from './music-loops.json' with {type:'json'}

// Each row stores seconds per beat, level compensation and three matched
// [return point, exit point] pairs. All tracks share the same tempo.
const cache = new Map()
const history = new Map()
const pending = new Map()
const retryAt = new Map()
const audible = new Set()
let current, wanted, loading, request = 0

// Analyze the title theme once after decoding. Choose phrase-length cuts
// with similar low and high band energy through each two-beat overlap.
function titleCues(buffer) {
  const beat = 60 / 144
  const x = buffer.getChannelData(0), hop = Math.round(buffer.sampleRate * beat / 32)
  const bins = Math.floor(x.length / hop)
  const low = [], high = []
  let total = 0
  for (let i=0; i<bins; i++) {
    let bass = 0, treble = 0
    for (let j=i*hop+1; j<(i+1)*hop; j+=4) {
      bass += x[j] ** 2
      treble += (x[j]-x[j-1]) ** 2
    }
    total += bass
    low.push(Math.log(.01+bass))
    high.push(Math.log(.005+treble))
  }
  const edits = []
  for (const beats of [64,72,80]) {
    const lag = Math.round(beats * beat * buffer.sampleRate / hop)
    let best = Infinity, index = 0
    for (let i=Math.max(32*12,bins-lag-320); i<bins-lag-68; i++) {
      let diff = 0
      for (let j=i-32; j<i+32; j++) {
        diff += (low[j]-low[j+lag])**2 + (high[j]-high[j+lag])**2
      }
      if (diff<best) { best=diff; index=i }
    }
    const start = index * hop / buffer.sampleRate
    edits.push([start,start+beats*beat,best])
  }
  edits.sort((a,b)=>a[2]-b[2])
  return [beat, Math.min(.67, .05/Math.sqrt(4*total/x.length)), edits]
}

const scores=new Map()
let accent
export function registerRoad(id,code){
  const music=score(code,id%2===1)
  scores.set(id,music)
  return music.name
}

async function percussion(){
  const response=await fetch(asset('beat.bin'))
  if(!response.ok)throw Error('Percussion unavailable')
  const data=new Int16Array(await response.arrayBuffer())
  return Float32Array.from(data,v=>v/32768)
}
// Keep synthesis off the driving thread. Drop obsolete renders on rapid skips.
let composing
function compose(id,ctx,kit){
  if(wanted!==id)return null
  return new Promise((resolve,reject)=>{
    const worker=new Composer()
    function finish(){
      worker.terminate()
      composing=null
    }
    composing=()=>{finish();resolve(null)}
    worker.onerror=e=>{finish();reject(Error(e.message))}
    worker.onmessage=({data:{left,right,rate}})=>{
      finish()
      const buffer=ctx.createBuffer(2,left.length,rate)
      buffer.copyToChannel(left,0)
      buffer.copyToChannel(right,1)
      resolve(buffer)
    }
    worker.postMessage({music:scores.get(id),kit})
  })
}
async function recording(id,ctx){
  if(scores.has(id)){
    accent??=percussion().catch(error=>{accent=null;throw error})
    return compose(id,ctx,await accent)
  }
  const response = await fetch(asset((id === -1 ? 'title' : id) + '.mp3'))
  if (!response.ok) throw new Error('Track unavailable: ' + id)
  const data = await ctx.decodeAudioData(await response.arrayBuffer())
  if (id === -1) cues[id] = titleCues(data)
  return data
}

async function bufferFor(id, ctx) {
  if (cache.has(id)) return cache.get(id)
  const data=await recording(id,ctx)
  if(!data)return null
  cache.set(id, data)
  if (cache.size > 3) cache.delete(cache.keys().next().value)
  return data
}

function begin(id, ctx, buffer) {
  const [beat, volume, edits] = scores.has(id)?[buffer.duration/128,.7,null]:cues[id]
  const now = ctx.currentTime
  // Wait for the outgoing beat before introducing the incoming track.
  const start = current && audible.size < 2
    ? current.origin + Math.ceil((now + .04 - current.origin) / current.beat) * current.beat
    : now + .04
  // Shorten any unfinished transition when quickly skipping tracks.
  for (const track of audible) if (track !== current) track.fade(now, .08)
  const blend = current ? beat * (audible.size > 1 ? 1 : 8) : .15
  current?.fade(start, blend)
  const bus = ctx.createGain()
  bus.connect(ctx.destination)
  bus.gain.value = 0
  bus.gain.setValueAtTime(0, start)
  bus.gain.linearRampToValueAtTime(volume, start + blend)
  const playing = new Set()
  const saved = history.get(id)
  let offset = saved?.offset || 0
  let seam = saved?.seam ?? 0
  let time = start
  let origin = start - offset
  let first = true
  let stopped = false
  let timer
  const state = {id, origin, beat, fade}
  audible.add(state)
  let silentAt = Infinity
  function loop(){
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=true
    source.connect(bus)
    const item={source,time,offset}
    playing.add(item)
    source.onended=()=>{playing.delete(item);audible.delete(state)}
    source.start(time,offset)
  }

  function schedule() {
    if (stopped) return
    // Schedule on the audio clock. The browser animation rate has no effect
    // on either the duration or the position of the two-beat overlap.
    if (time < ctx.currentTime - .1) time = ctx.currentTime + .03
    const [back, end] = edits[seam]
    const out = time + end - offset - beat
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.value = -.8
    const cutoff = filter.frequency
    const openHz = Math.min(20000,ctx.sampleRate/2)
    cutoff.setValueAtTime(first && !saved ? 850 : openHz, time)
    if (first && !saved) {
      // Open up the arrangement across the first two bars, once per track.
      cutoff.exponentialRampToValueAtTime(openHz, time + 8 * beat)
    } else if (seam === 2) {
      cutoff.setValueAtTime(openHz, out - 8 * beat)
      cutoff.exponentialRampToValueAtTime(3000, out - 4 * beat)
      cutoff.exponentialRampToValueAtTime(openHz, out)
    }
    source.connect(filter).connect(gain).connect(bus)
    gain.gain.setValueAtTime(first ? 1 : 0, time)
    if (!first) gain.gain.linearRampToValueAtTime(1, time + 2 * beat)
    gain.gain.setValueAtTime(1, out)
    gain.gain.linearRampToValueAtTime(0, out + 2 * beat)
    const item = {source, time, offset, seam}
    playing.add(item)
    source.onended = () => {
      playing.delete(item)
      if (stopped && !playing.size) audible.delete(state)
    }
    source.start(time, offset)
    source.stop(out + 2 * beat)
    first = false
    offset = back - beat
    time = out
    // Vary phrase lengths without using the same splice on consecutive passes.
    seam = (seam + 1 + Math.floor(Math.random() * (edits.length - 1))) % edits.length
    timer = setTimeout(schedule, Math.max(100, (time - ctx.currentTime - 5) * 1000))
  }

  function fade(when, duration) {
    if (when + duration >= silentAt) return
    const save = !stopped
    silentAt = when + duration
    stopped = true
    clearTimeout(timer)
    // Save position on departure. A returning daytime/nighttime track continues
    // from its body instead of repeatedly replaying the introduction.
    for (const item of playing) {
      if (save && item.time <= when) {
        const at = item.offset + when - item.time
        if(!edits){history.set(id,{offset:at%buffer.duration});continue}
        const [back, end] = edits[item.seam]
        const next = at > end - 10 * beat ? back : at
        history.set(id, {offset:next, seam:item.seam})
      }
      item.source.stop(when + duration + .02)
    }
    const param = bus.gain
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(when)
    else {
      const value = param.value
      param.cancelScheduledValues(when)
      param.setValueAtTime(value, when)
    }
    param.linearRampToValueAtTime(0, when + duration)
  }
  if(edits)schedule()
  else loop()
  current = state
}

export function soundtrack(id, dt, on, ctx) {
  if (!ctx) return
  const next = on ? id : undefined
  if (wanted !== next) {
    composing?.()
    wanted = next
    request++
    loading = undefined
  }
  if (!on) {
    if (current) for (const track of audible) track.fade(ctx.currentTime, .09)
    current = undefined
    return
  }
  const key = id
  if (current?.id === id || loading === id || ctx.currentTime < retryAt.get(key)) return
  const ticket = request
  loading = id
  // Only the last selection can start after a decode or render finishes.
  if (!pending.has(key)) {
    pending.set(key, bufferFor(key, ctx).finally(()=>pending.delete(key)))
  }
  pending.get(key).then(buffer => {
    if (buffer && request === ticket) begin(id, ctx, buffer)
  }).catch(error => {
    retryAt.set(key, ctx.currentTime + 4)
    console.warn('Music loading failed', error)
  }).finally(() => {
    if (request === ticket) loading = undefined
  })
}
