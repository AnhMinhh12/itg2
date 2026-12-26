// Native PostgreSQL replacements for the 2 reports that previously called lib.dblink.
// Zero external database connections, zero hardcoded credentials, strictly parameterized SQL.

function isoDate(val, fallback) {
  if (typeof val !== 'string') return fallback
  const s = val.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  return fallback
}

export async function runSerialCartonReport(pool, { values = {}, limit = 100, offset = 0 } = {}) {
  const dfrom = isoDate(values.dfrom, '2026-01-01')
  const dto = isoDate(values.dto, '2026-12-31')
  const serial = String(values.cserial || values.serial_tem || values.keyword || '').trim()
  const item = String(values.cma_vt || values.ma_vt || '').trim()
  const wh = String(values.cma_kho || values.ma_kho || '').trim()

  const { rows } = await pool.query(
    `SELECT row_number() OVER (ORDER BY l.ngay_ct DESC, l.stt_rec DESC, l.ln) AS stt,
            l.ngay_ct::text AS ngay_ct,
            l.so_ct,
            l.ma_ct,
            coalesce(l.so_seri_vt, '') AS serial_tem,
            l.ma_vt,
            coalesce(v.ten_vt, '') AS ten_vt,
            coalesce(l.ma_kho, '') AS ma_kho,
            coalesce(l.ma_vi_tri, '') AS ma_vi_tri,
            coalesce(l.ma_lo, '') AS ma_lo,
            l.nxt,
            trim_scale(coalesce(l.so_luong, 0))::text AS so_luong,
            count(*) OVER()::int AS total
     FROM public.ctlo l
     LEFT JOIN public.dmvt v ON v.ma_vt = l.ma_vt
     WHERE l.ngay_ct BETWEEN $1::date AND $2::date
       AND ($3 = '' OR coalesce(l.so_seri_vt, '') ILIKE '%' || $3 || '%')
       AND ($4 = '' OR l.ma_vt = $4)
       AND ($5 = '' OR l.ma_kho = $5)
     ORDER BY l.ngay_ct DESC, l.stt_rec DESC, l.ln
     LIMIT $6 OFFSET $7`,
    [dfrom, dto, serial, item, wh, limit, offset]
  )
  return {
    ok: true,
    engine: 'postgresql-native',
    function: 'bcnxtserialcarton_local',
    replacesDblink: true,
    note: 'Đọc trực tiếp từ public.ctlo nội bộ (không phụ thuộc apilogentry / lib.dblink).',
    total: rows[0]?.total ?? 0,
    rows,
  }
}

export async function runAbnormalShotReport(pool, { values = {}, limit = 100, offset = 0 } = {}) {
  const dfrom = isoDate(values.dfrom, '2026-01-01')
  const dto = isoDate(values.dto, '2026-12-31')
  const line = String(values.cline_code || values.line_code || values.keyword || '').trim()

  const { rows } = await pool.query(
    `WITH sampled AS (
       SELECT line_code,
              machine_code,
              device_code,
              quantity,
              lag(quantity) OVER (PARTITION BY line_code, machine_code ORDER BY logtime, id) AS prev_qty,
              logtime
       FROM public.iot_data_production
       WHERE logtime >= $1::date
         AND logtime < ($2::date + interval '1 day')
         AND ($3 = '' OR line_code = $3 OR machine_code = $3)
     ), flagged AS (
       SELECT line_code,
              machine_code,
              device_code,
              quantity,
              prev_qty,
              (quantity - prev_qty) AS delta_shot,
              logtime::text AS logtime
       FROM sampled
       WHERE prev_qty IS NOT NULL
         AND (quantity < prev_qty OR (quantity - prev_qty) > 100)
     )
     SELECT row_number() OVER (ORDER BY logtime DESC) AS stt,
            line_code,
            machine_code,
            device_code,
            prev_qty,
            quantity,
            delta_shot,
            logtime,
            count(*) OVER()::int AS total
     FROM flagged
     ORDER BY logtime DESC
     LIMIT $4 OFFSET $5`,
    [dfrom, dto, line, limit, offset]
  )
  return {
    ok: true,
    engine: 'postgresql-native',
    function: 'bcsoshotbatthuong_local',
    replacesDblink: true,
    note: 'Tính từ public.iot_data_production nội bộ (không phụ thuộc HTMP_3SIOTHUB_DATA / lib.dblink).',
    total: rows[0]?.total ?? 0,
    rows,
  }
}

