import { useEffect, useState } from 'react'
import { Download, RotateCw, Search } from 'lucide-react'
import { downloadCsv } from '../../services/csv'
import Lookup from './Lookup'
import { snapshotMode, fetchQualityRows, saveQualityAction } from '../../services/api'

const oqcFields = [
  ['minDate', 'Từ ngày', 'date'], ['maxDate', 'Đến ngày', 'date'], ['ma_kho', 'Mã kho', 'lookup'],
  ['ma_vt', 'Mã vật tư', 'unavailable'], ['ma_lo', 'Mã lô', 'unavailable'], ['minBox', 'Từ thùng', 'number'],
  ['maxBox', 'Đến thùng', 'number'], ['pallet', 'Mã pallet', 'unavailable'],
]
const expiryFields = [
  ['ma_vt', 'Mã vật tư', 'lookup'], ['ma_lo', 'Mã lô', 'lookup'], ['ma_kho', 'Mã kho', 'lookup'],
  ['expiryStatus', 'Hạn sử dụng', 'select', [['', 'Tất cả'], ['valid', 'Còn hạn'], ['expired', 'Hết hạn']]],
  ['remaining', 'Số ngày còn hạn', 'number'], ['ma_kh', 'Mã khách hàng', 'lookup'], ['ma_ncc', 'Mã NCC', 'unavailable'],
]
const oqcColumns = [
  ['status_qc', 'Trạng thái'], ['id_tem', 'Seri tem'], ['ma_vt', 'Mã vật tư'], ['ten_vt', 'Tên vật tư'],
  ['ma_lo', 'Mã lô'], ['box_no', 'Số thùng'], ['ma_kho', 'Mã kho'], ['ma_vi_tri', 'Mã vị trí'],
  ['die_no', 'Die no'], ['quantity', 'Số lượng'], ['pallet', 'Mã Pallet'], ['so_wo', 'Số W/O'],
  ['oi_id', 'Phiên làm việc'], ['ngay_sx', 'Ngày sản xuất'], ['ma_khuon', 'Mã khuôn'],
]
const expiryColumns = [
  ['ma_vt', 'Mã vật tư'], ['ten_vt', 'Tên vật tư'], ['ma_lo', 'Mã lô'], ['storage_days', 'Số ngày lưu kho'],
  ['ngay_hhsd', 'Hạn sử dụng'], ['remaining_days', 'Số ngày còn hạn'], ['expiry_warning', 'Cảnh báo hạn sử dụng'],
  ['last_extended', 'Ngày gia hạn gần nhất'],
]
const inputClass = 'block h-[27px] w-full min-w-0 border border-[#ccc] bg-white px-1.5 focus:outline-[#005e9c] disabled:bg-[#f5f5f5]'
const blueButton = 'h-[27px] bg-[#005e9c] px-3 font-semibold text-white disabled:opacity-50'
const greenButton = 'h-[27px] bg-[#86b17d] px-3 font-semibold text-white disabled:opacity-60'

