import { useEffect, useMemo, useState } from 'react'
import { RotateCw, Search, Plus, Trash2, Save } from 'lucide-react'
import { createRow, deleteRows, localRows } from '../../services/api'
import { formatCellValue } from './gridFormat'
import Lookup from './Lookup'
import DateInput from './DateInput'

const topCols = [
  { key: 'line_code', label: 'Mã dây chuyền', width: 140 },
  { key: 'oi_id1', label: 'Phiên làm việc 1', width: 190 },
  { key: 'end_date', label: 'Ngày kết thúc', width: 130, align: 'center', format: 'FORMAT_DATE_GRID' },
  { key: 'end_time', label: 'Giờ kết thúc', width: 110, align: 'center', format: 'FORMAT_TIME' },
  { key: 'oi_id2', label: 'Phiên làm việc 2', width: 190 },
  { key: 'start_date', label: 'Ngày bắt đầu', width: 130, align: 'center', format: 'FORMAT_DATE_GRID' },
  { key: 'start_time', label: 'Giờ bắt đầu', width: 110, align: 'center', format: 'FORMAT_TIME' },
  { key: 'tg_dung', label: 'Thời gian dừng giữa 2 phiên(phút)', width: 110, align: 'right', format: 'FORMAT_SL' },
  { key: 'tg_phan_bo', label: 'TG đã phân bổ', width: 110, align: 'right', format: 'FORMAT_SL' },
  { key: 'statusname', label: 'Trạng thái', width: 160 },
]

function diffMinutes(startDate, startTime, endDate, endTime) {
  if (!startDate || !startTime || !endDate || !endTime) return ''
  const a = new Date(`${String(startDate).slice(0, 10)}T${String(startTime).slice(0, 8)}`)
  const b = new Date(`${String(endDate).slice(0, 10)}T${String(endTime).slice(0, 8)}`)
  const mins = (b - a) / 60000
  return Number.isFinite(mins) && mins >= 0 ? String(Math.round(mins * 100) / 100) : ''
}

