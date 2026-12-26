import { calculateLabDemand } from './pgDemandLab.js'
import { requiredPermission, hasPermission } from './pgRbac.js'
import { calculateMrpPlan, generatePd1FromMrp, scheduleMachineSlot } from './pgMrpLab.js'
import { createPgFolder, listPgFolders, listPgDocuments, getPgDocument, createPgDocument, updatePgDocument, deletePgDocument } from './pgDocuments.js'
import {
  readPgMesInventory,
  readPgMachineReport,
  readPgSalesDemand,
  readPgLotTrace,
  readPgMaterialPlan,
  readPgProductionHistory,
  readPgTaskOperations,
  savePgProductionConfirm,
  savePgTaskOperations,
} from './pgProduction.js'
import { mesTrace } from './pgMesTrace.js'
import { priceHistoryPg, importPricesPg } from './pgPrices.js'
import { previewStock } from './pgInstantStock.js'
import { packagePg } from './pgPackaging.js'
import erpRoutes from '../../src/data/erp1002.js'
import mesRoutes from '../../src/data/mes1002.js'
import { localDocumentReports } from '../../src/data/localDocumentReports.js'
import express from 'express'
import {
  initMetadataFromMemory,
  getTableIndex,
  resolvePageMetadata,
  formTable,
  readVoucher,
  populateGridLabels,
  qualitySearch,
  reportDate,
} from './localDb.js'
import { isDeniedTable } from './constants.js'
import { getLocalPgPool, checkLocalPgHealth, tryRunPgReport, callLocalPgFunction } from './pgLocal.js'
import { loadPgMetadata } from './pgMetadata.js'
import { getPgDashboardCharts } from './pgDashboards.js'
import {
  isDeliveryVoucher,
  encodeRowId,
  decodePkValues,
  insertPgRow,
  updatePgRow,
  deletePgRows,
  savePgBatch,
  savePgVoucher,
  approvePgVouchers,
  applyPgQualityAction,
  importPgGrid,
} from './pgWrite.js'
import {
  ensurePgDefaultUsers,
  loginPgUser,
  getPgSessionUser,
  logoutPgUser,
  changePgPassword,
  pgUserDirectory, savePgUser,
} from './pgAuth.js'

const quote = (name) => '"' + name.replaceAll('"', '""') + '"'
const fail = (status, message) => {
  throw Object.assign(Error(message), { status })
}
const query = async (sql, params = []) => (await getLocalPgPool().query(sql, params)).rows
const one = async (...args) => (await query(...args))[0]

const knownReports = new Set([
  ...erpRoutes.filter((r) => r[4] === 'report').map((r) => r[3]),
  ...mesRoutes.flatMap(([, , pages]) =>
    pages.filter((r) => r[2] === 'report').map(([, path]) => (path.startsWith('/MES/') ? path : '/MES' + path))
  ),
])

const tables = new Map()
function table(name) {
  const t = tables.get(String(name).toLowerCase())
  if (!t || isDeniedTable(name)) fail(403, 'Bảng không thuộc phạm vi đọc của ITG2.')
  return t
}

const isDefaultAdmin = (user) =>
  Boolean(user && user.role === 'ADMIN' && String(user.username || '').toUpperCase() === 'IT.ERP')

async function labels(meta, rows) {
  for (const [suffix, source] of [
    ['kh', 'dmkh'],
    ['vt', 'dmvt'],
    ['kho', 'dmkho'],
    ['loi', 'dmloi'],
  ]) {
    const key = 'ma_' + suffix
    const title = 'ten_' + suffix
    if (!meta.displayColumns?.some((c) => c.key === title)) continue
    const codes = [...new Set(rows.filter((r) => r[key] && !r[title]).map((r) => String(r[key]).trim()))]
    if (!codes.length) continue
    const names = new Map(
      (await query('SELECT ' + key + ' AS k,' + title + ' AS v FROM ' + table(source).sql + ' WHERE ' + key + ' = ANY($1)', [codes])).map(
        (r) => [String(r.k).trim(), r.v]
      )
    )
    for (const row of rows) if (!row[title] && row[key]) row[title] = names.get(String(row[key]).trim()) || ''
  }
  if (meta.state) populateGridLabels(meta, rows)
}

