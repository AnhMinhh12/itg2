// Declarative RBAC policy mapping snapshot HTTP routes to permissions defined in pgAuth.js.
// Production 4173 remains restricted until multi-user rollout is explicitly approved.

export function requiredPermission(method, path) {
  const m = String(method || '').toUpperCase()
  const p = String(path || '')

  if (m === 'GET') {
    if (p.startsWith('/auth/users') || p.startsWith('/audit-log') || p.startsWith('/schema/')) return 'admin'
    if (p.startsWith('/production')) return 'production'
    if (p.startsWith('/quality')) return 'quality'
    if (p.startsWith('/reports/')) return 'reports'
    return 'read'
  }

  if (m === 'POST' && p === '/reports/documents') return 'reports'
  if (m === 'POST' && p === '/voucher/approve') return 'approve'
  if (m === 'POST' && p === '/quality') return 'quality'
  if (m === 'POST' && ['/qr/generate', '/carton/split', '/carton/merge', '/pallet/pack'].includes(p)) return 'packaging'
  if (m === 'POST' && p === '/mes/demand') return 'production'
  if (m === 'POST' && ['/voucher', '/import/grid', '/import/prices', '/local/batch'].includes(p)) return 'write'
  if (['POST', 'PUT', 'DELETE'].includes(m) && p.startsWith('/data/')) return 'write'
  return 'admin'
}

export function hasPermission(user, perm) {
  if (!user) return false
  const perms = Array.isArray(user.permissions) ? user.permissions : []
  if (perms.includes('*')) return true
  return perms.includes(perm)
}
