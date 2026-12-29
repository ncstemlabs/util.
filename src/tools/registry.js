import {
  Calculator, Percent, Hash, Dice, Coin, Sparkle, Picker, Key, Hourglass, Stopwatch, Flame,
  Clock, Text, Ruler, Palette, Case, Keycap, Link, Barcode, Shield,
} from '../icons.jsx'

import BasicCalc from './calc/BasicCalc.jsx'
import PercentageTool from './calc/Percentage.jsx'
import DiceTool from './random/Dice.jsx'
import CoinTool from './random/Coin.jsx'
import RandomNumberTool from './random/RandomNumber.jsx'
import PickerTool from './random/Picker.jsx'
import PasswordTool from './RandomTool.jsx'
import CountdownTool from './time/Countdown.jsx'
import StopwatchTool from './time/Stopwatch.jsx'
import PomodoroTool from './time/Pomodoro.jsx'
import UnitConverter from './convert/UnitConverter.jsx'
import { CaseTool, Base64Tool, CountTool } from './TextTools.jsx'
import { BarcodeTool, ColorTool, TimestampTool, HashTool, UrlTool, NumberTool } from './DataTools.jsx'

export const CATEGORIES = [
  { id: 'calculators', name: 'Calculators', description: 'Everyday math, percentages and number bases.' },
  { id: 'random', name: 'Random Generators', description: 'Dice, coins, numbers, picks and passwords.' },
  { id: 'time', name: 'Time & Productivity', description: 'Timers, stopwatch, clocks and text counts.' },
  { id: 'converters', name: 'Converters', description: 'Units, colors, text and developer formats.' },
]

export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))