async function pageData(name, params, meta = {}, quality) {
  const t = table(name)
  const args = []
  const where = []
  const bind = (v) => '$' + args.push(v)
  if (name==='ph81' && meta.state?.trim()==='DX2') {
    where.push("(src.ma_ct='DX2' OR (src.ma_ct='HDA' AND src.ma_gd='4'))")
  }
  // Apply sys_listinfo.where_def safely (only verified equality predicates on existing columns)
  if (!quality && meta.whereDef) {
    const parts = String(meta.whereDef)
      .split(/\band\b/i)
      .map((s) => s.trim().replace(/^\(+|\)+$/g, '').trim())
      .filter((s) => s && !/^1\s*=\s*1$/i.test(s) && !/^true$/i.test(s))
    for (const part of parts) {
      const m = /^(?:a\.)?([a-z_][a-z0-9_]*)\s*=\s*(true|false|\d+|'[A-Za-z0-9_-]+')$/i.exec(part)
      if (!m) continue
      const col = t.cols.get(m[1].toLowerCase())
      if (!col) continue
      const raw = m[2]
      if (/^(true|false)$/i.test(raw)) where.push('src.' + quote(col) + ' = ' + raw.toLowerCase())
      else if (/^\d+$/.test(raw)) where.push('src.' + quote(col) + ' = ' + bind(Number(raw)))
      else where.push('src.' + quote(col) + ' = ' + bind(raw.slice(1, -1)))
    }
  }
  // Multi-branch data isolation (sys_listinfo.unit_login_yn or voucher header tables with ma_dvcs)
  const userUnit = String(params._userUnit || '').trim()
  if (!quality && userUnit && (meta.unitLoginYn || t.unitLoginYn || name.startsWith('ph'))) {
    const dvcsCol = t.cols.get('ma_dvcs')
    const dsCol = t.cols.get('ds_ma_dvcs')
    if (dvcsCol) {
      where.push(`(coalesce(trim(src.${quote(dvcsCol)}::text), '') = '' OR trim(src.${quote(dvcsCol)}::text) = ${bind(userUnit)})`)
    } else if (dsCol) {
      where.push(`(coalesce(trim(src.${quote(dsCol)}::text), '') = '' OR ${bind(userUnit)} = ANY(string_to_array(src.${quote(dsCol)}::text, ',')))`)
    }
  }
  const like = (v) => bind('%' + String(v).trim().replace(/[\\%_]/g, '\\$&') + '%')
  for (const [k, v] of Object.entries(params)) {
    if (!k.startsWith('filter_') || !String(v).trim()) continue
    const key = k.slice(7).toLowerCase()
    const range = /^(min|max)_(ngay_ct|so_ct|t_so_luong|t_tien2|t_tien|t_tt)$/.exec(key)
    const col = t.cols.get(range?.[2] || key)
    if (col) where.push(range ? quote(col) + (range[1] === 'min' ? ' >= ' : ' <= ') + bind(v) : quote(col) + '::text ILIKE ' + like(v))
    else {
      const child = tables.get(meta.detailTable?.trim().toLowerCase())
      if (!child?.cols.has(key) || !child.cols.has('stt_rec') || !t.cols.has('stt_rec')) fail(400, 'Không hỗ trợ bộ lọc ' + key)
      where.push('stt_rec IN (SELECT stt_rec FROM ' + child.sql + ' WHERE ' + quote(child.cols.get(key)) + '::text ILIKE ' + like(v) + ')')
    }
  }
  if (params.search?.trim()) {
    const value = like(params.search)
    where.push('(' + [...t.cols.values()].slice(0, 14).map((c) => quote(c) + '::text ILIKE ' + value).join(' OR ') + ')')
  }
  if (quality) {
    const c = qualitySearch[quality]
    for (const field of c.fields) if (params[field]) where.push(quote(field) + '::text ILIKE ' + like(params[field]))
    for (const [field, op] of [
      ['minDate', '>='],
      ['maxDate', '<='],
    ])
      if (params[field]) where.push(quote(c.date) + op + bind(params[field]))
    if (quality === 'oqc') {
      if (params.status) where.push('status_qc=' + bind(params.status))
      if (params.minBox) where.push('box_no>=' + bind(params.minBox))
      if (params.maxBox) where.push('box_no<=' + bind(params.maxBox))
    } else {
      if (params.expiryStatus === 'expired') where.push('ngay_hhsd<current_date')
      if (params.expiryStatus === 'valid') where.push('ngay_hhsd>=current_date')
      if (params.remaining) where.push('ngay_hhsd-current_date BETWEEN 0 AND ' + bind(params.remaining))
    }
  }
  const from = ' FROM ' + t.sql + ' AS src ' + (where.length ? 'WHERE ' + where.join(' AND ') : '')
  const localTotal = where.length ? Number((await one('SELECT count(*) AS n' + from, args)).n) : t.total
  const limit = quality ? 50 : Math.max(1, Math.min(200, parseInt(params.limit, 10) || 50))
  const lastPage = Math.max(1, Math.ceil(localTotal / limit))
  const page = Math.max(1, Math.min(lastPage, parseInt(params.page, 10) || 1))
  const sort = t.cols.get(String(params.sort || '').toLowerCase())
  const order = sort ? [quote(sort) + (params.dir === 'desc' ? ' DESC' : ' ASC')] : []
  if (!sort && t.cols.has('ngay_ct') && name.startsWith('ph')) order.push('ngay_ct DESC NULLS LAST')
  if (t.pk.length) {
    order.push(...t.pk.map((c) => quote(c) + ' DESC'))
  } else if (!order.length && t.cols.size > 0) {
    const firstCol = [...t.cols.values()][0]
    order.push(quote(firstCol) + ' DESC NULLS LAST')
  }
  const extra =
    quality === 'expiry'
      ? `, current_date-ngay_nhap AS storage_days,ngay_hhsd-current_date AS remaining_days,
    CASE WHEN ngay_hhsd<current_date THEN 'Hết hạn' ELSE '' END expiry_warning,
    (SELECT max(date0) FROM dmloupdatehsd d WHERE d.ma_vt=src.ma_vt AND d.ma_lo=src.ma_lo) last_extended`
      : ''
  const offset = (page - 1) * limit
  const rows = await query(
    'SELECT src.*' + extra + from + (order.length ? ' ORDER BY ' + order.join(',') : '') + ' LIMIT ' + bind(limit) + ' OFFSET ' + bind(offset),
    args
  )
  rows.forEach((row, idx) => {
    const rid = encodeRowId(t, row, offset + idx + 1)
    row._rowid = rid
    row.id = rid
  })
  if (quality === 'expiry') meta.displayColumns = [{ key: 'ten_vt' }]
  await labels(meta, rows)
  const readOnly = t.name.startsWith('sys_') || !params._canWrite
  return { table: name, rows, localTotal, total: localTotal, page, lastPage, limit, engine: 'erp_full', readOnly, remoteApproxRows: null }
}

