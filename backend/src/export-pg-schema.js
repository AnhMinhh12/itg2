// Exports READ-ONLY schema (custom types, tables, views, and all 1,273 public PL/pgSQL functions)
// from the source PostgreSQL database into backend/data/schema_1002.sql (no business data, no credentials).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPool } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outPath = path.resolve(__dirname, '..', 'data', 'schema_1002.sql')

const pool = getPool()
try {
  const chunks = []
  chunks.push('-- 3SERP / 3SMES Local Schema & Functions Export (Read-Only from 3SERP_HTMP_DATA)\n')
  chunks.push('SET check_function_bodies = false;\n')
  chunks.push('SET client_min_messages = warning;\n\n')

  // 1. Extensions (safe if available)
  const { rows: exts } = await pool.query(`
    SELECT extname FROM pg_extension WHERE extname NOT IN ('plpgsql') ORDER BY extname
  `)
  chunks.push('CREATE SCHEMA IF NOT EXISTS lib;\n')
  for (const e of exts) {
    chunks.push(`CREATE EXTENSION IF NOT EXISTS "${e.extname}";\n`)
  }
  chunks.push('\n')

  // 1b. Sequences (query pg_class directly so read-only user sees all sequences, before domains/tables use nextval)
  const { rows: seqs } = await pool.query(`
    SELECT c.relname AS sequence_name
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'S'
    ORDER BY c.relname
  `)
  chunks.push(`-- Sequences: ${seqs.length}\n`)
  for (const s of seqs) {
    chunks.push(`CREATE SEQUENCE IF NOT EXISTS public."${s.sequence_name}";\n`)
  }
  chunks.push('\n')

  // 1c. Enum types
  const { rows: enums } = await pool.query(`
    SELECT t.typname AS name,
           string_agg(quote_literal(e.enumlabel), ', ' ORDER BY e.enumsortorder) AS labels
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    JOIN pg_enum e ON e.enumtypid = t.oid
    WHERE n.nspname = 'public' AND t.typtype = 'e'
    GROUP BY t.typname
    ORDER BY t.typname
  `)
  if (enums.length > 0) {
    chunks.push(`-- Enum types: ${enums.length}\n`)
    for (const en of enums) {
      chunks.push(`DO $$ BEGIN CREATE TYPE public."${en.name}" AS ENUM (${en.labels}); EXCEPTION WHEN duplicate_object THEN NULL; END $$;\n`)
    }
    chunks.push('\n')
  }

  // 1d. Custom Domains (ud_ma, ud_ten, ud_float, ud_ngay, ud_rowid, etc.)
  const { rows: domains } = await pool.query(`
    SELECT t.typname AS name,
           format_type(t.typbasetype, t.typtypmod) AS base_type,
           pg_get_expr(t.typdefaultbin, 0) AS def_expr
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typtype = 'd'
    ORDER BY t.typname
  `)
  chunks.push(`-- Domains: ${domains.length}\n`)
  for (const d of domains) {
    const def = d.def_expr ? ` DEFAULT ${d.def_expr}` : ''
    chunks.push(`DO $$ BEGIN CREATE DOMAIN public."${d.name}" AS ${d.base_type}${def}; EXCEPTION WHEN duplicate_object THEN NULL; END $$;\n`)
  }
  chunks.push('\n')

  // 2. Composite return types (excluding table row types)
  const { rows: types } = await pool.query(`
    SELECT t.typname AS name,
           string_agg(quote_ident(a.attname) || ' ' || format_type(a.atttypid, a.atttypmod), ', ' ORDER BY a.attnum) AS cols
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    JOIN pg_class c ON c.oid = t.typrelid
    JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
    WHERE n.nspname = 'public' AND c.relkind = 'c'
    GROUP BY t.typname
    ORDER BY t.typname
  `)
  chunks.push(`-- Composite types: ${types.length}\n`)
  for (const t of types) {
    chunks.push(`DO $$ BEGIN CREATE TYPE public.${t.name} AS (${t.cols}); EXCEPTION WHEN duplicate_object THEN NULL; END $$;\n`)
  }
  chunks.push('\n')

  // 4. Tables
  const { rows: cols } = await pool.query(`
    SELECT c.relname AS tbl,
           a.attname AS col,
           format_type(a.atttypid, a.atttypmod) AS typ,
           a.attnotnull AS notnull,
           pg_get_expr(d.adbin, d.adrelid) AS def
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
    LEFT JOIN pg_attrdef d ON d.adrelid = c.oid AND d.adnum = a.attnum
    WHERE n.nspname = 'public' AND c.relkind = 'r'
    ORDER BY c.relname, a.attnum
  `)
  const byTable = new Map()
  for (const r of cols) {
    if (!byTable.has(r.tbl)) byTable.set(r.tbl, [])
    byTable.get(r.tbl).push(r)
  }
  chunks.push(`-- Tables: ${byTable.size}\n`)
  for (const [tbl, tcols] of byTable.entries()) {
    const defs = tcols.map((c) => {
      const def = c.def && !/nextval/i.test(c.def) ? ` DEFAULT ${c.def}` : ''
      return `  "${c.col}" ${c.typ}${def}`
    })
    chunks.push(`CREATE TABLE IF NOT EXISTS public."${tbl}" (\n${defs.join(',\n')}\n);\n`)
  }
  chunks.push('\n')

  // 5. Views
  const { rows: views } = await pool.query(`
    SELECT viewname, definition FROM pg_views WHERE schemaname = 'public' ORDER BY viewname
  `)
  chunks.push(`-- Views: ${views.length}\n`)
  for (const v of views) {
    chunks.push(`CREATE OR REPLACE VIEW public."${v.viewname}" AS\n${v.definition}\n`)
  }
  chunks.push('\n')

  // 6. Functions (all public PL/pgSQL & SQL functions)
  const { rows: funcs } = await pool.query(`
    SELECT p.proname AS name, pg_get_functiondef(p.oid) AS ddl
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    JOIN pg_language l ON l.oid = p.prolang
    WHERE n.nspname = 'public' AND l.lanname IN ('plpgsql', 'sql')
    ORDER BY p.proname, p.oid
  `)
  chunks.push(`-- Functions: ${funcs.length}\n`)
  for (const f of funcs) {
    if (!f.ddl) continue
    chunks.push(`${f.ddl.trimEnd()};\n\n`)
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, chunks.join(''), 'utf8')
  const mb = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2)
  console.log(`Exported schema_1002.sql (${mb} MB): ${domains.length} domains, ${enums.length} enums, ${types.length} types, ${seqs.length} seqs, ${byTable.size} tables, ${views.length} views, ${funcs.length} functions`)
} finally {
  await pool.end()
}
