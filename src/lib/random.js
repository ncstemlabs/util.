// Random helpers built on the browser's cryptographic random source.

export const randInt = (min, max) => {
  const lo = Math.ceil(min)
  const hi = Math.floor(max)
  if (hi < lo) return lo
  const range = hi - lo + 1
  if (range > 4294967296) return lo + Math.floor(Math.random() * range)
  const maxUint = 4294967296
  const limit = maxUint - (maxUint % range)
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf)
  while (buf[0] >= limit)
  return lo + (buf[0] % range)
}

export function uuid() {
  if (typeof crypto.randomUUID === 'function') {
    try {
      return crypto.randomUUID()
    } catch {
      /* fall through */
    }
  }
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + x.toString(16).padStart(2, '0')).join('')
}

const WORDS = 'amber anchor apple arctic atlas basil beacon birch bloom breeze cedar cipher citrus cloud cobalt comet copper coral cosmic crest crystal dawn delta drift echo ember fawn fjord flame flint forest frost galaxy garnet gentle glide harbor hazel helix honey horizon indigo ivory jade jasmine jasper kernel lagoon lantern larch lemon lilac linen lotus lunar maple marble meadow mint mirror nebula nectar nimble noble nova oasis oak ocean olive onyx opal orbit orchid otter pearl pebble pine pixel plume polar prism quartz quiet quill raven reef ripple river robin saffron sage satin scout shale sigil silver solar spruce stellar stone summit swift talon thyme timber topaz trail tulip umber velvet verdant violet vista walnut willow winter zephyr zinc'.split(' ')

export function passphrase({ words = 4, separator = '-', capitalize = false, number = false } = {}) {
  const parts = Array.from({ length: words }, () => {
    const w = WORDS[randInt(0, WORDS.length - 1)]
    return capitalize ? w[0].toUpperCase() + w.slice(1) : w
  })
  if (number) parts.push(String(randInt(0, 99)))
  return parts.join(separator)
}

export function password({ length = 20, upper = true, lower = true, digits = true, symbols = true } = {}) {
  const sets = []
  if (upper) sets.push('ABCDEFGHJKLMNPQRSTUVWXYZ')
  if (lower) sets.push('abcdefghijkmnopqrstuvwxyz')
  if (digits) sets.push('23456789')
  if (symbols) sets.push('!@#$%^&*-_=+?')
  if (!sets.length) return ''
  const all = sets.join('')
  const out = sets.map((s) => s[randInt(0, s.length - 1)])
  while (out.length < length) out.push(all[randInt(0, all.length - 1)])
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(0, i)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out.join('')
}

// ---- Dice, coin, numbers, choice ----

export const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100]

export function rollDice(sides, count) {
  const s = Math.max(1, Math.trunc(sides))
  return Array.from({ length: count }, () => randInt(1, s))
}

export const flipCoin = () => (randInt(0, 1) === 0 ? 'heads' : 'tails')

export function generateNumbers({ min, max, count, unique }) {
  const lo = Math.ceil(min)
  const hi = Math.floor(max)
  if (count < 1) return []
  if (!unique) return Array.from({ length: count }, () => randInt(lo, hi))
  const picks = new Set()
  // Build from an index pool when the range is small, else rejection-sample.
  const size = hi - lo + 1
  if (size <= 100000) {
    const pool = Array.from({ length: size }, (_, i) => lo + i)
    for (let i = 0; i < count; i++) {
      const j = i + randInt(0, size - 1 - i)
      ;[pool[i], pool[j]] = [pool[j], pool[i]]
      picks.add(pool[i])
    }
  } else {
    while (picks.size < count) picks.add(randInt(lo, hi))
  }
  return [...picks]
}

export function pickChoice(choices, index) {
  if (!Array.isArray(choices) || choices.length === 0) return null
  const i = Number.isInteger(index) && index >= 0 && index < choices.length ? index : randInt(0, choices.length - 1)
  return choices[i]
}
