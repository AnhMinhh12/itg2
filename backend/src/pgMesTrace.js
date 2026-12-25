// Keep each document at its own grain. Joining schedule, defects, labels and
// receipt lines into a single flat result would multiply quantities.
const sales = {
  lines: `SELECT d.ln,d.ma_vt,d.dvt,trim_scale(d.so_luong) AS quantity,d.ngay_gh::date AS delivery
    FROM ct64 d WHERE d.stt_rec=$1 ORDER BY d.ln`,
  due: `SELECT k.ma_vt,k.ngay_gh AS delivery,k.gio_gh,k.ln_item,k.ln,trim_scale(k.so_luong) AS quantity,
      k.close_yn,EXISTS(SELECT FROM ct64 d WHERE d.stt_rec=k.stt_rec AND d.ln=k.ln_item AND d.ma_vt=k.ma_vt) AS item_match
    FROM ctkhgh k WHERE k.stt_rec=$1 AND k.ma_ct='SO1' ORDER BY k.ngay_gh,k.gio_gh,k.ln`,
  deliveries: `SELECT t.so_ct AS shipment,t.ngay_ct,t.ln_so1,t.ma_vt,t.dvt,trim_scale(t.so_luong) AS quantity,p.status
    FROM ph64 h JOIN ct64 d ON d.stt_rec=h.stt_rec
    JOIN ct96 t ON t.stt_rec_so1=d.stt_rec AND t.ln_so1=d.ln AND t.ma_vt=d.ma_vt
    JOIN ph96 p ON p.stt_rec=t.stt_rec AND p.ma_dvcs=h.ma_dvcs AND p.ma_kh=h.ma_kh
    WHERE h.stt_rec=$1 AND t.ma_ct='TO2' ORDER BY t.ngay_ct,t.so_ct,t.ln`,
  demand: `SELECT p.id AS batch,p.date0 AS batch_day,p.ma_vt,p.loai_du_lieu,p.ngay_giao_hang::date AS delivery,
      p.ngay_tinh_toan::date AS plan_day,trim_scale(p.so_luong) AS quantity,
      EXISTS(SELECT FROM ct64 d WHERE d.stt_rec=h.stt_rec AND d.ma_vt=p.ma_vt
        AND d.ngay_gh=p.ngay_giao_hang) AS same_day
    FROM ph64 h JOIN mfkhsx_po_fc p ON p.so_ct=h.so_ct AND p.ma_kh=h.ma_kh
    WHERE h.stt_rec=$1 AND p.nguon_du_lieu='SO'
      AND EXISTS(SELECT FROM ct64 d WHERE d.stt_rec=h.stt_rec AND d.ma_vt=p.ma_vt)
    ORDER BY p.date0 DESC NULLS LAST,p.id DESC,p.ma_vt,p.ngay_giao_hang,p.ngay_tinh_toan,p.stt`
}

const orders = {
  lines: `SELECT ln,ma_vt,dvt,trim_scale(so_luong) AS quantity,ngay_ht::date AS deadline
    FROM ctlsx WHERE stt_rec=$1 ORDER BY ln`,
  schedule: scheduleRows('production')
}

// A schedule document contains multiple lines. Only navigate to a work order
// when both its scheduling code and its item agree with this schedule line.
function scheduleRows(from) {
  const byOrder=from==='production'
  return `SELECT m.so_ct AS schedule_doc,s.production_order,s.machine_code,s.product_code,
      trim_scale(s.quantity) AS quantity,s.uom,s.start_date,s.end_date,s.mes_scheduling_code,s.ln,
      coalesce(h.mes_scheduling_code=s.mes_scheduling_code,false) AS code_match,
      EXISTS(SELECT FROM ctlsx d WHERE d.stt_rec=h.stt_rec AND d.ma_vt=s.product_code) AS in_order
    FROM ${byOrder
      ? 'phlsx h JOIN mes_scheduling_output s ON s.production_order=h.so_ct LEFT JOIN mes_scheduling m ON m.stt_rec=s.stt_rec AND m.ma_dvcs=h.ma_dvcs'
      : 'mes_scheduling m JOIN mes_scheduling_output s ON s.stt_rec=m.stt_rec LEFT JOIN phlsx h ON h.so_ct=s.production_order AND h.ma_dvcs=m.ma_dvcs'}
    WHERE ${byOrder?'h':'m'}.stt_rec=$1
    ORDER BY s.start_date,s.mes_scheduling_code,s.ln`
}

