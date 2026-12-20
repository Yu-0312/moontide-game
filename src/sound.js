// Moonharbor • two short, original scores. The first five numbers in each
// measure voice the chord from the bass up, then come the eighth-note cues.
const day = [
  [38,57,61,64,66,   0,69,71, 73, 0,69],
  [35,54,57,62,66,  66, 0,62,  0, 0, 0],
  [31,55,59,62,64,   0,62,66, 69, 0,71],
  [33,55,57,61,64,  64, 0, 0, 61,62,64],
  [42,54,57,62,66,  66, 0,69, 73, 0,76],
  [35,54,57,62,66,  74, 0, 0, 71, 0, 0],
  [40,55,59,62,66,  69,66,64, 62, 0, 0],
  [33,52,55,61,64,   0, 0, 0,  0,64,66],
  [31,55,59,62,66,  71, 0, 0, 74, 0,71],
  [33,57,61,64,69,  73, 0,69,  0, 0, 0],
  [42,54,57,62,66,   0,64,66, 69, 0,64],
  [35,54,57,62,66,  62, 0, 0,  0, 0, 0],
  [40,55,59,62,66,   0,59,62, 66, 0,69],
  [33,55,57,61,64,  67, 0,64, 61, 0, 0],
  [38,54,57,62,66,  62, 0, 0,  0, 0, 0],
  [38,54,57,59,64,   0, 0, 0,  0, 0, 0]
]
const night = [
  [35,54,59,62,66,  71, 0, 0,66, 0,69,71, 0],
  [31,55,59,62,66,  74,73, 0,71, 0, 0, 0, 0],
  [40,55,59,62,64,  67, 0, 0,64, 0,66,67, 0],
  [42,54,58,61,64,  66, 0,61, 0, 0, 0,64,66],
  [35,54,59,62,66,  71, 0, 0,66, 0,69,71, 0],
  [33,52,57,61,64,  76,74, 0,73, 0, 0, 0, 0],
  [31,55,59,62,66,  71, 0, 0,74, 0, 0,69, 0],
  [42,54,58,61,64,  70, 0, 0, 0, 0, 0, 0, 0]
]
const notes = {
  tap:[76], gather:[78,83], sell:[81,86,90], eat:[71,78], bank:[69,74,78],
  upgrade:[74,78,81,85,86], lose:[71,66,62,59], win:[74,78,81,83,85,86,90],
  wave:[59,66,70], bell:[81,86], cook:[62,69,74]
}

export class Sound {
  constructor() {
    this.on = this.night = false
    this.last = {}
    this.visibility = () => this.sync()
  }

  set(on) {
    this.on = !!on
    if (on && !this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext
      if (!Context) return
      let c
      try { c = new Context() } catch { return }
      this.ctx = c
      this.out = c.createGain()
      this.out.gain.value = 0
      this.out.connect(c.destination)
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate)
      const data = this.noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      document.addEventListener('visibilitychange', this.visibility)
    }
    this.sync()
  }

  sync() {
    const c = this.ctx
    if (!c) return
    clearTimeout(this.muteTimer)
    const play = this.on && !document.hidden
    this.out.gain.setTargetAtTime(play ? .49 : 0, c.currentTime, .018)
    if (play) {
      if (c.state !== 'running') c.resume().catch(() => {})
      if (!this.timer) {
        this.fill()
        this.timer = setInterval(() => this.fill(), 70)
      }
    } else {
      clearInterval(this.timer)
      this.timer = null
      this.muteTimer = setTimeout(() => c.suspend().catch(() => {}), 110)
    }
  }

  music(night) {
    if (this.night === !!night) return
    this.night = !!night
    this.next = null
  }

  // A quiet attack and an exponential tail keep short notes free of clicks.
  voice(bus, t, hz, len, volume, shape = 'sine', end = hz, attack = .009) {
    const c = this.ctx, g = c.createGain()
    let s
    if (shape === 'noise') {
      s = c.createBufferSource()
      s.buffer = this.noise
      const f = c.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.setValueAtTime(hz, t)
      f.frequency.exponentialRampToValueAtTime(end, t + len)
      s.connect(f)
      f.connect(g)
    } else {
      s = c.createOscillator()
      s.type = shape
      s.frequency.setValueAtTime(hz, t)
      s.frequency.exponentialRampToValueAtTime(end, t + len)
      s.connect(g)
    }
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(volume, t + attack)
    g.gain.exponentialRampToValueAtTime(.00005, t + len)
    g.connect(bus)
    s.start(t)
    s.stop(t + len + .01)
  }

  fill() {
    const c = this.ctx, now = c.currentTime
    const dark = this.night, score = dark ? night : day
    const size = dark ? 8 : 6, step = dark ? 30/123 : 20/75
    if (this.next == null) {
      if (this.band) this.band.gain.setTargetAtTime(0, now, .055)
      this.band = c.createGain()
      this.band.connect(this.out)
      this.next = now + .15
      this.index = 0
    }
    if (this.next < now) this.next = now + .01
    while (this.next < now + .23) {
      const i = this.index % size, bar = Math.floor(this.index / size)
      const row = score[bar % score.length]
      const t = this.next
      const note = (midi, len, vol, type = 'triangle', delay = 0) =>
        this.voice(this.band, t + delay, 440 * 2 ** ((midi - 69)/12), len, vol, type)
      if (i === 0 || i === (dark ? 4 : 3))
        note(row[0] + (i === 0 ? 0 : 12), dark ? .54 : .85, i === 0 ? .103 : .054, 'sine')
      const tone = (dark ? [1,3,2,3,1,4,3,2] : [0,1,3,2,4,0])[i]
      if (tone) note(row[tone], dark ? .25 : .62, dark ? .035 : .028)
      if (dark && i % 2)
        this.voice(this.band, t, 4700, .095, .017, 'noise', 3200)
      const melody = row[5 + i]
      if (melody && bar % (score.length * 2) < score.length * 1.5) {
        note(melody, dark ? .49 : .85, .071, 'sine')
        note(melody + 12, .14, .013, 'sine')
        note(melody, .46, .013, 'sine', step * 1.5)
      }
      this.index++
      this.next += step
    }
  }

  sfx(key) {
    if (!this.on || !this.ctx || document.hidden) return
    const t = this.ctx.currentTime
    if (t - this.last[key] < .065) return
    this.last[key] = t
    const v = (hz, end, len, volume, shape = 'sine', offset = 0) =>
      this.voice(this.out, t + offset, hz, len, volume, shape, end, .005)
    if (key === 'slash') v(700, 3900, .17, .16, 'noise')
    if (key === 'dash') v(1500, 280, .28, .16, 'noise')
    if (key === 'hit' || key === 'hurt') {
      v(230, 58, .21, .22, 'triangle')
      v(1300, 230, .16, .26, 'noise')
      if (key === 'hurt') v(370, 110, .36, .15, 'triangle', .04)
    }
    if (key === 'cook' || key === 'eat') v(3100, 900, .63, .087, 'noise')
    const long = ['bell', 'win', 'lose', 'wave'].includes(key)
    notes[key]?.forEach((n, i) => {
      const hz = 440 * 2 ** ((n-69)/12)
      const delay = i * (long ? .16 : .073)
      v(hz, hz, long ? 1.16 : key === 'tap' ? .08 : .36, key === 'tap' ? .08 : .135, 'sine', delay)
      if (long) v(hz*2.01, hz*2.01, .52, .031, 'sine', delay)
    })
  }
}
