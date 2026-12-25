-- 2026-12-25. Read-only evidence from the local replica.
BEGIN READ ONLY;
SELECT ma_ct,status,post_inventory_yn,post_ledger_yn FROM sys_dmtt
WHERE ma_ct IN ('HDA','PND','PXA') ORDER BY 1,2;
SELECT l FROM regexp_split_to_table(pg_get_functiondef('public.post_hda(json)'::regprocedure),E'\n') l
WHERE l ~* '_post_ledger_yn|delete from ct00';
SELECT p.status,count(*) headers,count(g.stt_rec) gl,count(i.stt_rec) inventory
FROM ph81 p LEFT JOIN (SELECT DISTINCT stt_rec FROM ct00 WHERE ma_ct='HDA') g USING(stt_rec)
LEFT JOIN (SELECT DISTINCT stt_rec FROM ct70 WHERE ma_ct='HDA') i USING(stt_rec)
WHERE p.ma_ct='HDA' GROUP BY p.status;
SELECT ma_ct,count(*),min(ngay_ct),max(ngay_ct) FROM ct00 GROUP BY ma_ct;
SELECT count(*),min(ngay_ct),max(ngay_ct) FROM ct70 WHERE ma_ct='HDA';
SELECT g.ma_ct,count(*),count(distinct d.stt_rec_hda) FROM ph81gt g
JOIN ct81gt d USING(stt_rec) JOIN ph81 p ON p.stt_rec=d.stt_rec_hda
WHERE p.ma_ct='HDA' GROUP BY 1;
ROLLBACK;
