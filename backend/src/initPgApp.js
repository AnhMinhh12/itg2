// Idempotent initializer for the native PostgreSQL `itg2_app` schema and role in `erp_full`.
// Run on host: node backend/src/initPgApp.js
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { DatabaseSync } from 'node:sqlite'
import { isDeniedTable, FULL_METADATA_TABLES } from './constants.js'

const CONTAINER = process.env.ITG_PG_CONTAINER || 'itg2-full-db'
const DB_NAME = process.env.ITG_PG_DB || 'erp_full'
const APP_ROLE = process.env.ITG_PG_APP_ROLE || 'itg2_app'

function psql(sql, user = 'postgres') {
  return execFileSync(
    'docker',
    ['exec', '-i', CONTAINER, 'psql', '-v', 'ON_ERROR_STOP=1', '-U', user, '-d', DB_NAME, '-tA'],
    { input: sql, encoding: 'utf8' }
  )
}

const lit = (v) => (v === null || v === undefined ? 'NULL' : "'" + String(v).replaceAll("'", "''") + "'")
const ident = (name) => '"' + String(name).replaceAll('"', '""') + '"'

// 1. Read verified snapshot manifest (for exact counts & captured timestamp)
const snapshotPath = new URL('../data/snapshot/snapshot.json', import.meta.url)
const manifest = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'))

const allowedTables = Object.keys(manifest.counts).filter(
  (t) => !isDeniedTable(t) && /^[a-z0-9_đ]+$/.test(t)
)
for (const metaTbl of [...FULL_METADATA_TABLES, 'sys_languages_data']) {
  if (!isDeniedTable(metaTbl) && !allowedTables.includes(metaTbl)) {
    allowedTables.push(metaTbl)
  }
}