async function voucher({ route, id }, user) {
  const meta = formTable(route)
  const result = readVoucher(route)
  if (!id) return result
  const t = table(meta.table)
  const rawId = String(id).trim()
  let fields = null
  const pkVals = t.pk.length > 0 ? decodePkValues(rawId, t.pk.length) : null
  if (pkVals) {
    const cond = t.pk.map((col, i) => quote(col) + ' = $' + (i + 1)).join(' AND ')
    fields = await one('SELECT * FROM ' + t.sql + ' WHERE ' + cond + ' LIMIT 1', pkVals)
  } else if (rawId.startsWith('stt_') && t.cols.has('stt_rec')) {
    const stt = Buffer.from(rawId.slice(4), 'base64url').toString('utf8')
    fields = await one('SELECT * FROM ' + t.sql + ' WHERE stt_rec = $1 LIMIT 1', [stt])
  } else if (t.cols.has('stt_rec')) {
    fields = await one('SELECT * FROM ' + t.sql + ' WHERE stt_rec = $1 LIMIT 1', [rawId])
  } else {
    fail(400, 'Mã chứng từ không hợp lệ.')
  }
  if (!fields || (route==='/SO/DX2' && !isDeliveryVoucher(fields))) fail(404, 'Không tìm thấy chứng từ.')
  const userUnit = String(user?.ma_dvcs || '').trim()
  const docUnit = String(fields.ma_dvcs || '').trim()
  if (userUnit && docUnit && docUnit !== userUnit) {
    fail(403, `Chứng từ thuộc đơn vị ${docUnit}, tài khoản đang đăng nhập đơn vị ${userUnit}.`)
  }
  await labels(meta, [fields])
  result.fields = fields
  result.rawLines = []
  result.linkedFlow = []
  const code = meta.state === 'DX2' ? 'HDA' : meta.state
  for (const { grid, cols } of result.grids) {
    const child = tables.get(grid.slice(code.length).toLowerCase())
    if (!fields.stt_rec || !child?.name.startsWith('ct') || !child.cols.has('stt_rec')) continue
    const orderBy = child.cols.has('ln')
      ? 'ln'
      : child.pk.length
        ? child.pk.map((c) => quote(c)).join(',')
        : 'stt_rec'
    const lines = await query('SELECT * FROM ' + child.sql + ' WHERE stt_rec=$1 ORDER BY ' + orderBy, [fields.stt_rec])
    await labels({ displayColumns: cols, state: grid }, lines)
    if (grid === result.grids[0].grid) result.rawLines = lines
    result.lines[grid] = lines.map((r) => Object.fromEntries(cols.map((c) => [c.label, r[c.key] ?? ''])))
  }
  return result
}

async function dashboard() {
  const oee = await one(`SELECT count(*)::int sessions,round(sum(quantity))::float8 plan_qty,
    round(sum(complete))::float8 ok_qty,round(sum(ng))::float8 ng_qty FROM mes_oi_confirm`)
  const total = oee.ok_qty + oee.ng_qty
  oee.quality_rate = total ? Math.round((10000 * oee.ok_qty) / total) / 100 : 0
  const machines = await one(`SELECT count(*) FILTER(WHERE state_machine=1)::int running,
    count(*) FILTER(WHERE state_machine=2)::int error,count(*) FILTER(WHERE state_machine=3)::int offline,
    count(*)::int total FROM iot_data_state_machine_realtime_v2`)
  const hsd = await one(`SELECT count(*)::int total,count(*) FILTER(WHERE ngay_hhsd<current_date)::int expired,
    count(*) FILTER(WHERE ngay_hhsd BETWEEN current_date AND current_date+30)::int expiring_soon
    FROM dmlo WHERE ngay_hhsd>date '0001-01-01'`)
  const audit = await one('SELECT count(*)::int AS n FROM itg2_app.audit_log')
  return { oee, machines, hsd, localTransactions: { stockLedgerRows: null, auditLogRows: audit?.n ?? 0 } }
}

async function documentList(route, values, page) {
  const meta = formTable(route)
  const t = table(meta.table)
  const params = { page, limit: 100 }
  const fields = { dfrom: 'min_ngay_ct', dto: 'max_ngay_ct', cso_ct1: 'min_so_ct', cso_ct2: 'max_so_ct', cgiaodich: 'ma_gd' }
  const ignored = []
  for (const [key, value] of Object.entries(values)) {
    if (!value || ['*', 'Tất cả', 'Chọn'].includes(value) || key === 'mau_bc') continue
    const field = fields[key] || key.replace(/^c/, '')
    if (!t.cols.has(field.replace(/^(min|max)_/, '')) && field !== 'ma_vt') {
      ignored.push(key)
      continue
    }
    params['filter_' + field] = ['dfrom', 'dto'].includes(key) ? reportDate(value) : value
  }
  if (params.filter_min_ngay_ct > params.filter_max_ngay_ct) fail(400, 'Khoảng ngày không hợp lệ.')
  const data = await pageData(meta.table, params, meta)
  return { ...data, columns: meta.displayColumns || meta.columns, ignored, engine: 'snapshot-list' }
}

// Read-only detail by item and warehouse. The native report builds temporary tables.
async function stock(values, requestedPage) {
  const day = reportDate(values.dto)
  if (!day) fail(400, 'Cần chọn ngày báo cáo.')
  const args = [day]
  const filters = []
  const controls = { cma_dvcs: 'k.ma_dvcs', cma_kho: 's.ma_kho', cma_vt: 's.ma_vt', ctk_vt: 'v.tk_vt', cstatus: 'k.status' }
  for (let i = 1; i <= 6; i++) controls['cnh_vt' + i] = 'v.nh_vt' + i
  for (const [key, col] of Object.entries(controls)) {
    const value = String(values[key] ?? '').trim()
    if (value && !['*', 'Tất cả', 'Chọn'].includes(value))
      filters.push(col + '=ANY($' + args.push(value.split(',').map((x) => x.trim())) + '::text[])')
  }
  const page = Math.max(1, parseInt(requestedPage, 10) || 1)
  const rows = await query(
    `WITH period AS (SELECT sys_getstartdate($1::date) AS first_day),
    entries AS (
      SELECT ma_kho,ma_vt,ton00 qty,du00 amount FROM cdvt,period WHERE nam=extract(year from first_day)
      UNION ALL
      SELECT ma_kho,ma_vt,sl_nhap-sl_xuat,tien_nhap-tien_xuat FROM ct70,period
      WHERE ngay_ct BETWEEN first_day AND $1::date AND (ngay_ct<$1::date OR time0<=time '06:00')
    ), s AS (SELECT ma_kho,ma_vt,sum(qty) so_luong,sum(amount) tien FROM entries GROUP BY ma_kho,ma_vt)
    SELECT s.*,k.ten_kho,v.ten_vt,v.dvt,v.nh_vt6,count(*) OVER () AS total
    FROM s LEFT JOIN dmkho k USING(ma_kho) LEFT JOIN dmvt v USING(ma_vt)
    WHERE (so_luong<>0 OR tien<>0) ${filters.length ? 'AND ' + filters.join(' AND ') : ''}
    ORDER BY s.ma_vt,s.ma_kho LIMIT 100 OFFSET $${args.push((page - 1) * 100)}`,
    args
  )
  const columns = Object.entries({
    ma_kho: 'Mã kho',
    ten_kho: 'Tên kho',
    ma_vt: 'Mã vật tư',
    ten_vt: 'Tên vật tư',
    dvt: 'ĐVT',
    so_luong: 'Số lượng',
    tien: 'Giá trị',
  }).map(([key, label]) => ({ key, label, width: key.startsWith('ten_') ? 240 : 135 }))
  return { engine: 'snapshot-stock', columns, rows, page, limit: 100, total: Number(rows[0]?.total || 0), ignored: values.cgroup ? ['cgroup'] : [] }
}

