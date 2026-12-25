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

export async function loginPgUser(pool, { username = '', password = '', ma_dvcs = '001' } = {}) {
  const uname = String(username || '').trim()
  if (!uname || !password) {
    throw Object.assign(new Error('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu cục bộ.'), { status: 400 })
  }
  const { rows } = await pool.query(
    'SELECT * FROM itg2_app.users WHERE lower(username) = lower($1) AND active = TRUE LIMIT 1',
    [uname]
  )
  const user = rows[0]
  if (!user || !verifyPassword(password, user.password_hash)) {
    throw Object.assign(new Error('Sai tên đăng nhập hoặc mật khẩu cục bộ.'), { status: 401 })
  }
  const token = crypto.randomBytes(32).toString('hex')
  await pool.query(
    `INSERT INTO itg2_app.sessions (token, user_id, expires_at)
     VALUES ($1, $2, now() + interval '7 days')`,
    [token, user.id]
  )
  await writePgAuditLog(pool, {
    action: 'LOGIN',
    entity: 'auth',
    refId: user.username,
    summary: `Đăng nhập PostgreSQL (${user.role}, ĐVCS ${ma_dvcs})`,
    userName: user.username,
  })
  return { token, user: { ...publicUser(user), ma_dvcs: ma_dvcs || user.ma_dvcs } }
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
  await pool.query('UPDATE itg2_app.users SET password_hash = $1 WHERE id = $2', [hashPassword(newPassword), user.id])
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
