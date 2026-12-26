import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import { checkLocalPgHealth, listLocalPgFunctions, callLocalPgFunction, tryRunPgReport } from './pgLocal.js'
import { readProduction, readProductionHistory, writeProduction } from './production.js'
import { readInventory, readLotTrace, readMachineReport, readMaterialPlan, readSalesDemand, readStockReport, readTaskOperations, writeTaskOperations } from './productionOperations.js'
import {
  LOCAL_DB_PATH,
  hasLocalDb,
  getSyncMeta,
  getTableIndex,
  resolvePageMetadata,
  populateGridLabels,
  queryLocalTable,
  insertLocalRow, saveLocalBatch, itemBalances, warehouseBalances, priceImportHistory, importSellingPrices, readVoucher, saveVoucher, approveVouchers, readDashboardSummary, readAuditLog,
  generateLocalQrLabels, splitLocalCarton, mergeLocalCartons, packLocalPallet, evaluateLocalQc, explodeLocalBom,
  loginUser, meUser, logoutUser, changePassword, getUsers,
  updateLocalRow,
  applyQualityAction,
  queryQualityRows,
  queryBomComponents,
  runLocalDocumentReport,
  importLocalGrid,
  findLocalCarton,
  readQualityDecisions,
  deleteLocalRows,
} from './localDb.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '..', '.env') })

const app = express()
const snapshot = process.env.ITG_SNAPSHOT === '1'
const PORT = Number(process.env.PORT || 4000)
const HOST = process.env.HOST || '127.0.0.1'

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:5174,http://localhost:5174')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true)
      return cb(new Error('Not allowed by CORS'))
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  })
)
app.use('/api/documents', express.json({ limit: '7mb' }))
app.use(express.json({ limit: '2mb' }))

if (snapshot) {
  const { snapshotRouter } = await import('./snapshot.js')
  app.use('/api', await snapshotRouter())
  const {readFileSync} = await import('node:fs')
  app.get(['/', '/index.html'], (_req,res) => {
    const html = readFileSync(path.resolve(__dirname,'../../dist/index.html'),'utf8')
    res.set('Cache-Control','no-store').send(html.replace('<html ', '<html data-snapshot="true" '))
  })
}

