// Integration checks for the read-only runtime. Run on the host with a local admin session.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const port = Number(process.env.ITG_SNAPSHOT_PORT || 4173)
const base = 'http://127.0.0.1:'+port+'/api/'
const {counts,captured} = JSON.parse(fs.readFileSync(new URL('./backend/data/snapshot/snapshot.json',import.meta.url)))
async function api(path,expected=200,token=process.env.ITG_SESSION,body) {
  const res=await fetch(base+path,{method:body?'POST':'GET',headers:{
    Authorization:token?'Bearer '+token:'','Content-Type':'application/json'
  },body:body?JSON.stringify(body):undefined})
  assert.equal(res.status,expected,path+' HTTP '+res.status)
  return res.json()
}
const health=await api('health')
assert.equal(health.mode,'erp_full')
assert.equal(health.engine,'postgresql-native')
assert.equal(health.appSchema,'itg2_app')
assert.equal(health.sqliteUsed,false)
assert.equal(health.readOnly,false)
assert.equal(health.writableBy,'IT.ERP')
assert.equal(health.dbReady,true)
assert.equal(health.syncedAt,captured)
await api('data/ph64',401,'')
assert.ok(process.env.ITG_SESSION,'ITG_SESSION is required')
await api('data/userinfo',403)
await api('pg/call/unknown',403,process.env.ITG_SESSION,{})
const schema=await api('schema/tables')
assert.equal(schema.count,Object.keys(counts).length)
for(const [route,table] of [['/SO/SO1','ph64'],['/MES/MF/PD1','phlsx'],['/MES/Production','mes_oi_confirm'],['/IN/List/DMVatTu','dmvt'],['/IN/MesInventory','cdvt13']]) {
  const page=await api('page?route='+route+'&app='+(route.startsWith('/MES')?'MES':'ERP')+'&limit=3')
  assert.equal(page.table,table)
  assert.equal(page.localTotal,counts[table])
  assert.equal(page.rows.length,3)
  assert.equal(page.engine,'erp_full')
  if(table==='ph64'){
    assert.ok(String(page.rows[0].id).startsWith('pk_'),'Expected primary-key row id')
    const voucher=await api('voucher?route='+route+'&id='+page.rows[0].id)
    assert.ok(voucher.fields.stt_rec)
    assert.equal(voucher.fields.stt_rec,page.rows[0].stt_rec)
    assert.ok(voucher.rawLines.every(row=>row.stt_rec===voucher.fields.stt_rec))
  }
}
const audit=await api('audit-log?limit=5')
assert.ok(Array.isArray(audit.rows))
assert.equal((await api('dashboards/summary')).oee.sessions,counts.mes_oi_confirm)
assert.equal((await api('quality?kind=expiry')).total,counts.dmlo)
assert.equal((await api('quality?kind=oqc')).total,counts.intem_log)
console.log('Snapshot UI API checks passed')
