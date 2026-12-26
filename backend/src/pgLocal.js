import { readPivot, pivotReport, lotReportPage } from './pgReportPivot.js'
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
    if (fnName === 'sobctinhtrangdoihang') {
      // Hàm gốc lọc a.ma_dvcs trên ct66, trong khi đơn vị nằm ở ph66 (bí danh b).
      // Chỉ tạo bản sửa trong phiên này, giữ nguyên quyền người gọi và hàm public.
      const {rows:[source]} = await client.query(`
        SELECT prosrc FROM pg_proc
        WHERE oid='public.sobctinhtrangdoihang(varchar)'::regprocedure
          AND NOT prosecdef AND has_function_privilege(oid,'EXECUTE')`)
      const original = source?.prosrc || ''
      const pattern = /(_where_dvcs\s*:=\s*_where_dvcs[^;]*?"table_name":"ph61"[^;]*?"alias":\s*)"a"/gi
      if (original.match(pattern)?.length !== 1 || !/from ct66 a left join ph66 b/i.test(original)) {
        throw Error('Cấu hình lọc đơn vị báo cáo đổi hàng đã thay đổi.')
      }
      const fixed = original.replace(pattern,'$1"b"')
      const {rows:[quoted]} = await client.query('SELECT quote_literal($1::text) AS body',[fixed])
      await client.query(`CREATE FUNCTION pg_temp.sobctinhtrangdoihang(params varchar)
        RETURNS SETOF public.sobctinhtrangdoihang_return LANGUAGE plpgsql SECURITY INVOKER AS ${quoted.body}`)
      const {rows} = await client.query('SELECT * FROM pg_temp.sobctinhtrangdoihang($1::varchar)',params)
      return {ok:true,function:fnName,count:rows.length,rows}
    }
    if (fnName === 'mesbknglinhkien') {
      // Hàm gốc suy kiểu TMP_DATA.product_code theo varchar(35) rồi gán string_agg(' / ') gây lỗi 22001.
      // Ép kiểu sang ud_ten trong pg_temp (SECURITY INVOKER), không sửa hàm public.
      const {rows:[source]} = await client.query(`
        SELECT prosrc FROM pg_proc
        WHERE oid='public.mesbknglinhkien(varchar)'::regprocedure
          AND NOT prosecdef AND has_function_privilege(oid,'EXECUTE')`)
      const original = source?.prosrc || ''
      const pattern = /b\.mes_scheduling_code,\s*b\.product_code,\s*a\.material_code/i
      if (pattern.test(original)) {
        const fixed = original
          .replace(pattern, 'b.mes_scheduling_code, b.product_code::ud_ten AS product_code, a.material_code')
          .replace(/_total\s+ud_smallint;/i, '_total bigint;')
        const {rows:[quoted]} = await client.query('SELECT quote_literal($1::text) AS body',[fixed])
        await client.query(`CREATE FUNCTION pg_temp.mesbknglinhkien(params varchar)
          RETURNS SETOF public.mesbknglinhkien_return LANGUAGE plpgsql SECURITY INVOKER AS ${quoted.body}`)
        const {rows} = await client.query('SELECT * FROM pg_temp.mesbknglinhkien($1::varchar)',params)
        return {ok:true,function:fnName,count:rows.length,rows}
      }
    }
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
export async function tryRunPgReport({ route = '', repMeta, values = {}, requestedPage = 1, requestedLimit = 100, exportAll = false, template = '', user = null } = {}) {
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
  const defaultMauBc = (repMeta.filters || []).find((f) => f.key === 'mau_bc' && f.defaultValue)?.defaultValue
  const repId = String((template ? activeTpl?.repId : (defaultMauBc || activeTpl?.repId)) || '001').trim()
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
    inbctontheokho: 'inbctontheokho_hatest',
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
  const lotGrouped = matchedFn === 'inbctonlotheovitridemo' && ['001', '002'].includes(repId)
  const pivot = lotGrouped ? null : await readPivot(getLocalPgPool(), gridId)
  const pgLimit = (pivot || lotGrouped) ? MAX_EXPORT_LIMIT : limit
  const pgOffset = (pivot || lotGrouped) ? 0 : offset
  const pgPage = (pivot || lotGrouped) ? 1 : page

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
  // Chỉ áp dụng mặc định cấu hình khi bên gọi bỏ hẳn trường. Giữ lựa chọn xóa bộ lọc.
  for (const f of repMeta.filters || []) {
    if (['cgroup_by','cgroup'].includes(f.key) && f.options?.length && typeof f.options[0]==='object') {
      const raw = String(values[f.key] ?? '').trim()
      const chosen = f.options.find(o=>o.value===raw || o.label===raw)
      if (raw && !chosen) throw Object.assign(Error('Nhóm báo cáo không hợp lệ.'),{status:400})
      normalized[f.key] = chosen?.value || (f.required ? f.options.find(o=>o.value)?.value : '') || ''
    }
    if (['cma_kho','cphan_loai','ctype','cky_bc'].includes(f.key) && !Object.hasOwn(values,f.key) && f.defaultValue) {
      normalized[f.key]=f.defaultValue
    }
  }
  for (const [k, v] of Object.entries(values || {})) {
    if (['cgroup_by','cgroup'].includes(k) && Object.hasOwn(normalized,k)) continue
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
    index: String(pgPage - 1),
    cshow_all_yn: '1',
    cnguon: '0',
    ccap: '0',
    cty_le: '0',
    cstatus: ['inbcthnxt', 'inbctontheokho', 'inbctontheokho_hatest'].includes(matchedFn) ? '*' : '',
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
    limit: String(pgLimit),
    offset: String(pgOffset),
    plimit: String(pgLimit),
    poffset: String(pgOffset),
    cpage: String(pgPage),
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
    if (lotGrouped) {
      const columns = activeTpl?.columns?.length ? activeTpl.columns : repMeta.columns || []
      return {...lotReportPage(res.rows,columns,repId,offset,limit),page,limit,engine:'postgresql',pgFunction:matchedFn}
    }
    if (pivot && res.rows.length) {
      const result = pivotReport(pivot,res.rows,activeTpl?.columns?.length ? activeTpl.columns : repMeta.columns || [])
      return {...result,rows:result.rows.slice(offset,offset+limit),page,limit,ignored:[],engine:'postgresql',pgFunction:matchedFn}
    }
    // Preserve 3SERP synthetic total row (systotal === 1) as summaryRow so full-report totals survive pagination.
    // Guard: some PL/pgSQL reports (e.g. mesbkdkep) set systotal=1 on every returned row; do not drop all rows.
    const nonTotalRows = res.rows.filter((r) => Number(r.systotal || 0) !== 1)
    const hasOnlyTotalFlag = res.rows.length > 1 && nonTotalRows.length === 0
    let summaryRow = hasOnlyTotalFlag ? null : (res.rows.find((r) => Number(r.systotal || 0) === 1) || null)
    let dataRows = hasOnlyTotalFlag ? res.rows : nonTotalRows
    let reportedTotal = Number(dataRows[0]?.total || res.rows[0]?.total || dataRows.length)

    // ISS-017: 3 hàm báo cáo không đọc cma_dvcs (chỉ gọi sys_getrolerecord).
    // Ép cách ly đơn vị cơ sở cho tài khoản không phải ADMIN khi chưa có ánh xạ public.userinfo.
    const userUnit = String(user?.ma_dvcs || '').trim()
    const isNonAdmin = user && String(user.role || '').toUpperCase() !== 'ADMIN'
    if (isNonAdmin && userUnit && ['sobklenhgiaohang', 'inbctonkhotheochithi', 'mfthncsx'].includes(matchedFn)) {
      const pool = getLocalPgPool()
      const beforeLen = dataRows.length
      if (matchedFn === 'sobklenhgiaohang' && dataRows.length) {
        const ids = [...new Set(dataRows.map((r) => String(r.stt_rec || '').trim()).filter(Boolean))]
        const { rows: allowed } = ids.length
          ? await pool.query('SELECT trim(stt_rec) AS id FROM public.ph96 WHERE trim(stt_rec) = ANY($1::text[]) AND trim(ma_dvcs) = $2', [ids, userUnit])
          : { rows: [] }
        const okSet = new Set(allowed.map((a) => a.id))
        dataRows = dataRows.filter((r) => okSet.has(String(r.stt_rec || '').trim()))
      } else if (matchedFn === 'inbctonkhotheochithi' && dataRows.length) {
        const { rows: allowed } = await pool.query('SELECT trim(ma_kho) AS k FROM public.dmkho WHERE trim(ma_dvcs) = $1', [userUnit])
        const okSet = new Set(allowed.map((a) => a.k))
        dataRows = dataRows.filter((r) => okSet.has(String(r.ma_kho || '').trim()))
      } else if (matchedFn === 'mfthncsx' && dataRows.length) {
        const { rowCount } = await pool.query('SELECT 1 FROM public.mf_thncsx WHERE trim(ma_dvcs) = $1 LIMIT 1', [userUnit])
        if (!rowCount) dataRows = []
      }
      if (dataRows.length !== beforeLen) {
        summaryRow = null
        reportedTotal = dataRows.length
      }
    }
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
