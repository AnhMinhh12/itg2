import { createHash } from 'node:crypto'
import { getLocalDb, readVoucher } from './localDb.js'

const orderRoute = '/MES/MF/PD1'
const formSection = 'Chi tiết lệnh sản xuất'
const shifts = ['Ca 1', 'Ca 2', 'Ca 3']

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status })
}

function clean(value, limit = 120) {
  if (typeof value !== 'string' || value.length > limit) return ''
  return value.trim()
}

function exists(db, name) {
  return db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(name)
}

export function sourceRows(db, orderId = null) {
  const orders = db.prepare(`SELECT rowid, stt_rec, TRIM(so_ct) AS order_no, ngay_ct
    FROM phlsx WHERE TRIM(so_ct) <> '' AND (? IS NULL OR rowid = ?)`).all(orderId, orderId)
  const grid = readVoucher(orderRoute).grids.find(item => item.grid === 'PD1ctlsx')
  const labels = Object.fromEntries(grid?.cols.map(({ key, label }) => [key, label]) ?? [])
  const local = exists(db, '_local_forms')
    ? db.prepare("SELECT data FROM _local_forms WHERE source='phlsx' AND rid=?") : null
  const detail = db.prepare('SELECT ma_vt, dvt, so_luong, close_yn FROM ctlsx WHERE stt_rec=? ORDER BY rowid')
  const material = db.prepare('SELECT ten_vt, dvt FROM dmvt WHERE ma_vt=? LIMIT 1')
  const sources = []

  for (const order of orders) {
    const extra = local?.get(order.rowid)
    const lines = extra ? JSON.parse(extra.data).lines ?? {} : null
    const rows = lines ? (lines[formSection] ?? lines.PD1ctlsx ?? []).map(row => ({
      ma_vt: row[labels.ma_vt], dvt: row[labels.dvt], so_luong: row[labels.so_luong],
    })) : order.stt_rec ? detail.all(order.stt_rec) : []

    for (const [index, row] of rows.entries()) {
      const product = clean(row.ma_vt)
      const quantity = Number(row.so_luong)
      if (!product || !Number.isFinite(quantity) || quantity <= 0 || Number(row.close_yn) === 1) continue
      const item = material.get(product)
      const source = {
        orderId: order.rowid, index, orderNo: order.order_no, orderDate: order.ngay_ct,
        product, productName: item?.ten_vt?.trim() || '', unit: clean(row.dvt) || item?.dvt?.trim() || '',
        quantity,
      }
      source.key = createHash('sha256').update(JSON.stringify([source.orderId, index, order.stt_rec,
        source.orderNo, source.orderDate, product, source.unit, quantity])).digest('hex')
      sources.push(source)
    }
  }
  return sources.sort((a, b) => String(b.orderDate).localeCompare(String(a.orderDate)) || b.orderId - a.orderId || a.index - b.index)
}

function activeLines(db) {
  return db.prepare(`SELECT TRIM(line_code) AS code, TRIM(line_name) AS name
    FROM mflist_line WHERE status='1' AND TRIM(line_code) <> '' GROUP BY TRIM(line_code) ORDER BY code`).all()
}

export function readProduction() {
  const db = getLocalDb()
  const tasks = exists(db, '_local_mes_tasks')
    ? db.prepare('SELECT * FROM _local_mes_tasks ORDER BY work_date DESC, id DESC').all() : []
  const dispatched = new Set(tasks.filter(task => task.status !== 'cancelled')
    .map(task => `${task.order_id}:${task.source_index}`))
  return {
    tasks,
    sources: sourceRows(db).filter(row => !dispatched.has(`${row.orderId}:${row.index}`)),
    lines: activeLines(db),
    shifts,
    slots: exists(db, '_local_mes_slots')
      ? db.prepare('SELECT * FROM _local_mes_slots').all() : [],
  }
}

