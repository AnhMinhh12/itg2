// Phase 4 Backend: Local Authentication, scrypt password hashing, RBAC roles, and session management.
// Zero external dependencies (uses Node built-in node:crypto).

import crypto from 'node:crypto'
import { writeAuditLog } from './erpCore.js'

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

export function ensureAuthTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _local_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'OPERATOR',
      ma_dvcs TEXT NOT NULL DEFAULT '001',
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS _local_sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
  `)

  const count = db.prepare('SELECT count(*) AS n FROM _local_users').get().n
  if (count === 0) {
    const ins = db.prepare(`
      INSERT INTO _local_users (username, display_name, password_hash, role, ma_dvcs, active, created_at)
      VALUES (?, ?, ?, ?, '001', 1, datetime('now','localtime'))
    `)
    ins.run('IT.ERP', 'Quản trị hệ thống (HTMP QM)', hashPassword('123456'), 'ADMIN')
    ins.run('QC.USER', 'Nhân viên Chất lượng QC', hashPassword('123456'), 'QC')
    ins.run('SX.USER', 'Điều hành Sản xuất & Kho', hashPassword('123456'), 'OPERATOR')
  }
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

export function loginLocalUser(db, { username = '', password = '', ma_dvcs = '001' } = {}) {
  ensureAuthTables(db)
  const uname = String(username || '').trim()
  if (!uname || !password) {
    throw Object.assign(new Error('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu cục bộ.'), { status: 400 })
  }
  const user = db.prepare('SELECT * FROM _local_users WHERE lower(username) = lower(?) AND active = 1').get(uname)
  if (!user || !verifyPassword(password, user.password_hash)) {
    throw Object.assign(new Error('Sai tên đăng nhập hoặc mật khẩu cục bộ.'), { status: 401 })
  }
  const token = crypto.randomBytes(32).toString('hex')
  db.prepare(`
    INSERT INTO _local_sessions (token, user_id, created_at, expires_at)
    VALUES (?, ?, datetime('now','localtime'), datetime('now','localtime','+7 days'))
  `).run(token, user.id)
  writeAuditLog(db, { action: 'LOGIN', entity: 'auth', refId: user.username, summary: `Đăng nhập cục bộ (${user.role}, ĐVCS ${ma_dvcs})`, userName: user.username })
  return { token, user: { ...publicUser(user), ma_dvcs: ma_dvcs || user.ma_dvcs } }
}

export function getSessionUser(db, token) {
  if (!token) return null
  ensureAuthTables(db)
  const row = db.prepare(`
    SELECT u.*
    FROM _local_sessions s
    JOIN _local_users u ON u.id = s.user_id
    WHERE s.token = ? AND u.active = 1 AND s.expires_at > datetime('now','localtime')
  `).get(token)
  return row ? publicUser(row) : null
}

export function logoutLocalUser(db, token) {
  if (!token) return { ok: true }
  ensureAuthTables(db)
  db.prepare('DELETE FROM _local_sessions WHERE token = ?').run(token)
  return { ok: true }
}

export function changeLocalPassword(db, token, { oldPassword, newPassword } = {}) {
  ensureAuthTables(db)
  const session = db.prepare('SELECT user_id FROM _local_sessions WHERE token = ?').get(token)
  if (!session) throw Object.assign(new Error('Phiên đăng nhập không hợp lệ.'), { status: 401 })
  if (!newPassword || String(newPassword).length < 6) {
    throw Object.assign(new Error('Mật khẩu mới phải có ít nhất 6 ký tự.'), { status: 400 })
  }
  const user = db.prepare('SELECT * FROM _local_users WHERE id = ?').get(session.user_id)
  if (!user || !verifyPassword(oldPassword, user.password_hash)) {
    throw Object.assign(new Error('Mật khẩu hiện tại không đúng.'), { status: 400 })
  }
  db.prepare('UPDATE _local_users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id)
  writeAuditLog(db, { action: 'CHANGE_PASSWORD', entity: 'auth', refId: user.username, summary: 'Đổi mật khẩu cục bộ', userName: user.username })
  return { ok: true }
}

export function listLocalUsers(db) {
  ensureAuthTables(db)
  return db.prepare('SELECT id, username, display_name, role, ma_dvcs, active, created_at FROM _local_users ORDER BY id').all().map(publicUser)
}
