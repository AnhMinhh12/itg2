import { postLabVoucher } from './pgVoucherPosting.js'
import { assertNoDownstreamRefs, MULTI_LEVEL_WORKFLOWS, validateMultiLevelTransition } from './pgVoucherLifecycle.js'
// Native PostgreSQL Write Engine for `erp_full` (business tables in `public` + audit/stats in `itg2_app`).
// Restricted at the API layer to the default ADMIN account (`IT.ERP`).
import crypto from 'node:crypto'
import { formTable, readVoucher, resolvePageMetadata } from './localDb.js'
import { isDeniedTable } from './constants.js'
import { writePgAuditLog } from './pgAuth.js'

const quote = (name) => '"' + String(name).replaceAll('"', '""') + '"'
const fail = (status, message) => {
  throw Object.assign(Error(message), { status })
}

function nowDateStr() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10)
}
function nowTimeStr() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(11, 19)
}

export function encodeRowId(t, row, fallbackIndex = 0) {
  if (t.pk.length > 0) {
    const vals = t.pk.map((col) => row[col] ?? null)
    return 'pk_' + Buffer.from(JSON.stringify(vals), 'utf8').toString('base64url')
  }
  if (t.cols.has('stt_rec') && row.stt_rec != null) {
    return 'stt_' + Buffer.from(String(row.stt_rec), 'utf8').toString('base64url')
  }
  return 'row_' + fallbackIndex
}

export function decodePkValues(id, pkLength) {
  if (typeof id !== 'string' || !id.startsWith('pk_')) return null
  try {
    const parsed = JSON.parse(Buffer.from(id.slice(3), 'base64url').toString('utf8'))
    if (Array.isArray(parsed) && parsed.length === pkLength) return parsed
  } catch {
    return null
  }
  return null
}

function assertWritable(t) {
  if (!t || ['data_intem','palletct','intem_carton_log'].includes(t.name.toLowerCase()) || isDeniedTable(t.name) || t.name.startsWith('sys_') || t.name.startsWith('_')) {
    fail(403, `Bảng "${t?.name || ''}" không được phép ghi.`)
  }
}

function coerceValue(colMeta, raw) {
  if (raw === undefined) return undefined
  if (raw === null) return null
  const type = String(colMeta?.type || '').toLowerCase()
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (trimmed === '') {
      if (/(date|time|int|serial|numeric|decimal|real|double|float|bool|uuid)/.test(type)) {
        return colMeta?.notNull ? (/(int|serial|numeric|decimal|real|double|float)/.test(type) ? 0 : null) : null
      }
      return ''
    }
    if (/(date)/.test(type) && !/time/.test(type)) {
      const dm = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed)
      if (dm) return `${dm[3]}-${dm[2].padStart(2, '0')}-${dm[1].padStart(2, '0')}`
      return trimmed.slice(0, 10)
    }
    if (/(int|serial|numeric|decimal|real|double|float)/.test(type)) {
      const cleaned = trimmed.replace(/\s+/g, '').replace(/,/g, '')
      const num = Number(cleaned)
      return Number.isFinite(num) ? num : 0
    }
    if (/bool/.test(type)) {
      return ['true', '1', 'yes', 'có', 't'].includes(trimmed.toLowerCase())
    }
    return raw
  }
  return raw
}

function buildWhereById(t, id, startIndex = 1) {
  const rawId = String(id || '').trim()
  const pkVals = t.pk.length > 0 ? decodePkValues(rawId, t.pk.length) : null
  if (pkVals) {
    const sql = t.pk.map((col, i) => `${quote(col)} = $${startIndex + i}`).join(' AND ')
    return { sql, params: pkVals }
  }
  if (rawId.startsWith('stt_') && t.cols.has('stt_rec')) {
    const stt = Buffer.from(rawId.slice(4), 'base64url').toString('utf8')
    return { sql: `${quote('stt_rec')} = $${startIndex}`, params: [stt] }
  }
  if (t.pk.length === 1) {
    return { sql: `${quote(t.pk[0])} = $${startIndex}`, params: [rawId] }
  }
  if (t.cols.has('stt_rec')) {
    return { sql: `${quote('stt_rec')} = $${startIndex}`, params: [rawId] }
  }
  fail(400, 'Không xác định được khóa bản ghi để cập nhật/xóa.')
}

