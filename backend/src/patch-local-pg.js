// Reproducible patches for strict GROUP BY differences in exported local PostgreSQL PL/pgSQL functions.
// Run: node backend/src/patch-local-pg.js
import { getLocalPgPool } from './pgLocal.js'

const pool = getLocalPgPool()

async function patchFn(name, replacer) {
  const { rows } = await pool.query(
    `SELECT pg_get_functiondef(p.oid) AS def
     FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND lower(p.proname) = $1 LIMIT 1`,
    [name]
  )
  if (!rows.length) {
    console.log(`[SKIP] ${name} not found`)
    return
  }
  const orig = rows[0].def
  const next = replacer(orig)
  if (next === orig) {
    console.log(`[OK] ${name} already patched`)
    return
  }
  await pool.query(next)
  console.log(`[PATCHED] ${name}`)
}

// 1. SOBCTienDoGH: so_po inside GROUP BY query -> max(so_po)
await patchFn('sobctiendogh', (def) =>
  def.replace(/so_po\s+as\s+so_po_gh/gi, 'max(so_po) as so_po_gh')
)

// 2. MESBCKQVHPLV: bare stt_rec_pnd inside GROUP BY union queries -> max(stt_rec_pnd)
await patchFn('mesbckqvhplv', (def) =>
  def.replace(
    /(max\(packing\)\s+as\s+sl_dong_goi,\s*)stt_rec_pnd(\s*,\s*max\(id_setup\))/gi,
    '$1max(stt_rec_pnd) as stt_rec_pnd$2'
  )
)

const { rows: gia } = await pool.query(
  `SELECT proname FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
   WHERE n.nspname = 'public' AND prosrc ILIKE '%gia_nt1%'`
)
console.log('Functions referencing gia_nt1:', gia.map((r) => r.proname))

process.exit(0)
