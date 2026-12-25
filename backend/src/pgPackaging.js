import { randomInt } from 'node:crypto'

function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status })
}
function field(value, required = true) {
  check(typeof value === 'string' && value.trim().length <= 35 && (!required || value.trim()), 'Mã thiếu hoặc quá dài.')
  return value.trim()
}
// Fixed-point arithmetic for the four decimals supported by the split form.
function units(value) {
  check(['string','number'].includes(typeof value) && /^\d+(\.\d{1,4})?$/.test(String(value)), 'Số lượng cần tối đa 4 chữ số thập phân.')
  const n = Math.round(Number(value) * 10000)
  check(Number.isSafeInteger(n) && n > 0 && n <= 1e13, 'Số lượng ngoài phạm vi.')
  return n
}
function serial(day) {
  return day.replaceAll('-', '') + String(randomInt(1e12)).padStart(12, '0')
}
async function createTag(db, date, meta, qty, source = {}) {
  const id = serial(date)
  const {rows:[counter]} = await db.query(`
    INSERT INTO public.dmvt_intem(ma_vt,ngay_in,stt) VALUES ($1,$2,1)
    ON CONFLICT (ma_vt,ngay_in) DO UPDATE SET stt=coalesce(dmvt_intem.stt,0)+1 RETURNING stt`, [meta.ma_vt,date])
  const tag = {...meta, id_tem:id, so_luong:qty/10000, box_no:counter.stt, itg2_pack:1}
  await db.query(`INSERT INTO public.intem_log
    (id_tem,data_tem,status,nxt,ma_kho,ma_vi_tri,date0,time0,box_no,status_qc)
    VALUES ($1,$2,'1',1,$3,$4,$5,localtime,$6,$7)`,
    [id,JSON.stringify([tag]),tag.ma_kho,source.ma_vi_tri || '',date,counter.stt,source.status_qc ?? 0])
  return {...tag,serial:id,date}
}
async function generate(db, b, today) {
  const {kind='Products', copies=1, quantity=1} = b
  const sku=field(b.maVt), warehouse=field(b.maKho ?? '',false), lot=field(b.maLo ?? '',false)
  const date=b.ngayIn || today
  check(typeof date==='string' && /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().startsWith(date) && !date.startsWith('0000'), 'Ngày in không hợp lệ.')
  check(['Products','Productss','Materials'].includes(kind),'Loại tem không hợp lệ.')
  check(Number.isInteger(copies) && copies>=1 && copies<=50,'Số bản tem phải từ 1 đến 50.')
  const qty=units(quantity)
  const {rows:[item]}=await db.query('SELECT ten_vt,dvt FROM public.dmvt WHERE ma_vt=$1',[sku])
  check(item,'Không tìm thấy vật tư.',404)
  if(warehouse) check((await db.query('SELECT 1 FROM public.dmkho WHERE ma_kho=$1',[warehouse])).rowCount,'Không tìm thấy kho.',404)
  const meta={...item,ma_vt:sku,ma_kho:warehouse,ma_lo:lot || date.replaceAll('-','').slice(2),kind}
  const labels=[]
  for(let i=0;i<copies;i++) labels.push(await createTag(db,date,meta,qty))
  return {labels}
}

