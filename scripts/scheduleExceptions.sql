-- Offline audit across units, including records with no identifiable unit.
BEGIN READ ONLY;
COPY (
 WITH checks AS (
  SELECT m.ma_dvcs,m.so_ct,s.ln,s.start_date,s.machine_code,s.mes_scheduling_code,
    s.production_order,s.product_code,h.stt_rec AS order_id,h.mes_scheduling_code AS order_code,
    CASE WHEN m.stt_rec IS NULL THEN 'Thiếu đầu phiếu'
      WHEN nullif(trim(s.production_order),'') IS NULL THEN 'Trống số lệnh'
      WHEN h.stt_rec IS NULL THEN 'Không tìm thấy lệnh'
      WHEN nullif(trim(h.mes_scheduling_code),'') IS NULL THEN 'Lệnh thiếu mã lịch'
      WHEN h.mes_scheduling_code<>s.mes_scheduling_code THEN 'Khác mã lịch'
      WHEN NOT EXISTS (SELECT FROM ctlsx d WHERE d.stt_rec=h.stt_rec AND d.ma_vt=s.product_code)
        THEN 'Khác sản phẩm' END AS reason
  FROM mes_scheduling_output s LEFT JOIN mes_scheduling m USING(stt_rec)
  LEFT JOIN phlsx h ON h.so_ct=s.production_order AND h.ma_dvcs=m.ma_dvcs
 ), issues AS MATERIALIZED (SELECT * FROM checks WHERE reason IS NOT NULL)
 SELECT i.reason,i.ma_dvcs,i.so_ct,i.ln,i.start_date,i.machine_code,i.mes_scheduling_code,
   i.production_order,i.product_code,i.order_code,
   (SELECT string_agg(DISTINCT d.ma_vt,', ' ORDER BY d.ma_vt) FROM ctlsx d WHERE d.stt_rec=i.order_id),
   (SELECT string_agg(DISTINCT h.so_ct,', ' ORDER BY h.so_ct)
    FROM phlsx h JOIN ctlsx d ON d.stt_rec=h.stt_rec
    WHERE h.ma_dvcs=i.ma_dvcs AND h.mes_scheduling_code=i.mes_scheduling_code AND d.ma_vt=i.product_code
      AND nullif(trim(h.mes_scheduling_code),'') IS NOT NULL)
 FROM issues i ORDER BY i.reason,i.start_date DESC,i.mes_scheduling_code,i.ln
) TO STDOUT WITH CSV;
ROLLBACK;
