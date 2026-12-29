// Pure logic for the everyday tools: loan/EMI, BMI, tip, date difference and age.

const DAY = 86400000
export const CURRENCIES = ['$', '€', '£', '₹', '¥']
export const CM_PER_INCH = 2.54
export const KG_PER_POUND = 0.45359237

// Read a non-negative number from a text field. Returns null when empty, NaN when invalid.
export function parseAmount(text) {
  const t = String(text ?? '').trim().replace(/,/g, '')
  if (t === '') return null
  if (!/^[+]?(\d+\.?\d*|\.\d+)$/.test(t)) return NaN
  const n = Number(t)
  return Number.isFinite(n) ? n : NaN
}

// Round to a fixed number of decimals, then group thousands.
export function formatNumber(n, digits = 2) {
  if (!Number.isFinite(n)) return '—'
  const f = 10 ** digits
  const rounded = Math.round((n + Number.EPSILON) * f) / f
  return rounded.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

/* ---------------- Loan / EMI ---------------- */

export function loanSummary({ principal, annualRate, months }) {
  const n = Math.round(months)
  if (!(principal > 0) || !(annualRate >= 0) || !(n >= 1)) return null
  const r = annualRate / 100 / 12
  const payment = r === 0 ? principal / n : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1)
  if (!Number.isFinite(payment) || payment <= 0) return null
  const total = payment * n
  return { payment, total, interest: total - principal, months: n }
}

/* ---------------- BMI ---------------- */

export const BMI_BANDS = [
  { id: 'under', label: 'Underweight', range: 'Below 18.5' },
  { id: 'normal', label: 'Normal weight', range: '18.5 – 24.9' },
  { id: 'over', label: 'Overweight', range: '25 – 29.9' },
  { id: 'obese', label: 'Obesity', range: '30 or more' },
]

export function bmiInfo({ cm, kg }) {
  if (!(cm > 0) || !(kg > 0)) return null
  const m = cm / 100
  const bmi = kg / (m * m)
  if (!Number.isFinite(bmi)) return null
  const band = bmi < 18.5 ? BMI_BANDS[0] : bmi < 25 ? BMI_BANDS[1] : bmi < 30 ? BMI_BANDS[2] : BMI_BANDS[3]
  return { bmi, band, healthyMin: 18.5 * m * m, healthyMax: 24.9 * m * m }
}

/* ---------------- Tip ---------------- */

export function tipSummary({ bill, tipPercent, people }) {
  if (!(bill >= 0) || !(tipPercent >= 0)) return null
  const count = Math.max(1, Math.floor(people || 1))
  const tip = (bill * tipPercent) / 100
  const total = bill + tip
  return { tip, total, people: count, perPerson: total / count, tipPerPerson: tip / count }
}

/* ---------------- Dates ---------------- */

const pad = (n) => String(n).padStart(2, '0')

// UTC date from a full year number. Date.UTC alone would turn years 0–99 into
// 1900–1999, so the year is set directly.
function utcDate(year, month, day) {
  const dt = new Date(0)
  dt.setUTCFullYear(year, month, day)
  dt.setUTCHours(0, 0, 0, 0)
  return dt
}

// Parse "YYYY-MM-DD" as a UTC calendar date. Returns null for anything else.
export function parseIsoDate(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text ?? '').trim())
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  const dt = utcDate(y, mo - 1, d)
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null
  return dt
}

export function toIsoDate(date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

// Today as a local calendar date (what the date picker shows).
export function todayIso(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function isoPlusDays(iso, days) {
  const d = parseIsoDate(iso)
  if (!d) return ''
  return toIsoDate(new Date(d.getTime() + days * DAY))
}

function daysInMonth(year, month) {
  return utcDate(year, month + 1, 0).getUTCDate()
}

// Add calendar months to a UTC date. The day is clamped to the end of the month.
export function addMonths(date, n) {
  const total = date.getUTCMonth() + n
  const year = date.getUTCFullYear() + Math.floor(total / 12)
  const month = ((total % 12) + 12) % 12
  const day = Math.min(date.getUTCDate(), daysInMonth(year, month))
  return utcDate(year, month, day)
}

export function formatDateLong(iso) {
  const d = parseIsoDate(iso)
  if (!d) return ''
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' }).format(d)
}

export function dateDiff(startIso, endIso, includeEnd = false) {
  let a = parseIsoDate(startIso)
  let b = parseIsoDate(endIso)
  if (!a || !b) return null
  const swapped = b < a
  let start = a
  let end = b
  if (swapped) {
    start = b
    end = a
  }
  const baseDays = Math.round((end - start) / DAY)
  const days = baseDays + (includeEnd ? 1 : 0)
  const weeks = Math.floor(days / 7)
  const extraDays = days % 7

  // Whole calendar months from start to end, then the leftover days.
  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + (end.getUTCMonth() - start.getUTCMonth())
  if (addMonths(start, months) > end) months--
  if (months < 0) months = 0
  const restDays = Math.round((end - addMonths(start, months)) / DAY) + (includeEnd ? 1 : 0)

  // Weekdays in the same span: days after the start up to the end, plus the start
  // when inclusive. Counted as whole weeks (5 weekdays each) plus the leftover days,
  // so very long ranges stay instant.
  const spanDays = baseDays + (includeEnd ? 1 : 0)
  const firstDow = (start.getUTCDay() + (includeEnd ? 0 : 1)) % 7
  let weekdays = Math.floor(spanDays / 7) * 5
  for (let i = 0; i < spanDays % 7; i++) {
    const dow = (firstDow + i) % 7
    if (dow !== 0 && dow !== 6) weekdays++
  }

  return { swapped, includeEnd, days, weeks, extraDays, months, restDays, weekdays }
}

export function ageInfo(dobIso, onIso) {
  const dob = parseIsoDate(dobIso)
  const on = parseIsoDate(onIso)
  if (!dob || !on) return null
  if (dob > on) return { future: true }

  // Count whole calendar months from the birth date itself. Anchoring every step
  // on the birth date keeps February 29 birthdays normalized: Feb 28 in a leap
  // year is 27 years, 11 months and 30 days after Feb 29 2000, never 12 months.
  let totalMonths = (on.getUTCFullYear() - dob.getUTCFullYear()) * 12 + (on.getUTCMonth() - dob.getUTCMonth())
  if (addMonths(dob, totalMonths) > on) totalMonths--
  if (totalMonths < 0) totalMonths = 0
  const anchor = addMonths(dob, totalMonths)
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  const days = Math.round((on - anchor) / DAY)

  const totalDays = Math.round((on - dob) / DAY)
  const totalWeeks = Math.floor(totalDays / 7)
  const extraDays = totalDays % 7

  // Next birthday, with February 29 falling on February 28 in common years.
  const birthdayIn = (year) => utcDate(year, dob.getUTCMonth(), Math.min(dob.getUTCDate(), daysInMonth(year, dob.getUTCMonth())))
  let next = birthdayIn(on.getUTCFullYear())
  if (next < on) next = birthdayIn(on.getUTCFullYear() + 1)
  const untilBirthday = Math.round((next - on) / DAY)

  return {
    future: false,
    years,
    months,
    days,
    totalDays,
    totalMonths,
    totalWeeks,
    extraDays,
    untilBirthday,
    birthdayToday: untilBirthday === 0,
    nextBirthdayIso: toIsoDate(next),
  }
}
