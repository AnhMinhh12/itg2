import { useState } from 'react'
import { X } from 'lucide-react'
import { downloadCsv, mapImportRows, parseImportCsv } from '../../services/csv'

const button = 'bg-[#005e9c] px-3 py-1 text-white disabled:opacity-50'

function normalizeCell(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === 'boolean') return Number(value)
  return value ?? ''
}

export default function ImportDialog({ columns, close, onImport, detail = false, submitLabel = 'Nhập vào SQLite local' }) {
  const [file, setFile] = useState(null)
  const [rows, setRows] = useState(null)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [parsing, setParsing] = useState(false)
  const shown = columns.filter(({ key }) => rows?.length && Object.hasOwn(rows[0], key))

  async function inspect() {
    if (!file) return
    setRows(null)
    setParsing(true)
    try {
      if (file.size === 0 || file.size > 2_000_000) throw new Error('Chọn tệp có dữ liệu và dung lượng dưới 2 MB.')
      let parsed
      if (/\.xlsx$/i.test(file.name)) {
        const { readSheet } = await import('read-excel-file/browser')
        const cells = await readSheet(file, 1)
        const nonEmpty = cells.map(row => row.map(normalizeCell)).filter(row => row.some(cell => cell !== ''))
        parsed = mapImportRows(nonEmpty, columns)
      } else if (/\.csv$/i.test(file.name)) {
        parsed = parseImportCsv(await file.text(), columns)
      } else throw new Error('Hỗ trợ tệp .xlsx và CSV UTF-8.')
      setRows(parsed)
      setStatus('Đã đọc ' + parsed.length + ' dòng. Xem trước tối đa 10 dòng.')
    } catch (error) {
      setStatus(error.message)
    } finally {
      setParsing(false)
    }
  }

  async function apply() {
    setBusy(true)
    try {
      await onImport(rows)
      close()
    } catch (error) {
      setStatus(error.message)
    } finally {
      setBusy(false)
    }
  }

  return <div className="fixed inset-0 z-[2100] grid place-items-center bg-black/40 p-3">
    <section role="dialog" aria-modal="true" aria-label="Import dữ liệu từ file Excel" className="w-[860px] max-w-full bg-white text-sm text-[#333] shadow-xl">
      <header className="flex justify-between bg-[#005e9c] p-3 text-white">
        IMPORT DỮ LIỆU TỪ FILE EXCEL<button title="Đóng" disabled={busy} onClick={close}><X size={16}/></button>
      </header>
      <input type="file" accept=".xlsx,.csv" disabled={busy || parsing} className="m-4 file:border file:border-gray-300 file:bg-gray-100 file:px-3 file:py-1"
        onChange={event => { setFile(event.target.files[0]); setStatus(''); setRows(null) }}/>
      <p role="status" className="mb-4 px-4">{status}</p>
      {rows?.length > 0 && <div className="mx-4 mb-3 max-h-[45vh] overflow-auto">
        <table className="w-full border-collapse">
          <thead className="bg-[#eee]"><tr>{shown.map(c => <th key={c.key} className="border p-2">{c.label}</th>)}</tr></thead>
          <tbody>{rows.slice(0, 10).map((row, index) => <tr key={index}>
            {shown.map(c => <td key={c.key} className="border px-2 py-1">{row[c.key]}</td>)}
          </tr>)}</tbody>
        </table>
      </div>}
      <footer className="flex flex-wrap items-center gap-3 border-t border-gray-200 p-3">
        <button className="mr-auto text-[#005e9c]" disabled={busy} onClick={() => downloadCsv('MauImport', columns.map(c => ({ ...c, label: c.key })), [])}>Tạo mẫu file Import</button>
        <button disabled={!file || busy || parsing} className={button} onClick={inspect}>{parsing ? 'Đang đọc…' : 'Kiểm tra'}</button>
        <button disabled={!rows?.length || busy || parsing || !onImport} className={button} onClick={apply}>{detail ? 'Thêm vào dòng chi tiết' : submitLabel}</button>
        <button disabled={busy} onClick={close}>Hủy</button>
      </footer>
    </section>
  </div>
}
