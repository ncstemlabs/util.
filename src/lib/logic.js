// Pure tool logic.

export const splitWords = (s) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)

export const toCases = (input) => {
  const w = splitWords(input)
  const lo = w.map((x) => x.toLowerCase())
  const cap = (x) => x[0].toUpperCase() + x.slice(1).toLowerCase()
  return [
    { id: 'sentence', label: 'Sentence case', value: lo.map((x, i) => (i ? x : cap(x))).join(' ') },
    { id: 'lower', label: 'lower case', value: lo.join(' ') },
    { id: 'upper', label: 'UPPER CASE', value: w.join(' ').toUpperCase() },
    { id: 'title', label: 'Title Case', value: w.map(cap).join(' ') },
    { id: 'camel', label: 'camelCase', value: lo.map((x, i) => (i ? cap(x) : x)).join('') },
    { id: 'pascal', label: 'PascalCase', value: lo.map(cap).join('') },
    { id: 'snake', label: 'snake_case', value: lo.join('_') },
    { id: 'kebab', label: 'kebab-case', value: lo.join('-') },
    { id: 'constant', label: 'CONSTANT_CASE', value: w.join('_').toUpperCase() },
  ]
}

export const btoaUtf8 = (s) => {
  let bin = ''
  for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b)
  return btoa(bin)
}

