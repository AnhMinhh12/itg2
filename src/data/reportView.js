// Resolve sys_reportparams tokens in the browser's local time zone.
export function reportDefaults(fields, today = new Date()) {
  const pad = n => String(n).padStart(2, '0')
  const month = pad(today.getMonth() + 1)
  const year = String(today.getFullYear())
  const tokens = {
    START_MONTH: '01/' + month + '/' + year,
    CURRENT_DATE: pad(today.getDate()) + '/' + month + '/' + year,
    CURRENT_TIME: [today.getHours(), today.getMinutes(), today.getSeconds()].map(pad).join(':'),
    FORMAT_YEAR: year,
    END_MONTH: month,
  }
  return Object.fromEntries(fields.map(({key, type, required, options, defaultValue: v}) => {
    let resolved = Object.hasOwn(tokens, v) ? tokens[v] : v ?? ''
    if (resolved === '' && type === 'select' && required && Array.isArray(options) && options.length) {
      const first = options.find((opt) => {
        const val = typeof opt === 'object' && opt !== null ? (opt.value ?? opt.key ?? '') : opt
        return String(val).trim() !== '' && String(val).trim() !== 'Chọn'
      })
      if (first !== undefined) {
        resolved = typeof first === 'object' && first !== null ? String(first.value ?? first.key ?? '') : String(first)
      }
    }
    return [key, resolved]
  }))
}

// Keep field keys from the active template. Never relabel the raw document grid.
export function reportView(route, columns, headers, values) {
  if (!headers) return null
  const year = String(values.cnam || values.nam || new Date().getFullYear())
  const month = String(values.dfrom || values.dto || '').match(/(\d{2}\/\d{4})$/)?.[1] ||
    new Date().toLocaleDateString('vi-VN',{month:'2-digit',year:'numeric'})
  const rows = headers.map(row => row.map(s => s.replaceAll('{year}', year).replace('{month}', month)))
  const spans = route.endsWith('/SOBCQuyTrinhBH') ? [1,9,4,4] :
    rows[0].map((_,i) => i === rows[0].length - 1 ? rows[1]?.length || 1 : 1)
  const captions = rows[0].filter((_,i) => spans[i] === 1).concat(rows[1] || [])
  const fields = [...columns]
  if (route.endsWith('/INBKNhapXuatTheoLo')) fields.splice(1,0,{key:'stt',width:50})
  if (rows.length > 1 && !route.endsWith('/SOBCQuyTrinhBH')) {
    // Dynamic measures have no static key in sys_gridconfig.
    rows[1].forEach((_,i) => fields.push({key:'__measure'+i,width:125}))
  }
  const offset = captions.length - fields.length
  if (offset < 0 || offset > 2 || !captions.slice(0,offset).every(s => /^(#|STT)$/i.test(s))) return null
  return {rows, spans, offset, columns:fields.map((c,i) => ({...c,label:captions[i+offset]}))}
}