export async function runInSo1Report(pool, { values = {}, limit = 100, offset = 0 } = {}) {
  const dfrom = isoDate(values.dfrom, '2026-12-01')
  const dto = isoDate(values.dto, '2026-12-20')
  const wh = String(values.cma_kho || '').trim()
  const item = String(values.cma_vt || '').trim()
  const tk = String(values.ctk_vt || '').trim()
  const dvcs = String(values.cma_dvcs || '').trim()

  const { rows: [startRow] } = await pool.query(`SELECT public.sys_getstartdate($1::date) AS sdate`, [dfrom])
  const startDate = startRow?.sdate ? String(startRow.sdate).slice(0, 10) : `${dfrom.slice(0, 4)}-01-01`
  const startYear = Number(startDate.slice(0, 4))

  const whCond = `($4 = '' OR k.ma_kho = ANY(string_to_array($4, ','))) AND ($7 = '' OR k.ma_dvcs = ANY(string_to_array($7, ',')))`
  const { rows: [openRow] } = await pool.query(
    `SELECT coalesce(sum(ton), 0)::numeric AS sl_ton,
            coalesce(sum(du), 0)::numeric AS tien_ton
     FROM (
       SELECT sum(c.ton00) AS ton, sum(c.du00) AS du
       FROM public.cdvt c
       JOIN public.dmkho k ON k.ma_kho = c.ma_kho
       WHERE c.nam = $1
         AND ${whCond}
         AND ($5 = '' OR c.ma_vt = ANY(string_to_array($5, ',')))
       UNION ALL
       SELECT sum(coalesce(t.sl_nhap, 0) - coalesce(t.sl_xuat, 0)) AS ton,
              sum(coalesce(t.tien_nhap, 0) - coalesce(t.tien_xuat, 0)) AS du
       FROM public.ct70 t
       JOIN public.dmkho k ON k.ma_kho = t.ma_kho
       WHERE t.ngay_ct >= $2::date AND t.ngay_ct < $3::date
         AND ${whCond}
         AND ($5 = '' OR t.ma_vt = ANY(string_to_array($5, ',')))
         AND ($6 = '' OR t.tk_vt = ANY(string_to_array($6, ',')))
     ) s`,
    [startYear, startDate, dfrom, wh, item, tk, dvcs]
  )

  const { rows: [sumRow] } = await pool.query(
    `SELECT count(*)::int AS total,
            coalesce(sum(t.sl_nhap), 0)::numeric AS sl_nhap,
            coalesce(sum(t.sl_xuat), 0)::numeric AS sl_xuat,
            coalesce(sum(t.tien_nhap), 0)::numeric AS tien_nhap,
            coalesce(sum(t.tien_xuat), 0)::numeric AS tien_xuat
     FROM public.ct70 t
     JOIN public.dmkho k ON k.ma_kho = t.ma_kho
     WHERE t.ngay_ct BETWEEN $1::date AND $2::date
       AND ($3 = '' OR k.ma_kho = ANY(string_to_array($3, ',')))
       AND ($4 = '' OR t.ma_vt = ANY(string_to_array($4, ',')))
       AND ($5 = '' OR t.tk_vt = ANY(string_to_array($5, ',')))
       AND ($6 = '' OR k.ma_dvcs = ANY(string_to_array($6, ',')))`,
    [dfrom, dto, wh, item, tk, dvcs]
  )

  const { rows } = await pool.query(
    `SELECT row_number() OVER (ORDER BY t.ngay_ct DESC, t.so_ct, t.stt_rec) AS stt,
            t.ngay_ct::text AS ngay_ct,
            t.ma_ct,
            t.so_ct,
            t.ma_kh,
            coalesce(kh.ten_kh, '') AS ten_kh,
            coalesce(t.dien_giai, '') AS dien_giai,
            t.ma_kho,
            t.ma_vt,
            coalesce(v.ten_vt, '') AS ten_vt,
            t.tk_vt,
            t.ma_nx,
            coalesce(t.gia, 0) AS gia,
            coalesce(t.sl_nhap, 0) AS sl_nhap,
            coalesce(t.tien_nhap, 0) AS tien_nhap,
            coalesce(t.sl_xuat, 0) AS sl_xuat,
            coalesce(t.tien_xuat, 0) AS tien_xuat,
            t.ma_nt,
            t.ty_gia,
            t.stt_rec
     FROM public.ct70 t
     JOIN public.dmkho k ON k.ma_kho = t.ma_kho
     LEFT JOIN public.dmvt v ON v.ma_vt = t.ma_vt
     LEFT JOIN public.dmkh kh ON kh.ma_kh = t.ma_kh
     WHERE t.ngay_ct BETWEEN $1::date AND $2::date
       AND ($3 = '' OR k.ma_kho = ANY(string_to_array($3, ',')))
       AND ($4 = '' OR t.ma_vt = ANY(string_to_array($4, ',')))
       AND ($5 = '' OR t.tk_vt = ANY(string_to_array($5, ',')))
       AND ($6 = '' OR k.ma_dvcs = ANY(string_to_array($6, ',')))
     ORDER BY t.ngay_ct DESC, t.so_ct, t.stt_rec
     LIMIT $7 OFFSET $8`,
    [dfrom, dto, wh, item, tk, dvcs, limit, offset]
  )

  const openSl = Number(openRow?.sl_ton || 0)
  const openTien = Number(openRow?.tien_ton || 0)
  const summaryRow = {
    systotal: 1,
    sysorder: 0,
    dien_giai: 'Tổng phát sinh / Tồn cuối kỳ',
    sl_nhap: Number(sumRow?.sl_nhap || 0),
    sl_xuat: Number(sumRow?.sl_xuat || 0),
    tien_nhap: Number(sumRow?.tien_nhap || 0),
    tien_xuat: Number(sumRow?.tien_xuat || 0),
    sl_ton: openSl + Number(sumRow?.sl_nhap || 0) - Number(sumRow?.sl_xuat || 0),
    tien_ton: openTien + Number(sumRow?.tien_nhap || 0) - Number(sumRow?.tien_xuat || 0),
  }

  return {
    ok: true,
    engine: 'postgresql-native',
    pgFunction: 'inso1_local_pg15',
    note: 'Thay thế ins_where (hàm gốc tham chiếu ct70.tien_nt_n không tồn tại trong schema).',
    total: Number(sumRow?.total || 0),
    summaryRow,
    rows,
  }
}

