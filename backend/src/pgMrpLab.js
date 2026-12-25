// Phase 2 native PostgreSQL MRP, BOM explosion, PD1 auto-generation, and machine scheduling (lab-guarded).
// Zero SQLite, zero pre-filled batch workarounds.
import crypto from 'node:crypto'
import { writePgAuditLog } from './pgAuth.js'

function todayStr() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10)
}
function timeStr() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(11, 19)
}

async function assertLabGuard(client, user) {
  const { rows: [guard] } = await client.query("SELECT current_setting('itg2.lab',true) AS lab")
  if (process.env.ITG_VOUCHER_LAB !== '1' || guard.lab !== 'itg2_voucher_lab') {
    throw Object.assign(new Error('Chức năng MRP/PD1 tự động chỉ chạy trong lab.'), { status: 403 })
  }
  if (!user?.ma_dvcs) throw Object.assign(new Error('Thiếu đơn vị cơ sở.'), { status: 403 })
}

/**
 * Computes net finished-good demand and exploded material requirements from the latest mfkhsx_po_fc run,
 * subtracting usable stock on cdvt13 (excluding NG and QC-hold warehouses per dmkho.ng_yn / dmkho.qc_yn).
 */
export async function calculateMrpPlan(pool, user, { runId = '' } = {}) {
  const db = await pool.connect()
  try {
    await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
    let targetRun = String(runId || '').trim()
    if (!targetRun) {
      const { rows: [latest] } = await db.query(
        `SELECT id FROM public.mfkhsx_po_fc ORDER BY date0 DESC NULLS LAST, id DESC LIMIT 1`
      )
      targetRun = latest?.id || ''
    }
    if (!targetRun) {
      await db.query('ROLLBACK')
      return { ok: true, runId: null, products: [], materials: [] }
    }

    const { rows: products } = await db.query(`
      WITH dem AS (
        SELECT ma_vt,
               max(ma_kh) AS ma_kh,
               max(so_ct) AS so_ct_so1,
               min(ngay_giao_hang)::text AS ngay_giao_hang,
               sum(coalesce(so_luong, 0)) AS demand_qty
        FROM public.mfkhsx_po_fc
        WHERE id = $1 AND coalesce(so_luong, 0) > 0
        GROUP BY ma_vt
      ), avail AS (
        SELECT s.ma_vt, sum(coalesce(s.ton13, 0)) AS usable_stock
        FROM public.cdvt13 s
        JOIN public.dmkho k ON k.ma_kho = s.ma_kho
        WHERE k.ma_dvcs = $2
          AND coalesce(k.ng_yn, false) IS FALSE
          AND coalesce(k.qc_yn, false) IS FALSE
        GROUP BY s.ma_vt
      )
      SELECT d.ma_vt,
             coalesce(v.ten_vt, '') AS ten_vt,
             coalesce(v.dvt, '') AS dvt,
             d.ma_kh,
             d.so_ct_so1,
             d.ngay_giao_hang,
             d.demand_qty::numeric AS demand_qty,
             coalesce(a.usable_stock, 0)::numeric AS usable_stock,
             GREATEST(0, d.demand_qty - coalesce(a.usable_stock, 0))::numeric AS net_qty
      FROM dem d
      LEFT JOIN avail a ON a.ma_vt = d.ma_vt
      LEFT JOIN public.dmvt v ON v.ma_vt = d.ma_vt
      ORDER BY d.ma_vt`,
      [targetRun, user.ma_dvcs]
    )

    const { rows: materials } = await db.query(`
      WITH dem AS (
        SELECT ma_vt, sum(coalesce(so_luong, 0)) AS demand_qty
        FROM public.mfkhsx_po_fc
        WHERE id = $1 AND coalesce(so_luong, 0) > 0
        GROUP BY ma_vt
      ), avail AS (
        SELECT s.ma_vt, sum(coalesce(s.ton13, 0)) AS usable_stock
        FROM public.cdvt13 s
        JOIN public.dmkho k ON k.ma_kho = s.ma_kho
        WHERE k.ma_dvcs = $2
          AND coalesce(k.ng_yn, false) IS FALSE
          AND coalesce(k.qc_yn, false) IS FALSE
        GROUP BY s.ma_vt
      ), net_fg AS (
        SELECT d.ma_vt AS product_code,
               GREATEST(0, d.demand_qty - coalesce(a.usable_stock, 0)) AS net_qty
        FROM dem d LEFT JOIN avail a ON a.ma_vt = d.ma_vt
        WHERE GREATEST(0, d.demand_qty - coalesce(a.usable_stock, 0)) > 0
      ), active_bom AS (
        SELECT DISTINCT ON (product_code) bom_code, product_code, bom_version, coalesce(NULLIF(product_quantity, 0), 1) AS base_qty
        FROM public.mfbom
        WHERE status = '1'
          AND (valid_from IS NULL OR valid_from <= current_date)
          AND (valid_to IS NULL OR valid_to = '0001-01-01'::date OR valid_to >= current_date)
        ORDER BY product_code, bom_version DESC
      ), req_mat AS (
        SELECT f.product_code,
               b.bom_code,
               b.bom_version,
               m.material_code,
               coalesce(m.uom, '') AS uom,
               sum(f.net_qty * (coalesce(m.quantity, 0) / b.base_qty) * (1 + coalesce(m.loss_ratio_allowed, 0) / 100.0)) AS req_qty
        FROM net_fg f
        JOIN active_bom b ON b.product_code = f.product_code
        JOIN public.mfbom_material m ON m.bom_code = b.bom_code AND m.bom_version = b.bom_version
        GROUP BY f.product_code, b.bom_code, b.bom_version, m.material_code, m.uom
      )
      SELECT r.product_code,
             r.bom_code,
             r.bom_version,
             r.material_code,
             coalesce(v.ten_vt, '') AS ten_vt,
             coalesce(NULLIF(r.uom, ''), v.dvt, '') AS dvt,
             round(r.req_qty::numeric, 4) AS req_qty,
             coalesce(a.usable_stock, 0)::numeric AS usable_stock,
             round(GREATEST(0, r.req_qty - coalesce(a.usable_stock, 0))::numeric, 4) AS shortage_qty
      FROM req_mat r
      LEFT JOIN avail a ON a.ma_vt = r.material_code
      LEFT JOIN public.dmvt v ON v.ma_vt = r.material_code
      ORDER BY r.product_code, r.material_code`,
      [targetRun, user.ma_dvcs]
    )

    await db.query('ROLLBACK')
    return { ok: true, runId: targetRun, products, materials }
  } finally {
    db.release()
  }
}

