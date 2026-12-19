// Shared time formatters used by the timers and the stopwatch.

export function formatClock(ms) {
  const total = Math.ceil(Math.max(0, ms) / 1000)
  const hh = Math.floor(total / 3600)
  const mm = Math.floor((total % 3600) / 60)
  const ss = total % 60
  const pad = (n) => String(n).padStart(2, '0')
  return hh > 0 ? `${hh}:${pad(mm)}:${pad(ss)}` : `${pad(mm)}:${pad(ss)}`
}

export function formatStopwatch(ms) {
  const cs = Math.floor(Math.max(0, ms) / 10)
  const centi = cs % 100
  const secs = Math.floor(cs / 100) % 60
  const mins = Math.floor(cs / 6000) % 60
  const hrs = Math.floor(cs / 360000)
  const pad = (n) => String(n).padStart(2, '0')
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}.${pad(centi)}` : `${pad(mins)}:${pad(secs)}.${pad(centi)}`
}
