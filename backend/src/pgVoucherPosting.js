// Pilot restricted to the disposable lab. No arbitrary routine names from requests.
// Supports 8 inventory vouchers (PND, PXA, HDA, HDF, PR1, PXC, PXB, YCN) with lot (lo_yn=1),
// serial (seri_yn=1), bin location (ql_vi_tri_yn), UOM conversions (dmqddvt), foreign currency (dmnt/ty_gia),
// QC gate on PND, and independent ledger checks; plus 7 non-inventory workflow/price/QC vouchers
// (SQ1, SO1, TO2, BG0, PO1, IQC, PQC). Note: post_qcc is an upstream no-op.
const targets = {
  ph74: ['PND', 'ct74', 'sl_nhap'],
  ph84: ['PXA', 'ct84', 'sl_xuat'],
  ph81: ['HDA', 'ct81', 'sl_xuat'],
  ph76: ['HDF', 'ct76', 'sl_nhap'],
  ph77: ['PR1', 'ct77', 'sl_nhap'],
  ph86: ['PXC', 'ct86', 'sl_xuat'],
  ph85: ['PXB', 'ct85', 'transfer'],
  phycn: ['YCN', 'ctycn', 'sl_nhap'],
}

const workflowTargets = {
  ph61: ['SQ1', 'json'],
  ph64: ['SO1', 'json'],
  ph96: ['TO2', 'json'],
  phbgncc: ['BG0', 'json'],
  ph94: ['PO1', 'json'],
  phiqc: ['IQC', 'varchar'],
  phpqc: ['PQC', 'json'],
}

