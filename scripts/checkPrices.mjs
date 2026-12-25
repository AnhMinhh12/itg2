// Run via stdin in the snapshot container. Always discard test prices and audit entries.
import assert from 'node:assert/strict'
import {getLocalPgPool} from './backend/src/pgLocal.js'
import {insertPricesPg,priceHistoryPg} from './backend/src/pgPrices.js'
const pool=getLocalPgPool()
const db=await pool.connect()
const user={ma_dvcs:'001',username:'ITG2-ROLLBACK-TEST'}
const row={ma_bang_gia:'BGC',ma_vt:'ERP-TEST2A',ma_kh:'KH0070',dvt:'PCS',ma_nt:'VND',sl_min:'0',gia_nt:'123.45',ngay_bd:'2098-01-01',ngay_kt:'2098-01-31'}
try{
  await db.query('BEGIN')
  assert.equal((await db.query('SELECT current_database() AS db')).rows[0].db,'erp_full')
  const initial=(await priceHistoryPg(db,user)).length
  for(const bad of [{ngay_kt:'2098-02-31'},{gia_nt:'-1'},{ma_kh:''},{ma_nt:'USD'},{dvt:'INVALID'},{ma_bang_gia:'INVALID'}])
    await assert.rejects(insertPricesPg(db,[{...row,...bad}],user),{status:400})
  const res=await insertPricesPg(db,[row,{...row,ma_nt:'USD',ty_gia:'25000'}],user)
  assert.equal(res.inserted,2)
  const stored=await db.query("SELECT gia_nt::numeric=123.45 AS correct FROM public.dmbanggiact WHERE ma_vt='ERP-TEST2A' AND ma_kh='KH0070' AND ngay_bd='2098-01-01' AND ma_bang_gia='BGC'")
  assert.equal(stored.rowCount,2)
  assert(stored.rows.every(x=>x.correct))
  assert.equal((await priceHistoryPg(db,user)).length,initial+2)
  await assert.rejects(insertPricesPg(db,[{...row,ngay_bd:row.ngay_kt}],user),{status:409})
  console.log('PASS price values, VND/USD, history, validation, inclusive overlap')
} finally {
  await db.query('ROLLBACK')
  db.release()
  await pool.end()
}
