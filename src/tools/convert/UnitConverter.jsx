import { useState } from 'react'
import { UNIT_CATEGORIES, categoryById, convertUnits, formatConverted, plainConverted } from '../../lib/units.js'
import { useCopy, CopyButton } from '../../components/ui.jsx'
import { Swap } from '../../icons.jsx'

const NOTES = {
  temperature: 'Temperature uses exact formulas. Below absolute zero is shown as entered.',
  volume: 'Volume units are US customary.',
  time: 'A month is counted as 30 days and a year as 365 days.',
  digital: 'Digital storage uses binary prefixes: 1 KB = 1,024 bytes.',
}

function parseValue(text) {
  const t = String(text).trim().replace(/[,\s_]/g, '')
  if (t === '') return { empty: true }
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return { invalid: true }
  const n = Number(t)
  return Number.isFinite(n) ? { value: n } : { invalid: true }
}

export default function UnitConverter() {
  const [catId, setCatId] = useState('length')
  const cat = categoryById[catId]
  const [fromId, setFromId] = useState(cat.defaultFrom)
  const [toId, setToId] = useState(cat.defaultTo)
  const [input, setInput] = useState('1')
  const [copied, copy] = useCopy()

  const parsed = parseValue(input)
  const hasValue = parsed.value !== undefined
  const result = hasValue ? convertUnits(parsed.value, catId, fromId, toId) : NaN
  const resultText = hasValue && Number.isFinite(result) ? formatConverted(result) : ''
  const fromUnit = cat.units.find((u) => u.id === fromId)
  const toUnit = cat.units.find((u) => u.id === toId)

  const changeCategory = (id) => {
    const next = categoryById[id]
    setCatId(id)
    setFromId(next.defaultFrom)
    setToId(next.defaultTo)
  }

  const swap = () => {
    setFromId(toId)
    setToId(fromId)
  }

  return (
    <div className="stack">
      <div className="chip-select-row" role="group" aria-label="Unit category">
        {UNIT_CATEGORIES.map((c) => (
          <button key={c.id} type="button" className={`chip-select ${catId === c.id ? 'on' : ''}`}
            aria-pressed={catId === c.id} onClick={() => changeCategory(c.id)}>
            {c.name}
          </button>
        ))}
      </div>

      <div className="card converter">
        <div className="conv-side">
          <label className="field">
            <span className="field-label">From</span>
            <input
              className="input framed mono-input conv-input"
              type="text"
              inputMode="decimal"
              value={input}
              placeholder="0"
              autoFocus
              aria-label="Value to convert"
              aria-invalid={!!parsed.invalid}
              onChange={(e) => setInput(e.target.value)}
            />
          </label>
          <select className="select" value={fromId} aria-label="Convert from unit" onChange={(e) => setFromId(e.target.value)}>
            {cat.units.map((u) => (
              <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>
            ))}
          </select>
        </div>

        <div className="conv-mid">
          <button type="button" className="swap-btn" onClick={swap} aria-label="Swap units" title="Swap units">
            <Swap size={18} />
          </button>
        </div>

        <div className="conv-side conv-to">
          <div className="conv-to-head">
            <span className="field-label">To</span>
            <CopyButton value={resultText ? plainConverted(result) : ''} copy={copy} copiedKey={copied} label="Copy result" />
          </div>
          {parsed.invalid ? (
            <span className="conv-result error-text small">Enter a number, like 12.5 or -3.</span>
          ) : parsed.empty ? (
            <span className="conv-result placeholder">—</span>
          ) : (
            <output className="conv-result tabular" aria-live="polite">{resultText}</output>
          )}
          <select className="select" value={toId} aria-label="Convert to unit" onChange={(e) => setToId(e.target.value)}>
            {cat.units.map((u) => (
              <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>
            ))}
          </select>
        </div>
      </div>

      {hasValue && Number.isFinite(result) && fromUnit && toUnit && (
        <p className="footnote center tabular">
          {formatConverted(parsed.value)} {fromUnit.symbol} = {resultText} {toUnit.symbol}
        </p>
      )}
      {NOTES[catId] && <p className="footnote center">{NOTES[catId]}</p>}
    </div>
  )
}