export default function StopLineAllocation() {
  const [rawRows, setRawRows] = useState([])
  const [reasons, setReasons] = useState({})
  const [sessionFilter, setSessionFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [lineFilter, setLineFilter] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selectedPair, setSelectedPair] = useState(null)
  const [draftDetails, setDraftDetails] = useState([])
  const [lookup, setLookup] = useState(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    setBusy(true)
    setMessage('')
    try {
      const [allocs, stopReasons] = await Promise.all([
        localRows('mes_oi_allocation_stop_line'),
        localRows('dmnndungmay'),
      ])
      setRawRows(allocs)
      const map = {}
      for (const r of stopReasons) {
        if (r.ma_loi) map[String(r.ma_loi).trim()] = r.ten_loi || ''
      }
      setReasons(map)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => { load() }, [])

  // Group allocation rows by (line_code, oi_id1, oi_id2) for the master grid
  const masterRows = useMemo(() => {
    const groups = new Map()
    for (const r of rawRows) {
      const line = String(r.line_code || '').trim()
      const dateStr = String(r.start_date || '').slice(0, 10)
      if (sessionFilter && !String(r.oi_id1 || '').includes(sessionFilter.trim())) continue
      if (statusFilter && (r.status || 'Đã phân bổ') !== statusFilter) continue
      if (lineFilter && !line.toLowerCase().includes(lineFilter.trim().toLowerCase())) continue
      if (fromDate && dateStr && dateStr < fromDate) continue
      if (toDate && dateStr && dateStr > toDate) continue
      const key = `${line}|${r.oi_id1 || ''}|${r.oi_id2 || ''}`
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          line_code: line,
          oi_id1: r.oi_id1 || '',
          oi_id2: r.oi_id2 || '',
          start_date: r.start_date || '',
          start_time: r.start_time || '',
          end_date: r.end_date || '',
          end_time: r.end_time || '',
          tg_dung: 0,
          tg_phan_bo: 0,
          statusname: r.status || 'Đã phân bổ',
          items: [],
        })
      }
      const g = groups.get(key)
      const mins = Number(r.thoi_gian_dung) || 0
      g.tg_dung = Math.round((g.tg_dung + mins) * 100) / 100
      g.tg_phan_bo = g.tg_dung
      g.items.push(r)
    }
    return [...groups.values()]
  }, [rawRows, lineFilter, fromDate, toDate, sessionFilter, statusFilter])

  useEffect(() => {
    if (!masterRows.length) {
      setSelectedPair(null)
      setDraftDetails([])
      return
    }
    const active = masterRows.find(m => m.key === selectedPair) || masterRows[0]
    setSelectedPair(active.key)
    setDraftDetails(active.items.map(r => ({
      id: r.id,
      line_code: r.line_code || active.line_code,
      oi_id1: r.oi_id1 || active.oi_id1,
      oi_id2: r.oi_id2 || active.oi_id2,
      ma_loi: r.ma_loi || '',
      ten_loi: reasons[String(r.ma_loi || '').trim()] || '',
      start_date: String(r.start_date || '').slice(0, 10),
      start_time: String(r.start_time || '').slice(0, 8),
      end_date: String(r.end_date || '').slice(0, 10),
      end_time: String(r.end_time || '').slice(0, 8),
      thoi_gian_dung: r.thoi_gian_dung ?? '',
    })))
  }, [masterRows, selectedPair, reasons])

  const activeMaster = masterRows.find(m => m.key === selectedPair)

  function updateDetail(idx, patch) {
    setDraftDetails(prev => prev.map((row, i) => {
      if (i !== idx) return row
      const next = { ...row, ...patch }
      if ('ma_loi' in patch) next.ten_loi = reasons[String(patch.ma_loi || '').trim()] || ''
      if ('start_date' in patch || 'start_time' in patch || 'end_date' in patch || 'end_time' in patch) {
        const calc = diffMinutes(next.start_date, next.start_time, next.end_date, next.end_time)
        if (calc !== '') next.thoi_gian_dung = calc
      }
      return next
    }))
  }

  function addDetailRow() {
    if (!activeMaster) return
    setDraftDetails(prev => [
      ...prev,
      {
        line_code: activeMaster.line_code,
        oi_id1: activeMaster.oi_id1,
        oi_id2: activeMaster.oi_id2,
        ma_loi: '',
        ten_loi: '',
        start_date: String(activeMaster.start_date || '').slice(0, 10),
        start_time: String(activeMaster.start_time || '').slice(0, 8),
        end_date: String(activeMaster.end_date || '').slice(0, 10),
        end_time: String(activeMaster.end_time || '').slice(0, 8),
        thoi_gian_dung: '',
      },
    ])
  }

  async function saveDetails() {
    if (!activeMaster) return
    const invalid = draftDetails.find(d => !d.start_date || !d.start_time)
    if (invalid) return setMessage('Vui lòng nhập Ngày bắt đầu và Giờ bắt đầu cho các dòng phân bổ.')
    setBusy(true)
    setMessage('')
    try {
      const oldIds = activeMaster.items.map(r => r.id).filter(Boolean)
      if (oldIds.length) await deleteRows('mes_oi_allocation_stop_line', oldIds)
      for (const d of draftDetails) {
        await createRow('mes_oi_allocation_stop_line', {
          oi_id1: activeMaster.oi_id1,
          oi_id2: activeMaster.oi_id2,
          line_code: d.line_code || activeMaster.line_code,
          ma_loi: d.ma_loi || '',
          start_date: d.start_date,
          start_time: d.start_time,
          end_date: d.end_date || d.start_date,
          end_time: d.end_time || d.start_time,
          thoi_gian_dung: Number(d.thoi_gian_dung) || 0,
          status: 'Đã phân bổ',
        })
      }
      setMessage(`Đã lưu ${draftDetails.length} dòng phân bổ thời gian dừng vào SQLite local.`)
      await load()
    } catch (err) {
      setMessage('Lỗi lưu phân bổ: ' + err.message)
    } finally {
      setBusy(false)
    }
  }

  const totalDetailMin = draftDetails.reduce((s, r) => s + (Number(r.thoi_gian_dung) || 0), 0)

  return (
    <div className="flex flex-col h-[calc(100vh-45px)] bg-white text-[13px] text-[#333]">
      <header className="h-[43px] bg-[#ddd] border-b border-[#d5dbe1] px-2 flex items-center justify-between shrink-0">
        <h1 className="text-[15.5px] font-normal uppercase text-[#005e9c]">
          PHÂN BỔ THỜI GIAN DỪNG MÁY GIỮA 2 PHIÊN LÀM VIỆC ({masterRows.length})
        </h1>
        <div className="flex items-center gap-1.5">
          <button type="button" title="Làm mới" onClick={load} disabled={busy}
            className="w-8 h-8 inline-flex items-center justify-center text-[#005e9c] hover:bg-[#d5e3f0] cursor-pointer">
            <RotateCw size={16} />
          </button>
          <button type="button" title="Lưu phân bổ" onClick={saveDetails} disabled={busy || !activeMaster}
            className="h-7 px-3 bg-[#005e9c] hover:bg-[#004a7c] text-white inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer">
            <Save size={14} /> Lưu phân bổ
          </button>
        </div>
      </header>

      {/* Filter bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 px-3 py-2 bg-[#fafafa] border-b border-[#d5dbe1] shrink-0">
        <label className="block">Ngày kết thúc từ ngày
          <span className="block mt-0.5"><DateInput value={fromDate} onChange={setFromDate} /></span>
        </label>
        <label className="block">Ngày kết thúc đến ngày
          <span className="block mt-0.5"><DateInput value={toDate} onChange={setToDate} /></span>
        </label>
        <label className="block">Phiên làm việc 1
          <input value={sessionFilter} onChange={e=>setSessionFilter(e.target.value)} className="mt-0.5 block w-full h-[27px] border border-[#cfd6dc] px-2"/>
        </label>
        <label className="block">Mã dây chuyền
          <input type="text" value={lineFilter} onChange={e => setLineFilter(e.target.value)} placeholder="VD: DUC-0025"
            className="mt-0.5 block w-full h-[27px] border border-[#cfd6dc] bg-white px-2 outline-none" />
        </label>
        <label className="block">Trạng thái
          <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="mt-0.5 block w-full h-[27px] border border-[#cfd6dc] px-2">
            <option value="">Tất cả</option>
            {[...new Set(rawRows.map(r=>r.status || 'Đã phân bổ'))].map(value=><option key={value}>{value}</option>)}
          </select>
        </label>
        <div className="flex items-end gap-2">
          <button type="button" onClick={load}
            className="h-[27px] px-3 bg-[#005e9c] text-white inline-flex items-center gap-1 cursor-pointer">
            <Search size={14} /> Tìm kiếm
          </button>
        </div>
        {message && <div role="status" className="self-end text-[12px] text-[#005e9c] truncate" title={message}>{message}</div>}
      </div>

      {/* Top Grid: PhanBoTGDung (12 cols) */}
      <div className="flex-1 min-h-[160px] overflow-auto border-b-2 border-[#c7d3e0]">
        <table className="border-collapse min-w-full">
          <thead className="sticky top-0 z-10 bg-[#f4f6f8] border-b border-[#d5dbe1]">
            <tr>
              <th className="w-10 py-1.5 px-2 border-r border-[#e1e5ea] text-center" aria-label="Chọn"></th>
              <th className="w-10 py-1.5 px-2 border-r border-[#e1e5ea] text-center">STT</th>
              {topCols.map(c => (
                <th key={c.key} style={{ minWidth: c.width }} className="py-1.5 px-2 border-r border-[#e1e5ea] text-center font-semibold text-[12.5px]">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {masterRows.map((row, idx) => {
              const active = row.key === selectedPair
              return (
                <tr key={row.key} onClick={() => setSelectedPair(row.key)}
                  className={'border-b border-[#e5e8ec] cursor-pointer ' + (active ? 'bg-[#e7f2fb]' : 'hover:bg-[#f5f9fd]')}>
                  <td className="py-1 px-2 border-r border-[#ebeff3] text-center">
                    <input type="radio" readOnly checked={active} />
                  </td>
                  <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{idx + 1}</td>
                  {topCols.map(c => (
                    <td key={c.key} className={`py-1 px-2 border-r border-[#ebeff3] whitespace-nowrap ${c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left'}`}>
                      {formatCellValue(row[c.key], c)}
                    </td>
                  ))}
                </tr>
              )
            })}
            {!masterRows.length && (
              <tr><td colSpan={topCols.length + 2} className="py-6 text-center text-[#7b8087]">Không có dữ liệu phân bổ thời gian dừng.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Grid: PhanBoTGDungct (8 visible cols) */}
      <div className="bg-[#f4f6f8] px-3 py-1.5 border-b border-[#d5dbe1] flex items-center justify-between shrink-0">
        <span className="font-semibold text-[#005e9c]">
          Chi tiết phân bổ thời gian dừng {activeMaster ? `— ${activeMaster.line_code} (${activeMaster.oi_id1} → ${activeMaster.oi_id2})` : ''}
        </span>
        <span className="text-[12px] text-[#555]">Tổng TG dừng chi tiết: <strong>{totalDetailMin.toLocaleString('vi-VN')}</strong> phút</span>
      </div>
      <div className="flex-1 min-h-[160px] overflow-auto">
        <table className="border-collapse min-w-full">
          <thead className="sticky top-0 z-10 bg-[#f4f6f8] border-b border-[#d5dbe1]">
            <tr>
              <th className="w-10">#</th>
              <th className="w-10 py-1.5 px-2 border-r border-[#e1e5ea] text-center">
                <button type="button" title="Thêm dòng phân bổ" onClick={addDetailRow} disabled={!activeMaster} className="text-[#005e9c] cursor-pointer disabled:opacity-40">
                  <Plus size={15} />
                </button>
              </th>
              <th className="min-w-[130px] py-1.5 px-2 border-r border-[#e1e5ea] text-center">Mã dây chuyền</th>
              <th className="min-w-[140px] py-1.5 px-2 border-r border-[#e1e5ea] text-center">Mã nguyên nhân</th>
              <th className="min-w-[220px] py-1.5 px-2 border-r border-[#e1e5ea] text-center">Tên nguyên nhân</th>
              <th className="min-w-[135px] py-1.5 px-2 border-r border-[#e1e5ea] text-center">Ngày bắt đầu <span className="text-red-600">*</span></th>
              <th className="min-w-[115px] py-1.5 px-2 border-r border-[#e1e5ea] text-center">Giờ bắt đầu <span className="text-red-600">*</span></th>
              <th className="min-w-[135px] py-1.5 px-2 border-r border-[#e1e5ea] text-center">Ngày kết thúc</th>
              <th className="min-w-[115px] py-1.5 px-2 border-r border-[#e1e5ea] text-center">Giờ kết thúc</th>
              <th className="min-w-[100px] py-1.5 px-2 text-center">Thời gian dừng giữa 2 phiên(phút)</th>
            </tr>
          </thead>
          <tbody>
            {draftDetails.map((row, idx) => (
              <tr key={idx} className="border-b border-[#e5e8ec]">
                <td className="text-center">{idx+1}</td>
                <td className="border-r border-[#ebeff3] text-center">
                  <button type="button" title="Xóa dòng" onClick={() => setDraftDetails(prev => prev.filter((_, i) => i !== idx))} className="text-red-600 cursor-pointer">
                    <Trash2 size={14} />
                  </button>
                </td>
                <td className="border-r border-[#ebeff3] bg-[#f7f8fa] px-2">{row.line_code}</td>
                <td className="border-r border-[#ebeff3]">
                  <span className="flex items-center">
                    <input className="w-full h-7 px-1.5 outline-none" value={row.ma_loi} onChange={e => updateDetail(idx, { ma_loi: e.target.value })} />
                    <button type="button" title="Chọn mã lỗi" onClick={() => setLookup({ key: 'ma_loi', label: 'Nguyên nhân dừng máy', lookup: ['dmnndungmay', 'ma_loi', 'ten_loi'], value: row.ma_loi, rowIndex: idx })}
                      className="px-1.5 text-[#555] hover:text-[#005e9c] cursor-pointer"><Search size={12} /></button>
                  </span>
                </td>
                <td className="border-r border-[#ebeff3] bg-[#f7f8fa] px-2 text-[#555]">{row.ten_loi}</td>
                <td className="border-r border-[#ebeff3]"><input type="date" className="w-full h-7 px-1 outline-none" value={row.start_date} onChange={e => updateDetail(idx, { start_date: e.target.value })} /></td>
                <td className="border-r border-[#ebeff3]"><input type="text" className="w-full h-7 px-1.5 text-center outline-none" value={row.start_time} onChange={e => updateDetail(idx, { start_time: e.target.value })} /></td>
                <td className="border-r border-[#ebeff3]"><input type="date" className="w-full h-7 px-1 outline-none" value={row.end_date} onChange={e => updateDetail(idx, { end_date: e.target.value })} /></td>
                <td className="border-r border-[#ebeff3]"><input type="text" className="w-full h-7 px-1.5 text-center outline-none" value={row.end_time} onChange={e => updateDetail(idx, { end_time: e.target.value })} /></td>
                <td className="bg-[#f7f8fa] px-2 text-right font-medium">{row.thoi_gian_dung}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {lookup && (
        <Lookup
          field={lookup}
          close={() => setLookup(null)}
          select={(v, caption) => {
            updateDetail(lookup.rowIndex, { ma_loi: v, ten_loi: caption || reasons[v] || '' })
            setLookup(null)
          }}
        />
      )}
    </div>
  )
}
