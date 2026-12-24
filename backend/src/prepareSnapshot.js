// Prepare UI metadata, local authentication and exact counts from a verified COPY run.
import fs from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {isDeniedTable,FULL_METADATA_TABLES} from './constants.js'
import {getTableIndex} from './localDb.js'

const data = new URL('../data/', import.meta.url)
const read = file => fs.readFileSync(new URL('full/'+file,data),'utf8')
const log = read('export.log')
const parse = text => [...text.matchAll(/^([^\n]+)\nCOPY (\d+)$/gm)].map(([,name,n])=>[name,Number(n)])
const records = parse(log)
if (!log.trim().endsWith('COMMIT') || !read('progress.log').includes('exit=0 ') ||
    !records.length || JSON.stringify(records)!==JSON.stringify(parse(read('import.log'))))
  throw Error('Chưa xác nhận được dữ liệu xuất và nhập.')
const captured = new Date(log.match(/^ (\d{4}-\d\d-\d\d .*?\+00)$/m)[1]).toISOString()
const allowed = [...getTableIndex().keys()].filter(t=>!isDeniedTable(t) && !t.startsWith('_') &&
  (!t.startsWith('sys_') || FULL_METADATA_TABLES.includes(t)) && /^[a-z0-9_đ]+$/.test(t))
const counts = Object.fromEntries(records.filter(([name])=>allowed.includes(name)))
const dir = new URL('snapshot/',data)
fs.mkdirSync(dir,{recursive:true,mode:0o700})
const target = new URL('3serp_local.db',dir)
if(!fs.existsSync(target)){
  const source = new DatabaseSync(new URL('3serp_local.db',data),{readOnly:true})
  source.exec("VACUUM INTO '"+target.pathname.replaceAll("'","''")+"'")
  source.close()
  const db = new DatabaseSync(target)
  for(const {name} of db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()){
    if(!name.startsWith('sys_') && !['_local_users','_sync_meta','_table_stats','sqlite_sequence'].includes(name))
      db.exec('DELETE FROM "'+name.replaceAll('"','""')+'"')
  }
  db.exec('VACUUM')
  db.close()
}
fs.writeFileSync(new URL('snapshot.json',dir),JSON.stringify({captured,counts,tableCount:records.length}))
console.log("GRANT SELECT ON "+Object.keys(counts).map(t=>'public."'+t+'"').join(',')+" TO itg2_reader;")
console.log("GRANT SELECT(ngay_dn) ON public.sys_dmnamtc TO itg2_reader;")