const documents={
  sales:{source:'ph64',queries:sales},
  production:{source:'phlsx',queries:orders},
  schedule:{source:'mes_scheduling',queries:{schedule:scheduleRows('schedule')}}
}

const confirmations = {
  runs: `SELECT c.id_oi,c.product_code,c.machine_code,c.step_code,c.create_date,c.end_date,
      trim_scale(c.complete) AS complete,trim_scale(c.ng) AS ng,c.mes_scheduling_code,
      EXISTS(SELECT FROM mes_scheduling_output s WHERE s.mes_scheduling_code=c.mes_scheduling_code
        AND s.machine_code=c.machine_code AND s.production_order=c.production_order AND s.product_code=c.product_code) AS matched,
      EXISTS(SELECT FROM ctlsx d WHERE d.stt_rec=$1 AND d.ma_vt=c.product_code) AS in_order,
      c.stt_rec_pnd
    FROM runs c ORDER BY c.create_date,c.id_oi,c.product_code`,
  defects: `SELECT c.id_oi,c.product_code,n.error_code,trim_scale(sum(n.ng_qty)) AS ng
    FROM runs c JOIN mes_oi_ng_confirm n USING(id_oi,product_code,production_order,machine_code)
    GROUP BY 1,2,3 ORDER BY 1,2,3`,
  labels: `SELECT DISTINCT c.id_oi,c.product_code,d.ma_lo,d.serial_tem_thung,i.status_qc
    FROM runs c JOIN mes_oi_dong_thung d USING(id_oi,product_code,production_order)
    LEFT JOIN intem_log i ON i.id_tem=d.serial_tem_thung
    WHERE nullif(trim(d.serial_tem_thung),'') IS NOT NULL ORDER BY 1,2,3,4`,
  receipts: `SELECT c.id_oi,c.product_code,p.so_ct,p.ngay_ct,p.status,p.stt_rec,d.ln,d.ma_kho,d.dvt,
      trim_scale(d.so_luong) AS receipt_qty,trim_scale(k.sl_nhap) AS booked_qty,b.ma_lo,b.ma_vi_tri,trim_scale(b.sl_nhap) AS lot_qty
    FROM runs c JOIN ph74 p ON p.stt_rec=c.stt_rec_pnd AND p.id_oi=c.id_oi AND p.ma_dvcs=c.branch_code
    JOIN ct74 d ON d.stt_rec=p.stt_rec AND d.ma_vt=c.product_code AND d.stt_rec_pd1=$1
    LEFT JOIN ct70 k ON k.stt_rec=d.stt_rec AND k.ln=d.ln AND k.ma_vt=d.ma_vt AND k.ma_kho=d.ma_kho
    LEFT JOIN ct70bsp b ON b.stt_rec=d.stt_rec AND b.ln=d.ln AND b.ma_vt=d.ma_vt AND b.ma_kho=d.ma_kho
    WHERE p.ma_ct='PND' ORDER BY c.id_oi,c.product_code,p.ngay_ct,d.ln`
}