async function transform(db,action,b,date) {
  const raw=action==='SPLIT'?[b.serial]:b.serials
  check(Array.isArray(raw) && raw.length >= (action==='MERGE'?2:1) && raw.length<=100,'Số thùng không hợp lệ (tối đa 100).')
  const ids=raw.map(x=>field(x))
  check(new Set(ids).size===ids.length,'Trùng serial thùng.')
  const {rows}=await db.query(`SELECT id_tem,status,status_qc,nxt,ma_kho,ma_vi_tri,data_tem
    FROM public.intem_log WHERE id_tem=ANY($1) ORDER BY id_tem FOR UPDATE`,[ids])
  check(rows.length===ids.length,'Không tìm thấy đủ serial thùng.',404)
  const items=rows.map(r=>{
    const m=r.data_tem?.[0]
    check(m?.itg2_pack===1 && m.id_tem===r.id_tem && m.ma_kho===r.ma_kho && r.status==='1' && r.nxt===1,
      'Chỉ xử lý tem ITG2 mới, còn hiệu lực và chưa chuyển kho.',409)
    return {...m,ma_vi_tri:r.ma_vi_tri,status_qc:r.status_qc}
  })
  const first=items[0]
  check(items.every(m=>['ma_vt','ma_lo','ma_kho','ma_vi_tri','dvt','status_qc','kind'].every(k=>m[k]===first[k])),
    'Các thùng phải cùng vật tư, loại tem, đơn vị, lô, kho, vị trí và trạng thái QC.',409)
  // Separate statement after acquiring locks so a waiting writer sees committed pallet details.
  check(!(await db.query('SELECT 1 FROM public.palletct WHERE id_carton=ANY($1) LIMIT 1',[ids])).rowCount,
    'Thùng đã đóng pallet.',409)
  const total=items.reduce((n,m)=>n+units(m.so_luong),0)
  const totalQty=total/10000
  units(totalQty)
  if(action==='PACK'){
    const id=serial(date)
    await db.query(`INSERT INTO public.pallet(id_pallet,serial_tem,so_luong_thung,so_luong,ma_lo,status,date0,time0)
      VALUES ($1::varchar,$1::varchar,$2,$3,$4,'1',$5,localtime)`,[id,ids.length,totalQty,first.ma_lo,date])
    for(const m of items) await db.query(`INSERT INTO public.palletct
      (id_pallet,id_carton,serial_carton,ma_vt,ma_lo,dvt,so_luong,he_so) VALUES($1,$2::varchar,$2::varchar,$3,$4,$5,$6,1)`,
      [id,m.id_tem,m.ma_vt,m.ma_lo,m.dvt,m.so_luong])
    return {id_pallet:id,cartons:ids.length,totalQty,ma_lo:first.ma_lo,items,date}
  }
  let parts=[total]
  if(action==='SPLIT'){
    const n=b.quantities?.length ?? b.splitCount ?? 2
    check(Number.isInteger(n)&&n>=2&&n<=20 && (b.quantities==null||Array.isArray(b.quantities)),'Cần tách từ 2 đến 20 thùng.')
    parts=b.quantities?.map(units) ?? Array.from({length:n},(_,i)=>Math.floor(total/n)+(i===n-1?total%n:0))
    check(parts.every(q=>q>0)&&parts.reduce((a,x)=>a+x,0)===total,'Số lượng từng thùng phải dương và tổng phải bằng thùng gốc.')
  }
  await db.query("UPDATE public.intem_log SET status='0' WHERE id_tem=ANY($1)",[ids])
  // tg_intemlog only propagates location and nxt during UPDATE.
  await db.query("UPDATE public.data_intem SET status='0' WHERE id_tem=ANY($1)",[ids])
  const children=[]
  for(const qty of parts){
    const child=await createTag(db,date,first,qty,first)
    children.push(child)
    for(const parent of ids) await db.query(`INSERT INTO public.intem_carton_log
      (id_carton,id_carton_new,date0,time0) VALUES($1,$2,$3,localtime)`,[parent,child.serial,date])
  }
  return action==='SPLIT'?{parentSerial:ids[0],children}:{sourceSerials:ids,mergedSerial:children[0].serial,totalQty,ma_vt:first.ma_vt}
}

export async function packagePg(pool,action,body,user){
  check(['GENERATE','SPLIT','MERGE','PACK'].includes(action)&&body&&typeof body==='object','Yêu cầu không hợp lệ.')
  const db=await pool.connect()
  try{
    await db.query('BEGIN')
    await db.query("SET LOCAL TIME ZONE 'Asia/Ho_Chi_Minh'")
    const {rows:[{day}]}=await db.query("SELECT to_char(current_date,'YYYY-MM-DD') AS day")
    const result=action==='GENERATE'?await generate(db,body,day):await transform(db,action,body,day)
    const ref=result.id_pallet||result.parentSerial||result.mergedSerial||result.labels[0].serial
    await db.query(`INSERT INTO itg2_app.audit_log(action,entity,ref_id,summary,user_name)
      VALUES($1,$2,$3,$4,$5)`,[action,action==='PACK'?'pallet':'intem_log',ref,
      JSON.stringify({inputs:body.serials||body.serial,outputs:(result.labels||result.children)?.map(x=>x.serial)||ref}),user.username])
    await db.query('COMMIT')
    return {ok:true,...result}
  }catch(e){
    await db.query('ROLLBACK')
    if(e.code==='42501') check(false,'Chưa cấp đủ quyền đóng gói trên PostgreSQL.',503)
    if(e.code==='23505') check(false,'Trùng mã đóng gói. Vui lòng kiểm tra lại.',409)
    throw e
  }finally{db.release()}
}
