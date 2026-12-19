// Unit conversion tables. Linear units store a factor to the category base unit.
// Temperature is handled with explicit functions.

const linear = (id, name, symbol, factor) => ({ id, name, symbol, factor })

export const UNIT_CATEGORIES = [
  {
    id: 'length',
    name: 'Length',
    defaultFrom: 'm',
    defaultTo: 'ft',
    units: [
      linear('mm', 'Millimeter', 'mm', 0.001),
      linear('cm', 'Centimeter', 'cm', 0.01),
      linear('m', 'Meter', 'm', 1),
      linear('km', 'Kilometer', 'km', 1000),
      linear('in', 'Inch', 'in', 0.0254),
      linear('ft', 'Foot', 'ft', 0.3048),
      linear('yd', 'Yard', 'yd', 0.9144),
      linear('mi', 'Mile', 'mi', 1609.344),
      linear('nmi', 'Nautical mile', 'nmi', 1852),
    ],
  },
  {
    id: 'mass',
    name: 'Mass',
    defaultFrom: 'kg',
    defaultTo: 'lb',
    units: [
      linear('mg', 'Milligram', 'mg', 0.001),
      linear('g', 'Gram', 'g', 1),
      linear('kg', 'Kilogram', 'kg', 1000),
      linear('t', 'Metric ton', 't', 1000000),
      linear('oz', 'Ounce', 'oz', 28.349523125),
      linear('lb', 'Pound', 'lb', 453.59237),
      linear('st', 'Stone', 'st', 6350.29318),
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
    defaultFrom: 'c',
    defaultTo: 'f',
    kind: 'temperature',
    units: [
      { id: 'c', name: 'Celsius', symbol: '°C', toBase: (v) => v + 273.15, fromBase: (k) => k - 273.15 },
      { id: 'f', name: 'Fahrenheit', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9 + 273.15, fromBase: (k) => ((k - 273.15) * 9) / 5 + 32 },
      { id: 'k', name: 'Kelvin', symbol: 'K', toBase: (v) => v, fromBase: (k) => k },
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    defaultFrom: 'kmh',
    defaultTo: 'mph',
    units: [
      linear('ms', 'Meter per second', 'm/s', 1),
      linear('kmh', 'Kilometer per hour', 'km/h', 1000 / 3600),
      linear('mph', 'Mile per hour', 'mph', 0.44704),
      linear('knot', 'Knot', 'kn', 1852 / 3600),
      linear('fts', 'Foot per second', 'ft/s', 0.3048),
    ],
  },
  {
    id: 'area',
    name: 'Area',
    defaultFrom: 'm2',
    defaultTo: 'ft2',
    units: [
      linear('mm2', 'Square millimeter', 'mm²', 1e-6),
      linear('cm2', 'Square centimeter', 'cm²', 1e-4),
      linear('m2', 'Square meter', 'm²', 1),
      linear('ha', 'Hectare', 'ha', 10000),
      linear('km2', 'Square kilometer', 'km²', 1e6),
      linear('in2', 'Square inch', 'in²', 0.00064516),
      linear('ft2', 'Square foot', 'ft²', 0.09290304),
      linear('ac', 'Acre', 'ac', 4046.8564224),
      linear('mi2', 'Square mile', 'mi²', 2589988.110336),
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    defaultFrom: 'l',
    defaultTo: 'gal',
    units: [
      linear('ml', 'Milliliter', 'mL', 0.001),
      linear('l', 'Liter', 'L', 1),
      linear('m3', 'Cubic meter', 'm³', 1000),
      linear('tsp', 'Teaspoon (US)', 'tsp', 0.00492892159375),
      linear('tbsp', 'Tablespoon (US)', 'tbsp', 0.01478676478125),
      linear('floz', 'Fluid ounce (US)', 'fl oz', 0.0295735295625),
      linear('cup', 'Cup (US)', 'cup', 0.2365882365),
      linear('pt', 'Pint (US)', 'pt', 0.473176473),
      linear('qt', 'Quart (US)', 'qt', 0.946352946),
      linear('gal', 'Gallon (US)', 'gal', 3.785411784),
    ],
  },
  {
    id: 'time',
    name: 'Time',
    defaultFrom: 'h',
    defaultTo: 'min',
    units: [
      linear('ms', 'Millisecond', 'ms', 0.001),
      linear('s', 'Second', 's', 1),
      linear('min', 'Minute', 'min', 60),
      linear('h', 'Hour', 'h', 3600),
      linear('d', 'Day', 'd', 86400),
      linear('wk', 'Week', 'wk', 604800),
      linear('mo', 'Month (30 days)', 'mo', 2592000),
      linear('yr', 'Year (365 days)', 'yr', 31536000),
    ],
  },
  {
    id: 'digital',
    name: 'Digital storage',
    defaultFrom: 'mb',
    defaultTo: 'gb',
    units: [
      linear('bit', 'Bit', 'b', 0.125),
      linear('byte', 'Byte', 'B', 1),
      linear('kb', 'Kilobyte', 'KB', 1024),
      linear('mb', 'Megabyte', 'MB', 1024 ** 2),
      linear('gb', 'Gigabyte', 'GB', 1024 ** 3),
      linear('tb', 'Terabyte', 'TB', 1024 ** 4),
      linear('pb', 'Petabyte', 'PB', 1024 ** 5),
    ],
  },
]

export const categoryById = Object.fromEntries(UNIT_CATEGORIES.map((c) => [c.id, c]))

export function findUnit(categoryId, unitId) {
  const cat = categoryById[categoryId]
  if (!cat) return null
  return cat.units.find((u) => u.id === unitId) || null
}

export function convertUnits(value, categoryId, fromId, toId) {
  const cat = categoryById[categoryId]
  if (!cat) return NaN
  const from = findUnit(categoryId, fromId)
  const to = findUnit(categoryId, toId)
  if (!from || !to) return NaN
  if (cat.kind === 'temperature') return to.fromBase(from.toBase(value))
  return (value * from.factor) / to.factor
}

// Readable number for the unit converter: up to 12 significant digits,
// grouped thousands, and scientific notation only for extreme values.
export function formatConverted(n) {
  if (!Number.isFinite(n)) return '—'
  if (n === 0) return '0'
  const abs = Math.abs(n)
  if (abs >= 1e15 || abs < 1e-9) {
    return n
      .toExponential(6)
      .replace(/\.?0+e/, 'e')
      .replace('e+', 'e')
  }
  try {
    return new Intl.NumberFormat(undefined, { maximumSignificantDigits: 12 }).format(n)
  } catch {
    return String(Number(n.toPrecision(12)))
  }
}

// Plain machine-friendly value for the copy button.
export function plainConverted(n) {
  if (!Number.isFinite(n)) return ''
  return String(Number(n.toPrecision(12)))
}