export async function postLabVoucher(client, table, row, status) {
  if (process.env.ITG_VOUCHER_LAB !== '1') return
  if (Object.hasOwn(workflowTargets, table)) {
    const [code, argMode] = workflowTargets[table]
    const { rows: [guard] } = await client.query("SELECT current_setting('itg2.lab',true) AS lab")
    const sttRec = String(row.stt_rec || '').trim()
    if (guard.lab !== 'itg2_voucher_lab' || row.ma_ct !== code || !/^[A-Z0-9]+$/.test(sttRec)) {
      throw Error('Sai môi trường thử hoặc loại chứng từ.')
    }
    if (argMode === 'varchar') {
      await client.query(`SELECT public.post_${code.toLowerCase()}($1::varchar)`, [sttRec])
    } else {
      await client.query(`SELECT public.post_${code.toLowerCase()}(json_build_object('stt_rec',$1::text,'ct_data_del','[]'::json))`, [sttRec])
    }
    return
  }
  if (!Object.hasOwn(targets, table)) return
  const [code, detail, qty] = targets[table]
  const voucherCode = String(row.ma_ct || '').trim()
  const allowedCodes = table === 'ph81' ? ['HDA', 'DX2'] : [code]
  const { rows: [guard] } = await client.query("SELECT current_setting('itg2.lab',true) AS lab")
  if (guard.lab !== 'itg2_voucher_lab' || !allowedCodes.includes(voucherCode) || !/^[A-Z0-9]+$/.test(row.stt_rec.trim()))
    throw Error('Sai môi trường thử hoặc loại chứng từ.')
  const { rows: [flags] } = await client.query('SELECT post_inventory_yn,post_ledger_yn FROM sys_dmtt WHERE ma_ct=$1 AND status=$2', [voucherCode, status])
  if (!flags) throw Object.assign(Error('Thiếu cấu hình trạng thái.'), { status: 409 })
  const approved = flags.post_inventory_yn

  if (approved) {
    // 1. Validate currency & exchange rate
    const maNt = String(row.ma_nt || 'VND').trim().toUpperCase()
    const tyGia = Number(row.ty_gia)
    const { rowCount: ntOk } = await client.query(`SELECT 1 FROM dmnt WHERE upper(trim(ma_nt::text))=$1 AND status='1' LIMIT 1`, [maNt])
    if (!ntOk || !Number.isFinite(tyGia) || tyGia <= 0 || (maNt === 'VND' && tyGia !== 1)) {
      throw Object.assign(Error('Mã ngoại tệ hoặc tỷ giá không hợp lệ.'), { status: 409 })
    }

    // 2. Validate items, warehouses (same unit), and UOM / conversion factor (dmqddvt)
    const transferWhCheck = qty === 'transfer'
      ? `LEFT JOIN dmkho kn ON kn.ma_kho = d.ma_khon`
      : ''
    const transferWhCond = qty === 'transfer'
      ? `OR kn.ma_kho IS NULL OR kn.ma_dvcs IS DISTINCT FROM $2 OR d.ma_kho = d.ma_khon`
      : ''
    const invalid = await client.query(`
      SELECT 1 FROM ${detail} d
      LEFT JOIN dmvt v USING(ma_vt)
      LEFT JOIN dmkho k ON k.ma_kho = d.ma_kho
      ${transferWhCheck}
      WHERE d.stt_rec = $1 AND (
        v.ma_vt IS NULL OR k.ma_kho IS NULL OR k.ma_dvcs IS DISTINCT FROM $2
        ${transferWhCond}
        OR d.he_so IS NULL OR d.he_so <= 0
        OR NOT (
          (d.dvt = v.dvt AND d.he_so = 1)
          OR EXISTS (
            SELECT 1 FROM dmqddvt q
            WHERE q.ma_vt = v.ma_vt AND q.dvt = d.dvt AND q.he_so = d.he_so AND q.status = '1'
          )
        )
      )
      LIMIT 1`, [row.stt_rec, row.ma_dvcs])
    if (invalid.rowCount) {
      throw Object.assign(Error('Vật tư, kho (đơn vị), hoặc quy đổi ĐVT không hợp lệ.'), { status: 409 })
    }

    const { rowCount } = await client.query(`SELECT 1 FROM ${detail} WHERE stt_rec=$1 LIMIT 1`, [row.stt_rec])
    if (!rowCount) throw Object.assign(Error('Phiếu thiếu dòng chi tiết.'), { status: 409 })

    // 3. Validate lot (lo_yn=1), serial (seri_yn=1), and bin location (ql_vi_tri_yn=true) against ctlo
    const { rows: [bspReq] } = await client.query(`
      WITH req AS (
        SELECT d.ma_vt, d.ma_kho,
               bool_or(v.lo_yn = 1) AS need_lot,
               bool_or(v.seri_yn = 1) AS need_serial,
               bool_or(k.ql_vi_tri_yn IS TRUE) AS need_loc,
               round(sum(d.so_luong * d.he_so), sys_getoptions('M_ROUND_SL')::int) AS qty
        FROM ${detail} d
        JOIN dmvt v USING(ma_vt)
        JOIN dmkho k ON k.ma_kho = d.ma_kho
        WHERE d.stt_rec = $1 AND (v.lo_yn = 1 OR v.seri_yn = 1 OR k.ql_vi_tri_yn IS TRUE)
        GROUP BY d.ma_vt, d.ma_kho
      ), got AS (
        SELECT ma_vt, ma_kho,
               bool_or(coalesce(ma_lo, '') = '') AS missing_lot,
               bool_or(coalesce(so_seri_vt, '') = '') AS missing_serial,
               bool_or(coalesce(ma_vi_tri, '') = '') AS missing_loc,
               round(sum(so_luong * he_so), sys_getoptions('M_ROUND_SL')::int) AS qty
        FROM ctlo
        WHERE stt_rec = $1
        GROUP BY ma_vt, ma_kho
      )
      SELECT EXISTS (
        SELECT 1 FROM req r LEFT JOIN got g USING(ma_vt, ma_kho)
        WHERE g.qty IS NULL OR g.qty <> r.qty
           OR (r.need_lot AND g.missing_lot)
           OR (r.need_serial AND g.missing_serial)
           OR (r.need_loc AND g.missing_loc)
      ) AS bad_bsp`, [row.stt_rec])
    if (bspReq.bad_bsp) {
      throw Object.assign(Error('Thiếu hoặc lệch dòng chi tiết lô/serial/vị trí trong ctlo.'), { status: 409 })
    }

    // 4. QC Gate for production receipts linked to an OI confirmation
    if (code === 'PND' && row.id_oi && String(row.id_oi).trim() !== '') {
      const { rows: badQc } = await client.query(`
        SELECT t.id_tem, COALESCE(t.status_qc, 0) AS status_qc
        FROM ct74 d
        JOIN mes_oi_dong_thung dt ON dt.id_oi = $2 AND dt.product_code = d.ma_vt
        JOIN intem_log t ON t.id_tem = dt.serial_tem_thung
        WHERE d.stt_rec = $1 AND COALESCE(t.status_qc, 0) <> 3
        LIMIT 1`, [row.stt_rec, String(row.id_oi).trim()])
      if (badQc.length) {
        throw Object.assign(
          Error(`Chặn nhập kho PND: tem ${badQc[0].id_tem} chưa đạt OQC (mã ${badQc[0].status_qc}).`),
          { status: 409 }
        )
      }
    }
  }

  await client.query(`SELECT public.post_${code.toLowerCase()}(json_build_object('stt_rec',$1::text,'ct_data_del','[]'::json))`, [row.stt_rec.trim()])

  // post_pnd/post_hdf/post_pr1/post_ycn refresh ctlo only. Non-lot/non-serial/non-location items have no ctlo row.
  if (['PND', 'HDF', 'PR1', 'YCN'].includes(code)) {
    await client.query(`
      SELECT public.inrecalcurrstock_v2(json_build_object('ct_name',$2::text,'ct_data',json_agg(x)))
      FROM (SELECT DISTINCT d.ma_vt,d.ma_kho FROM ${detail} d JOIN dmvt v USING(ma_vt)
            JOIN dmkho k USING(ma_kho)
            WHERE d.stt_rec=$1 AND v.lo_yn=0 AND v.seri_yn=0 AND k.ql_vi_tri_yn IS FALSE) x
      HAVING count(*)>0`, [row.stt_rec, detail])
  }

  // 5. Verify inventory ledger (ct70) independently
  // Note: post_pxb posts outbound (sl_xuat) under stt_rec and inbound (sl_nhap) with stt_rec_dc = stt_rec.
  const { rows: [counts] } = qty === 'transfer'
    ? await client.query(`
      WITH expected AS (
        SELECT d.ln,d.ma_vt,round(d.so_luong*d.he_so,sys_getoptions('M_ROUND_SL')::int) qty
        FROM ${detail} d JOIN dmvt v USING(ma_vt) WHERE d.stt_rec=$1 AND v.vt_ton_kho
      ), actual AS (SELECT ln,ma_vt,sum(coalesce(sl_xuat,0)) sx,sum(coalesce(sl_nhap,0)) sn FROM ct70 WHERE stt_rec=$1 OR stt_rec_dc=$1 GROUP BY ln,ma_vt)
      SELECT (SELECT count(*)::int FROM ct70 WHERE stt_rec=$1 OR stt_rec_dc=$1) AS posted,
        (SELECT count(*) FROM actual)<>(SELECT count(*) FROM expected) OR EXISTS(
          SELECT FROM expected e FULL JOIN actual a USING(ln,ma_vt)
          WHERE e.qty IS NULL OR a.sx IS NULL OR a.sx<>e.qty OR a.sn<>e.qty OR e.qty<=0) AS mismatch`, [row.stt_rec])
    : await client.query(`
      WITH expected AS (
        SELECT d.ln,d.ma_vt,d.ma_kho,round(d.so_luong*d.he_so,sys_getoptions('M_ROUND_SL')::int) qty
        FROM ${detail} d JOIN dmvt v USING(ma_vt) WHERE d.stt_rec=$1 AND v.vt_ton_kho
      ), actual AS (SELECT ln,ma_vt,ma_kho,${qty} qty FROM ct70 WHERE stt_rec=$1)
      SELECT (SELECT count(*)::int FROM actual) AS posted,
        (SELECT count(*) FROM actual)<>(SELECT count(*) FROM expected) OR EXISTS(SELECT FROM expected e FULL JOIN actual a USING(ln,ma_vt,ma_kho)
          WHERE e.qty IS NULL OR a.qty IS NULL OR a.qty<>e.qty OR e.qty<=0) AS mismatch`, [row.stt_rec])
  if (approved ? (!counts.posted || counts.mismatch) : counts.posted)
    throw Object.assign(Error('Sổ kho không khớp chi tiết. Đã hoàn tác.'), { status: 409 })

  // 6. Verify GL balance in both base currency and transaction currency.
  // Upstream erp_full posts ct00 for HDF, PND, PXA (and HDA until 2024-10-04); PXB/PXC have 0 historical ct00 rows.
  const { rows: [gl] } = qty === 'transfer'
    ? await client.query(`
      SELECT count(*)::int n,
             (sum(coalesce(ps_no, 0)) = sum(coalesce(ps_co, 0))) AS balanced,
             (sum(coalesce(ps_no_nt, 0)) = sum(coalesce(ps_co_nt, 0))) AS balanced_nt
      FROM ct00 WHERE btrim(stt_rec) IN (btrim($1::text), substr(btrim($1::text), 1, GREATEST(length(btrim($1::text)) - 3, 0)) || 'PNF')`, [row.stt_rec])
    : await client.query(`
      SELECT count(*)::int n,
             (sum(coalesce(ps_no, 0)) = sum(coalesce(ps_co, 0))) AS balanced,
             (sum(coalesce(ps_no_nt, 0)) = sum(coalesce(ps_co_nt, 0))) AS balanced_nt
      FROM ct00 WHERE stt_rec=$1`, [row.stt_rec])
  const expectsGl = flags.post_ledger_yn && !['HDA', 'PXB', 'PXC'].includes(code)
  if (expectsGl ? (!gl.n || !gl.balanced || !gl.balanced_nt) : (gl.n && (!gl.balanced || !gl.balanced_nt)))
    throw Object.assign(Error('Sổ cái không khớp trạng thái hoặc lệch Nợ/Có ngoại tệ.'), { status: 409 })

  // 7. Block negative stock across all affected (ma_vt, ma_kho)
  const negQuery = qty === 'transfer'
    ? `SELECT 1 FROM cdvt13 s JOIN ${detail} d ON s.ma_vt=d.ma_vt AND (s.ma_kho=d.ma_kho OR s.ma_kho=d.ma_khon) WHERE d.stt_rec=$1 AND s.ton13<0 LIMIT 1`
    : `SELECT 1 FROM cdvt13 s JOIN ${detail} d USING(ma_vt,ma_kho) WHERE d.stt_rec=$1 AND s.ton13<0 LIMIT 1`
  const negative = await client.query(negQuery, [row.stt_rec])
  if (negative.rowCount) throw Object.assign(Error('Lab chặn tồn âm.'), { status: 409 })

  // 8. Independently verify ct70bsp across all 5 dimensions (item, warehouse, lot, serial, location)
  if (qty !== 'transfer') {
    const { rows: [bsp] } = await client.query(`
      WITH expected AS (
        SELECT ma_vt, ma_kho, coalesce(ma_lo,'') AS ma_lo, coalesce(so_seri_vt,'') AS so_seri_vt,
               coalesce(ma_vi_tri,'') AS ma_vi_tri,
               round(sum(so_luong * he_so), sys_getoptions('M_ROUND_SL')::int) AS qty
        FROM ctlo
        WHERE stt_rec = $1
          AND (coalesce(ma_lo,'') <> '' OR coalesce(so_seri_vt,'') <> '' OR coalesce(ma_vi_tri,'') <> '')
        GROUP BY 1,2,3,4,5
      ), actual AS (
        SELECT ma_vt, ma_kho, coalesce(ma_lo,'') AS ma_lo, coalesce(so_seri_vt,'') AS so_seri_vt,
               coalesce(ma_vi_tri,'') AS ma_vi_tri,
               sum(${qty}) AS qty
        FROM ct70bsp
        WHERE stt_rec = $1
        GROUP BY 1,2,3,4,5
      )
      SELECT (SELECT count(*)::int FROM actual) AS posted,
        (SELECT count(*) FROM expected) > 0 AS has_bsp,
        EXISTS (SELECT FROM expected e FULL JOIN actual a USING(ma_vt, ma_kho, ma_lo, so_seri_vt, ma_vi_tri)
                WHERE e.qty IS NULL OR a.qty IS NULL OR a.qty <> e.qty) AS mismatch`, [row.stt_rec])
    if (approved && bsp.has_bsp && (!bsp.posted || bsp.mismatch))
      throw Object.assign(Error('Sổ chi tiết ct70bsp (lô/serial/vị trí) không khớp ctlo. Đã hoàn tác.'), { status: 409 })
    if (!approved && bsp.posted)
      throw Object.assign(Error('Sổ chi tiết ct70bsp chưa được xóa khi hủy/bỏ duyệt.'), { status: 409 })
  }
}
