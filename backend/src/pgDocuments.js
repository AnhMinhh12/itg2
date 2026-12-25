// PostgreSQL-backed ERP Document storage (schema itg2_app.documents) replacing browser IndexedDB.
// Enforces 5 MB max file size and per-unit (ma_dvcs) isolation.
import { writePgAuditLog } from './pgAuth.js'

const MAX_BYTES = 5 * 1024 * 1024

let ensurePromise = null
function ensureDocumentsTable(pool) {
  if (!ensurePromise) {
    ensurePromise = pool.query(`
      CREATE TABLE IF NOT EXISTS itg2_app.documents (
        id bigserial PRIMARY KEY,
        ma_dvcs varchar(32) NOT NULL DEFAULT '001',
        folder varchar(255) NOT NULL DEFAULT '/',
        name varchar(255) NOT NULL,
        mime_type varchar(128) NOT NULL DEFAULT 'application/octet-stream',
        size_bytes integer NOT NULL DEFAULT 0,
        content_base64 text NOT NULL DEFAULT '',
        trashed boolean NOT NULL DEFAULT FALSE,
        created_by varchar(64) NOT NULL DEFAULT '',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `).catch((err) => {
      ensurePromise = null
      throw err
    })
  }
  return ensurePromise
}

export async function listPgDocuments(pool, user, { folder = '', trashed = 'false' } = {}) {
  await ensureDocumentsTable(pool)
  const isTrashed = String(trashed).toLowerCase() === 'true'
  const { rows } = await pool.query(
    `SELECT id, ma_dvcs, folder, name, mime_type, size_bytes, trashed, created_by,
            created_at::text AS created_at, updated_at::text AS updated_at
     FROM itg2_app.documents
     WHERE ma_dvcs = $1
       AND trashed = $2
       AND ($3 = '' OR folder = $3)
     ORDER BY updated_at DESC, id DESC
     LIMIT 200`,
    [user.ma_dvcs, isTrashed, String(folder || '').trim()]
  )
  return { ok: true, rows }
}

export async function getPgDocument(pool, user, id) {
  await ensureDocumentsTable(pool)
  const docId = Number(id)
  if (!Number.isSafeInteger(docId) || docId <= 0) throw Object.assign(new Error('Mã tài liệu không hợp lệ.'), { status: 400 })
  const { rows: [doc] } = await pool.query(
    `SELECT * FROM itg2_app.documents WHERE id = $1 AND ma_dvcs = $2 LIMIT 1`,
    [docId, user.ma_dvcs]
  )
  if (!doc) throw Object.assign(new Error('Không tìm thấy tài liệu.'), { status: 404 })
  return { ok: true, document: doc }
}

export async function createPgDocument(pool, user, body = {}) {
  await ensureDocumentsTable(pool)
  const name = String(body.name || '').trim()
  const folder = String(body.folder || '/').trim() || '/'
  const mimeType = String(body.mime_type || 'application/octet-stream').trim().slice(0, 120)
  const contentBase64 = String(body.content_base64 || '')
  if (!name || name.length > 250) throw Object.assign(new Error('Tên tài liệu không hợp lệ.'), { status: 400 })
  const approxBytes = Math.floor((contentBase64.length * 3) / 4)
  if (approxBytes > MAX_BYTES) throw Object.assign(new Error('Tệp vượt quá giới hạn 5 MB.'), { status: 413 })

  const { rows: [doc] } = await pool.query(
    `INSERT INTO itg2_app.documents (ma_dvcs, folder, name, mime_type, size_bytes, content_base64, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, ma_dvcs, folder, name, mime_type, size_bytes, trashed, created_by, created_at::text`,
    [user.ma_dvcs, folder, name, mimeType, approxBytes, contentBase64, user.username]
  )
  await writePgAuditLog(pool, {
    action: 'DOC_UPLOAD',
    entity: 'documents',
    refId: String(doc.id),
    summary: `Tải lên tài liệu ${folder}/${name} (${approxBytes} B)`,
    userName: user.username,
  })
  return { ok: true, document: doc }
}

export async function updatePgDocument(pool, user, id, body = {}) {
  await ensureDocumentsTable(pool)
  const docId = Number(id)
  if (!Number.isSafeInteger(docId) || docId <= 0) throw Object.assign(new Error('Mã tài liệu không hợp lệ.'), { status: 400 })
  const trashed = typeof body.trashed === 'boolean' ? body.trashed : null
  const name = body.name !== undefined ? String(body.name).trim() : null
  const folder = body.folder !== undefined ? String(body.folder).trim() : null
  const { rows: [doc] } = await pool.query(
    `UPDATE itg2_app.documents
     SET trashed = COALESCE($3, trashed),
         name = COALESCE(NULLIF($4, ''), name),
         folder = COALESCE(NULLIF($5, ''), folder),
         updated_at = now()
     WHERE id = $1 AND ma_dvcs = $2
     RETURNING id, ma_dvcs, folder, name, mime_type, size_bytes, trashed, updated_at::text`,
    [docId, user.ma_dvcs, trashed, name, folder]
  )
  if (!doc) throw Object.assign(new Error('Không tìm thấy tài liệu.'), { status: 404 })
  return { ok: true, document: doc }
}

export async function deletePgDocument(pool, user, id) {
  await ensureDocumentsTable(pool)
  const docId = Number(id)
  if (!Number.isSafeInteger(docId) || docId <= 0) throw Object.assign(new Error('Mã tài liệu không hợp lệ.'), { status: 400 })
  const res = await pool.query(
    `DELETE FROM itg2_app.documents WHERE id = $1 AND ma_dvcs = $2`,
    [docId, user.ma_dvcs]
  )
  if (!res.rowCount) throw Object.assign(new Error('Không tìm thấy tài liệu.'), { status: 404 })
  await writePgAuditLog(pool, {
    action: 'DOC_DELETE',
    entity: 'documents',
    refId: String(docId),
    summary: `Xóa vĩnh viễn tài liệu #${docId}`,
    userName: user.username,
  })
  return { ok: true, deleted: res.rowCount }
}