export const atobUtf8 = (s) => {
  const clean = s.replace(/\s+/g, '')
  const bin = atob(clean)
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

// ---- Barcode: compact Code 128 (A/B/C), no dependency ----
const C128 = [
  '11011001100','11001101100','11001100110','10010011000','10010001100','10001001100','10011001000','10011000100','10001100100','11001001000',
  '11001000100','11000100100','10110011100','10011011100','10011001110','10111001100','10011101100','10011100110','11001110010','11001011100',
  '11001001110','11011100100','11001110100','11101101110','11101001100','11100101100','11100100110','11101100100','11100110100','11100110010',
  '11011011000','11011000110','11000110110','10100011000','10001011000','10001000110','10110001000','10001101000','10001100010','11010001000',
  '11000101000','11000100010','10110111000','10110001110','10001101110','10111011000','10111000110','10001110110','11101110110','11010001110',
  '11000101110','11011101000','11011100010','11011101110','11101011000','11101000110','11100010110','11101101000','11101100010','11100011010',
  '11101111010','11001000010','11110001010','10100110000','10100001100','10010110000','10010000110','10000101100','10000100110','10110010000',
  '10110000100','10011010000','10011000010','10000110100','10000110010','11000010010','11001010000','11110111010','11000010100','10001111010',
  '10100111100','10010111100','10010011110','10111100100','10011110100','10011110010','11110100100','11110010100','11110010010','11011011110',
  '11011110110','11110110110','10101111000','10100011110','10001011110','10111101000','10111100010','11110101000','11110100010','10111011110',
  '10111101110','11101011110','11110101110','11010000100','11010010000','11010011100','1100011101011',
]
const needsA = (s) => [...s].some((ch) => { const c = ch.charCodeAt(0); return c < 32 })
const codeB = (ch) => ch.charCodeAt(0) - 32
const codeA = (ch) => { const c = ch.charCodeAt(0); return c < 32 ? c + 64 : c - 32 }

export function code128(text) {
  const chars = [...text]
  const startB = 104, startA = 103, startC = 105
  let start = needsA(text) ? startA : startB
  let codes = [start]
  const isDigits = (ch) => ch >= '0' && ch <= '9'

  if (!needsA(text)) {
    // Use Code C for even-length digit runs of 4 or more, and for the whole string if it is all digits.
    let inC = false
    let i = 0
    while (i < chars.length) {
      let run = 0
      while (i + run < chars.length && isDigits(chars[i + run])) run++
      // Switch to Code C for digit runs of 4 or more (paired from the left), and
      // for an all-digit even-length value such as "42".
      if (run >= 4 || (i === 0 && run === chars.length && run >= 2 && run % 2 === 0)) {
        const n = run - (run % 2)
        if (i === 0 && codes.length === 1) { codes[0] = startC }
        else { codes.push(99); inC = true }
        for (let k = 0; k < n; k += 2) codes.push(Number(chars.slice(i + k, i + k + 2).join('')))
        i += n
        if (i < chars.length) { codes.push(100); inC = false }
        continue
      }
      if (inC) { codes.push(100); inC = false }
      codes.push(codeB(chars[i])); i++
    }
  } else {
    for (const ch of chars) codes.push(ch.charCodeAt(0) < 32 ? codeA(ch) : codeB(ch))
  }
  // checksum
  let sum = codes[0]
  for (let i = 1; i < codes.length; i++) {
    // weight is symbol index in the encoded stream; start is index 0
    sum += codes[i] * i
  }
  // If we inserted a switch code, positions still line up because they are pushed in stream order.
  codes.push(sum % 103)
  codes.push(106)
  return codes.map((c) => C128[c]).join('')
}

export const BARCODE_FORMATS = [
  { id: 'code128', label: 'Code 128', hint: 'Any text or number' },
  { id: 'ean13', label: 'EAN-13', hint: '12 digits (13 with check digit)' },
  { id: 'upca', label: 'UPC-A', hint: '11 digits (12 with check digit)' },
]

const L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011']
const G = L.map((s) => [...s].map((c) => (c === '1' ? '0' : '1')).reverse().join(''))
const R = L.map((s) => [...s].map((c) => (c === '1' ? '0' : '1')).join(''))
const PARITY = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL']

export function ean13Check(d12) {
  let s = 0
  for (let i = 0; i < 12; i++) s += Number(d12[i]) * (i % 2 ? 3 : 1)
  return String((10 - (s % 10)) % 10)
}

export function ean13(digits13) {
  const d = digits13
  const parity = PARITY[Number(d[0])]
  let bits = '101'
  for (let i = 1; i <= 6; i++) bits += parity[i - 1] === 'L' ? L[+d[i]] : G[+d[i]]
  bits += '01010'
  for (let i = 7; i <= 12; i++) bits += R[+d[i]]
  bits += '101'
  // guard bar positions (module index ranges) for rendering
  const guards = [[0, 3], [45, 50], [92, 95]]
  return { bits, guards, firstDigit: d[0] }
}

export function upca(digits12) {
  const d = digits12
  let bits = '101'
  for (let i = 0; i < 6; i++) bits += L[+d[i]]
  bits += '01010'
  for (let i = 6; i < 12; i++) bits += R[+d[i]]
  bits += '101'
  const guards = [[0, 3], [45, 50], [92, 95]]
  return { bits, guards }
}

export function upcACheck(d11) {
  let s = 0
  for (let i = 0; i < 11; i++) s += Number(d11[i]) * (i % 2 ? 1 : 3)
  return String((10 - (s % 10)) % 10)
}

export function standardizeBarcode(format, raw) {
  const digits = raw.replace(/\D/g, '')
  if (format === 'ean13') {
    if (digits.length === 12) return { ok: true, value: digits + ean13Check(digits), note: 'Check digit added: ' + ean13Check(digits) }
    if (digits.length === 13) {
      const ok = ean13Check(digits.slice(0, 12)) === digits[12]
      return ok ? { ok: true, value: digits, note: 'Valid check digit' } : { ok: true, value: digits.slice(0, 12) + ean13Check(digits.slice(0, 12)), note: 'Check digit corrected' }
    }
    return { ok: false, error: 'EAN-13 needs 12 digits (or 13 with a check digit).' }
  }
  if (format === 'upca') {
    if (digits.length === 11) return { ok: true, value: digits + upcACheck(digits), note: 'Check digit added: ' + upcACheck(digits) }
    if (digits.length === 12) {
      const ok = upcACheck(digits.slice(0, 11)) === digits[11]
      return ok ? { ok: true, value: digits, note: 'Valid check digit' } : { ok: true, value: digits.slice(0, 11) + upcACheck(digits.slice(0, 11)), note: 'Check digit corrected' }
    }
    return { ok: false, error: 'UPC-A needs 11 digits (or 12 with a check digit).' }
  }
  return raw ? { ok: true, value: raw, note: '' } : { ok: false, error: 'Enter some text.' }
}

// ---- Color ----
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
export const rgbToHex = (r, g, b) => '#' + [r, g, b].map((n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase()

export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let rgb = [0, 0, 0]
  if (h < 60) rgb = [c, x, 0]; else if (h < 120) rgb = [x, c, 0]; else if (h < 180) rgb = [0, c, x]
  else if (h < 240) rgb = [0, x, c]; else if (h < 300) rgb = [x, 0, c]; else rgb = [c, 0, x]
  return { r: Math.round((rgb[0] + m) * 255), g: Math.round((rgb[1] + m) * 255), b: Math.round((rgb[2] + m) * 255) }
}

export function parseColor(str) {
  let s = str.trim().toLowerCase()
  if (/^[0-9a-f]{3}$/.test(s)) s = '#' + s
  if (/^[0-9a-f]{6}$/.test(s)) {
    const n = parseInt(s, 16)
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
  }
  let m = s.match(/^#?([0-9a-f]{6})([0-9a-f]{2})?$/)
  if (m) { const n = parseInt(m[1], 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 } }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/)
  if (m) return { r: +m[1], g: +m[2], b: +m[3] }
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/)
  if (m) return hslToRgb(+m[1], +m[2], +m[3])
  return null
}

export const contrastRatio = (a, b) => {
  const lum = ({ r, g, b }) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

// ---- Time ----
export const formatUnix = (sec) => {
  const d = new Date((typeof sec === 'number' ? sec : Number(sec)) * 1000)
  if (isNaN(d)) return null
  const pad = (n) => String(n).padStart(2, '0')
  const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  return {
    seconds: Math.floor(d.getTime() / 1000),
    local: d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'medium' }),
    iso: d.toISOString(),
    localIso: iso,
    utc: d.toUTCString(),
    relative: relative(d),
  }
}

