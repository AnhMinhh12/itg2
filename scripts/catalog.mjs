// Run via stdin in the snapshot container. Emit metadata only.
import {getLocalPgPool} from './backend/src/pgLocal.js'
import {loadPgMetadata} from './backend/src/pgMetadata.js'
import {initMetadataFromMemory,resolvePageMetadata} from './backend/src/localDb.js'
import {ERP_SEARCH} from './src/data/erpMenu.js'
import {MES_SEARCH} from './src/data/mesMenu.js'
import {localDocumentReports} from './src/data/localDocumentReports.js'
import fs from 'node:fs'
const pool=getLocalPgPool()
const db=await pool.connect()
const rows=async sql=>(await db.query(sql)).rows
try {
 await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
 if(!(await rows("select 1 where current_database()='erp_full' and current_user='itg2_app'")).length) throw Error('Wrong database')
 const scope="n.nspname !~ '^pg_' and n.nspname <> 'information_schema'"
 const relations=await rows(`select n.nspname||'.'||c.relname as name,c.relkind as kind,count(a.attnum)::int as cols
 from pg_class c join pg_namespace n on n.oid=c.relnamespace left join pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped
 where ${scope} and c.relkind in ('r','p','v','m','f') group by 1,2 order by 1`)
 const constraints=await rows(`select conrelid::regclass::text as tbl,conname,contype,pg_get_constraintdef(c.oid) as def
 from pg_constraint c join pg_namespace n on n.oid=c.connamespace where ${scope} order by 1,2`)
 const triggers=await rows(`select tgrelid::regclass::text as tbl,tgname,tgfoid::regprocedure::text as fn,tgenabled
 from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where ${scope} and not tgisinternal order by 1,2`)
 const routines=await rows(`select n.nspname as ns,proname as name,oidvectortypes(proargtypes) as args,prokind as kind,prosrc
 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where ${scope} order by 1,2,3`)
 const tables=new Set(relations.map(r=>r.name.split('.').at(-1)))
 const names=new Set(routines.map(r=>r.name))
 for(const r of routines){
   const sql=r.prosrc.toLowerCase()
   delete r.prosrc
   const refs=(re,set)=>[...new Set([...sql.matchAll(re)].map(m=>m[1]).filter(s=>set.has(s)))].sort()
   r.tables=refs(/\b(?:from|join|update|into|truncate)\s+(?:(?:only|table)\s+)?(?:\w+\.)?"?(\w+)/g,tables)
   r.calls=refs(/\b(\w+)\s*\(/g,names).filter(x=>x!==r.name)
   r.external=/\bdblink\w*\b/.test(sql)
 }
 let pending=Promise.resolve()
 const serial={query:(...args)=>pending=pending.then(()=>db.query(...args))}
 initMetadataFromMemory(await loadPgMetadata(serial))
 const menu=[...ERP_SEARCH,...MES_SEARCH].map(({app,moduleCode,label,route,kind,sourceRoute})=>({app:app||'ERP',moduleCode,label,route,kind,sourceRoute}))
 for(const p of menu){
   const m=resolvePageMetadata(p.kind==='report'?{route:p.route,app:p.app}:p)
   Object.assign(p,{found:m.found,meta:m.kind,table:m.table,state:m.state,grid:m.templates?.[0]?.gridId,doc:localDocumentReports[p.route]})
 }
 const sources=Object.fromEntries(['backend/src/snapshot.js','backend/src/pgLocal.js','backend/src/localDb.js','src/data/erpMenu.js','src/data/mesMenu.js','src/data/erp1002.js','src/data/mes1002.js','src/data/localDocumentReports.js'].map(f=>[f,fs.readFileSync(f,'utf8')]))
 console.log(JSON.stringify({relations,constraints,triggers,routines,menu,sources}))
} finally {
 await db.query('ROLLBACK')
 db.release()
 await pool.end()
}
