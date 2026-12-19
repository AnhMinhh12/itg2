import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { getPool, getDbConfig, testConnection } from './db.js'
import { loadSchema } from './schemaCache.js'
import { FULL_METADATA_TABLES, isDeniedTable } from './constants.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.resolve(__dirname, '..', 'data')
const dbPath = path.resolve(dataDir, '3serp_local.db')
const tmpPath = path.resolve(dataDir, '3serp_local.tmp.db')
const ROW_LIMIT = Math.min(2000, Math.max(20, Number(process.env.SYNC_ROW_LIMIT || 200)))

function qPg(ident) {
  return `"${String(ident).replace(/"/g, '""')}"`
}

function qSq(ident) {
  return `"${String(ident).replace(/"/g, '""')}"`
}

function pgTypeToSqlite(dataType = '') {
  const t = dataType.toLowerCase()
  if (t.includes('int') || t === 'boolean' || t === 'bool') return 'INTEGER'
  if (t.includes('numeric') || t.includes('decimal') || t.includes('real') || t.includes('double') || t.includes('float')) return 'REAL'
  return 'TEXT'
}

function toSqliteVal(val) {
  if (val === null || val === undefined) return null
  if (typeof val === 'boolean') return val ? 1 : 0
  if (typeof val === 'number') return Number.isFinite(val) ? val : null
  if (typeof val === 'bigint') return val.toString()
  if (val instanceof Date) {
    return Number.isNaN(val.getTime()) ? null : val.toISOString()
  }
  if (Buffer.isBuffer(val)) return null // skip binary blobs to keep local DB light
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val)
    } catch {
      return String(val)
    }
  }
  return String(val)
}

function createSqliteTable(sqlite, tableMeta, cols) {
  const colDefs = cols.map((c) => `${qSq(c.name)} ${pgTypeToSqlite(c.dataType)}`)
  sqlite.exec(`DROP TABLE IF EXISTS ${qSq(tableMeta.name)}`)
  sqlite.exec(`CREATE TABLE ${qSq(tableMeta.name)} (${colDefs.join(', ')})`)
}

function insertRowsBatch(sqlite, tableName, cols, rows) {
  if (!rows.length) return 0
  const colList = cols.map((c) => qSq(c.name)).join(', ')
  const placeholders = cols.map(() => '?').join(', ')
  const stmt = sqlite.prepare(`INSERT INTO ${qSq(tableName)} (${colList}) VALUES (${placeholders})`)

  sqlite.exec('BEGIN')
  try {
    for (const row of rows) {
      const vals = cols.map((c) => toSqliteVal(row[c.name]))
      stmt.run(...vals)
    }
    sqlite.exec('COMMIT')
    return rows.length
  } catch (err) {
    sqlite.exec('ROLLBACK')
    throw err
  }
}