const snapshotViews = new Map([
  [
    '/MES/Production',
    [
      'mes_oi_confirm',
      'Xác nhận sản xuất',
      {
        production_order: 'Lệnh sản xuất',
        machine_code: 'Mã máy',
        station_code: 'Trạm',
        product_code: 'Mã sản phẩm',
        step_code: 'Công đoạn',
        quantity: 'Kế hoạch',
        complete: 'Hoàn thành',
        ng: 'Lỗi',
        create_date: 'Ngày tạo',
        end_date: 'Ngày kết thúc',
      },
    ],
  ],
  [
    '/IN/MesInventory',
    [
      'cdvt13',
      'Tồn kho theo lô và vị trí',
      {
        ma_kho: 'Mã kho',
        ma_vi_tri: 'Vị trí',
        ma_vt: 'Mã vật tư',
        ma_lo: 'Mã lô',
        so_seri_vt: 'Số sê-ri',
        ton13: 'Tồn kho',
      },
    ],
  ],
  [
    '/IN/List/INTonKhoTucThoi',
    [
      'cdvt13',
      'Tồn theo vị trí tại thời điểm sao chép',
      {
        ma_kho: 'Mã kho',
        ma_vi_tri: 'Vị trí',
        ma_vt: 'Mã vật tư',
        ma_lo: 'Mã lô',
        ton13: 'Tồn kho',
      },
    ],
  ],
])

