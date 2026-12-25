// Pilot restricted to the disposable lab. No arbitrary routine names from requests.
const targets = {
  ph74: ['PND','ct74','sl_nhap'],
  ph84: ['PXA','ct84','sl_xuat'],
  ph81: ['HDA','ct81','sl_xuat'],
}

export async function postLabVoucher(client, table, row, status) {
  if (process.env.ITG_VOUCHER_LAB !== '1' || !Object.hasOwn(targets,table)) return
  const [code,detail,qty] = targets[table]
  const {rows:[guard]} = await client.query("SELECT current_setting('itg2.lab',true) AS lab")
  if (guard.lab !== 'itg2_voucher_lab' || row.ma_ct !== code || !/^[A-Z0-9]+$/.test(row.stt_rec.trim()))
    throw Error('Sai môi trường thử hoặc loại chứng từ.')
  const {rows:[flags]} = await client.query('SELECT post_inventory_yn,post_ledger_yn FROM sys_dmtt WHERE ma_ct=$1 AND status=$2',[code,status])
  if (!flags) throw Object.assign(Error('Thiếu cấu hình trạng thái.'),{status:409})
  const approved = flags.post_inventory_yn
  if (approved) {
    const invalid = await client.query(`SELECT 1 FROM ${detail} d LEFT JOIN dmvt v USING(ma_vt)
      LEFT JOIN dmkho k USING(ma_kho) WHERE d.stt_rec=$1 AND
      (v.ma_vt IS NULL OR k.ma_kho IS NULL OR k.ma_dvcs IS DISTINCT FROM $2 OR
       d.dvt IS DISTINCT FROM v.dvt OR d.he_so IS DISTINCT FROM 1 OR
       v.lo_yn IS DISTINCT FROM 0 OR v.seri_yn IS DISTINCT FROM 0 OR k.ql_vi_tri_yn IS NOT FALSE)
      LIMIT 1`,[row.stt_rec,row.ma_dvcs])
    if (invalid.rowCount) throw Object.assign(Error('Lab chỉ hỗ trợ kho cùng đơn vị, ĐVT gốc, không lô/serial/vị trí.'),{status:409})
    const {rowCount}=await client.query(`SELECT 1 FROM ${detail} WHERE stt_rec=$1 LIMIT 1`,[row.stt_rec])
    if (!rowCount) throw Object.assign(Error('Phiếu thiếu dòng chi tiết.'),{status:409})
  }
  await client.query(`SELECT public.post_${code.toLowerCase()}(json_build_object('stt_rec',$1::text,'ct_data_del','[]'::json))`,[row.stt_rec.trim()])
  // post_pnd refreshes ctlo only. Non-lot items have no ctlo row.
  if (code==='PND') await client.query(`
    SELECT public.inrecalcurrstock_v2(json_build_object('ct_name','ct74','ct_data',json_agg(x)))
    FROM (SELECT DISTINCT d.ma_vt,d.ma_kho FROM ct74 d JOIN dmvt v USING(ma_vt)
          JOIN dmkho k USING(ma_kho)
          WHERE d.stt_rec=$1 AND v.lo_yn=0 AND v.seri_yn=0 AND k.ql_vi_tri_yn IS FALSE) x
    HAVING count(*)>0`,[row.stt_rec])
  // Verify inventory lines independently: a successful function return is insufficient.
  const {rows:[counts]} = await client.query(`
    WITH expected AS (
      SELECT d.ln,d.ma_vt,d.ma_kho,round(d.so_luong*d.he_so,sys_getoptions('M_ROUND_SL')::int) qty
      FROM ${detail} d JOIN dmvt v USING(ma_vt) WHERE d.stt_rec=$1 AND v.vt_ton_kho
    ), actual AS (SELECT ln,ma_vt,ma_kho,${qty} qty FROM ct70 WHERE stt_rec=$1)
    SELECT (SELECT count(*)::int FROM actual) AS posted,
      (SELECT count(*) FROM actual)<>(SELECT count(*) FROM expected) OR EXISTS(SELECT FROM expected e FULL JOIN actual a USING(ln,ma_vt,ma_kho)
        WHERE e.qty IS NULL OR a.qty IS NULL OR a.qty<>e.qty OR e.qty<=0) AS mismatch`,[row.stt_rec])
  if (approved ? (!counts.posted || counts.mismatch) : counts.posted)
    throw Object.assign(Error('Sổ kho không khớp chi tiết. Đã hoàn tác.'),{status:409})
  const {rows:[gl]} = await client.query(`SELECT count(*)::int n, sum(ps_no)=sum(ps_co) balanced
    FROM ct00 WHERE stt_rec=$1`,[row.stt_rec])
  // post_hda(json) explicitly resets _post_ledger_yn before the GL branch.
  if (flags.post_ledger_yn && code!=='HDA' ? (!gl.n || !gl.balanced) : gl.n)
    throw Object.assign(Error('Sổ cái không khớp trạng thái.'),{status:409})
  const negative = await client.query(`SELECT 1 FROM cdvt13 s JOIN ${detail} d USING(ma_vt,ma_kho)
    WHERE d.stt_rec=$1 AND s.ton13<0 LIMIT 1`,[row.stt_rec])
  if (negative.rowCount) throw Object.assign(Error('Lab chặn tồn âm.'),{status:409})
}
