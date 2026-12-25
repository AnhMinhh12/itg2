// Each audit row records the values accepted at import time, independent of later edits.
function reject(message, status = 400) {
  throw Object.assign(new Error(message), { status })
}

export async function priceHistoryPg(db, user) {
  const {rows} = await db.query(`
    SELECT to_char(created_at AT TIME ZONE 'Asia/Ho_Chi_Minh','YYYY-MM-DD HH24:MI:SS') AS imported_at,
           user_name, summary::jsonb AS record
    FROM itg2_app.audit_log
    WHERE action='IMPORT_SELLING_PRICE' AND entity='dmbanggiact' AND ref_id=$1
    ORDER BY id DESC`, [user.ma_dvcs])
  return rows.map(({record, ...info}) => ({...record,...info}))
}

const validDay = day => /^[1-9]\d{3}-\d\d-\d\d$/.test(day) && Number.isFinite(Date.parse(day)) &&
  new Date(day).toISOString().slice(0,10) === day
const decimal = /^\d{1,18}(?:\.\d{1,20})?$/

function normalize(row, fail) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) fail('Dữ liệu không hợp lệ.')
  const value = key => {
    const v = row[key] ?? ''
    if (!['number','string'].includes(typeof v)) fail('Sai kiểu dữ liệu '+key)
    return String(v).trim()
  }
  const ma_bang_gia=value('ma_bang_gia'), ma_vt=value('ma_vt'), ma_kh=value('ma_kh'), dvt=value('dvt')
  const ma_nt=value('ma_nt').toUpperCase(), ngay_bd=value('ngay_bd'), ngay_kt=value('ngay_kt')
  const gia_nt=value('gia_nt'), sl_min=value('sl_min') || '0'
  const ty_gia=value('ty_gia') || (ma_nt==='VND' ? '1' : '')
  if (![ma_bang_gia,ma_vt,ma_kh,dvt,ma_nt].every(v=>v && v.length<=35))
    fail('Cần bảng giá, vật tư, khách hàng, ĐVT và mã tiền tệ.')
  if (!validDay(ngay_bd) || !validDay(ngay_kt) || ngay_bd>ngay_kt) fail('Kiểm tra ngày hiệu lực YYYY-MM-DD.')
  if (!decimal.test(gia_nt) || Number(gia_nt)<=0 || !decimal.test(sl_min)) fail('Đơn giá phải dương, SL tối thiểu không âm.')
  if (!decimal.test(ty_gia) || Number(ty_gia)<=0 || (ma_nt==='VND' && !/^0*1(?:\.0+)?$/.test(ty_gia)))
    fail('Cần tỷ giá dương cho ngoại tệ. Tỷ giá VND bằng 1.')
  return {ma_bang_gia,ma_vt,ma_kh,dvt,ma_nt,sl_min,gia_nt,ngay_bd,ngay_kt,ty_gia}
}

// Caller owns the transaction, including the audit rows.
export async function insertPricesPg(db, rows, user) {
  if (!Array.isArray(rows) || !rows.length || rows.length>500) reject('Chọn từ 1 đến 500 dòng giá.')
  const fail = (i,message,status) => reject('Dòng '+(i+2)+' – '+message,status)
  const prices=rows.map((row,i)=>normalize(row,msg=>fail(i,msg)))
  // Serialize imports per price list, using a stable lock order for multi-list files.
  for (const code of [...new Set(prices.map(p=>p.ma_bang_gia))].sort()) {
    const {rows:[list]}=await db.query(`SELECT ngay_bd::text AS start, ngay_kt::text AS finish
      FROM public.dmbanggia WHERE ma_bang_gia=$1 AND ma_dvcs=$2 AND status='1' FOR UPDATE`,[code,user.ma_dvcs])
    const index=prices.findIndex(p=>p.ma_bang_gia===code)
    if (!list) fail(index,'Bảng giá không hoạt động trong đơn vị hiện tại.')
    const outside=prices.findIndex(p=>p.ma_bang_gia===code &&
      ((list.start && list.start!=='0001-01-01' && p.ngay_bd<list.start) ||
       (list.finish && list.finish!=='0001-01-01' && p.ngay_kt>list.finish)))
    if (outside>=0) fail(outside,'Ngày nằm ngoài hiệu lực bảng giá.')
  }
  for (const [i,p] of prices.entries()) {
    const {ma_bang_gia,ma_vt,ma_kh,dvt,ma_nt,sl_min,gia_nt,ngay_bd,ngay_kt,ty_gia}=p
    const args=[ma_bang_gia,ma_vt,ma_kh,dvt,ma_nt,sl_min,ngay_bd,ngay_kt]
    const {rows:[check]}=await db.query(`SELECT
      EXISTS(SELECT FROM public.dmvt v WHERE v.ma_vt=$2 AND v.status='1' AND
        (v.dvt=$4 OR EXISTS(SELECT FROM public.dmqddvt q WHERE q.ma_vt=v.ma_vt AND q.dvt=$4 AND q.status='1'))) AS item,
      EXISTS(SELECT FROM public.dmkh WHERE ma_kh=$3 AND status='1') AS customer,
      EXISTS(SELECT FROM public.dmnt WHERE ma_nt::text=$5 AND status='1') AS currency,
      EXISTS(SELECT FROM public.dmbanggiact WHERE ma_bang_gia=$1 AND ma_vt=$2 AND ma_kh=$3
        AND dvt=$4 AND ma_nt::text=$5 AND sl_min=$6 AND ngay_kt >= $7::date AND ngay_bd <= $8::date) AS overlap`,args)
    if (!check.item) fail(i,'Mã vật tư hoặc đơn vị tính không hợp lệ.')
    if (!check.customer) fail(i,'Khách hàng không tồn tại hoặc đã ngừng hoạt động.')
    if (!check.currency) fail(i,'Mã tiền tệ không hợp lệ.')
    if (check.overlap) fail(i,'Trùng khoảng hiệu lực với giá đã có hoặc dòng trước trong tệp.',409)
    // The active price list stores the same quoted amount in all four price columns.
    await db.query(`INSERT INTO public.dmbanggiact
      (ma_bang_gia,ma_vt,ma_kh,dvt,ma_nt,sl_min,ngay_bd,ngay_kt,loai_gia,nh_kh1,nh_kh2,nh_kh3,nh_kh4,nh_kh5,
       gio_bd,gio_kt,gia,gia_nt,gia0,gia_nt0,ty_gia)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,3,'','','','','','00:00','00:00',$9,$9,$9,$9,$10)`,[...args,gia_nt,ty_gia])
    await db.query(`INSERT INTO itg2_app.audit_log(action,entity,ref_id,summary,user_name)
      VALUES('IMPORT_SELLING_PRICE','dmbanggiact',$1,$2,$3)`,[user.ma_dvcs,JSON.stringify(p),user.username])
  }
  return {inserted:prices.length}
}

export async function importPricesPg(pool, rows, user) {
  const db=await pool.connect()
  try {
    await db.query('BEGIN')
    const result=await insertPricesPg(db,rows,user)
    await db.query('COMMIT')
    return result
  } catch(error) {
    await db.query('ROLLBACK')
    if (error.code==='23505') reject('Khóa giá đã tồn tại.',409)
    throw error
  } finally { db.release() }
}
