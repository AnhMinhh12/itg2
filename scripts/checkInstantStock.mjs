// Run via stdin in the snapshot container. Compare every non-zero key to the
// SELECT part of the deployed routine, never invoke its DELETE/INSERT.
import assert from 'node:assert/strict'
import {getLocalPgPool} from './backend/src/pgLocal.js'
import {previewStock} from './backend/src/pgInstantStock.js'
const pool=getLocalPgPool()
const client=await pool.connect()
const user={ma_dvcs:'001'}
try {
  await client.query('BEGIN READ ONLY')
  const {rows:[{prosrc}]}=await client.query("SELECT prosrc FROM pg_proc WHERE oid='public.intonkhotucthoi(character varying)'::regprocedure")
  const select=prosrc.match(/INSERT INTO cdvt13[^;]*?\)\s*(SELECT ma_kho, ma_vt,[^;]+);/i)?.[1]
  assert(select && !/\b(delete|insert|update|alter|drop|truncate)\b/i.test(select))
  const sql=select.replaceAll('_start_date','sys_getstartdate(current_date)').replaceAll('_ma_kho','$1::text').replaceAll('_ma_vt','$2::text')
  for (const warehouse of ['KHO-IN','KHO-GCN','MOLD01']) {
    const {rows}=await client.query(`WITH t(kho,ma_vt,ma_lo,so_seri_vt,ma_vi_tri,ton00,d,h,u,s,d2,h2,u2) AS (${sql})
      SELECT ma_vt,ma_lo,so_seri_vt,ma_vi_tri,trim_scale(ton00)::text AS qty
      FROM t WHERE ton00<>0`,[warehouse,''])
    const expected=rows.map(r=>JSON.stringify([r.ma_vt,r.ma_lo,r.so_seri_vt,r.ma_vi_tri,r.qty])).sort()
    const actual=[]
    let page=1, result
    do {
      result=await previewStock(pool,{warehouse,page:String(page)},user)
      for(const r of result.rows) if(r.delta!=="0") console.log(warehouse,r.ma_vt,r.lot,r.serial,r.location,r.saved,r.calculated,r.delta)
      for(const r of result.rows) if(r.calculated!=='0') actual.push(JSON.stringify([r.ma_vt,r.lot,r.serial,r.location,r.calculated]))
      page++
    } while(result.page*result.size<result.total)
    assert.deepEqual(actual.sort(),expected)
    console.log(warehouse,'matched',actual.length,'stored differences',result.changed)
  }
  for(const filters of [{warehouse:''},{warehouse:'KHO-IN',page:'0'},{warehouse:'KHO-IN',from:'2026-01-01'}])
    await assert.rejects(previewStock(pool,filters,user),{status:400})
  await assert.rejects(previewStock(pool,{warehouse:'KHO-IN'},{ma_dvcs:'002'}),{status:403})
} finally {
  await client.query('ROLLBACK')
  client.release()
  await pool.end()
}