function preparePayload(t, body, isInsert, user) {
  const entries = []
  const seen = new Set()
  const input = { ...(body || {}) }
  delete input.id
  delete input._rowid

  const today = nowDateStr()
  const nowT = nowTimeStr()
  if (isInsert) {
    if (t.cols.has('date0') && !input.date0) input.date0 = today
    if (t.cols.has('time0') && !input.time0) input.time0 = nowT
    if (t.cols.has('user_id0') && input.user_id0 === undefined) input.user_id0 = 78
    if (t.cols.has('ma_dvcs') && !input.ma_dvcs) input.ma_dvcs = user?.ma_dvcs || '001'
    if (t.cols.has('status') && (input.status === undefined || input.status === '')) input.status = '1'
  } else {
    if (t.cols.has('date2')) input.date2 = today
    if (t.cols.has('time2')) input.time2 = nowT
    if (t.cols.has('user_id2')) input.user_id2 = 78
  }

  for (const [k, v] of Object.entries(input)) {
    const actual = t.cols.get(k.toLowerCase())
    if (!actual || seen.has(actual)) continue
    const meta = t.colMeta?.get(actual.toLowerCase())
    const val = coerceValue(meta, v)
    if (val === undefined) continue
    // Skip empty value on identity/serial PK during insert so default nextval() fires
    if (isInsert && meta?.hasDefault && (val === null || val === '') && t.pk.includes(actual)) continue
    seen.add(actual)
    entries.push([actual, val])
  }

  // Fill NOT NULL text/numeric columns that have no default during INSERT
  if (isInsert && t.colMeta) {
    for (const [lower, meta] of t.colMeta.entries()) {
      if (seen.has(meta.name) || !meta.notNull || meta.hasDefault) continue
      const dt = meta.type.toLowerCase()
      let defVal = ''
      if (/(int|serial|numeric|decimal|real|double|float)/.test(dt)) defVal = 0
      else if (/bool/.test(dt)) defVal = false
      else if (/date/.test(dt) && !/time/.test(dt)) defVal = today
      else if (/time/.test(dt)) defVal = nowT
      seen.add(meta.name)
      entries.push([meta.name, defVal])
    }
  }

  return entries
}

// Publish cached totals only after all detail and audit writes commit.
const pendingCounts = new WeakMap()
async function commitWrite(client) {
  const pending = pendingCounts.get(client)
  await client.query('COMMIT')
  pendingCounts.delete(client)
  for (const [table,delta] of pending || []) table.total = Math.max(0,(table.total || 0) + delta)
}

async function adjustStat(client, t, delta) {
  if (!delta) return
  if (!pendingCounts.has(client)) pendingCounts.set(client,new Map())
  const counts = pendingCounts.get(client)
  counts.set(t,(counts.get(t)||0)+delta)
  await client.query(
    `UPDATE itg2_app.table_stats SET row_count = GREATEST(0, row_count + $1), updated_at = now() WHERE table_name = $2`,
    [delta, t.name]
  )
}

const labHeader = t => process.env.ITG_VOUCHER_LAB === '1' && ['ph74','ph84','ph81','ph76','ph77','ph85','ph86'].includes(t.name)
function guardGeneric(t) {
  if (labHeader(t) || (process.env.ITG_VOUCHER_LAB === '1' &&
      ['ct74','ct84','ct81','ct76','ct77','ct85','ct86','ct70','ct70bsp','ct00','cdvt13','ctlo','ctdsbh'].includes(t.name)))
    fail(409,'Dùng luồng chứng từ để cập nhật sổ kho.')
}

// DX2 lịch sử trên 1002 trỏ tới ph81 HDA giao dịch 4. Giữ mã DX2 riêng của Lab.
export function isDeliveryVoucher(row) {
  const code = String(row.ma_ct || '').trim()
  return code === 'DX2' || (code === 'HDA' && String(row.ma_gd).trim() === '4')
}

async function requireDelivery(client,t,id) {
  const row = await lockLabHeader(client,t,id)
  if (!isDeliveryVoucher(row)) fail(404,'Phiếu không thuộc danh sách DX2.')
  return row
}

