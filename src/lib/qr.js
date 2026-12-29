// Small QR Code encoder with no dependencies.
// Byte mode, error correction level M, versions 1–10 (up to 213 UTF-8 bytes).
// Returns a boolean matrix: modules[row][col] === true for a dark module.

const ECC_PER_BLOCK = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26]
const NUM_BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5]
const TOTAL_CODEWORDS = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346]
const BYTE_CAPACITY = [14, 26, 42, 62, 84, 106, 122, 152, 180, 213]
const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]]

export const QR_MAX_BYTES = BYTE_CAPACITY[BYTE_CAPACITY.length - 1]

// ---- Galois field GF(256) arithmetic for Reed-Solomon ----
const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)
for (let i = 0, x = 1; i < 255; i++) {
  GF_EXP[i] = x
  GF_LOG[x] = i
  x <<= 1
  if (x & 0x100) x ^= 0x11d
}
for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255]
const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]])

function rsGenerator(degree) {
  let poly = [1]
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0)
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i])
    }
    poly = next
  }
  return poly
}

function rsRemainder(data, degree) {
  const gen = rsGenerator(degree)
  const rem = new Array(degree).fill(0)
  for (const b of data) {
    const factor = b ^ rem[0]
    for (let i = 0; i < degree - 1; i++) rem[i] = rem[i + 1] ^ gfMul(gen[i + 1], factor)
    rem[degree - 1] = gfMul(gen[degree], factor)
  }
  return rem
}

function bchFormat(mask) {
  // Format data: 2 bits for ECC level M (00) + 3 bits for the mask.
  const data = mask // (0 << 3) | mask
  let rem = data
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
  return ((data << 10) | rem) ^ 0x5412
}

function bchVersion(version) {
  let rem = version
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
  return (version << 12) | rem
}

function maskBit(mask, x, y) {
  switch (mask) {
    case 0: return (x + y) % 2 === 0
    case 1: return y % 2 === 0
    case 2: return x % 3 === 0
    case 3: return (x + y) % 3 === 0
    case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0
    default: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
  }
}

export function qrByteLength(text) {
  return new TextEncoder().encode(String(text ?? '')).length
}

