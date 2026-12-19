// Non-destructive incremental sync for ledger tables (cdvt13, ct70, ct70bsp, ct00)
// and voucher detail lines (ct*) matched by stt_rec to local header rows (ph*).
// Preserves all _local_* tables and existing rows in both SQLite and local PostgreSQL.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { getPool, getDbConfig } from './db.js'
import { getLocalPgPool } from './pgLocal.js'
import { isDeniedTable } from './constants.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const sqlitePath = path.resolve(__dirname, '..', 'data', '3serp_local.db')
const dumpPath = path.resolve(__dirname, '..', 'schema-dump.json')

const q = (id) => `"${String(id).replace(/"/g, '""')}"`

function pgTypeToSqlite(dt = '') {
  const t = dt.toLowerCase()
  if (t.includes('int') || t === 'boolean' || t === 'bool') return 'INTEGER'
  if (t.includes('numeric') || t.includes('decimal') || t.includes('real') || t.includes('double') || t.includes('float')) return 'REAL'
  return 'TEXT'
}

function toSqliteVal(val) {
  if (val === null || val === undefined) return null
  if (typeof val === 'boolean') return val ? 1 : 0
  if (typeof val === 'number') return Number.isFinite(val) ? val : null
  if (typeof val === 'bigint') return val.toString()
  if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val.toISOString()
  if (Buffer.isBuffer(val)) return null
  if (typeof val === 'object') {
    try { return JSON.stringify(val) } catch { return String(val) }
  }
  return String(val)
}

function coerceForPg(val, colMeta) {
  if (val === null || val === undefined) return null
  const dt = (colMeta?.dataType || '').toLowerCase()
  const udt = (colMeta?.udtName || '').toLowerCase()
  const isText = dt === 'character varying' || dt === 'character' || dt === 'text' || udt === 'varchar' || udt === 'bpchar' || udt === 'text'
  if (!isText && val === '') return null
  if (dt === 'boolean' || udt === 'bool') {
    if (typeof val === 'boolean') return val
    if (typeof val === 'number') return val !== 0
    const s = String(val).trim().toLowerCase()
    return s === '1' || s === 'true' || s === 't'
  }
  return val
}

const dump = JSON.parse(fs.readFileSync(dumpPath, 'utf8'))
const schemaMap = new Map(dump.tables.map((t) => [t.name.toLowerCase(), t]))

const remotePool = getPool()
const localPgPool = getLocalPgPool()
const sqlite = new DatabaseSync(sqlitePath)
sqlite.exec('PRAGMA busy_timeout = 5000;')

const schemaName = getDbConfig().schema || 'public'

async function insertIntoLocalPg(pgClient, tableName, cols, rows) {
  if (!rows.length || !pgClient) return 0
  const pgTbl = tableName.toLowerCase()
  const colList = cols.map((c) => q(c.name.toLowerCase())).join(', ')
  const singlePh = cols.map((_, idx) => `$${idx + 1}`).join(', ')
  const sql = `INSERT INTO public.${q(pgTbl)} (${colList}) VALUES (${singlePh})`
  let ok = 0
  await pgClient.query('BEGIN')
  for (const r of rows) {
    await pgClient.query('SAVEPOINT sp_led')
    try {
      await pgClient.query(sql, cols.map((c) => coerceForPg(r[c.name], c)))
      ok++
      await pgClient.query('RELEASE SAVEPOINT sp_led')
    } catch {
      await pgClient.query('ROLLBACK TO SAVEPOINT sp_led')
    }
  }
  await pgClient.query('COMMIT')
  return ok
}

function ensureSqliteTable(tableMeta) {
  const cols = tableMeta.columns.filter((c) => c.dataType.toLowerCase() !== 'bytea')
  const exists = sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND lower(name)=lower(?)").get(tableMeta.name)
  if (!exists) {
    const defs = cols.map((c) => `${q(c.name)} ${pgTypeToSqlite(c.dataType)}`).join(', ')
    sqlite.exec(`CREATE TABLE ${q(tableMeta.name)} (${defs})`)
  }
  const actualCols = new Set(sqlite.prepare(`PRAGMA table_info(${q(tableMeta.name)})`).all().map((c) => c.name.toLowerCase()))
  return cols.filter((c) => actualCols.has(c.name.toLowerCase()))
}

function appendSqliteRows(tableName, cols, rows) {
  if (!rows.length) return 0
  const colList = cols.map((c) => q(c.name)).join(', ')
  const ph = cols.map(() => '?').join(', ')
  const stmt = sqlite.prepare(`INSERT INTO ${q(tableName)} (${colList}) VALUES (${ph})`)
  sqlite.exec('BEGIN')
  try {
    for (const r of rows) {
      stmt.run(...cols.map((c) => toSqliteVal(r[c.name])))
    }
    sqlite.exec('COMMIT')
    return rows.length
  } catch (e) {
    sqlite.exec('ROLLBACK')
    throw e
  }
}