export default function QualityWorkspace({ kind }) {
  const expiry = kind === 'expiry'
  const title = expiry ? 'Gia hạn hạn sử dụng' : 'OQC xác nhận chất lượng'
  const fields = expiry ? expiryFields : oqcFields
  const columns = expiry ? expiryColumns : oqcColumns
  const [lookup, setLookup] = useState(null)
  const [result, setResult] = useState({ rows: [], total: 0, page: 1, lastPage: 1 })
  const [request, setRequest] = useState({ filters: {}, page: 1 })
  const [draft, setDraft] = useState({})
  const [selected, setSelected] = useState([])
  const [days, setDays] = useState('')
  const [decision, setDecision] = useState('Đạt')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(true)

  useEffect(() => {
    let current = true
    setBusy(true)
    fetchQualityRows(kind, request.filters, request.page)
      .then(data => { if (current) setResult(data) })
      .catch(error => {
        if (!current) return
        setResult({ rows: [], total: 0, page: 1, lastPage: 1 })
        setMessage(error.message)
      })
      .finally(() => { if (current) setBusy(false) })
    return () => { current = false }
  }, [kind, request])

  function changePage(page) {
    setSelected([])
    setMessage('')
    setBusy(true)
    setRequest({ ...request, page })
  }

  async function apply(event) {
    event.preventDefault()
    if (!window.confirm('Áp dụng cho ' + selected.length + (snapshotMode ? ' dòng trên erp_full?' : ' dòng trong SQLite local?'))) return
    setBusy(true)
    try {
      const update = await saveQualityAction({ kind, days: Number(days), decision, ids: selected })
      setSelected([])
      setMessage('Đã cập nhật ' + update.updated + ' dòng.')
      setResult(await fetchQualityRows(kind, request.filters, result.page))
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  function field([key, label, type, options]) {
    const unavailable = type === 'unavailable'
    return (
      <label key={key} className="block min-w-0">
        {label}{(key === 'minDate' || key === 'maxDate' || (expiry && key === 'ma_vt')) && <span className="text-[#c9302c]"> *</span>}
        <span className="mt-0.5 flex">
          {type === 'select' ? (
            <select className={inputClass} value={draft[key] ?? ''} onChange={event => setDraft({ ...draft, [key]: event.target.value })}>
              {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          ) : <input className={inputClass} type={['number', 'date'].includes(type) ? type : 'text'}
            min={type === 'number' ? 0 : undefined} disabled={unavailable}
            title={unavailable ? 'Thiếu trường tương ứng trong bản sao' : undefined}
            value={draft[key] ?? ''} onChange={event => setDraft({ ...draft, [key]: event.target.value })}/>}
          {type === 'lookup' && <button type="button" title={'Chọn ' + label}
            className="border border-l-0 border-[#ccc] bg-[#eee] px-2.5" onClick={() => setLookup({ key, label })}><Search size={14}/></button>}
        </span>
      </label>
    )
  }

  const search = event => {
    event.preventDefault()
    setSelected([])
    setMessage('')
    setBusy(true)
    setRequest({ filters: draft, page: 1 })
  }
  const canSelect = row => expiry ? !!row.ngay_hhsd : (!snapshotMode || Number(row.status_qc)===1)
  const selectable = result.rows.filter(canSelect).map(row => row.id)
  const allSelected = selectable.length > 0 && selectable.every(id => selected.includes(id))

  return (
    <main className="flex h-[calc(100dvh-45px)] flex-col bg-white text-[13px] text-[#333]">
      <header className="flex h-[43px] shrink-0 items-center gap-4 bg-[#ddd] px-2 text-[#005e9c]">
        <h1 className="mr-auto text-base">: {title}</h1>
        <button type="button" title="Làm mới" disabled={busy} onClick={() => changePage(result.page)}><RotateCw size={16}/></button>
        {!expiry && <button type="button" title="Xuất CSV trang hiện tại" disabled={!result.rows.length}
          onClick={() => downloadCsv(title, [...columns, ['decision', 'Xác nhận local']].map(([key,label]) => ({ key, label })), result.rows)}><Download size={16}/></button>}
      </header>
      {!expiry && <div className="h-9 shrink-0 border-b border-[#ddd] bg-[#fafafa]"><span className="inline-flex h-full items-center bg-[#eee] px-2 font-bold text-[#005e9c]">Điều kiện lọc</span></div>}
      <div className="shrink-0 px-3 pt-0.5">
        <form onSubmit={search} className="grid grid-cols-2 items-end gap-x-6 gap-y-1 md:grid-cols-4">
          {fields.map(field)}
          {!expiry && <>
            <div className="grid grid-cols-2 gap-x-3">
              {field(['status', 'Trạng thái tìm kiếm', 'select', [['', 'Tất cả'], ['1', '1 - Chờ QC'], ['3', '3 - OK'], ['5','5 - NG'], ['6','6 - Chờ xử lý']]])}
              <label>Trạng thái xác nhận
                <select value={decision} className={'mt-0.5 ' + inputClass} onChange={event => setDecision(event.target.value)}>
                  <option>Đạt</option><option>Không đạt</option>
                </select>
              </label>
            </div>
            {field(['mold', 'Mã khuôn', 'unavailable'])}
            {field(['die_no', 'Die no', 'unavailable'])}
          </>}
          <div className="flex gap-1">
            <button disabled={busy} className={blueButton}>Tìm kiếm</button>
            {!expiry && <button form="quality-action" disabled={busy || !selected.length} className={greenButton}>Xác nhận</button>}
          </div>
        </form>
        <form id="quality-action" onSubmit={apply} className={expiry ? 'mt-2 grid grid-cols-2 items-end gap-x-6 border-t border-[#eee] pt-2 md:grid-cols-4' : 'hidden'}>
          {expiry && <>
            <label>Số ngày gia hạn
              <input type="number" min="1" max="3650" required placeholder="0" className={'mt-0.5 text-right ' + inputClass}
                value={days} onChange={event => setDays(event.target.value)}/>
            </label>
            <div><button disabled={busy || !selected.length} className={greenButton}>Gia hạn</button></div>
          </>}
        </form>
      </div>
      <div className="mx-3 mt-[29px] min-h-0 flex-1 overflow-auto border-l border-[#ddd]">
        <table className="min-w-full border-collapse text-left">
          <thead className="sticky top-0 bg-[#efefef] text-center text-[#666]"><tr>
            <th className="border border-[#ddd] px-1">
              <input type="checkbox" aria-label="Chọn toàn bộ trang" disabled={busy || !selectable.length}
                checked={allSelected} onChange={event => setSelected(event.target.checked ? selectable : [])}/>
            </th>
            {columns.map(([key,label]) => <th className="whitespace-nowrap border border-[#ddd] px-2 py-1.5" key={key}>{label}</th>)}
          </tr></thead>
          <tbody>{result.rows.map(row => <tr key={row.id} className="border-b border-[#ddd] hover:bg-[#edf5fc]">
            <td className="text-center"><input type="checkbox" aria-label={'Chọn dòng ' + row.id}
              disabled={busy || !canSelect(row)} checked={selected.includes(row.id)}
              onChange={event => setSelected(event.target.checked ? [...selected, row.id] : selected.filter(id => id !== row.id))}/></td>
            {columns.map(([key]) => <td className="border-r border-[#eee] px-2 py-1" key={key}>
              {row[key]}
              {key === 'status_qc' && row.decision && <span className="ml-1 text-[#005e9c]">({row.decision})</span>}
            </td>)}
          </tr>)}</tbody>
        </table>
        {!busy && !result.rows.length && <div className="p-2">Không có dòng phù hợp.</div>}
      </div>
      <nav aria-label="Phân trang" className="mx-3 flex shrink-0 items-center justify-end gap-4 border-t border-[#ddd] py-1 text-[#005e9c]">
        <span role="status" className="mr-auto">{busy ? 'Đang tải…' : message || `${result.total} dòng · chọn ${selected.length}`}</span>
        <button disabled={busy || result.page <= 1} onClick={() => changePage(result.page - 1)} className="disabled:opacity-40">Trang trước</button>
        <span>Trang {result.page} / {result.lastPage}</span>
        <button disabled={busy || result.page >= result.lastPage} onClick={() => changePage(result.page + 1)} className="disabled:opacity-40">Trang sau</button>
      </nav>
      {lookup && <Lookup field={lookup} close={() => setLookup(null)} select={value => {
        setDraft({ ...draft, [lookup.key]: value })
        setLookup(null)
      }}/>}
    </main>
  )
}