export function readProductionHistory(id) {
  const db = getLocalDb()
  if (!exists(db, '_local_mes_tasks') || !db.prepare('SELECT 1 FROM _local_mes_tasks WHERE id=?').get(Number(id))) {
    fail('Không tìm thấy công việc.', 404)
  }
  return db.prepare('SELECT * FROM _local_mes_events WHERE task_id=? ORDER BY id DESC').all(Number(id))
}

function prepareTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _local_mes_tasks (
      id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, source_index INTEGER NOT NULL, order_no TEXT NOT NULL,
      product TEXT NOT NULL, product_name TEXT NOT NULL, unit TEXT NOT NULL, planned REAL NOT NULL,
      line_code TEXT NOT NULL, line_name TEXT NOT NULL, work_date TEXT NOT NULL, shift TEXT NOT NULL,
      lot TEXT NOT NULL, status TEXT NOT NULL, good REAL NOT NULL DEFAULT 0, rejected REAL NOT NULL DEFAULT 0,
      version INTEGER NOT NULL DEFAULT 1
    );
    CREATE UNIQUE INDEX IF NOT EXISTS _local_mes_source ON _local_mes_tasks(order_id, source_index)
      WHERE status <> 'cancelled';
    CREATE TABLE IF NOT EXISTS _local_mes_events (
      id INTEGER PRIMARY KEY, task_id INTEGER NOT NULL REFERENCES _local_mes_tasks(id),
      action TEXT NOT NULL, good REAL NOT NULL, rejected REAL NOT NULL, note TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
    CREATE TABLE IF NOT EXISTS _local_mes_slots (
      task_id INTEGER PRIMARY KEY REFERENCES _local_mes_tasks(id), start_minute INTEGER NOT NULL,
      end_minute INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS _local_mes_line_shift ON _local_mes_tasks(line_code, work_date, shift, status);
    CREATE TRIGGER IF NOT EXISTS _local_mes_order_update BEFORE UPDATE ON phlsx
      WHEN EXISTS (SELECT 1 FROM _local_mes_tasks WHERE order_id=OLD.rowid AND status <> 'cancelled')
      BEGIN SELECT RAISE(ABORT, 'Lệnh đã phân công trên MES.'); END;
    CREATE TRIGGER IF NOT EXISTS _local_mes_order_delete BEFORE DELETE ON phlsx
      WHEN EXISTS (SELECT 1 FROM _local_mes_tasks WHERE order_id=OLD.rowid AND status <> 'cancelled')
      BEGIN SELECT RAISE(ABORT, 'Lệnh đã phân công trên MES.'); END;
  `)
}

function dispatch(db, body) {
  const { orderId, sourceKey, workDate, shift, lineCode } = body
  const { startMinute = 0, duration = 480 } = body
  const lot = clean(body.lot, 80)
  const validDate = typeof workDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(workDate)
    && db.prepare('SELECT date(?) AS value').get(workDate).value === workDate
  if (!Number.isSafeInteger(orderId) || !validDate || !shifts.includes(shift) || !lot) {
    fail('Chọn dòng lệnh, ngày, ca và nhập mã lô sản xuất.')
  }
  const line = activeLines(db).find(item => item.code === lineCode)
  if (!line) fail('Chọn dây chuyền đang hoạt động.')
  if (!Number.isInteger(startMinute) || !Number.isInteger(duration)
    || startMinute < 0 || duration < 1 || startMinute + duration > 480) {
    fail('Khung giờ phải nằm trong 480 phút của ca.')
  }
  const source = sourceRows(db, orderId).find(row => row.key === sourceKey)
  if (!source) fail('Dòng lệnh đã thay đổi. Làm mới danh sách rồi chọn lại.', 409)
  if (db.prepare("SELECT 1 FROM _local_mes_tasks WHERE order_id=? AND source_index=? AND status <> 'cancelled'")
    .get(orderId, source.index)) fail('Dòng lệnh đã được phân công.', 409)
  const endMinute = startMinute + duration
  if (db.prepare(`SELECT 1 FROM _local_mes_tasks t LEFT JOIN _local_mes_slots s ON s.task_id=t.id
    WHERE t.line_code=? AND t.work_date=? AND t.shift=? AND t.status <> 'cancelled'
      AND COALESCE(s.start_minute,0) < ? AND COALESCE(s.end_minute,480) > ?`)
    .get(lineCode, workDate, shift, endMinute, startMinute)) fail('Dây chuyền đã có công việc trùng khung giờ trong ca.', 409)
  const task = db.prepare(`INSERT INTO _local_mes_tasks
    (order_id, source_index, order_no, product, product_name, unit, planned, line_code, line_name, work_date, shift, lot, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'scheduled')`).run(orderId, source.index, source.orderNo,
    source.product, source.productName, source.unit, source.quantity, line.code, line.name || line.code, workDate, shift, lot)
  const id = Number(task.lastInsertRowid)
  db.prepare('INSERT INTO _local_mes_slots VALUES (?,?,?)').run(id, startMinute, endMinute)
  return id
}

function updateTask(db, body, note) {
  const { id, version, action } = body
  if (!Number.isSafeInteger(id) || !Number.isSafeInteger(version)) fail('Công việc không hợp lệ.')
  const task = db.prepare('SELECT * FROM _local_mes_tasks WHERE id=?').get(id)
  if (!task) fail('Không tìm thấy công việc.', 404)
  if (task.version !== version) fail('Công việc đã thay đổi. Làm mới trước khi tiếp tục.', 409)

  let status = task.status
  let good = 0
  let rejected = 0
  if (status === 'scheduled' && action === 'start') status = 'running'
  else if (status === 'scheduled' && action === 'cancel' && note) {
    if (exists(db, '_local_mes_stock') && db.prepare(`SELECT 1 FROM _local_mes_stock
      WHERE task_id=? AND kind IN ('issue','return') GROUP BY warehouse, product, lot, unit
      HAVING ROUND(SUM(quantity),6)<0`).get(id)) fail('Hoàn trả vật tư đã xuất trước khi hủy phân công.', 409)
    status = 'cancelled'
  }
  else if (status === 'running' && action === 'report') {
    good = body.good
    rejected = body.rejected
    if (![good, rejected].every(value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1e12)
      || good + rejected === 0) fail('Nhập ít nhất một số lượng hợp lệ lớn hơn 0.')
    if (rejected > 0 && !note) fail('Nhập nguyên nhân hàng NG.')
  } else if (status === 'running' && action === 'complete') {
    if (task.good + task.rejected === 0) fail('Ghi nhận sản lượng trước khi hoàn thành.')
    if (task.good < task.planned && !note) fail('Nhập lý do khi sản lượng đạt thấp hơn kế hoạch.')
    status = 'completed'
  } else {
    fail('Thao tác không hợp lệ với trạng thái hiện tại hoặc thiếu lý do.', 409)
  }

  db.prepare('UPDATE _local_mes_tasks SET status=?, good=good+?, rejected=rejected+?, version=version+1 WHERE id=?')
    .run(status, good, rejected, id)
  return { id, good, rejected }
}

export function writeProduction(body = {}) {
  const note = body.note ?? ''
  if (typeof note !== 'string' || note.length > 400) fail('Ghi chú tối đa 400 ký tự.')
  const db = getLocalDb()
  db.exec('BEGIN IMMEDIATE')
  try {
    prepareTables(db)
    const { id, good = 0, rejected = 0 } = body.action === 'dispatch'
      ? { id: dispatch(db, body) } : updateTask(db, body, note.trim())
    db.prepare('INSERT INTO _local_mes_events (task_id, action, good, rejected, note) VALUES (?, ?, ?, ?, ?)')
      .run(id, body.action, good, rejected, note.trim())
    db.exec('COMMIT')
    return { id }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
