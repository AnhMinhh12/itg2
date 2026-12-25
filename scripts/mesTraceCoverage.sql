BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
WITH demand AS (
  SELECT p.*,h.stt_rec FROM mfkhsx_po_fc p LEFT JOIN ph64 h ON h.so_ct=p.so_ct AND h.ma_kh=p.ma_kh
  WHERE p.nguon_du_lieu='SO'
)
SELECT count(*) so_source,
  count(*) FILTER(WHERE EXISTS(SELECT FROM ct64 d WHERE d.stt_rec=p.stt_rec AND d.ma_vt=p.ma_vt)) exact_item,
  count(*) FILTER(WHERE EXISTS(SELECT FROM ct64 d WHERE d.stt_rec=p.stt_rec AND d.ma_vt=p.ma_vt
    AND d.ngay_gh=p.ngay_giao_hang)) exact_date
FROM demand p;

WITH evidence AS (
  SELECT c.id_oi,c.product_code, bool_or(d.stt_rec IS NOT NULL) has_receipt,
    bool_or(k.stt_rec IS NOT NULL) has_stock, bool_or(b.stt_rec IS NOT NULL) has_lot_record
  FROM mes_oi_confirm c
  LEFT JOIN phlsx h ON h.so_ct=c.production_order AND h.ma_dvcs=c.branch_code
  LEFT JOIN ph74 p ON p.stt_rec=c.stt_rec_pnd AND p.id_oi=c.id_oi AND p.ma_dvcs=c.branch_code AND p.ma_ct='PND'
  LEFT JOIN ct74 d ON d.stt_rec=p.stt_rec AND d.ma_vt=c.product_code AND d.stt_rec_pd1=h.stt_rec
  LEFT JOIN ct70 k ON k.stt_rec=d.stt_rec AND k.ln=d.ln AND k.ma_vt=d.ma_vt AND k.ma_kho=d.ma_kho
  LEFT JOIN ct70bsp b ON b.stt_rec=d.stt_rec AND b.ln=d.ln AND b.ma_vt=d.ma_vt AND b.ma_kho=d.ma_kho
  WHERE c.branch_code='001' GROUP BY c.id_oi,c.product_code
)
SELECT count(*) confirmations,count(*) FILTER(WHERE has_receipt) receipt,
 count(*) FILTER(WHERE has_stock) ledger,count(*) FILTER(WHERE has_lot_record) lot_ledger FROM evidence;
ROLLBACK;

-- Schedule header, item, and work-order keys. Keep all schedule lines in the denominator.
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
WITH schedule_keys AS (
  SELECT m.stt_rec AS doc,h.stt_rec AS work_order,h.mes_scheduling_code=s.mes_scheduling_code AS same_code,
    EXISTS(SELECT FROM ctlsx d WHERE d.stt_rec=h.stt_rec AND d.ma_vt=s.product_code) AS same_item
  FROM mes_scheduling_output s LEFT JOIN mes_scheduling m USING(stt_rec)
  LEFT JOIN phlsx h ON h.so_ct=s.production_order AND h.ma_dvcs=m.ma_dvcs
)
SELECT count(*) AS schedule_lines,count(doc) AS with_header,count(work_order) AS with_order,
  count(*) FILTER(WHERE same_code) AS with_code,
  count(*) FILTER(WHERE same_code AND same_item) AS navigable FROM schedule_keys;
SELECT count(*) AS demand_rows,count(DISTINCT id) AS batches,
  count(*) FILTER(WHERE date0<>ngay_tinh_toan) AS different_dates
FROM mfkhsx_po_fc WHERE nguon_du_lieu='SO';
SELECT count(*) AS lines,count(nullif(trim(so_ct_so1),'')) AS sales_no,
  count(nullif(trim(so_ct_so1_goc),'')) AS original_sales_no FROM ctlsx;
ROLLBACK;
