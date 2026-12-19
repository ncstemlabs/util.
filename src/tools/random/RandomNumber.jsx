import { useEffect, useState } from 'react'
import { generateNumbers } from '../../lib/random.js'
import { useCopy, CopyButton, Toggle } from '../../components/ui.jsx'

const MAX_COUNT = 50

function parseWhole(text) {
  const t = String(text).trim()
  if (t === '' || !/^-?\d+$/.test(t)) return null
  const n = Number(t)
  return Number.isSafeInteger(n) ? n : null
}

export default function RandomNumberTool() {
  const [minS, setMinS] = useState('1')
  const [maxS, setMaxS] = useState('100')
  const [countS, setCountS] = useState('1')
  const [unique, setUnique] = useState(true)
  const [seed, setSeed] = useState(0)
  const [results, setResults] = useState([])
  const [error, setError] = useState('')
  const [copied, copy] = useCopy()

  useEffect(() => {
    const min = parseWhole(minS)
    const max = parseWhole(maxS)
    const count = parseWhole(countS)

    if (min === null || max === null || count === null) {
      setError('Enter whole numbers for the minimum, maximum and count.')
      setResults([])
      return
    }
    if (count < 1) {
      setError('How many must be at least 1.')
      setResults([])
      return
    }
    if (count > MAX_COUNT) {
      setError(`You can pick up to ${MAX_COUNT} numbers at a time.`)
      setResults([])
      return
    }
    if (min > max) {
      setError('Minimum must not be greater than maximum.')
      setResults([])
      return
    }
    const size = max - min + 1
    if (unique && count > size) {
      setError(
        `Only ${size.toLocaleString()} different number${size === 1 ? '' : 's'} fit in this range. Lower the count or allow duplicates.`
      )
      setResults([])
      return
    }
    setError('')
    setResults(generateNumbers({ min, max, count, unique }))
  }, [minS, maxS, countS, unique, seed])

  const generate = (e) => {
    if (e) e.preventDefault()
    setSeed((s) => s + 1)
  }

  const joined = results.join(', ')

  return (
    <div className="stack">
      {error ? (
        <div className="card output-card error"><span className="error-text">{error}</span></div>
      ) : results.length === 1 ? (
        <div className="card number-stage">
          <span className="section-label">Result</span>
          <span key={seed} className="number-hero tabular">{results[0].toLocaleString()}</span>
          <CopyButton value={joined} copy={copy} copiedKey={copied} label="Copy number" />
        </div>
      ) : (
        <div className="card number-stage">
          <div className="row-between full">
            <span className="section-label">{results.length} numbers</span>
            <CopyButton value={joined} copy={copy} copiedKey={copied} label="Copy all" />
          </div>
          <div key={seed} className="number-chips">
            {results.map((n, i) => (
              <span className="number-chip tabular" key={i} style={{ '--i': i }}>{n.toLocaleString()}</span>
            ))}
          </div>
        </div>
      )}

      <form className="card options-card" onSubmit={generate}>
        <div className="num-row">
          <label className="field">
            <span className="field-label">Minimum</span>
            <input className="input framed mono-input" type="text" inputMode="numeric" value={minS}
              onChange={(e) => setMinS(e.target.value)} aria-label="Minimum" />
          </label>
          <label className="field">
            <span className="field-label">Maximum</span>
            <input className="input framed mono-input" type="text" inputMode="numeric" value={maxS}
              onChange={(e) => setMaxS(e.target.value)} aria-label="Maximum" />
          </label>
          <label className="field">
            <span className="field-label">How many</span>
            <input className="input framed mono-input" type="text" inputMode="numeric" value={countS}
              onChange={(e) => setCountS(e.target.value)} aria-label="How many numbers" />
          </label>
        </div>
        <Toggle
          label="No duplicates"
          checked={unique}
          onChange={setUnique}
        />
        <button type="submit" className="btn primary lg full">Generate numbers</button>
      </form>
    </div>
  )
}
