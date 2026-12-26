// 11C. Shares the site's FX context, gain, noise and stoppable sources.
;(() => {
  'use strict'
  const api = window.wlAudio, original = window.wlSound
  if (!api?.cue11 || !original || original.hasTravelCues) return

  const shown = () => !document.hidden && api.fx &&
    (!navigator.userActivation || navigator.userActivation.hasBeenActive)
  const soundAt = new Map()
  let until = 0, queue = 0, lastLayer = null
  function stopLayer() {
    if (!lastLayer) return
    const {ac, fade} = lastLayer
    lastLayer = null
    const now = ac.currentTime
    fade.gain.cancelScheduledValues(now)
    fade.gain.setValueAtTime(1, now)
    fade.gain.linearRampToValueAtTime(0, now + .02)
  }
  function reset() {
    clearTimeout(queue)
    queue = 0
    soundAt.clear()
    until = 0
    lastLayer = null // Original bus has already stopped all voices on hiding.
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset() })
  window.addEventListener('pagehide', reset)

  function cue(i, out, dial, local) {
    if (!shown()) return false
    const key = local ? 'local' : i + (out ? 'out' : 'in')
    const time = performance.now()
    if (time - (soundAt.get(key) ?? -Infinity) < (local ? 110 : 180)) return false
    return api.cue11((ac, bus, sources, noise) => {
      soundAt.set(key, time)
      stopLayer()
      const fade = ac.createGain(), pan = ac.createStereoPanner()
      fade.connect(pan).connect(bus)
      lastLayer = {ac, fade}
      const t = ac.currentTime + .004
      const span = local ? .48 : out ? .66 : dial ? 1 : .76
      const level = local ? .54 : out ? .72 : dial ? 1 : .87
      pan.pan.setValueAtTime(local ? 0 : out ? -.16 : dial ? .34 : -.24, t)
      pan.pan.linearRampToValueAtTime(out ? .23 : 0, t + .39*span)

      function note(start, duration, attack, gain, from, to = from, q = 0) {
        const at = t + start*span, end = at + duration*span
        const amp = ac.createGain()
        amp.connect(fade)
        amp.gain.setValueAtTime(0, at)
        amp.gain.linearRampToValueAtTime(gain*level, at + attack*span)
        amp.gain.exponentialRampToValueAtTime(.000015, end)
        let src, hz
        if (q) {
          src = ac.createBufferSource()
          src.buffer = noise
          const filter = ac.createBiquadFilter()
          filter.type = 'bandpass'
          filter.Q.value = q
          src.connect(filter).connect(amp)
          hz = filter.frequency
        } else {
          src = ac.createOscillator()
          hz = src.frequency
          src.connect(amp)
        }
        hz.setValueAtTime(from, at)
        hz.exponentialRampToValueAtTime(to, end)
        sources.add(src)
        src.onended = () => sources.delete(src)
        if (q) src.start(at, Math.random() * Math.max(0, noise.duration - duration))
        else src.start(at)
        src.stop(end + .002)
      }
      // A shared D / A tuning ties the three materials to the home ring.
      if (i === 0) {
        // Display rails: seated low transient followed by a short drive.
        note(0, .165, .006, .041, 256, 104)
        note(.006, .39, .066, .077, out ? 1730 : 410, out ? 358 : 2090, 1.32)
        note(.103, .32, .012, .026, out ? 440 : 588, out ? 293.66 : 587.33)
        note(.165, .22, .003, .014, out ? 588 : 880)
      } else if (i === 1) {
        // Book ribbon: two offset, differently filtered brushes of paper.
        note(0, .38, .046, .105, out ? 1380 : 540, out ? 425 : 2340, .79)
        note(.065, .21, .024, .039, 3300, 1390, 1.5)
        note(.116, .214, .026, .082, 1420, 409, .8)
        note(.19, .246, .01, .032, 325, 207)
        note(.195, .39, .02, .014, out ? 294 : 440)
      } else {
        // Focus lock: soft iris movement and two light glass harmonics.
        note(0, .33, .057, .079, out ? 2240 : 811, out ? 562 : 2620, 1.35)
        note(.032, .286, .008, .031, out ? 880 : 587.33)
        note(.092, .385, .012, .026, out ? 587.33 : 880)
        note(.117, .318, .005, .01, out ? 880 : 1174.66)
        note(.115, .105, .004, .023, 421, 201)
      }
    })
  }

  // The legacy hall and modal bridges emit enter/back/press in the same tick.
  // Keep their original sound if no travel event claims that operation.
  window.addEventListener('wl:travel', e => {
    const {i, out, dial} = e.detail || {}
    if (![0,1,2].includes(i) || !shown()) return
    clearTimeout(queue)
    queue = 0
    until = performance.now()+135
    cue(i, !!out, !!dial, false)
  })
  function sound(name) {
    if (!api.fx || document.hidden) return false
    const blocked = performance.now() < until
    if (blocked && ['enter','back','press','hover','snap'].includes(name)) return false
    if (name === 'snap' && document.querySelector('#photoHost[open]')) return cue(2, false, false, true)
    if (name === 'enter' || name === 'back' || name === 'press') {
      const section = document.querySelector('#studyHost[open]') ? 1 :
        document.querySelector('#photoHost[open]') ? 2 :
        document.querySelector('main[data-view=projects]') ? 0 : -1
      if (section !== -1 || name !== 'enter') {
        clearTimeout(queue)
        queue = setTimeout(() => {
          queue = 0
          if (!shown() || performance.now()<until) return
          if (section >= 0 && name === 'enter') cue(section, false, false, true)
          else original(name)
        }, 27)
        return true
      }
    }
    return original(name)
  }
  sound.hasTravelCues = true
  window.wlSound = sound
})()
