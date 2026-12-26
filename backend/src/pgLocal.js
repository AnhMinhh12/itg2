// Local PostgreSQL engine for running the real 1,197+ exported 3SERP / 3SMES PL/pgSQL functions.
// Connects to local Docker PostgreSQL (127.0.0.1:5439/3serp_local) or a server via LOCAL_PG_* env vars.
import pg from 'pg'
import { runSerialCartonReport, runAbnormalShotReport, runInSo1Report, runSoBkCtHangTraLaiReport } from './pgDblinkReplacements.js'

const { Pool } = pg
let localPgPool = null
let pgSingleArgFnCache = null
let pgCacheTime = 0

export function getLocalPgConfig() {
  return {
    host: (process.env.LOCAL_PG_HOST || '127.0.0.1').trim(),
    port: Number(process.env.LOCAL_PG_PORT || 5439),
    user: (process.env.LOCAL_PG_USER || 'itg_local').trim(),
    password: process.env.LOCAL_PG_PASSWORD || 'itg_local_dev',
    database: (process.env.LOCAL_PG_DB || '3serp_local').trim(),
  }
}

export function getLocalPgPool() {
  if (!localPgPool) {
    const cfg = getLocalPgConfig()
    localPgPool = new Pool({
      ...cfg,
      max: 10,
      connectionTimeoutMillis: 2500,
      idleTimeoutMillis: 30000,
      statement_timeout: process.env.ITG_SNAPSHOT === '1' ? 60000 : 15000,
      ...(process.env.ITG_SNAPSHOT === '1' && {types: {
        getTypeParser: (oid,format) => oid === 1082 ? value => value : pg.types.getTypeParser(oid,format)
      }}),
    })
  }
  return localPgPool
}

export async function checkLocalPgHealth() {
  try {
    const pool = getLocalPgPool()
    const { rows } = await pool.query(`
      SELECT current_database() AS db,
             (SELECT count(*) FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace WHERE n.nspname = 'public' AND t.typtype = 'd') AS domains,
             (SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE') AS tables,
             (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public') AS functions
    `)
    return { ok: true, ready: true, ...rows[0] }
  } catch (err) {
    return {
      ok: false,
      ready: false,
      error: err.message,
      hint: 'Mở Docker Desktop rồi chạy: docker compose up -d && npm run pg:init --prefix backend',
    }
  }
}

export async function listLocalPgFunctions(search = '') {
  const pool = getLocalPgPool()
  const q = String(search || '').trim()
  const { rows } = await pool.query(`
    SELECT p.proname AS name,
           pg_get_function_identity_arguments(p.oid) AS args,
           pg_get_function_result(p.oid) AS ret
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND ($1 = '' OR p.proname ILIKE '%' || $1 || '%')
    ORDER BY p.proname
    LIMIT 200
  `, [q])
  return rows
}

/**
 * Safely invokes a whitelisted public PL/pgSQL function in local PostgreSQL.
 * Validates the function name directly against pg_proc before executing.
 */
export async function callLocalPgFunction(name, args = []) {
  const fnName = String(name || '').trim().toLowerCase()
  if (!/^[a-z_][a-z0-9_]*$/.test(fnName)) {
    throw Object.assign(new Error('Tên hàm PostgreSQL không hợp lệ.'), { status: 400 })
  }
  const pool = getLocalPgPool()
  const { rows: exists } = await pool.query(`
    SELECT p.proname
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND lower(p.proname) = $1
    LIMIT 1
  `, [fnName])
  if (!exists.length) {
    throw Object.assign(new Error(`Không tìm thấy hàm "${fnName}" trong PostgreSQL local.`), { status: 404 })
  }
  const params = Array.isArray(args) ? args : [args]
  const placeholders = params.map((_, i) => `$${i + 1}`).join(', ')
  const client = await pool.connect()
  try {
    await client.query('DISCARD TEMP')
    const { rows } = await client.query(`SELECT * FROM public."${exists[0].proname}"(${placeholders})`, params)
    return { ok: true, function: exists[0].proname, count: rows.length, rows }
  } finally {
    await client.query('DISCARD TEMP').catch(() => {})
    client.release()
  }
}

function toIsoDate(val) {
  if (!val || typeof val !== 'string') return val
  const m = val.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  return val.trim()
}

async function getSingleTextArgFunctions() {
  if (pgSingleArgFnCache && Date.now() - pgCacheTime < 60_000) return pgSingleArgFnCache
  const pool = getLocalPgPool()
  const { rows } = await pool.query(`
    SELECT lower(p.proname) AS key, p.proname AS name
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.pronargs = 1
      AND format_type(p.proargtypes[0], NULL) IN ('character varying', 'text', 'json', 'jsonb')
  `)
  const map = new Map()
  for (const r of rows) map.set(r.key, r.name)
  pgSingleArgFnCache = map
  pgCacheTime = Date.now()
  return map
}

