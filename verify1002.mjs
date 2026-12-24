import assert from 'node:assert/strict'
import { businessDate, priceLine, orderSummary } from './src/data/voucherPricing.js'
{
  const day = '2026-01-01'
  assert.equal(businessDate('2025-12-31T17:00:00.000Z'),day)
  const header = {ma_kh:'C',ngay_ct:day,ma_nt:'VND',ma_dvcs:'001'}
  const columns = ['ma_vt','dvt','so_luong','gia_nt2','tien_nt2','so_luong_yc','gia_mua_nt','tien_mua_nt'].map(key=>({key,label:key}))
  const offer = {ma_vt:'A',ma_kh:'C',ma_nt:'VND',ma_bang_gia:'B',gia:10,ngay_bd:day,ngay_kt:day,dvt:'KG'}
  const catalog = {headers:[{ma_bang_gia:'B',status:'1',ma_dvcs:'001'}],rows:[offer,{...offer,sl_min:5,gia:8}]}
  const line = {ma_vt:'A',dvt:'KG',so_luong:'2'}
  const sell = (row,fields=header,key)=>priceLine('SO1',fields,row,columns,catalog,key)
  const initial = sell(line)
  assert.equal(initial.tien_nt2,'20')
  assert.equal(sell({...initial,so_luong:5}).tien_nt2,'40')
  for (const change of [{ma_nt:'USD'},{ma_kh:'X'},{ngay_ct:'2026-01-02'},{ma_dvcs:'002'}]) {
    assert.equal(sell(initial,{...header,...change}).gia_nt2,'')
  }
  const manual = sell({...initial,gia_nt2:'11'},header,'gia_nt2')
  assert.equal(sell({...manual,so_luong:5}).tien_nt2,'55')
  catalog.rows.push({...offer,gia:12})
  assert.equal(sell(line).gia_nt2,'')
  const buy = terms=>priceLine('PO1',{...header,ma_dkthuongmai:terms},{...line,so_luong_yc:9,so_luong:3},columns,
    {rows:[{...offer,status:'1',ma_dkthuongmai:'DAP'}]})
  assert.equal(buy('DAP').tien_mua_nt,'30')
  assert.equal(buy('CIF').gia_mua_nt,'')
  const summary=orderSummary('PO1',{ma_nt:'VND',t_ck_hd:2,t_cp:3,t_nk:4},
    [{...buy('DAP'),ck_nt:1,thue_nt:5}], [...columns,{key:'ck_nt',label:'ck_nt'},{key:'thue_nt',label:'thue_nt'}])
  assert.equal(summary.qty,3)
  assert.equal(summary.total,39)
  const fullCols=[...columns,...['ma_thue','thue_suat','thue_nt','ma_ck','pt_ck','ck_nt','thue','ck','tien2'].map(key=>({key,label:key}))]
  const rates={rows:[],headers:[],taxes:[{ma_thue:'T10',thue_suat:10,status:'1'}],
    discounts:[{ma_ck:'CK10',pt_ck:10,status:'1'},{ma_ck:'FIX',loai_ck:2,tien_ck:25,status:'1'}]}
  for(const code of ['SO1','PO1']){
    const calculate=(row,after,changed)=>priceLine(code,{...header,cach_tinh_thue:after},row,fullCols,rates,changed)
    const before=calculate({...line,gia_nt2:500,gia_mua_nt:500,ma_thue:'T10',ma_ck:'CK10'},0,'ma_thue')
    assert.equal(before.ck_nt,'100')
    assert.equal(before.thue_nt,'100')
    const after=calculate(before,1)
    assert.equal(after.thue_nt,'90')
    assert.equal(orderSummary(code,{...header,cach_tinh_thue:1},[after],fullCols).total,990)
    assert.equal(calculate({...after,ma_ck:'FIX'},1,'ma_ck').ck_nt,'25')
    assert.equal(calculate({...after,ma_thue:''},1,'ma_thue').thue_nt,'')
  }
  console.log('SO1 and PO1 price rules passed')
}
import { copyVoucherDraft, voucherPayload, filterReferences, indexBalances, openingBalance } from './src/data/voucherDraft.js'
const balances = indexBalances([{ma_vt:'A',ma_kho:'K1',ton00:0},{ma_vt:'A',ma_kho:'K2',ton00:12}])
assert.equal(openingBalance(balances,'A','K1'),'0')
assert.equal(openingBalance(balances,'A','K2'),'12')
assert.equal(openingBalance(balances,'A','K3'),'')
assert.deepEqual(filterReferences([{so_ct:'PO01',dien_giai:'Đơn hàng'}, {so_ct:'PO02'}], 'don PO01').map(r=>r.so_ct), ['PO01'])
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { DatabaseSync, backup } from 'node:sqlite'
import { ERP_SEARCH, ERP_PAGE_MAP, MES_INVENTORY_ROUTE } from './src/data/erpMenu.js'
import { MES_PAGE_MAP, MES_SEARCH, PRODUCTION_ROUTE } from './src/data/mesMenu.js'
import { byParent, overviewFor } from './src/data/overview.js'
import { voucherTabs, voucherColumns } from './src/data/voucherLayouts.js'
import { getPageConfig } from './src/data/erpPageConfigs.js'
import { verifyProductionOperations } from './verifyProductionOperations.mjs'
const tmp = mkdtempSync(path.join(tmpdir(), 'itg-1002-'))
const target=path.join(tmp,'test.db')
const source = new DatabaseSync('backend/data/3serp_local.db',{readOnly:true})
await backup(source,target)
source.close()
process.env.ITG_SQLITE_TEST_COPY=target
const {LOCAL_DB_PATH,getLocalDb,resolvePageMetadata,saveVoucher,readVoucher,deleteLocalRows,applyQualityAction,readQualityDecisions,queryQualityRows,importLocalGrid,findLocalCarton}=await import('./backend/src/localDb.js')
assert.equal(LOCAL_DB_PATH,target)
try {
  assert.equal(ERP_SEARCH.filter(page=>page.route !== MES_INVENTORY_ROUTE).length,122)
  assert.equal(new Set(ERP_SEARCH.map(p=>p.route)).size,ERP_SEARCH.length)
  let matched=0
  for(const page of ERP_SEARCH) {
    assert.equal(ERP_PAGE_MAP[page.route].label,page.label)
    assert(!MES_PAGE_MAP[page.route])
    if(page.kind==='document'||page.route===MES_INVENTORY_ROUTE)continue
    assert.equal(getPageConfig(page).kind,page.kind)
    const meta=resolvePageMetadata(page)
    if(meta.found){assert.equal(meta.kind,page.kind,page.route);matched++}
    if(page.kind==='report')assert(!meta.table)
  }
  console.log('ERP 121 routes, SQLite metadata:',matched)
  const stockReport = resolvePageMetadata(ERP_PAGE_MAP['/IN/Report/InBCTonKho'])
  assert.deepEqual(stockReport.templates[0].columns.map(column => column.key),
    ['ma_vt', 'ten_vt', 'ten_vt2', 'dvt', 'ten_nh', 'so_luong'])
  const stockMovement = resolvePageMetadata(ERP_PAGE_MAP['/IN/Report/InBCTHNXT'])
  assert.equal(stockMovement.defaultTemplate, 'Mẫu tách số lượng kiểm kê')
  assert.deepEqual(stockMovement.templates.find(template => template.name === stockMovement.defaultTemplate)
    .columns.map(column => column.key), ['ma_vt', 'ten_vt', 'ten_vt2', 'dvt', 'ton_dau', 'sl_nhap', 'sl_xuat',
    'sl_nhap_kk', 'sl_xuat_kk', 'ton_cuoi', 'sl_cl_kk', 'nh_vt1', 'nh_vt2', 'nh_vt3', 'nh_vt4', 'nh_vt5'])
  const stockByLot = resolvePageMetadata(ERP_PAGE_MAP['/IN/Report/InBCTonTheoLo'])
  assert.deepEqual(stockByLot.templates[0].columns.map(column => column.key),
    ['ma_lo', 'ma_vt', 'ma_chuan', 'ten_vt', 'ton_dau', 'sl_nhap', 'sl_xuat', 'ton_cuoi', 'status_lo'])
  const oeeReport = resolvePageMetadata({ ...MES_PAGE_MAP['/MES/Report/MESBCOEE'], app: 'MES' })
  assert(oeeReport.columns.some(column => column.key === 'oee_rate'))
  const dkepReport = resolvePageMetadata({ ...MES_PAGE_MAP['/MES/Report/MESBKDKep'], app: 'MES' })
  assert.equal(dkepReport.columns.filter(c => c.groupHeader).length, 6)
  const gridSizes = {
    '/MES/Lists/MfListNNDungMay': 9, '/MES/SO/List/QcDmDVDL': 10,
    '/MES/QC/QcDmNhLoi': 10, '/MES/QC/DMDungCuDo': 11,
    '/MES/Lists/MfListLine': 10, '/MES/Lists/DMHoSoKhuon': 12,
    '/MES/QC/List/QcDmVt': 10, '/MES/QC/DMTaiLieuAPQP': 11,
    '/Handy/PrintQRCode/UpdateTemLog': 22, '/Handy/PrintQRCode/ActivityStamp': 9,
    '/Handy/PrintQRCode/UpdatePallet': 7, '/Handy/PrintQRCode/ActivityStampTO2': 10,
  }
  for (const [route, count] of Object.entries(gridSizes)) {
    const {displayColumns} = resolvePageMetadata(MES_PAGE_MAP[route] ?? ERP_PAGE_MAP[route])
    assert.equal(displayColumns.length, count, route)
    assert.equal(new Set(displayColumns.map(column => column.key)).size, count, route)
  }
  const visibleCounts = {
    SQ1:[11,2,29,109,42], SO1:[24,13,6], TO2:[16,10,7], HDA:[29,6,5,6], DX2:[29,6,5,6],
    RQ1:[18], HDF:[26], BG0:[14], PR0:[16,2], PO1:[24,10,8,3,4], YCN:[15],
    PR1:[27,3,6], RQ2:[23], PXC:[22,4], DXV:[10], PXA:[16], PND:[16], DNV:[10], PXB:[12],
    KK0:[7,6], PD1:[10,10,7], PD2:[8], IQC:[37,4], PQC:[38,4,4], PSR:[6,9,10,4,7], QCC:[14,8,9,8,5],
  }
  for(const [route,view] of Object.entries(byParent)){
    const detailGrids = readVoucher(route).grids
    const tabs = voucherTabs(view)
    visibleCounts[view.code]?.forEach((count, i) => {
      if (count == null) return
      const schema = detailGrids[tabs[i].gridIndex]
      const visible = voucherColumns(schema)
      assert.equal(visible.length, count, route + ' ' + tabs[i].label)
      assert.equal(new Set(visible.map(column => column.label)).size, count, schema.grid)
    })
    const meta=resolvePageMetadata(view.parent)
    const first=meta.columns[0].key
    const fields={[first]:'2026-01-01'}
    const lines={[view.details[0]]:[{'Số lượng':'2'}]}
    if (['SO1','PO1'].includes(view.code)) {
      const preview=()=>readVoucher(route,null,{branch:'001',date:'2026-01-01'}).nextNumber
      const hint=preview()
      assert.match(hint,/^001-2601-\d+$/)
      assert.equal(preview(),hint)
    }
    const {id}=saveVoucher({route,fields,lines})
    assert.equal(overviewFor(view.route+(view.route.includes('?')?'&':'?')+'row='+id),view)
    assert.deepEqual(readVoucher(route,id).lines,lines)
    if (view.code === 'SO1') {
      const original = readVoucher(route,id)
      const draft = copyVoucherDraft(original)
      draft.lines[view.details[0]][0]['Số lượng'] = '7'
      const copy = saveVoucher(voucherPayload(route,id,draft))
      assert.notEqual(copy.id,id)
      assert.ok(copy.stt_rec && copy.stt_rec !== original.fields.stt_rec)
      assert.deepEqual(readVoucher(route,id).lines,lines)
      assert.deepEqual(readVoucher(route,copy.id).lines,draft.lines)
      deleteLocalRows(meta.table,[copy.id])
      console.log('SO1 copy isolation passed')
    }
    saveVoucher({route,id,fields,lines:{}})
    assert.deepEqual(readVoucher(route,id).lines,{})
    deleteLocalRows(meta.table,[id])
    assert.throws(()=>readVoucher(route,id))
    assert.equal(getLocalDb().prepare('select count(*) n from _local_forms').get().n,0)
  }
  console.log('SQLite copy: CRUD passed',Object.keys(byParent).length)
  assert.equal(MES_SEARCH.filter(page=>page.sourceRoute).length,78)
  assert.equal(new Set(MES_SEARCH.map(page=>page.route)).size,MES_SEARCH.length)
  assert(!MES_SEARCH.some(page=>page.route===PRODUCTION_ROUTE)) // shortcut stays reachable by direct URL only, menu mirrors 1002
  for (const page of MES_SEARCH) {
    assert.equal(MES_PAGE_MAP[page.route]?.sourceRoute,page.sourceRoute)
    if (page.kind==='report') assert(resolvePageMetadata(page).filters?.length,page.route)
  }

  const db = getLocalDb()
  const lot = db.prepare("SELECT rowid AS id, ngay_hhsd, date(ngay_hhsd, '+7 days') AS expected FROM dmlo WHERE date(ngay_hhsd) IS NOT NULL LIMIT 1").get()
  const findExpiry = db.prepare('SELECT ngay_hhsd FROM dmlo WHERE rowid=?')
  assert.throws(()=>applyQualityAction({kind:'expiry',ids:[lot.id, Number.MAX_SAFE_INTEGER],days:7}))
  assert.equal(findExpiry.get(lot.id).ngay_hhsd,lot.ngay_hhsd)
  assert.equal(applyQualityAction({kind:'expiry',ids:[lot.id],days:7}).updated,1)
  assert.equal(findExpiry.get(lot.id).ngay_hhsd,lot.expected)

  const tag = db.prepare("SELECT rowid AS id, id_tem, status_qc FROM intem_log WHERE id_tem IS NOT NULL LIMIT 1").get()
  assert.throws(()=>applyQualityAction({kind:'oqc',ids:[tag.id],decision:'invalid'}))
  assert.equal(applyQualityAction({kind:'oqc',ids:[tag.id],decision:'Đạt'}).updated,1)
  assert.equal(readQualityDecisions().find(row=>row.serial===String(tag.id_tem)).decision,'Đạt')
  assert.equal(db.prepare('SELECT status_qc FROM intem_log WHERE rowid=?').get(tag.id).status_qc,tag.status_qc)
  console.log('MES 78 routes, OQC and expiry transactions passed')

  const insertTag = db.prepare('INSERT INTO intem_log (id_tem, date0) VALUES (?, ?)')
  for (let i = 0; i < 251; i++) insertTag.run('PAGING-' + i, '2030-01-02')
  const pageOne = queryQualityRows('oqc', {id_tem:'paging-',minDate:'2030-01-01'})
  assert.equal(pageOne.total,251)
  assert.equal(pageOne.rows.length,50)
  const pageSix = queryQualityRows('oqc', {id_tem:'PAGING-',minDate:'2030-01-01',page:6})
  assert.deepEqual(pageSix.rows.map(row=>row.id_tem),['PAGING-0'])
  assert.equal(queryQualityRows('oqc',{id_tem:'PAGING-0'}).rows[0].id_tem,'PAGING-0')
  assert.equal(queryQualityRows('oqc',{id_tem:'PAGING-',maxDate:'2030-01-01'}).total,0)
  assert.equal(queryQualityRows('oqc',{id_tem:String(tag.id_tem)}).rows.find(row=>row.id===tag.id)?.decision,'Đạt')
  assert.equal(queryQualityRows('expiry',{maxDate:lot.expected}).rows.every(row=>row.ngay_hhsd.slice(0,10)<=lot.expected),true)
  assert.throws(()=>queryQualityRows('__proto__'))
  console.log('Quality search and pagination passed across 251 test rows')
  const tableCount = () => db.prepare('SELECT count(*) AS n FROM dmkh').get().n
  const oldCount = tableCount()
  const customerRoute = '/SO/List/DMKhachHang'
  assert.throws(() => importLocalGrid({ route: customerRoute, rows: [
    { ma_kh: 'QA-IMPORT-ROLLBACK' }, { unrecognized: 'must fail' },
  ] }))
  assert.equal(tableCount(), oldCount)
  assert.equal(importLocalGrid({ route: customerRoute, rows: [
    { ma_kh: 'QA-IMPORT-PASS', ten_kh: 'Kiểm thử cục bộ' },
  ] }).inserted, 1)
  assert.equal(tableCount(), oldCount + 1)
  assert.equal(findLocalCarton(tag.id_tem).tag.id_tem, tag.id_tem)
  assert.equal(findLocalCarton('QA-CARTON-NO-MATCH').tag, null)
  console.log('Import commit and rollback, carton lookup passed')
  await verifyProductionOperations()
  await (await import('./verifyWorkflows.mjs')).verifyWorkflows(target)
} finally {
  getLocalDb().close()
  rmSync(tmp,{recursive:true,maxRetries:5,retryDelay:200})
}
