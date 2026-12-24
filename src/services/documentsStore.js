let database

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

export async function listDocuments() {
  const db = await openDocuments()
  return new Promise((resolve, reject) => {
    const request = db.transaction('files').objectStore('files').getAll()
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result.sort((a,b) => b.addedAt - a.addedAt))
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

export function addDocuments(files) {
  return changeDocuments(store => {
    for (const file of files) {
      store.add({ id: crypto.randomUUID(), addedAt: Date.now(), file, deleted: false })
    }
  })
}

export function setDocumentDeleted(id, deleted) {
  return changeDocuments((store,transaction) => {
    const request = store.get(id)
    request.onsuccess = () => {
      if (!request.result) return transaction.abort()
      store.put({ ...request.result, deleted })
    }
  })
}

export function downloadDocument(file) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
