// API client for the local Node.js + SQLite backend (proxied via Vite /api -> 127.0.0.1:4000)

export function hasUiPermission(perm) {
  if (typeof localStorage === 'undefined') return true
  try {
    const raw = localStorage.getItem('itg_local_user')
    if (!raw) return true
    const user = JSON.parse(raw)
    const perms = Array.isArray(user?.permissions) ? user.permissions : null
    if (!perms) return true
    return perms.includes('*') || perms.includes(perm)
  } catch {
    return true
  }
}

async function reqJson(url, options = {}) {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('itg_local_token') : ''
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || `HTTP ${res.status}`), {status:res.status})
  return data
}

export function checkHealth() {
  return reqJson('/api/health')
}

export const fetchProduction = () => reqJson('/api/production')
export const fetchProductionHistory = id => reqJson(`/api/production/${id}/history`)
export const saveProduction = body => reqJson('/api/production', { method: 'POST', body: JSON.stringify(body) })
export const fetchMesInventory = () => reqJson('/api/production/inventory')
export const fetchLotTrace = filters => reqJson('/api/production/trace?' + new URLSearchParams(filters))
export const fetchMachineReport = () => reqJson('/api/production/machine-report')
export const fetchStockReport = filters => reqJson('/api/production/stock-report?' + new URLSearchParams(filters))
export const fetchSalesDemand = () => reqJson('/api/production/demand')
export const fetchMaterialPlan = filters => reqJson('/api/production/material-plan?' + new URLSearchParams(filters))
export const fetchTaskOperations = id => reqJson(`/api/production/${id}/operations`)
export const saveTaskOperations = body => reqJson('/api/production/operations', {
  method: 'POST', body: JSON.stringify(body),
})

export function fetchPageData({ route, label, moduleCode, app, page = 1, limit = 50, search = '', filters = {} }) {
  const qs = new URLSearchParams({
    route: route || '',
    label: label || '',
    module: moduleCode || '',
    app: app || 'ERP',
    page: String(page),
    limit: String(limit),
  })
  if (search) qs.set('search', search)
  for (const [k, v] of Object.entries(filters)) {
    if (v) qs.set(`filter_${k}`, v)
  }
  return reqJson(`/api/page?${qs.toString()}`)
}