/**
 * Attempts to execute a 3SERP / 3SMES report using its genuine exported PL/pgSQL function
 * in local PostgreSQL. Returns null if PostgreSQL is offline or no matching function exists.
 */
export async function tryRunPgReport({ route = '', repMeta, values = {}, requestedPage = 1, requestedLimit = 100, exportAll = false, template = '' } = {}) {
  function unavailable(reason, error) {
    if (process.env.ITG_SNAPSHOT !== '1') return null
    const code = error?.code || reason
    const messages = {
      metadata: 'Thiếu cấu hình báo cáo.',
      routine: 'Chưa nối được hàm báo cáo.',
      connection: 'Không kết nối được cơ sở dữ liệu.',
      '42501': 'Tài khoản báo cáo thiếu quyền truy cập đối tượng phụ thuộc.',
      '57014': 'Truy vấn bị hủy hoặc quá thời gian chờ.',
      '3F000': 'Thiếu schema phụ thuộc trên bản sao.',
      '22007': 'Giá trị ngày hoặc giờ không hợp lệ.',
      '22P02': 'Không chuyển được kiểu dữ liệu trong hàm báo cáo.',
    }
    const status = reason === 'connection' ? 503 : code === '57014' ? 504 : 422
    console.warn('report unavailable', {route, reason, code})
    throw Object.assign(new Error((messages[code] || messages[reason] || 'Lỗi chạy báo cáo.') + ' (' + code + ')'), { status })
  }
  if (!repMeta?.found || repMeta.kind !== 'report') return unavailable('metadata')
  let fnMap
  try {
    fnMap = await getSingleTextArgFunctions()
  } catch (error) {
    return unavailable('connection', error)
  }

  const activeTpl =
    repMeta.templates?.find((t) => t.name === template) ||
    repMeta.templates?.[0] ||
    null

  const state = String(repMeta.state || '').trim()
  const gridId = String(activeTpl?.gridId || state).trim()
  const repId = String(activeTpl?.repId || '001').trim()
  const lastSeg = String(route || '').split('/').filter(Boolean).pop() || ''

  const FN_ALIASES = {
    inbknhap: 'inbknhap_xuatkho',
    inbkxuat: 'inbknhap_xuatkho',
    inbknhapxuatdc: 'inbknhap_xuatdc',
    sobkhoadonbh: 'sobkhda',
    soth1: 'sothban',
    sobcdstheokh: 'sobcdskh',
    sobcdstheonhomvt: 'sobcdsnhvt',
    sotonghophangtralai: 'sothtralai',
    pobcdsmuahangncc: 'pobcdsmh',
    inbcchenhlechkhotem: 'inbcchenhlechkho_tem',
    inbcnxtheoserial: 'bcnxtserialcarton',
    bcnxtheoserial: 'bcnxtserialcarton',
    mesbcsoshotbatthuong: 'bcsoshotbatthuong',
    bcthldc: 'mesbcthldc',
    bctkhsx: 'mesbctkhsx',
  }
  const aliasFn = FN_ALIASES[state.toLowerCase()] || FN_ALIASES[lastSeg.toLowerCase()]

  const candidates = [
    aliasFn,
    state,
    gridId,
    gridId.replace(/\d+$/, ''),
    process.env.ITG_SNAPSHOT === '1' ? null : lastSeg,
    state.replace(/^mes/i, ''),
    state.replace(/^mf/i, ''),
    'mes' + state,
  ]
    .filter(Boolean)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

  let matchedFn = null
  for (const c of candidates) {
    if (fnMap.has(c)) {
      matchedFn = fnMap.get(c)
      break
    }
  }
  if (!matchedFn) return unavailable('routine')

  const MAX_EXPORT_LIMIT = 50000
  const page = exportAll ? 1 : Math.max(1, Number.isSafeInteger(requestedPage) ? requestedPage : Number(requestedPage) || 1)
  const rawLimit = Number(requestedLimit) || 100
  const limit = exportAll ? MAX_EXPORT_LIMIT : Math.min(Math.max(1, rawLimit), 1000)
  const offset = (page - 1) * limit

  // Native PostgreSQL replacements for reports that originally used lib.dblink
  if (matchedFn === 'bcnxtserialcarton') {
    const res = await runSerialCartonReport(getLocalPgPool(), { values, limit, offset })
    return { ...res, page, limit }
  }
  if (matchedFn === 'bcsoshotbatthuong') {
    const res = await runAbnormalShotReport(getLocalPgPool(), { values, limit, offset })
    return { ...res, page, limit }
  }
  if (matchedFn === 'inso1') {
    const res = await runInSo1Report(getLocalPgPool(), { values, limit, offset })
    const columns = activeTpl?.columns?.length ? activeTpl.columns : repMeta.columns || []
    return { ...res, columns, page, limit }
  }
  if (matchedFn === 'sobkcthangtralai') {
    const res = await runSoBkCtHangTraLaiReport(getLocalPgPool(), { values, limit, offset })
    const columns = activeTpl?.columns?.length ? activeTpl.columns : repMeta.columns || []
    return { ...res, columns, page, limit }
  }

  const normalized = {}
  for (const [k, v] of Object.entries(values || {})) {
    if (v === null || v === undefined || v === 'Tất cả' || v === 'Chọn') continue
    if (k === 'keyword') {
      const kw = String(v).trim().replaceAll("'", "''")
      if (kw === '') continue
      normalized[k] = kw
    } else if (typeof v === 'string') {
      const cleaned = toIsoDate(v)
      if (cleaned === '') continue
      normalized[k] = cleaned
    } else {
      normalized[k] = v
    }
  }

  const searchDynamic = {
    dfrom: '2020-01-01',
    dto: '2027-12-31',
    dfrom_gh: '2020-01-01',
    dto_gh: '2027-12-31',
    ngay_kh_from: '2020-01-01',
    ngay_kh_to: '2027-12-31',
    time_from: '00:00:00',
    time_to: '23:59:59',
    ctime_from: '00:00:00',
    ctime_to: '23:59:59',
    cma_dvcs: '001',
    branch_code: '001',
    cgroup_yn: '0',
    cgroup: '',
    cloai_phieu: '0',
    cloai_bc: '0',
    cloai_kho: '0',
    cloai_tem: '0',
    cloai_chithi: '0',
    ckieu_fc: '0',
    status_fc: '1',
    cempty_yn: '1',
    cnam: String(new Date().getFullYear()),
    cthang1: '01',
    cthang2: '12',
    index: String(page - 1),
    cshow_all_yn: '1',
    cnguon: '0',
    ccap: '0',
    cty_le: '0',
    cstatus: ['inbcthnxt', 'inbctontheokho'].includes(matchedFn) ? '*' : '',
    ...(state.toLowerCase() === 'inbknhap' ? { nxt: '1' } : {}),
    ...(state.toLowerCase() === 'inbkxuat' ? { nxt: '2' } : {}),
    cma_kho: '',
    cma_vt: '',
    cma_sp_con: '',
    cma_btp_vt: '',
    cma_kh: '',
    cma_bkt: '',
    cma_cong_doan: '',
    cline_code: '',
    cma_khuon: '',
    cnh_vt1: '', cnh_vt2: '', cnh_vt3: '', cnh_vt4: '', cnh_vt5: '', cnh_vt6: '', cnh_vt7: '',
    cnhom_vt1: '', cnhom_vt2: '', cnhom_vt3: '', cnhom_vt4: '', cnhom_vt5: '', cnhom_vt6: '',
    in_tong_sl: '1',
    ...normalized,
    mau_bc: repId,
    gridid: gridId || state,
    culture: 'vi-VN',
    limit: String(limit),
    offset: String(offset),
    plimit: String(limit),
    poffset: String(offset),
    cpage: String(page),
  }

  const payload = JSON.stringify({
    JSON: {
      user_id: '1',
      stateid: state,
      gridid: gridId || state,
      ma_ct: '',
      ma_dvcs: String(searchDynamic.cma_dvcs || '001'),
      module: String(route).startsWith('/MES') ? 'MES' : 'ERP',
      function_name: matchedFn === 'mfbccautrucsp' ? (exportAll ? matchedFn : '') : matchedFn,
      searchDynamic,
    },
  })

  try {
    const res = await callLocalPgFunction(matchedFn, [payload])
    // Preserve 3SERP synthetic total row (systotal === 1) as summaryRow so full-report totals survive pagination
    const summaryRow = res.rows.find((r) => Number(r.systotal || 0) === 1) || null
    const dataRows = res.rows.filter((r) => Number(r.systotal || 0) !== 1)
    const reportedTotal = Number(dataRows[0]?.total || res.rows[0]?.total || dataRows.length)
    // If PL/pgSQL already paginated via plimit/poffset, keep dataRows; otherwise slice for current page
    const pagedRows = dataRows.length > limit ? dataRows.slice(offset, offset + limit) : dataRows
    const columns =
      activeTpl?.columns?.length
        ? activeTpl.columns
        : repMeta.columns?.length
          ? repMeta.columns
          : Object.keys(pagedRows[0] || {}).map((k) => ({ key: k, label: k, width: 130 }))

    return {
      rows: pagedRows,
      summaryRow,
      total: Math.max(reportedTotal, dataRows.length),
      page,
      limit,
      columns,
      ignored: [],
      engine: 'postgresql',
      pgFunction: matchedFn,
    }
  } catch (error) {
    return unavailable('execution', error)
  }
}