/**
 * Generates draft PD1 (phlsx + ctlsx + ctlsxvt) directly from an approved SO1 and active BOM.
 * Enforces idempotency per (stt_rec_so1, ma_vt) so duplicate PD1 cannot be created.
 */
export async function generatePd1FromMrp(pool, user, { stt_rec_so1, ma_vt, ma_kho = '', so_luong } = {}) {
  const soRec = String(stt_rec_so1 || '').trim()
  const item = String(ma_vt || '').trim()
  if (!soRec || !item) throw Object.assign(new Error('Cần stt_rec_so1 và ma_vt để sinh lệnh PD1.'), { status: 400 })

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await assertLabGuard(client, user)
    await client.query('SELECT pg_advisory_xact_lock(14825, 2)')

    const { rows: [soLine] } = await client.query(
      `SELECT h.stt_rec, h.so_ct, h.ma_kh, h.ma_dvcs, d.ln, d.ma_vt, d.dvt, d.ma_kho, d.so_luong
       FROM public.ph64 h
       JOIN public.ct64 d ON d.stt_rec = h.stt_rec
       WHERE h.stt_rec = $1 AND h.ma_dvcs = $2 AND d.ma_vt = $3 AND h.status IN ('2', '11')
       ORDER BY d.ln LIMIT 1`,
      [soRec, user.ma_dvcs, item]
    )
    if (!soLine) {
      throw Object.assign(new Error('Không tìm thấy đơn bán SO1 đã duyệt khớp vật tư.'), { status: 404 })
    }

    const { rowCount: existingPd } = await client.query(
      `SELECT 1 FROM public.phlsx h
       JOIN public.ctlsx d ON d.stt_rec = h.stt_rec
       WHERE d.stt_rec_so1 = $1 AND d.ma_vt = $2 AND coalesce(h.status, '0') <> '15'
       LIMIT 1`,
      [soRec, item]
    )
    if (existingPd) {
      throw Object.assign(new Error('Đơn bán và vật tư này đã có lệnh sản xuất PD1 hiệu lực.'), { status: 409 })
    }

    const qty = Number(so_luong ?? soLine.so_luong)
    if (!Number.isFinite(qty) || qty <= 0) {
      throw Object.assign(new Error('Số lượng sinh lệnh phải lớn hơn 0.'), { status: 400 })
    }

    const { rows: [bom] } = await client.query(
      `SELECT bom_code, bom_version, coalesce(NULLIF(product_quantity, 0), 1) AS base_qty
       FROM public.mfbom
       WHERE product_code = $1 AND status = '1'
         AND (valid_from IS NULL OR valid_from <= current_date)
         AND (valid_to IS NULL OR valid_to = '0001-01-01'::date OR valid_to >= current_date)
       ORDER BY bom_version DESC LIMIT 1`,
      [item]
    )

    const today = todayStr()
    const nowT = timeStr()
    const sttRec = 'PD1' + crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 8)
    const soCt = `PD1-${today.replaceAll('-', '').slice(2)}-${crypto.randomInt(1000, 9999)}`
    const wh = String(ma_kho || soLine.ma_kho || '').trim()

    await client.query(
      `INSERT INTO public.phlsx
       (ma_dvcs, stt_rec, ma_ct, so_ct, ma_gd, ngay_ct, ngay_lct, ma_nt, ty_gia,
        t_so_luong, ma_kh, status, stt_rec_so1, so_ct_so1, date0, time0, user_id0)
       VALUES ($1,$2,'PD1',$3,1,$4,$4,'VND',1,$5,$6,'0',$7,$8,$4,$9,78)`,
      [user.ma_dvcs, sttRec, soCt, today, qty, soLine.ma_kh || '', soRec, soLine.so_ct, nowT]
    )

    await client.query(
      `INSERT INTO public.ctlsx
       (stt_rec, ma_ct, ngay_ct, so_ct, ma_vt, ma_cau_truc, dvt, he_so, so_luong, ln,
        ma_kho, stt_rec_so1, so_ct_so1, ln_so1, ma_version, ma_kh)
       VALUES ($1,'PD1',$2,$3,$4,$5,$6,1,$7,1,$8,$9,$10,$11,$12,$13)`,
      [sttRec, today, soCt, item, bom?.bom_code || '', soLine.dvt || 'PCS', qty, wh, soRec, soLine.so_ct, soLine.ln || 1, bom?.bom_version || '', soLine.ma_kh || '']
    )

    let materialLines = 0
    if (bom) {
      const { rows: mats } = await client.query(
        `SELECT m.material_code, coalesce(NULLIF(m.uom, ''), v.dvt, 'PCS') AS dvt,
                coalesce(m.quantity, 0) AS bom_qty, coalesce(m.loss_ratio_allowed, 0) AS loss_pct
         FROM public.mfbom_material m
         LEFT JOIN public.dmvt v ON v.ma_vt = m.material_code
         WHERE m.bom_code = $1 AND m.bom_version = $2
         ORDER BY m.ln`,
        [bom.bom_code, bom.bom_version]
      )
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i]
        const reqQty = Number(((qty * (Number(m.bom_qty) / Number(bom.base_qty))) * (1 + Number(m.loss_pct) / 100)).toFixed(4))
        await client.query(
          `INSERT INTO public.ctlsxvt
           (stt_rec, ma_ct, ngay_ct, so_ct, ma_vt, dvt, he_so, ma_kho, so_luong, ln,
            ma_sp, ln_sp, so_luong_sp, so_luong_dm, ty_le_hao_hut, ma_version)
           VALUES ($1,'PD1',$2,$3,$4,$5,1,$6,$7,$8,$9,1,$10,$11,$12,$13)`,
          [sttRec, today, soCt, m.material_code, m.dvt, wh, reqQty, i + 1, item, qty, m.bom_qty, m.loss_pct, bom.bom_version]
        )
        materialLines++
      }
    }

    await writePgAuditLog(client, {
      action: 'GENERATE_PD1',
      entity: 'phlsx',
      refId: sttRec,
      summary: `Sinh lệnh PD1 ${soCt} từ SO1 ${soLine.so_ct} (${item} x ${qty}, ${materialLines} NVL)`,
      userName: user.username,
    }, true)
    await client.query('COMMIT')
    return { ok: true, stt_rec: sttRec, so_ct: soCt, ma_vt: item, so_luong: qty, bom_code: bom?.bom_code || null, materialLines }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    client.release()
  }
}