export async function snapshotRouter() {
  const pool = getLocalPgPool()
  const db = await one("SELECT current_database() AS name, current_user AS role")
  if (db.name !== 'erp_full' || db.role !== 'itg2_app') {
    throw Error(`Sai cấu hình PostgreSQL chuẩn (db=${db.name}, role=${db.role}; yêu cầu erp_full / itg2_app)`)
  }
  await ensurePgDefaultUsers(pool)
  const metaStore = await loadPgMetadata(pool)
  initMetadataFromMemory(metaStore)

  const captured = metaStore.snapshotMeta.captured || new Date().toISOString()
  const tableCount = Number(metaStore.snapshotMeta.table_count || 600)

  const catalog = await query(`
    SELECT c.relname,
           array_agg(a.attname::text ORDER BY a.attnum) AS cols,
           array_agg(format_type(COALESCE(NULLIF(ty.typbasetype,0),a.atttypid), a.atttypmod)::text ORDER BY a.attnum) AS types,
           array_agg(a.attnotnull ORDER BY a.attnum) AS notnulls,
           array_agg(a.atthasdef ORDER BY a.attnum) AS hasdefs,
           array_agg(a.attname::text ORDER BY array_position(i.indkey, a.attnum)) FILTER (WHERE a.attnum = ANY(i.indkey)) AS pk
    FROM pg_class c
    JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
    JOIN pg_type ty ON ty.oid = a.atttypid
    LEFT JOIN pg_index i ON i.indrelid = c.oid AND (i.indisprimary OR (
      c.relname='mes_scheduling' AND i.indexrelid=to_regclass('public.mes_scheduling_unique')
      AND i.indisunique AND i.indisvalid AND i.indpred IS NULL AND i.indnatts=1
      AND NOT EXISTS (SELECT FROM pg_index k WHERE k.indrelid=c.oid AND k.indisprimary)
    ))
    WHERE c.relnamespace = 'public'::regnamespace
      AND c.relkind = 'r'
      AND has_table_privilege(c.oid, 'SELECT')
    GROUP BY c.oid
  `)
  const unitTables = new Set(metaStore.listInfo.filter(r=>r.unit_login_yn)
    .map(r=>String(r.table_name).trim().toLowerCase()))
  tables.clear()
  for (const { relname: name, cols, types, notnulls, hasdefs, pk } of catalog) {
    const stat = metaStore.stats.get(name.toLowerCase())
    if (!stat || isDeniedTable(name) || !getTableIndex().has(name.toLowerCase())) continue
    const colMeta = new Map()
    cols.forEach((c, idx) => {
      colMeta.set(c.toLowerCase(), {
        name: c,
        type: types[idx] || 'text',
        notNull: Boolean(notnulls[idx]),
        hasDefault: Boolean(hasdefs[idx]),
      })
    })
    tables.set(name.toLowerCase(), {
      name,
      sql: 'public.' + quote(name),
      cols: new Map(cols.map((c) => [c.toLowerCase(), c])),
      colMeta,
      unitLoginYn: unitTables.has(name.toLowerCase()),
      pk: pk || [],
      total: stat.row_count,
    })
  }
  if (tables.size !== metaStore.stats.size) {
    throw Error(`Quyền đọc chưa khớp bảng thống kê (${tables.size}/${metaStore.stats.size})`)
  }

  const api = express.Router()
  api.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  const send = (fn) => async (req, res, next) => {
    try {
      res.json(await fn(req))
    } catch (e) {
      next(e)
    }
  }
  const bearer = (req) => String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim()

  // Public health & native PostgreSQL Auth endpoints (zero SQLite)
  api.get(
    '/health',
    send(async () => {
      const status = await checkLocalPgHealth()
      return {
        ok: status.ready,
        dbReady: status.ready,
        mode: 'erp_full',
        engine: 'postgresql-native',
        appSchema: 'itg2_app',
        sqliteUsed: false,
        readOnly: false,
        writableBy: 'IT.ERP',
        syncedAt: metaStore.snapshotMeta.captured || null,
        tableCount,
        accessibleTables: tables.size,
      }
    })
  )
  api.post('/auth/login', send((req) => loginPgUser(pool, req.body || {})))
  api.post('/auth/logout', send((req) => logoutPgUser(pool, bearer(req))))
  api.get(
    '/auth/me',
    send(async (req) => ({ user: await getPgSessionUser(pool, bearer(req)) }))
  )
  api.post('/auth/change-password', send((req) => changePgPassword(pool, bearer(req), req.body || {})))

  // Authentication & RBAC guard for all ERP/MES endpoints
  api.use(async (req, res, next) => {
    try {
      const user = await getPgSessionUser(pool, bearer(req))
      if (!user) return res.status(401).json({ error: 'Vui lòng đăng nhập.' })
      req.user = user
      const rbacEnabled = process.env.ITG_VOUCHER_LAB === '1' || process.env.ITG_ENABLE_RBAC === '1'
      if (rbacEnabled) {
        const perm = requiredPermission(req.method, req.path)
        if (!hasPermission(user, perm)) {
          return res.status(403).json({ error: `Tài khoản vai trò ${user.role} không có quyền "${perm}".` })
        }
        return next()
      }
      if (user.role !== 'ADMIN') return res.status(403).json({ error: 'Bản sao đầy đủ chỉ dành cho quản trị viên ITG2.' })
      const isWrite = req.method !== 'GET' && !(req.method === 'POST' && req.path === '/reports/documents')
      if (isWrite && !isDefaultAdmin(user)) {
        return res.status(403).json({ error: 'Chỉ tài khoản quản trị mặc định IT.ERP mới được phép ghi dữ liệu.' })
      }
      next()
    } catch (e) {
      next(e)
    }
  })

  api.use('/auth/users', (req, res, next) => req.user.role === 'ADMIN'
    ? next() : res.status(403).json({ error: 'Chỉ ADMIN được quản trị tài khoản.' }))
  api.get('/auth/users', send(() => pgUserDirectory(pool)))
  api.post('/auth/users', send(req => savePgUser(pool, req.user, null, req.body)))
  api.put('/auth/users/:id', send(req => savePgUser(pool, req.user, req.params.id, req.body)))
  api.put('/auth/users', send(req => savePgUser(pool, req.user, req.body?.id ?? '', req.body)))
  api.get(
    '/audit-log',
    send(async (req) => {
      const limit = Math.max(1, Math.min(200, parseInt(req.query.limit, 10) || 50))
      const rows = await query('SELECT * FROM itg2_app.audit_log ORDER BY created_at DESC LIMIT $1', [limit])
      return { rows }
    })
  )
  api.get('/pg/health', send(checkLocalPgHealth))
  api.all('/pg/call/:name', (_req, res) => res.status(403).json({ error: 'Không cho phép gọi trực tiếp hàm PostgreSQL tùy ý.' }))
  api.get(
    '/schema/tables',
    send(() => ({ count: tables.size, tables: [...tables.values()].map((t) => ({ name: t.name, columnCount: t.cols.size, hasPk: t.pk.length > 0 })) }))
  )
  api.get(
    ['/meta/page', '/page'],
    send(async (req) => {
      const p = { ...req.query, _canWrite: isDefaultAdmin(req.user), _userUnit: req.user?.ma_dvcs || '' }
      if (snapshotViews.has(p.route)) {
        const [name, title, fields] = snapshotViews.get(p.route)
        const columns = Object.entries(fields).map(([key, label]) => ({ key, label, width: 150 }))
        return { found: true, kind: 'list', title, columns, ...(await pageData(name, p)) }
      }
      const meta = resolvePageMetadata({ route: p.route, label: p.label, moduleCode: p.module, app: p.app || 'ERP' })
      if (!meta.table || req.path === '/meta/page') return { ...meta, engine: 'erp_full', readOnly: !p._canWrite, rows: [], localTotal: 0 }
      return { ...meta, ...(await pageData(meta.table, p, meta)) }
    })
  )
  api.get('/data/:table', send((req) => pageData(req.params.table, { ...req.query, _userUnit: req.user?.ma_dvcs || '', _canWrite: isDefaultAdmin(req.user) })))
  api.post('/data/:table', async (req, res, next) => {
    try {
      res.status(201).json(await insertPgRow(pool, table(req.params.table), req.body, req.user))
    } catch (e) {
      next(e)
    }
  })
  api.put('/data/:table/:rowid', send((req) => updatePgRow(pool, table(req.params.table), req.params.rowid, req.body, req.user)))
  api.delete('/data/:table', send((req) => deletePgRows(pool, table(req.params.table), req.body?.ids || [], req.user)))
  api.post('/local/batch', send((req) => savePgBatch(pool, table, req.body, req.user)))
  api.post('/import/grid', async (req, res, next) => {
    try {
      res.status(201).json(await importPgGrid(pool, table, req.body || {}, req.user))
    } catch (e) {
      next(e)
    }
  })
  if (process.env.ITG_VOUCHER_LAB === '1') {
    api.post('/mes/demand', send(req => calculateLabDemand(pool, req.user)))
    api.post('/mes/generate-pd1', send(req => generatePd1FromMrp(pool, req.user, req.body || {})))
    api.post('/mes/schedule', send(req => scheduleMachineSlot(pool, req.user, req.body || {})))
  }
  api.get('/mes/mrp', send(req => calculateMrpPlan(pool, req.user, req.query)))
  api.get('/mes/trace', send(req => mesTrace(pool, req.query, req.user)))
  api.get('/production/stock-report', send(req => previewStock(pool, req.query, req.user, captured)))
  api.get('/production/inventory', send(req => readPgMesInventory(pool, req.user, req.query)))
  api.get('/production/machine-report', send(req => readPgMachineReport(pool, req.user, req.query)))
  api.get('/production/demand', send(req => readPgSalesDemand(pool, req.user, req.query)))
  api.get('/production/trace', send(req => readPgLotTrace(pool, req.user, req.query)))
  api.get('/production/material-plan', send(req => readPgMaterialPlan(pool, req.user, req.query)))
  api.get('/production/:id/history', send(req => readPgProductionHistory(pool, req.user, req.params.id)))
  api.get('/production/:id/operations', send(req => readPgTaskOperations(pool, req.user, req.params.id)))
  api.post('/production/operations', send(req => savePgTaskOperations(pool, req.user, req.body || {})))
  api.post('/production', send(req => savePgProductionConfirm(pool, req.user, req.body || {})))
  api.get('/production', send((req) => pageData('mes_oi_confirm', { ...req.query, _canWrite: isDefaultAdmin(req.user) })))
  api.get('/document-folders', send(req => listPgFolders(pool, req.user)))
  api.post('/document-folders', send(req => createPgFolder(pool, req.user, req.body)))
  api.get('/documents', send(req => listPgDocuments(pool, req.user, req.query)))
  api.get('/documents/:id', send(req => getPgDocument(pool, req.user, req.params.id)))
  api.post('/documents', send(req => createPgDocument(pool, req.user, req.body || {})))
  api.put('/documents/:id', send(req => updatePgDocument(pool, req.user, req.params.id, req.body || {})))
  api.delete('/documents/:id', send(req => deletePgDocument(pool, req.user, req.params.id)))
  api.get('/voucher', send((req) => voucher(req.query, req.user)))
  api.post('/voucher', send((req) => savePgVoucher(pool, table, req.body || {}, req.user)))
  api.post('/voucher/approve', send((req) => approvePgVouchers(pool, table, req.body || {}, req.user)))
  api.get('/dashboards/summary', send(dashboard))
  api.get('/dashboards/charts', send(() => getPgDashboardCharts(pool, captured)))
  api.get(
    '/quality',
    send((req) => {
      const p = { ...req.query, _canWrite: isDefaultAdmin(req.user) }
      if (!Object.hasOwn(qualitySearch, p.kind)) fail(400, 'Loại tra cứu không hợp lệ.')
      return pageData(qualitySearch[p.kind].table, p, {}, p.kind)
    })
  )
  api.post('/quality', send((req) => applyPgQualityAction(pool, table, req.body || {}, req.user)))
  api.get('/import/prices', send(req => priceHistoryPg(pool, req.user)))
  api.post('/import/prices', send(req => importPricesPg(pool, req.body, req.user)))
  api.post('/qr/generate', send(req => packagePg(pool, 'GENERATE', req.body, req.user)))
  api.post('/carton/split', send(req => packagePg(pool, 'SPLIT', req.body, req.user)))
  api.post('/carton/merge', send(req => packagePg(pool, 'MERGE', req.body, req.user)))
  api.post('/pallet/pack', send(req => packagePg(pool, 'PACK', req.body, req.user)))
  api.get('/carton', send(async req => {
    const serial = req.query.serial?.trim()
    if (!serial) fail(400, 'Nhập số seri.')
    const tag = await one('SELECT id_tem,status,status_qc,ma_kho,ma_vi_tri,box_no,date0,data_tem FROM intem_log WHERE id_tem=$1',[serial])
    const pallet = await one(`SELECT id_pallet,ma_lo,ngay_sx,ngay_hsd,so_luong_thung,so_luong FROM pallet
      WHERE id_pallet=$1 OR serial_tem=$1 OR id_pallet IN (SELECT id_pallet FROM palletct WHERE id_carton=$1)
      ORDER BY date0 DESC NULLS LAST,time0 DESC NULLS LAST LIMIT 1`,[serial])
    const history = await query(`SELECT id_carton AS parent_serial,id_carton_new AS child_serial,
      CASE WHEN EXISTS (SELECT 1 FROM intem_carton_log y WHERE y.id_carton=x.id_carton AND y.id_carton_new<>x.id_carton_new)
        THEN 'SPLIT' ELSE 'MERGE' END AS action
      FROM intem_carton_log x WHERE id_carton=$1 OR id_carton_new=$1 ORDER BY date0,time0,id_carton,id_carton_new`,[serial])
    return { tag:tag || null, pallet:pallet || null, history }
  }))
  api.get(
    '/warehouse/items',
    send(() =>
      query('SELECT ma_kho,ma_vt,round(sum(ton00)::numeric,6) ton00 FROM cdvt WHERE nam=extract(year FROM sys_getstartdate($1::date)) GROUP BY ma_kho,ma_vt', [
        captured.slice(0, 10),
      ])
    )
  )
  api.get(
    '/machines/latest',
    send(() =>
      Promise.all(
        ['mes_scheduling_output', 'mes_oi_confirm'].map((name) => {
          const t = table(name)
          const tie = t.pk.length ? t.pk.map((c) => quote(c) + ' DESC').join(',') : 'machine_code'
          return query(
            'SELECT DISTINCT ON (machine_code) * FROM ' +
              t.sql +
              ' WHERE machine_code IS NOT NULL ORDER BY machine_code, end_date DESC NULLS LAST, end_time DESC NULLS LAST, ' +
              tie
          )
        })
      )
    )
  )
  api.get(
    '/warehouse/catalog',
    send(() =>
      Promise.all([
        query(
          'SELECT ma_kho,ma_vt,ma_lo,ngay_hhsd FROM dmlo l WHERE EXISTS(SELECT FROM cdvt13 c WHERE c.ton13>0 AND c.ma_kho=l.ma_kho AND c.ma_vt=l.ma_vt AND c.ma_lo=l.ma_lo)'
        ),
        query('SELECT ma_vt,ten_vt,dvt FROM dmvt'),
      ])
    )
  )
  api.get(
    '/warehouse/balances',
    send(() =>
      query(`SELECT ma_kho,ma_vi_tri,ma_vt,ma_lo,string_agg(nullif(so_seri_vt,''),',') so_seri_vt,
    round(sum(ton13)::numeric,4) ton13 FROM (
    SELECT ma_kho,ma_vi_tri,ma_vt,ma_lo,so_seri_vt,ton13 FROM cdvt13 UNION ALL
    SELECT ma_kho,ma_vi_tri,ma_vt,ma_lo,'',ton13 FROM dmlo l WHERE ton13>0 AND trim(ma_vi_tri)<>''
    AND NOT EXISTS(SELECT FROM cdvt13 c WHERE c.ma_kho=l.ma_kho AND c.ma_vt=l.ma_vt AND c.ma_lo=l.ma_lo AND c.ma_vi_tri=l.ma_vi_tri)
    ) s GROUP BY ma_kho,ma_vi_tri,ma_vt,ma_lo HAVING sum(ton13)>0`)
    )
  )
  api.get(
    '/reports/bom-components',
    send(async ({ query: p }) => ({
      rows: await query(
        `
    SELECT DISTINCT b.product_code,b.bom_code,b.bom_version,m.material_code,m.operation_code,m.uom,m.quantity,m.valid_from,m.valid_to
    FROM mfbom b JOIN mfbom_material m USING(bom_code,bom_version,product_code)
    WHERE b.product_code ILIKE $1 AND m.material_code ILIKE $2 AND coalesce(m.operation_code,'') ILIKE $3
    AND ($4 = '' OR (m.material_code ILIKE '%' || $4 || '%'
      AND EXISTS (SELECT 1 FROM mfbom child WHERE child.product_code=m.material_code)))
    ORDER BY 1,2,3,4,5 LIMIT 200`,
        [p.product, p.component, p.operation].map((v) => '%' + (v || '') + '%').concat(String(p.child || '').trim())
      ),
    }))
  )
  api.post(
    '/so/chithiloxuat/data',
    send(async ({ body, user }) => {
      const cleanDate = (v, fb) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '').trim()) ? String(v).trim() : fb)
      const dfrom = cleanDate(body?.dfrom, '2026-01-01')
      const dto = cleanDate(body?.dto, '2026-12-31')
      const cma_kh = String(body?.cma_kh || '').trim()
      const cma_vt = String(body?.cma_vt || '').trim()
      const cso_ct = String(body?.cso_ct || '').trim()
      const cstatus = String(body?.cstatus || '1').trim()
      const cma_dvcs = String(user?.ma_dvcs || '').trim()
      if (!cma_dvcs) fail(403, 'Chưa xác định đơn vị của tài khoản.')

      // PG15-compatible equivalent of public.so_chithiloxuat_getdata (upstream used PG<12 system column a.oid)
      const ct96 = await query(
        `SELECT ROW_NUMBER() OVER (PARTITION BY a.stt_rec ORDER BY a.stt_rec, a.ma_vt)::int AS stt,
                a.*, v.ten_vt, v.lo_yn, p.ma_kh, p.ten_kh, p.ngay_gh AS ngay_gh_ph, p.gio_gh AS gio_gh_ph
         FROM public.ct96 a
         JOIN public.ph96 p ON p.stt_rec = a.stt_rec
         JOIN public.dmvt v ON v.ma_vt = a.ma_vt AND v.lo_yn <> 0
         WHERE p.status = $1
           AND p.ngay_ct BETWEEN $2::date AND $3::date
           AND ($4 = '' OR p.ma_dvcs = ANY(string_to_array($4, ',')))
           AND ($5 = '' OR p.ma_kh = ANY(string_to_array($5, ',')))
           AND ($6 = '' OR a.ma_vt = ANY(string_to_array($6, ',')))
           AND ($7 = '' OR p.so_ct ILIKE '%' || $7 || '%')
           AND NOT EXISTS (SELECT 1 FROM public.ct81 b WHERE a.stt_rec = b.stt_rec_to2)
         ORDER BY p.so_ct, p.ngay_gh, p.gio_gh, a.ma_vt`,
        [cstatus, dfrom, dto, cma_dvcs, cma_kh, cma_vt, cso_ct]
      )
      const sttRecs = [...new Set(ct96.map((r) => r.stt_rec?.trim()).filter(Boolean))]
      const ct96lo = sttRecs.length
        ? await query(
            `SELECT a.stt_rec, max(a.ma_ct) AS ma_ct, max(a.ma_gd) AS ma_gd, max(a.ngay_ct) AS ngay_ct,
                    max(a.so_ct) AS so_ct, max(a.ma_kho) AS ma_kho, a.ma_lo, max(a.ton13) AS ton13,
                    max(a.ql_vi_tri) AS ql_vi_tri, a.ma_vt, max(a.dvt) AS dvt, max(a.he_so) AS he_so,
                    sum(a.so_luong) AS so_luong, max(a.ngay_nhap) AS ngay_nhap, max(a.ln) AS ln,
                    a.ln_ct96 AS ln_item, max(v.ten_vt) AS ten_vt
             FROM public.ct96lo a
             LEFT JOIN public.dmvt v ON v.ma_vt = a.ma_vt
             WHERE a.stt_rec = ANY($1::text[])
               AND NOT EXISTS (SELECT 1 FROM public.ct81 b WHERE a.stt_rec = b.stt_rec_to2)
             GROUP BY a.stt_rec, a.ma_lo, a.ma_vt, a.ln_ct96
             ORDER BY a.stt_rec`,
            [sttRecs]
          )
        : []
      return { ct96, ct96lo, engine: 'postgresql', pgCompat: 'so_chithiloxuat_getdata_pg15' }
    })
  )
  api.post(
    '/so/chithiloxuat/tonlo',
    send(async ({ body }) => {
      const ct96 = Array.isArray(body?.ct96) ? body.ct96 : []
      const ct96lo = Array.isArray(body?.ct96lo) ? body.ct96lo : []
      if (!ct96.length) fail(400, 'Cần chọn ít nhất một dòng lệnh giao hàng để tính tồn lô.')
      const payload = JSON.stringify({
        culture: 'vi-VN',
        state: 'ChiThiLoXuat',
        ct96,
        ct96lo,
      })
      const res = await callLocalPgFunction('so_chithiloxuat_get_tonlo', [payload])
      const row = res.rows?.[0] || {}
      return {
        ok: Boolean(row.pstatus),
        message: row.pmessage || '',
        rows: Array.isArray(row.presult) ? row.presult : [],
        engine: 'postgresql',
      }
    })
  )
  api.post(
    '/so/chithiloxuat/save',
    send(async ({ body, user }) => {
      if (process.env.ITG_VOUCHER_LAB !== '1') {
        fail(403, 'Ghi chỉ thị lô xuất hàng chỉ bật trong môi trường Lab (ITG_VOUCHER_LAB=1).')
      }
      const allocations = Array.isArray(body?.allocations) ? body.allocations : []
      if (!allocations.length) fail(400, 'Cần ít nhất một dòng phân bổ lô để lưu.')
      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        const { rows: [guard] } = await client.query("SELECT current_setting('itg2.lab', true) AS lab")
        if (guard?.lab !== 'itg2_voucher_lab') fail(403, 'Sai môi trường Lab cho ghi chỉ thị lô.')
        const touched = new Set()
        const userUnit = String(user?.ma_dvcs || '').trim()
        if (!userUnit) fail(403, 'Chưa xác định đơn vị của tài khoản.')
        for (const row of allocations) {
          const sttRec = String(row.stt_rec || '').trim()
          const maVt = String(row.ma_vt || '').trim()
          const maLo = String(row.ma_lo || '').trim()
          const maKho = String(row.ma_kho || '').trim()
          const qty = Number(row.so_luong || 0)
          if (!sttRec || !maVt || !maLo || !maKho || !Number.isFinite(qty) || qty <= 0) {
            fail(400, 'Dòng chỉ thị lô thiếu stt_rec, ma_vt, ma_lo, ma_kho hoặc số lượng <= 0.')
          }
          const { rows: [hdr] } = await client.query(
            `SELECT stt_rec, so_ct, ngay_ct, ma_dvcs FROM public.ph96 WHERE stt_rec = $1 FOR UPDATE`,
            [sttRec]
          )
          if (!hdr) fail(404, `Không tìm thấy lệnh giao hàng ${sttRec}.`)
          if (String(hdr.ma_dvcs || '').trim() !== userUnit) {
            fail(403, `Lệnh giao hàng ${sttRec} thuộc đơn vị khác.`)
          }
          // Hàm FIFO trả ln_item là ct96.ln, lưu vào ct96lo.ln_ct96 như hàm getdata gốc.
          const ref = row.ln_item ?? row.ln_ct96
          const lnItem = Number(ref)
          if (ref == null || !String(ref).trim() || !Number.isSafeInteger(lnItem)) {
            fail(400, 'Thiếu hoặc sai số dòng lệnh giao hàng.')
          }
          const { rows: [line] } = await client.query(
            `SELECT c.so_luong >= $5::numeric + COALESCE((
                SELECT sum(l.so_luong) FROM public.ct96lo l
                WHERE l.stt_rec=c.stt_rec AND l.ln_ct96=c.ln AND l.ma_vt=c.ma_vt
              ), 0) AS fits
             FROM public.ct96 c
             WHERE c.stt_rec=$1 AND c.ln=$2 AND c.ma_vt=$3 AND c.ma_kho=$4
             FOR UPDATE OF c`,
            [sttRec, lnItem, maVt, maKho, qty]
          )
          if (!line) fail(400, 'Dòng giao hàng không khớp mã vật tư hoặc kho.')
          if (!line.fits) fail(409, 'Số lượng phân bổ vượt số lượng còn lại của dòng giao hàng.')
          const { rows: [maxLn] } = await client.query(
            `SELECT COALESCE(MAX(ln), -32769)::int + 1 AS next_ln FROM public.ct96lo WHERE stt_rec = $1`,
            [sttRec]
          )
          const ln = Number(maxLn?.next_ln ?? -32768)
          await client.query(
            `INSERT INTO public.ct96lo (stt_rec, ma_ct, ngay_ct, so_ct, ma_kho, ma_lo, ton13, ma_vt, dvt, he_so, so_luong, ngay_nhap, ln, ln_item, ln_ct96)
             VALUES ($1, 'TO2', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $13)`,
            [
              sttRec,
              hdr.ngay_ct,
              hdr.so_ct || '',
              maKho,
              maLo,
              Number(row.ton13 || 0),
              maVt,
              String(row.dvt || 'PCS'),
              Number(row.he_so || 1),
              qty,
              row.ngay_nhap || hdr.ngay_ct,
              ln,
              lnItem,
            ]
          )
          touched.add(sttRec)
        }
        for (const sttRec of touched) {
          await client.query(
            `UPDATE public.ct96 c
             SET so_luong_da_lo = COALESCE((SELECT sum(l.so_luong) FROM public.ct96lo l WHERE l.stt_rec = c.stt_rec AND l.ma_vt = c.ma_vt AND l.ln_ct96 = c.ln), 0),
                 so_luong_cl = GREATEST(0, COALESCE(c.so_luong, 0) - COALESCE((SELECT sum(l.so_luong) FROM public.ct96lo l WHERE l.stt_rec = c.stt_rec AND l.ma_vt = c.ma_vt AND l.ln_ct96 = c.ln), 0))
             WHERE c.stt_rec = $1`,
            [sttRec]
          )
          await client.query(`SELECT public.post_to2($1::varchar)`, [sttRec])
        }
        await client.query('COMMIT')
        return { ok: true, saved: allocations.length, vouchers: [...touched] }
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {})
        throw err
      } finally {
        client.release()
      }
    })
  )
  api.post(
    '/reports/documents',
    send(async ({ body, user }) => {
      const route = String(body.route || '')
      const userUnit = String(user?.ma_dvcs || '').trim()
      const isAdmin = String(user?.role || '').toUpperCase() === 'ADMIN'
      const rawValues = { ...(body.values || {}) }
      if (userUnit) {
        if (!isAdmin || !String(rawValues.cma_dvcs || '').trim()) rawValues.cma_dvcs = userUnit
        if (!isAdmin || !String(rawValues.branch_code || '').trim()) rawValues.branch_code = userUnit
      }
      if (!knownReports.has(route) && !Object.hasOwn(localDocumentReports, route)) fail(422, 'Báo cáo chưa hỗ trợ trên bản sao.')
      const repMeta = resolvePageMetadata({ route, app: route.startsWith('/MES') ? 'MES' : 'ERP' })
      try {
        const data = await tryRunPgReport({ ...body, values: rawValues, route, repMeta, user })
        if (data) {
          await labels({ displayColumns: data.columns, state: repMeta.state }, data.rows)
          return data
        }
      } catch (err) {
        // Không dùng bảng chứng từ phẳng thay cho báo cáo động hoặc phân cấp bị lỗi.
        if (['BCTKHSX','POBCLSGia','QcBkIQCIPQC','InBCTonTheoKho','INBCTonLoTheoViTriDemo'].includes(repMeta.state)
            || !Object.hasOwn(localDocumentReports, route)) throw err
      }
      if (Object.hasOwn(localDocumentReports, route)) return documentList(localDocumentReports[route], rawValues, body.requestedPage)
      fail(422, 'Báo cáo chưa chạy được trên erp_full.')
    })
  )
  api.use((_req, res) => res.status(501).json({ error: 'Chức năng này chưa hỗ trợ ghi trên schema public.' }))
  return api
}
