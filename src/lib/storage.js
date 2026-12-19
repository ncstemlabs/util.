import { useEffect, useState } from 'react'

// Small wrapper around localStorage. Storage can be blocked (private mode, quota),
// so every read and write fails softly.
const PREFIX = 'util.'

export function readString(key, fallback) {
  try {
    const value = localStorage.getItem(PREFIX + key)
    return value == null ? fallback : value
  } catch {
    return fallback
  }
}

export function writeString(key, value) {
  try {
    localStorage.setItem(PREFIX + key, value)
  } catch {
    /* ignore */
  }
}

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw == null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    /* ignore */
  }
}

export function clearAll() {
  try {
    const keys = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(PREFIX)) keys.push(k)
    }
    keys.forEach((k) => localStorage.removeItem(k))
  } catch {
    /* ignore */
  }
}

// State that is saved to localStorage on every change.
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    const stored = readJSON(key, undefined)
    if (stored !== undefined) return stored
    return typeof initial === 'function' ? initial() : initial
  })
  useEffect(() => {
    writeJSON(key, value)
  }, [key, value])
  return [value, setValue]
}