app.get('/api/health', (_req, res) => {
  if (!hasLocalDb()) {
    return res.json({
      ok: true,
      dbReady: false,
      mode: 'local-sqlite',
      message: 'Chưa có local DB. Chạy: npm run sync --prefix backend',
    })
  }
  try {
    const meta = getSyncMeta()
    const idx = getTableIndex()
    res.json({
      ok: true,
      dbReady: true,
      mode: 'local-sqlite',
      dbPath: LOCAL_DB_PATH,
      syncedAt: meta.synced_at,
      sourceDb: meta.source_db,
      rowLimit: Number(meta.row_limit || 200),
      tableCount: idx.size,
    })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

app.get('/api/schema/tables', (_req, res, next) => {
  try {
    const idx = getTableIndex()
    const tables = [...idx.values()]
      .filter((t) => !t.name.startsWith('_'))
      .map((t) => ({ name: t.name, columnCount: t.columns.length }))
    res.json({ count: tables.length, tables })
  } catch (err) {
    next(err)
  }
})

app.get('/api/meta/page', (req, res, next) => {
  try {
    const meta = resolvePageMetadata({
      route: req.query.route,
      label: req.query.label,
      moduleCode: req.query.module,
      app: req.query.app || 'ERP',
    })
    res.json(meta)
  } catch (err) {
    next(err)
  }
})

app.get('/api/page', (req, res, next) => {
  try {
    if (!hasLocalDb()) {
      return res.json({ found: false, reason: 'no-local-db' })
    }
    const meta = resolvePageMetadata({
      route: req.query.route,
      label: req.query.label,
      moduleCode: req.query.module,
      app: req.query.app || 'ERP',
    })
    if (!meta.found) {
      return res.json({ found: false })
    }
    if (!meta.table) {
      return res.json({ ...meta, rows: [], localTotal: 0 })
    }
    const data = queryLocalTable(meta.table, req.query)
    populateGridLabels(meta, data.rows)
    res.json({ ...meta, ...data })
  } catch (err) {
    next(err)
  }
})

app.get('/api/data/:table', (req, res, next) => {
  try {
    res.json(queryLocalTable(req.params.table, req.query))
  } catch (err) {
    next(err)
  }
})

app.get('/api/quality/oqc', (_req, res, next) => {
  try { res.json(readQualityDecisions()) } catch (error) { next(error) }
})

app.get('/api/production', (_req, res, next) => {
  try { res.json(readProduction()) } catch (error) { next(error) }
})

app.get('/api/production/:id/history', (req, res, next) => {
  try { res.json(readProductionHistory(req.params.id)) } catch (error) { next(error) }
})

app.post('/api/production', (req, res, next) => {
  try { res.json(writeProduction(req.body)) } catch (error) { next(error) }
})

app.get('/api/production/inventory', (_req, res, next) => {
  try { res.json(readInventory()) } catch (error) { next(error) }
})

app.get('/api/production/stock-report', (req, res, next) => {
  try { res.json(readStockReport(req.query)) } catch (error) { next(error) }
})

app.get('/api/production/trace', (req, res, next) => {
  try { res.json(readLotTrace(req.query)) } catch (error) { next(error) }
})

app.get('/api/production/machine-report', (_req, res, next) => {
  try { res.json(readMachineReport()) } catch (error) { next(error) }
})

app.get('/api/production/demand', (_req, res, next) => {
  try { res.json(readSalesDemand()) } catch (error) { next(error) }
})

app.get('/api/production/material-plan', (req, res, next) => {
  try { res.json(readMaterialPlan(req.query)) } catch (error) { next(error) }
})

app.get('/api/production/:id/operations', (req, res, next) => {
  try { res.json(readTaskOperations(req.params.id)) } catch (error) { next(error) }
})

app.post('/api/production/operations', (req, res, next) => {
  try { res.json(writeTaskOperations(req.body)) } catch (error) { next(error) }
})

app.post('/api/production/:id/telemetry', (req, res, next) => {
  try {
    res.json(writeTaskOperations({ action: 'telemetry', taskId: Number(req.params.id), events: req.body?.events }))
  } catch (error) { next(error) }
})

app.post('/api/reports/documents', async (req, res, next) => {
  try {
    const route = String(req.body?.route || '')
    const repMeta = resolvePageMetadata({ route, app: route.startsWith('/MES') ? 'MES' : 'ERP' })
    const pgRes = await tryRunPgReport({ ...req.body, repMeta })
    if (pgRes && pgRes.rows.length > 0) {
      populateGridLabels({ displayColumns: pgRes.columns, state: repMeta.state || '' }, pgRes.rows)
      return res.json(pgRes)
    }
    try {
      const sqliteRes = runLocalDocumentReport(req.body)
      return res.json({
        ...sqliteRes,
        engine: 'sqlite',
        ...(pgRes?.pgFunction ? { pgFunction: pgRes.pgFunction } : {}),
      })
    } catch (sqliteErr) {
      if (pgRes && sqliteErr?.status === 404) {
        return res.json(pgRes)
      }
      throw sqliteErr
    }
  } catch (error) {
    next(error)
  }
})

app.get('/api/reports/bom-components', (req, res, next) => {
  try { res.json({ rows: queryBomComponents(req.query) }) } catch (error) { next(error) }
})

app.get('/api/quality', (req, res, next) => {
  try { res.json(queryQualityRows(req.query.kind, req.query)) } catch (error) { next(error) }
})

app.post('/api/quality', (req, res, next) => {
  try { res.json(applyQualityAction(req.body)) } catch (error) { next(error) }
})

app.get('/api/voucher', (req,res,next) => {
  try { res.json(readVoucher(req.query.route,req.query.id,req.query)) } catch(e) { next(e) }
})
app.post('/api/voucher', (req,res,next) => {
  try { res.json(saveVoucher(req.body)) } catch(e) { next(e) }
})
app.post('/api/voucher/approve', (req,res,next) => {
  try { res.json(approveVouchers(req.body)) } catch(e) { next(e) }
})
app.get('/api/dashboards/summary', (_req,res,next) => {
  try { res.json(readDashboardSummary()) } catch(e) { next(e) }
})
app.get('/api/audit-log', (req,res,next) => {
  try { res.json(readAuditLog(req.query.limit)) } catch(e) { next(e) }
})


app.post('/api/qr/generate', (req, res, next) => {
  try { res.status(201).json(generateLocalQrLabels(req.body)) } catch (e) { next(e) }
})
app.post('/api/carton/split', (req, res, next) => {
  try { res.status(201).json(splitLocalCarton(req.body)) } catch (e) { next(e) }
})
app.post('/api/carton/merge', (req, res, next) => {
  try { res.status(201).json(mergeLocalCartons(req.body)) } catch (e) { next(e) }
})
app.post('/api/pallet/pack', (req, res, next) => {
  try { res.status(201).json(packLocalPallet(req.body)) } catch (e) { next(e) }
})
app.post('/api/qc/evaluate', (req, res, next) => {
  try { res.json(evaluateLocalQc(req.body)) } catch (e) { next(e) }
})
app.get('/api/reports/bom-explosion', (req, res, next) => {
  try { res.json({ rows: explodeLocalBom(req.query) }) } catch (e) { next(e) }
})
const readBearer = (req) => String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim()
app.post('/api/auth/login', (req, res, next) => {
  try { res.json(loginUser(req.body)) } catch (e) { next(e) }
})
app.get('/api/auth/me', (req, res, next) => {
  try {
    const user = meUser(readBearer(req))
    if (!user) return res.status(401).json({ error: 'Chưa đăng nhập.' })
    res.json({ user })
  } catch (e) { next(e) }
})
app.post('/api/auth/logout', (req, res, next) => {
  try { res.json(logoutUser(readBearer(req))) } catch (e) { next(e) }
})
app.post('/api/auth/change-password', (req, res, next) => {
  try { res.json(changePassword(readBearer(req), req.body)) } catch (e) { next(e) }
})
app.get('/api/auth/users', (_req, res, next) => {
  try { res.json({ users: getUsers() }) } catch (e) { next(e) }
})


app.get('/api/pg/health', async (_req, res) => {
  res.json(await checkLocalPgHealth())
})
app.get('/api/pg/functions', async (req, res, next) => {
  try { res.json({ functions: await listLocalPgFunctions(req.query.search) }) } catch (e) { next(e) }
})
app.post('/api/pg/call/:name', async (req, res, next) => {
  try { res.json(await callLocalPgFunction(req.params.name, req.body?.args ?? [])) } catch (e) { next(e) }
})

app.get('/api/carton', (req, res, next) => {
  try { res.json(findLocalCarton(req.query.serial)) } catch (error) { next(error) }
})

app.post('/api/import/grid', (req, res, next) => {
  try { res.status(201).json(importLocalGrid(req.body)) } catch (error) { next(error) }
})

app.get('/api/warehouse/items', (_req,res,next)=>{
  try { res.json(itemBalances()) } catch(error) { next(error) }
})
app.get('/api/warehouse/balances', (_req,res,next)=>{
  try { res.json(warehouseBalances()) } catch(error) { next(error) }
})
app.get('/api/import/prices', (_req,res,next)=>{
  try { res.json(priceImportHistory()) } catch(error) { next(error) }
})
app.post('/api/import/prices', (req,res,next)=>{
  try { res.json(importSellingPrices(req.body)) } catch(error) { next(error) }
})
app.post('/api/local/batch', (req,res,next)=>{
  try { res.json(saveLocalBatch(req.body)) } catch(error) { next(error) }
})

app.post('/api/data/:table', (req, res, next) => {
  try {
    res.status(201).json(insertLocalRow(req.params.table, req.body))
  } catch (err) {
    next(err)
  }
})

app.put('/api/data/:table/:rowid', (req, res, next) => {
  try {
    res.json(updateLocalRow(req.params.table, req.params.rowid, req.body))
  } catch (err) {
    next(err)
  }
})

app.delete('/api/data/:table', (req, res, next) => {
  try {
    res.json(deleteLocalRows(req.params.table, req.body?.ids || []))
  } catch (err) {
    next(err)
  }
})

app.use((err, _req, res, _next) => {
  if (err.code === '23505') return res.status(409).json({ error: 'Khóa bản ghi đã tồn tại.' })
  if (err.code === '23503') return res.status(409).json({ error: 'Dữ liệu liên kết không tồn tại hoặc bản ghi đang được sử dụng.' })
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' })
})

if (process.env.ITG_SERVE_DIST === '1') {
  app.use(express.static(path.resolve(__dirname,'../../dist'),{index:'index.html',maxAge:0}))
}

app.listen(PORT, HOST, () => {
  console.log(`ITG2 ${snapshot ? 'erp_full (PostgreSQL native)' : 'SQLite'} at http://${HOST}:${PORT}`)
  console.log(snapshot ? 'PostgreSQL: erp_full (public read-only + schema itg2_app, zero SQLite)' : `Database file: ${LOCAL_DB_PATH}`)
})
