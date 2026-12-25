// docker exec -i itg2full-snapshot-1 node --input-type=module < scripts/voucherInventory.mjs
import {getLocalPgPool} from './backend/src/pgLocal.js'
import {loadPgMetadata} from './backend/src/pgMetadata.js'
import {initMetadataFromMemory,formTable,readVoucher} from './backend/src/localDb.js'
import {ERP_SEARCH} from './src/data/erpMenu.js'
import {MES_SEARCH} from './src/data/mesMenu.js'
const pool=getLocalPgPool()
const db=await pool.connect()
try {
  await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
  let queue=Promise.resolve()
  const store=await loadPgMetadata({query:(...args)=>queue=queue.then(()=>db.query(...args))})
  initMetadataFromMemory(store)
  const {rows:tables}=await db.query(`SELECT c.relname,
    has_table_privilege(c.oid,'INSERT') AS i,has_table_privilege(c.oid,'UPDATE') AS u,
    has_table_privilege(c.oid,'DELETE') AS d,
    (SELECT string_agg(t.tgname,', ') FROM pg_trigger t WHERE t.tgrelid=c.oid AND NOT t.tgisinternal AND t.tgenabled IN ('O','A')) AS triggers
    FROM pg_class c WHERE c.relnamespace='public'::regnamespace AND c.relkind='r'`)
  const routines=new Set((await db.query("SELECT proname FROM pg_proc WHERE pronamespace='public'::regnamespace")).rows.map(r=>r.proname))
  const {rows:states}=await db.query("SELECT ma_ct,string_agg(DISTINCT status||'='||statusname,', ') AS names FROM sys_dmtt GROUP BY ma_ct")
  const menu=[...ERP_SEARCH,...MES_SEARCH].filter(p=>p.kind==='voucher')
  const info=name=>{
    const t=tables.find(t=>t.relname===name)
    return t?name+' '+(t.i?'I':'–')+(t.u?'U':'–')+(t.d?'D':'–')+(store.stats.has(name)?'':' *'):name+' ?'
  }
  console.log('# Kiểm kê ghi chứng từ · 25/12/2026\n')
  console.log(menu.length+' mục menu. I/U/D là quyền PostgreSQL thêm, sửa, xóa. Dấu * chỉ bảng ngoài thống kê ứng dụng. Dấu ? chỉ tên suy từ cấu hình chưa tìm thấy bảng. Trigger là trigger đầu phiếu đang bật. Hàm post là ứng viên theo tên. Quyền và tên hàm chưa chứng minh ghi được qua API. Xem VOUCHER_TRIAL.md.\n')
  console.log('| Đường dẫn | Chứng từ | Đầu phiếu | Chi tiết | Trigger | Hàm post | Trạng thái |\n|---|---|---|---|---|---|---|')
  for(const {route,label} of menu){
    let row
    try {
      const meta=formTable(route)
      if (route.startsWith('/MES/Vouchers/CN')) {
        const extras=route.endsWith('CNKhuon')?['mes_oi_van_hanh_khuon_pause']:['mes_oi_setup_may_pause','mes_oi_setup_may_nvl','mes_oi_setup_may_ct']
        row=[route,label,info(meta.table),extras.map(info).join(', '),tables.find(t=>t.relname===meta.table)?.triggers,'MoldSetupWorkspace',null]
      } else {
      const code=meta.state==='DX2'?'HDA':meta.state
      const children=readVoucher(route).grids.map(({grid})=>info(grid.slice(code.length).toLowerCase()))
      const routine='post_'+code.toLowerCase()
      row=[route,label,info(meta.table),children.join(', '),tables.find(t=>t.relname===meta.table)?.triggers,
        routines.has(routine)?routine:null,states.find(s=>s.ma_ct.trim()===code)?.names]
      }
    } catch(e){row=[route,label,route==='/SO/ChiThiLoXuat'?'ProductionForm':e.message,null,null,null,null]}
    console.log('| '+row.map(v=>String(v||'—').replaceAll('|','/')).join(' | ')+' |')
  }
} finally {
  await db.query('ROLLBACK')
  db.release()
  await pool.end()
}
