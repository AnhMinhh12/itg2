// Chỉ chạy báo cáo với role ứng dụng và cấu hình PostgreSQL của snapshot.
import {getLocalPgPool,tryRunPgReport} from '../backend/src/pgLocal.js'
import {initMetadataFromMemory,resolvePageMetadata} from '../backend/src/localDb.js'
import {loadPgMetadata} from '../backend/src/pgMetadata.js'
import assert from 'node:assert/strict'
assert.equal(process.env.ITG_SNAPSHOT,'1')
assert.notEqual(process.env.ITG_VOUCHER_LAB,'1')
assert.equal(process.env.LOCAL_PG_DB,'erp_full')
assert.equal(process.env.LOCAL_PG_USER,'itg2_app')
const pool = getLocalPgPool()
try {
  const {rows:[db]}=await pool.query('SELECT current_user AS role,current_database() AS db')
  assert.deepEqual(db,{role:'itg2_app',db:'erp_full'})
  initMetadataFromMemory(await loadPgMetadata(pool))
  for (const route of ['/MES/Reports/BCTKHSX','/IN/Report/INBCTonLoTheoViTriDemo','/PO/Report/POBCLSGia',
    '/IN/Report/InBCTonTheoKho','/MES/QC/Report/QcBkIQCIPQC','/IN/Report/INBCViTriKhoTrong','/MES/QC/Report/BKCTQCDmvt']) {
    const repMeta = resolvePageMetadata({route,app:route.startsWith('/MES')?'MES':'ERP'})
    const values={dfrom:'2026-12-01',dto:'2026-12-20',cma_dvcs:'001'}
    if (route.endsWith('/BCTKHSX')) values.time_to='00:00:00'
    if (route.endsWith('/INBCTonLoTheoViTriDemo')) values.time_to='23:59:00'
    const request = {route,repMeta,values}
    const full = await tryRunPgReport({...request,exportAll:true})
    assert.equal(full.groupCount??full.rows.length,full.total)
    if (full.grouped || full.pivot) {
      const page = await tryRunPgReport({...request,requestedLimit:3,requestedPage:2})
      assert.equal(page.total,full.total)
      const expected=full.grouped ? full.rows.filter(r=>r.materialIndex>=4 && r.materialIndex<=6) : full.rows.slice(3,6)
      assert.ok(JSON.stringify(page.rows)===JSON.stringify(expected),'Trang 2 lệch xuất toàn bộ '+route)
    }
    console.log(JSON.stringify({route,total:full.total,rows:full.rows.length,cells:full.sourceCells,
      details:full.grouped?full.rows.filter(r=>Number(r.sysorder)===5).length:undefined,
      columns:full.columns.length,grid:repMeta.templates[0]?.gridId,fn:full.pgFunction}))
  }
} finally {
  await pool.end()
}