async function lockLabHeader(client,t,id) {
  const where = buildWhereById(t,id)
  const {rows:[row]} = await client.query(`SELECT * FROM ${t.sql} WHERE ${where.sql} FOR UPDATE`,where.params)
  if (!row) fail(404,'Không tìm thấy chứng từ.')
  return row
}

export async function insertPgRow(pool, t, body, user, clientArg = null) {
  assertWritable(t)
  if (!clientArg) guardGeneric(t)
  const own = !clientArg
  const client = clientArg || (await pool.connect())
  try {
    if (own) await client.query('BEGIN')
    const entries = preparePayload(t, body, true, user)
    if (!entries.length) fail(400, 'Không có dữ liệu hợp lệ để thêm mới.')
    const colsSql = entries.map(([c]) => quote(c)).join(', ')
    const phSql = entries.map((_, i) => `$${i + 1}`).join(', ')
    const vals = entries.map(([, v]) => v)
    const { rows } = await client.query(`INSERT INTO ${t.sql} (${colsSql}) VALUES (${phSql}) RETURNING *`, vals)
    const row = rows[0]
    const rid = encodeRowId(t, row)
    row._rowid = rid
    row.id = rid
    await adjustStat(client, t, 1)
    await writePgAuditLog(client, {
      action: 'INSERT',
      entity: t.name,
      refId: rid,
      summary: `Thêm mới bản ghi vào ${t.name}`,
      userName: user?.username,
    }, true)
    if (own) await commitWrite(client)
    return { ok: true, id: rid, row }
  } catch (err) {
    if (own) await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    if (own) { pendingCounts.delete(client); client.release() }
  }
}

export async function updatePgRow(pool, t, id, body, user, clientArg = null) {
  assertWritable(t)
  if (!clientArg) guardGeneric(t)
  const own = !clientArg
  const client = clientArg || (await pool.connect())
  try {
    if (own) await client.query('BEGIN')
    const entries = preparePayload(t, body, false, user)
    if (!entries.length) fail(400, 'Không có trường hợp lệ để cập nhật.')
    const setSql = entries.map(([c], i) => `${quote(c)} = $${i + 1}`).join(', ')
    const vals = entries.map(([, v]) => v)
    const where = buildWhereById(t, id, vals.length + 1)
    const { rows } = await client.query(
      `UPDATE ${t.sql} SET ${setSql} WHERE ${where.sql} RETURNING *`,
      [...vals, ...where.params]
    )
    if (!rows.length) fail(404, 'Không tìm thấy bản ghi để cập nhật.')
    const row = rows[0]
    const rid = encodeRowId(t, row)
    row._rowid = rid
    row.id = rid
    await writePgAuditLog(client, {
      action: 'UPDATE',
      entity: t.name,
      refId: rid,
      summary: `Cập nhật bản ghi trong ${t.name}`,
      userName: user?.username,
    }, true)
    if (own) await commitWrite(client)
    return { ok: true, id: rid, row }
  } catch (err) {
    if (own) await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    if (own) { pendingCounts.delete(client); client.release() }
  }
}

export async function deletePgRows(pool, t, ids = [], user, clientArg = null) {
  assertWritable(t)
  if (!Array.isArray(ids) || !ids.length) fail(400, 'Chọn ít nhất một dòng để xóa.')
  const own = !clientArg
  const client = clientArg || (await pool.connect())
  try {
    if (own) await client.query('BEGIN')
    let changes = 0
    for (const id of ids) {
      if (labHeader(t)) {
        const row = await lockLabHeader(client,t,id)
        if (row.status !== '0') fail(409,'Chỉ xóa phiếu nháp.')
        const detail = {ph74:'ct74',ph81:'ct81',ph84:'ct84',ph76:'ct76',ph77:'ct77',ph85:'ct85',ph86:'ct86'}[t.name]
        if ((await client.query(`SELECT 1 FROM ${detail} WHERE stt_rec=$1 LIMIT 1`,[row.stt_rec])).rowCount)
          fail(409,'Chỉ xóa nháp trống trong lab.')
        await assertNoDownstreamRefs(client, t.name, row.stt_rec)
      } else {
        guardGeneric(t)
        if (process.env.ITG_VOUCHER_LAB === '1' && t.cols.has('stt_rec')) {
          const row = await lockLabHeader(client, t, id)
          await assertNoDownstreamRefs(client, t.name, row.stt_rec)
        }
      }
      const where = buildWhereById(t, id, 1)
      const res = await client.query(`DELETE FROM ${t.sql} WHERE ${where.sql}`, where.params)
      changes += res.rowCount || 0
    }
    await adjustStat(client, t, -changes)
    await writePgAuditLog(client, {
      action: 'DELETE',
      entity: t.name,
      refId: String(ids.length),
      summary: `Xóa ${changes} dòng trong ${t.name}`,
      userName: user?.username,
    }, true)
    if (own) await commitWrite(client)
    return { ok: true, changes }
  } catch (err) {
    if (own) await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    if (own) { pendingCounts.delete(client); client.release() }
  }
}

