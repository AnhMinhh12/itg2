import {soleStockWarehouse,indexBalances} from './src/data/voucherDraft.js'
import assert from 'node:assert/strict'
import {setupStandard,checkParamDeviation,capacityPercent} from './src/data/operationsChecks.js'
import {masterDetailSpecs} from './src/data/masterForms.js'
import {evaluateSampleRow} from './src/data/qualitySamples.js'

import {amountToVietnameseWords} from './src/components/erp/voucherPrint.js'
import {orderAdjustments} from './src/data/voucherPricing.js'

export async function verifyWorkflows(target) {
  assert.equal(amountToVietnameseWords(0.05,'USD'),'Không phẩy không năm đô la Mỹ.')
  assert.equal(amountToVietnameseWords(12.5,'EUR'),'Mười hai phẩy năm euro.')
  const discount=orderAdjustments({ma_nt:'USD',ty_gia:25000},{ck:[{pt_ck:5}]},
    [{grid:'ck',cols:['pt_ck','tien_ck_nt','tien_ck'].map(key=>({key,label:key}))}],10.5)
  assert.equal(discount.header.t_ck_hd_nt,0.525)
  assert.equal(discount.lines.ck[0].tien_ck,'13125')
  const api=await import('./backend/src/localDb.js')
  assert.equal(api.LOCAL_DB_PATH,target)
  const db=api.getLocalDb()
  const {postVoucherInventory,unpostVoucherInventory,getAvailableStock}=await import('./backend/src/erpCore.js')
  const idx=api.getTableIndex()
  const warehouse=db.prepare('SELECT ma_kho FROM dmkho WHERE xuat_am_yn=0 LIMIT 1').get().ma_kho
  const line={ma_vt:'QA-BALANCE',ma_lo:'QA-LOT',ma_kho:warehouse,ma_vi_tri:'QA-POS',so_luong:10}
  const balance=()=>getAvailableStock(db,idx,line.ma_vt,warehouse,line.ma_lo)
  const post=(code,id,lines)=>postVoucherInventory(db,idx,code,id,{},lines)
  db.exec('SAVEPOINT stock_checks')
  try{
    api.insertLocalRow('dmlo',{...line,ton13:0})
    post('PND','QA-IN',[line])
    post('PND','QA-IN',[line])
    assert.equal(balance(),10)
    assert.equal(api.warehouseBalances().find(b=>b.ma_vt===line.ma_vt).ton13,10)
    const out={...line,so_luong:6}
    assert.throws(()=>post('PXA','QA-OUT',[out,out]),/Không đủ/)
    post('PXA','QA-OUT',[out])
    assert.equal(balance(),4)
    const items=indexBalances(api.itemBalances())
    assert.equal(items.get(line.ma_vt).get(warehouse),4)
    assert.equal(soleStockWarehouse(items,line.ma_vt),warehouse)
    items.get(line.ma_vt).set('QA-OTHER',2)
    assert.equal(soleStockWarehouse(items,line.ma_vt),'')
    unpostVoucherInventory(db,'QA-OUT')
    assert.equal(balance(),10)
    post('KK0','QA-COUNT',[{...line,so_luong:0}])
    assert.equal(balance(),0)
  }finally{db.exec('ROLLBACK TO stock_checks; RELEASE stock_checks')}
  const price={ma_bang_gia:db.prepare("SELECT ma_bang_gia FROM dmbanggia WHERE status='1' LIMIT 1").get().ma_bang_gia,
    ma_vt:'QA-SALES-TEST',dvt:'PCS',ma_nt:'VND',gia_nt:1234,ngay_bd:'2026-01-01',ngay_kt:'2026-12-31'}
  const baseline=api.priceImportHistory().length
  assert.throws(()=>api.importSellingPrices([price,price]),/Trùng/)
  assert.equal(api.priceImportHistory().length,baseline)
  assert.equal(api.importSellingPrices([price]).inserted,1)
  assert.equal(api.priceImportHistory()[0].gia_nt,1234)
  const mold={table:'mes_oi_van_hanh_khuon',values:{id_vh:'QA-MOLD-TEST',machine_code:'M1'},checks:{hot_runner:true}}
  const [created]=api.saveLocalBatch([mold])
  assert.equal(api.queryLocalTable(mold.table,{filter_id_vh:mold.values.id_vh}).rows[0].moldChecks.hot_runner,true)
  api.saveLocalBatch([{table:mold.table,remove:[created.id]}])
  for(const spec of Object.values(masterDetailSpecs)){
    const fields=api.getTableIndex().get(spec.childTable).colSet
    for(const key of [spec.childKey,...spec.columns.map(c=>c.key),...(spec.extraCopyKeys??[]).map(pair=>pair[1])])
      assert.ok(fields.has(key),spec.childTable+'.'+key)
  }
  const setting=db.prepare('SELECT rowid AS rid,value1 FROM sys_options LIMIT 1').get()
  const change={table:'sys_options',id:setting.rid,values:{value1:'QA-BATCH'}}
  assert.throws(()=>api.saveLocalBatch([change,{table:'dmbanggiact',id:-1,values:{gia:22}}]))
  assert.equal(db.prepare('SELECT value1 FROM sys_options WHERE rowid=?').get(setting.rid).value1,setting.value1)
  const saved=api.saveLocalBatch([{table:'mes_oi_setup_may',values:{id_setup:'QA-SETUP',machine_code:'QATEST'}},
    {table:'mes_oi_setup_may_ct',values:{id_setup:'QA-SETUP',nhiet_do_nuoc:'30'}}])
  assert.ok(saved[0].id && saved[1].id)
  api.saveLocalBatch(saved.map((s,i)=>({table:i?'mes_oi_setup_may_ct':'mes_oi_setup_may',remove:[s.id]})))
  const spec={ma_sp:'P',ma_may:'M1',ma_khuon:'K'}
  assert.equal(setupStandard([spec],{ma_sp:'P',machine_code:'M2'}),null)
  assert.equal(setupStandard([spec],{ma_sp:'P',machine_code:'M1'}),spec)
  assert.equal(checkParamDeviation('{"p":0}','{"p":40}'),'warn')
  assert.equal(checkParamDeviation('{"b":12,"a":5}','{"a":5,"b":12}'),'ok')
  assert.equal(checkParamDeviation('abc','5'),null)
  assert.equal(capacityPercent(25,0),null)
  assert.equal(capacityPercent(120,100),120)
  const fields=['ma_chi_tieu','min','max','gia_tri1','gia_tri2','kq_danh_gia1','ket_qua'].map(key=>({key,label:key}))
  const sample={ma_chi_tieu:'X',min:5,max:10,gia_tri1:'5'}
  assert.equal(evaluateSampleRow(sample,fields,2).ket_qua,'Chưa đủ dữ liệu')
  assert.equal(evaluateSampleRow({...sample,gia_tri2:'10'},fields,2).ket_qua,'Đạt')
  assert.equal(evaluateSampleRow({...sample,gia_tri2:'10,1'},fields,2).ket_qua,'Không đạt')
  assert.equal(api.evaluateLocalQc({maVt:'QA-UNKNOWN',measurements:[]}).overall,'Chưa đủ dữ liệu')
  const sku=db.prepare("SELECT ma_vt FROM dmvt WHERE ma_vt<>'' LIMIT 1").get().ma_vt
  const {labels}=api.generateLocalQrLabels({maVt:sku,maLo:'QA-L',quantity:12,copies:3})
  assert.equal(new Set(labels.map(r=>r.serial)).size,3)
  const now=Date.now
  try {
    Date.now=()=>1700000000000
    const other=db.prepare("SELECT ma_vt FROM dmvt WHERE ma_vt<>? AND ma_vt<>'' LIMIT 2").all(sku)
    const ids=other.map(r=>api.generateLocalQrLabels({maVt:r.ma_vt,ngayIn:'2099-01-01',quantity:1,copies:1}).labels[0].serial)
    assert.equal(new Set(ids).size,2)
  } finally { Date.now=now }
  const [a,b,c]=labels.map(r=>r.serial)
  assert.throws(()=>api.splitLocalCarton({serial:a,quantities:[1,1]}))
  const split=api.splitLocalCarton({serial:a,quantities:[4,8]})
  assert.throws(()=>api.packLocalPallet({serials:[a]}))
  const merged=api.mergeLocalCartons({serials:split.children.map(c=>c.serial)})
  assert.equal(merged.totalQty,12)
  const pallet=api.packLocalPallet({serials:[b,c,merged.mergedSerial]})
  assert.equal(pallet.totalQty,36)
  assert.throws(()=>api.packLocalPallet({serials:[b]}))
  assert.equal(api.findLocalCarton(b).pallet.id_pallet,pallet.id_pallet)
  console.log('Master-detail schemas, rollback, setup, capacity, QC, carton and pallet checks passed')
}
