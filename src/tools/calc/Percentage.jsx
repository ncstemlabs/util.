import { useState } from 'react'
import { percentOf, percentRatio, percentChange, percentDifference, roundTo } from '../../lib/calc.js'
import { Segmented } from '../../components/ui.jsx'

const MODES = [
  { value: 'of', label: 'Percent of' },
  { value: 'ratio', label: 'What percent' },
  { value: 'change', label: 'Increase / decrease' },
  { value: 'diff', label: 'Difference' },
]

const COPY = {
  of: { a: 'Percentage', b: 'Value', aUnit: '%', aHint: '20', bHint: '80' },
  ratio: { a: 'Part', b: 'Whole', aHint: '20', bHint: '80' },
  change: { a: 'Starting value', b: 'New value', aHint: '200', bHint: '250' },
  diff: { a: 'Value A', b: 'Value B', aHint: '20', bHint: '80' },
}

function parse(text) {
  const t = String(text).trim().replace(/,/g, '')
  if (t === '') return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

const fmt = (n, digits = 4) => {
  const r = roundTo(n, digits)
  if (!Number.isFinite(r)) return '—'
  if (r === 0) return '0' // also catches -0
  const abs = Math.abs(r)
  if (abs >= 1e12 || abs < 1e-9) return r.toExponential(6).replace(/\.?0+e/, 'e')
  return r.toLocaleString(undefined, { maximumFractionDigits: digits, useGrouping: false })
}

export default function PercentageTool() {
  const [mode, setMode] = useState('of')
  // Separate inputs per mode would be nicer, but shared values keep the tool easy to compare.
  const [a, setA] = useState('20')
  const [b, setB] = useState('80')

  const copy = COPY[mode]
  const A = parse(a)
  const B = parse(b)

  let result = null // { value: string, suffix, headline, detail, tone }
  let error = ''
  let prompt = ''

  if (A === null || B === null) {
    prompt = 'Enter both values to see the result.'
  } else if (mode === 'of') {
    const r = percentOf(A, B)
    result = {
      value: fmt(r),
      headline: `${fmt(A)}% of ${fmt(B)}`,
      detail: `${fmt(A)}% of ${fmt(B)} is ${fmt(r)}.`,
      tone: 'neutral',
    }
  } else if (mode === 'ratio') {
    const r = percentRatio(A, B)
    if (r === null) error = 'The whole cannot be zero.'
    else
      result = {
        value: `${fmt(r)}%`,
        headline: `${fmt(A)} is ${fmt(r)}% of ${fmt(B)}`,
        detail: `Divide the part by the whole, then multiply by 100.`,
        tone: 'neutral',
      }
  } else if (mode === 'change') {
    const r = percentChange(A, B)
    if (r === null) error = 'The starting value cannot be zero.'
    else {
      // Direction comes from the raw change, never from the rounded percentage,
      // so a small increase or decrease is never shown as "-0%".
      const amount = B - A
      if (amount === 0) {
        result = {
          value: '0%',
          headline: `No change from ${fmt(A)} to ${fmt(B)}`,
          detail: 'The starting and new values are the same.',
          tone: 'neutral',
        }
      } else {
        const digits = Math.abs(r) < 0.001 ? 8 : 4
        const rounded = roundTo(r, digits)
        const up = amount > 0
        if (rounded === 0) {
          result = {
            value: '0%',
            headline: 'No measurable change',
            detail: `The change from ${fmt(A)} to ${fmt(B)} is too small to show as a percentage.`,
            tone: 'neutral',
          }
        } else {
          result = {
            value: `${up ? '+' : ''}${fmt(r, digits)}%`,
            headline: `${up ? 'Increase' : 'Decrease'} of ${fmt(Math.abs(r), digits)}%`,
            detail: `Change: ${amount > 0 ? '+' : ''}${fmt(amount, 6)} (${up ? 'increase' : 'decrease'})`,
            tone: up ? 'up' : 'down',
          }
        }
      }
    }
  } else if (mode === 'diff') {
    const r = percentDifference(A, B)
    if (r === null) error = 'The two values cannot both be zero.'
    else
      result = {
        value: `${fmt(r)}%`,
        headline: `${fmt(r)}% difference`,
        detail: `The difference between ${fmt(A)} and ${fmt(B)}, relative to their average.`,
        tone: 'neutral',
      }
  }

  return (
    <div className="stack">
      <Segmented options={MODES} value={mode} onChange={setMode} />

      <div className="card options-card">
        <div className="pct-inputs">
          <label className="field">
            <span className="field-label">{copy.a}</span>
            <div className="input-affix">
              <input
                className="input framed mono-input"
                type="text"
                inputMode="decimal"
                value={a}
                placeholder={copy.aHint}
                onChange={(e) => setA(e.target.value)}
                aria-label={copy.a}
              />
              {copy.aUnit && <span className="affix">{copy.aUnit}</span>}
            </div>
          </label>
          <label className="field">
            <span className="field-label">{copy.b}</span>
            <input
              className="input framed mono-input"
              type="text"
              inputMode="decimal"
              value={b}
              placeholder={copy.bHint}
              onChange={(e) => setB(e.target.value)}
              aria-label={copy.b}
            />
          </label>
        </div>
        {mode === 'change' && (
          <p className="footnote">A positive result is an increase. A negative result is a decrease.</p>
        )}
        {mode === 'diff' && (
          <p className="footnote">Percentage difference = |A − B| ÷ average of A and B × 100.</p>
        )}
      </div>

      {error ? (
        <div className="card output-card error"><span className="error-text">{error}</span></div>
      ) : prompt ? (
        <div className="card output-card"><span className="placeholder">{prompt}</span></div>
      ) : (
        <div className={`card pct-result ${result.tone}`} aria-live="polite">
          <span className="section-label">Result</span>
          <span className="pct-value tabular">{result.value}</span>
          <span className="pct-headline">{result.headline}</span>
          <span className="footnote">{result.detail}</span>
        </div>
      )}
    </div>
  )
}
