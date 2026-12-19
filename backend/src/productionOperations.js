import { getLocalDb, readVoucher, saveVoucher } from './localDb.js'

const salesRoute = '/SO/SO1'
const orderRoute = '/MES/MF/PD1'
const limit = 1e9
const round = value => Math.round(value * 1e6) / 1e6
const text = value => typeof value === 'string' ? value.trim() : ''
const tableExists = (db, name) => db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(name)

function requireValue(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), { status })
}

function quantity(value) {
  const number = Number(value)
  requireValue((typeof value === 'number' || text(value)) && Number.isFinite(number)
    && number > 0 && number <= limit && Math.abs(round(number) - number) < 1e-9
    && round(number) > 0, 'Số lượng phải lớn hơn 0 và có tối đa 6 chữ số thập phân.')
  return round(number)
}

function validDate(db, value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(text(value)) && db.prepare('SELECT date(?) AS day').get(value).day === value
}

function taskById(db, id) {
  const task = Number.isSafeInteger(Number(id)) && tableExists(db, '_local_mes_tasks')
    ? db.prepare('SELECT * FROM _local_mes_tasks WHERE id=?').get(Number(id)) : null
  requireValue(task, 'Không tìm thấy công việc sản xuất.', 404)
  return task
}

function warehouses(db) {
  return db.prepare(`SELECT DISTINCT TRIM(ma_kho) AS code, TRIM(ten_kho) AS name
    FROM dmkho WHERE status='1' AND TRIM(ma_kho)<>'' ORDER BY code`).all()
}

