// Native PostgreSQL Authentication, RBAC roles, sessions, and audit log on schema `itg2_app`.
// Zero SQLite dependency.
import crypto from 'node:crypto'

const ROLE_PERMISSIONS = {
  ADMIN: ['*'],
  MANAGER: ['read', 'write', 'approve', 'quality', 'production', 'reports'],
  QC: ['read', 'quality', 'reports'],
  OPERATOR: ['read', 'write', 'production', 'packaging'],
  VIEWER: ['read', 'reports'],
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(password), salt, 32).toString('hex')
  return `${salt}:${derived}`
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':')
  if (!salt || !hash) return false
  const derived = crypto.scryptSync(String(password), salt, 32)
  const target = Buffer.from(hash, 'hex')
  return derived.length === target.length && crypto.timingSafeEqual(derived, target)
}

function publicUser(row) {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    active: row.active,
    ma_dvcs: row.ma_dvcs,
    permissions: ROLE_PERMISSIONS[row.role] || ['read'],
  }
}

export async function writePgAuditLog(pool, { action, entity, refId = null, summary = null, userName = null }, strict = false) {
  try {
    await pool.query(
      `INSERT INTO itg2_app.audit_log (action, entity, ref_id, summary, user_name)
       VALUES ($1, $2, $3, $4, $5)`,
      [String(action), String(entity), refId ? String(refId) : null, summary ? String(summary) : null, userName ? String(userName) : null]
    )
  } catch (error) {
    if (strict) throw error
  }
}

export async function ensurePgDefaultUsers(pool) {
  const { rows } = await pool.query('SELECT count(*)::int AS n FROM itg2_app.users')
  if (rows[0].n > 0) return
  const defaults = [
    ['IT.ERP', 'Quản trị hệ thống (HTMP QM)', hashPassword('123456'), 'ADMIN'],
    ['QC.USER', 'Nhân viên Chất lượng QC', hashPassword('123456'), 'QC'],
    ['SX.USER', 'Điều hành Sản xuất & Kho', hashPassword('123456'), 'OPERATOR'],
  ]
  for (const [username, displayName, hash, role] of defaults) {
    await pool.query(
      `INSERT INTO itg2_app.users (username, display_name, password_hash, role, ma_dvcs, active)
       VALUES ($1, $2, $3, $4, '001', TRUE)
       ON CONFLICT (username) DO NOTHING`,
      [username, displayName, hash, role]
    )
  }
}

export async function loginPgUser(pool, { username = '', password = '', ma_dvcs } = {}) {
  const uname = String(username || '').trim()
  if (!uname || !password) {
    throw Object.assign(new Error('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu cục bộ.'), { status: 400 })
  }
  const { rows } = await pool.query(
    'SELECT * FROM itg2_app.users WHERE lower(username) = lower($1) AND active = TRUE LIMIT 1',
    [uname]
  )
  const user = rows[0]
  if (!user || !verifyPassword(password, user.password_hash) || (ma_dvcs && ma_dvcs !== user.ma_dvcs)) {
    throw Object.assign(new Error('Sai tên đăng nhập hoặc mật khẩu cục bộ.'), { status: 401 })
  }
  const token = crypto.randomBytes(32).toString('hex')
  const session = await pool.query(
    `INSERT INTO itg2_app.sessions (token, user_id, expires_at)
     SELECT $1, id, now() + interval '7 days' FROM itg2_app.users
     WHERE id=$2 AND active AND password_hash=$3 AND role=$4 AND ma_dvcs=$5 FOR SHARE`,
    [token, user.id, user.password_hash, user.role, user.ma_dvcs]
  )
  if (!session.rowCount) throw Object.assign(new Error('Tài khoản đã thay đổi. Hãy đăng nhập lại.'), {status:401})
  await writePgAuditLog(pool, {
    action: 'LOGIN',
    entity: 'auth',
    refId: user.username,
    summary: `Đăng nhập PostgreSQL (${user.role}, ĐVCS ${user.ma_dvcs})`,
    userName: user.username,
  })
  return { token, user: publicUser(user) }
}

export async function getPgSessionUser(pool, token) {
  if (!token) return null
  const { rows } = await pool.query(
    `SELECT u.*
     FROM itg2_app.sessions s
     JOIN itg2_app.users u ON u.id = s.user_id
     WHERE s.token = $1 AND u.active = TRUE AND s.expires_at > now()
     LIMIT 1`,
    [token]
  )
  return rows[0] ? publicUser(rows[0]) : null
}

export async function logoutPgUser(pool, token) {
  if (!token) return { ok: true }
  await pool.query('DELETE FROM itg2_app.sessions WHERE token = $1', [token])
  return { ok: true }
}

export async function changePgPassword(pool, token, { oldPassword, newPassword } = {}) {
  const { rows: sess } = await pool.query(
    'SELECT user_id FROM itg2_app.sessions WHERE token = $1 AND expires_at > now() LIMIT 1',
    [token]
  )
  if (!sess[0]) throw Object.assign(new Error('Phiên đăng nhập không hợp lệ.'), { status: 401 })
  if (!newPassword || String(newPassword).length < 6) {
    throw Object.assign(new Error('Mật khẩu mới phải có ít nhất 6 ký tự.'), { status: 400 })
  }
  const { rows: users } = await pool.query('SELECT * FROM itg2_app.users WHERE id = $1 LIMIT 1', [sess[0].user_id])
  const user = users[0]
  if (!user || !verifyPassword(oldPassword, user.password_hash)) {
    throw Object.assign(new Error('Mật khẩu hiện tại không đúng.'), { status: 400 })
  }
  const changed = await pool.query(
    'UPDATE itg2_app.users SET password_hash = $1 WHERE id = $2 AND active AND password_hash = $3',
    [hashPassword(newPassword), user.id, user.password_hash]
  )
  if (!changed.rowCount) rejectUser('Tài khoản đã thay đổi. Hãy đăng nhập lại.', 409)
  await writePgAuditLog(pool, {
    action: 'CHANGE_PASSWORD',
    entity: 'auth',
    refId: user.username,
    summary: 'Đổi mật khẩu trên PostgreSQL',
    userName: user.username,
  })
  return { ok: true }
}