export function encodeQR(text) {
  const str = String(text ?? '')
  if (!str) return { ok: false, error: 'empty' }
  const bytes = new TextEncoder().encode(str)
  if (bytes.length > QR_MAX_BYTES) return { ok: false, error: 'long', bytes: bytes.length, max: QR_MAX_BYTES }

  const version = BYTE_CAPACITY.findIndex((cap) => bytes.length <= cap) + 1
  const totalData = TOTAL_CODEWORDS[version - 1] - ECC_PER_BLOCK[version - 1] * NUM_BLOCKS[version - 1]
  const capacityBits = totalData * 8

  // ---- Bit stream: mode, character count, data, terminator, padding ----
  const bits = []
  const appendBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1)
  }
  appendBits(0b0100, 4) // byte mode
  appendBits(bytes.length, version <= 9 ? 8 : 16)
  for (const b of bytes) appendBits(b, 8)
  for (let i = 0; i < 4 && bits.length < capacityBits; i++) bits.push(0)
  while (bits.length % 8 !== 0) bits.push(0)
  const codewords = []
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j]
    codewords.push(v)
  }
  for (let pad = 0xec; codewords.length < totalData; pad ^= 0xec ^ 0x11) codewords.push(pad)

  // ---- Error correction blocks and interleaving ----
  const numBlocks = NUM_BLOCKS[version - 1]
  const eccLen = ECC_PER_BLOCK[version - 1]
  const shortLen = Math.floor(totalData / numBlocks)
  const longCount = totalData % numBlocks
  const dataBlocks = []
  const eccBlocks = []
  let offset = 0
  for (let i = 0; i < numBlocks; i++) {
    const len = shortLen + (i >= numBlocks - longCount ? 1 : 0)
    const block = codewords.slice(offset, offset + len)
    offset += len
    dataBlocks.push(block)
    eccBlocks.push(rsRemainder(block, eccLen))
  }
  const final = []
  const maxLen = shortLen + (longCount > 0 ? 1 : 0)
  for (let i = 0; i < maxLen; i++) for (const block of dataBlocks) if (i < block.length) final.push(block[i])
  for (let i = 0; i < eccLen; i++) for (const block of eccBlocks) final.push(block[i])

  // ---- Module matrix ----
  const size = version * 4 + 17
  const modules = Array.from({ length: size }, () => new Array(size).fill(false))
  const isFunction = Array.from({ length: size }, () => new Array(size).fill(false))
  const setFn = (x, y, dark) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return
    modules[y][x] = !!dark
    isFunction[y][x] = true
  }

  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy))
        setFn(cx + dx, cy + dy, dist !== 2 && dist !== 4)
      }
    }
  }

  for (let i = 8; i <= size - 9; i++) {
    setFn(6, i, i % 2 === 0)
    setFn(i, 6, i % 2 === 0)
  }

  const align = ALIGN[version - 1]
  const last = align.length - 1
  for (let i = 0; i < align.length; i++) {
    for (let j = 0; j < align.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue
      const cx = align[j]
      const cy = align[i]
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFn(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
        }
      }
    }
  }

  const drawFormat = (mask) => {
    const fbits = bchFormat(mask)
    const bit = (i) => ((fbits >>> i) & 1) !== 0
    for (let i = 0; i <= 5; i++) setFn(8, i, bit(i))
    setFn(8, 7, bit(6))
    setFn(8, 8, bit(7))
    setFn(7, 8, bit(8))
    for (let i = 9; i < 15; i++) setFn(14 - i, 8, bit(i))
    for (let i = 0; i < 8; i++) setFn(size - 1 - i, 8, bit(i))
    for (let i = 8; i < 15; i++) setFn(8, size - 15 + i, bit(i))
    setFn(8, size - 8, true) // always dark
  }
  drawFormat(0) // reserve the format cells before data placement

  if (version >= 7) {
    const vbits = bchVersion(version)
    for (let i = 0; i < 18; i++) {
      const dark = ((vbits >>> i) & 1) !== 0
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      setFn(a, b, dark)
      setFn(b, a, dark)
    }
  }

  // ---- Place data bits in the zigzag pattern ----
  const totalBits = final.length * 8
  let bitIdx = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const upward = ((right + 1) & 2) === 0
        const y = upward ? size - 1 - vert : vert
        if (isFunction[y][x]) continue
        let dark = false
        if (bitIdx < totalBits) {
          dark = ((final[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) !== 0
          bitIdx++
        }
        modules[y][x] = dark
      }
    }
  }

  const applyMask = (mask) => {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!isFunction[y][x] && maskBit(mask, x, y)) modules[y][x] = !modules[y][x]
      }
    }
  }

  const penalty = () => {
    let score = 0
    const lines = []
    for (let y = 0; y < size; y++) {
      let s = ''
      for (let x = 0; x < size; x++) s += modules[y][x] ? '1' : '0'
      lines.push(s)
    }
    for (let x = 0; x < size; x++) {
      let s = ''
      for (let y = 0; y < size; y++) s += modules[y][x] ? '1' : '0'
      lines.push(s)
    }
    for (let y = 0; y < size - 1; y++) {
      for (let x = 0; x < size - 1; x++) {
        const c = modules[y][x]
        if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) score += 3
      }
    }
    for (const line of lines) {
      // Rule 1: runs of five or more same-colour modules.
      let run = 1
      for (let i = 1; i <= line.length; i++) {
        if (i < line.length && line[i] === line[i - 1]) {
          run++
        } else {
          if (run >= 5) score += 3 + (run - 5)
          run = 1
        }
      }
      // Rule 3: finder-like 1:1:3:1:1 patterns with four light modules on one side.
      for (let i = 0; i + 11 <= line.length; i++) {
        const p = line.slice(i, i + 11)
        if (p === '10111010000' || p === '00001011101') score += 40
      }
    }
    // Rule 4: balance of dark and light modules.
    let dark = 0
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (modules[y][x]) dark++
    const pct = (dark * 100) / (size * size)
    score += Math.floor(Math.abs(pct - 50) / 5) * 10
    return score
  }

  let bestMask = 0
  let bestScore = Infinity
  for (let mask = 0; mask < 8; mask++) {
    applyMask(mask)
    drawFormat(mask)
    const score = penalty()
    if (score < bestScore) {
      bestScore = score
      bestMask = mask
    }
    applyMask(mask) // undo (data modules only)
  }
  applyMask(bestMask)
  drawFormat(bestMask)

  return { ok: true, version, size, mask: bestMask, modules }
}
