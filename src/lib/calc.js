// Safe expression evaluation for the basic calculator.
// No eval() and no Function(): the input is tokenized, converted to Reverse Polish
// Notation with the shunting-yard algorithm, then evaluated on a value stack.

export class CalcError extends Error {}

const normalize = (s) =>
  String(s)
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/–/g, '-')

export function tokenize(input) {
  const s = normalize(input)
  const tokens = []
  let i = 0
  let prev = null // 'num' | 'op' | '(' | ')' | '%'

  while (i < s.length) {
    const ch = s[i]
    if (ch === ' ' || ch === '\t') {
      i++
      continue
    }
    if (/[0-9.]/.test(ch)) {
      let j = i
      let dots = 0
      while (j < s.length && /[0-9.]/.test(s[j])) {
        if (s[j] === '.') dots++
        j++
      }
      const raw = s.slice(i, j)
      if (dots > 1 || raw === '.') throw new CalcError('Invalid number')
      if (prev === ')' || prev === '%' || prev === 'num') tokens.push({ type: 'op', value: '*' })
      tokens.push({ type: 'num', value: parseFloat(raw) })
      prev = 'num'
      i = j
      continue
    }
    if (ch === '(') {
      if (prev === 'num' || prev === ')' || prev === '%') tokens.push({ type: 'op', value: '*' })
      tokens.push({ type: 'lparen' })
      prev = '('
      i++
      continue
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' })
      prev = ')'
      i++
      continue
    }
    if ('+-*/'.includes(ch)) {
      tokens.push({ type: 'op', value: ch })
      prev = 'op'
      i++
      continue
    }
    if (ch === '%') {
      tokens.push({ type: 'percent' })
      prev = '%'
      i++
      continue
    }
    throw new CalcError('Unexpected character')
  }
  return tokens
}

const PREC = { 'u-': 3, '+': 1, '-': 1, '*': 2, '/': 2 }

export function toRPN(tokens) {
  const out = []
  const stack = []
  let prev = null

  for (const t of tokens) {
    if (t.type === 'num') {
      out.push(t)
      prev = 'num'
    } else if (t.type === 'percent') {
      if (prev !== 'num' && prev !== ')' && prev !== '%') throw new CalcError('Check the expression')
      out.push({ type: 'percent' })
      prev = '%'
    } else if (t.type === 'lparen') {
      stack.push(t)
      prev = '('
    } else if (t.type === 'rparen') {
      if (prev === '(' || prev === 'op' || prev === null) throw new CalcError('Check the expression')
      while (stack.length && stack[stack.length - 1].type !== 'lparen') out.push(stack.pop())
      if (!stack.length) throw new CalcError('Unbalanced parentheses')
      stack.pop()
      prev = ')'
    } else if (t.type === 'op') {
      let op = t.value
      const unary = prev === null || prev === 'op' || prev === '('
      if (unary && op === '+') {
        prev = 'op'
        continue // unary plus changes nothing
      }
      if (unary && op === '-') op = 'u-'
      if (unary && op !== 'u-') throw new CalcError('Check the expression')
      while (stack.length) {
        const top = stack[stack.length - 1]
        if (top.type !== 'op') break
        if (PREC[top.value] > PREC[op] || (PREC[top.value] === PREC[op] && op !== 'u-')) out.push(stack.pop())
        else break
      }
      stack.push({ type: 'op', value: op })
      prev = 'op'
    }
  }
  while (stack.length) {
    const top = stack.pop()
    if (top.type === 'lparen') throw new CalcError('Unbalanced parentheses')
    out.push(top)
  }
  return out
}

// Format a result with up to 12 significant digits so binary float noise
// (0.1 + 0.2 = 0.30000000000000004) never reaches the screen.
export function formatNumber(n) {
  if (!Number.isFinite(n)) return 'Error'
  if (n === 0) return '0'
  const abs = Math.abs(n)
  const trimExp = (s) => s.replace(/(\.\d*?)0+e/, '$1e').replace(/\.e/, 'e')
  if (abs >= 1e12 || abs < 1e-9) return trimExp(n.toExponential(8))
  const rounded = Number(n.toPrecision(12))
  const s = String(rounded)
  if (s.includes('e')) return trimExp(rounded.toExponential(8))
  return s
}

// Round to a fixed number of decimals, then strip trailing zeros.
export function roundTo(n, digits = 4) {
  if (!Number.isFinite(n)) return n
  if (Math.abs(n) >= 1e12) return n
  return Number(n.toFixed(digits))
}

export function evaluateExpression(input) {
  let tokens
  try {
    tokens = tokenize(input)
  } catch (e) {
    return { ok: false, error: e instanceof CalcError ? e.message : 'Check the expression' }
  }

  // Ignore dangling binary operators at the end, e.g. "5 +" -> "5".
  while (tokens.length && tokens[tokens.length - 1].type === 'op') tokens.pop()
  if (!tokens.length) return { ok: false, error: 'Nothing to calculate' }

  // Auto-close open parentheses.
  let open = 0
  for (const t of tokens) {
    if (t.type === 'lparen') open++
    else if (t.type === 'rparen') open--
    if (open < 0) return { ok: false, error: 'Unbalanced parentheses' }
  }
  for (let k = 0; k < open; k++) tokens.push({ type: 'rparen' })
  if (tokens.length && tokens[tokens.length - 1].type === 'op') return { ok: false, error: 'Check the expression' }

  let rpn
  try {
    rpn = toRPN(tokens)
  } catch (e) {
    return { ok: false, error: e instanceof CalcError ? e.message : 'Check the expression' }
  }

  const stack = []
  for (let idx = 0; idx < rpn.length; idx++) {
    const t = rpn[idx]
    if (t.type === 'num') {
      stack.push(t.value)
    } else if (t.type === 'percent') {
      if (!stack.length) return { ok: false, error: 'Check the expression' }
      const x = stack.pop()
      const next = rpn[idx + 1]
      // "200 + 10%" means 200 + 10% of 200. "200 × 10%" means 200 × 0.1.
      if (next && next.type === 'op' && (next.value === '+' || next.value === '-') && stack.length > 0) {
        stack.push(stack[stack.length - 1] * (x / 100))
      } else {
        stack.push(x / 100)
      }
    } else if (t.type === 'op') {
      if (t.value === 'u-') {
        if (!stack.length) return { ok: false, error: 'Check the expression' }
        stack.push(-stack.pop())
        continue
      }
      if (stack.length < 2) return { ok: false, error: 'Check the expression' }
      const b = stack.pop()
      const a = stack.pop()
      let r
      if (t.value === '+') r = a + b
      else if (t.value === '-') r = a - b
      else if (t.value === '*') r = a * b
      else {
        if (b === 0) return { ok: false, error: 'Cannot divide by zero' }
        r = a / b
      }
      stack.push(r)
    }
  }

  if (stack.length !== 1) return { ok: false, error: 'Check the expression' }
  const value = stack[0]
  if (!Number.isFinite(value)) return { ok: false, error: 'Result is too large' }
  return { ok: true, value, display: formatNumber(value) }
}

// ---- Percentage helpers ----

export function percentOf(percent, value) {
  return (percent / 100) * value
}

export function percentRatio(part, whole) {
  if (whole === 0) return null
  return (part / whole) * 100
}

export function percentChange(from, to) {
  if (from === 0) return null
  return ((to - from) / Math.abs(from)) * 100
}

export function percentDifference(a, b) {
  const mean = (a + b) / 2
  if (mean === 0) return null
  return (Math.abs(a - b) / Math.abs(mean)) * 100
}