async function main() {
  const started = Date.now()
  fs.mkdirSync(dataDir, { recursive: true })
  if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath)

  const info = await testConnection()
  const schemaName = getDbConfig().schema || 'public'
  console.log(`Source: PostgreSQL ${info.db} (schema: ${schemaName}) [READ-ONLY]`)
  console.log(`Target: ${dbPath} (row limit per data table: ${ROW_LIMIT})`)

  const schema = await loadSchema(true)
  const pool = getPool()
  const sqlite = new DatabaseSync(tmpPath)
  sqlite.exec('PRAGMA journal_mode = OFF; PRAGMA synchronous = OFF; PRAGMA temp_store = MEMORY;')

  sqlite.exec(`
    CREATE TABLE _sync_meta (
      key TEXT PRIMARY KEY,
      value TEXT
    );
    CREATE TABLE _table_stats (
      table_name TEXT PRIMARY KEY,
      table_type TEXT,
      remote_approx_rows INTEGER,
      synced_rows INTEGER,
      is_metadata INTEGER
    );
  `)
  const putStat = sqlite.prepare(
    `INSERT OR REPLACE INTO _table_stats (table_name, table_type, remote_approx_rows, synced_rows, is_metadata) VALUES (?, ?, ?, ?, ?)`
  )

  const syncedSet = new Set()

  // 1. Sync full core metadata tables
  console.log('\n[1/3] Syncing 3SERP metadata tables...')
  for (const name of FULL_METADATA_TABLES) {
    const meta = schema.tables.get(name)
    if (!meta || isDeniedTable(name)) continue
    const cols = meta.columns
    if (!cols.length) continue
    try {
      const { rows } = await pool.query(`SELECT * FROM ${qPg(schemaName)}.${qPg(name)}`)
      createSqliteTable(sqlite, meta, cols)
      const n = insertRowsBatch(sqlite, name, cols, rows)
      putStat.run(name, meta.type, meta.approxRows, n, 1)
      syncedSet.add(name)
      console.log(`  ✓ ${name}: ${n} rows`)
    } catch (err) {
      console.log(`  ✗ ${name}: ${err.message}`)
    }
  }

  // Sync sys_languages_data filtered to Vietnamese ('vi-VN' / 'vi')
  const langMeta = schema.tables.get('sys_languages_data')
  if (langMeta) {
    try {
      const { rows } = await pool.query(
        `SELECT * FROM ${qPg(schemaName)}."sys_languages_data" WHERE LOWER(COALESCE(culture::text, '')) IN ('vi-vn', 'vi', '')`
      )
      createSqliteTable(sqlite, langMeta, langMeta.columns)
      const n = insertRowsBatch(sqlite, 'sys_languages_data', langMeta.columns, rows)
      putStat.run('sys_languages_data', langMeta.type, langMeta.approxRows, n, 1)
      syncedSet.add('sys_languages_data')
      console.log(`  ✓ sys_languages_data (vi): ${n} rows`)
    } catch (err) {
      console.log(`  ✗ sys_languages_data: ${err.message}`)
    }
  }

  // 2. Collect business tables referenced by sys_listinfo & sys_dmct, plus key dm*/ph*/mes*/mfdm*/qcdm*/ct*
  const wantedTables = new Set()
  const allLower = new Map()
  for (const t of schema.tables.values()) {
    allLower.set(t.name.toLowerCase(), t.name)
  }

  const addIfExists = (raw) => {
    if (!raw) return
    const key = String(raw).trim().toLowerCase()
    const actual = allLower.get(key)
    if (actual && !isDeniedTable(actual) && !syncedSet.has(actual)) {
      wantedTables.add(actual)
    }
  }

  if (syncedSet.has('sys_listinfo')) {
    const rows = sqlite.prepare(`SELECT DISTINCT table_name, table_detail FROM sys_listinfo`).all()
    for (const r of rows) {
      addIfExists(r.table_name)
      addIfExists(r.table_detail)
    }
  }
  if (syncedSet.has('sys_dmct')) {
    const rows = sqlite.prepare(`SELECT DISTINCT m_ph, m_ct FROM sys_dmct`).all()
    for (const r of rows) {
      addIfExists(r.m_ph)
      addIfExists(r.m_ct)
    }
  }
  for (const t of schema.tables.values()) {
    const n = t.name.toLowerCase()
    if (t.type !== 'BASE TABLE') continue
    if (n.startsWith('temp') || n.startsWith('tmp') || n.startsWith('sys_') || n.startsWith('check_')) continue
    if (/^(dm|ph|mes|mfdm|qcdm|iot)/.test(n)) {
      addIfExists(t.name)
    }
  }

  console.log(`\n[2/3] Syncing ${wantedTables.size} business data tables (up to ${ROW_LIMIT} rows each)...`)
  let okCount = 0
  let failCount = 0
  let totalDataRows = 0
  const sortedWanted = [...wantedTables].sort()

  for (const name of sortedWanted) {
    const meta = schema.tables.get(name)
    if (!meta || !meta.columns.length) continue
    // Skip bytea columns so we don't pull huge files
    const cols = meta.columns.filter((c) => c.dataType.toLowerCase() !== 'bytea')
    if (!cols.length) continue
    const selectList = cols.map((c) => qPg(c.name)).join(', ')
    try {
      const { rows } = await pool.query(
        `SELECT ${selectList} FROM ${qPg(schemaName)}.${qPg(name)} LIMIT $1`,
        [ROW_LIMIT]
      )
      createSqliteTable(sqlite, meta, cols)
      const n = insertRowsBatch(sqlite, name, cols, rows)
      putStat.run(name, meta.type, meta.approxRows, n, 0)
      syncedSet.add(name)
      okCount++
      totalDataRows += n
    } catch (err) {
      failCount++
      if (failCount <= 10) console.log(`  ✗ ${name}: ${err.message}`)
    }
  }
  console.log(`  Done: ${okCount} tables synced (${totalDataRows} rows total), ${failCount} skipped/failed.`)

  // 3. Create helpful indexes on metadata tables for instant API lookups
  console.log('\n[3/3] Indexing metadata tables...')
  const safeIndex = (sql) => {
    try { sqlite.exec(sql) } catch { /* ignore if col missing */ }
  }
  safeIndex(`CREATE INDEX idx_grid_gridid ON sys_gridconfig (gridid)`)
  safeIndex(`CREATE INDEX idx_cmd_state ON sys_command (state)`)
  safeIndex(`CREATE INDEX idx_cmd_url ON sys_command (url)`)
  safeIndex(`CREATE INDEX idx_li_state ON sys_listinfo (state)`)
  safeIndex(`CREATE INDEX idx_dmct_mact ON sys_dmct (ma_ct)`)
  safeIndex(`CREATE INDEX idx_rep_state ON sys_reports (state)`)
  safeIndex(`CREATE INDEX idx_repp_state ON sys_reportparams (stateid)`)
  safeIndex(`CREATE INDEX idx_lang_form ON sys_languages_data (form, name)`)

  const putMeta = sqlite.prepare(`INSERT OR REPLACE INTO _sync_meta (key, value) VALUES (?, ?)`)
  putMeta.run('synced_at', new Date().toISOString())
  putMeta.run('source_db', info.db)
  putMeta.run('source_schema', schemaName)
  putMeta.run('row_limit', String(ROW_LIMIT))
  putMeta.run('table_count', String(syncedSet.size))

  sqlite.exec('PRAGMA journal_mode = WAL;')
  sqlite.close()

  // Atomically replace old DB file
  for (const ext of ['', '-wal', '-shm']) {
    if (fs.existsSync(dbPath + ext)) fs.unlinkSync(dbPath + ext)
  }
  fs.renameSync(tmpPath, dbPath)

  const sizeMb = (fs.statSync(dbPath).size / (1024 * 1024)).toFixed(2)
  const elapsed = ((Date.now() - started) / 1000).toFixed(1)
  console.log(`\n✅ Sync complete in ${elapsed}s!`)
  console.log(`   Local DB: ${dbPath} (${sizeMb} MB)`)
  console.log(`   Total tables: ${syncedSet.size}`)
}

main()
  .catch((err) => {
    console.error('Sync failed:', err)
    process.exitCode = 1
  })
  .finally(async () => {
    try { await getPool().end() } catch { /* ignore */ }
  })
