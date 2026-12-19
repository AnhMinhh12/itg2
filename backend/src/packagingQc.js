import {sampleOutcome,sampleConclusion} from '../../src/data/qualitySamples.js'
// Phase 3 Backend: Real QR serial generation (dmvt_intem + intem_log),
// Carton Split / Merge with lineage tracking, Pallet Packing,
// QC Auto-Evaluation (qcdmvtct min/max), and Multi-level BOM Explosion (mfbom + dmqddvt).

import { writeAuditLog } from './erpCore.js'

export function ensurePackagingTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _local_carton_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      parent_serial TEXT NOT NULL,
      child_serial TEXT NOT NULL,
      ma_vt TEXT DEFAULT '',
      quantity REAL DEFAULT 0,
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_carton_hist_parent ON _local_carton_history(parent_serial);
    CREATE INDEX IF NOT EXISTS idx_carton_hist_child ON _local_carton_history(child_serial);
  `)
}

function nextSerial(db, tableIndex, maVt, ngayIn) {
  const iso = /^\d{4}-\d{2}-\d{2}/.test(String(ngayIn || ''))
    ? String(ngayIn).slice(0, 10)
    : new Date().toISOString().slice(0, 10)
  const yyyymmdd = iso.replaceAll('-', '')
  let seq = 1
  if (tableIndex.has('dmvt_intem')) {
    const existing = db
      .prepare('SELECT rowid AS id, stt FROM dmvt_intem WHERE ma_vt = ? AND date(ngay_in) = date(?) LIMIT 1')
      .get(maVt, iso)
    if (existing) {
      seq = Number(existing.stt || 0) + 1
      db.prepare('UPDATE dmvt_intem SET stt = ? WHERE rowid = ?').run(seq, existing.id)
    } else {
      db.prepare('INSERT INTO dmvt_intem (ma_vt, ngay_in, stt) VALUES (?, ?, 1)').run(maVt, iso)
      seq = 1
    }
  }
  const used = db.prepare('SELECT 1 FROM intem_log WHERE id_tem = ? LIMIT 1')
  let suffix = Number(String(Date.now()).slice(-6) + String(seq).padStart(6, '0'))
  let serial
  do {
    serial = yyyymmdd + String(suffix++).padStart(12,'0')
  } while (used.get(serial))
  return { serial, seq, iso }
}

function requireAvailable(db,row) {
  if(['SPLIT','MERGED'].includes(row.status))throw Error('Thùng đã tách hoặc gộp: '+row.id_tem)
  if(db.prepare("SELECT 1 FROM pallet WHERE serial_tem=? AND status='1' LIMIT 1").get(row.id_tem))throw Error('Thùng đã đóng pallet: '+row.id_tem)
  const meta=parseTagMeta(row)
  const quantity=Number(meta.so_luong??meta.quantity)
  if(!meta.ma_vt || !Number.isFinite(quantity) || quantity<=0)throw Error('Không xác định được vật tư hoặc số lượng của thùng '+row.id_tem)
  return {...meta,so_luong:quantity}
}

function parseTagMeta(tagRow) {
  if (!tagRow?.data_tem) return {}
  try {
    const parsed = JSON.parse(tagRow.data_tem)
    return Array.isArray(parsed) ? parsed[0] || {} : parsed || {}
  } catch {
    return {}
  }
}

export function generateQrLabels(db, tableIndex, { maVt, maLo = '', maKho = 'KHOTP00', quantity = 1, copies = 1, ngayIn = '', kind = 'Products' } = {}) {
  const sku = String(maVt || '').trim()
  if (!sku) throw Object.assign(new Error('Vui lòng nhập mã vật tư.'), { status: 400 })
  const count = Number(copies)
  if (!Number.isSafeInteger(count) || count < 1 || count > 50) {
    throw Object.assign(new Error('Số bản tem phải từ 1 đến 50.'), { status: 400 })
  }
  const qty = Number(quantity)
  if(!Number.isFinite(qty)||qty<=0) throw Object.assign(Error('Số lượng tem phải lớn hơn 0.'),{status:400})
  const item = tableIndex.has('dmvt') ? db.prepare('SELECT ten_vt, dvt, ma_kh FROM dmvt WHERE ma_vt = ? LIMIT 1').get(sku) : null

  db.exec('BEGIN IMMEDIATE')
  try {
    ensurePackagingTables(db)
    const created = []
    for (let i = 0; i < count; i++) {
      const { serial, seq, iso } = nextSerial(db, tableIndex, sku, ngayIn)
      const dataTem = JSON.stringify([{
        id_tem: serial,
        ma_vt: sku,
        ten_vt: item?.ten_vt || '',
        dvt: item?.dvt || 'PCS',
        ma_lo: maLo || iso.replaceAll('-', '').slice(2),
        so_luong: qty,
        box_no: seq,
        ma_kho: maKho,
        kind,
      }])
      db.prepare(`
        INSERT INTO intem_log (id_tem, data_tem, status, nxt, ma_kho, ma_vi_tri, date0, time0, box_no, status_qc)
        VALUES (?, ?, '1', 1, ?, '', ?, time('now','localtime'), ?, 0)
      `).run(serial, dataTem, maKho, iso, seq)
      created.push({ serial, ma_vt: sku, ten_vt: item?.ten_vt || '', dvt: item?.dvt || 'PCS', ma_lo: maLo || iso.replaceAll('-', '').slice(2), so_luong: qty, box_no: seq, date: iso })
    }
    writeAuditLog(db, { action: 'GENERATE_QR', entity: kind, refId: sku, summary: `Sinh ${count} tem QR cho ${sku}` })
    db.exec('COMMIT')
    return { ok: true, labels: created }
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export function splitCarton(db, tableIndex, { serial, splitCount = 2, quantities = null } = {}) {
  const srcSerial = String(serial || '').trim()
  if (!srcSerial) throw Object.assign(new Error('Nhập serial thùng cần tách.'), { status: 400 })

  const parent = db.prepare('SELECT rowid AS id, * FROM intem_log WHERE id_tem = ? LIMIT 1').get(srcSerial)
  if (!parent) throw Object.assign(new Error(`Không tìm thấy serial thùng "${srcSerial}" trong SQLite.`), { status: 404 })
  if (parent.status === 'SPLIT' || parent.status === 'MERGED') {
    throw Object.assign(new Error(`Thùng "${srcSerial}" đã ở trạng thái ${parent.status}, không thể tách tiếp.`), { status: 400 })
  }

  const meta = requireAvailable(db,parent)
  const parentQty = meta.so_luong
  const parts = Array.isArray(quantities) && quantities.length >= 2
    ? quantities.map(Number)
    : (() => {
        const n = Number(splitCount)
        if (!Number.isSafeInteger(n) || n < 2 || n > 20) throw Object.assign(new Error('Số thùng tách phải từ 2 đến 20.'), { status: 400 })
        const each = Math.floor((parentQty / n) * 10000) / 10000
        return Array.from({ length: n }, (_, i) => (i === n - 1 ? Math.round((parentQty - each * (n - 1)) * 10000) / 10000 : each))
      })()

  if (parts.some((p) => !Number.isFinite(p) || p <= 0)) {
    throw Object.assign(new Error('Số lượng từng thùng tách phải lớn hơn 0.'), { status: 400 })
  }

  if(parts.length>20 || Math.abs(parts.reduce((a,b)=>a+b,0)-parentQty)>1e-8)throw Error('Tổng số lượng sau tách phải bằng thùng gốc, tối đa 20 thùng.')
  const sku = meta.ma_vt
  db.exec('BEGIN IMMEDIATE')
  try {
    ensurePackagingTables(db)
    db.prepare("UPDATE intem_log SET status = 'SPLIT' WHERE rowid = ?").run(parent.id)
    const children = []
    for (const qty of parts) {
      const { serial: childSerial, seq, iso } = nextSerial(db, tableIndex, sku, '')
      const childMeta = JSON.stringify([{ ...meta, id_tem: childSerial, so_luong: qty, parent_tem: srcSerial, box_no: seq }])
      db.prepare(`
        INSERT INTO intem_log (id_tem, data_tem, status, nxt, ma_kho, ma_vi_tri, date0, time0, box_no, status_qc)
        VALUES (?, ?, '1', ?, ?, ?, ?, time('now','localtime'), ?, ?)
      `).run(childSerial, childMeta, parent.nxt ?? 1, parent.ma_kho || '', parent.ma_vi_tri || '', iso, seq, parent.status_qc ?? 0)
      db.prepare(`
        INSERT INTO _local_carton_history (action, parent_serial, child_serial, ma_vt, quantity, note, created_at)
        VALUES ('SPLIT', ?, ?, ?, ?, 'Tách thùng cục bộ', datetime('now','localtime'))
      `).run(srcSerial, childSerial, sku, qty)
      children.push({ serial: childSerial, ma_vt: sku, so_luong: qty, box_no: seq, ma_kho: parent.ma_kho || '' })
    }
    writeAuditLog(db, { action: 'SPLIT_CARTON', entity: 'intem_log', refId: srcSerial, summary: `Tách ${srcSerial} thành ${children.length} thùng mới` })
    db.exec('COMMIT')
    return { ok: true, parentSerial: srcSerial, children }
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export function mergeCartons(db, tableIndex, { serials = [] } = {}) {
  const unique = [...new Set((serials || []).map((s) => String(s || '').trim()).filter(Boolean))]
  if (unique.length < 2) throw Object.assign(new Error('Cần ít nhất 2 serial thùng để gộp.'), { status: 400 })

  const sources = unique.map((s) => {
    const row = db.prepare('SELECT rowid AS id, * FROM intem_log WHERE id_tem = ? LIMIT 1').get(s)
    if (!row) throw Object.assign(new Error(`Không tìm thấy serial "${s}".`), { status: 404 })
    if (row.status === 'SPLIT' || row.status === 'MERGED') {
      throw Object.assign(new Error(`Thùng "${s}" đã ở trạng thái ${row.status}.`), { status: 400 })
    }
    return { row, meta: requireAvailable(db,row) }
  })

  if (sources.some(({meta,row})=>['ma_vt','ma_lo','dvt'].some(k=>String(meta[k]??'').trim()!==String(sources[0].meta[k]??'').trim()) || row.ma_kho!==sources[0].row.ma_kho))
    throw Error('Chỉ gộp thùng cùng vật tư, lô, đơn vị tính và kho.')
  const sku = sources[0].meta.ma_vt
  const totalQty = sources.reduce((sum, s) => sum + (Number(s.meta.so_luong || s.meta.quantity || 1) || 0), 0)

  db.exec('BEGIN IMMEDIATE')
  try {
    ensurePackagingTables(db)
    const { serial: mergedSerial, seq, iso } = nextSerial(db, tableIndex, sku, '')
    const mergedMeta = JSON.stringify([{ ...sources[0].meta, id_tem: mergedSerial, so_luong: totalQty, merged_from: unique, box_no: seq }])
    db.prepare(`
      INSERT INTO intem_log (id_tem, data_tem, status, nxt, ma_kho, ma_vi_tri, date0, time0, box_no, status_qc)
      VALUES (?, ?, '1', ?, ?, ?, ?, time('now','localtime'), ?, ?)
    `).run(mergedSerial, mergedMeta, sources[0].row.nxt ?? 1, sources[0].row.ma_kho || '', sources[0].row.ma_vi_tri || '', iso, seq, sources[0].row.status_qc ?? 0)

    for (const s of sources) {
      db.prepare("UPDATE intem_log SET status = 'MERGED' WHERE rowid = ?").run(s.row.id)
      db.prepare(`
        INSERT INTO _local_carton_history (action, parent_serial, child_serial, ma_vt, quantity, note, created_at)
        VALUES ('MERGE', ?, ?, ?, ?, 'Gộp thùng cục bộ', datetime('now','localtime'))
      `).run(s.row.id_tem, mergedSerial, sku, Number(s.meta.so_luong || 0))
    }
    writeAuditLog(db, { action: 'MERGE_CARTONS', entity: 'intem_log', refId: mergedSerial, summary: `Gộp ${unique.length} thùng thành ${mergedSerial}` })
    db.exec('COMMIT')
    return { ok: true, mergedSerial, ma_vt: sku, totalQty, sourceSerials: unique }
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export function packPallet(db, tableIndex, { serials = [], maLo = '' } = {}) {
  const unique = [...new Set((serials || []).map((s) => String(s || '').trim()).filter(Boolean))]
  if (!unique.length) throw Object.assign(new Error('Nhập ít nhất 1 serial thùng để đóng pallet.'), { status: 400 })

  const tags = unique.map((s) => {
    const row = db.prepare('SELECT rowid AS id, * FROM intem_log WHERE id_tem = ? LIMIT 1').get(s)
    if (!row) throw Object.assign(new Error(`Không tìm thấy serial "${s}".`), { status: 404 })
    return { row, meta: requireAvailable(db,row) }
  })

  const totalQty = tags.reduce((sum, t) => sum + (Number(t.meta.so_luong || 1) || 0), 0)
  const lot = maLo || tags[0].meta.ma_lo || ''
  if(tags.some(t=>(t.meta.ma_lo||'')!==lot || t.meta.ma_vt!==tags[0].meta.ma_vt || t.meta.dvt!==tags[0].meta.dvt))throw Error('Không thể dùng một tem pallet cho nhiều vật tư, đơn vị hoặc lô.')
  const iso = new Date().toISOString().slice(0, 10)
  const idPallet = `PLT-${iso.replaceAll('-', '')}-${String(Date.now()).slice(-6)}`

  db.exec('BEGIN IMMEDIATE')
  try {
    ensurePackagingTables(db)
    for (const t of tags) {
      db.prepare(`
        INSERT INTO pallet (id_pallet, serial_tem, type_tem, so_luong_thung, so_luong, ma_lo, ngay_sx, status, date0, time0)
        VALUES (?, ?, '2', ?, ?, ?, ?, '1', ?, time('now','localtime'))
      `).run(idPallet, t.row.id_tem, unique.length, totalQty, lot, iso, iso)
    }
    writeAuditLog(db, { action: 'PACK_PALLET', entity: 'pallet', refId: idPallet, summary: `Đóng pallet ${idPallet} gồm ${unique.length} thùng` })
    db.exec('COMMIT')
    return { ok: true, id_pallet: idPallet, cartons: unique.length, totalQty, ma_lo: lot, items:tags.map(t=>t.meta), date:iso }
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export function getCartonLineage(db, serial) {
  ensurePackagingTables(db)
  return db
    .prepare('SELECT * FROM _local_carton_history WHERE parent_serial = ? OR child_serial = ? ORDER BY id DESC LIMIT 50')
    .all(serial, serial)
}

/**
 * Evaluates QC measured sample values against qcdmvtct tolerances (min/max or default match).
 */
export function evaluateQcMeasurements(db, tableIndex, { maVt, stepCode = '', measurements = [] } = {}) {
  const sku = String(maVt || '').trim()
  if (!sku) throw Object.assign(new Error('Thiếu mã vật tư để đánh giá QC.'), { status: 400 })
  const specs = tableIndex.has('qcdmvtct')
    ? db.prepare('SELECT * FROM qcdmvtct WHERE ma_vt = ? AND (? = \'\' OR step_code = ?)').all(sku, stepCode, stepCode)
    : []
  const evaluated=(measurements||[]).map(m=>{
    const code=String(m.ma_chi_tieu||'').trim()
    const matches=specs.filter(s=>String(s.ma_chi_tieu||'').trim()===code && (!m.ma_nh_chi_tieu || s.ma_nh_chi_tieu===m.ma_nh_chi_tieu))
    const spec=matches.length===1?matches[0]:null
    const vals=Array.isArray(m.values)?m.values:[m.value]
    const results=vals.map(v=>sampleOutcome(spec,v))
    return {
      ma_chi_tieu: code,
      min: spec?.min ?? null,
      max: spec?.max ?? null,
      expected: spec?.gia_tri_mac_dinh ?? '',
      sampleResults: results,
      ket_qua: sampleConclusion(results,m.required),
    }
  })

  return { ma_vt: sku, overall: sampleConclusion(evaluated.map(r=>r.ket_qua)), evaluated }
}

/**
 * Multi-level BOM explosion (cycle-safe, max depth 8) with UOM conversion from dmqddvt.
 */
export function explodeBomMultiLevel(db, tableIndex, { product, quantity = 1 } = {}) {
  const root = String(product || '').trim()
  if (!root) return []
  const qty = Number(quantity) || 1
  const out = []

  const getChildren = db.prepare(`
    SELECT DISTINCT b.product_code, b.bom_code, b.bom_version, m.material_code, m.operation_code, m.uom, m.quantity
    FROM mfbom b
    JOIN mfbom_material m ON m.bom_code = b.bom_code AND m.bom_version = b.bom_version AND m.product_code = b.product_code
    WHERE b.product_code = ?
  `)
  const getUomFactor = tableIndex.has('dmqddvt')
    ? db.prepare('SELECT he_so FROM dmqddvt WHERE ma_vt = ? AND dvt = ? LIMIT 1')
    : null

  function walk(parentCode, parentQty, level, pathSet) {
    if (level > 8) return
    const rows = getChildren.all(parentCode)
    for (const r of rows) {
      const mat = String(r.material_code || '').trim()
      if (!mat || pathSet.has(mat)) continue
      const factor = getUomFactor ? Number(getUomFactor.get(mat, r.uom || '')?.he_so || 1) : 1
      const reqQty = Math.round(parentQty * (Number(r.quantity) || 0) * factor * 10000) / 10000
      out.push({
        level,
        parent_code: parentCode,
        material_code: mat,
        bom_code: r.bom_code,
        bom_version: r.bom_version,
        operation_code: r.operation_code,
        uom: r.uom,
        unit_qty: r.quantity,
        uom_factor: factor,
        total_qty: reqQty,
      })
      const nextPath = new Set(pathSet)
      nextPath.add(mat)
      walk(mat, reqQty, level + 1, nextPath)
    }
  }

  walk(root, qty, 1, new Set([root]))
  return out
}
