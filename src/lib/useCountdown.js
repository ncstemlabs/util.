import { useCallback, useEffect, useRef, useState } from 'react'

// Deadline-based countdown. The remaining time is always recomputed from a
// target timestamp, so slow intervals and background tabs never make it drift.

export function useCountdown(onDone) {
  const [remaining, setRemaining] = useState(0)
  const [status, setStatus] = useState('idle') // idle | running | paused | finished
  const endAt = useRef(0)
  const leftRef = useRef(0)
  const timer = useRef(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  const clear = useCallback(() => {
    if (timer.current != null) {
      clearInterval(timer.current)
      timer.current = null
    }
  }, [])

  const runLoop = useCallback(() => {
    clear()
    timer.current = setInterval(() => {
      const rem = Math.max(0, endAt.current - Date.now())
      leftRef.current = rem
      setRemaining(rem)
      if (rem <= 0) {
        clear()
        setStatus('finished')
        if (doneRef.current) doneRef.current()
      }
    }, 100)
  }, [clear])

  const start = useCallback(
    (ms) => {
      if (!(ms > 0)) return
      clear()
      leftRef.current = ms
      setRemaining(ms)
      endAt.current = Date.now() + ms
      setStatus('running')
      runLoop()
    },
    [clear, runLoop]
  )

  const pause = useCallback(() => {
    clear()
    const rem = Math.max(0, endAt.current - Date.now())
    leftRef.current = rem
    setRemaining(rem)
    setStatus('paused')
  }, [clear])

  const resume = useCallback(() => {
    if (!(leftRef.current > 0)) return
    endAt.current = Date.now() + leftRef.current
    setStatus('running')
    runLoop()
  }, [runLoop])

  // Stop and clear, in one of the resting states: 'idle' or 'finished'.
  const stop = useCallback(
    (ms, nextStatus = 'idle') => {
      clear()
      leftRef.current = ms
      setRemaining(ms)
      setStatus(nextStatus)
    },
    [clear]
  )

  useEffect(() => clear, [clear])

  return { remaining, status, start, pause, resume, stop }
}
