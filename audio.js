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

// Reuse the 12 day/night pairs as backing tracks for the extended road network.
// The original C1 day tracks are consecutive, unlike the other pairs.
const pairs = [[0,2],[1,3], ...Array.from({length:10}, (_,i)=>[4+i*2,5+i*2])]
function backing(id) {
  if (id < 24) return id
  const route = Math.floor((id - 24) / 2)
  return pairs[(route * 7 + Math.floor(route/12) * 5) % pairs.length][id % 2]
}

// Render a route's own 16-bar counter-melody and percussion into a second
// looping voice. Its phrase length is independent of the backing track edits.
// Integer frames per beat keep the loop in time even during long drives.
function routeVoice(ctx, id) {
  const route = Math.floor((id - 24) / 2), day = id % 2
  const rate = 24000, beat = 10000, length = beat * 64
  const buffer = ctx.createBuffer(1, length, rate)
  const samples = buffer.getChannelData(0)
  let seed = Math.imul(route+1, 0x9e3779b1)
  function random() {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) / 4294967296
  }
  // Same identity by day and night, with different register, voicing and fills.
  const motif = Array.from({length:8},()=>Math.floor(random()*5))
  motif[0] = route % 2 ? 3 : 0
  const rhythm = [0, 2+Math.floor(random()*3), 6, 8+Math.floor(random()*3),
    13, 16+Math.floor(random()*3), 22, 26+Math.floor(random()*4)]
  const scale = [0,3,5,7,10,12,15,17,19]
  const timbre = (route % 7) / 7
  const bank = scale.map(interval => {
    const hz = (day ? 369.994 : 184.997) * 2 ** (interval / 12)
    const voice = new Float32Array(beat*2)
    for (let i=0; i<voice.length; i++) {
      const t = i/rate, p = 2*Math.PI*hz*t
      const amp = Math.min(1,t*180) * Math.exp(-(day ? 9 : 6)*t)
      const overtones = (.18 + timbre*.4)*Math.sin(2*p) +
        (day ? .24 : .12)*Math.sin(3*p) + .11*Math.sin((4+timbre*.005)*p)
      voice[i] = amp * (Math.sin(p) + Math.exp(-12*t)*overtones)
    }
    return voice
  })
  function hit(voice, when, level) {
    const start = Math.round(when * beat)
    for (let i=0; i<voice.length; i++) samples[(start+i)%length] += level * voice[i]
  }
  const shaker = new Float32Array(2600)
  let last = 0
  for (let i=0; i<shaker.length; i++) {
    const noise = random()-.5
    shaker[i] = (noise-last)*Math.exp(-i/(day ? 530 : 930))
    last = noise
  }
  for (let phrase=0; phrase<8; phrase++) {
    for (let j=0; j<8; j++) {
      // Sparse statement, answer, breakdown, then octave variation.
      if (phrase===4 || (phrase===0 && j%2) || (phrase===7 && j>4)) continue
      let degree = motif[j]
      if (phrase%2 && j>3) degree = (motif[7-j]+2)%5
      if (phrase===6 && degree<4) degree+=5
      const voice = bank[degree]
      const at = phrase*8 + rhythm[j]/4
      hit(voice, at, j%2 ? .031 : .045)
      hit(voice, at+.75, day ? .009 : .014)
      hit(voice, at+1.5, .004)
    }
    for (let k=0; k<8; k++) {
      if (phrase!==4) hit(shaker,phrase*8+k+.5,.037+random()*.022)
      if ((k+route)%3===0) hit(shaker,phrase*8+k+.75,.024)
      if (phrase%2 && k>5) hit(shaker,phrase*8+k+.25,.032)
    }
  }
  return buffer
}

async function bufferFor(id, ctx) {
  if (cache.has(id)) return cache.get(id)
  const response = await fetch(asset((id === -1 ? 'title' : id) + '.mp3'))
  if (!response.ok) throw new Error('Track unavailable: ' + id)
  const data = await ctx.decodeAudioData(await response.arrayBuffer())
  if (id === -1) cues[id] = titleCues(data)
  cache.set(id, data)
  if (cache.size > 3) cache.delete(cache.keys().next().value)
  return data
}

function begin(id, ctx, buffer) {
  const [beat, volume, edits] = cues[backing(id)]
  const arrangement = id >= 24 ? routeVoice(ctx,id) : null
  const now = ctx.currentTime
  // Wait for the outgoing beat before introducing the incoming track.
  const start = current && audible.size < 2
    ? current.origin + Math.ceil((now + .04 - current.origin) / beat) * beat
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
  const state = {id, origin, fade}
  audible.add(state)
  let silentAt = Infinity
  let layer
  if (arrangement) {
    layer = ctx.createBufferSource()
    layer.buffer = arrangement
    layer.loop = true
    const level = ctx.createGain()
    level.gain.value = 1 / volume
    layer.connect(level).connect(bus)
    layer.start(start, saved?.phrase ?? 0)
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
        const [back, end] = edits[item.seam]
        const next = at > end - 10 * beat ? back : at
        history.set(id, {offset:next, seam:item.seam, phrase:arrangement ? next % arrangement.duration : 0})
      }
      item.source.stop(when + duration + .02)
    }
    layer?.stop(when + duration + .02)
    const param = bus.gain
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(when)
    else {
      const value = param.value
      param.cancelScheduledValues(when)
      param.setValueAtTime(value, when)
    }
    param.linearRampToValueAtTime(0, when + duration)
  }
  schedule()
  current = state
}

export function soundtrack(id, dt, on, ctx) {
  if (!ctx) return
  const next = on ? id : undefined
  if (wanted !== next) {
    wanted = next
    request++
    loading = undefined
  }
  if (!on) {
    if (current) for (const track of audible) track.fade(ctx.currentTime, .09)
    current = undefined
    return
  }
  const key = backing(id)
  if (current?.id === id || loading === id || ctx.currentTime < retryAt.get(key)) return
  const ticket = request
  loading = id
  // Multiple arrangements may share the same pending MP3. Only the most
  // recent selection may start playback after the asynchronous decode.
  if (!pending.has(key)) {
    pending.set(key, bufferFor(key, ctx).finally(()=>pending.delete(key)))
  }
  pending.get(key).then(buffer => {
    if (request === ticket) begin(id, ctx, buffer)
  }).catch(error => {
    retryAt.set(key, ctx.currentTime + 4)
    console.warn('Music loading failed', error)
  }).finally(() => {
    if (request === ticket) loading = undefined
  })
}
