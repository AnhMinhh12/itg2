// Read-only PostgreSQL-native MES production endpoints replacing legacy SQLite routes.
// Strictly parameterized SQL, zero SQLite usage, zero writes.

export async function readPgMesInventory(pool, user, query = {}) {
  const wh = String(query.warehouse || query.ma_kho || '').trim()
  const item = String(query.product || query.ma_vt || '').trim()
  const lot = String(query.lot || query.ma_lo || '').trim()
  const limit = Math.min(Math.max(1, Number(query.limit) || 100), 500)
  const { rows } = await pool.query(
    `SELECT s.ma_kho,
            coalesce(k.ten_kho, '') AS ten_kho,
            s.ma_vt,
            coalesce(v.ten_vt, '') AS ten_vt,
            coalesce(v.dvt, '') AS dvt,
            coalesce(s.ma_lo, '') AS ma_lo,
            coalesce(s.ma_vi_tri, '') AS ma_vi_tri,
            coalesce(s.so_seri_vt, '') AS so_seri_vt,
            trim_scale(coalesce(s.ton13, 0))::text AS ton13
     FROM public.cdvt13 s
     LEFT JOIN public.dmkho k ON k.ma_kho = s.ma_kho
     LEFT JOIN public.dmvt v ON v.ma_vt = s.ma_vt
     WHERE ($1 = '' OR k.ma_dvcs = $1)
       AND s.ton13 <> 0
       AND ($2 = '' OR s.ma_kho = $2)
       AND ($3 = '' OR s.ma_vt ILIKE '%' || $3 || '%')
       AND ($4 = '' OR s.ma_lo ILIKE '%' || $4 || '%')
     ORDER BY s.ma_kho, s.ma_vt, s.ma_lo
     LIMIT $5`,
    [user?.ma_dvcs || '', wh, item, lot, limit]
  )
  return { ok: true, engine: 'postgresql-native', rows }
}

export async function readPgMachineReport(pool, user, query = {}) {
  const limit = Math.min(Math.max(1, Number(query.limit) || 100), 500)
  const { rows } = await pool.query(
    `SELECT c.id_oi,
            c.production_order AS so_ct_lsx,
            c.mes_scheduling_code,
            c.machine_code,
            c.station_code,
            c.product_code,
            coalesce(c.complete, 0) AS quantity_complete,
            coalesce(c.ng, 0) AS quantity_ng,
            c.create_date::text AS date0,
            EXISTS (
              SELECT 1 FROM public.mes_scheduling_output s
              WHERE s.mes_scheduling_code = c.mes_scheduling_code
                AND s.machine_code = c.machine_code
                AND s.product_code = c.product_code
                AND s.production_order = c.production_order
            ) AS schedule_matched
     FROM public.mes_oi_confirm c
     WHERE ($1 = '' OR c.branch_code = $1)
     ORDER BY c.create_date DESC NULLS LAST, c.id_oi DESC
     LIMIT $2`,
    [user?.ma_dvcs || '', limit]
  )
  return { ok: true, engine: 'postgresql-native', rows }
}

export async function readPgSalesDemand(pool, user, query = {}) {
  const limit = Math.min(Math.max(1, Number(query.limit) || 200), 500)
  const { rows: [latest] } = await pool.query(
    `SELECT id FROM public.mfkhsx_po_fc ORDER BY date0 DESC NULLS LAST, id DESC LIMIT 1`
  )
  if (!latest) return { ok: true, engine: 'postgresql-native', runId: null, rows: [] }
  const { rows } = await pool.query(
    `SELECT id,
            ngay_tinh_toan::text AS ngay_tinh_toan,
            date0::text AS date0,
            ma_vt,
            ma_kh,
            so_ct AS so_ct_so1,
            ngay_giao_hang::text AS ngay_yc_gh,
            trim_scale(coalesce(so_luong, 0))::text AS so_luong,
            nguon_du_lieu AS source_type
     FROM public.mfkhsx_po_fc
     WHERE id = $1
     ORDER BY ma_vt, ngay_giao_hang NULLS LAST
     LIMIT $2`,
    [latest.id, limit]
  )
  return { ok: true, engine: 'postgresql-native', runId: latest.id, rows }
}

export async function readPgLotTrace(pool, user, query = {}) {
  const lot = String(query.lot || query.ma_lo || '').trim()
  const item = String(query.product || query.ma_vt || '').trim()
  if (!lot && !item) return { ok: true, engine: 'postgresql-native', rows: [] }
  const limit = Math.min(Math.max(1, Number(query.limit) || 100), 500)
  const { rows } = await pool.query(
    `SELECT t.ngay_ct::text AS ngay_ct,
            t.so_ct,
            t.ma_ct,
            t.ma_kho,
            coalesce(t.ma_vi_tri, '') AS ma_vi_tri,
            t.ma_vt,
            coalesce(t.ma_lo, '') AS ma_lo,
            coalesce(t.so_seri_vt, '') AS so_seri_vt,
            trim_scale(coalesce(t.sl_nhap, 0))::text AS sl_nhap,
            trim_scale(coalesce(t.sl_xuat, 0))::text AS sl_xuat
     FROM public.ct70bsp t
     WHERE ($1 = '' OR t.ma_lo = $1)
       AND ($2 = '' OR t.ma_vt = $2)
     ORDER BY t.ngay_ct DESC, t.stt_rec DESC
     LIMIT $3`,
    [lot, item, limit]
  )
  return { ok: true, engine: 'postgresql-native', rows }
}

export async function readPgMaterialPlan(pool, user, query = {}) {
  const product = String(query.product || query.ma_vt || '').trim()
  const limit = Math.min(Math.max(1, Number(query.limit) || 200), 500)
  const { rows } = await pool.query(
    `SELECT b.product_code,
            b.bom_version AS version,
            m.material_code,
            coalesce(v.ten_vt, '') AS ten_vt,
            coalesce(m.uom, v.dvt, '') AS dvt,
            trim_scale(coalesce(m.quantity, 0))::text AS bom_qty,
            trim_scale(coalesce(s.stock_qty, 0))::text AS stock_qty
     FROM public.mfbom b
     JOIN public.mfbom_material m ON m.bom_code = b.bom_code AND m.bom_version = b.bom_version
     LEFT JOIN public.dmvt v ON v.ma_vt = m.material_code
     LEFT JOIN (
       SELECT ma_vt, sum(ton13) AS stock_qty
       FROM public.cdvt13
       GROUP BY ma_vt
     ) s ON s.ma_vt = m.material_code
     WHERE b.status = '1'
       AND ($1 = '' OR b.product_code = $1)
     ORDER BY b.product_code, m.material_code
     LIMIT $2`,
    [product, limit]
  )
  return { ok: true, engine: 'postgresql-native', rows }
}
