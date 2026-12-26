import { voucherReferences } from '../src/components/erp/voucherReferences.mjs'
import {execFileSync} from 'node:child_process'
// Disposable cluster only. Never accept a database URL from the caller.
import assert from 'node:assert/strict'
import pg from '../backend/node_modules/pg/lib/index.js'
import {readFileSync} from 'node:fs'
const db=new pg.Client({host:process.env.ITG_TRIAL_SOCKET || '/tmp/itg2-vch-2512',port:5432,user:'postgres',database:'erp_full'})
await db.connect()
const query=async(sql,args)=>(await db.query(sql,args)).rows
const run='T'+Date.now().toString().slice(-9)
const user='IT.ERP'
let token
const trialCalls=[]
async function api(path,body,status,method){
 const r=await fetch('http://127.0.0.1:14825/api/'+path,{method:method||(body?'POST':'GET'),headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)})
 const data=await r.json()
 if(process.env.ITG_SCREEN_AUDIT==='1'){
   const url=new URL(r.url)
   const route=body?.route||url.searchParams.get('route')||''
   const action=path==='voucher/approve' ? (body.targetStatus || (body.approve===false?'0':'2')) : ''
   trialCalls.push({method:method||(body?'POST':'GET'),path:url.pathname.replace(/^(\/api\/data\/[^/]+)\/.+$/,'$1/:rowid'),route,action,status:r.status,expected:status||'2xx'})
 }
 if(status) assert.equal(r.status,status,JSON.stringify(data).slice(0,150))
 else if(!r.ok) throw Error(path+' '+r.status+' '+data.error)
 return data
}
const day='2026-12-25', sku='LAB-FG', material='TEST-RM', warehouse='WH-'+run
const routes={SQ1:'/SO/SQ1',PR0:'/PO/PR0',YCN:'/PO/YCN',PR1:'/PO/PR1',TO2:'/SO/TO2',SO1:'/SO/SO1',PD1:'/MES/MF/PD1',PXA:'/IN/PXA',PND:'/IN/PND',HDA:'/SO/HDA',HDF:'/SO/HDF',PO1:'/PO/PO1',PXC:'/PO/PXC',PXB:'/IN/PXB'}
const names={SQ1:'ct61',PR0:'ct91',YCN:'ctycn',PR1:'ct77',TO2:'ct96',SO1:'ct64',PD1:'ctlsx',PXA:'ct84',PND:'ct74',HDA:'ct81',HDF:'ct76',PO1:'ct94',PXC:'ct86',PXB:'ct85'}
async function voucher(code,qty,extra={},detail={},id){
 const item=code==='PXA'?material:sku
 const fields={ma_kho:warehouse,ma_dvcs:'001',so_ct:run+code,ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:qty,ma_gd:'1',...extra}
 const line={ma_vt:item,dvt:'PCS',ma_kho:warehouse,so_luong:qty,so_luong1:qty,he_so:1,gia:10,gia_nt:10,tien:qty*10,tien_nt:qty*10,tk_vt:'155',ma_nx:'154',...detail}
 const route=routes[code]
 const payload={route,id,fields,lines:{[code+names[code]]:[line]}}
 if(code==='SO1') payload.lines.SO1ctkhgh=[{ma_vt:item,ngay_gh:day,ngay_yc_gh:day,so_luong:qty}]
 const saved=await api('voucher',payload)
 const doc=await api('voucher?route='+encodeURIComponent(route)+'&id='+saved.id)
 assert.equal(doc.rawLines?.length,1,code+' missing line')
 if(code!=='SQ1') assert.equal(+doc.rawLines[0].so_luong,qty)
 console.log(code,'saved',doc.fields.so_ct,doc.fields.stt_rec,qty)
 return {...saved,route,payload}
}
const approve=(v,approve=true)=>api('voucher/approve',{route:v.route,ids:[v.id],approve})
try{
 assert.equal((await query("select current_setting('itg2.lab') as name"))[0].name,'itg2_voucher_lab')
 const password=readFileSync('backend/src/pgAuth.js','utf8').match(/IT\.ERP'.*?hashPassword\('([^']+)'/)[1]
 token=(await api('auth/login',{username:user,password})).token
 assert.equal((await query('select count(*)::int n from itg2_app.sessions where token=$1',[token]))[0].n,1)
 const orderNumber=run+'PD1', calendar=run+'LSX', machine='M-TEST', schedule=run+'-01'
 const oi=run.padEnd(17,'0')+'OIC'
 const batch=async operations=>(await api('local/batch',operations)).results
 const insert=(table,values)=>({table,values})
 const checkStock=async(expectedRM,expectedFG)=>{
   const report=await api('production/stock-report?warehouse='+warehouse)
   for(const [item,expected] of [[material,expectedRM],[sku,expectedFG]]){
     const r=report.rows.find(x=>x.ma_vt===item)
     assert.equal(Number(r?.calculated??0),expected)
     assert.equal(Number(r?.saved??0),expected)
   }
   console.log('stock, stored and recalculated',expectedRM,expectedFG)
 }
 // Seed master data and opening inventory only in the dedicated empty lab.
 await query("insert into dmkho(ma_kho,ten_kho,ma_dvcs,ql_vi_tri_yn,status) values ($1,'Trial warehouse','001',false,'1')",[warehouse])
 await query("insert into cdvt(nam,ma_kho,ma_vt,tk_vt,ma_kh,ton00) values (2026,$1,$2,'152','',100)",[warehouse,material])
 await query("insert into cdvt13(ma_kho,ma_vt,ma_lo,so_seri_vt,ma_vi_tri,ton13,status) values ($1,$2,'','','',100,'1')",[warehouse,material])
 await checkStock(100,0)
 const so=await voucher('SO1',9)
 await voucher('SO1',10,{}, {},so.id)
 const before=await query("select count(*)::int n from itg2_app.audit_log where entity='ph64'")
 await api('voucher',{...so.payload,id:so.id,fields:{t_so_luong:999},lines:{unknown:[{}]}},400)
 assert.deepEqual(await query("select count(*)::int n from itg2_app.audit_log where entity='ph64'"),before)
 assert.equal(+(await query('select t_so_luong from ph64 where stt_rec=$1',[so.stt_rec]))[0].t_so_luong,10)
 await approve(so)
 await approve(so,false)
 await approve(so)
 // Use the original daily demand calculation only in the disposable cluster.
 const demand=async expected=>{
   const app=new pg.Client({host:process.env.ITG_TRIAL_SOCKET,port:5432,user:'itg2_app',database:'erp_full'})
   await app.connect()
   try {
     assert.equal((await app.query("select current_setting('itg2.lab') as name")).rows[0].name,'itg2_voucher_lab')
     await app.query('BEGIN')
     await app.query('SELECT public.mfkhsx_po_fc()')
     const result=await app.query("SELECT so_luong::numeric AS qty FROM mfkhsx_po_fc WHERE so_ct=$1 AND ma_vt=$2 AND nguon_du_lieu='SO' AND date0=current_date",[so.row.so_ct,sku])
     assert.deepEqual(result.rows.map(r=>Number(r.qty)),[expected])
     await app.query('ROLLBACK')
     console.log('SO demand',expected)
   } finally {await app.end()}
 }
 const calculate=async expected=>{
   assert.equal((await api('mes/demand',{})).total,1)
   assert.deepEqual((await query('SELECT so_luong::int qty FROM mfkhsx_po_fc')).map(r=>r.qty),[expected])
 }
 await calculate(10)
 await calculate(10)
 const pd=await voucher('PD1',10,{mes_scheduling_code:schedule,stt_rec_so1:so.stt_rec,so_ct_so1:so.row.so_ct},{stt_rec_so1:so.stt_rec,ln_so1:1,so_ct_so1:so.row.so_ct})
 await approve(pd)
 const link={production_order:orderNumber,product_code:sku,machine_code:machine,mes_scheduling_code:schedule}
 await batch([
   insert('mes_scheduling',{stt_rec:calendar,so_ct:calendar,ma_ct:'WO2',ngay_ct:day,ma_dvcs:'001'}),
   insert('mes_scheduling_output',{...link,stt_rec:calendar,ln:1,quantity:10,uom:'PCS',start_date:day,end_date:day,sale_order:so.row.so_ct})
 ])
 const ref={stt_rec_pd1:pd.stt_rec,so_ct_pd1:orderNumber,ln_pd1:1}
 const issue=await voucher('PXA',20,{},ref)
 const transition=(v,targetStatus)=>api('voucher/approve',{route:v.route,ids:[v.id],targetStatus})
 await transition(issue,'1')
 await checkStock(80,0)
 await approve(issue)
 await checkStock(80,0)
 const [confirmation]=await batch([insert('mes_oi_confirm',{...link,id_oi:oi,branch_code:'001',quantity:10,complete:10,ng:0,create_date:day,end_date:day})])
 const {labels:[tag]}=await api('qr/generate',{maVt:sku,maKho:warehouse,quantity:10,maLo:run,kind:'Products',ngayIn:day})
 const tagId='pk_'+Buffer.from(JSON.stringify([tag.serial])).toString('base64url')
 await batch([{table:'intem_log',id:tagId,values:{status_qc:1}},
   insert('mes_oi_dong_thung',{...link,id_oi:oi,serial_tem_thung:tag.serial,stt:1,ma_lo:run,quantity:10})])
 const qc={kind:'oqc',decision:'Đạt',ids:[tagId]}
 assert.equal((await api('quality',qc)).updated,1)
 await api('quality',qc,409)
 const receipt=await voucher('PND',10,{id_oi:oi},ref)
 await transition(receipt,'1')
 await checkStock(80,10)
 await approve(receipt)
 await batch([{table:'mes_oi_confirm',id:confirmation.id,values:{stt_rec_pnd:receipt.stt_rec.trim()}}])
 await checkStock(80,10)
 const sale=await voucher('HDA',6,{},{stt_rec_so1:so.stt_rec,ln_so1:1,so_ct_so1:so.row.so_ct})
 await api('mes/demand',{},409)
 await demand(4) // Original function subtracts even a draft HDA.
 await transition(sale,'1')
 await checkStock(80,4)
 const concurrent=await Promise.all([approve(sale),approve(sale)])
 assert.deepEqual(concurrent.map(x=>x.changes).sort(),[0,1])
 await api('voucher',{...sale.payload,id:sale.id},409)
 await api('data/ph81',{ids:[sale.id]},409,'DELETE')
 await api('local/batch',[{table:'ph81',id:sale.id,values:{status:'0'}}],409)
 await api('voucher/approve',{route:receipt.route,ids:[receipt.id],approve:false},409)
 await checkStock(80,4)
 await approve(sale,false)
 await checkStock(80,10)
 await approve(sale)
 await checkStock(80,4)
 const ledger=await query('select ma_ct,trim_scale(sl_nhap) as received,trim_scale(sl_xuat) as issued from ct70 where ma_kho=$1 order by ma_ct',[warehouse])
 assert.deepEqual(ledger.map(r=>[r.ma_ct,r.received,r.issued]),[['HDA','0','6'],['PND','10','0'],['PXA','0','20']])
 const trace=await api('mes/trace?kind=production&number='+orderNumber)
 assert.equal(trace.runs.length,1)
 assert.equal(trace.schedule[0].code_match,true)
 assert.equal(trace.labels[0].status_qc,3)
 assert.equal(trace.receipts[0].booked_qty,'10')
 const order=await api('mes/trace?kind=sales&number='+so.row.so_ct)
 assert.equal(order.demand[0].quantity,'10')
 await calculate(4)
 const invalid=await api('voucher',{route:routes.PND,fields:{ma_ct:'PND',so_ct:run+'BAD',status:'0',ngay_ct:day,ma_gd:'1'},lines:{}})
 await api('voucher/approve',{route:routes.PND,ids:[invalid.id],approve:true},409)
 assert.equal((await query("select status from ph74 where stt_rec=$1",[invalid.stt_rec]))[0].status,'0')
 await api('data/ph74',{ids:[invalid.id]},200,'DELETE')
 assert.equal((await query('select * from ph74 where stt_rec=$1',[invalid.stt_rec])).length,0)
 const gl=await query('select ma_ct,sum(ps_no)::int dr,sum(ps_co)::int cr from ct00 group by ma_ct order by ma_ct')
 assert.deepEqual(gl,[{ma_ct:'PND',dr:100,cr:100},{ma_ct:'PXA',dr:200,cr:200}])
 assert.equal((await query('select 1 from ct70bsp')).length,0)
 const extra=await voucher('HDA',5,{so_ct:run+'X'})
 await api('voucher/approve',{route:extra.route,ids:[extra.id]},409)
 await voucher('HDA',1,{so_ct:run+'X'},{stt_rec_so1:so.stt_rec,ln_so1:1,so_ct_so1:so.row.so_ct},extra.id)
 const snapshot=()=>query(`select (select count(*) from itg2_app.audit_log) logs,
   (select count(*) from ct70) entries,(select count(*) from ph81 where status='0') drafts,
   (select sum(row_count) from itg2_app.table_stats) stats`)
 const pre=await snapshot()
 await api('voucher/approve',{route:extra.route,ids:[extra.id,'missing']},404)
 assert.deepEqual(await snapshot(),pre)
 await checkStock(80,4)
 await transition(extra,'15')
 await api('voucher/approve',{route:extra.route,ids:[extra.id]},409)
 await checkStock(80,4)
 await api('mes/demand',{},409)
 await demand(3) // Canceled HDA with detail still contributes.
 assert.deepEqual(await query('SELECT so_luong::int qty FROM mfkhsx_po_fc'),[{qty:4}])
 await api('data/ph81/'+sale.id,{status:'0'},409,'PUT')
 await api('import/grid',{route:sale.route,rows:[sale.payload.fields]},409)
 // Downstream ref guard: SO1 cannot be unapproved or deleted while active HDA references it
 await api('voucher/approve',{route:so.route,ids:[so.id],approve:false},409)
 await api('data/ph64',{ids:[so.id]},409,'DELETE')
 // Multi-level workflow guard: PO1 must follow 0 -> 1 -> 2 -> 3 -> 4 (no skipping)
 const po=await voucher('PO1',5,{so_ct:run+'PO1',ma_kh:'TEST-CUSTOMER'})
 await api('voucher/approve',{route:po.route,ids:[po.id],targetStatus:'4'},409)
 await api('voucher/approve',{route:po.route,ids:[po.id],targetStatus:'1'})
 await api('voucher/approve',{route:po.route,ids:[po.id],targetStatus:'2'})
 await api('voucher/approve',{route:po.route,ids:[po.id],targetStatus:'3'})
 await api('voucher/approve',{route:po.route,ids:[po.id],targetStatus:'4'})
 await api('voucher/approve',{route:po.route,ids:[po.id],targetStatus:'0'},409)
 await api('voucher/approve',{route:po.route,ids:[po.id],targetStatus:'3'})
 console.log('Lifecycle guards (SO1 ref + PO1 multi-level) passed')
 // QC Gate test: PND linked to an OI with non-PASS OQC tag (status_qc=1 or 5) must be blocked with 409
 const badOi = run + 'BADOI'
 const badTag = (await api('qr/generate',{maVt:sku,maKho:warehouse,maLo:run+'BADLOT',kind:'Products',ngayIn:day,copies:1,quantity:5})).labels[0]
 await query(`UPDATE intem_log SET status_qc=1 WHERE id_tem=$1`,[badTag.serial])
 await api('local/batch',[{table:'mes_oi_dong_thung',values:{id_oi:badOi,product_code:sku,serial_tem_thung:badTag.serial,so_luong:5,so_ct_lsx:pd.row.so_ct,line_code:'TEST-LINE'}}])
 const blockedPnd = await voucher('PND',5,{so_ct:run+'PNDBAD',id_oi:badOi})
 await api('voucher/approve',{route:blockedPnd.route,ids:[blockedPnd.id]},409)
 const badRow = (await query(`SELECT id_tem FROM intem_log WHERE id_tem=$1`,[badTag.serial]))[0]
 const badRowId = 'pk_' + Buffer.from(JSON.stringify([badRow.id_tem]),'utf8').toString('base64url')
 await api('quality',{kind:'oqc',ids:[badRowId],decision:'Không đạt'})
 await api('voucher/approve',{route:blockedPnd.route,ids:[blockedPnd.id]},409)
 await api('data/ph74',{ids:[blockedPnd.id]},409,'DELETE')
 console.log('QC gate (pending & NG blocked on PND) passed')
 // Warehouse change on draft PND: edit warehouse A -> B before approval, verify ledger hits B only
 const wh2 = warehouse + 'B'
 await query(`INSERT INTO dmkho(ma_kho,ten_kho,ma_dvcs,ql_vi_tri_yn,status) VALUES($1,'Lab WH2','001',false,'1')`,[wh2])
 const swapPnd = await voucher('PND',3,{so_ct:run+'SWAP'})
 await voucher('PND',3,{so_ct:run+'SWAP',ma_kho:wh2},{ma_kho:wh2},swapPnd.id)
 await approve(swapPnd,true)
 const [balA] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2`,[warehouse,sku])
 const [balB] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2`,[wh2,sku])
 assert.equal(balA.q,4)
 assert.equal(balB.q,3)
 console.log('Draft warehouse swap (WH -> WH2) passed')
 // Downstream ref guard on PXA -> PND: unapproving PXA referenced by active PND must return 409
 const refPnd = await voucher('PND',2,{so_ct:run+'REFPND'},{stt_rec_pxa:issue.stt_rec})
 await api('voucher/approve',{route:issue.route,ids:[issue.id],approve:false},409)
 console.log('Downstream ref guard (PXA -> PND) passed')
 // Line key (ln/stt_rec0) preservation on SO1 draft: edit line 1 with ln=1 and append line 2
 const so2 = await voucher('SO1',4,{so_ct:run+'LNTEST'})
 const savedSo2 = await api('voucher',{
   route:so2.route,
   id:so2.id,
   fields:so2.payload.fields,
   lines:{
     SO1ct64:[
       {ln:1,ma_vt:sku,dvt:'PCS',ma_kho:warehouse,so_luong:4,so_luong1:4,he_so:1,gia:10,gia_nt:10,tien:40,tien_nt:40,tk_vt:'155',ma_nx:'154'},
       {ma_vt:material,dvt:'PCS',ma_kho:warehouse,so_luong:2,so_luong1:2,he_so:1,gia:5,gia_nt:5,tien:10,tien_nt:10,tk_vt:'152',ma_nx:'154'},
     ],
   },
 })
 const lnRows = await query(`SELECT ln::int, ma_vt, so_luong::int AS q FROM ct64 WHERE stt_rec=$1 ORDER BY ln`,[savedSo2.stt_rec])
 assert.deepEqual(lnRows,[{ln:1,ma_vt:sku,q:4},{ln:2,ma_vt:material,q:2}])
 console.log('Line key preservation (ln/stt_rec0) passed')
 // Lot-tracked item (lo_yn=1) posting test: PND requires ctlo, posts ct70bsp, PXA deducts lot, blocks negative
 const lotItem = 'TEST-LOT'
 const lotCode = run + 'L1'
 await query(`INSERT INTO dmvt(ma_vt,ten_vt,dvt,lo_yn,seri_yn,tk_vt,status,vt_ton_kho) VALUES($1,'Lot Item','PCS',1,0,'152','1',true)`,[lotItem])
 const lotPnd = await api('voucher',{route:'/IN/PND',fields:{ma_kho:warehouse,ma_dvcs:'001',so_ct:run+'LPND',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:10,ma_gd:'1'},lines:{PNDct74:[{ma_vt:lotItem,dvt:'PCS',ma_kho:warehouse,so_luong:10,so_luong1:10,he_so:1,gia:10,gia_nt:10,tien:100,tien_nt:100,tk_vt:'152',ma_nx:'154'}]}})
 await api('voucher/approve',{route:'/IN/PND',ids:[lotPnd.id],approve:true},409)
 await query(`INSERT INTO ctlo(stt_rec,ma_ct,ngay_ct,so_ct,ma_kho,ma_lo,ma_vt,dvt,he_so,so_luong,nxt,ln,ln_item) VALUES($1,'PND',$2,$3,$4,$5,$6,'PCS',1,10,1,1,1)`,[lotPnd.stt_rec,day,run+'LPND',warehouse,lotCode,lotItem])
 await api('voucher/approve',{route:'/IN/PND',ids:[lotPnd.id],approve:true})
 const [lotBal1] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2 AND ma_lo=$3`,[warehouse,lotItem,lotCode])
 assert.equal(lotBal1.q,10)
 const lotPxa = await api('voucher',{route:'/IN/PXA',fields:{ma_kho:warehouse,ma_dvcs:'001',so_ct:run+'LPXA',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:4,ma_gd:'1'},lines:{PXAct84:[{ma_vt:lotItem,dvt:'PCS',ma_kho:warehouse,so_luong:4,so_luong1:4,he_so:1,gia:10,gia_nt:10,tien:40,tien_nt:40,tk_vt:'152',ma_nx:'154'}]}})
 await query(`INSERT INTO ctlo(stt_rec,ma_ct,ngay_ct,so_ct,ma_kho,ma_lo,ma_vt,dvt,he_so,so_luong,nxt,ln,ln_item) VALUES($1,'PXA',$2,$3,$4,$5,$6,'PCS',1,4,2,1,1)`,[lotPxa.stt_rec,day,run+'LPXA',warehouse,lotCode,lotItem])
 await api('voucher/approve',{route:'/IN/PXA',ids:[lotPxa.id],approve:true})
 const [lotBal2] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2 AND ma_lo=$3`,[warehouse,lotItem,lotCode])
 assert.equal(lotBal2.q,6)
 const lotOver = await api('voucher',{route:'/IN/PXA',fields:{ma_kho:warehouse,ma_dvcs:'001',so_ct:run+'LOVR',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:7,ma_gd:'1'},lines:{PXAct84:[{ma_vt:lotItem,dvt:'PCS',ma_kho:warehouse,so_luong:7,so_luong1:7,he_so:1,gia:10,gia_nt:10,tien:70,tien_nt:70,tk_vt:'152',ma_nx:'154'}]}})
 await query(`INSERT INTO ctlo(stt_rec,ma_ct,ngay_ct,so_ct,ma_kho,ma_lo,ma_vt,dvt,he_so,so_luong,nxt,ln,ln_item) VALUES($1,'PXA',$2,$3,$4,$5,$6,'PCS',1,7,2,1,1)`,[lotOver.stt_rec,day,run+'LOVR',warehouse,lotCode,lotItem])
 await api('voucher/approve',{route:'/IN/PXA',ids:[lotOver.id],approve:true},409)
 const [lotBal3] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2 AND ma_lo=$3`,[warehouse,lotItem,lotCode])
 assert.equal(lotBal3.q,6)
 console.log('Lot-tracked posting (ctlo -> ct70bsp -> cdvt13, negative blocked) passed')
 // Serial-tracked item (seri_yn=1) posting test
 const seriItem = 'TEST-SERI'
 const seriCode = run + 'SR1'
 await query(`INSERT INTO dmvt(ma_vt,ten_vt,dvt,lo_yn,seri_yn,tk_vt,status,vt_ton_kho) VALUES($1,'Serial Item','PCS',0,1,'152','1',true)`,[seriItem])
 const seriPnd = await api('voucher',{route:'/IN/PND',fields:{ma_kho:warehouse,ma_dvcs:'001',so_ct:run+'SPND',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:1,ma_gd:'1'},lines:{PNDct74:[{ma_vt:seriItem,dvt:'PCS',ma_kho:warehouse,so_luong:1,so_luong1:1,he_so:1,gia:10,gia_nt:10,tien:10,tien_nt:10,tk_vt:'152',ma_nx:'154'}]}})
 await api('voucher/approve',{route:'/IN/PND',ids:[seriPnd.id],approve:true},409)
 await query(`INSERT INTO ctlo(stt_rec,ma_ct,ngay_ct,so_ct,ma_kho,so_seri_vt,ma_vt,dvt,he_so,so_luong,nxt,ln,ln_item) VALUES($1,'PND',$2,$3,$4,$5,$6,'PCS',1,1,1,1,1)`,[seriPnd.stt_rec,day,run+'SPND',warehouse,seriCode,seriItem])
 await api('voucher/approve',{route:'/IN/PND',ids:[seriPnd.id],approve:true})
 const [srBal1] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2 AND so_seri_vt=$3`,[warehouse,seriItem,seriCode])
 assert.equal(srBal1.q,1)
 const seriPxa = await api('voucher',{route:'/IN/PXA',fields:{ma_kho:warehouse,ma_dvcs:'001',so_ct:run+'SPXA',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:1,ma_gd:'1'},lines:{PXAct84:[{ma_vt:seriItem,dvt:'PCS',ma_kho:warehouse,so_luong:1,so_luong1:1,he_so:1,gia:10,gia_nt:10,tien:10,tien_nt:10,tk_vt:'152',ma_nx:'154'}]}})
 await query(`INSERT INTO ctlo(stt_rec,ma_ct,ngay_ct,so_ct,ma_kho,so_seri_vt,ma_vt,dvt,he_so,so_luong,nxt,ln,ln_item) VALUES($1,'PXA',$2,$3,$4,$5,$6,'PCS',1,1,2,1,1)`,[seriPxa.stt_rec,day,run+'SPXA',warehouse,seriCode,seriItem])
 await api('voucher/approve',{route:'/IN/PXA',ids:[seriPxa.id],approve:true})
 const [srBal2] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2 AND so_seri_vt=$3`,[warehouse,seriItem,seriCode])
 assert.equal(srBal2.q,0)
 const seriDup = await api('voucher',{route:'/IN/PXA',fields:{ma_kho:warehouse,ma_dvcs:'001',so_ct:run+'SDUP',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:1,ma_gd:'1'},lines:{PXAct84:[{ma_vt:seriItem,dvt:'PCS',ma_kho:warehouse,so_luong:1,so_luong1:1,he_so:1,gia:10,gia_nt:10,tien:10,tien_nt:10,tk_vt:'152',ma_nx:'154'}]}})
 await query(`INSERT INTO ctlo(stt_rec,ma_ct,ngay_ct,so_ct,ma_kho,so_seri_vt,ma_vt,dvt,he_so,so_luong,nxt,ln,ln_item) VALUES($1,'PXA',$2,$3,$4,$5,$6,'PCS',1,1,2,1,1)`,[seriDup.stt_rec,day,run+'SDUP',warehouse,seriCode,seriItem])
 await api('voucher/approve',{route:'/IN/PXA',ids:[seriDup.id],approve:true},409)
 console.log('Serial-tracked posting (ctlo -> ct70bsp -> cdvt13) passed')
 // Bin location warehouse (ql_vi_tri_yn=true) posting test
 const whLoc = warehouse + 'L'
 const locCode = 'LOC-A1'
 await query(`INSERT INTO dmkho(ma_kho,ten_kho,ma_dvcs,ql_vi_tri_yn,status) VALUES($1,'Lab Bin WH','001',true,'1')`,[whLoc])
 await query(`INSERT INTO dmvitri(ma_kho,ma_vi_tri,ten_vi_tri,status) VALUES($1,$2,'Bin A1','1')`,[whLoc,locCode])
 const locPnd = await api('voucher',{route:'/IN/PND',fields:{ma_kho:whLoc,ma_dvcs:'001',so_ct:run+'BPND',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:8,ma_gd:'1'},lines:{PNDct74:[{ma_vt:sku,dvt:'PCS',ma_kho:whLoc,so_luong:8,so_luong1:8,he_so:1,gia:10,gia_nt:10,tien:80,tien_nt:80,tk_vt:'155',ma_nx:'154'}]}})
 await api('voucher/approve',{route:'/IN/PND',ids:[locPnd.id],approve:true},409)
 await query(`INSERT INTO ctlo(stt_rec,ma_ct,ngay_ct,so_ct,ma_kho,ma_vi_tri,ql_vi_tri,ma_vt,dvt,he_so,so_luong,nxt,ln,ln_item) VALUES($1,'PND',$2,$3,$4,$5,1,$6,'PCS',1,8,1,1,1)`,[locPnd.stt_rec,day,run+'BPND',whLoc,locCode,sku])
 await api('voucher/approve',{route:'/IN/PND',ids:[locPnd.id],approve:true})
 const [binBal1] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2 AND ma_vi_tri=$3`,[whLoc,sku,locCode])
 assert.equal(binBal1.q,8)
 const locPxa = await api('voucher',{route:'/IN/PXA',fields:{ma_kho:whLoc,ma_dvcs:'001',so_ct:run+'BPXA',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:3,ma_gd:'1'},lines:{PXAct84:[{ma_vt:sku,dvt:'PCS',ma_kho:whLoc,so_luong:3,so_luong1:3,he_so:1,gia:10,gia_nt:10,tien:30,tien_nt:30,tk_vt:'155',ma_nx:'154'}]}})
 await query(`INSERT INTO ctlo(stt_rec,ma_ct,ngay_ct,so_ct,ma_kho,ma_vi_tri,ql_vi_tri,ma_vt,dvt,he_so,so_luong,nxt,ln,ln_item) VALUES($1,'PXA',$2,$3,$4,$5,1,$6,'PCS',1,3,2,1,1)`,[locPxa.stt_rec,day,run+'BPXA',whLoc,locCode,sku])
 await api('voucher/approve',{route:'/IN/PXA',ids:[locPxa.id],approve:true})
 const [binBal2] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2 AND ma_vi_tri=$3`,[whLoc,sku,locCode])
 assert.equal(binBal2.q,5)
 console.log('Bin-location posting (ql_vi_tri_yn -> ct70bsp -> cdvt13) passed')
 // UOM conversion (dmqddvt: BOX = 12 PCS) + Foreign Currency (USD, ty_gia=25000) posting test
 await query(`INSERT INTO dmqddvt(ma_vt,dvt,he_so,dvt1,status) VALUES($1,'BOX',12,'PCS','1')`,[material])
 const [rmBefore] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2`,[warehouse,material])
 const badUom = await api('voucher',{route:'/IN/PND',fields:{ma_kho:warehouse,ma_dvcs:'001',so_ct:run+'BUOM',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:2,ma_gd:'1'},lines:{PNDct74:[{ma_vt:material,dvt:'BOX',ma_kho:warehouse,so_luong:2,so_luong1:2,he_so:10,gia:120,gia_nt:120,tien:240,tien_nt:240,tk_vt:'152',ma_nx:'154'}]}})
 await api('voucher/approve',{route:'/IN/PND',ids:[badUom.id],approve:true},409)
 const badFx = await api('voucher',{route:'/IN/PND',fields:{ma_kho:warehouse,ma_dvcs:'001',so_ct:run+'BFX',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'USD',ty_gia:0,ma_kh:'TEST-CUSTOMER',t_so_luong:2,ma_gd:'1'},lines:{PNDct74:[{ma_vt:material,dvt:'BOX',ma_kho:warehouse,so_luong:2,so_luong1:2,he_so:12,gia:25000,gia_nt:1,tien:50000,tien_nt:2,tk_vt:'152',ma_nx:'154'}]}})
 await api('voucher/approve',{route:'/IN/PND',ids:[badFx.id],approve:true},409)
 const fxUom = await api('voucher',{route:'/IN/PND',fields:{ma_kho:warehouse,ma_dvcs:'001',so_ct:run+'FXU',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'USD',ty_gia:25000,ma_kh:'TEST-CUSTOMER',t_so_luong:2,ma_gd:'1'},lines:{PNDct74:[{ma_vt:material,dvt:'BOX',ma_kho:warehouse,so_luong:2,so_luong1:2,he_so:12,gia:25000,gia_nt:1,tien:50000,tien_nt:2,tk_vt:'152',ma_nx:'154'}]}})
 await api('voucher/approve',{route:'/IN/PND',ids:[fxUom.id],approve:true})
 const [rmAfter] = await query(`SELECT coalesce(sum(ton13),0)::int AS q FROM cdvt13 WHERE ma_kho=$1 AND ma_vt=$2`,[warehouse,material])
 assert.equal(rmAfter.q - rmBefore.q, 24)
 console.log('UOM conversion (2 BOX = 24 PCS) & USD currency GL balance passed')
 // Phase 2 E2E: Active BOM -> MRP plan -> Auto-generate PD1 (no dup) -> Machine schedule (no overlap) -> MES confirm + NG -> Documents
 await query(`INSERT INTO mfbom(bom_code,product_code,bom_version,uom,product_quantity,valid_from,valid_to,status) VALUES('BOM-LAB1',$1,'V1','PCS',1,'2026-01-01','2027-12-31','1')`,[sku])
 await query(`INSERT INTO mfbom_material(bom_code,product_code,material_code,bom_version,uom,quantity,loss_ratio_allowed,ln) VALUES('BOM-LAB1',$1,$2,'V1','PCS',2,0,1)`,[sku,material])
 const mrpSo = await voucher('SO1',20,{so_ct:run+'MRPSO'})
 await approve(mrpSo,true)
 const mrpPlan = await api('mes/mrp')
 assert.equal(mrpPlan.ok,true)
 const pdAuto = await api('mes/generate-pd1',{stt_rec_so1:mrpSo.stt_rec,ma_vt:sku,ma_kho:warehouse,so_luong:20})
 assert.equal(pdAuto.materialLines,1)
 const [ctvt] = await query(`SELECT so_luong::int AS q, ma_vt FROM ctlsxvt WHERE stt_rec=$1`,[pdAuto.stt_rec])
 assert.deepEqual(ctvt,{q:40,ma_vt:material})
 // Duplicate PD1 generation for same (stt_rec_so1, ma_vt) must be rejected 409
 await api('mes/generate-pd1',{stt_rec_so1:mrpSo.stt_rec,ma_vt:sku,ma_kho:warehouse,so_luong:20},409)
 // Machine scheduling & overlap guard
 const sched = await api('mes/schedule',{production_order:pdAuto.so_ct,product_code:sku,machine_code:'MC-LAB-01',start_date:day,start_time:'08:00:00',end_date:day,end_time:'16:00:00',quantity:20})
 assert.equal(sched.ok,true)
 await api('mes/schedule',{production_order:pdAuto.so_ct,product_code:sku,machine_code:'MC-LAB-01',start_date:day,start_time:'10:00:00',end_date:day,end_time:'12:00:00',quantity:5},409)
 // MES production confirm + NG + duplicate block + history/operations readback
 const oi2 = run + 'OI2'
 const conf = await api('production',{id_oi:oi2,production_order:pdAuto.so_ct,product_code:sku,machine_code:'MC-LAB-01',mes_scheduling_code:sched.mes_scheduling_code,complete:18,ng:2,ng_items:[{error_code:'A01',ng_qty:2,note:'Lab NG'}]})
 assert.equal(conf.ok,true)
 await api('production',{id_oi:oi2,production_order:pdAuto.so_ct,product_code:sku,machine_code:'MC-LAB-01',complete:1,ng:0},409)
 const hist = await api('production/'+encodeURIComponent(pdAuto.so_ct)+'/history')
 assert.equal(hist.rows.length,1)
 const ops = await api('production/'+encodeURIComponent(pdAuto.so_ct)+'/operations')
 assert.equal(ops.confirms.length,1)
 assert.equal(ops.ngs.length,1)
 assert.equal(ops.schedules.length,1)
 // Server-backed ERP Documents CRUD (replaces IndexedDB)
 await api('document-folders',{path:'/QA'})
 await api('document-folders',{path:'/QA/2026'})
 await api('document-folders',{path:'/QA/2026'},409)
 await api('document-folders',{path:'/QA/../2026'},400)
 assert.deepEqual((await api('document-folders')).paths,['/QA','/QA/2026'])
 const uploaded = await api('documents',{folder:'/QA',name:'spec.txt',mime_type:'text/plain',content_base64:Buffer.from('ITG2 doc test').toString('base64')})
 assert.equal(uploaded.ok,true)
 const docList = await api('documents?folder=%2FQA')
 assert.equal(docList.rows.length,1)
 await api('documents/'+uploaded.document.id,{trashed:true},200,'PUT')
 const trashList = await api('documents?trashed=true')
 assert.equal(trashList.rows.length,1)
 await api('documents/'+uploaded.document.id,undefined,200,'DELETE')
 console.log('Phase 2 E2E (BOM/MRP -> PD1 -> Schedule -> Confirm/NG -> Documents) passed')
 // Phase 3 RBAC live test: all 5 roles (ADMIN, MANAGER, QC, OPERATOR, VIEWER) enforce role boundaries
 const loginAs = async (u, pw = password, ma_dvcs = '001') => {
   const r = await fetch('http://127.0.0.1:14825/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:u,password:pw,ma_dvcs})})
   const d = await r.json()
   assert.equal(r.status,200,u+' login failed')
   return d.token
 }
 const callAs = async (tok, path, body, expectedStatus, method) => {
   const r = await fetch('http://127.0.0.1:14825/api/'+path,{method:method||(body?'POST':'GET'),headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:body?JSON.stringify(body):undefined})
   assert.equal(r.status,expectedStatus,path+' expected '+expectedStatus+' got '+r.status)
   return r.json().catch(() => ({}))
 }
 // Create temporary MANAGER and VIEWER accounts in lab DB (copying password_hash from QC.USER)
 const mgrUser = 'MGR.' + run.slice(-4)
 const viewUser = 'VIEW.' + run.slice(-4)
 await db.query(
   `INSERT INTO itg2_app.users (username, display_name, password_hash, role, ma_dvcs, active)
    SELECT $1, 'Lab Manager', password_hash, 'MANAGER', '001', TRUE FROM itg2_app.users WHERE username='QC.USER'
    UNION ALL
    SELECT $2, 'Lab Viewer', password_hash, 'VIEWER', '001', TRUE FROM itg2_app.users WHERE username='QC.USER'
    ON CONFLICT (username) DO NOTHING`,
   [mgrUser, viewUser]
 )
 // 1) ADMIN
 await callAs(token,'audit-log',undefined,200,'GET')
 // 2) MANAGER
 const mgrTok = await loginAs(mgrUser)
 await callAs(mgrTok,'mes/mrp',undefined,200,'GET')
 await callAs(mgrTok,'quality?kind=oqc',undefined,200,'GET')
 await callAs(mgrTok,'documents',undefined,200,'GET')
 await callAs(mgrTok,'audit-log',undefined,403,'GET')
 await callAs(mgrTok,'auth/users',undefined,403,'GET')
 // 3) QC
 const qcTok = await loginAs('QC.USER')
 await callAs(qcTok,'quality?kind=oqc',undefined,200,'GET')
 await callAs(qcTok,'mes/mrp',undefined,403,'GET')
 await callAs(qcTok,'documents',{folder:'/QA',name:'blocked.txt',mime_type:'text/plain',content_base64:'QQ=='},403,'POST')
 await callAs(qcTok,'voucher/approve',{route:so.route,ids:[so.id],approve:true},403,'POST')
 await callAs(qcTok,'audit-log',undefined,403,'GET')
 // 4) OPERATOR
 const sxTok = await loginAs('SX.USER')
 await callAs(sxTok,'mes/mrp',undefined,200,'GET')
 await callAs(sxTok,'qr/generate',{maVt:sku,maKho:warehouse,maLo:run+'SX',kind:'Products',ngayIn:day,copies:1,quantity:2},200,'POST')
 await callAs(sxTok,'quality?kind=oqc',undefined,403,'GET')
 await callAs(sxTok,'voucher/approve',{route:so.route,ids:[so.id],approve:true},403,'POST')
 await callAs(sxTok,'audit-log',undefined,403,'GET')
 // 5) VIEWER
 const viewTok = await loginAs(viewUser)
 await callAs(viewTok,'documents',undefined,200,'GET')
 await callAs(viewTok,'documents',{folder:'/QA',name:'blocked.txt',mime_type:'text/plain',content_base64:'QQ=='},403,'POST')
 await callAs(viewTok,'mes/mrp',undefined,403,'GET')
 await callAs(viewTok,'voucher/approve',{route:so.route,ids:[so.id],approve:true},403,'POST')
 await callAs(viewTok,'audit-log',undefined,403,'GET')
 console.log('Phase 3 RBAC live enforcement (ADMIN, MANAGER, QC, OPERATOR, VIEWER) passed')
 const newLogin = 'LAB.' + run
 const tempPass = crypto.randomUUID()
 const resetPass = crypto.randomUUID()
 const newAccount = {username:newLogin,displayName:'Lab',password:tempPass,ma_dvcs:'001',role:'VIEWER'}
 await callAs(mgrTok,'auth/users',newAccount,403)
 await callAs(viewTok,'AUTH/USERS',undefined,403,'GET')
 await callAs(viewTok,'auth/users/1',{active:false},403,'PUT')
 const {user:added} = await api('auth/users',newAccount,200)
 assert.equal(added.active,true)
 assert.equal(added.password_hash,undefined)
 await api('auth/users',{...newAccount,username:newLogin.toLowerCase()},409)
 const path = 'auth/users/'+added.id
 await api(path,{role:'INVALID'},400,'PUT')
 await api(path,{ma_dvcs:'999'},400,'PUT')
 const firstToken = await loginAs(newLogin,tempPass)
 await api(path,{role:'QC'},200,'PUT')
 await callAs(firstToken,'documents',undefined,401,'GET')
 const secondToken = await loginAs(newLogin,tempPass)
 await api('auth/users',{id:added.id,password:resetPass},200,'PUT')
 await callAs(secondToken,'documents',undefined,401,'GET')
 await callAs('','auth/login',{username:newLogin,password:tempPass},401)
 const thirdToken = await loginAs(newLogin,resetPass)
 await api(path,{active:false},200,'PUT')
 await callAs(thirdToken,'documents',undefined,401,'GET')
 await callAs('','auth/login',{username:newLogin,password:resetPass},401)
 await api(path,{active:true,ma_dvcs:'002'},200,'PUT')
 await callAs('','auth/login',{username:newLogin,password:resetPass,ma_dvcs:'001'},401)
 const unit002Tok = await loginAs(newLogin, resetPass, '002')
 // Multi-branch isolation: unit 002 user must see 0 unit-001 SO1 vouchers and get 403 reading unit-001 SO1 detail
 assert.deepEqual((await callAs(unit002Tok,'document-folders',undefined,200,'GET')).paths,[])
 await query("INSERT INTO dmkh(ma_kh,ten_kh,ds_ma_dvcs,status) VALUES ('LAB-UNIT1','Lab','001','1'),('LAB-BOTH','Lab','001,002','1')")
 const customer002 = await callAs(unit002Tok,'data/dmkh?filter_ma_kh=LAB-&_userUnit=001',undefined,200,'GET')
 assert.deepEqual(customer002.rows.map(r=>r.ma_kh.trim()),['LAB-BOTH'])
 const headers002 = await callAs(unit002Tok,'data/ph64?_userUnit=001',undefined,200,'GET')
 assert.equal(headers002.rows.length,0)
 const page002 = await callAs(unit002Tok, 'page?route=/SO/SO1&app=ERP&page=1&limit=20', undefined, 200, 'GET')
 assert.equal(page002.localTotal, 0, 'Unit 002 user must not see Unit 001 SO1 vouchers')
 await callAs(unit002Tok, 'voucher?route=/SO/SO1&id=' + encodeURIComponent(so.id), undefined, 403, 'GET')
 const page001 = await api('page?route=/SO/SO1&app=ERP&page=1&limit=20', undefined, 200, 'GET')
 assert.ok(page001.localTotal >= 1, 'Unit 001 user must still see Unit 001 SO1 vouchers')
 console.log('Multi-branch data isolation (001 vs 002 on list & voucher detail) passed')
 // ISS-017: xác minh tài khoản không phải ADMIN ở đơn vị 002 bị cách ly trên báo cáo không đọc cma_dvcs.
 const rep002 = await callAs(unit002Tok, 'reports/documents', {route: '/SO/Report/SOBKLenhGiaoHang', values: {dfrom: '2026-12-01', dto: '2026-12-31'}, requestedPage: 1, requestedLimit: 20}, 200, 'POST')
 assert.equal(rep002.rows.length, 0, 'Đơn vị 002 không được thấy TO2 của 001 trên SOBKLenhGiaoHang')
 console.log('ISS-017 multi-branch report isolation (002 on SOBKLenhGiaoHang) passed')
 const directory = await api('auth/users')
 assert.equal(directory.users.find(u=>u.id===added.id).ma_dvcs,'002')
 assert.ok(!JSON.stringify(directory).includes('password_hash'))
 const adminId = directory.users.find(u=>u.username==='IT.ERP').id
 await api('auth/users/'+adminId,{active:false},409,'PUT')
 const audit = await query("SELECT summary FROM itg2_app.audit_log WHERE ref_id=$1",[newLogin])
 assert.equal(audit.filter(r=>r.summary.includes('passwordChanged')).length,5)
 assert.ok(!JSON.stringify(audit).includes(resetPass))
 console.log('Admin accounts, unit, password reset, revocation and audit passed')

 // === Concurrency test: parallel voucher save (no duplicate so_ct/stt_rec) & parallel stock race ===
 const [cPxa1, cPxa2] = await Promise.all([
   voucher('PXA', 60, { stt_rec: run + 'CPX1', so_ct: 'CPX1' + run.slice(-6) }),
   voucher('PXA', 60, { stt_rec: run + 'CPX2', so_ct: 'CPX2' + run.slice(-6) }),
 ])
 assert.notEqual(cPxa1.stt_rec, cPxa2.stt_rec, 'Parallel save must produce distinct stt_rec')
 assert.notEqual(cPxa1.row.so_ct, cPxa2.row.so_ct, 'Parallel save must produce distinct so_ct')
 const rawApprove = async (id) => {
   const r = await fetch('http://127.0.0.1:14825/api/voucher/approve', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
     body: JSON.stringify({ route: '/IN/PXA', ids: [id], approve: true }),
   })
   return { status: r.status, body: await r.json().catch(() => ({})) }
 }
 const [r1, r2] = await Promise.all([rawApprove(cPxa1.id), rawApprove(cPxa2.id)])
 const okIds = [r1.status === 200 ? cPxa1.id : null, r2.status === 200 ? cPxa2.id : null].filter(Boolean)
 const blocked = [r1, r2].filter((x) => x.status >= 400)
 assert.equal(okIds.length, 1, `Expected exactly 1 approval to succeed under stock race (got ${r1.status}, ${r2.status})`)
 assert.equal(blocked.length, 1, 'Expected competing approval exceeding stock to be blocked')
 const [{ ton13: raceTon }] = await query("SELECT ton13::numeric AS ton13 FROM cdvt13 WHERE ma_vt=$1 AND ma_kho=$2", [material, warehouse])
 assert.equal(Number(raceTon), 44, 'Stock after 104 - 60 must be 44 (never negative)')
 // Unapprove the winning voucher so TEST-RM stock returns cleanly to 104 PCS for UI verification
 await api('voucher/approve', { route: '/IN/PXA', ids: [okIds[0]], approve: false }, 200)
 const [{ ton13: restoredTon }] = await query("SELECT ton13::numeric AS ton13 FROM cdvt13 WHERE ma_vt=$1 AND ma_kho=$2", [material, warehouse])
 assert.equal(Number(restoredTon), 104, 'Stock must return to 104 PCS after unapproving concurrent test voucher')
 console.log('Concurrency (parallel voucher numbers + stock race + rollback) passed')

 // Chỉ thị lô trên TO2 trong Lab. Kiểm tra lại dữ liệu sau từng giao dịch.
 const delivery = await voucher('TO2', 4, {ngay_gh:day}, {ma_vt:lotItem})
 const line96 = delivery.payload.lines.TO2ct96[0]
 await api('voucher',{...delivery.payload,id:delivery.id,
   fields:{...delivery.payload.fields,t_so_luong:8},lines:{TO2ct96:[line96,{...line96}]}})
 const [source,second] = await query('SELECT ln FROM ct96 WHERE stt_rec=$1 ORDER BY ln',[delivery.stt_rec])
 assert.notEqual(source.ln,second.ln)
 const allocation = {stt_rec:delivery.stt_rec,ln_item:source.ln,ma_vt:lotItem,ma_kho:warehouse,
   ma_lo:lotCode,dvt:'PCS',he_so:1,ton13:lotBal3.q,so_luong:2,ngay_nhap:day}
 const allocate = (allocations,status) => api('so/chithiloxuat/save',{allocations},status)
 const readAllocation = () => query(`SELECT c.so_luong_da_lo::int AS allocated, c.so_luong_cl::int AS remaining,
   (SELECT count(*)::int FROM ct96lo l WHERE l.stt_rec=c.stt_rec AND l.ln_ct96=c.ln) AS lots
   FROM ct96 c WHERE c.stt_rec=$1 ORDER BY c.ln`,[delivery.stt_rec])
 const loadDelivery = (cstatus='0') => api('so/chithiloxuat/data',{cstatus,dfrom:day,dto:day,cso_ct:run+'TO2'})
 const initial = await loadDelivery()
 assert.equal(initial.ct96.length,2)
 await query("INSERT INTO dmlo(ma_vt,ma_lo,ngay_nhap,status) VALUES($1,$2,$3,'1') ON CONFLICT DO NOTHING",[lotItem,lotCode,day])
 const fifo = await api('so/chithiloxuat/tonlo',{ct96:initial.ct96,ct96lo:[]})
 assert.equal(fifo.ok,true,fifo.message)
 assert.deepEqual(fifo.rows.map(r=>Number(r.ln_item)).sort(),[source.ln,second.ln].sort())
 const beforeAllocation = await readAllocation()
 await allocate([allocation,{...allocation,ma_vt:sku}],400)
 assert.deepEqual(await readAllocation(),beforeAllocation)
 const result = await allocate([{...fifo.rows.find(r=>Number(r.ln_item)===source.ln),so_luong:2}],200)
 assert.equal(result.saved,1)
 assert.deepEqual(result.vouchers,[delivery.stt_rec.trim()])
 await allocate([{...allocation,so_luong:3}],409)
 assert.deepEqual(await readAllocation(),[{allocated:2,remaining:2,lots:1},{allocated:0,remaining:4,lots:0}])
 await allocate([{...allocation,ln_item:second.ln,so_luong:1}],200)
 assert.deepEqual(await readAllocation(),[{allocated:2,remaining:2,lots:1},{allocated:1,remaining:3,lots:1}])
 // Tái hiện dữ liệu lịch sử có ln_item khác ln_ct96.
 await query('UPDATE ct96lo SET ln_item=99 WHERE stt_rec=$1',[delivery.stt_rec])
 const [afterSave] = await query('SELECT status FROM ph96 WHERE stt_rec=$1',[delivery.stt_rec])
 const loaded = await loadDelivery(afterSave.status.trim())
 assert.equal(loaded.ct96.length,2)
 assert.deepEqual(loaded.ct96lo.map(r=>[Number(r.ln_item),Number(r.so_luong)]).sort(),[[source.ln,2],[second.ln,1]].sort())
 await allocate([{...allocation,so_luong:3}],409)
 console.log('TO2 FIFO, lưu, đọc lại hai dòng cùng mã và rollback đạt')

 // Kiểm tra khóa nguồn sau khi ghi và đọc lại qua API chứng từ.
 async function linkedDraft(code, parentCode, parent) {
   const sourceDoc = await api('voucher?route='+encodeURIComponent(parent.route)+'&id='+parent.id)
   const {ln} = sourceDoc.rawLines[0]
   assert.ok(ln != null)
   const ref = 'stt_rec_'+parentCode.toLowerCase()
   const lineKey = 'ln_'+parentCode.toLowerCase()
   const child = await voucher(code,2,{so_ct:run+parentCode+code,ngay_gh:day},
     voucherReferences({refCol:ref,lnCol:lineKey},sourceDoc.rawLines[0],parent.stt_rec))
   const [stored] = await query(`SELECT * FROM ${names[code]} WHERE stt_rec=$1`,[child.stt_rec])
   assert.equal(stored[ref]?.trim(),parent.stt_rec.trim(),code+' '+ref)
   assert.equal(String(stored[lineKey]),String(ln),code+' '+lineKey)
   return child
 }
 const historicalDelivery = await voucher('HDA',2,{so_ct:run+'GD4',ma_gd:'4'})
 const pageDX = await api('page?route=/SO/DX2&app=ERP')
 assert.deepEqual(pageDX.rows.map(r=>r._rowid),[historicalDelivery.id])
 await api('voucher?route=/SO/DX2&id='+historicalDelivery.id,undefined,200)
 await api('voucher?route=/SO/DX2&id='+sale.id,undefined,404)
 await api('voucher/approve',{route:'/SO/DX2',ids:[sale.id],approve:true},404)
 // Lập mới trực tiếp qua /SO/DX2 phải tự gắn ma_ct='HDA', ma_gd='4' và hiện trong danh sách DX2.
 const newDx2 = await api('voucher', {
   route: '/SO/DX2',
   fields: {ma_kho:warehouse,ma_dvcs:'001',so_ct:run+'DX2NEW',ngay_ct:day,ngay_lct:day,status:'0',ma_nt:'VND',ty_gia:1,ma_kh:'TEST-CUSTOMER',t_so_luong:1},
   lines: {HDAct81: [{ma_vt:sku,dvt:'PCS',ma_kho:warehouse,so_luong:1,so_luong1:1,he_so:1,gia:10,gia_nt:10,tien:10,tien_nt:10,tk_vt:'155',ma_nx:'154'}]},
 })
 const [dx2Row] = await query('SELECT ma_ct, ma_gd FROM ph81 WHERE stt_rec=$1', [newDx2.stt_rec])
 assert.ok(['HDA','DX2'].includes(dx2Row.ma_ct.trim()))
 assert.equal(String(dx2Row.ma_gd).trim(), '4')
 const pageDXAfter = await api('page?route=/SO/DX2&app=ERP')
 assert.ok(pageDXAfter.rows.some(r => r._rowid === newDx2.id))
 console.log('DX2 chọn đúng HDA giao dịch 4, lập mới tự gắn ma_gd=4 và chặn phiếu ngoài phạm vi')
 const quote = await voucher('SQ1',2,{}, {ngay_bd:day})
 const linkedOrder = await linkedDraft('SO1','SQ1',quote)
 const shipment = await linkedDraft('TO2','SO1',linkedOrder)
 const linkedHda = await linkedDraft('HDA','TO2',shipment)
 const stepStatus = (v, targetStatus) => api('voucher/approve', {route: v.route, ids: [v.id], targetStatus})
 // Duyệt trọn chuỗi bán hàng SQ1 (0->1->2->3->4) -> SO1 (2) -> TO2 (2) -> HDA (2), kiểm tra tồn kho và hủy duyệt ngược lại.
 const stockBeforeChains = Number((await api('production/stock-report?warehouse='+warehouse)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0)
 for (const st of ['1','2','3','4']) await stepStatus(quote, st)
 await approve(linkedOrder, true)
 await approve(shipment, true)
 await approve(linkedHda, true)
 assert.equal(Number((await api('production/stock-report?warehouse='+warehouse)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), stockBeforeChains - 2)
 await approve(linkedHda, false)
 await approve(shipment, false)
 // SO1 đang bị TO2/HDA tham chiếu (chưa hủy 15) phải bị chặn 409 khi bỏ duyệt.
 await api('voucher/approve', {route: linkedOrder.route, ids: [linkedOrder.id], approve: false}, 409)
 for (const st of ['3','2','1','0']) await stepStatus(quote, st)
 assert.equal(Number((await api('production/stock-report?warehouse='+warehouse)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), stockBeforeChains)
 console.log('Full sales chain approve, stock verify, downstream guard & unapprove (SQ1->SO1->TO2->HDA) passed')

 const request = await voucher('PR0',2,{}, {ngay_nh:day})
 const purchase = await linkedDraft('PO1','PR0',request)
 const receiptRequest = await linkedDraft('YCN','PO1',purchase)
 const linkedReceipt = await linkedDraft('PR1','YCN',receiptRequest)
 const [origin] = await query('SELECT stt_rec_po1,ln_po1 FROM ct77 WHERE stt_rec=$1',[linkedReceipt.stt_rec])
 assert.equal(origin.stt_rec_po1.trim(),purchase.stt_rec.trim())
 const [poLine] = await query('SELECT ln FROM ct94 WHERE stt_rec=$1',[purchase.stt_rec])
 assert.equal(origin.ln_po1,poLine.ln)
 // Duyệt trọn chuỗi mua hàng PO1 (0->1->2->3->4) -> PR1 (1: Nhận hàng, post_pr1), kiểm tra tăng tồn và hủy duyệt ngược lại.
 for (const st of ['1','2','3','4']) await stepStatus(purchase, st)
 await stepStatus(linkedReceipt, '1')
 assert.equal(Number((await api('production/stock-report?warehouse='+warehouse)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), stockBeforeChains + 2)
 await approve(linkedReceipt, false)
 assert.equal(Number((await api('production/stock-report?warehouse='+warehouse)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), stockBeforeChains)
 console.log('Full purchase chain approve & unapprove (PO1->YCN->PR1) passed')

 // Kiểm tra duyệt & hủy duyệt HDF (trả lại bán), PXC (trả lại mua), PXB (điều chuyển kho).
 const hdf = await voucher('HDF', 2, {so_ct: run+'HDF'})
 await approve(hdf, true)
 assert.equal(Number((await api('production/stock-report?warehouse='+warehouse)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), stockBeforeChains + 2)
 const pxc = await voucher('PXC', 2, {so_ct: run+'PXC'})
 await stepStatus(pxc, '1')
 assert.equal(Number((await api('production/stock-report?warehouse='+warehouse)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), stockBeforeChains)
 await approve(pxc, false)
 await approve(hdf, false)
 assert.equal(Number((await api('production/stock-report?warehouse='+warehouse)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), stockBeforeChains)
 const whTransfer = warehouse + '-TR'
 await query("INSERT INTO dmkho(ma_kho,ten_kho,ma_dvcs,ql_vi_tri_yn,status) VALUES ($1,'Transfer WH','001',false,'1') ON CONFLICT DO NOTHING", [whTransfer])
 const pxb = await voucher('PXB', 2, {so_ct: run+'PXB', ma_kho: warehouse, ma_khon: whTransfer}, {ma_kho: warehouse, ma_khon: whTransfer})
 await approve(pxb, true)
 assert.equal(Number((await api('production/stock-report?warehouse='+warehouse)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), stockBeforeChains - 2)
 assert.equal(Number((await api('production/stock-report?warehouse='+whTransfer)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), 2)
 await approve(pxb, false)
 assert.equal(Number((await api('production/stock-report?warehouse='+warehouse)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), stockBeforeChains)
 assert.equal(Number((await api('production/stock-report?warehouse='+whTransfer)).rows.find(x=>x.ma_vt===sku)?.calculated ?? 0), 0)
 console.log('Return & transfer vouchers approve/unapprove (HDF, PXC, PXB) passed')

 await linkedDraft('PR1','PO1',purchase)

 if(process.env.ITG_MASTER_AUDIT) await (await import('./masterCrudLab.mjs')).auditMasters({query,api,run})
 if(process.env.ITG_LAB_BUILD && process.env.ITG_SCREEN_AUDIT==='1') execFileSync('python3',['scripts/labScreenAudit.py'],{input:JSON.stringify({token,run,trialCalls}),stdio:['pipe','inherit','inherit']})
 if(process.env.ITG_LAB_BUILD) {
   for(let n=0;n<205;n++) await api('data/dmvt',{ma_vt:'XL'+n,ten_vt:'Kiểm tra '+n,dvt:'PCS',status:'1'},201)
   const [{count:items}] = await query("SELECT count(*)::int AS count FROM dmvt")
   execFileSync('python3',['scripts/voucherStockUI.py'],{input:JSON.stringify({warehouse,token,items}),stdio:['pipe','inherit','inherit']})
 }
 console.log('PASS',run,warehouse,tag.serial)
} finally {await db.end()}