/**
 * Schedules a machine slot into mes_scheduling + mes_scheduling_output,
 * rejecting overlapping time windows on the same machine with HTTP 409.
 */
export async function scheduleMachineSlot(pool, user, body = {}) {
  const orderNo = String(body.production_order || body.so_ct_lsx || '').trim()
  const productCode = String(body.product_code || body.ma_vt || '').trim()
  const machineCode = String(body.machine_code || '').trim()
  const startDate = String(body.start_date || todayStr()).trim()
  const endDate = String(body.end_date || startDate).trim()
  const startTime = String(body.start_time || '08:00:00').trim()
  const endTime = String(body.end_time || '16:00:00').trim()
  const quantity = Number(body.quantity || 0)

  if (!orderNo || !productCode || !machineCode || !Number.isFinite(quantity) || quantity <= 0) {
    throw Object.assign(new Error('Thiếu lệnh SX, mã sản phẩm, mã máy hoặc số lượng hợp lệ.'), { status: 400 })
  }
  if (`${startDate} ${startTime}` >= `${endDate} ${endTime}`) {
    throw Object.assign(new Error('Thời gian kết thúc phải lớn hơn thời gian bắt đầu.'), { status: 400 })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await assertLabGuard(client, user)
    await client.query('SELECT pg_advisory_xact_lock(14825, 3)')

    const { rows: [pd] } = await client.query(
      `SELECT h.stt_rec, h.so_ct FROM public.phlsx h
       JOIN public.ctlsx d ON d.stt_rec = h.stt_rec
       WHERE h.so_ct = $1 AND h.ma_dvcs = $2 AND d.ma_vt = $3 AND coalesce(h.status, '0') <> '15'
       LIMIT 1`,
      [orderNo, user.ma_dvcs, productCode]
    )
    if (!pd) throw Object.assign(new Error('Không tìm thấy lệnh PD1 khớp đơn vị và sản phẩm.'), { status: 404 })

    // Overlap check on same machine
    const { rowCount: overlap } = await client.query(
      `SELECT 1 FROM public.mes_scheduling_output
       WHERE machine_code = $1
         AND coalesce(close_yn, 0) = 0
         AND (start_date + start_time) < ($3::date + $5::time)
         AND (end_date + end_time) > ($2::date + $4::time)
       LIMIT 1`,
      [machineCode, startDate, endDate, startTime, endTime]
    )
    if (overlap) {
      throw Object.assign(new Error(`Trùng lịch máy ${machineCode} trong khoảng ${startDate} ${startTime} - ${endDate} ${endTime}.`), { status: 409 })
    }

    const today = todayStr()
    const nowT = timeStr()
    const sttRec = 'WO2' + crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 8)
    const schedCode = String(body.mes_scheduling_code || `SCH-${today.replaceAll('-', '').slice(2)}-${crypto.randomInt(1000, 9999)}`).trim()

    await client.query(
      `INSERT INTO public.mes_scheduling
       (ma_dvcs, stt_rec, ma_ct, ma_gd, ngay_ct, ngay_lct, so_ct, ma_nt, ty_gia,
        branch_code, start_date, end_date, status, date0, time0, user_id0)
       VALUES ($1::varchar,$2,'WO2',1,$3::date,$3::date,$4,'VND',1,$1::text,$5::date,$6::date,'2',$3::date,$7::time,78)`,
      [user.ma_dvcs, sttRec, today, schedCode, startDate, endDate, nowT]
    )

    await client.query(
      `INSERT INTO public.mes_scheduling_output
       (mes_scheduling_code, stt_rec, ln, machine_code, product_code, production_order,
        quantity, start_date, start_time, end_date, end_time, uom, close_yn)
       VALUES ($1,$2,1,$3,$4,$5,$6,$7,$8,$9,$10,'PCS',0)`,
      [schedCode, sttRec, machineCode, productCode, orderNo, quantity, startDate, startTime, endDate, endTime]
    )

    await client.query(
      `UPDATE public.phlsx SET mes_scheduling_code = $1 WHERE stt_rec = $2`,
      [schedCode, pd.stt_rec]
    )

    await writePgAuditLog(client, {
      action: 'SCHEDULE_MACHINE',
      entity: 'mes_scheduling',
      refId: sttRec,
      summary: `Lập lịch máy ${machineCode} cho ${orderNo} (${schedCode})`,
      userName: user.username,
    }, true)
    await client.query('COMMIT')
    return { ok: true, stt_rec: sttRec, mes_scheduling_code: schedCode, machine_code: machineCode, production_order: orderNo }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    client.release()
  }
}
