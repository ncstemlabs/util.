import { readJSON } from './storage.js'

// Completion feedback for timers: an optional Web Audio chime and an optional
// desktop notification. Both fail silently when the browser blocks them.

let audioCtx = null

export function unlockAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    if (!audioCtx) audioCtx = new AC()
    if (audioCtx.state === 'suspended') audioCtx.resume()
  } catch {
    /* audio is optional */
  }
}

export function playChime() {
  try {
    const settings = readJSON('settings', {}) || {}
    if (settings.sound === false) return
    unlockAudio()
    if (!audioCtx) return
    const now = audioCtx.currentTime
    const notes = [880, 1108.73, 1318.51]
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const t = now + i * 0.17
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(t)
      osc.stop(t + 0.6)
    })
  } catch {
    /* audio is optional */
  }
}

export function desktopNotify(title, body) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    new Notification(title, { body })
  } catch {
    /* notifications are optional */
  }
}
