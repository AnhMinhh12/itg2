const NUMERIC_FORMATS = new Set([
  'FORMAT_SL', 'FORMAT_TIEN', 'FORMAT_TIEN_NT', 'FORMAT_GIA', 'FORMAT_GIA_NT',
  'FORMAT_NUMBER', 'FORMAT_HESO', 'FORMAT_TY_GIA',
])

const CHECKBOX_FORMATS = new Set(['CHECKBOX', 'CHECKBOX_ROLE'])

export function isCheckboxColumn(col) {
  return CHECKBOX_FORMATS.has(col?.format) || /_yn$/i.test(col?.key || '')
}

export function isDateColumn(col) {
  return col?.format === 'FORMAT_DATE_GRID' || /^(ngay_|date\d|valid_from|valid_to|start_date|end_date)/i.test(col?.key || '')
}

export function isNumericColumn(col) {
  return NUMERIC_FORMATS.has(col?.format) || col?.align === 'right'
}

export function isTruthyFlag(value) {
  if (typeof value === 'boolean') return value
  const s = String(value ?? '').trim().toLowerCase()
  return s === '1' || s === 'true' || s === 't' || s === 'có' || s === 'y'
}

export function formatSpacedNumber(value, decimals = null, fixed = false) {
  if (value === null || value === undefined || value === '') return ''
  const num = Number(value)
  if (!Number.isFinite(num)) return String(value)
  let raw
  if (decimals === null) {
    raw = String(num)
  } else if (fixed) {
    raw = num.toFixed(decimals)
  } else {
    raw = num.toFixed(decimals).replace(/(\.\d*?)0+$/, (_, p) => (p === '.' ? '' : p))
  }
  const [intPart, decPart] = raw.split('.')
  const spaced = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return decPart !== undefined ? `${spaced}.${decPart}` : spaced
}

export function formatCellValue(value, col) {
  if (value === null || value === undefined || value === '') return ''
  if (isCheckboxColumn(col)) return isTruthyFlag(value) ? '✓' : ''

  const text = String(value).trim()
  if (!text) return ''

  // Format ISO dates and suppress 3SERP sentinel dates (1899-12-31, 0000-12-31, 1900-01-01)
  if (isDateColumn(col) || /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(text)) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(text)
    if (m) {
      const year = Number(m[1])
      if (year <= 1900) return ''
      return `${m[3]}/${m[2]}/${m[1]}`
    }
  }

  // Format time strings with excessive fractional seconds (e.g. 08:33:56.558610 -> 08:33:56)
  if (col?.format === 'FORMAT_TIME' || /^(time\d|gio_|start_time|end_time)/i.test(col?.key || '')) {
    const tm = /^(\d{2}:\d{2}:\d{2})\.\d+/.exec(text)
    if (tm) return tm[1]
    return text
  }

  // Format numbers according to 3SERP 1002 style (space thousands separator, dot decimal)
  if (NUMERIC_FORMATS.has(col?.format)) {
    const num = Number(value)
    if (Number.isFinite(num)) {
      if (col.format === 'FORMAT_SL') return formatSpacedNumber(num, 4, true)
      if (col.format === 'FORMAT_TY_GIA') return formatSpacedNumber(num, 5, true)
      if (col.format === 'FORMAT_TIEN') return formatSpacedNumber(num, 0)
      if (col.format === 'FORMAT_TIEN_NT') return formatSpacedNumber(num, 2)
      if (col.format === 'FORMAT_GIA' || col.format === 'FORMAT_GIA_NT') return formatSpacedNumber(num, 5, false)
      return formatSpacedNumber(num, 4, false)
    }
  }

  return text
}

/**
 * Computes sticky `left` offsets (in px) for consecutive frozen columns starting from `baseLeft`.
 */
export function computeFrozenOffsets(columns, baseLeft = 76) {
  const offsets = new Map()
  let left = baseLeft
  for (const col of columns) {
    if (!col.frozen) continue
    offsets.set(col.key, left)
    left += Number(col.width) || 120
  }
  return offsets
}

/**
 * Builds 2-level table header metadata when at least one column starts a groupHeader.
 * Returns null if no group headers are active.
 */
export function buildHeaderGroups(columns) {
  if (!columns.some((c) => c.groupHeader?.text && c.groupHeader.length > 0)) return null
  const topRow = []
  const bottomRow = []
  let i = 0
  while (i < columns.length) {
    const col = columns[i]
    if (col.groupHeader?.text && col.groupHeader.length > 0) {
      const span = Math.min(col.groupHeader.length, columns.length - i)
      topRow.push({
        type: 'group',
        key: `grp-${col.key}-${i}`,
        label: col.groupHeader.text,
        colSpan: span,
      })
      for (let j = 0; j < span; j++) {
        bottomRow.push(columns[i + j])
      }
      i += span
    } else {
      topRow.push({
        type: 'single',
        key: col.key,
        col,
        rowSpan: 2,
      })
      i += 1
    }
  }
  return { topRow, bottomRow }
}

/**
 * Computes numeric sums for footer total rows.
 * Returns null if no column should be totaled.
 */
export function computeColumnTotals(columns, rows, forceNumeric = false) {
  if (!rows?.length) return null
  const totals = {}
  let hasAny = false
  for (const col of columns) {
    const shouldTotal =
      col.footerTotal ||
      (forceNumeric &&
        isNumericColumn(col) &&
        !isCheckboxColumn(col) &&
        !/^(stt|id|nam|thang|ty_gia|he_so|thue_suat|pt_ck|gia)/i.test(col.key || ''))
    if (!shouldTotal) continue
    let sum = 0
    let foundNum = false
    for (const r of rows) {
      const n = Number(r[col.key])
      if (r[col.key] !== '' && r[col.key] !== null && r[col.key] !== undefined && Number.isFinite(n)) {
        sum += n
        foundNum = true
      }
    }
    if (foundNum) {
      totals[col.key] = sum
      hasAny = true
    }
  }
  return hasAny ? totals : null
}
