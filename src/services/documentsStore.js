// Document storage service: uses PostgreSQL /api/documents (schema itg2_app) when authenticated,
// with graceful fallback to browser IndexedDB in static offline mode.
let database

function authToken() {
  try {
    return localStorage.getItem('itg_local_token') || ''
  } catch {
    return ''
  }
}

async function apiJson(path, options = {}) {
  const token = authToken()
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
  return data
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Không đọc được tệp.'))
    reader.onload = () => {
      const str = String(reader.result || '')
      const idx = str.indexOf(',')
      resolve(idx >= 0 ? str.slice(idx + 1) : str)
    }
    reader.readAsDataURL(file)
  })
}

function openDocuments() {
  if (database) return database
  database = new Promise((resolve, reject) => {
    const request = indexedDB.open('itg2-local-documents', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('files', { keyPath: 'id' })
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => { db.close(); database = null }
      resolve(db)
    }
  }).catch(error => { database = null; throw error })
  return database
}

export async function listFolders() {
  if (!authToken()) return []
  return (await apiJson('/api/document-folders')).paths
}

export async function createFolder(path) {
  if (!authToken()) throw new Error('Cần đăng nhập để tạo thư mục.')
  return apiJson('/api/document-folders', {method:'POST',body:JSON.stringify({path})})
}

async function allDocuments(trashed) {
  const rows = []
  let before = ''
  do {
    const page = await apiJson('/api/documents?trashed='+trashed+'&before='+encodeURIComponent(before))
    rows.push(...page.rows)
    before = page.next
  } while (before)
  return rows
}

export async function listDocuments() {
  if (authToken()) {
    const rows = (await Promise.all([allDocuments(false),allDocuments(true)])).flat()
    return rows.map(r => ({
      folder: r.folder || '/',
      id: r.id,
      addedAt: Date.parse(r.created_at) || Date.now(),
      deleted: Boolean(r.trashed),
      remote: true,
      file: { name: r.name, type: r.mime_type, size: r.size_bytes },
    }))
  }
  const db = await openDocuments()
  return new Promise((resolve, reject) => {
    const request = db.transaction('files').objectStore('files').getAll()
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.addedAt - a.addedAt))
  })
}

async function changeDocuments(operation) {
  const db = await openDocuments()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('files', 'readwrite')
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error || new Error('Thay đổi đã bị hủy.'))
    const store = transaction.objectStore('files')
    operation(store, transaction)
  })
}

export async function addDocuments(files, folder='/') {
  if (authToken()) {
    for (const file of files) {
      const content_base64 = await fileToBase64(file)
      await apiJson('/api/documents', {
        method: 'POST',
        body: JSON.stringify({
          folder,
          name: file.name,
          mime_type: file.type || 'application/octet-stream',
          content_base64,
        }),
      })
    }
    return
  }
  return changeDocuments(store => {
    for (const file of files) {
      store.add({ id: crypto.randomUUID(), addedAt: Date.now(), folder, file, deleted: false })
    }
  })
}

export async function setDocumentDeleted(id, deleted) {
  if (authToken()) {
    await apiJson(`/api/documents/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ trashed: Boolean(deleted) }),
    })
    return
  }
  return changeDocuments((store, transaction) => {
    const request = store.get(id)
    request.onsuccess = () => {
      if (!request.result) return transaction.abort()
      store.put({ ...request.result, deleted })
    }
  })
}

export async function downloadDocument(itemOrFile) {
  let blob
  let name
  if (itemOrFile?.remote) {
    const { document: doc } = await apiJson(`/api/documents/${encodeURIComponent(itemOrFile.id)}`)
    const bin = atob(doc.content_base64 || '')
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    blob = new Blob([bytes], { type: doc.mime_type || 'application/octet-stream' })
    name = doc.name
  } else {
    blob = itemOrFile?.file || itemOrFile
    name = blob?.name || 'document'
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