// 2. Create role, schema, tables, and strict privileges
const grantList = allowedTables.map((t) => `public.${ident(t)}`).join(', ')
const writableTables = allowedTables.filter((t) => !t.startsWith('sys_') && !isDeniedTable(t))
const writeGrantList = writableTables.map((t) => `public.${ident(t)}`).join(', ')
const ddl = `
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = ${lit(APP_ROLE)}) THEN
    CREATE ROLE ${ident(APP_ROLE)} LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
  END IF;
END
$$;

ALTER ROLE ${ident(APP_ROLE)} SET timezone = 'Asia/Ho_Chi_Minh';
ALTER ROLE ${ident(APP_ROLE)} SET search_path = public, itg2_app;

-- Public schema: SELECT on all safe tables; INSERT/UPDATE/DELETE only on non-sys business tables
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON SCHEMA public FROM ${ident(APP_ROLE)};
GRANT USAGE ON SCHEMA public TO ${ident(APP_ROLE)};
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM ${ident(APP_ROLE)};
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM ${ident(APP_ROLE)};
GRANT SELECT ON ${grantList} TO ${ident(APP_ROLE)};
GRANT SELECT ON public.schema_columns TO ${ident(APP_ROLE)};
-- Grant SELECT on all other non-sensitive public tables/views needed by PL/pgSQL reports (e.g. ctlo, data_intem, ctdsbh, ctgt30, date, history_bom_change)
DO $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT c.relname AS tbl
    FROM pg_class c
    WHERE c.relnamespace = 'public'::regnamespace
      AND c.relkind IN ('r', 'v')
      AND c.relname NOT IN (
        'userinfo','userinfopic','sys_tokens','sys_tokens_cusportal',
        'sys_mailprovider_setup','sys_devicetokens','sys_role','sys_roledt',
        'sys_roleuser','sys_role_actionrights','sys_role_reportrights',
        'sys_userrights','sys_actionrights','sys_reportrights',
        'sys_lockdatauser','sys_log_busapi','sys_unreadnotify'
      )
      AND lower(c.relname) NOT LIKE '%password%'
      AND lower(c.relname) NOT LIKE '%token%'
      AND lower(c.relname) NOT LIKE '%secret%'
      AND lower(c.relname) NOT LIKE 'sys_role%'
      AND NOT has_table_privilege(${lit(APP_ROLE)}, c.oid, 'SELECT')
  LOOP
    EXECUTE format('GRANT SELECT ON public.%I TO %I', rec.tbl, ${lit(APP_ROLE)});
  END LOOP;
END
$$;
GRANT INSERT, UPDATE, DELETE ON ${writeGrantList} TO ${ident(APP_ROLE)};
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ctkhgh, public.ctck20 TO ${ident(APP_ROLE)};
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tmp_saveparam TO ${ident(APP_ROLE)};
GRANT SELECT (ngay_dn) ON public.sys_dmnamtc TO ${ident(APP_ROLE)};
-- Column-level display names only for PL/pgSQL report joins (pass/email/phone remain denied)
GRANT SELECT (user_id, user_name, ten) ON public.userinfo TO ${ident(APP_ROLE)};
ALTER FUNCTION public.sys_getrolerecord(text) SECURITY DEFINER SET search_path = public, pg_temp;

-- Sync owned public sequences to MAX(column) + 1 and grant usage on non-sensitive sequences
DO $$
DECLARE
  rec RECORD;
  max_val BIGINT;
BEGIN
  FOR rec IN
    SELECT s.relname AS seq_name, t.relname AS tbl_name, a.attname AS col_name
    FROM pg_class s
    LEFT JOIN pg_depend d ON d.objid = s.oid AND d.deptype = 'a'
    LEFT JOIN pg_class t ON t.oid = d.refobjid
    LEFT JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = d.refobjsubid
    WHERE s.relkind = 'S' AND s.relnamespace = 'public'::regnamespace
  LOOP
    IF rec.seq_name NOT LIKE '%token%' AND rec.seq_name NOT LIKE '%password%' THEN
      EXECUTE format('GRANT USAGE, SELECT, UPDATE ON SEQUENCE public.%I TO %I', rec.seq_name, ${lit(APP_ROLE)});
    END IF;
    IF rec.tbl_name IS NOT NULL AND rec.col_name IS NOT NULL THEN
      EXECUTE format('SELECT COALESCE(MAX(%I), 0) FROM public.%I', rec.col_name, rec.tbl_name) INTO max_val;
      PERFORM setval(format('public.%I', rec.seq_name), GREATEST(max_val, 1), max_val > 0);
    END IF;
  END LOOP;
END
$$;

-- Dedicated application schema owned by app role
CREATE SCHEMA IF NOT EXISTS itg2_app AUTHORIZATION ${ident(APP_ROLE)};
REVOKE ALL ON SCHEMA itg2_app FROM PUBLIC;
GRANT ALL ON SCHEMA itg2_app TO ${ident(APP_ROLE)};

CREATE TABLE IF NOT EXISTS itg2_app.users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'OPERATOR',
  ma_dvcs TEXT NOT NULL DEFAULT '001',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS itg2_app.sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES itg2_app.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_itg2_sessions_user ON itg2_app.sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_itg2_sessions_exp ON itg2_app.sessions(expires_at);

CREATE TABLE IF NOT EXISTS itg2_app.audit_log (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  ref_id TEXT,
  summary TEXT,
  user_name TEXT
);
CREATE INDEX IF NOT EXISTS idx_itg2_audit_created ON itg2_app.audit_log(created_at DESC);

CREATE TABLE IF NOT EXISTS itg2_app.snapshot_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS itg2_app.table_stats (
  table_name TEXT PRIMARY KEY,
  row_count BIGINT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE itg2_app.users OWNER TO ${ident(APP_ROLE)};
ALTER TABLE itg2_app.sessions OWNER TO ${ident(APP_ROLE)};
ALTER TABLE itg2_app.audit_log OWNER TO ${ident(APP_ROLE)};
ALTER TABLE itg2_app.snapshot_meta OWNER TO ${ident(APP_ROLE)};
ALTER TABLE itg2_app.table_stats OWNER TO ${ident(APP_ROLE)};
GRANT ALL ON ALL TABLES IN SCHEMA itg2_app TO ${ident(APP_ROLE)};
GRANT ALL ON ALL SEQUENCES IN SCHEMA itg2_app TO ${ident(APP_ROLE)};
`