function setup(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _local_mes_stock (
      id INTEGER PRIMARY KEY, task_id INTEGER, kind TEXT NOT NULL, warehouse TEXT NOT NULL,
      product TEXT NOT NULL, lot TEXT NOT NULL, unit TEXT NOT NULL, quantity REAL NOT NULL,
      note TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
    CREATE INDEX IF NOT EXISTS _local_mes_stock_lot ON _local_mes_stock(warehouse, product, lot, unit);
    CREATE INDEX IF NOT EXISTS _local_mes_stock_task ON _local_mes_stock(task_id);
    CREATE UNIQUE INDEX IF NOT EXISTS _local_mes_opening ON _local_mes_stock(warehouse, product, lot, unit) WHERE kind='opening';
    CREATE UNIQUE INDEX IF NOT EXISTS _local_mes_receipt ON _local_mes_stock(task_id) WHERE kind='receipt';
    CREATE UNIQUE INDEX IF NOT EXISTS _local_mes_finished_lot ON _local_mes_stock(product, lot) WHERE kind='receipt';
    CREATE TABLE IF NOT EXISTS _local_mes_qc (
      id INTEGER PRIMARY KEY, task_id INTEGER NOT NULL, decision TEXT NOT NULL, note TEXT NOT NULL,
      stage TEXT NOT NULL, warehouse TEXT NOT NULL, product TEXT NOT NULL, lot TEXT NOT NULL, unit TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
    CREATE INDEX IF NOT EXISTS _local_mes_qc_task ON _local_mes_qc(task_id);
    CREATE TABLE IF NOT EXISTS _local_mes_sales_plan (
      sales_id INTEGER NOT NULL, sales_no TEXT NOT NULL, sales_line INTEGER NOT NULL, product TEXT NOT NULL,
      unit TEXT NOT NULL, order_id INTEGER PRIMARY KEY, order_no TEXT NOT NULL, quantity REAL NOT NULL
    );
    CREATE TABLE IF NOT EXISTS _local_mes_cycle (
      task_id INTEGER PRIMARY KEY, seconds REAL NOT NULL
    );
    CREATE TABLE IF NOT EXISTS _local_mes_telemetry (
      task_id INTEGER NOT NULL, event_id TEXT NOT NULL, start_at TEXT NOT NULL, end_at TEXT NOT NULL,
      state TEXT NOT NULL, source TEXT NOT NULL, note TEXT NOT NULL, good_count REAL, rejected_count REAL,
      PRIMARY KEY(task_id,event_id)
    );
    CREATE INDEX IF NOT EXISTS _local_mes_telemetry_time ON _local_mes_telemetry(task_id,start_at,end_at);
    CREATE TABLE IF NOT EXISTS _local_mes_requests (
      request_id TEXT PRIMARY KEY, payload TEXT NOT NULL, result TEXT NOT NULL
    );
    CREATE TRIGGER IF NOT EXISTS _local_mes_linked_sales_update BEFORE UPDATE ON ph64
      WHEN EXISTS (SELECT 1 FROM _local_mes_sales_plan WHERE sales_id=OLD.rowid)
      BEGIN SELECT RAISE(ABORT, 'Đơn bán đã lập lệnh sản xuất.'); END;
    CREATE TRIGGER IF NOT EXISTS _local_mes_linked_sales_delete BEFORE DELETE ON ph64
      WHEN EXISTS (SELECT 1 FROM _local_mes_sales_plan WHERE sales_id=OLD.rowid)
      BEGIN SELECT RAISE(ABORT, 'Đơn bán đã lập lệnh sản xuất.'); END;
    CREATE TRIGGER IF NOT EXISTS _local_mes_linked_order_update BEFORE UPDATE ON phlsx
      WHEN EXISTS (SELECT 1 FROM _local_mes_sales_plan WHERE order_id=OLD.rowid)
      BEGIN SELECT RAISE(ABORT, 'Lệnh sản xuất đã liên kết với đơn bán.'); END;
    CREATE TRIGGER IF NOT EXISTS _local_mes_linked_order_delete AFTER DELETE ON phlsx
      BEGIN DELETE FROM _local_mes_sales_plan WHERE order_id=OLD.rowid; END;
  `)
}

function balances(db) {
  if (!tableExists(db, '_local_mes_stock')) return []
  return db.prepare(`SELECT warehouse,product,lot,unit,ROUND(SUM(quantity),6) AS balance FROM _local_mes_stock
    GROUP BY warehouse,product,lot,unit HAVING balance>0 ORDER BY product,lot,warehouse`).all()
}

function stockForTask(db, id) {
  return tableExists(db, '_local_mes_stock')
    ? db.prepare('SELECT * FROM _local_mes_stock WHERE task_id=? ORDER BY id DESC').all(id) : []
}

function qualityForTask(db, id) {
  return tableExists(db, '_local_mes_qc')
    ? db.prepare('SELECT * FROM _local_mes_qc WHERE task_id=? ORDER BY id DESC').all(id) : []
}

function qualityHolds(db, taskId) {
  const checked = new Set()
  const stock = stockForTask(db, taskId)
  return qualityForTask(db, taskId).filter(row => {
    if (row.stage === 'final') return false
    const key = JSON.stringify([row.stage, row.warehouse, row.product, row.lot, row.unit])
    if (checked.has(key)) return false
    checked.add(key)
    if (row.decision !== 'held') return false
    if (row.stage === 'process') return true
    return round(stock.filter(move => move.warehouse === row.warehouse && move.product === row.product
      && move.lot === row.lot && move.unit === row.unit).reduce((sum, move) => sum + move.quantity, 0)) < 0
  })
}

function metrics(task, events, cycle) {
  let runningSeconds = 0
  let stoppedSeconds = 0
  for (const event of events) {
    const seconds = (Date.parse(event.end_at) - Date.parse(event.start_at)) / 1000
    if (event.state === 'run') runningSeconds += seconds
    if (event.state === 'stop') stoppedSeconds += seconds
  }
  const monitoredSeconds = runningSeconds + stoppedSeconds
  const measured = events.filter(event => event.state !== 'excluded')
  const hasCounts = measured.length > 0 && measured.every(event => event.good_count !== null && event.rejected_count !== null)
  const machineGood = hasCounts ? measured.reduce((sum, event) => sum + event.good_count, 0) : null
  const machineRejected = hasCounts ? measured.reduce((sum, event) => sum + event.rejected_count, 0) : null
  const good = machineGood ?? task.good
  const total = good + (machineRejected ?? task.rejected)
  const availability = monitoredSeconds ? runningSeconds / monitoredSeconds : null
  const rawPerformance = runningSeconds && cycle && total ? total * cycle / runningSeconds : null
  const performance = rawPerformance !== null && rawPerformance <= 1 ? rawPerformance : null
  const quality = total ? good / total : null
  const oee = [availability, performance, quality].every(value => value !== null) ? availability * performance * quality : null
  return { runningSeconds, stoppedSeconds, monitoredSeconds, availability, performance, quality, oee,
    machineGood, machineRejected, cycleMismatch: rawPerformance > 1 }
}

export function readTaskOperations(id) {
  const db = getLocalDb()
  const task = taskById(db, id)
  const events = tableExists(db, '_local_mes_telemetry')
    ? db.prepare('SELECT * FROM _local_mes_telemetry WHERE task_id=? ORDER BY start_at DESC').all(task.id) : []
  const cycle = tableExists(db, '_local_mes_cycle')
    ? db.prepare('SELECT seconds FROM _local_mes_cycle WHERE task_id=?').get(task.id)?.seconds ?? null : null
  const stock = stockForTask(db, task.id)
  return {
    stock, quality: qualityForTask(db, task.id), events, cycle, metrics: metrics(task, events, cycle),
    receipt: stock.find(row => row.kind === 'receipt') ?? null,
  }
}

export function readInventory() {
  const db = getLocalDb()
  return { warehouses: warehouses(db), balances: balances(db) }
}

export function readStockReport(query) {
  const db = getLocalDb()
  const { from = '', to = '', warehouse = '', product = '', lot = '' } = query
  requireValue([from, to].every(day => day === '' || validDate(db, day)) &&
    (!from || !to || from <= to), 'Khoảng ngày không hợp lệ.')
  requireValue([warehouse, product, lot].every(value => typeof value === 'string' && value.length <= 120),
    'Bộ lọc kho, vật tư hoặc lô không hợp lệ.')
  const groupedByLot = query.byLot === '1'
  const lotColumn = groupedByLot ? 'lot' : "''"
  const rows = tableExists(db, '_local_mes_stock') ? db.prepare(`
    WITH moves AS (
      SELECT *, date(created_at, '+7 hours') AS day
      FROM _local_mes_stock
      WHERE ($warehouse='' OR warehouse=$warehouse)
        AND ($product='' OR product=$product) AND ($lot='' OR lot=$lot)
    )
    SELECT warehouse, product, unit, ${lotColumn} AS lot,
      ROUND(SUM(CASE WHEN day<$from OR kind='opening' THEN quantity ELSE 0 END),6) AS opening,
      ROUND(SUM(CASE WHEN day>=$from AND kind<>'opening' AND quantity>0 THEN quantity ELSE 0 END),6) AS received,
      ROUND(SUM(CASE WHEN day>=$from AND kind<>'opening' AND quantity<0 THEN -quantity ELSE 0 END),6) AS issued,
      ROUND(SUM(quantity),6) AS closing
    FROM moves WHERE ($to='' OR day<=$to)
    GROUP BY warehouse, product, unit${groupedByLot ? ', lot' : ''}
    ORDER BY warehouse, product, unit, lot
  `).all({ from, to, warehouse: warehouse.trim(), product: product.trim(), lot: lot.trim() }) : []
  return { rows, warehouses: warehouses(db) }
}

export function readMachineReport() {
  const db = getLocalDb()
  if (!tableExists(db, '_local_mes_tasks')) return []
  const tasks = db.prepare(`SELECT * FROM _local_mes_tasks WHERE status IN ('running','completed')
    ORDER BY work_date DESC,id DESC`).all()
  const cycles = tableExists(db, '_local_mes_cycle')
    ? new Map(db.prepare('SELECT * FROM _local_mes_cycle').all().map(row => [row.task_id, row.seconds])) : new Map()
  const intervals = new Map()
  if (tableExists(db, '_local_mes_telemetry')) {
    for (const row of db.prepare('SELECT * FROM _local_mes_telemetry').all()) {
      if (!intervals.has(row.task_id)) intervals.set(row.task_id, [])
      intervals.get(row.task_id).push(row)
    }
  }
  return tasks.map(task => ({ id: task.id, date: task.work_date, shift: task.shift, order: task.order_no,
    line: task.line_code, lot: task.lot, ...metrics(task, intervals.get(task.id) ?? [], cycles.get(task.id)) }))
}

export function readLotTrace(query) {
  const db = getLocalDb()
  const lot = text(query.lot)
  const product = text(query.product)
  requireValue(lot && lot.length <= 80 && product.length <= 120, 'Nhập mã lô cần truy xuất.')
  if (!tableExists(db, '_local_mes_stock')) return []
  const hasTasks = tableExists(db, '_local_mes_tasks')
  return db.prepare(`SELECT s.*,${hasTasks ? 't.order_no,t.lot AS output_lot,t.product AS output_product' : 'NULL AS order_no'}
    FROM _local_mes_stock s ${hasTasks ? 'LEFT JOIN _local_mes_tasks t ON t.id=s.task_id' : ''}
    WHERE s.lot=? AND (?='' OR s.product=?) ORDER BY s.id DESC`).all(lot, product, product).map(row => ({
    ...row, inputs: row.kind === 'receipt'
      ? stockForTask(db, row.task_id).filter(entry => ['issue', 'return'].includes(entry.kind)) : [],
  }))
}

function salesLines(db, onlyId = null) {
  const grid = readVoucher(salesRoute).grids.find(item => item.grid === 'SO1ct64')
  const labels = Object.fromEntries(grid?.cols.map(({ key, label }) => [key, label]) ?? [])
  const headers = db.prepare(`SELECT rowid, TRIM(so_ct) AS number, stt_rec, ngay_ct AS day
    FROM ph64 WHERE TRIM(so_ct)<>'' AND (? IS NULL OR rowid=?) ORDER BY ngay_ct DESC,rowid DESC`).all(onlyId, onlyId)
  const form = tableExists(db, '_local_forms') ? db.prepare("SELECT data FROM _local_forms WHERE source='ph64' AND rid=?") : null
  const details = db.prepare('SELECT TRIM(ma_vt) AS product, TRIM(dvt) AS unit, so_luong AS quantity FROM ct64 WHERE stt_rec=? ORDER BY rowid')
  const plans = tableExists(db, '_local_mes_sales_plan') ? db.prepare(`SELECT ROUND(COALESCE(SUM(p.quantity),0),6) AS total
    FROM _local_mes_sales_plan p JOIN phlsx h ON h.rowid=p.order_id AND TRIM(h.so_ct)=p.order_no
    WHERE p.sales_id=? AND p.sales_no=? AND p.sales_line=? AND p.product=? AND p.unit=?`) : null
  const linked = db.prepare(`SELECT ROUND(COALESCE(SUM(c.so_luong),0),6) AS total FROM ctlsx c
    JOIN phlsx h ON h.stt_rec=c.stt_rec WHERE c.stt_rec_so1=? AND c.ln_so1=? AND TRIM(c.ma_vt)=? AND TRIM(c.dvt)=?`)
  const originalDetails = db.prepare('SELECT ln FROM ct64 WHERE stt_rec=? ORDER BY rowid')

  return headers.flatMap(header => {
    const saved = form?.get(header.rowid)
    const sections = saved ? JSON.parse(saved.data).lines ?? {} : null
    const rows = sections ? (sections['Chi tiết'] ?? sections.SO1ct64 ?? []).map(row => ({
      product: text(row[labels.ma_vt]), unit: text(row[labels.dvt]), quantity: Number(row[labels.so_luong]),
    })) : header.stt_rec ? details.all(header.stt_rec) : []
    const original = header.stt_rec ? originalDetails.all(header.stt_rec) : []
    return rows.flatMap((row, index) => {
      if (!row.product || !row.unit || !(Number(row.quantity) > 0)) return []
      const committed = plans?.get(header.rowid, header.number, index, row.product, row.unit)?.total ?? 0
      const originalLine = !saved ? original[index]?.ln : undefined
      const linkedQuantity = originalLine == null ? 0 : linked.get(header.stt_rec, originalLine, row.product, row.unit).total
      const planned = round(committed + linkedQuantity)
      return [{ salesId: header.rowid, salesNo: header.number, index, date: header.day, product: row.product, unit: row.unit,
        quantity: Number(row.quantity), planned, remaining: Math.max(0, round(Number(row.quantity) - planned)) }]
    })
  })
}

export function readSalesDemand() {
  return salesLines(getLocalDb())
}

export function readMaterialPlan(query) {
  const db = getLocalDb()
  const product = text(query.product)
  const unit = text(query.unit)
  const day = text(query.date)
  requireValue(product && unit && validDate(db, day), 'Chọn sản phẩm, đơn vị và ngày áp dụng BOM.')
  const needed = quantity(query.quantity)
  const headers = db.prepare(`SELECT DISTINCT TRIM(bom_code) AS code, TRIM(bom_version) AS version,
    TRIM(uom) AS unit, product_quantity AS batch FROM mfbom
    WHERE TRIM(product_code)=? AND status='1' AND product_quantity>0
      AND (COALESCE(TRIM(valid_from),'')='' OR date(valid_from,'+7 hours')<=?)
      AND (COALESCE(TRIM(valid_to),'')='' OR date(valid_to,'+7 hours')>=?)
    ORDER BY code,version`).all(product, day, day)
  const bom = headers.find(row => row.code === query.bom && row.version === query.version && row.unit === unit)
  if (!bom) return { headers, materials: [] }
  const stock = new Map()
  for (const row of balances(db)) {
    const key = JSON.stringify([row.product, row.unit])
    stock.set(key, round((stock.get(key) ?? 0) + row.balance))
  }
  const materials = db.prepare(`SELECT TRIM(material_code) AS product, TRIM(uom) AS unit,
    SUM(quantity) AS quantity
    FROM (SELECT DISTINCT TRIM(material_code) AS material_code, TRIM(uom) AS uom,
      quantity, operation_code, ln FROM mfbom_material
      WHERE TRIM(product_code)=? AND TRIM(bom_code)=? AND TRIM(bom_version)=? AND quantity>0
        AND (COALESCE(TRIM(valid_from),'')='' OR date(valid_from,'+7 hours')<=?)
        AND (COALESCE(TRIM(valid_to),'')='' OR date(valid_to,'+7 hours')>=?))
    GROUP BY material_code,uom ORDER BY material_code,uom`).all(product, bom.code, bom.version, day, day)
    .map(row => {
      const demand = round(row.quantity * needed / bom.batch)
      const available = stock.get(JSON.stringify([row.product, row.unit])) ?? 0
      return { ...row, required: demand, available, shortage: Math.max(0, round(demand - available)) }
    })
  return { headers, materials }
}

function createOrder(db, body) {
  const orderNo = text(body.orderNo)
  const day = text(body.date)
  const total = quantity(body.quantity)
  const sales = salesLines(db, Number(body.salesId)).find(line => line.index === body.index
    && line.salesNo === body.salesNo && line.product === body.product && line.unit === body.unit)
  requireValue(sales && total <= sales.remaining, 'Dòng đơn hàng đã thay đổi hoặc số lượng vượt nhu cầu còn lại.', 409)
  requireValue(orderNo && orderNo.length <= 40 && validDate(db, day), 'Nhập số lệnh và ngày lập hợp lệ.')
  requireValue(!db.prepare('SELECT 1 FROM phlsx WHERE TRIM(so_ct)=? COLLATE NOCASE').get(orderNo), 'Số lệnh đã tồn tại.', 409)
  const voucher = readVoucher(orderRoute)
  const labels = Object.fromEntries(voucher.grids.find(item => item.grid === 'PD1ctlsx').cols.map(({ key, label }) => [key, label]))
  requireValue(labels.ma_vt && labels.dvt && labels.so_luong, 'Thiếu cấu hình lưới lệnh sản xuất.')
  const { id } = saveVoucher({ route: orderRoute, fields: { so_ct: orderNo, ngay_ct: day },
    lines: { PD1ctlsx: [{ [labels.ma_vt]: sales.product, [labels.dvt]: sales.unit, [labels.so_luong]: total }] } },
  { inTransaction: true })
  db.prepare('INSERT INTO _local_mes_sales_plan VALUES (?,?,?,?,?,?,?,?)')
    .run(sales.salesId, sales.salesNo, sales.index, sales.product, sales.unit, id, orderNo, total)
  return { id, orderNo }
}

function stockAction(db, body, task, note) {
  const { action } = body
  const warehouse = text(body.warehouse)
  const product = action === 'receipt' ? task.product : text(body.product)
  const lot = action === 'receipt' ? task.lot : text(body.lot)
  const unit = action === 'receipt' ? task.unit : text(body.unit)
  const amount = quantity(action === 'receipt' ? task.good : body.quantity)
  requireValue(warehouses(db).some(row => row.code === warehouse), 'Chọn kho đang hoạt động.')
  requireValue(product && lot && unit && lot.length <= 80 && unit.length <= 30, 'Nhập mã vật tư, mã lô và đơn vị tính.')
  const lotArgs = [warehouse, product, lot, unit]
  const found = db.prepare('SELECT 1 FROM _local_mes_stock WHERE warehouse=? AND product=? AND lot=? AND unit=? LIMIT 1')
  if (action === 'opening') {
    const material = db.prepare('SELECT TRIM(dvt) AS unit FROM dmvt WHERE TRIM(ma_vt)=? LIMIT 1').get(product)
    requireValue(material?.unit === unit && note, 'Nhập đúng đơn vị danh mục vật tư và nguồn số dư.')
    requireValue(!found.get(...lotArgs), 'Lô đã có giao dịch tại kho này.', 409)
    requireValue(!db.prepare("SELECT 1 FROM _local_mes_stock WHERE kind='receipt' AND product=? AND lot=?").get(product, lot),
      'Lô đã hình thành từ phiếu nhập thành phẩm.', 409)
  } else if (action === 'receipt') {
    const latest = qualityForTask(db, task.id)[0]
    requireValue(task.status === 'completed' && latest?.stage === 'final' && latest.decision === 'passed',
      'Hoàn thành sản xuất và có QC đạt trước khi nhập kho.', 409)
    requireValue(!qualityHolds(db, task.id).length, 'Công việc còn kết quả IQC hoặc IPQC giữ lô.', 409)
    requireValue(!db.prepare("SELECT 1 FROM _local_mes_stock WHERE kind='receipt' AND (task_id=? OR (product=? AND lot=?))")
      .get(task.id, product, lot), 'Thành phẩm của công việc hoặc mã lô này đã được nhập kho.', 409)
    requireValue(!db.prepare("SELECT 1 FROM _local_mes_stock WHERE kind='opening' AND product=? AND lot=?")
      .get(product, lot), 'Mã lô thành phẩm đã có số dư đầu kỳ.', 409)
    const hasInputs = db.prepare(`SELECT 1 FROM _local_mes_stock WHERE task_id=? AND kind IN ('issue','return')
      GROUP BY warehouse,product,lot,unit HAVING ROUND(SUM(quantity),6)<0`).get(task.id)
    requireValue(hasInputs || note, 'Chưa có lô nguyên liệu. Nhập lý do nếu xác nhận nhập kho.', 409)
  } else {
    requireValue(['scheduled', 'running', 'completed'].includes(task.status) && !stockForTask(db, task.id).some(row => row.kind === 'receipt'),
      'Công việc đã hủy hoặc chốt nhập kho thành phẩm.', 409)
    const latest = qualityForTask(db, task.id)[0]
    requireValue(latest?.stage !== 'final' || latest.decision !== 'passed',
      'QC cuối đã cho nhập kho. Chuyển lô về trạng thái giữ trước khi đổi vật tư.', 409)
    if (action === 'issue') {
      const qc = db.prepare(`SELECT decision FROM _local_mes_qc WHERE stage='incoming'
        AND warehouse=? AND product=? AND lot=? AND unit=? ORDER BY id DESC LIMIT 1`).get(...lotArgs)
      requireValue(qc?.decision !== 'held', 'Lô nguyên liệu đang bị QC giữ.', 409)
    }
    const available = db.prepare(`SELECT ROUND(COALESCE(SUM(quantity),0),6) AS balance FROM _local_mes_stock
      WHERE warehouse=? AND product=? AND lot=? AND unit=?`)
    const issued = db.prepare(`SELECT -ROUND(COALESCE(SUM(quantity),0),6) AS balance FROM _local_mes_stock
      WHERE warehouse=? AND product=? AND lot=? AND unit=? AND task_id=? AND kind IN ('issue','return')`)
    const maximum = action === 'issue' ? available.get(...lotArgs).balance : issued.get(...lotArgs, task.id).balance
    requireValue(amount <= maximum, action === 'issue' ? 'SL xuất vượt tồn khả dụng của lô.' : 'SL trả vượt SL đã xuất cho công việc.', 409)
  }
  const id = db.prepare(`INSERT INTO _local_mes_stock (task_id,kind,warehouse,product,lot,unit,quantity,note)
    VALUES (?,?,?,?,?,?,?,?)`).run(task?.id ?? null, action, ...lotArgs, action === 'issue' ? -amount : amount, note)
  return { id: Number(id.lastInsertRowid) }
}

function qualityAction(db, body, task, note) {
  const { stage = 'final', decision } = body
  requireValue(['incoming', 'process', 'final'].includes(stage) && ['passed', 'held'].includes(decision),
    'Chọn công đoạn và kết quả kiểm tra.')
  const receipt = stockForTask(db, task.id).some(row => row.kind === 'receipt')
  requireValue(!receipt && task.status !== 'cancelled', 'Lô đã nhập kho hoặc công việc đã hủy.', 409)
  requireValue(decision !== 'held' || note, 'Nhập lý do giữ lô.')
  let scope = ['', task.product, task.lot, task.unit]
  if (stage === 'final') {
    requireValue(task.status === 'completed', 'Hoàn thành sản xuất trước khi xác nhận QC cuối.', 409)
    if (decision === 'passed') {
      requireValue(task.good > 0 && !qualityHolds(db, task.id).length,
        'QC cuối cần sản lượng đạt và các kết quả giữ lô đã được xử lý.', 409)
    }
  } else if (stage === 'process') {
    requireValue(['running', 'completed'].includes(task.status), 'Công việc chưa bắt đầu sản xuất.', 409)
  } else {
    scope = [body.warehouse, body.product, body.lot, body.unit].map(text)
    requireValue(stockForTask(db, task.id).some(row => row.kind === 'issue'
      && [row.warehouse, row.product, row.lot, row.unit].every((value, index) => value === scope[index])),
    'Chọn lô nguyên vật liệu đã xuất cho công việc.', 409)
  }
  const row = db.prepare(`INSERT INTO _local_mes_qc (task_id,decision,note,stage,warehouse,product,lot,unit)
    VALUES (?,?,?,?,?,?,?,?)`).run(task.id, decision, note, stage, ...scope)
  return { id: Number(row.lastInsertRowid) }
}

function capture(db, task, body) {
  requireValue(['running', 'completed'].includes(task.status), 'Chỉ ghi dữ liệu máy cho công việc đã bắt đầu.', 409)
  requireValue(Array.isArray(body.events) && body.events.length > 0 && body.events.length <= 300, 'Gửi từ 1 đến 300 khoảng thời gian.')
  const existing = db.prepare('SELECT * FROM _local_mes_telemetry WHERE task_id=? AND event_id=?')
  const overlaps = db.prepare('SELECT 1 FROM _local_mes_telemetry WHERE task_id=? AND start_at<? AND end_at>?')
  const insert = db.prepare('INSERT INTO _local_mes_telemetry VALUES (?,?,?,?,?,?,?,?,?)')
  let inserted = 0
  for (const event of body.events) {
    const id = text(event?.eventId)
    const source = text(event?.source)
    const note = text(event?.note)
    const start = Date.parse(event?.startAt)
    const end = Date.parse(event?.endAt)
    requireValue(id && id.length <= 100 && source && source.length <= 80 && note.length <= 400
      && ['run', 'stop', 'excluded'].includes(event?.state)
      && [event.startAt, event.endAt].every(value => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(?:Z|[+-]\d\d:\d\d)$/.test(text(value)))
      && Number.isFinite(start) && end > start && end - start <= 86400000, 'Khoảng dữ liệu máy hoặc múi giờ không hợp lệ.')
    const good = event.goodCount ?? null
    const rejected = event.rejectedCount ?? null
    requireValue((good === null && rejected === null)
      || ([good, rejected].every(value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= limit)
        && (event.state === 'run' || (good === 0 && rejected === 0))),
    'Gửi đồng thời số đếm đạt và NG. Chỉ khoảng chạy được có số đếm lớn hơn 0.')
    const startAt = new Date(start).toISOString()
    const endAt = new Date(end).toISOString()
    const old = existing.get(task.id, id)
    if (old) {
      requireValue(old.start_at === startAt && old.end_at === endAt && old.state === event.state
        && old.source === source && old.note === note && old.good_count === good && old.rejected_count === rejected,
      'Mã sự kiện đã tồn tại với nội dung khác.', 409)
      continue
    }
    requireValue(!overlaps.get(task.id, endAt, startAt), 'Khoảng dữ liệu máy bị trùng thời gian.', 409)
    insert.run(task.id, id, startAt, endAt, event.state, source, note, good, rejected)
    inserted += 1
  }
  return { inserted }
}

export function writeTaskOperations(body = {}) {
  const db = getLocalDb()
  const note = text(body.note)
  const requestId = text(body.requestId)
  requireValue(note.length <= 400 && requestId.length <= 100, 'Ghi chú hoặc mã yêu cầu quá dài.')
  requireValue(['opening', 'order', 'quality', 'issue', 'return', 'receipt', 'cycle', 'telemetry'].includes(body.action),
    'Thao tác nghiệp vụ không hợp lệ.')
  db.exec('BEGIN IMMEDIATE')
  try {
    setup(db)
    const requests = db.prepare('SELECT payload,result FROM _local_mes_requests WHERE request_id=?')
    const previous = requestId ? requests.get(requestId) : null
    const payload = requestId ? JSON.stringify(body) : ''
    let result
    if (previous) {
      requireValue(previous.payload === payload, 'Mã yêu cầu đã được dùng cho thao tác khác.', 409)
      result = JSON.parse(previous.result)
    } else {
      const task = ['opening', 'order'].includes(body.action) ? null : taskById(db, body.taskId)
      if (body.action === 'order') result = createOrder(db, body)
      else if (body.action === 'telemetry') result = capture(db, task, body)
      else if (body.action === 'cycle') {
        const seconds = quantity(body.seconds)
        requireValue(seconds <= 86400 && task.status !== 'cancelled', 'Chu kỳ chuẩn hoặc công việc không hợp lệ.')
        db.prepare('INSERT INTO _local_mes_cycle VALUES (?,?) ON CONFLICT(task_id) DO UPDATE SET seconds=excluded.seconds')
          .run(task.id, seconds)
        result = { seconds }
      } else if (body.action === 'quality') result = qualityAction(db, body, task, note)
      else result = stockAction(db, body, task, note)
      if (requestId) db.prepare('INSERT INTO _local_mes_requests VALUES (?,?,?)').run(requestId, payload, JSON.stringify(result))
    }
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
