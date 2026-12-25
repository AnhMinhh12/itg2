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
