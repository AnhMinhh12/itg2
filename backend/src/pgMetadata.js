// Loads 3SERP / 3SMES UI metadata and snapshot stats directly from PostgreSQL `public.sys_*` and `itg2_app.*`.
// Eliminates SQLite dependency in production PostgreSQL mode.
import { isDeniedTable } from './constants.js'

function pgTypeToSimple(dataType) {
  const t = String(dataType || '').toLowerCase()
  if (/(int|serial|smallint|bigint)/.test(t)) return 'INTEGER'
  if (/(numeric|decimal|real|double|float)/.test(t)) return 'REAL'
  return 'TEXT'
}

export async function loadPgMetadata(pool) {
  const [
    catalogRes,
    metaRes,
    statsRes,
    langRes,
    cmdRes,
    listInfoRes,
    dmctRes,
    reportsRes,
    gridRes,
    repParamsRes,
    advSearchRes,
    statusRes,
    magdRes,
    dmntRes,
    dmcaRes,
    groupOptions,
  ] = await Promise.all([
    pool.query(`
      SELECT c.relname AS table_name,
             a.attname AS col_name,
             format_type(a.atttypid, a.atttypmod) AS data_type,
             a.attnum
      FROM pg_class c
      JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
      WHERE c.relnamespace = 'public'::regnamespace
        AND c.relkind = 'r'
        AND has_table_privilege(c.oid, 'SELECT')
      ORDER BY c.relname, a.attnum
    `),
    pool.query('SELECT key, value FROM itg2_app.snapshot_meta'),
    pool.query('SELECT table_name, row_count FROM itg2_app.table_stats'),
    pool.query(`SELECT form, name, value FROM public.sys_languages_data WHERE culture = 'vi-VN' AND value IS NOT NULL AND value <> ''`),
    pool.query('SELECT * FROM public.sys_command'),
    pool.query('SELECT * FROM public.sys_listinfo'),
    pool.query('SELECT * FROM public.sys_dmct'),
    pool.query('SELECT * FROM public.sys_reports'),
    pool.query(`
      SELECT gridid, fieldname, fieldcaption, visible, hidden_yn, width_web, fieldposition, style,
             frozen_yn, required_yn, editable_yn, footer_total_yn, summary_type,
             groupheader_yn, grouplevel, grouplength, grouptext, opt_lookup
      FROM public.sys_gridconfig
      ORDER BY gridid, COALESCE(NULLIF(regexp_replace(fieldposition::text, '[^0-9-]', '', 'g'), '')::int, 999) ASC
    `),
    pool.query(`
      SELECT *
      FROM public.sys_reportparams
      WHERE COALESCE(show_yn::int, 1) <> 0
      ORDER BY stateid, COALESCE(NULLIF(regexp_replace("index"::text, '[^0-9-]', '', 'g'), '')::int, 999) ASC
    `),
    pool.query(`
      SELECT *
      FROM public.sys_advance_search_params
      WHERE COALESCE(show_yn::int, 0) = 1
      ORDER BY stateid, ph_yn DESC, COALESCE(NULLIF(regexp_replace("index"::text, '[^0-9-]', '', 'g'), '')::int, 999) ASC
    `),
    pool.query('SELECT * FROM public.sys_status'),
    pool.query('SELECT * FROM public.sys_dmmagd'),
    pool.query('SELECT ma_nt FROM public.dmnt ORDER BY ma_nt').catch(() => ({ rows: [] })),
    pool.query('SELECT ten_ca FROM public.dmca ORDER BY ma_ca').catch(() => ({ rows: [] })),
    pool.query("SELECT form,form_value,form_name FROM public.sys_listoptions WHERE form_type='GROUP' AND status='1' ORDER BY form,form_value"),
  ])

  const tableIndex = new Map()
  for (const r of catalogRes.rows) {
    if (isDeniedTable(r.table_name)) continue
    const lower = r.table_name.toLowerCase()
    let entry = tableIndex.get(lower)
    if (!entry) {
      entry = { name: r.table_name, columns: [], colSet: new Set(), colLower: new Map() }
      tableIndex.set(lower, entry)
    }
    entry.columns.push({ name: r.col_name, type: pgTypeToSimple(r.data_type) })
    entry.colSet.add(r.col_name)
    entry.colLower.set(r.col_name.toLowerCase(), r.col_name)
  }

  const snapshotMeta = Object.fromEntries(metaRes.rows.map((r) => [r.key, r.value]))
  const stats = new Map(
    statsRes.rows.map((r) => [r.table_name.toLowerCase(), { table_name: r.table_name, remote_approx_rows: Number(r.row_count), row_count: Number(r.row_count) }])
  )

  const gridConfigByLowerId = new Map()
  for (const r of gridRes.rows) {
    const key = String(r.gridid || '').trim().toLowerCase()
    if (!key) continue
    let arr = gridConfigByLowerId.get(key)
    if (!arr) {
      arr = []
      gridConfigByLowerId.set(key, arr)
    }
    arr.push(r)
  }

  const reportParamsByState = new Map()
  for (const r of repParamsRes.rows) {
    const key = String(r.stateid || '').trim().toLowerCase()
    if (!key) continue
    let arr = reportParamsByState.get(key)
    if (!arr) {
      arr = []
      reportParamsByState.set(key, arr)
    }
    arr.push(r)
  }

  const advSearchByState = new Map()
  for (const r of advSearchRes.rows) {
    const key = String(r.stateid || '').trim()
    if (!key) continue
    let arr = advSearchByState.get(key)
    if (!arr) {
      arr = []
      advSearchByState.set(key, arr)
    }
    arr.push(r)
  }

  return {
    tableIndex,
    snapshotMeta,
    stats,
    langRows: langRes.rows,
    commands: cmdRes.rows,
    listInfo: listInfoRes.rows,
    dmct: dmctRes.rows,
    reports: reportsRes.rows,
    gridConfigByLowerId,
    reportParamsByState,
    advSearchByState,
    statuses: statusRes.rows,
    dmmagd: magdRes.rows,
    dmnt: dmntRes.rows,
    dmca: dmcaRes.rows,
    groupOptions: groupOptions.rows,
  }
}
