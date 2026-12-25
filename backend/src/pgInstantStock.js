// Read-only counterpart of public.intonkhotucthoi. Keep the original opening-year
// rule even when the accounting period begins mid-year. Never rebuild cdvt13 here.
export async function previewStock(pool, filters, user, captured) {
  const {warehouse, product = '', page = '1'} = filters
  if (Object.keys(filters).some(k => !['warehouse','product','page'].includes(k)) ||
      ![warehouse,product].every(s => typeof s === 'string' && s.trim().length <= 35 && !s.includes(',')) ||
      !warehouse.trim() || typeof page !== 'string' || !/^[1-9]\d{0,5}$/.test(page)) {
    throw Object.assign(Error('Chọn một kho, một mã vật tư nếu cần và số trang hợp lệ.'), {status:400})
  }
  if (user.ma_dvcs !== '001') throw Object.assign(Error('Màn hình này chỉ hỗ trợ đơn vị 001.'), {status:403})
  const db = await pool.connect()
  const size = 100
  try {
    await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
    const {rows:[scope]} = await db.query(`
      SELECT ql_vi_tri_yn, current_date::text AS through, sys_getstartdate(current_date)::date::text AS start
      FROM public.dmkho WHERE ma_kho=$1 AND ma_dvcs=$2`, [warehouse.trim(),user.ma_dvcs])
    if (!scope) throw Object.assign(Error('Không tìm thấy kho trong đơn vị 001.'), {status:404})
    if (!scope.start) throw Object.assign(Error('Không xác định được kỳ tính tồn.'), {status:422})
    const {rows} = await db.query(`
      WITH movement AS (
        SELECT ma_vt,'' AS ma_lo,'' AS so_seri_vt,'' AS ma_vi_tri,ton00 AS qty
        FROM public.cdvt t
        WHERE ma_kho=$1 AND ($2='' OR ma_vt=$2) AND nam=extract(year FROM $3::date)
          AND $4::boolean IS FALSE AND EXISTS (
            SELECT 1 FROM public.dmvt v WHERE v.ma_vt=t.ma_vt AND lo_yn=0 AND seri_yn=0)
        UNION ALL
        SELECT ma_vt,ma_lo,so_seri_vt,ma_vi_tri,ton00 FROM public.cdbsp
        WHERE ma_kho=$1 AND ($2='' OR ma_vt=$2) AND nam=extract(year FROM $3::date)
        UNION ALL
        SELECT ma_vt,ma_lo,so_seri_vt,ma_vi_tri,sl_nhap-sl_xuat FROM public.ct70bsp t
        WHERE ma_kho=$1 AND ($2='' OR ma_vt=$2) AND ngay_ct BETWEEN $3::date AND current_date
          AND ($4 IS TRUE OR EXISTS (
            SELECT 1 FROM public.dmvt v WHERE v.ma_vt=t.ma_vt AND (lo_yn<>0 OR seri_yn<>0)))
        UNION ALL
        SELECT ma_vt,'','','',sl_nhap-sl_xuat FROM public.ct70 t
        WHERE ma_kho=$1 AND ($2='' OR ma_vt=$2) AND ngay_ct BETWEEN $3::date AND current_date
          AND $4 IS FALSE AND EXISTS (
            SELECT 1 FROM public.dmvt v WHERE v.ma_vt=t.ma_vt AND lo_yn=0 AND seri_yn=0)
      ), combined AS (
        SELECT *,0::numeric AS stored FROM movement
        UNION ALL
        SELECT ma_vt,ma_lo,so_seri_vt,ma_vi_tri,0,ton13 FROM public.cdvt13
        WHERE ma_kho=$1 AND ($2='' OR ma_vt=$2)
      ), sums AS (
        SELECT ma_vt,coalesce(ma_lo,'') AS lot,coalesce(so_seri_vt,'') AS serial,
          coalesce(ma_vi_tri,'') AS location,sum(coalesce(qty,0)) AS calculated,
          sum(coalesce(stored,0)) AS saved
        FROM combined GROUP BY 1,2,3,4
      )
      SELECT ma_vt,lot,serial,location,trim_scale(calculated)::text AS calculated,
        trim_scale(saved)::text AS saved,trim_scale(calculated-saved)::text AS delta,
        count(*) OVER()::int AS total,count(*) FILTER(WHERE calculated<>saved) OVER()::int AS changed
      FROM sums WHERE calculated<>0 OR saved<>0
      ORDER BY (calculated<>saved) DESC,ma_vt,lot,serial,location LIMIT $5 OFFSET $6`,
      [warehouse.trim(),product.trim(),scope.start,scope.ql_vi_tri_yn,size,(Number(page)-1)*size])
    if (!rows.length && page !== '1') throw Object.assign(Error('Trang không tồn tại.'),{status:404})
    return {rows,total:rows[0]?.total ?? 0,changed:rows[0]?.changed ?? 0,page:Number(page),size,
      start:scope.start,through:scope.through,captured}
  } finally {
    try { await db.query('ROLLBACK') } finally { db.release() }
  }
}