export async function listPgUsers(pool) {
  const { rows } = await pool.query(
    'SELECT id, username, display_name, role, ma_dvcs, active, created_at FROM itg2_app.users ORDER BY id'
  )
  return rows.map(publicUser)
}

export async function pgUserDirectory(pool) {
  const { rows } = await pool.query("SELECT trim(ma_dvcs) AS code, ten_dvcs AS name FROM public.dmdvcs WHERE status='1' ORDER BY 1")
  return { users: await listPgUsers(pool), roles: Object.keys(ROLE_PERMISSIONS), units: rows }
}

function rejectUser(message, status = 400) {
  throw Object.assign(new Error(message), { status })
}

export async function savePgUser(pool, actor, id, input) {
  if (actor.role !== 'ADMIN') rejectUser('Chỉ ADMIN được quản trị tài khoản.', 403)
  const creating = id == null
  if (!creating && !/^[1-9]\d{0,9}$/.test(String(id))) rejectUser('Mã tài khoản không hợp lệ.')
  if (!input || typeof input !== 'object' || Array.isArray(input)) rejectUser('Thiếu dữ liệu tài khoản.')
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    // Serialize case-insensitive username checks and concurrent admin edits.
    await db.query('LOCK TABLE itg2_app.users IN SHARE ROW EXCLUSIVE MODE')
    const current = (await db.query('SELECT role, active FROM itg2_app.users WHERE id=$1', [actor.id])).rows[0]
    if (!current?.active || current.role !== 'ADMIN') rejectUser('Quyền quản trị đã thay đổi.', 403)
    const old = creating ? null : (await db.query('SELECT * FROM itg2_app.users WHERE id=$1::bigint', [id])).rows[0]
    if (!creating && !old) rejectUser('Không tìm thấy tài khoản.', 404)
    const fields = { ...(old ? publicUser(old) : { active: true }), ...input }
    const username = typeof fields.username === 'string' ? fields.username.trim() : ''
    const name = typeof fields.displayName === 'string' ? fields.displayName.trim() : ''
    if (!/^[A-Za-z0-9._-]{1,64}$/.test(username)) rejectUser('Tên đăng nhập không hợp lệ.')
    if (!name || name.length > 120) rejectUser('Họ tên phải có từ 1 đến 120 ký tự.')
    if (typeof fields.role !== 'string' || !Object.hasOwn(ROLE_PERMISSIONS, fields.role)) rejectUser('Vai trò không hợp lệ.')
    if (typeof fields.active !== 'boolean') rejectUser('Trạng thái không hợp lệ.')
    if (old && old.username !== username) rejectUser('Không được đổi tên đăng nhập.')
    if (old && (old.id === actor.id || username.toUpperCase() === 'IT.ERP') &&
        (!fields.active || fields.role !== 'ADMIN' || fields.ma_dvcs !== old.ma_dvcs)) {
      rejectUser('Không thể khóa, đổi đơn vị hoặc hạ quyền tài khoản quản trị này.', 409)
    }
    if (typeof fields.ma_dvcs !== 'string' || !(await db.query(
      "SELECT 1 FROM public.dmdvcs WHERE trim(ma_dvcs)=$1 AND status='1'", [fields.ma_dvcs]
    )).rowCount) rejectUser('Đơn vị không hoạt động hoặc không tồn tại.')
    if (creating && (await db.query('SELECT 1 FROM itg2_app.users WHERE lower(username)=lower($1)', [username])).rowCount) {
      rejectUser('Tên đăng nhập đã tồn tại.', 409)
    }
    if (creating || input.password !== undefined) {
      if (typeof input.password !== 'string' || input.password.trim().length < 6 || input.password.length > 256) {
        rejectUser('Mật khẩu phải có từ 6 đến 256 ký tự.')
      }
    }
    const hash = input.password === undefined ? old.password_hash : hashPassword(input.password)
    const values = [name, fields.role, fields.ma_dvcs, fields.active, hash]
    const result = creating
      ? await db.query('INSERT INTO itg2_app.users(display_name,role,ma_dvcs,active,password_hash,username) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *', [...values, username])
      : await db.query('UPDATE itg2_app.users SET display_name=$1,role=$2,ma_dvcs=$3,active=$4,password_hash=$5 WHERE id=$6 RETURNING *', [...values, old.id])
    const user = publicUser(result.rows[0])
    const revoke = !creating && (input.password !== undefined || !user.active || user.role !== old.role || user.ma_dvcs !== old.ma_dvcs)
    if (revoke) await db.query('DELETE FROM itg2_app.sessions WHERE user_id=$1', [user.id])
    await writePgAuditLog(db, {
      action: creating ? 'CREATE_USER' : 'UPDATE_USER', entity: 'auth', refId: username, userName: actor.username,
      summary: JSON.stringify({ role: user.role, ma_dvcs: user.ma_dvcs, active: user.active, passwordChanged: input.password !== undefined })
    }, true)
    await db.query('COMMIT')
    return { user, loginRequired: revoke && actor.id === user.id }
  } catch (error) {
    await db.query('ROLLBACK')
    if (error.status) throw error
    rejectUser('Không lưu được tài khoản.', 500)
  } finally {
    db.release()
  }
}