psql(ddl)

// 3. Upsert snapshot metadata & exact table counts into itg2_app
const metaRows = [
  ['captured', manifest.captured],
  ['table_count', String(manifest.tableCount)],
  ['source_db', '3SERP_HTMP_DATA'],
  ['engine', 'postgresql-native'],
]
const statValues = Object.entries(manifest.counts)
  .filter(([t]) => !isDeniedTable(t))
  .map(([t, n]) => `(${lit(t)}, ${Number(n)})`)
  .join(',\n  ')

const seedMetaSql = `
INSERT INTO itg2_app.snapshot_meta (key, value, updated_at)
VALUES ${metaRows.map(([k, v]) => `(${lit(k)}, ${lit(v)}, now())`).join(', ')}
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();

INSERT INTO itg2_app.table_stats (table_name, row_count)
VALUES
  ${statValues}
ON CONFLICT (table_name) DO UPDATE SET row_count = EXCLUDED.row_count, updated_at = now();
`
psql(seedMetaSql, APP_ROLE)

// 4. Migrate existing local users (preserving password hashes) from snapshot SQLite if present
const sqlitePath = new URL('../data/snapshot/3serp_local.db', import.meta.url)
if (fs.existsSync(sqlitePath)) {
  const sdb = new DatabaseSync(sqlitePath, { readOnly: true })
  const users = sdb.prepare('SELECT username, display_name, password_hash, role, ma_dvcs, active FROM _local_users ORDER BY id').all()
  sdb.close()
  if (users.length > 0) {
    const userSql = users
      .map(
        (u) => `
INSERT INTO itg2_app.users (username, display_name, password_hash, role, ma_dvcs, active)
VALUES (${lit(u.username)}, ${lit(u.display_name)}, ${lit(u.password_hash)}, ${lit(u.role)}, ${lit(u.ma_dvcs || '001')}, ${u.active ? 'TRUE' : 'FALSE'})
ON CONFLICT (username) DO NOTHING;`
      )
      .join('\n')
    psql(userSql, APP_ROLE)
  }
}

// 5. Verify strict RBAC isolation as APP_ROLE
const checkOk = psql(
  `SELECT (SELECT count(*) FROM itg2_app.users) AS users,
          (SELECT count(*) FROM itg2_app.table_stats) AS stats,
          (SELECT count(*) FROM public.sys_languages_data WHERE culture = 'vi-VN') AS vi_lang;`,
  APP_ROLE
).trim()

let blockedUserinfo = false
try {
  psql('SELECT 1 FROM public.userinfo LIMIT 1;', APP_ROLE)
} catch {
  blockedUserinfo = true
}

let blockedSysWrite = false
try {
  psql("UPDATE public.sys_gridconfig SET fieldcaption = fieldcaption WHERE false;", APP_ROLE)
} catch {
  blockedSysWrite = true
}

let canWriteBusiness = false
try {
  psql("UPDATE public.ph64 SET status = status WHERE false;", APP_ROLE)
  canWriteBusiness = true
} catch {
  canWriteBusiness = false
}

if (!blockedUserinfo || !blockedSysWrite || !canWriteBusiness) {
  throw new Error(`Security check failed: blockedUserinfo=${blockedUserinfo}, blockedSysWrite=${blockedSysWrite}, canWriteBusiness=${canWriteBusiness}`)
}

console.log('Initialized itg2_app schema successfully:', {
  role: APP_ROLE,
  grantedPublicTables: allowedTables.length,
  writableBusinessTables: writableTables.length,
  counts: checkOk,
  blockedUserinfo,
  blockedSysWrite,
  canWriteBusiness,
})
