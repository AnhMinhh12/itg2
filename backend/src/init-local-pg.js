// Loads backend/data/schema_1002.sql (31 sequences, 28 domains, 231 types, 600 tables, 2 views, 1,197 functions)
// into local PostgreSQL (127.0.0.1:5439/3serp_local) and seeds data from backend/data/3serp_local.db.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { getLocalPgPool } from './pgLocal.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const schemaPath = path.resolve(__dirname, '..', 'data', 'schema_1002.sql')
const sqlitePath = path.resolve(__dirname, '..', 'data', '3serp_local.db')

if (!fs.existsSync(schemaPath)) {
  console.error('Chưa có backend/data/schema_1002.sql. Chạy: npm run pg:export --prefix backend')
  process.exit(1)
}

// Windows SE Asia Standard Time. Reverse sync-to-local's toISOString()
// for wall-clock fields, including 0001-01-01 serialized in UTC year 0000.
const sourceClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: process.env.ITG_SOURCE_TZ || 'Asia/Bangkok',
  dateStyle: 'short', timeStyle: 'medium',
})

function coerceForPg(val, colMeta) {
  if (val === null || val === undefined) return null
  const dt = colMeta.dataType
  const udt = colMeta.udtName

  if ((dt === 'date' || dt === 'timestamp without time zone') &&
      typeof val === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(val)) {
    const local = sourceClock.format(new Date(val)).padStart(19, '0')
    return dt === 'date' ? local.slice(0, 10) : local + val.slice(-5, -1)
  }

  const isText =
    dt === 'character varying' ||
    dt === 'character' ||
    dt === 'text' ||
    udt === 'varchar' ||
    udt === 'bpchar' ||
    udt === 'text'

  if (!isText && val === '') return null

  if (dt === 'boolean' || udt === 'bool') {
    if (typeof val === 'boolean') return val
    if (typeof val === 'number') return val !== 0
    const s = String(val).trim().toLowerCase()
    if (s === '1' || s === 'true' || s === 't' || s === 'yes') return true
    if (s === '0' || s === 'false' || s === 'f' || s === 'no') return false
    return null
  }

  if (dt === 'array' && typeof val === 'string') {
    const trimmed = val.trim()
    if (trimmed.startsWith('[')) {
      try {
        return JSON.parse(trimmed)
      } catch {
        return null
      }
    }
  }

  return val
}

