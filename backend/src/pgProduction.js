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

export async function readPgProductionHistory(pool, user, id) {
  const key = String(id || '').trim()
  if (!key) throw Object.assign(new Error('Thiếu mã lệnh hoặc id_oi.'), { status: 400 })
  const { rows } = await pool.query(
    `SELECT id_oi, production_order, product_code, machine_code, station_code,
            mes_scheduling_code, coalesce(quantity, 0) AS quantity,
            coalesce(complete, 0) AS complete, coalesce(ng, 0) AS ng,
            create_date::text AS create_date, create_time::text AS create_time,
            end_date::text AS end_date, end_time::text AS end_time,
            stt_rec_pnd, stt_rec_pxa, status, note
     FROM public.mes_oi_confirm
     WHERE ($1 = '' OR branch_code = $1)
       AND (id_oi = $2 OR production_order = $2)
     ORDER BY create_date DESC NULLS LAST, create_time DESC NULLS LAST
     LIMIT 200`,
    [user?.ma_dvcs || '', key]
  )
  return { ok: true, engine: 'postgresql-native', rows }
}

export async function readPgTaskOperations(pool, user, id) {
  const key = String(id || '').trim()
  if (!key) throw Object.assign(new Error('Thiếu mã lệnh hoặc id_oi.'), { status: 400 })
  const [confirms, ngs, boxes, scheds] = await Promise.all([
    pool.query(
      `SELECT id_oi, production_order, product_code, machine_code, mes_scheduling_code,
              coalesce(complete, 0) AS complete, coalesce(ng, 0) AS ng,
              create_date::text AS create_date, create_time::text AS create_time, status
       FROM public.mes_oi_confirm
       WHERE ($1 = '' OR branch_code = $1) AND (id_oi = $2 OR production_order = $2)
       ORDER BY create_date DESC NULLS LAST LIMIT 100`,
      [user?.ma_dvcs || '', key]
    ),
    pool.query(
      `SELECT id_oi_ng, id_oi, production_order, product_code, machine_code,
              error_code, coalesce(ng_qty, 0) AS ng_qty, note, create_date::text AS create_date
       FROM public.mes_oi_ng_confirm
       WHERE id_oi = $1 OR production_order = $1
       ORDER BY create_date DESC NULLS LAST LIMIT 100`,
      [key]
    ),
    pool.query(
      `SELECT d.id_oi, d.product_code, d.serial_tem_thung, coalesce(d.quantity, 0) AS so_luong,
              coalesce(t.status_qc, 0) AS status_qc
       FROM public.mes_oi_dong_thung d
       LEFT JOIN public.intem_log t ON t.id_tem = d.serial_tem_thung
       WHERE d.id_oi = $1 OR d.production_order = $1
       LIMIT 200`,
      [key]
    ),
    pool.query(
      `SELECT mes_scheduling_code, ln, machine_code, product_code, production_order,
              quantity, start_date::text AS start_date, start_time::text AS start_time,
              end_date::text AS end_date, end_time::text AS end_time
       FROM public.mes_scheduling_output
       WHERE production_order = $1 OR mes_scheduling_code = $1
       ORDER BY start_date DESC NULLS LAST, ln LIMIT 100`,
      [key]
    ),
  ])
  return {
    ok: true,
    engine: 'postgresql-native',
    confirms: confirms.rows,
    ngs: ngs.rows,
    boxes: boxes.rows,
    schedules: scheds.rows,
  }
}