export async function savePgBatch(pool, getTable, operations = [], user) {
  if (!Array.isArray(operations) || !operations.length) fail(400, 'Không có thao tác để lưu.')
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const results = []
    for (const op of operations) {
      const t = getTable(op.table)
      guardGeneric(t)
      if (op.deleteIds?.length) {
        results.push(await deletePgRows(pool, t, op.deleteIds, user, client))
      } else if (op.id) {
        results.push(await updatePgRow(pool, t, op.id, op.values || {}, user, client))
      } else if (op.values) {
        results.push(await insertPgRow(pool, t, op.values, user, client))
      }
    }
    await commitWrite(client)
    return { ok: true, results }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    pendingCounts.delete(client)
    client.release()
  }
}

function generateSttRec(code) {
  const prefix = String(code || 'DOC').replace(/[^A-Z0-9]/gi, '').slice(0, 3).toUpperCase().padEnd(3, 'X')
  const rand = crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 8)
  return `${prefix}${rand}`
}

export async function savePgVoucher(pool, getTable, { route, id, fields = {}, lines = {} }, user) {
  const meta = formTable(route)
  const parent = getTable(meta.table)
  assertWritable(parent)
  const template = readVoucher(route)
  const code = meta.state === 'DX2' ? 'HDA' : meta.state

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const header = { ...fields }
    if (route==='/SO/DX2') {
      if (id) {
        const old = await requireDelivery(client,parent,id)
        if (!isDeliveryVoucher({...old,ma_gd:header.ma_gd ?? old.ma_gd})) fail(409,'Không thể đổi giao dịch ra ngoài DX2.')
      } else {
        if (header.ma_gd != null && String(header.ma_gd).trim() !== '' && String(header.ma_gd).trim() !== '4') {
          fail(400,'Mã giao dịch DX2 phải là 4.')
        }
        header.ma_gd = '4'
        if (header.ma_ct && !isDeliveryVoucher({ ...header, ma_gd: '4' })) fail(400,'Mã chứng từ không thuộc DX2.')
      }
    }
    if (labHeader(parent)) {
      if (id && (await lockLabHeader(client,parent,id)).status !== '0') fail(409,'Chỉ sửa phiếu nháp.')
      if (Object.keys(header).some(k=>k.toLowerCase()==='status' && String(header[k])!=='0'))
        fail(409,'Chuyển trạng thái qua API duyệt.')
      header.status='0'
    }
    if (id) {
      for (const key of Object.keys(header)) {
        if (['stt_rec','ma_ct'].includes(key.toLowerCase())) delete header[key]
      }
    }
    if (!id) {
      if (parent.cols.has('stt_rec') && !header.stt_rec) header.stt_rec = generateSttRec(code)
      if (parent.cols.has('ma_ct') && !header.ma_ct) header.ma_ct = meta.state || code
      if (parent.cols.has('ngay_ct') && !header.ngay_ct) header.ngay_ct = nowDateStr()
      if (parent.cols.has('ngay_lct') && !header.ngay_lct) header.ngay_lct = header.ngay_ct || nowDateStr()
      if (parent.cols.has('so_ct') && !header.so_ct) {
        header.so_ct = `${code}-${nowDateStr().replaceAll('-', '').slice(2)}-${crypto.randomInt(100, 999)}`
      }
    }

    const saved = id
      ? await updatePgRow(pool, parent, id, header, user, client)
      : await insertPgRow(pool, parent, header, user, client)

    const sttRec = saved.row.stt_rec
    if (sttRec && lines && typeof lines === 'object') {
      for (const [grid,rows] of Object.entries(lines)) {
        if (!Array.isArray(rows) || (rows.length && !template.grids.some(g=>g.grid===grid)))
          fail(400, 'Lưới chi tiết không hợp lệ: '+grid)
      }
      for (const { grid, cols } of template.grids) {
        const gridRows = lines[grid]
        if (!Array.isArray(gridRows)) continue
        const childName = grid.slice(code.length).toLowerCase()
        let child
        try {
          child = getTable(childName)
        } catch (error) {
          if (gridRows.length) throw error
          continue
        }
        if (!child?.name.startsWith('ct') || !child.cols.has('stt_rec')) {
          if (gridRows.length) fail(400,'Không thể lưu lưới '+grid)
          continue
        }
        assertWritable(child)

        const colByLabel = new Map(cols.map((c) => [c.label, c.key]))
        const hasLn = child.cols.has('ln')
        const existingByLn = new Map()
        let maxLn = 0
        if (hasLn) {
          const { rows: oldRows } = await client.query(`SELECT * FROM ${child.sql} WHERE stt_rec = $1`, [sttRec])
          for (const o of oldRows) {
            const n = Number(o.ln)
            if (Number.isFinite(n) && n > 0) {
              existingByLn.set(n, o)
              if (n > maxLn) maxLn = n
            }
          }
        } else {
          const delRes = await client.query(`DELETE FROM ${child.sql} WHERE stt_rec = $1`, [sttRec])
          if (delRes.rowCount) await adjustStat(client, child, -delRes.rowCount)
        }

        const keptLns = new Set()
        let seqLn = 1
        for (let idx = 0; idx < gridRows.length; idx++) {
          const r = gridRows[idx]
          if (!r || typeof r !== 'object') continue
          const mapped = { stt_rec: sttRec }
          if (child.cols.has('ma_ct')) mapped.ma_ct = saved.row.ma_ct || meta.state || code
          if (child.cols.has('ngay_ct') && saved.row.ngay_ct) mapped.ngay_ct = saved.row.ngay_ct
          if (child.cols.has('so_ct') && saved.row.so_ct) mapped.so_ct = saved.row.so_ct
          for (const [k, v] of Object.entries(r)) {
            const key = colByLabel.get(k) || k
            if (['stt_rec','ma_ct','so_ct','ngay_ct'].includes(key.toLowerCase())) continue
            if (child.cols.has(key.toLowerCase())) mapped[key] = v
          }
          const hasData = Object.keys(mapped).some((k) => !['stt_rec', 'ma_ct', 'ngay_ct', 'so_ct', 'ln', 'stt_rec0'].includes(k) && mapped[k] !== '' && mapped[k] != null)
          if (!hasData) continue

          if (hasLn) {
            const reqLn = Number(mapped.ln)
            let matchedLn = null
            if (Number.isFinite(reqLn) && reqLn > 0 && existingByLn.has(reqLn) && !keptLns.has(reqLn)) {
              matchedLn = reqLn
            } else if (!Number.isFinite(reqLn) || reqLn <= 0) {
              // Match unkeyed edits by item code first (when unambiguous), else by original slot
              if (child.cols.has('ma_vt') && mapped.ma_vt != null && mapped.ma_vt !== '') {
                for (const [oldLn, orig] of existingByLn.entries()) {
                  if (!keptLns.has(oldLn) && String(orig.ma_vt ?? '') === String(mapped.ma_vt)) {
                    matchedLn = oldLn
                    break
                  }
                }
              }
              if (matchedLn === null && existingByLn.has(idx + 1) && !keptLns.has(idx + 1)) {
                matchedLn = idx + 1
              }
            }

            if (matchedLn !== null) {
              const orig = existingByLn.get(matchedLn)
              mapped.ln = matchedLn
              if (child.cols.has('stt_rec0')) mapped.stt_rec0 = orig.stt_rec0 || String(matchedLn).padStart(3, '0')
              const origId = encodeRowId(child, orig)
              await updatePgRow(pool, child, origId, mapped, user, client)
              keptLns.add(matchedLn)
            } else {
              const nextLn = ++maxLn
              mapped.ln = nextLn
              if (child.cols.has('stt_rec0')) mapped.stt_rec0 = String(nextLn).padStart(3, '0')
              await insertPgRow(pool, child, mapped, user, client)
              keptLns.add(nextLn)
            }
          } else {
            if (child.cols.has('stt_rec0')) mapped.stt_rec0 = String(seqLn).padStart(3, '0')
            await insertPgRow(pool, child, mapped, user, client)
            seqLn++
          }
        }
        if (hasLn) {
          for (const [oldLn, orig] of existingByLn.entries()) {
            if (!keptLns.has(oldLn)) {
              const delOne = await client.query(`DELETE FROM ${child.sql} WHERE stt_rec = $1 AND ln = $2`, [sttRec, oldLn])
              if (delOne.rowCount) await adjustStat(client, child, -delOne.rowCount)
            }
          }
        }
      }
    }

    await commitWrite(client)
    return { ok: true, id: saved.id, stt_rec: sttRec, row: saved.row }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    pendingCounts.delete(client)
    client.release()
  }
}

