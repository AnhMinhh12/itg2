// Declarative RBAC policy mapping snapshot HTTP routes to permissions defined in pgAuth.js.
// User administration is restricted to ADMIN, including case variations accepted by Express.

export function requiredPermission(method, path) {
  const m = String(method || '').toUpperCase()
  const p = String(path || '')

  if (p.toLowerCase().startsWith('/auth/users')) return 'admin'
  if (m === 'GET') {
    if (p.startsWith('/audit-log') || p.startsWith('/schema/')) return 'admin'
    if (p.startsWith('/production') || p.startsWith('/mes/')) return 'production'
    if (p.startsWith('/quality')) return 'quality'
    if (p.startsWith('/reports/')) return 'reports'
    return 'read'
  }

  if (m === 'POST' && p === '/reports/documents') return 'reports'
  if (m === 'POST' && (p === '/so/chithiloxuat/data' || p === '/so/chithiloxuat/tonlo')) return 'read'
  if (m === 'POST' && p === '/so/chithiloxuat/save') return 'write'
  if (m === 'POST' && p === '/voucher/approve') return 'approve'
  if (m === 'POST' && (p === '/quality' || p === '/qc/evaluate')) return 'quality'
  if (m === 'POST' && ['/qr/generate', '/carton/split', '/carton/merge', '/pallet/pack'].includes(p)) return 'packaging'
  if (m === 'POST' && (['/mes/demand', '/mes/generate-pd1', '/mes/schedule', '/production', '/production/operations'].includes(p))) return 'production'
  if (m === 'POST' && ['/voucher', '/import/grid', '/import/prices', '/local/batch'].includes(p)) return 'write'
  if (['POST', 'PUT', 'DELETE'].includes(m) && (p.startsWith('/data/') || p.startsWith('/documents'))) return 'write'
  return 'admin'
}

export function hasPermission(user, perm) {
  if (!user) return false
  const perms = Array.isArray(user.permissions) ? user.permissions : []
  if (perms.includes('*')) return true
  return perms.includes(perm)
}
