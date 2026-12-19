import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPool, testConnection } from './db.js'
import { loadSchema } from './schemaCache.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outPath = path.resolve(__dirname, '..', 'schema-dump.json')

try {
  const info = await testConnection()
  console.log(`Connected to PostgreSQL — database: ${info.db} (schema: ${info.schema})`)
  console.log(`Version: ${String(info.version).split(',')[0]}`)

  const schema = await loadSchema(true)
  const dump = {
    engine: 'postgresql',
    database: info.db,
    schema: schema.schemaName,
    loadedAt: schema.loadedAt,
    tableCount: schema.tables.size,
    tables: [...schema.tables.values()].map((t) => ({
      name: t.name,
      type: t.type,
      approxRows: t.approxRows,
      comment: t.comment,
      columns: t.columns,
    })),
  }

  fs.writeFileSync(outPath, JSON.stringify(dump, null, 2), 'utf8')
  const baseCount = dump.tables.filter((t) => t.type === 'BASE TABLE').length
  const viewCount = dump.tables.filter((t) => t.type === 'VIEW').length
  console.log(`Found ${dump.tableCount} objects (${baseCount} tables, ${viewCount} views).`)
  console.log(`Schema saved to backend/schema-dump.json (schema-only, no row data).`)
} catch (err) {
  console.error('Failed to inspect PostgreSQL:', err.message)
  process.exitCode = 1
} finally {
  try {
    await getPool().end()
  } catch {
    // ignore
  }
}