// Single source of truth for every tool: id, copy, category, icon and component.
export const TOOLS = [
  // Calculators
  {
    id: 'basic-calc', name: 'Basic Calculator', category: 'calculators', color: '#0a84ff', Icon: Calculator, Component: BasicCalc,
    tagline: 'Add, subtract, multiply and divide, with parentheses.',
    keywords: 'math arithmetic percent parentheses divide multiply keyboard',
  },
  {
    id: 'percentage', name: 'Percentage Calculator', category: 'calculators', color: '#5e5ce6', Icon: Percent, Component: PercentageTool,
    tagline: 'Percent of a value, increase, decrease and difference.',
    keywords: 'percent increase decrease difference change ratio math',
  },
  {
    id: 'number-base', name: 'Number Base', category: 'calculators', color: '#ff9f0a', Icon: Hash, Component: NumberTool,
    tagline: 'Convert decimal, binary, hexadecimal and octal.',
    keywords: 'binary hex octal decimal base convert math',
  },
  // Random Generators
  {
    id: 'dice', name: 'Dice Roller', category: 'random', color: '#bf5af2', Icon: Dice, Component: DiceTool,
    tagline: 'Roll d4 to d100 dice, or any custom number of sides.',
    keywords: 'd4 d6 d8 d10 d12 d20 d100 roll dnd tabletop custom sides',
  },
  {
    id: 'coin', name: 'Coin Flipper', category: 'random', color: '#ff9f0a', Icon: Coin, Component: CoinTool,
    tagline: 'Flip a coin and get heads or tails.',
    keywords: 'heads tails flip toss chance',
  },
  {
    id: 'random-number', name: 'Random Number', category: 'random', color: '#30d158', Icon: Sparkle, Component: RandomNumberTool,
    tagline: 'Pick random numbers in any range, with no repeats.',
    keywords: 'generator lottery range min max unique duplicates',
  },
  {
    id: 'picker', name: 'Random Picker', category: 'random', color: '#ff375f', Icon: Picker, Component: PickerTool,
    tagline: 'Pick one winner from a list of choices.',
    keywords: 'choice choose winner list raffle decide',
  },
  {
    id: 'passwords', name: 'Password Generator', category: 'random', color: '#64d2ff', Icon: Key, Component: PasswordTool,
    tagline: 'Strong passwords, passphrases and UUIDs.',
    keywords: 'secure random uuid passphrase strength',
  },
  // Time & Productivity
  {
    id: 'countdown', name: 'Countdown Timer', category: 'time', color: '#ff9f0a', Icon: Hourglass, Component: CountdownTool,
    tagline: 'Count down hours, minutes and seconds.',
    keywords: 'timer alarm minutes hours seconds egg',
  },
  {
    id: 'stopwatch', name: 'Stopwatch', category: 'time', color: '#64d2ff', Icon: Stopwatch, Component: StopwatchTool,
    tagline: 'Time with laps and centisecond accuracy.',
    keywords: 'lap timer elapsed measure',
  },
  {
    id: 'pomodoro', name: 'Pomodoro Timer', category: 'time', color: '#ff5a4f', Icon: Flame, Component: PomodoroTool,
    tagline: 'Focus sessions with short and long breaks.',
    keywords: 'focus break timer study work',
  },
  {
    id: 'timestamp', name: 'Unix Time', category: 'time', color: '#bf5af2', Icon: Clock, Component: TimestampTool,
    tagline: 'Convert Epoch timestamps and dates both ways.',
    keywords: 'epoch unix timestamp date iso clock',
  },
  {
    id: 'counter', name: 'Text Counter', category: 'time', color: '#98989f', Icon: Text, Component: CountTool,
    tagline: 'Count words, characters, lines and reading time.',
    keywords: 'word count characters lines reading productivity',
  },
  // Converters
  {
    id: 'unit', name: 'Unit Converter', category: 'converters', color: '#30d158', Icon: Ruler, Component: UnitConverter,
    tagline: 'Length, mass, temperature, speed, area, volume, time and data.',
    keywords: 'convert length mass temperature speed area volume time storage metric imperial celsius fahrenheit',
  },
  {
    id: 'color', name: 'Color Converter', category: 'converters', color: '#ff375f', Icon: Palette, Component: ColorTool,
    tagline: 'Convert HEX, RGB and HSL, and check contrast.',
    keywords: 'hex rgb hsl palette contrast design',
  },
  {
    id: 'case', name: 'Case Converter', category: 'converters', color: '#0a84ff', Icon: Case, Component: CaseTool,
    tagline: 'Transform text between nine casing styles.',
    keywords: 'uppercase lowercase camel snake kebab title text',
  },
  {
    id: 'base64', name: 'Base64', category: 'converters', color: '#5e5ce6', Icon: Keycap, Component: Base64Tool,
    tagline: 'Encode and decode text in UTF-8.',
    keywords: 'encode decode base 64 text developer',
  },
  {
    id: 'url', name: 'URL Inspector', category: 'converters', color: '#64d2ff', Icon: Link, Component: UrlTool,
    tagline: 'Break a link into its parts and query parameters.',
    keywords: 'parse link query params encode decode developer',
  },
  {
    id: 'barcode', name: 'Barcode Generator', category: 'converters', color: '#30d158', Icon: Barcode, Component: BarcodeTool,
    tagline: 'Make Code 128, EAN-13 and UPC-A barcodes.',
    keywords: 'ean upc code128 label svg',
  },
  {
    id: 'hash', name: 'Hash', category: 'converters', color: '#bf5af2', Icon: Shield, Component: HashTool,
    tagline: 'Create SHA-1, SHA-256, SHA-384 and SHA-512 digests.',
    keywords: 'sha checksum digest crypto developer',
  },
]

// The tools most people reach for. They are pinned at the top of the home
// screen by default. Anyone can unpin them or pin other tools instead.
export const DEFAULT_PINS = [
  'basic-calc',
  'percentage',
  'dice',
  'passwords',
  'countdown',
  'stopwatch',
  'pomodoro',
  'unit',
]

export const toolById = Object.fromEntries(TOOLS.map((t) => [t.id, t]))

// Search by tool name, category, description and keywords.
// Name matches rank first, then category matches, then everything else.
export function searchTools(query, list = TOOLS) {
  const q = String(query || '').trim().toLowerCase()
  if (!q) return list
  const terms = q.split(/\s+/)
  const scored = []
  for (const t of list) {
    const cat = categoryById[t.category]
    const name = t.name.toLowerCase()
    const haystack = `${name} ${cat.name} ${t.tagline} ${t.keywords}`.toLowerCase()
    if (!terms.every((term) => haystack.includes(term))) continue
    let score = 3
    if (name.startsWith(q)) score = 0
    else if (name.includes(q)) score = 1
    else if (cat.name.toLowerCase().includes(q)) score = 2
    scored.push({ t, score })
  }
  return scored.sort((a, b) => a.score - b.score).map((x) => x.t)
}

export function toolsInCategory(categoryId) {
  return categoryId === 'all' ? TOOLS : TOOLS.filter((t) => t.category === categoryId)
}
