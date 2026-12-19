// ERP Core Engine: Auto document numbering, real ct* detail persistence,
// transactional stock ledger posting/reversal, negative-stock & QC-hold checks,
// and real SQLite report aggregations (NXT, stock card, sales/purchase, OEE).

function q(ident) {
  return `"${String(ident).replace(/"/g, '""')}"`
}

export function ensureErpCoreTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _local_stock_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stt_rec TEXT NOT NULL,
      ma_ct TEXT NOT NULL,
      so_ct TEXT,
      ngay_ct TEXT,
      ma_dvcs TEXT DEFAULT '001',
      ma_kho TEXT NOT NULL,
      ma_vt TEXT NOT NULL,
      ma_lo TEXT DEFAULT '',
      ma_vi_tri TEXT DEFAULT '',
      dvt TEXT DEFAULT '',
      nxt INTEGER NOT NULL,
      so_luong REAL NOT NULL,
      don_gia REAL DEFAULT 0,
      thanh_tien REAL DEFAULT 0,
      posted_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_local_stock_stt ON _local_stock_ledger(stt_rec);
    CREATE INDEX IF NOT EXISTS idx_local_stock_item ON _local_stock_ledger(ma_vt, ma_kho, ma_lo);
    CREATE TABLE IF NOT EXISTS _local_audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      entity TEXT NOT NULL,
      ref_id TEXT,
      summary TEXT,
      user_name TEXT DEFAULT 'IT.ERP',
      created_at TEXT NOT NULL
    );
  `)
}

export function writeAuditLog(db, { action, entity, refId = '', summary = '', userName = 'IT.ERP' }) {
  ensureErpCoreTables(db)
  db.prepare(
    "INSERT INTO _local_audit_log (action, entity, ref_id, summary, user_name, created_at) VALUES (?, ?, ?, ?, ?, datetime('now','localtime'))"
  ).run(action, entity, String(refId), summary, userName)
}

/**
 * Generates next 3SERP document number: 001-YYMM-XXXXXX and unique local stt_rec.
 */
export function generateVoucherIdentity(db, tableInfo, maCt, branchCode = '001', ngayCt = '') {
  const dvcs = String(branchCode || '001').trim() || '001'
  const iso = /^\d{4}-\d{2}-\d{2}/.test(String(ngayCt || '')) ? String(ngayCt).slice(0, 10) : new Date().toISOString().slice(0, 10)
  const yymm = iso.slice(2, 4) + iso.slice(5, 7)
  const prefix = `${dvcs}-${yymm}-`

  let nextSeq = 1
  if (tableInfo.colSet.has('so_ct')) {
    const existing = db
      .prepare(`SELECT so_ct FROM ${q(tableInfo.name)} WHERE so_ct LIKE ? ORDER BY so_ct DESC LIMIT 1`)
      .get(prefix + '%')
    if (existing?.so_ct) {
      const m = /(\d+)$/.exec(String(existing.so_ct).trim())
      if (m) nextSeq = Number(m[1]) + 1
    }
  }
  const so_ct = prefix + String(nextSeq).padStart(6, '0')
  const stamp = String(Date.now()).slice(-11) + String(Math.floor(Math.random() * 90 + 10))
  const stt_rec = `L${stamp}${String(maCt || 'DOC').toUpperCase()}`
  return { so_ct, stt_rec, ngay_ct: iso }
}

/**
 * Persists primary detail lines into the real ct* table (when it exists and has stt_rec)
 * so reports and downstream queries can read real relational rows instead of JSON only.
 */
export function persistDetailTableLines(db, tableIndex, detailTableName, sttRec, maCt, header, rawLines, gridCols) {
  if (!detailTableName || !sttRec || !Array.isArray(rawLines)) return 0
  const ctInfo = tableIndex.get(String(detailTableName).toLowerCase())
  if (!ctInfo || !ctInfo.colSet.has('stt_rec')) return 0

  db.prepare(`DELETE FROM ${q(ctInfo.name)} WHERE stt_rec = ?`).run(sttRec)
  if (!rawLines.length) return 0

  const labelToKey = new Map()
  for (const col of gridCols || []) {
    if (col.label && col.key) labelToKey.set(col.label, col.key)
    if (col.caption && col.key) labelToKey.set(col.caption, col.key)
  }

  let inserted = 0
  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i]
    if (!line || typeof line !== 'object') continue
    const row = {}
    if (ctInfo.colSet.has('stt_rec')) row.stt_rec = sttRec
    if (ctInfo.colSet.has('ma_ct')) row.ma_ct = maCt
    if (ctInfo.colSet.has('so_ct') && header.so_ct) row.so_ct = header.so_ct
    if (ctInfo.colSet.has('ngay_ct') && header.ngay_ct) row.ngay_ct = header.ngay_ct
    if (ctInfo.colSet.has('ln')) row.ln = i + 1

    for (const [k, v] of Object.entries(line)) {
      const mapped = labelToKey.get(k) || k
      const actual = ctInfo.colLower.get(String(mapped).toLowerCase())
      if (!actual || actual === 'stt_rec' || v === '' || v == null) continue
      const colDef = ctInfo.columns.find((c) => c.name === actual)
      const isNum = colDef && ['INTEGER', 'REAL'].includes((colDef.type || '').toUpperCase())
      row[actual] = isNum ? (Number.isFinite(Number(v)) ? Number(v) : 0) : String(v)
    }

    const keys = Object.keys(row)
    if (keys.length <= 1) continue
    const sql = `INSERT INTO ${q(ctInfo.name)} (${keys.map(q).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`
    db.prepare(sql).run(...keys.map((k) => row[k]))
    inserted++
  }
  return inserted
}

// Inventory posting direction per voucher code
const STOCK_POST_MODE = {
  PR1: 'IN',
  PND: 'IN',
  HDF: 'IN',
  HDA: 'OUT',
  DX2: 'OUT',
  PXA: 'OUT',
  PXC: 'OUT',
  PXB: 'TRANSFER',
  KK0: 'ADJUST',
}

/**
 * Computes current available stock for (ma_vt, ma_kho, ma_lo) from cdvt + _local_stock_ledger.
 */
function positionBalance(db,item,warehouse,lot,position){
  const args=[item,warehouse,lot,position]
  const where=" WHERE ma_vt=? AND ma_kho=? AND coalesce(ma_lo,'')=? AND coalesce(ma_vi_tri,'')=?"
  const base=db.prepare('SELECT sum(ton13) n FROM cdvt13'+where).get(...args).n
  const delta=db.prepare('SELECT sum(CASE WHEN nxt=1 THEN so_luong ELSE -so_luong END) n FROM _local_stock_ledger'+where).get(...args).n
  return Number(base||0)+Number(delta||0)
}

export function getAvailableStock(db, tableIndex, maVt, maKho, maLo = '') {
  ensureErpCoreTables(db)
  let base = 0
  if (maLo && tableIndex.has('dmlo')) {
    const lot = db
      .prepare('SELECT coalesce(sum(ton13), 0) AS qty FROM dmlo WHERE ma_vt = ? AND ma_lo = ? AND (? = \'\' OR ma_kho = ?)')
      .get(maVt, maLo, maKho || '', maKho || '')
    base = Number(lot?.qty || 0)
    if(tableIndex.has('cdvt13')){
      const snapshot=db.prepare("SELECT sum(ton13) qty FROM cdvt13 WHERE ma_vt=? AND ma_lo=? AND (?='' OR ma_kho=?)").get(maVt,maLo,maKho,maKho)
      if(snapshot.qty!=null)base=Number(snapshot.qty)
    }
  } else if (tableIndex.has('cdvt')) {
    const row = db
      .prepare('SELECT coalesce(sum(ton00), 0) AS qty FROM cdvt WHERE ma_vt = ? AND (? = \'\' OR ma_kho = ?)')
      .get(maVt, maKho || '', maKho || '')
    base = Number(row?.qty || 0)
  }
  const ledger = db
    .prepare(`
      SELECT coalesce(sum(CASE WHEN nxt = 1 THEN so_luong ELSE -so_luong END), 0) AS delta
      FROM _local_stock_ledger
      WHERE ma_vt = ? AND (? = '' OR ma_kho = ?) AND (? = '' OR ma_lo = ?)
    `)
    .get(maVt, maKho || '', maKho || '', maLo || '', maLo || '')
  return Math.round((base + Number(ledger?.delta || 0)) * 10000) / 10000
}

/**
 * Reverses any previously posted inventory entries for a voucher stt_rec.
 */
export function unpostVoucherInventory(db, sttRec) {
  if (!sttRec) return 0
  ensureErpCoreTables(db)
  const existing = db.prepare('SELECT * FROM _local_stock_ledger WHERE stt_rec = ?').all(sttRec)
  if (!existing.length) return 0

  // The snapshot is immutable. Only local postings affect the running balance.
  db.prepare('DELETE FROM _local_stock_ledger WHERE stt_rec = ?').run(sttRec)
  return existing.length
}

/**
 * Posts inventory movements for an approved voucher (status='2').
 * Enforces warehouse xuat_am_yn (block negative stock) and lot QC/expiry checks.
 */
export function postVoucherInventory(db, tableIndex, maCt, sttRec, header, detailLines, { enforceStock = true } = {}) {
  const mode = STOCK_POST_MODE[String(maCt || '').toUpperCase()]
  if (!mode || !sttRec) return { posted: 0, mode: null }

  ensureErpCoreTables(db)
  // Always reverse previous postings for idempotency
  unpostVoucherInventory(db, sttRec)

  if (!Array.isArray(detailLines) || !detailLines.length) throw Error('Không thể ghi sổ kho khi phiếu chưa có dòng hàng.')

  const movements = []
  const counted=new Set()
  for (const line of detailLines) {
    const maVt = String(line.ma_vt || line['Mã vật tư'] || line['Mã VT'] || line['Mã hàng'] || '').trim()
    const maKho = String(line.ma_kho || line['Mã kho'] || header.ma_kho || '').trim()
    const maLo = String(line.ma_lo || line['Mã lô'] || '').trim()
    const maViTri = String(line.ma_vi_tri || line['Mã vị trí'] || line['Vị trí'] || '').trim()
    const dvt = String(line.dvt || line['ĐVT'] || '').trim()
    const rawQty = Number(line.so_luong ?? line['Số lượng'] ?? line['SL kiểm kê'] ?? 0)
    const donGia = Number(line.gia ?? line.gia_nt2 ?? line['Đơn giá'] ?? line['Giá bán'] ?? 0) || 0
    if(!maVt||!maKho)throw Error('Cần mã vật tư và kho cho từng dòng ghi sổ.')
    if(!Number.isFinite(rawQty)||rawQty<0||(mode!=='ADJUST'&&rawQty===0))throw Error('Số lượng không hợp lệ: '+maVt)

    if (mode === 'IN') {
      movements.push({ maVt, maKho: maKho || 'KHOTP00', maLo, maViTri, dvt, nxt: 1, qty: Math.abs(rawQty), donGia })
    } else if (mode === 'OUT') {
      movements.push({ maVt, maKho: maKho || 'KHOTP00', maLo, maViTri, dvt, nxt: 2, qty: Math.abs(rawQty), donGia })
    } else if (mode === 'TRANSFER') {
      const khoXuat = maKho || String(header.ma_kho || 'KHOTP00').trim()
      const khoNhap = String(line.ma_khon || header.ma_khon || '').trim()
      if(!khoNhap||khoNhap===khoXuat)throw Error('Kho nhập phải khác kho xuất.')
      movements.push({ maVt, maKho: khoXuat, maLo, maViTri, dvt, nxt: 2, qty: Math.abs(rawQty), donGia })
      movements.push({ maVt, maKho: khoNhap, maLo, maViTri, dvt, nxt: 1, qty: Math.abs(rawQty), donGia })
    } else if (mode === 'ADJUST') {
      if(String(line.so_luong??line['SL kiểm kê']??line['Số lượng']??'').trim()==='')throw Error('Chưa nhập số lượng kiểm kê.')
      const key=JSON.stringify([maVt,maKho,maLo,maViTri])
      if(counted.has(key))throw Error('Dòng kiểm kê trùng vật tư, kho, lô và vị trí.')
      counted.add(key)
      const current=maViTri ? positionBalance(db,maVt,maKho,maLo,maViTri) : getAvailableStock(db,tableIndex,maVt,maKho,maLo)
      const diff=Number(line.so_luong_cl??line['Chênh lệch']??(rawQty-current))
      if (!Number.isFinite(diff) || diff === 0) continue
      movements.push({ maVt, maKho: maKho || 'KHOTP00', maLo, maViTri, dvt, nxt: diff > 0 ? 1 : 2, qty: Math.abs(diff), donGia })
    }
  }

  // Validate outbound stock & QC hold
  if (enforceStock && tableIndex.has('dmkho')) {
    const required=new Map()
    const checkKho = db.prepare('SELECT xuat_am_yn FROM dmkho WHERE ma_kho = ? LIMIT 1')
    const hasOqc = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='_local_oqc'").get()
    for (const m of movements) {
      const kho = checkKho.get(m.maKho)
      if(!kho)throw Error('Không tìm thấy kho '+m.maKho+' trong dữ liệu cục bộ.')
      if (m.nxt !== 2) continue
      const allowNeg = kho ? Number(kho.xuat_am_yn || 0) === 1 : true
      if (!allowNeg) {
        const avail = getAvailableStock(db, tableIndex, m.maVt, m.maKho, m.maLo)
        const key=JSON.stringify([m.maVt,m.maKho,m.maLo])
        const needed=(required.get(key)||0)+m.qty
        required.set(key,needed)
        if (avail+1e-8 < needed) {
          throw Object.assign(
            new Error(`Không đủ tồn kho tại kho ${m.maKho} cho vật tư ${m.maVt} (cần ${needed}, hiện còn ${avail}).`),
            { status: 400 }
          )
        }
      }
      if(m.maLo && tableIndex.has('dmlo') && mode!=='ADJUST'){
        const expiry=db.prepare("SELECT date(ngay_hhsd,'+7 hours') AS day FROM dmlo WHERE ma_vt=? AND ma_lo=? AND (ma_kho=? OR coalesce(ma_kho,'')='') AND date(ngay_hhsd)>'1900-01-01' ORDER BY day LIMIT 1").get(m.maVt,m.maLo,m.maKho)
        const asOf=String(header.ngay_ct||new Date().toISOString()).slice(0,10)
        if(expiry?.day && expiry.day<asOf)throw Error('Lô '+m.maLo+' đã hết hạn sử dụng.')
      }
      if (hasOqc && m.maLo) {
        const held = db.prepare("SELECT decision FROM _local_oqc WHERE serial = ? AND decision = 'Không đạt' LIMIT 1").get(m.maLo)
        if (held) {
          throw Object.assign(new Error(`Lô/Tem ${m.maLo} đang bị OQC đánh dấu Không đạt, không thể xuất kho.`), { status: 400 })
        }
      }
    }
  }

  const ins = db.prepare(`
    INSERT INTO _local_stock_ledger
      (stt_rec, ma_ct, so_ct, ngay_ct, ma_dvcs, ma_kho, ma_vt, ma_lo, ma_vi_tri, dvt, nxt, so_luong, don_gia, thanh_tien, posted_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now','localtime'))
  `)
  for (const m of movements) {
    ins.run(
      sttRec,
      maCt,
      header.so_ct || '',
      header.ngay_ct || new Date().toISOString().slice(0, 10),
      header.ma_dvcs || '001',
      m.maKho,
      m.maVt,
      m.maLo,
      m.maViTri,
      m.dvt,
      m.nxt,
      m.qty,
      m.donGia,
      Math.round(m.qty * m.donGia * 100) / 100
    )
  }
  return { posted: movements.length, mode }
}

/**
 * Real SQLite Report Aggregations for core ERP/MES reports (NXT, Stock Balance, Stock Card,
 * Sales by Customer, Purchase by Supplier, OEE summary).
 * Returns null if the route does not have a specialized aggregate query (caller falls back to table query).
 */
export function runAggregateReport(db, tableIndex, route, values = {}) {
  ensureErpCoreTables(db)
  const maKho = String(values.cma_kho || '').trim()
  const maVt = String(values.cma_vt || '').trim()
  const maLo = String(values.cma_lo || '').trim()
  const maKh = String(values.cma_kh || '').trim()

  if (route === '/IN/Report/InBCTonKho' || route === '/IN/Report/InBCTonTheoKho') {
    const rows = db.prepare(`
      WITH base AS (
        SELECT ma_vt, ma_kho, sum(coalesce(ton00, 0)) AS ton_dau
        FROM cdvt
        WHERE (? = '' OR ma_kho = ?) AND (? = '' OR instr(lower(ma_vt), lower(?)) > 0)
        GROUP BY ma_vt, ma_kho
      ),
      mov AS (
        SELECT ma_vt, ma_kho,
               sum(CASE WHEN nxt = 1 THEN so_luong ELSE 0 END) AS sl_nhap,
               sum(CASE WHEN nxt = 2 THEN so_luong ELSE 0 END) AS sl_xuat
        FROM _local_stock_ledger
        WHERE (? = '' OR ma_kho = ?) AND (? = '' OR instr(lower(ma_vt), lower(?)) > 0)
        GROUP BY ma_vt, ma_kho
      ),
      merged AS (
        SELECT ma_vt, ma_kho, ton_dau, 0 AS sl_nhap, 0 AS sl_xuat FROM base
        UNION ALL
        SELECT ma_vt, ma_kho, 0 AS ton_dau, sl_nhap, sl_xuat FROM mov
      )
      SELECT m.ma_vt,
             coalesce(v.ten_vt, '') AS ten_vt,
             coalesce(v.ten_vt2, '') AS ten_vt2,
             coalesce(v.dvt, '') AS dvt,
             coalesce(v.nh_vt1, '') AS ten_nh,
             m.ma_kho,
             round(sum(m.ton_dau + m.sl_nhap - m.sl_xuat), 4) AS so_luong
      FROM merged m
      LEFT JOIN dmvt v ON v.ma_vt = m.ma_vt
      GROUP BY m.ma_vt, m.ma_kho
      HAVING abs(sum(m.ton_dau + m.sl_nhap - m.sl_xuat)) > 0.0001
      ORDER BY m.ma_vt, m.ma_kho
      LIMIT 200
    `).all(maKho, maKho, maVt, maVt, maKho, maKho, maVt, maVt)
    return { rows, total: rows.length }
  }

  if (route === '/IN/Report/InBCTHNXT') {
    const rows = db.prepare(`
      WITH base AS (
        SELECT ma_vt, sum(coalesce(ton00, 0)) AS ton_dau
        FROM cdvt
        WHERE (? = '' OR ma_kho = ?) AND (? = '' OR instr(lower(ma_vt), lower(?)) > 0)
        GROUP BY ma_vt
      ),
      mov AS (
        SELECT ma_vt,
               sum(CASE WHEN nxt = 1 AND ma_ct <> 'KK0' THEN so_luong ELSE 0 END) AS sl_nhap,
               sum(CASE WHEN nxt = 2 AND ma_ct <> 'KK0' THEN so_luong ELSE 0 END) AS sl_xuat,
               sum(CASE WHEN nxt = 1 AND ma_ct = 'KK0' THEN so_luong ELSE 0 END) AS sl_nhap_kk,
               sum(CASE WHEN nxt = 2 AND ma_ct = 'KK0' THEN so_luong ELSE 0 END) AS sl_xuat_kk
        FROM _local_stock_ledger
        WHERE (? = '' OR ma_kho = ?) AND (? = '' OR instr(lower(ma_vt), lower(?)) > 0)
        GROUP BY ma_vt
      ),
      merged AS (
        SELECT ma_vt, ton_dau, 0 AS sl_nhap, 0 AS sl_xuat, 0 AS sl_nhap_kk, 0 AS sl_xuat_kk FROM base
        UNION ALL
        SELECT ma_vt, 0, sl_nhap, sl_xuat, sl_nhap_kk, sl_xuat_kk FROM mov
      )
      SELECT m.ma_vt,
             coalesce(v.ten_vt, '') AS ten_vt,
             coalesce(v.ten_vt2, '') AS ten_vt2,
             coalesce(v.dvt, '') AS dvt,
             round(sum(m.ton_dau), 4) AS ton_dau,
             round(sum(m.sl_nhap), 4) AS sl_nhap,
             round(sum(m.sl_xuat), 4) AS sl_xuat,
             round(sum(m.sl_nhap_kk), 4) AS sl_nhap_kk,
             round(sum(m.sl_xuat_kk), 4) AS sl_xuat_kk,
             round(sum(m.ton_dau + m.sl_nhap - m.sl_xuat + m.sl_nhap_kk - m.sl_xuat_kk), 4) AS ton_cuoi,
             round(sum(m.sl_nhap_kk - m.sl_xuat_kk), 4) AS sl_cl_kk,
             coalesce(v.nh_vt1, '') AS nh_vt1,
             coalesce(v.nh_vt2, '') AS nh_vt2,
             coalesce(v.nh_vt3, '') AS nh_vt3,
             coalesce(v.nh_vt4, '') AS nh_vt4,
             coalesce(v.nh_vt5, '') AS nh_vt5
      FROM merged m
      LEFT JOIN dmvt v ON v.ma_vt = m.ma_vt
      GROUP BY m.ma_vt
      ORDER BY m.ma_vt
      LIMIT 200
    `).all(maKho, maKho, maVt, maVt, maKho, maKho, maVt, maVt)
    return { rows, total: rows.length }
  }

  if (route === '/IN/Report/InSO1') {
    const rows = db.prepare(`
      SELECT id, ngay_ct, so_ct, ma_ct, ma_kho, ma_vt, ma_lo, dvt,
             CASE WHEN nxt = 1 THEN so_luong ELSE 0 END AS sl_nhap,
             CASE WHEN nxt = 2 THEN so_luong ELSE 0 END AS sl_xuat,
             don_gia AS gia, thanh_tien AS tien
      FROM _local_stock_ledger
      WHERE (? = '' OR ma_kho = ?) AND (? = '' OR instr(lower(ma_vt), lower(?)) > 0) AND (? = '' OR ma_lo = ?)
      ORDER BY ngay_ct DESC, id DESC
      LIMIT 200
    `).all(maKho, maKho, maVt, maVt, maLo, maLo)
    if (rows.length > 0) return { rows, total: rows.length }
    return null
  }

  if (route === '/SO/Report/SOBCDSTheoKH' && tableIndex.has('ph81')) {
    const rows = db.prepare(`
      SELECT p.ma_kh,
             coalesce(k.ten_kh, p.ten_kh, '') AS ten_kh,
             count(*) AS so_don,
             round(sum(coalesce(p.t_so_luong, 0)), 4) AS t_so_luong,
             round(sum(coalesce(p.t_tien2, p.t_tien, 0)), 2) AS t_tien2,
             round(sum(coalesce(p.t_ck, 0)), 2) AS t_ck,
             round(sum(coalesce(p.t_thue, 0)), 2) AS t_thue,
             round(sum(coalesce(p.t_tt, 0)), 2) AS t_tt
      FROM ph81 p
      LEFT JOIN dmkh k ON k.ma_kh = p.ma_kh
      WHERE (? = '' OR instr(lower(p.ma_kh), lower(?)) > 0)
      GROUP BY p.ma_kh
      ORDER BY t_tt DESC
      LIMIT 200
    `).all(maKh, maKh)
    return { rows, total: rows.length }
  }

  if (route === '/PO/Report/POBCDSMuaHangNCC' && tableIndex.has('ph77')) {
    const rows = db.prepare(`
      SELECT p.ma_kh,
             coalesce(k.ten_kh, p.ten_kh, '') AS ten_kh,
             count(*) AS so_phieu,
             round(sum(coalesce(p.t_so_luong, 0)), 4) AS t_so_luong,
             round(sum(coalesce(p.t_tien, 0)), 2) AS t_tien,
             round(sum(coalesce(p.t_thue, 0)), 2) AS t_thue,
             round(sum(coalesce(p.t_tt, 0)), 2) AS t_tt
      FROM ph77 p
      LEFT JOIN dmkh k ON k.ma_kh = p.ma_kh
      WHERE (? = '' OR instr(lower(p.ma_kh), lower(?)) > 0)
      GROUP BY p.ma_kh
      ORDER BY t_tt DESC
      LIMIT 200
    `).all(maKh, maKh)
    return { rows, total: rows.length }
  }

  if (route === '/MES/Report/MESBCOEE' && tableIndex.has('mes_oi_confirm')) {
    const rows = db.prepare(`
      SELECT machine_code,
             product_code,
             count(*) AS sessions,
             round(sum(coalesce(quantity, 0)), 2) AS quantity,
             round(sum(coalesce(complete, 0)), 2) AS complete,
             round(sum(coalesce(ng, 0)), 2) AS ng,
             round(CASE WHEN sum(coalesce(quantity, 0)) > 0 THEN (sum(coalesce(complete, 0)) * 100.0) / sum(coalesce(quantity, 0)) ELSE 0 END, 2) AS performance_rate,
             round(CASE WHEN sum(coalesce(complete, 0) + coalesce(ng, 0)) > 0 THEN (sum(coalesce(complete, 0)) * 100.0) / sum(coalesce(complete, 0) + coalesce(ng, 0)) ELSE 0 END, 2) AS quality_rate,
             round(CASE WHEN sum(coalesce(quantity, 0)) > 0 AND sum(coalesce(complete, 0) + coalesce(ng, 0)) > 0
               THEN ((sum(coalesce(complete, 0)) * 1.0 / sum(coalesce(quantity, 0))) * (sum(coalesce(complete, 0)) * 1.0 / sum(coalesce(complete, 0) + coalesce(ng, 0)))) * 100.0
               ELSE 0 END, 2) AS oee_rate
      FROM mes_oi_confirm
      WHERE machine_code IS NOT NULL AND trim(machine_code) <> ''
      GROUP BY machine_code, product_code
      ORDER BY oee_rate DESC
      LIMIT 200
    `).all()
    return { rows, total: rows.length }
  }

  return null
}

/**
 * Computes live Dashboard KPI summary from SQLite for the 15 Dashboards banner/overlay.
 */
export function getDashboardLiveSummary(db, tableIndex) {
  ensureErpCoreTables(db)
  const oee = tableIndex.has('mes_oi_confirm')
    ? db.prepare(`
        SELECT count(*) AS sessions,
               round(sum(coalesce(quantity, 0)), 0) AS plan_qty,
               round(sum(coalesce(complete, 0)), 0) AS ok_qty,
               round(sum(coalesce(ng, 0)), 0) AS ng_qty
        FROM mes_oi_confirm
      `).get()
    : { sessions: 0, plan_qty: 0, ok_qty: 0, ng_qty: 0 }

  const iotStates = tableIndex.has('iot_data_state_machine_realtime_v2')
    ? db.prepare('SELECT state_machine, count(*) AS n FROM iot_data_state_machine_realtime_v2 GROUP BY state_machine').all()
    : []

  const hsd = tableIndex.has('dmlo')
    ? db.prepare(`
        SELECT count(*) AS total,
               sum(CASE WHEN date(ngay_hhsd) < date('now','localtime') THEN 1 ELSE 0 END) AS expired,
               sum(CASE WHEN date(ngay_hhsd) >= date('now','localtime') AND date(ngay_hhsd) <= date('now','localtime','+30 days') THEN 1 ELSE 0 END) AS expiring_soon
        FROM dmlo WHERE date(ngay_hhsd) IS NOT NULL
      `).get()
    : { total: 0, expired: 0, expiring_soon: 0 }

  const ledgerCount = db.prepare('SELECT count(*) AS n FROM _local_stock_ledger').get().n
  const auditCount = db.prepare('SELECT count(*) AS n FROM _local_audit_log').get().n

  const qualityRate = oee.ok_qty + oee.ng_qty > 0 ? Math.round((oee.ok_qty * 10000) / (oee.ok_qty + oee.ng_qty)) / 100 : 0
  const running = iotStates.find((s) => Number(s.state_machine) === 1)?.n || 0
  const errorMachines = iotStates.find((s) => Number(s.state_machine) === 2)?.n || 0
  const offline = iotStates.find((s) => Number(s.state_machine) === 3)?.n || 0

  return {
    oee: { ...oee, quality_rate: qualityRate },
    machines: { running, error: errorMachines, offline, total: running + errorMachines + offline },
    hsd,
    localTransactions: { stockLedgerRows: ledgerCount, auditLogRows: auditCount },
  }
}
