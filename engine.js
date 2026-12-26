// One persistent Web Audio graph. Levels leave headroom for the music bus.
export function createEngine(ctx) {
  const clamp = n => Math.max(0, Math.min(1, n || 0))
  function gain(out, level = 0) {
    const node = ctx.createGain()
    node.gain.value = level
    node.connect(out)
    return node
  }
  function filter(out, type, hz, q) {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = hz
    node.Q.value = q
    node.connect(out)
    return node
  }
  function oscillator(out, hz) {
    const node = ctx.createOscillator()
    node.frequency.value = hz
    node.connect(out)
    return node
  }
  const master = gain(ctx.destination)
  const drivetrain = gain(master)
  const exhaust = gain(drivetrain, 1)
  const outlet = filter(exhaust, 'lowpass', 600, -2)
  const throat = filter(outlet, 'peaking', 180, 1.1)
  throat.gain.value = 3
  const motor = gain(throat)
  const intake = gain(filter(outlet, 'bandpass', 860, .9))

  // A four-stroke six-cylinder repeats every two crank revolutions. Unequal
  // pulses produce a quieter half-order rumble below the primary firing note.
  function bank(out, weights, delay) {
    const re = new Float32Array(65), im = new Float32Array(65)
    for (let n = 1; n < re.length; n++) {
      const amplitude = Math.exp(-n / 24) / Math.sqrt(n)
      weights.forEach((w, k) => {
        const phase = Math.PI * 2 * n * (k / 6 + delay)
        re[n] += w * Math.cos(phase) * amplitude
        im[n] += w * Math.sin(phase) * amplitude
      })
    }
    const osc = oscillator(out, 8)
    osc.setPeriodicWave(ctx.createPeriodicWave(re, im))
    osc.start()
    return osc
  }
  const crank = bank(motor, [1,.53,.92,.47,.85,.55], 0)
  const ports = bank(intake, [.32,1,.41,.7,.3,.96], .023)
  const transmission = gain(exhaust)
  const gears = oscillator(transmission, 300)
  gears.start()
  const flutter = oscillator(gain(ports.detune, 4), 9.7)
  flutter.start()

  const noise = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const channel = noise.getChannelData(c)
    for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
  }
  const tread = ctx.createBufferSource()
  tread.buffer = noise
  tread.loop = true
  tread.start()
  function hiss(out, hz, q) {
    const mix = gain(out)
    const band = filter(mix, 'bandpass', hz, q)
    tread.connect(band)
    return {level:mix.gain, hz:band.frequency}
  }
  const rumble = hiss(master, 150, .8)
  const wind = hiss(master, 490, .5)
  const spray = hiss(master, 3200, .9)
  const air = hiss(outlet, 580, 1.6)
  const brake = hiss(master, 1750, 3)
  const pan = ctx.createStereoPanner()
  pan.connect(master)
  const scrub = hiss(pan, 990, 11)
  const shift = hiss(drivetrain, 240, .7)
  const valve = hiss(drivetrain, 2050, 1.4)

  let evMode = false, active = false, priorRpm = 0, priorLoad = 0, lastShift = -1
  return (on, speedMps, rpm, load, braking, steer, wet, ev = false) => {
    const t = ctx.currentTime
    const glide = (param, value, tau = .045) => param.setTargetAtTime(value, t, tau)
    if (!on) {
      if (active) glide(master.gain, 0, .022)
      active = false
      return
    }
    const switched = evMode !== ev
    if (!active || switched) {
      evMode = ev
      glide(drivetrain.gain, ev ? 0 : 1, .015)
    }
    const revs = Math.min(10500, Math.max(800, rpm || 0))
    const power = clamp(load), rain = clamp(wet)
    const rolling = clamp(speedMps / 18)
    const speed = clamp(speedMps / 85)
    const corner = clamp(Math.abs(steer)) * rolling
    const high = clamp((revs - 900) / 7500)
    const upshift = priorRpm - revs > 780 && !braking && rolling > .35
    const lift = priorLoad - power > .5 && priorRpm > 3900
    if (!ev && !switched && active && t - lastShift > .26 && (upshift || lift)) {
      lastShift = t
      // Brief torque cut, transmission clunk and air bypass on throttle lift.
      glide(exhaust.gain, upshift ? .21 : .65, .009)
      exhaust.gain.setTargetAtTime(1, t + .065, .04)
      glide(shift.level, upshift ? .46 : .15, .004)
      shift.level.setTargetAtTime(0, t + .019, .036)
      glide(valve.level, .051 + high * .051, .008)
      valve.level.setTargetAtTime(0, t + .035, .063)
    }
    if (!active) glide(master.gain, 1, .035)
    const smooth = active ? .042 : .005
    glide(crank.frequency, revs/120, smooth)
    glide(ports.frequency, revs/120, smooth)
    glide(motor.gain, .065 + .068 * power + .021 * high)
    glide(intake.gain, .044 + .082 * power)
    glide(outlet.frequency, 480 + high*1170 + power*2100)
    glide(gears.frequency, 210 + speed * 950 + high * 270)
    glide(transmission.gain, rolling * (.001 + .004 * high))
    glide(air.hz, 340 + high*900)
    glide(air.level, .016 + power*.066)
    glide(tread.playbackRate, .77 + .58 * speed, .12)
    glide(rumble.level, rolling * (.057 + .098 * speed))
    glide(wind.level, .09 * speed ** 1.5)
    glide(spray.level, rain * (.01 + .084 * rolling))
    glide(brake.level, braking ? rolling * .075 : 0)
    glide(scrub.hz, 735 + 440*corner + speed*180)
    glide(scrub.level, corner ** 2 * (.072 + .18*speed) * (1-.48*rain))
    glide(pan.pan, -.55 * Math.sign(steer || 0) * corner)
    priorRpm = revs
    priorLoad = power
    active = true
  }
}
