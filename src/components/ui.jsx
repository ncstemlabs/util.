import { useCallback, useEffect, useRef, useState } from 'react'
import { Copy, Check, Close } from '../icons.jsx'

export function useCopy() {
  const [copied, setCopied] = useState(null)
  const timer = useRef()
  const copy = useCallback(async (text, key = 'default') => {
    try {
      await navigator.clipboard.writeText(String(text))
    } catch {
      const t = document.createElement('textarea')
      t.value = String(text); t.style.position = 'fixed'; t.style.opacity = '0'
      document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove()
    }
    setCopied(key)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(null), 1400)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  return [copied, copy]
}

export function CopyButton({ value, label = 'Copy', className = '', copiedKey, copy, keyName = 'default', disabled }) {
  const isCopied = copiedKey === keyName
  return (
    <button
      className={`btn ghost ${className} ${isCopied ? 'is-copied' : ''}`}
      onClick={() => copy(value, keyName)}
      disabled={disabled || !value}
      aria-label={isCopied ? 'Copied' : label}
    >
      {isCopied ? <Check size={16} /> : <Copy size={16} />}
      <span>{isCopied ? 'Copied' : label}</span>
    </button>
  )
}

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="segmented" role="tablist">
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value}
          className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" className={`toggle ${checked ? 'on' : ''}`} role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      <span className="toggle-text">{label}</span>
      <span className="toggle-track"><span className="knob" /></span>
    </button>
  )
}

export function Range({ value, onChange, min, max, step = 1, label }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <label className="range">
      {label && <span className="field-label">{label} <b>{value}</b></span>}
      <input type="range" min={min} max={max} step={step} value={value} style={{ '--pct': pct + '%' }} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

export function ResultRow({ label, value, copy, copied, id, mono = true, children }) {
  return (
    <div className="result-row">
      <div className="result-main">
        <span className="result-label">{label}</span>
        <span className={`result-value ${mono ? 'mono' : ''}`}>{value}{children}</span>
      </div>
      <CopyButton value={value} copy={copy} copiedKey={copied} keyName={id} />
    </div>
  )
}

export function ClearButton({ onClick, label = 'Clear' }) {
  return (
    <button className="icon-btn" onClick={onClick} aria-label={label} title={label}>
      <Close size={16} />
    </button>
  )
}

// Circular progress ring used by the countdown and pomodoro timers.
export function Ring({ progress = 1, size = 264, stroke = 10, label, children }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const p = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0))
  return (
    <div className="ring">
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        <circle
          className="ring-progress"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - p)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-center" aria-label={label}>{children}</div>
    </div>
  )
}