export async function approvePgVouchers(pool, getTable, { route, ids = [], approve = true, targetStatus }, user) {
  const meta = formTable(route)
  const t = getTable(meta.table)
  assertWritable(t)
  if (!Array.isArray(ids) || !ids.length) fail(400, 'Chọn ít nhất một chứng từ.')
  if (!t.cols.has('status')) fail(400, 'Chứng từ không có cột trạng thái.')

  const lab = labHeader(t)
  const isLabMode = process.env.ITG_VOUCHER_LAB === '1'
  const isMultiLevel = isLabMode && Object.hasOwn(MULTI_LEVEL_WORKFLOWS, t.name)
  if (lab && typeof approve !== 'boolean') fail(400,'Sai kiểu thao tác duyệt.')
  if (targetStatus !== undefined) {
    if (isMultiLevel) {
      if (!/^\d+$/.test(String(targetStatus))) fail(400,'Trạng thái không hỗ trợ.')
    } else if (!lab || !['1','15'].includes(targetStatus)) {
      fail(400,'Trạng thái không hỗ trợ.')
    }
  }
  const nextStatus = targetStatus !== undefined ? String(targetStatus) : (approve ? '2' : '0')
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    let changes = 0
    // Serialize inventory changes across documents in the disposable pilot.
    if (lab) await client.query('SELECT pg_advisory_xact_lock(14825,1)')
    for (const id of ids) {
      if (route==='/SO/DX2') await requireDelivery(client,t,id)
      if (lab) {
        const row = await lockLabHeader(client,t,id)
        if (row.status === nextStatus) continue
        if (targetStatus && row.status !== '0') fail(409,'Chỉ thử chờ hoặc hủy từ nháp.')
        if (!['0','1','2'].includes(row.status)) fail(409,'Trạng thái không hỗ trợ.')
        if (nextStatus === '0' || nextStatus === '15') {
          await assertNoDownstreamRefs(client, t.name, row.stt_rec)
        }
      } else if (isLabMode && t.cols.has('stt_rec')) {
        const row = await lockLabHeader(client, t, id)
        if (isMultiLevel) {
          validateMultiLevelTransition(t.name, row.status, nextStatus)
        }
        if (row.status === nextStatus) continue
        if (nextStatus === '0' || nextStatus === '15') {
          await assertNoDownstreamRefs(client, t.name, row.stt_rec)
        }
      }
      const where = buildWhereById(t, id, 2)
      const res = await client.query(`UPDATE ${t.sql} SET status = $1 WHERE ${where.sql} RETURNING *`, [nextStatus, ...where.params])
      if (res.rowCount !== 1) fail(404, 'Không tìm thấy chứng từ cần duyệt.')
      await postLabVoucher(client, t.name, res.rows[0], nextStatus)
      changes += res.rowCount || 0
    }
    if (changes) await writePgAuditLog(client, {
      action: targetStatus ? (targetStatus==='1'?'SUBMIT':'CANCEL') : approve ? 'APPROVE' : 'UNAPPROVE',
      entity: t.name,
      refId: String(ids.length),
      summary: `${targetStatus ? 'Chuyển trạng thái '+targetStatus : approve ? 'Duyệt' : 'Hủy duyệt'} ${changes} chứng từ (${meta.state})`,
      userName: user?.username,
    }, true)
    await commitWrite(client)
    return { ok: true, changes, status: nextStatus }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    pendingCounts.delete(client)
    client.release()
  }
}

