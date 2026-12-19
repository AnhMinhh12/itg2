import { getDbConfig, getPool } from './db.js'

let cache = {
  loadedAt: null,
  schemaName: 'public',
  tables: new Map(), // tableName -> { name, type, approxRows, comment, columns: [...], columnSet }
}

export function escapeId(ident) {
  return `"${String(ident).replace(/"/g, '""')}"`
}

export async function loadSchema(force = false) {
  if (!force && cache.loadedAt && cache.tables.size > 0) {
    return cache
  }

  const schemaName = getDbConfig().schema || 'public'
  const pool = getPool()

  const { rows: tableRows } = await pool.query(
    `SELECT
       t.table_name AS name,
       t.table_type AS type,
       COALESCE(c.reltuples::bigint, 0) AS "approxRows",
       COALESCE(obj_description(c.oid, 'pg_class'), '') AS comment
     FROM information_schema.tables t
     LEFT JOIN pg_catalog.pg_namespace n ON n.nspname = t.table_schema
     LEFT JOIN pg_catalog.pg_class c ON c.relname = t.table_name AND c.relnamespace = n.oid
     WHERE t.table_schema = $1
     ORDER BY t.table_name ASC`,
    [schemaName]
  )

  const { rows: colRows } = await pool.query(
    `SELECT
       col.table_name AS "tableName",
       col.column_name AS name,
       col.data_type AS "dataType",
       col.udt_name AS "udtName",
       col.is_nullable AS nullable,
       col.ordinal_position AS position,
       COALESCE(col_description(c.oid, col.ordinal_position), '') AS comment
     FROM information_schema.columns col
     LEFT JOIN pg_catalog.pg_namespace n ON n.nspname = col.table_schema
     LEFT JOIN pg_catalog.pg_class c ON c.relname = col.table_name AND c.relnamespace = n.oid
     WHERE col.table_schema = $1
     ORDER BY col.table_name ASC, col.ordinal_position ASC`,
    [schemaName]
  )

  const next = new Map()
  for (const t of tableRows) {
    next.set(t.name, {
      name: t.name,
      type: t.type, // 'BASE TABLE' | 'VIEW'
      approxRows: Math.max(0, Number(t.approxRows || 0)),
      comment: t.comment || '',
      columns: [],
      columnSet: new Set(),
    })
  }

  for (const c of colRows) {
    const entry = next.get(c.tableName)
    if (!entry) continue
    entry.columns.push({
      name: c.name,
      dataType: c.dataType,
      udtName: c.udtName,
      nullable: c.nullable === 'YES',
      comment: c.comment || '',
      position: c.position,
    })
    entry.columnSet.add(c.name)
  }

  cache = { loadedAt: new Date().toISOString(), schemaName, tables: next }
  return cache
}

export async function getTableMeta(tableName) {
  const s = await loadSchema(false)
  return s.tables.get(tableName) || null
}

export function getSchemaName() {
  return cache.schemaName || getDbConfig().schema || 'public'
}

export function getCachedTableCount() {
  return cache.tables.size
}
