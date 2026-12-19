export function copyVoucherDraft(source) {
  const fields = { ...source.fields, so_ct: '', status: '0' }
  delete fields.stt_rec
  delete fields.id
  return { fields, lines: structuredClone(source.lines), copied: true }
}

export function voucherPayload(route, id, draft) {
  return { route, id: draft.copied ? undefined : id, fields: draft.fields, lines: draft.lines }
}

function normalize(value) {
  return String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ','d')
}

export function filterReferences(rows, query) {
  const terms = normalize(query).trim().split(/\s+/)
  return rows.filter(r => {
    const text = normalize([r.so_ct, r.ngay_ct, r.ma_kh, r.ma_ncc, r.ma_bp, r.ten_kh, r.ma_kho, r.dien_giai].join(' '))
    return terms.every(term => text.includes(term))
  })
}
export function indexBalances(rows) {
  const byItem = new Map()
  for (const row of rows) {
    const item = String(row.ma_vt ?? '').trim()
    const warehouse = String(row.ma_kho ?? '').trim()
    if (!item || !warehouse || row.ton00 == null || !Number.isFinite(Number(row.ton00))) continue
    if (!byItem.has(item)) byItem.set(item, new Map())
    const balances = byItem.get(item)
    balances.set(warehouse, (balances.get(warehouse) ?? 0) + Number(row.ton00))
  }
  return byItem
}

export function soleStockWarehouse(index,item) {
  const choices = [...(index.get(item) ?? [])].filter(([,qty])=>qty>0)
  return choices.length===1 ? choices[0][0] : ''
}

export function openingBalance(index, item, warehouse) {
  const balances = index.get(item)
  if (!balances) return ''
  const key = String(warehouse ?? '').trim()
  if (key) return String(balances.get(key) ?? '')
  return String([...balances.values()].reduce((total, value) => total + value, 0))
}