export function createRow(table, body) {
  return reqJson(`/api/data/${encodeURIComponent(table)}`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function updateRow(table, rowid, body) {
  return reqJson(`/api/data/${encodeURIComponent(table)}/${encodeURIComponent(rowid)}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function deleteRows(table, ids) {
  return reqJson(`/api/data/${encodeURIComponent(table)}`, {
    method: 'DELETE',
    body: JSON.stringify({ ids }),
  })
}

export const readVoucher = (route,id,options={}) => reqJson('/api/voucher?' + new URLSearchParams({route,id:id || '',...options}))
export const saveVoucher = body => reqJson('/api/voucher', {method:'POST',body:JSON.stringify(body)})
export const approveVouchers = (route, ids, approve = true) => reqJson('/api/voucher/approve', {method:'POST',body:JSON.stringify({route,ids,approve})})
export const fetchDashboardSummary = () => reqJson('/api/dashboards/summary')
export const getDashboardCharts = () => reqJson('/api/dashboards/charts')

export const itemBalances=()=>reqJson('/api/warehouse/items')
export const warehouseBalances=()=>reqJson('/api/warehouse/balances')
export const priceImportHistory=()=>reqJson('/api/import/prices')
export const importSellingPrices=rows=>reqJson('/api/import/prices',{method:'POST',body:JSON.stringify(rows)})
export const saveLocalBatch = operations => reqJson('/api/local/batch',{method:'POST',body:JSON.stringify(operations)})

export async function firstTablePage(table) {
  const data = await reqJson('/api/data/' + encodeURIComponent(table) + '?limit=200&page=1')
  return data.rows
}

export async function localRows(table, filters={}) {
  const rows=[]
  const query=new URLSearchParams({limit:200})
  for(const [key,value] of Object.entries(filters))query.set('filter_'+key,value)
  for(let page=1;;page++){
    query.set('page',page)
    const data=await reqJson('/api/data/'+encodeURIComponent(table)+'?'+query)
    rows.push(...data.rows)
    if(!data.rows.length || rows.length>=data.localTotal || !data.localTotal)return rows
  }
}

export const fetchQualityDecisions = () => reqJson('/api/quality/oqc')
export const saveQualityAction = body => reqJson('/api/quality', { method: 'POST', body: JSON.stringify(body) })

export const fetchQualityRows = (kind, filters, page) =>
  reqJson('/api/quality?' + new URLSearchParams({ ...filters, kind, page }))

export const fetchBomComponents = filters => reqJson('/api/reports/bom-components?' + new URLSearchParams(filters))

export const importGridRows = (route, rows) =>
  reqJson('/api/import/grid', { method: 'POST', body: JSON.stringify({ route, rows }) })

export const lookupCarton = serial => reqJson('/api/carton?' + new URLSearchParams({ serial }))
export const generateLocalQr = body => reqJson('/api/qr/generate', { method: 'POST', body: JSON.stringify(body) })
export const splitLocalCarton = body => reqJson('/api/carton/split', { method: 'POST', body: JSON.stringify(body) })
export const mergeLocalCartons = body => reqJson('/api/carton/merge', { method: 'POST', body: JSON.stringify(body) })
export const packLocalPallet = body => reqJson('/api/pallet/pack', { method: 'POST', body: JSON.stringify(body) })
export const evaluateLocalQc = body => reqJson('/api/qc/evaluate', { method: 'POST', body: JSON.stringify(body) })
export const loginLocal = body => reqJson('/api/auth/login', { method: 'POST', body: JSON.stringify(body) })
export const logoutLocal = () => reqJson('/api/auth/logout', { method: 'POST' })
export const changeLocalPassword = body => reqJson('/api/auth/change-password', { method: 'POST', body: JSON.stringify(body) })

export const fetchDocumentReport = (route, values, requestedPage, template, extra = {}) => reqJson('/api/reports/documents', {
  method: 'POST', body: JSON.stringify({ route, values, requestedPage, template, ...extra }),
})

export const snapshotMode = typeof document !== 'undefined' && document.documentElement.dataset.snapshot === 'true'
export const currentUser = () => reqJson('/api/auth/me')
export const latestMachines = () => reqJson('/api/machines/latest')
export const warehouseCatalog = () => reqJson('/api/warehouse/catalog')
export const fetchMesTrace = filters => reqJson('/api/mes/trace?' + new URLSearchParams(filters))
export const fetchMesMrp = (runId = '') =>
  reqJson('/api/mes/mrp' + (runId ? '?' + new URLSearchParams({ runId }) : ''))
export const generateMesPd1 = body =>
  reqJson('/api/mes/generate-pd1', { method: 'POST', body: JSON.stringify(body) })
export const scheduleMesMachine = body =>
  reqJson('/api/mes/schedule', { method: 'POST', body: JSON.stringify(body) })

export const fetchUserDirectory = () => reqJson('/api/auth/users')
export const saveAccount = (id, fields) => reqJson(id ? '/api/auth/users/' + id : '/api/auth/users', {
  method: id ? 'PUT' : 'POST', body: JSON.stringify(fields),
})
export const fetchChiThiLoXuatData = body =>
  reqJson('/api/so/chithiloxuat/data', { method: 'POST', body: JSON.stringify(body || {}) })
export const fetchChiThiLoXuatTonLo = body =>
  reqJson('/api/so/chithiloxuat/tonlo', { method: 'POST', body: JSON.stringify(body || {}) })
export const saveChiThiLoXuat = body =>
  reqJson('/api/so/chithiloxuat/save', { method: 'POST', body: JSON.stringify(body || {}) })