const pool = getLocalPgPool()
const client = await pool.connect()
try {
  await client.query('SET statement_timeout = 0')
  await client.query('SET check_function_bodies = false')
  await client.query('SET client_min_messages = warning')

  console.log('1/2 Đang nạp schema_1002.sql (31 sequences, 28 domains, 231 types, 600 tables, 2 views, 1,197 functions)...')
  const sql = fs.readFileSync(schemaPath, 'utf8')

  const fnMarker = '\n-- Functions:'
  const fnSplitIdx = sql.indexOf(fnMarker)
  const preFnSql = fnSplitIdx >= 0 ? sql.slice(0, fnSplitIdx) : sql
  const fnSection = fnSplitIdx >= 0 ? sql.slice(fnSplitIdx) : ''

  const preLines = preFnSql.split('\n')
  const extLines = preLines.filter((l) => /^CREATE (EXTENSION|SCHEMA)/i.test(l.trim()))
  const coreDdl = preLines.filter((l) => !/^CREATE (EXTENSION|SCHEMA)/i.test(l.trim())).join('\n')

  for (const ext of extLines) {
    try {
      await client.query(ext)
    } catch (e) {
      console.log('  (bỏ qua extension tùy chọn):', ext.trim(), '-', e.message)
    }
  }

  await client.query(coreDdl)

  // Load functions in chunks with individual fallback if any single function fails
  if (fnSection) {
    const rawFns = fnSection
      .split(/\n(?=CREATE OR REPLACE FUNCTION )/i)
      .map((s) => s.trim())
      .filter((s) => /^CREATE OR REPLACE FUNCTION /i.test(s))

    let fnOk = 0
    let fnSkip = 0
    const CHUNK = 100
    for (let i = 0; i < rawFns.length; i += CHUNK) {
      const slice = rawFns.slice(i, i + CHUNK)
      const batchSql = 'SET check_function_bodies = false;\n' + slice.join('\n\n')
      try {
        await client.query(batchSql)
        fnOk += slice.length
      } catch {
        for (const singleFn of slice) {
          try {
            await client.query('SET check_function_bodies = false;\n' + singleFn)
            fnOk++
          } catch (err) {
            fnSkip++
            const firstLine = singleFn.split('\n')[0].slice(0, 90)
            if (fnSkip <= 10) console.log(`  (bỏ qua hàm): ${firstLine} -> ${err.message}`)
          }
        }
      }
    }
    if (fnSkip > 0) console.log(`  Hàm PL/pgSQL: nạp ${fnOk}/${rawFns.length} (bỏ qua ${fnSkip}).`)
  }

  const { rows: summary } = await client.query(`
    SELECT (SELECT count(*) FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace WHERE n.nspname = 'public' AND t.typtype = 'd') AS domains,
           (SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE') AS tables,
           (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public') AS funcs
  `)
  console.log(
    `  ✓ Đã nạp schema: ${summary[0].domains} domains, ${summary[0].tables} bảng, ${summary[0].funcs} hàm PL/pgSQL!`
  )

  if (!fs.existsSync(sqlitePath)) {
    console.log('Không tìm thấy 3serp_local.db để đổ dữ liệu mẫu.')
    process.exit(0)
  }

  console.log('2/2 Đang đổ dữ liệu từ 3serp_local.db sang PostgreSQL local...')
  const startedSeed = Date.now()
  const sqlite = new DatabaseSync(sqlitePath, { readOnly: true })
  const { rows: pgColRows } = await client.query(`
    SELECT c.table_name,
           c.column_name,
           LOWER(CASE WHEN c.data_type = 'USER-DEFINED' AND d.data_type IS NOT NULL THEN d.data_type ELSE c.data_type END) AS base_data_type,
           LOWER(COALESCE(d.udt_name, c.udt_name)) AS base_udt_name
    FROM information_schema.columns c
    LEFT JOIN information_schema.domains d
      ON c.domain_schema = d.domain_schema AND c.domain_name = d.domain_name
    WHERE c.table_schema = 'public'
  `)

  const pgCols = new Map()
  for (const r of pgColRows) {
    if (!pgCols.has(r.table_name)) pgCols.set(r.table_name, new Map())
    pgCols.get(r.table_name).set(r.column_name, {
      dataType: r.base_data_type,
      udtName: r.base_udt_name,
    })
  }

  const sqliteTables = sqlite
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND SUBSTR(name, 1, 1) <> '_' ORDER BY name")
    .all()
    .map((r) => r.name)

  let seededTables = 0
  let seededRows = 0
  let skippedRows = 0

  for (const tbl of sqliteTables) {
    const pgTbl = tbl.toLowerCase()
    const colMap = pgCols.get(pgTbl)
    if (!colMap) continue
    const rows = sqlite.prepare(`SELECT * FROM "${tbl}"`).all()
    if (!rows.length) continue

    const existing = await client.query(`SELECT count(*) AS n FROM public."${pgTbl}"`)
    if (Number(existing.rows[0].n) > 0) continue

    const keys = Object.keys(rows[0]).filter((k) => colMap.has(k.toLowerCase()))
    if (!keys.length) continue
    const colMetas = keys.map((k) => colMap.get(k.toLowerCase()))
    const colList = keys.map((k) => `"${k.toLowerCase()}"`).join(', ')

    // Multi-row batch insert wrapped in transaction per table
    const maxBatch = Math.max(1, Math.min(250, Math.floor(30000 / keys.length)))
    let okRows = 0

    for (let i = 0; i < rows.length; i += maxBatch) {
      const slice = rows.slice(i, i + maxBatch)
      const params = []
      const valueGroups = []
      let pIdx = 1
      for (const r of slice) {
        const ph = []
        for (let c = 0; c < keys.length; c++) {
          params.push(coerceForPg(r[keys[c]], colMetas[c]))
          ph.push(`$${pIdx++}`)
        }
        valueGroups.push(`(${ph.join(',')})`)
      }
      const batchInsertSql = `INSERT INTO public."${pgTbl}" (${colList}) VALUES ${valueGroups.join(',')}`
      try {
        await client.query(batchInsertSql, params)
        okRows += slice.length
      } catch {
        // Fallback row-by-row for this slice if one row had unexpected data
        const singlePh = keys.map((_, idx) => `$${idx + 1}`).join(', ')
        const singleSql = `INSERT INTO public."${pgTbl}" (${colList}) VALUES (${singlePh})`
        await client.query('BEGIN')
        for (const r of slice) {
          await client.query('SAVEPOINT sp_row')
          try {
            await client.query(
              singleSql,
              keys.map((k, idx) => coerceForPg(r[k], colMetas[idx]))
            )
            okRows++
            await client.query('RELEASE SAVEPOINT sp_row')
          } catch {
            skippedRows++
            await client.query('ROLLBACK TO SAVEPOINT sp_row')
          }
        }
        await client.query('COMMIT')
      }
    }

    if (okRows > 0) {
      seededTables++
      seededRows += okRows
    }
  }
  sqlite.close()

  // Seed synthetic local-only admin userinfo rows (user_id 1 & 78) so 3SERP PL/pgSQL functions
  // checking is_admin / is_super / ds_branchs / ds_stocks work out of the box without real user data.
  try {
    const { rows: uCnt } = await client.query(`SELECT count(*) AS n FROM public."userinfo"`)
    if (Number(uCnt[0].n) === 0) {
      await client.query(`
        INSERT INTO public."userinfo" ("user_id", "user_name", "ten", "is_super", "is_admin", "status", "languages", "last_unit", "ds_branchs")
        VALUES
          (1, 'ADMIN', 'Local Admin', 1, 1, '1', 'vi-VN', '001', '001'),
          (78, 'IT.ERP', 'IT ERP Local', 1, 1, '1', 'vi-VN', '001', '001')
      `)
    }
  } catch {}

  const sec = ((Date.now() - startedSeed) / 1000).toFixed(1)
  console.log(
    `  ✓ Hoàn tất trong ${sec}s! Đã đổ ${seededRows} dòng vào ${seededTables} bảng trong PostgreSQL local (127.0.0.1:5439/3serp_local)${skippedRows ? ` (bỏ qua ${skippedRows} dòng lỗi kiểu)` : ''}.`
  )
} finally {
  client.release()
  await pool.end()
}