// Unit comes from the schedule header. Rows without a header are only counted
// in the offline audit. Candidate orders are diagnostic, never used as links.
const scheduleExceptions = `
  WITH gaps AS MATERIALIZED (
    SELECT m.so_ct AS schedule_doc,s.ln,s.start_date,s.machine_code,s.mes_scheduling_code,
      s.production_order,s.product_code,h.stt_rec AS order_id,h.mes_scheduling_code AS order_code,
      CASE WHEN nullif(trim(s.production_order),'') IS NULL THEN 'Trống số lệnh'
           WHEN h.stt_rec IS NULL THEN 'Không tìm thấy lệnh'
           WHEN nullif(trim(h.mes_scheduling_code),'') IS NULL THEN 'Lệnh thiếu mã lịch'
           WHEN h.mes_scheduling_code<>s.mes_scheduling_code THEN 'Khác mã lịch'
           WHEN NOT EXISTS (SELECT FROM ctlsx d WHERE d.stt_rec=h.stt_rec AND d.ma_vt=s.product_code)
             THEN 'Khác sản phẩm' END AS reason
    FROM mes_scheduling m JOIN mes_scheduling_output s ON s.stt_rec=m.stt_rec
    LEFT JOIN phlsx h ON h.so_ct=s.production_order AND h.ma_dvcs=m.ma_dvcs
    WHERE m.ma_dvcs=$1
  ), issues AS MATERIALIZED (SELECT * FROM gaps WHERE reason IS NOT NULL),
  candidates AS (
    SELECT h.mes_scheduling_code,d.ma_vt,string_agg(DISTINCT h.so_ct,', ' ORDER BY h.so_ct) AS numbers
    FROM phlsx h JOIN ctlsx d ON d.stt_rec=h.stt_rec
    JOIN (SELECT DISTINCT mes_scheduling_code,product_code FROM issues) i
      ON i.mes_scheduling_code=h.mes_scheduling_code AND i.product_code=d.ma_vt
    WHERE h.ma_dvcs=$1 AND nullif(trim(h.mes_scheduling_code),'') IS NOT NULL
    GROUP BY 1,2
  )
  SELECT i.reason,i.schedule_doc,i.production_order,i.product_code,
    (SELECT string_agg(DISTINCT d.ma_vt,', ' ORDER BY d.ma_vt) FROM ctlsx d WHERE d.stt_rec=i.order_id) AS order_items,
    c.numbers AS candidates,i.machine_code,i.start_date,i.mes_scheduling_code,i.order_code,i.ln
  FROM issues i LEFT JOIN candidates c ON c.mes_scheduling_code=i.mes_scheduling_code AND c.ma_vt=i.product_code
  ORDER BY i.start_date DESC NULLS LAST,i.mes_scheduling_code,i.ln`

export async function mesTrace(pool, {kind, number}, user) {
  const fail = (status,message) => { throw Object.assign(Error(message),{status}) }
  if (kind!=='exceptions' && (typeof kind!=='string' || !Object.hasOwn(documents,kind) || typeof number!=='string' || !number.trim() || number.length>50))
    fail(400,'Chọn loại chứng từ và nhập một số chứng từ.')
  if (!user.ma_dvcs) fail(403,'Chưa xác định đơn vị.')
  const db=await pool.connect()
  try {
    await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
    if (kind==='exceptions') {
      const {rows}=await db.query(scheduleExceptions,[user.ma_dvcs])
      return {kind,header:{ma_dvcs:user.ma_dvcs},exceptions:rows}
    }
    const {source,queries}=documents[kind]
    const {rows}=await db.query(`SELECT stt_rec,so_ct,ma_dvcs,ngay_ct,${kind==='schedule'?'NULL AS ma_kh':'ma_kh'},status FROM ${source}
      WHERE so_ct=$1 AND ma_dvcs=$2 LIMIT 2`,[number.trim(),user.ma_dvcs])
    if (!rows.length) fail(404,'Không tìm thấy chứng từ trong đơn vị hiện tại.')
    if (rows.length>1) fail(409,'Số chứng từ không duy nhất trong đơn vị.')
    const header=rows[0]
    const result={kind,header}
    for(const [section,sql] of Object.entries(queries))
      result[section]=(await db.query(sql,[header.stt_rec])).rows
    if(kind==='production'){
      const prefix=`WITH runs AS (SELECT c.* FROM phlsx h JOIN mes_oi_confirm c
        ON c.production_order=h.so_ct AND c.branch_code=h.ma_dvcs WHERE h.stt_rec=$1) `
      for(const [section,sql] of Object.entries(confirmations))
        result[section]=(await db.query(prefix+sql,[header.stt_rec])).rows
    }
    return result
  } finally {
    try { await db.query('ROLLBACK') } finally { db.release() }
  }
}