let pgClient = null
try {
  try {
    pgClient = await localPgPool.connect()
    await pgClient.query('SET statement_timeout = 0')
  } catch {
    console.log('  (PostgreSQL local không bật — chỉ cập nhật SQLite)')
  }

  // 1. Sync ledger tables: cdvt13, ct70, ct70bsp, ct00, mfbom_material
  const ledgerSpecs = [
    ['cdvt13', 'WHERE ton13 > 0 LIMIT 400'],
    ['ct70', 'LIMIT 400'],
    ['ct70bsp', 'LIMIT 400'],
    ['ct00', 'LIMIT 400'],
  ]
  console.log('[1/2] Đồng bộ bảng sổ cái kho & kế toán (cdvt13, ct70, ct70bsp, ct00)...')
  for (const [tblName, clause] of ledgerSpecs) {
    const meta = schemaMap.get(tblName)
    if (!meta || isDeniedTable(meta.name)) continue
    const cols = ensureSqliteTable(meta)
    const curSq = sqlite.prepare(`SELECT count(*) AS n FROM ${q(meta.name)}`).get().n
    let rows = []
    if (curSq === 0) {
      const sel = cols.map((c) => q(c.name)).join(', ')
      const res = await remotePool.query(`SELECT ${sel} FROM ${q(schemaName)}.${q(meta.name)} ${clause}`)
      rows = res.rows
      appendSqliteRows(meta.name, cols, rows)
      sqlite.prepare(`INSERT OR REPLACE INTO _table_stats (table_name, table_type, remote_approx_rows, synced_rows, is_metadata) VALUES (?, ?, ?, ?, 0)`)
        .run(meta.name, meta.type, meta.approxRows, rows.length)
    } else {
      rows = sqlite.prepare(`SELECT * FROM ${q(meta.name)}`).all()
    }
    let pgInserted = 0
    if (pgClient) {
      const { rows: pCnt } = await pgClient.query(`SELECT count(*) AS n FROM public.${q(tblName)}`)
      if (Number(pCnt[0].n) === 0 && rows.length) {
        pgInserted = await insertIntoLocalPg(pgClient, meta.name, cols, rows)
      }
    }
    console.log(`  ✓ ${meta.name}: SQLite=${curSq || rows.length} dòng, PG+${pgInserted} dòng`)
  }

  // 2. Match ct* detail lines by stt_rec from local ph* headers!
  console.log('[2/2] Ghép dòng chi tiết chứng từ (ct*) khớp theo stt_rec của đầu phiếu (ph*)...')
  const pairs = sqlite.prepare(`SELECT DISTINCT lower(trim(m_ph)) AS ph, lower(trim(m_ct)) AS ct FROM sys_dmct WHERE m_ph IS NOT NULL AND m_ct IS NOT NULL`).all()
  const seenPairs = new Set()
  let matchedTables = 0
  let matchedSqRows = 0
  let matchedPgRows = 0

  for (const { ph, ct } of pairs) {
    if (!ph || !ct || ph === ct) continue
    const pairKey = `${ph}->${ct}`
    if (seenPairs.has(pairKey)) continue
    seenPairs.add(pairKey)

    const phMeta = schemaMap.get(ph)
    const ctMeta = schemaMap.get(ct)
    if (!phMeta || !ctMeta || isDeniedTable(ctMeta.name)) continue

    const phExists = sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND lower(name)=?").get(ph)
    if (!phExists) continue
    const ctCols = ensureSqliteTable(ctMeta)
    if (!ctCols.some((c) => c.name.toLowerCase() === 'stt_rec')) continue

    let phRecs = []
    try {
      phRecs = sqlite.prepare(`SELECT DISTINCT trim(stt_rec) AS s FROM ${q(phMeta.name)} WHERE stt_rec IS NOT NULL AND trim(stt_rec) <> '' ORDER BY rowid DESC LIMIT 200`).all().map((r) => r.s)
    } catch {
      continue
    }
    if (!phRecs.length) continue

    const existingCtRecs = new Set(
      sqlite.prepare(`SELECT DISTINCT trim(stt_rec) AS s FROM ${q(ctMeta.name)} WHERE stt_rec IS NOT NULL`).all().map((r) => r.s)
    )
    const missingRecs = phRecs.filter((s) => !existingCtRecs.has(s))
    if (!missingRecs.length) continue

    try {
      const sel = ctCols.map((c) => q(c.name)).join(', ')
      const paddedKeys = [...new Set(missingRecs.flatMap((s) => [s, s.padEnd(20, ' ')]))]
      const { rows } = await remotePool.query(
        `SELECT ${sel} FROM ${q(schemaName)}.${q(ctMeta.name)} WHERE stt_rec = ANY($1) LIMIT 400`,
        [paddedKeys]
      )
      if (rows.length > 0) {
        const nSq = appendSqliteRows(ctMeta.name, ctCols, rows)
        const nPg = pgClient ? await insertIntoLocalPg(pgClient, ctMeta.name, ctCols, rows) : 0
        matchedTables++
        matchedSqRows += nSq
        matchedPgRows += nPg
        console.log(`  ✓ ${ph} -> ${ct}: +${nSq} dòng khớp stt_rec (PG +${nPg})`)
      }
    } catch (err) {
      console.log(`  (bỏ qua ${ph}->${ct}: ${err.message})`)
    }
  }
  console.log(`Hoàn tất đồng bộ sổ cái & chi tiết: ${matchedTables} bảng ct* được bổ sung (+${matchedSqRows} dòng SQLite, +${matchedPgRows} dòng PostgreSQL).`)
} finally {
  sqlite.close()
  if (pgClient) pgClient.release()
  await localPgPool.end().catch(() => {})
  await remotePool.end().catch(() => {})
}
