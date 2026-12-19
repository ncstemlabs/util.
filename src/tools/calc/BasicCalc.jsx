import { useCallback, useEffect, useRef, useState } from 'react'
import { evaluateExpression } from '../../lib/calc.js'

const OPS = ['+', '−', '×', '÷']
const isOp = (ch) => OPS.includes(ch)
const MAX_LEN = 48

const EMPTY = { expr: '', history: '', error: '', fresh: false }

// Pure key handler so every button and keyboard key behaves the same way.
export function applyKey(s, key) {
  const { expr, fresh, error } = s
  if (key === 'AC') return EMPTY

  if (error) {
    if (key === 'DEL') return { ...s, error: '' }
    return applyKey(EMPTY, key) // any other key starts fresh after an error
  }

  const last = expr.slice(-1)
  const open = (expr.match(/\(/g) || []).length - (expr.match(/\)/g) || []).length

  if (key === 'DEL') {
    if (!expr) return s
    return { expr: expr.slice(0, -1), history: fresh ? '' : s.history, error: '', fresh: false }
  }

  if (key === '=') {
    if (!expr) return s
    const res = evaluateExpression(expr)
    if (!res.ok) return { ...s, error: res.error, fresh: false }
    return { expr: res.display, history: expr + ' =', error: '', fresh: true }
  }

  if (/^[0-9]$/.test(key)) {
    if (fresh) return { expr: key, history: '', error: '', fresh: false }
    if (expr.length >= MAX_LEN) return s
    if (last === ')' || last === '%') return { ...s, expr: expr + '×' + key, fresh: false }
    const seg = expr.split(/[+−×÷()%]/).pop()
    if (seg === '0') return { ...s, expr: expr.slice(0, -1) + key }
    return { ...s, expr: expr + key }
  }

  if (key === '.') {
    if (fresh) return { expr: '0.', history: '', error: '', fresh: false }
    if (expr.length >= MAX_LEN) return s
    const seg = expr.split(/[+−×÷()%]/).pop()
    if (seg.includes('.')) return s
    if (last === ')' || last === '%') return { ...s, expr: expr + '×0.' }
    if (seg === '') return { ...s, expr: expr + '0.' }
    return { ...s, expr: expr + '.' }
  }

  if (isOp(key)) {
    if (fresh) return { expr: expr + key, history: '', error: '', fresh: false }
    if (!expr) return key === '−' ? { expr: '−', history: '', error: '', fresh: false } : s
    if (last === '(') return key === '−' ? { ...s, expr: expr + '−' } : s
    if (isOp(last)) {
      const before = expr.slice(0, -1)
      const beforeLast = before.slice(-1)
      const unaryMinus = last === '−' && (before === '' || isOp(beforeLast) || beforeLast === '(')
      if (unaryMinus) return s // do not stack operators after a unary minus
      if (key === '−' && last !== '−') return { ...s, expr: expr + '−' } // allow 5 + −3 and 5 × −3
      return { ...s, expr: before + key }
    }
    return { ...s, expr: expr + key }
  }

  if (key === '(') {
    if (fresh) return { expr: '(', history: '', error: '', fresh: false }
    if (expr.length >= MAX_LEN) return s
    if (/[0-9)%]/.test(last)) return { ...s, expr: expr + '×(' }
    return { ...s, expr: expr + '(' }
  }

  if (key === ')') {
    if (fresh || open <= 0 || !/[0-9)%]/.test(last)) return s
    return { ...s, expr: expr + ')' }
  }

  if (key === '%') {
    if (fresh) return { expr: expr + '%', history: '', error: '', fresh: false }
    if (/[0-9)]/.test(last)) return { ...s, expr: expr + '%' }
    return s
  }

  return s
}

const ROWS = [
  [
    { k: 'AC', label: 'AC', cls: 'fn' },
    { k: '(', label: '(', cls: 'fn', aria: 'Open parenthesis' },
    { k: ')', label: ')', cls: 'fn', aria: 'Close parenthesis' },
    { k: 'DEL', label: '⌫', cls: 'fn', aria: 'Delete' },
  ],
  ['7', '8', '9', { k: '÷', cls: 'op', aria: 'Divide' }],
  ['4', '5', '6', { k: '×', cls: 'op', aria: 'Multiply' }],
  ['1', '2', '3', { k: '−', cls: 'op', aria: 'Subtract' }],
  [{ k: '%', label: '%', cls: 'fn', aria: 'Percent' }, '0', '.', { k: '+', cls: 'op', aria: 'Add' }],
]

const KEY_MAP = {
  '+': '+',
  '-': '−',
  '*': '×',
  'x': '×',
  '/': '÷',
  '.': '.',
  ',': '.',
  '%': '%',
  '(': '(',
  ')': ')',
  '=': '=',
  Enter: '=',
  Backspace: 'DEL',
  Escape: 'AC',
  Delete: 'AC',
  c: 'AC',
  C: 'AC',
}

export default function BasicCalc() {
  const [st, setSt] = useState(EMPTY)
  const displayRef = useRef(null)
  const press = useCallback((key) => setSt((s) => applyKey(s, key)), [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (document.querySelector('.pal-overlay, .modal-overlay')) return
      // Let a focused button handle Enter itself.
      if (e.key === 'Enter' && t && t.tagName === 'BUTTON') return
      let key = null
      if (/^[0-9]$/.test(e.key)) key = e.key
      else if (e.key in KEY_MAP) key = KEY_MAP[e.key]
      if (!key) return
      if (['/', 'Enter', 'Backspace', 'Delete'].includes(e.key)) e.preventDefault()
      press(key)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press])

  useEffect(() => {
    const el = displayRef.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [st.expr, st.error])

  const shown = st.error || st.expr || '0'

  const renderKey = (item) => {
    const def = typeof item === 'string' ? { k: item } : item
    const cls = def.cls || 'num'
    return (
      <button
        key={def.k}
        type="button"
        className={`calc-key ${cls}`}
        aria-label={def.aria || def.label || def.k}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => press(def.k)}
      >
        {def.label || def.k}
      </button>
    )
  }

  return (
    <div className="stack">
      <div className="card calc">
        <div className="calc-display">
          <div className="calc-history" aria-hidden="true">{st.error ? '\u00a0' : st.history || '\u00a0'}</div>
          <div
            ref={displayRef}
            className={`calc-value ${st.error ? 'is-error' : ''} ${!st.expr && !st.error ? 'is-empty' : ''}`}
            role="status"
            aria-live="polite"
            aria-label={st.error ? `Error: ${st.error}` : `Display: ${st.expr || '0'}`}
          >
            {shown}
          </div>
        </div>
        <div className="calc-keys">
          {ROWS.map((row, r) => (
            <div className="calc-row" key={r}>
              {row.map(renderKey)}
            </div>
          ))}
          <button
            type="button"
            className="calc-key eq"
            aria-label="Equals"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => press('=')}
          >
            =
          </button>
        </div>
      </div>
      <p className="footnote">
        Works with your keyboard: numbers, <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd> <kbd>(</kbd> <kbd>)</kbd> <kbd>%</kbd>, <kbd>Enter</kbd> to evaluate and <kbd>Esc</kbd> to clear.
        Percent example: <b>200 + 10%</b> = 220.
      </p>
    </div>
  )
}
