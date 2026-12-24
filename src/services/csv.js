function csvCell(value) {
  let text = String(value ?? '')
  if (typeof value === 'string' && (/^[\t\r\n]/.test(text) || /^\s*[=+@-]/.test(text))) {
    text = "'" + text
  }
  return '"' + text.replaceAll('"', '""') + '"'
}

export function formatCsv(columns, rows) {
  const header = columns.map(column => csvCell(column.label)).join(',')
  const body = rows.map(row => columns.map(column => csvCell(row[column.key])).join(','))
  return '\uFEFF' + [header, ...body].join('\r\n') + '\r\n'
}

export function downloadCsv(title, columns, rows) {
  const blob = new Blob([formatCsv(columns, rows)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = title.replace(/[<>:"/\\|?*]/g, '-').trim() + '.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function parseImportCsv(source, columns) {
  const text = source.replace(/^\uFEFF/, '')
  // Excel uses a semicolon separator in some regional settings.
  const headerLine = text.split(/\r?\n/, 1)[0]
  const unquoted = headerLine.replace(/"(?:[^"]|"")*"/g, '')
  const separator = unquoted.includes(';') && !unquoted.includes(',') ? ';' : ','
  const records = []
  let row = []
  let cell = ''
  let quoted = false
  let closedQuote = false
  function endCell() {
    row.push(cell)
    cell = ''
    closedQuote = false
  }
  function endRow() {
    endCell()
    if (row.some(value => value.trim() !== '')) records.push(row)
    row = []
  }
  for (let index = 0; index < text.length; index++) {
    const character = text[index]
    if (quoted) {
      if (character !== '"') cell += character
      else if (text[index + 1] === '"') {
        cell += '"'
        index++
      } else {
        quoted = false
        closedQuote = true
      }
    } else if (character === separator) endCell()
    else if (character === '\r' || character === '\n') {
      if (character === '\r' && text[index + 1] === '\n') index++
      endRow()
    } else if (character === '"' && !cell && !closedQuote) quoted = true
    else if (closedQuote || character === '"') throw new Error('Dấu ngoặc kép không hợp lệ trong CSV.')
    else cell += character
  }
  if (quoted) throw new Error('Có ô chưa đóng dấu ngoặc kép.')
  endRow()
  return mapImportRows(records, columns)
}

export function mapImportRows(records, columns) {
  const [headers, ...rows] = records
  if (!headers?.length || !rows.length) throw new Error('Tệp cần có tiêu đề và ít nhất một dòng dữ liệu.')
  if (rows.length > 500) throw new Error('Mỗi lần nhập tối đa 500 dòng.')
  const aliases = new Map()
  for (const column of columns) {
    for (const name of new Set([column.key, column.label])) {
      const normalized = name.trim().toLowerCase()
      const matches = aliases.get(normalized) || []
      matches.push(column.key)
      aliases.set(normalized, matches)
    }
  }
  const keys = headers.map(name => {
    const exact = columns.find(column => column.key.toLowerCase() === String(name).trim().toLowerCase())
    if (exact) return exact.key
    const matches = aliases.get(String(name).trim().toLowerCase())
    if (matches?.length !== 1) throw new Error('Tiêu đề cột không hợp lệ hoặc không duy nhất: ' + name)
    return matches[0]
  })
  if (new Set(keys).size !== keys.length) throw new Error('Tệp có cột trùng.')
  return rows.map((row, index) => {
    if (row.length !== keys.length) throw new Error('Số ô không khớp ở dòng ' + (index + 2) + '.')
    return Object.fromEntries(keys.map((key, position) => [key, row[position]]))
  })
}