export async function applyPgQualityAction(pool, getTable, { kind, ids = [], days = 30, decision = 'OK' }, user) {
  if (!Array.isArray(ids) || !ids.length) fail(400, 'Chọn ít nhất một dòng.')
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    let changes = 0
    if (kind === 'expiry') {
      const dmlo = getTable('dmlo')
      assertWritable(dmlo)
      const addDays = Math.max(1, Math.min(3650, parseInt(days, 10) || 30))
      for (const id of ids) {
        const where = buildWhereById(dmlo, id, 2)
        const { rows } = await client.query(
          `UPDATE ${dmlo.sql}
           SET ngay_hhsd = COALESCE(ngay_hhsd, current_date) + ($1 * interval '1 day')
           WHERE ${where.sql}
           RETURNING ma_vt, ma_lo, ngay_hhsd`,
          [addDays, ...where.params]
        )
        if (rows[0]) {
          changes++
          const hist = getTable('dmloupdatehsd')
          await client.query(
            `INSERT INTO ${hist.sql} (ma_vt, ma_lo, ngay_hhsd, date0, time0, user_id0)
             VALUES ($1, $2, $3, $4, $5, 78)`,
            [rows[0].ma_vt, rows[0].ma_lo, rows[0].ngay_hhsd, nowDateStr(), nowTimeStr()]
          )
          await adjustStat(client, hist, 1)
        }
      }
    } else if (kind === 'oqc') {
      const intem = getTable('intem_log')
      assertWritable(intem)
      // sys_listoptions: OQC / TYPE_ST
      const statusVal = new Map([['Đạt',3],['Không đạt',5]]).get(decision)
      if (!statusVal) fail(400, 'Kết quả OQC không hợp lệ.')
      const checkUnit = intem.cols.has('ma_dvcs') && Boolean(user?.ma_dvcs)
      for (const id of ids) {
        const where = buildWhereById(intem, id, 2)
        const unitCond = checkUnit ? ` AND ma_dvcs = $${2 + where.params.length}` : ''
        const unitParams = checkUnit ? [user.ma_dvcs] : []
        const res = await client.query(`UPDATE ${intem.sql} SET status_qc = $1 WHERE ${where.sql} AND status_qc=1${unitCond}`, [statusVal, ...where.params, ...unitParams])
        if (res.rowCount !== 1) fail(409, 'Chỉ xác nhận tem đang chờ QC trong đơn vị hiện tại. Đã hủy toàn bộ lựa chọn.')
        changes += res.rowCount || 0
      }
    } else {
      fail(400, 'Loại thao tác QC không hợp lệ.')
    }
    await writePgAuditLog(client, {
      action: kind === 'expiry' ? 'EXTEND_EXPIRY' : 'OQC_DECISION',
      entity: kind,
      refId: String(changes),
      summary: kind === 'expiry' ? `Gia hạn HSD +${days} ngày cho ${changes} lô` : `Xác nhận OQC (${decision}) cho ${changes} tem`,
      userName: user?.username,
    }, true)
    await commitWrite(client)
    return { ok: true, changes, updated: changes }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    pendingCounts.delete(client)
    client.release()
  }
}

export async function importPgGrid(pool, getTable, { route, rows = [] }, user) {
  if (!Array.isArray(rows) || !rows.length) fail(400, 'Không có dữ liệu để nhập.')
  if (rows.length > 500) fail(400, 'Tối đa 500 dòng mỗi lần nhập.')
  const meta = resolvePageMetadata({ route, app: String(route || '').startsWith('/MES') ? 'MES' : 'ERP' })
  if (!meta.table) fail(400, 'Không xác định được bảng đích.')
  const t = getTable(meta.table)
  assertWritable(t)
  guardGeneric(t)
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    let inserted = 0
    for (const r of rows) {
      await insertPgRow(pool, t, r, user, client)
      inserted++
    }
    await writePgAuditLog(client, {
      action: 'IMPORT_GRID',
      entity: t.name,
      refId: String(inserted),
      summary: `Nhập ${inserted} dòng vào ${t.name}`,
      userName: user?.username,
    }, true)
    await commitWrite(client)
    return { ok: true, inserted }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    pendingCounts.delete(client)
    client.release()
  }
}