function relative(d) {
  const diff = Math.round((d.getTime() - Date.now()) / 1000)
  const abs = Math.abs(diff)
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
  const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]]
  for (const [u, s] of units) if (abs >= s || u === 'second') return rtf.format(Math.round(diff / s), u)
}

export const parseDateText = (text) => {
  const t = text.trim()
  if (!t) return null
  if (/^-?\d+(\.\d+)?$/.test(t)) {
    const n = Number(t)
    return { seconds: Math.floor(n), ms: Math.abs(n) > 1e11 }
  }
  const d = new Date(t)
  return isNaN(d) ? null : { seconds: Math.floor(d.getTime() / 1000), ms: true }
}

// ---- Hash ----
export const HASH_ALGS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']

export async function digests(text) {
  const data = new TextEncoder().encode(text)
  const out = []
  for (const alg of HASH_ALGS) {
    try {
      const buf = await crypto.subtle.digest(alg, data)
      out.push({ name: alg, value: [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('') })
    } catch {
      out.push({ name: alg, value: '', error: 'Unavailable' })
    }
  }
  return out
}

// ---- URL ----
export function inspectUrl(input) {
  const raw = input.trim()
  if (!raw) return null
  const withProto = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : 'https://' + raw
  let u
  try { u = new URL(withProto) } catch { return { error: 'This is not a valid URL.' } }
  const decoded = (() => { try { return raw.slice(indexOfScheme(withProto)) } catch { return withProto } })()
  let encoded
  try { encoded = encodeURIComponent(raw).replace(/%20/g, '+') } catch { encoded = '' }
  return {
    href: u.href,
    protocol: u.protocol,
    host: u.host,
    hostname: u.hostname,
    port: u.port || '(default)',
    path: u.pathname,
    query: u.search ? u.search.slice(1) : '',
    hash: u.hash ? u.hash.slice(1) : '',
    username: u.username ? u.username : '(none)',
    params: [...u.searchParams.entries()].map(([k, v]) => ({ key: k, value: v })),
    encoded,
  }
  function indexOfScheme(s) { const m = /^[a-z][a-z0-9+.-]*:\/\//i.exec(s); return m ? m[0].length : 0 }
}
