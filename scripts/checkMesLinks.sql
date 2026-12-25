BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SELECT count(*) confirmations, count(DISTINCT id_oi) oi_ids,
  count(DISTINCT (id_oi,product_code)) confirmation_keys,
  count(*) FILTER(WHERE EXISTS(SELECT FROM phlsx h WHERE h.so_ct=c.production_order)) order_match,
  count(*) FILTER(WHERE EXISTS(SELECT FROM phlsx h JOIN ctlsx d USING(stt_rec)
    WHERE h.so_ct=c.production_order AND d.ma_vt=c.product_code)) order_item_match,
  count(*) FILTER(WHERE EXISTS(SELECT FROM mes_scheduling_output s
    WHERE s.mes_scheduling_code=c.mes_scheduling_code AND s.machine_code=c.machine_code
      AND s.product_code=c.product_code AND s.production_order=c.production_order)) schedule_match
FROM mes_oi_confirm c;
SELECT count(*) schedules, count(DISTINCT mes_scheduling_code) codes,
  count(*) FILTER(WHERE trim(sale_order)<>'') sales_refs FROM mes_scheduling_output;
SELECT count(*) order_lines, count(*) FILTER(WHERE trim(stt_rec_so1)<>'') sales_refs,
  count(*) FILTER(WHERE trim(stt_rec_so1_goc)<>'') original_sales_refs FROM ctlsx;
SELECT count(*) order_headers, count(DISTINCT so_ct) order_numbers FROM phlsx;
SELECT count(*) inventory_rows FROM cdvt13;
ROLLBACK;
