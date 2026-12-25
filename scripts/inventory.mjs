import fs from 'node:fs'
import {parse} from '@babel/parser'
import assert from 'node:assert/strict'
const apiOnly=process.argv.includes('--api-only')
const {sources,menu,relations,constraints,triggers,routines}=apiOnly?{sources:{}}:JSON.parse(fs.readFileSync(0,'utf8'))
const read=f=>fs.readFileSync(f,'utf8')
for(const [f,s] of Object.entries(sources)) assert(read(f)===s,'Container khác workspace '+f)
const date=new Date().toISOString().slice(0,10)
const docs={}
function doc(name,title,body){
 docs[name]='# '+title+' · '+date+'\n\n'+body+'\n'
}
const table=(header,rows)=>[header,header.map(()=>'---'),...rows].map(row=>'| '+row.map(x=>String(x||'—').replaceAll('|','\\|').replace(/\s+/g,' ')).join(' | ')+' |').join('\n')
const count=(xs,k)=>Object.entries(xs.reduce((a,x)=>(a[x[k]]=(a[x[k]]||0)+1,a),{})).map(([k,v])=>k+' × '+v).join(', ')
const api=[],clients=[]
for(const file of ['backend/src/snapshot.js','backend/src/server.js','src/services/api.js','src/components/Shell.jsx']){
 const code=read(file),src=n=>n?code.slice(n.start,n.end):''
 function walk(n,owner=''){
  if(!n||typeof n!=='object')return
  if(['FunctionDeclaration','VariableDeclarator'].includes(n.type))owner=n.id?.name||owner
  if(n.type==='CallExpression'){
   const fn=src(n.callee),[url,opts]=n.arguments,line=file.split('/').pop()+'#L'+n.loc.start.line
   if(/^(api|app)\.(get|put|post|delete|patch|all)$/.test(fn)){
    for(const u of url.elements||[url]){
     const path=(fn.startsWith('api.')?'/api':'')+u.value
     if(path.startsWith('/api/'))api.push({path,method:fn.split('.')[1].toUpperCase(),line,snapshot:fn.startsWith('api.'),handler:src(opts).slice(0,100)})
    }
   }
   if(fn==='reqJson'||fn==='fetch'&&src(url).includes('/api/')){
    const path=src(url).replace(/'\s*\+\s*encodeURIComponent\(table\)\s*\+\s*'/g,':table').slice(1).split('?')[0].replace(/['"`]$/,'').replace(/\$\{[^}]+\}/g,':id')
    clients.push({owner,path,line,method:src(opts).match(/method:\s*'([A-Z]+)'/)?.[1]||'GET',request:src(n)})
   }
  }
  for(const x of Object.values(n))walk(x,owner)
 }
 walk(parse(code,{sourceType:'module',plugins:['jsx']}))
}
const matches=(a,c)=>(a.method===c.method||a.method==='ALL')&&new RegExp('^'+a.path.replace(/:\w+/g,'[^/]+')+'$').test(c.path)
const missing=clients.filter(c=>!api.some(a=>a.snapshot&&matches(a,c)))
const active=api.filter(a=>a.snapshot)
doc('API_INVENTORY','API ITG2',`Quét AST của snapshot.js, server.js, api.js và Shell.jsx. Có ${active.length} đăng ký snapshot, ${api.length-active.length} đăng ký nhánh server khác và ${clients.length} lời gọi HTTP tĩnh. Hàm phía client có thể chưa được UI sử dụng. Dòng nguồn tính từ 1.

Đếm riêng từng cặp phương thức và đường dẫn. Trong ${active.length} đăng ký có ${active.filter(a=>a.path==='/api/mes/demand').length} chỉ dùng trong lab (POST /api/mes/demand), một ALL bị chặn và hai đường dẫn GET /api/meta/page và GET /api/page cùng handler. Đây là số đăng ký trong mã ITG2. Chưa xác định tổng số API của 1002.

Snapshot dùng JSON và Bearer. Sau middleware xác thực, tài khoản phải có vai trò ADMIN (401/403). Ghi yêu cầu quản trị mặc định, trừ POST /api/reports/documents là truy vấn. /api/pg/call/:name bị chặn 403. Đường dẫn chưa hỗ trợ đi tới 501 sau kiểm tra quyền. Báo cáo không hỗ trợ hoặc chạy lỗi có thể trả 422. Lỗi client đọc data.error. Xem handler để xác định cấu trúc trả về từng nhánh. Chưa thu request/response từ 1002.

## Đăng ký theo chế độ

${table(['Chế độ','HTTP','Nguồn','Đầu handler','Client khớp'],api.map(a=>[a.snapshot?'Snapshot':'Khác',a.method+' '+a.path,a.line,a.handler,clients.filter(c=>matches(a,c)).map(c=>c.line).join(', ')]))}

## Lời gọi và tham số

${table(['Nguồn','Hàm / biến','Snapshot','Biểu thức request'],clients.map(c=>[c.line,c.owner,missing.includes(c)?'Thiếu':'Có route',c.request]))}`)
if(apiOnly){
 fs.writeFileSync('API_INVENTORY.md',docs.API_INVENTORY)
 console.log('Snapshot',active.length,'Client',clients.length,'Missing',missing.length)
 process.exit(0)
}
doc('DATABASE_INVENTORY','Catalog erp_full',`Đọc pg_catalog trong một giao dịch REPEATABLE READ READ ONLY bằng itg2_app. Loại schema hệ thống. Không lưu bản ghi nghiệp vụ hay thân hàm. Tên bảng và lời gọi trong thân hàm chỉ là ứng viên theo từ khóa SQL và tên catalog. Có thể trùng tên, khớp chú thích hoặc bỏ sót SQL động. Dấu dblink chỉ phản ánh tham chiếu văn bản.

## Quan hệ (${relations.length})

r bảng, p bảng phân vùng, v view, m materialized view, f bảng ngoài. ${count(relations,'kind')}

${table(['Tên','Loại','Số cột'],relations.map(r=>[r.name,r.kind,r.cols]))}

## Ràng buộc (${constraints.length})

${table(['Bảng','Tên','Loại','Định nghĩa'],constraints.map(c=>[c.tbl,c.conname,c.contype,c.def]))}

## Trigger do người dùng định nghĩa (${triggers.length})

${table(['Bảng','Trigger','Hàm','tgenabled'],triggers.map(t=>[t.tbl,t.tgname,t.fn,t.tgenabled]))}

## Routine (${routines.length})

f hàm, p thủ tục, a aggregate, w window. ${count(routines,'kind')}

${table(['Chữ ký','Loại','Bảng ứng viên','Hàm ứng viên','Ngoài'],routines.map(r=>[r.ns+'.'+r.name+'('+r.args+')',r.kind,r.tables.join(', '),r.calls.join(', '),r.external?'dblink':'']))}`)
const aliasBlock=sources['backend/src/pgLocal.js'].split('const FN_ALIASES = {')[1].split('}')[0]
const aliases=Object.fromEntries([...aliasBlock.matchAll(/(\w+): '(\w+)'/g)].map(m=>m.slice(1)))
const funcs=new Map(routines.filter(r=>r.ns==='public'&&['text','character varying','json','jsonb'].includes(r.args)).map(r=>[r.name.toLowerCase(),r]))
const views=Object.fromEntries([...sources['backend/src/snapshot.js'].split('const snapshotViews = new Map(')[1].split('])')[0].matchAll(/'(\/[^']+)',\s*\[\s*'(\w+)'/g)].map(m=>m.slice(1)))
assert.equal(menu.length,200)
assert.equal(menu.filter(p=>p.app==='ERP').length,122)
assert(aliases.inbknhap&&views['/IN/List/INTonKhoTucThoi'])
for(const p of menu){
 const s=(p.state||'').trim().toLowerCase(),g=(p.grid||s).trim().toLowerCase()
 const candidates=[aliases[s]||aliases[p.route.split('/').pop().toLowerCase()],s,g,g.replace(/\d+$/,''),s.replace(/^mes/,''),s.replace(/^mf/,''),'mes'+s]
 const fn=candidates.map(x=>funcs.get(x)).find(Boolean)
 p.api='GET /page'
 if(p.kind==='report'){
  p.api='POST /reports/documents'
  p.table=''
  if(p.doc){
   p.mode='Chứng từ'
   p.target=p.doc
   p.table=menu.find(q=>q.route===p.doc)?.table
  }else if(p.route==='/IN/Report/InBCTonTheoKho'){
   p.mode='SQL riêng'
   p.target='stock → sys_getstartdate'
   p.table='cdvt, ct70, dmkho, dmvt'
  }else if(p.found&&p.meta==='report'&&fn){
   p.mode=fn.external?'Có dblink':'Hàm dự kiến'
   p.target=fn.name
   p.table=fn.tables.join(', ')
  }else p.mode='Thiếu hàm hoặc metadata'
 }else if(views[p.route]){
  p.mode='Bảng riêng'
  p.table=views[p.route]
 }else if(['list','voucher'].includes(p.kind)&&p.table){
  p.mode='Có bảng'
  if(p.kind==='voucher')p.api+=' · GET /voucher'
 }else{
  p.mode='Cần kiểm tra UI'
  p.api=''
 }
}
// Component overrides from ErpSubpage.jsx and App.jsx, reviewed 2026-12-24.
const special={
 '/Document':['IndexedDB','Documents','', 'Trình duyệt'],
 '/IN/List/INTonKhoTucThoi':['GET /production/stock-report','InstantStock','cdvt, cdbsp, ct70, ct70bsp, cdvt13, dmvt, dmkho','Tính thử chỉ đọc'],
 '/SO/Report/SOBKImportGia':['GET, POST /import/prices','PriceImportReport','dmbanggia, dmbanggiact, itg2_app.audit_log','Giá khách hàng'],
 '/IN/Report/INBCTrangThaiKho':['GET /data/:table, /warehouse/balances, /warehouse/catalog','WarehouseStatus','dmkho, dmday, dmvitri, cdvt13, dmlo, dmvt'],
 '/MF/Reports/MfBcCauTrucSP':['GET /reports/bom-components','BomComponentsReport','mfbom, mfbom_material'],
 '/MES/PhanBoTGDung':['GET /data/:table','StopLineAllocation','mes_oi_allocation_stop_line, dmnndungmay'],
 '/MES/Vouchers/CNKhuon':['GET /data/:table','MoldSetupWorkspace','dmhosokhuon, mes_oi_van_hanh_khuon, mes_oi_van_hanh_khuon_pause'],
 '/MES/Vouchers/CNSetupMay':['GET /data/:table','MoldSetupWorkspace','dmhosokhuon, mes_oi_setup_may, mes_oi_setup_may_pause, mes_oi_setup_may_nvl, mes_oi_setup_may_ct'],
 '/MES/QC/OQC':['GET, POST /quality','QualityWorkspace','intem_log'],
 '/MES/QC/GiaHanHSD':['GET, POST /quality','QualityWorkspace','dmlo'],
 '/MES/ITG/DSTinhTrangMay':['GET /machines/latest','MachineStatus','mes_scheduling_output, mes_oi_confirm'],
 '/SO/ChiThiLoXuat':['GET /data/:table','ProductionForm','ct96, ct96lo, ph96, dmvt'],
 '/Handy/PrintQRCode/CartonInfo':['GET /carton','ProductionForm','intem_log, pallet, palletct, intem_carton_log'],
}
const qr={Materials:'qr/generate',Products:'qr/generate',Productss:'qr/generate',SplitCarton:'carton/split',MergeCartons:'carton/merge',Pallets:'pallet/pack'}
for(const [code,path] of Object.entries(qr)){
 const method='POST /'+path
 special['/Handy/PrintQRCode/'+code]=[method,'ProductionForm',path==='pallet/pack'?'intem_log, pallet, palletct':path==='qr/generate'?'dmvt_intem, intem_log, data_intem':'intem_log, data_intem, dmvt_intem, intem_carton_log',active.some(a=>a.method==='POST'&&a.path==='/api/'+path)?'Đã thử UI đóng gói':'Thiếu POST']
}
for(const p of menu){
 const entry=special[p.route]
 if(entry){
  const [api,target,table,mode='API riêng']=entry
  Object.assign(p,{api,target,table,mode})
 }
}
assert.equal(menu.filter(p=>special[p.route]).length,Object.keys(special).length)
const gaps=menu.filter(p=>['Có dblink','Thiếu hàm hoặc metadata','Cần kiểm tra UI'].includes(p.mode)||(!p.table&&p.mode!=='Trình duyệt'))
const summary=count(menu,'mode')
doc('BUSINESS_MAPPING','Bản đồ nghiệp vụ ITG2',`${count(menu,'app')}. ${count(menu,'kind')}. Phân loại theo mã nguồn và metadata hiện tại.

${summary}

Tra cứu GET /api/mes/trace tại /SO/SO1 và /MES/Production được mô tả trong MES_TRACE.md.

API có tiền tố /api. Đây là luồng chính dự kiến, chưa xác minh từng thao tác UI. Route gốc MES chỉ ghi khi khác route ITG2. Các màn đặc thù theo App.jsx và ErpSubpage.jsx được ưu tiên, chỉ liệt kê bảng chính. Với báo cáo thông thường, ưu tiên documentList, stock rồi đến tryRunPgReport theo template đầu tiên và alias trong pgLocal.js. Bảng của nhánh hàm là ứng viên trực tiếp từ phân tích SQL. Với chứng từ chỉ ghi bảng chính. Xem DATABASE_INVENTORY.md để truy tiếp lời gọi và trigger.

${table(['App','Màn hình','Route','Gốc MES','Loại','API dự kiến','Nhánh','Hàm, chứng từ hoặc component','Bảng'],menu.map(p=>[p.app,p.label,p.route,p.sourceRoute!==p.route?p.sourceRoute:'',p.kind,p.api,p.mode,p.target,p.table]))}`)
doc('BACKEND_GAP_ANALYSIS','Khoảng trống backend ITG2',`Phạm vi gồm menu ITG2 và catalog erp_full. ${summary}. Chưa nghiệm thu số liệu hoặc đối chiếu hợp đồng 1002. Số mục dưới đây là đầu mối kiểm tra, không phải số lỗi.

## Ưu tiên kiểm chứng

1. Kiểm tra InSO1 theo từng dòng và tổng tiền. STATUS.md ghi nhận editem và ins_where thay cột thiếu bằng 0 hoặc chuỗi rỗng. So sánh cả trường ngoại tệ và liên kết phiếu nhập trước khi chấp nhận.
2. Kiểm tra bộ lọc bị bỏ qua trong documentList và mốc 06:00 trong stock. Dùng cùng ngày dữ liệu, đơn vị, quyền và mẫu báo cáo. Đối chiếu JSON, tổng, phân trang và file xuất.
3. Với dblink, xác định bảng nguồn cần đồng bộ để chạy độc lập. Kiểm tra riêng SOBKImportGia và DMChiPhi từng trả 404 trên 1002, INBCTrangThaiKho cần kiểm tra dạng thẻ theo STATUS.md.
4. Đã thử sáu màn đóng gói trên bản sao, xem PACKAGING.md. Cần đối chiếu với 1002 và thiết bị in. Nhập giá khách hàng và lịch sử ITG2 được mô tả trong PRICE_IMPORT_MES.md. Kiểm tra giới hạn 200 dòng của BOM và firstTablePage. Xác minh từng hàm client thiếu route có được UI gọi hay không trước khi bổ sung. Đối chiếu quyền theo đơn vị và chứng từ với giới hạn ADMIN của snapshot. Kiểm thử lưu, duyệt, hủy, rollback và audit trên bản thử nghiệm tách biệt.
5. Thu dấu vết 1002 cho từng thao tác còn thiếu, gồm phản hồi lỗi, tab con, xuất file. Kiểm kê tác vụ nền và tích hợp ngoài DB riêng.

## ${gaps.length} mục cần làm rõ nhánh xử lý hoặc bảng

${table(['Route','Loại','Lý do','Hàm hoặc nguồn'],gaps.map(p=>[p.route,p.kind,p.table?p.mode:p.mode+' · chưa thấy bảng trực tiếp',p.target]))}

## Truy xuất ERP và MES

Đã kiểm tra tra cứu theo đơn bán, lệnh sản xuất và phiếu lịch máy tại /SO/SO1 và /MES/Production, xem MES_TRACE.md. Chưa có khóa nối trực tiếp nhu cầu đơn bán với lệnh sản xuất. Không đồng nhất mã QC trên tem với kết luận nghiệm thu.

## Tồn kho và phạm vi API

Màn tính tồn hỗ trợ tính thử chỉ đọc, xem INSTANT_STOCK.md. Chưa ghi lại cdvt13. API này chỉ nhận kho, vật tư và trang trên snapshot.

Rà soát ngày 24/12/2026 cho thấy App.jsx chuyển hai workspace sản xuất và tồn kho sang ErpSubpage trong chế độ snapshot. Chín lời gọi production còn lại thuộc luồng cục bộ. Hai API import/prices đã được triển khai. Hai hàm fetchQualityDecisions và evaluateLocalQc chưa thấy nơi gọi ở UI. QualityWorkspace dùng /quality. Xem PRICE_IMPORT_MES.md để biết phạm vi giá loại 3 và kết quả đối chiếu khóa MES.

## ${missing.length} lời gọi client chưa khớp snapshot

${table(['HTTP','Client','Nguồn'],missing.map(c=>[c.method+' '+c.path,c.owner,c.line]))}

## Tạo lại bốn tài liệu từ thư mục gốc

    docker exec -i itg2full-snapshot-1 node --input-type=module < scripts/catalog.mjs | node scripts/inventory.mjs

Cần container snapshot có mã trùng workspace và node_modules cục bộ. Kiểm tra lại quy tắc chọn hàm và ánh xạ component khi backend hoặc UI thay đổi. Các ưu tiên nghiệp vụ ở trên dựa trên rà soát ngày 24/12/2026.`)
for(const [name,body] of Object.entries(docs))fs.writeFileSync(name+'.md',body)
console.log(summary,active.length,missing.length)