export async function savePgProductionConfirm(pool, user, body = {}) {
  const isLab = process.env.ITG_VOUCHER_LAB === '1'
  if (!isLab) {
    throw Object.assign(new Error('Ghi xác nhận sản lượng trực tiếp chỉ mở trong lab cho đến khi nghiệm thu.'), { status: 403 })
  }
  const idOi = String(body.id_oi || '').trim()
  const orderNo = String(body.production_order || body.so_ct_lsx || '').trim()
  const productCode = String(body.product_code || body.ma_vt || '').trim()
  const machineCode = String(body.machine_code || '').trim()
  const schedCode = String(body.mes_scheduling_code || '').trim()
  const complete = Number(body.complete ?? body.quantity_complete ?? 0)
  const ng = Number(body.ng ?? body.quantity_ng ?? 0)
  const ngItems = Array.isArray(body.ng_items) ? body.ng_items : []

  if (!idOi || !orderNo || !productCode || !machineCode) {
    throw Object.assign(new Error('Thiếu id_oi, số lệnh sản xuất, mã sản phẩm hoặc mã máy.'), { status: 400 })
  }
  if (!Number.isFinite(complete) || complete < 0 || !Number.isFinite(ng) || ng < 0 || (complete === 0 && ng === 0)) {
    throw Object.assign(new Error('Số lượng hoàn thành / NG không hợp lệ.'), { status: 400 })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows: [guard] } = await client.query("SELECT current_setting('itg2.lab',true) AS lab")
    if (guard.lab !== 'itg2_voucher_lab') throw Object.assign(new Error('Sai môi trường lab.'), { status: 403 })

    // Verify production order exists in current unit and contains productCode
    const { rowCount: orderOk } = await client.query(
      `SELECT 1 FROM public.phlsx h
       JOIN public.ctlsx d ON d.stt_rec = h.stt_rec
       WHERE h.so_ct = $1 AND h.ma_dvcs = $2 AND d.ma_vt = $3 AND coalesce(h.status, '0') <> '15'
       LIMIT 1`,
      [orderNo, user.ma_dvcs, productCode]
    )
    if (!orderOk) {
      throw Object.assign(new Error('Không tìm thấy lệnh sản xuất khớp đơn vị và mã sản phẩm.'), { status: 404 })
    }

    // Prevent duplicate (id_oi, product_code) confirmation
    const { rowCount: dup } = await client.query(
      `SELECT 1 FROM public.mes_oi_confirm WHERE id_oi = $1 AND product_code = $2 LIMIT 1`,
      [idOi, productCode]
    )
    if (dup) {
      throw Object.assign(new Error('Đã tồn tại xác nhận sản lượng cho cặp (id_oi, product_code) này.'), { status: 409 })
    }

    const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10)
    const nowT = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(11, 19)
    await client.query(
      `INSERT INTO public.mes_oi_confirm
       (id_oi, production_order, product_code, machine_code, mes_scheduling_code,
        quantity, complete, ng, branch_code, create_date, create_time, status, note)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'1',$12)`,
      [idOi, orderNo, productCode, machineCode, schedCode, complete + ng, complete, ng, user.ma_dvcs, today, nowT, String(body.note || '')]
    )

    for (let i = 0; i < ngItems.length; i++) {
      const item = ngItems[i]
      const errCode = String(item.error_code || '').trim()
      const ngQty = Number(item.ng_qty || 0)
      if (!errCode || !Number.isFinite(ngQty) || ngQty <= 0) continue
      const idNg = `${idOi.slice(0, 14)}N${i + 1}`
      await client.query(
        `INSERT INTO public.mes_oi_ng_confirm
         (id_oi_ng, id_oi, production_order, product_code, machine_code, mes_scheduling_code,
          error_code, ng_qty, create_date, create_time, status, note)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'1',$11)`,
        [idNg, idOi, orderNo, productCode, machineCode, schedCode, errCode, ngQty, today, nowT, String(item.note || '')]
      )
    }

    await client.query(
      `INSERT INTO itg2_app.audit_log(action, entity, ref_id, summary, user_name)
       VALUES ('MES_CONFIRM', 'mes_oi_confirm', $1, $2, $3)`,
      [idOi, `Xác nhận SX ${orderNo}/${productCode}: OK=${complete}, NG=${ng}`, user.username]
    )
    await client.query('COMMIT')
    return { ok: true, id_oi: idOi, production_order: orderNo, product_code: productCode, complete, ng }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    client.release()
  }
}

export async function savePgTaskOperations(pool, user, body = {}) {
  const action = String(body.action || '').trim().toLowerCase()
  if (action === 'confirm') return savePgProductionConfirm(pool, user, body)
  throw Object.assign(new Error('Thao tác MES chưa hỗ trợ (dùng action=confirm hoặc API lịch máy /api/mes/schedule).'), { status: 400 })
}