export async function runSoBkCtHangTraLaiReport(pool, { values = {}, limit = 100, offset = 0 } = {}) {
  const dfrom = isoDate(values.dfrom, '2026-12-01')
  const dto = isoDate(values.dto, '2026-12-20')
  const dvcs = String(values.cma_dvcs || '').trim()
  const kh = String(values.cma_kh || '').trim()
  const vt = String(values.cma_vt || '').trim()
  const kho = String(values.cma_kho || '').trim()
  const status = String(values.cstatus || '').trim()

  const whereSql = `
    WHERE p.ngay_ct BETWEEN $1::date AND $2::date
      AND ($3 = '' OR p.ma_dvcs = ANY(string_to_array($3, ',')))
      AND ($4 = '' OR p.ma_kh = ANY(string_to_array($4, ',')))
      AND ($5 = '' OR d.ma_vt = ANY(string_to_array($5, ',')))
      AND ($6 = '' OR d.ma_kho = ANY(string_to_array($6, ',')))
      AND ($7 = '' OR p.status = ANY(string_to_array($7, ',')))
  `
  const params = [dfrom, dto, dvcs, kh, vt, kho, status]

  const { rows: [sumRow] } = await pool.query(
    `SELECT count(*)::int AS total,
            coalesce(sum(d.so_luong), 0)::numeric AS so_luong,
            coalesce(sum(d.tien2), 0)::numeric AS tien2,
            coalesce(sum(d.tien_nt2), 0)::numeric AS tien_nt2,
            coalesce(sum(d.thue), 0)::numeric AS thue,
            coalesce(sum(d.ck), 0)::numeric AS ck
     FROM public.ct76 d
     JOIN public.ph76 p ON p.stt_rec = d.stt_rec
     ${whereSql}`,
    params
  )

  const { rows } = await pool.query(
    `SELECT row_number() OVER (ORDER BY p.ngay_ct DESC, p.so_ct, d.ln) AS stt,
            p.ngay_ct::text AS ngay_ct,
            p.so_ct,
            p.ma_ct,
            p.ma_dvcs,
            p.ma_kh,
            coalesce(k.ten_kh, p.ten_kh, '') AS ten_kh,
            p.ma_nvbh,
            p.ma_nt,
            p.ty_gia,
            p.status,
            coalesce(st.statusname, p.status) AS statusname,
            d.ma_vt,
            coalesce(v.ten_vt, '') AS ten_vt,
            d.dvt,
            d.ma_kho,
            coalesce(d.so_luong, 0) AS so_luong,
            coalesce(d.gia2, 0) AS gia2,
            coalesce(d.gia_nt2, 0) AS gia_nt2,
            coalesce(d.tien2, 0) AS tien2,
            coalesce(d.tien_nt2, 0) AS tien_nt2,
            coalesce(d.ck, 0) AS ck,
            coalesce(d.thue, 0) AS thue,
            coalesce(d.tien2, 0) + coalesce(d.thue, 0) - coalesce(d.ck, 0) AS pt,
            coalesce(p.dien_giai, '') AS dien_giai,
            p.stt_rec
     FROM public.ct76 d
     JOIN public.ph76 p ON p.stt_rec = d.stt_rec
     LEFT JOIN public.dmvt v ON v.ma_vt = d.ma_vt
     LEFT JOIN public.dmkh k ON k.ma_kh = p.ma_kh
     LEFT JOIN public.sys_dmtt st ON st.ma_ct = 'HDF' AND st.status = p.status
     ${whereSql}
     ORDER BY p.ngay_ct DESC, p.so_ct, d.ln
     LIMIT $8 OFFSET $9`,
    [...params, limit, offset]
  )

  return {
    ok: true,
    engine: 'postgresql-native',
    pgFunction: 'sobkcthangtralai_local_pg15',
    note: 'Tương thích PG15 thay thế public.sobkcthangtralai (hàm gốc lỗi cú pháp 0then trên PG15).',
    total: Number(sumRow?.total || 0),
    summaryRow: {
      systotal: 1,
      sysorder: 0,
      dien_giai: 'Tổng cộng',
      so_luong: Number(sumRow?.so_luong || 0),
      tien2: Number(sumRow?.tien2 || 0),
      tien_nt2: Number(sumRow?.tien_nt2 || 0),
      ck: Number(sumRow?.ck || 0),
      thue: Number(sumRow?.thue || 0),
      pt: Number(sumRow?.tien2 || 0) + Number(sumRow?.thue || 0) - Number(sumRow?.ck || 0),
    },
    rows,
  }
}
