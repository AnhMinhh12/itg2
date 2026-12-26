import MesTrace from './MesTrace'
import {gridColumnsFor, reportHeaders} from '../../data/grid1002'
import { reportDefaults, reportView } from '../../data/reportView'
import {snapshotMode, hasUiPermission} from '../../services/api'
import {
  formatCellValue,
  isCheckboxColumn,
  isDateColumn,
  isTruthyFlag,
  computeFrozenOffsets,
  buildHeaderGroups,
  computeColumnTotals,
} from './gridFormat'
import {fetchDocumentReport, fetchStockReport} from '../../services/api'
import {localDocumentReports, localTableReports} from '../../data/localDocumentReports'
import {LocalQr, IndustrialLabelCard, printLocalLabel} from './LocalQr'
import {importGridRows, localRows, saveLocalBatch} from '../../services/api'
import DateInput from './DateInput'
import TimeInput from './TimeInput'
import MoldSetupWorkspace from './MoldSetupWorkspace'
import StopLineAllocation from './StopLineAllocation'
import BomComponentsReport from './BomComponentsReport'
import { downloadCsv } from '../../services/csv'
import QualityWorkspace from './QualityWorkspace'
import MachineStatus from './MachineStatus'
import {WarehouseStatus,PriceImportReport} from './SpecialReports'
import {masterForms, masterDetailSpecs} from '../../data/masterForms'
import MasterDetailGrid from './MasterDetailGrid'
import AdvancedSearch from './AdvancedSearch'
import Lookup from './Lookup'
import {byParent} from '../../data/overview'
import ImportDialog from './ImportDialog'
import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import {
  FileSpreadsheet,
  RotateCw,
  Copy,
  Plus,
  SquarePen,
  Download,
  Upload,
  Trash2,
  Settings,
  Search,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ArrowUpCircle,
  Printer,
  Calendar,
  X,
  RefreshCw,
  CheckCircle2,
  QrCode,
  Play,
  Save,
  Database,
} from 'lucide-react'
import { getPageConfig } from '../../data/erpPageConfigs'
import { fetchPageData, createRow, updateRow, deleteRows, approveVouchers } from '../../services/api'

function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return
    const t = setTimeout(onClose, 2400)
    return () => clearTimeout(t)
  }, [message, onClose])
  if (!message) return null
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[2100] bg-[#005e9c] text-white px-4 py-2 rounded-[2px] shadow-lg text-[13px] flex items-center gap-2">
      <CheckCircle2 className="w-4 h-4 text-[#9be7a8]" />
      <span>{message}</span>
    </div>
  )
}

function SubHeaderBar({ title, count, showCaret = false, badge, actions }) {
  return (
    <div className="h-[43px] bg-[#ddd] border-b border-[#d5dbe1] px-1.5 flex items-center justify-between shrink-0 gap-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <h1 className="m-0 text-[15.5px] font-normal uppercase text-[#005e9c] truncate tracking-[0.01em]">
          {title}
          {count !== undefined && <span className="ml-1">({count})</span>}
        </h1>
        {showCaret && <span className="text-[#005e9c] text-[10px] leading-none">▼</span>}
        {badge}
      </div>
      <div className="flex items-center gap-1 shrink-0">{actions}</div>
    </div>
  )
}

function IconBtn({ icon: Icon, title, onClick, danger = false, disabled = false }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`w-8 h-8 inline-flex items-center justify-center rounded-[2px] transition-colors ${
        disabled
          ? 'text-[#9aa2a9] cursor-not-allowed'
          : danger
          ? 'text-[#e24d42] hover:bg-[#f7d9d7] cursor-pointer'
          : 'text-[#005e9c] hover:bg-[#d5e3f0] cursor-pointer'
      }`}
    >
      <Icon className="w-[16px] h-[16px]" strokeWidth={1.75} />
    </button>
  )
}

/* ---------------- LIST & VOUCHER GRID VIEW ---------------- */
function isMasterForm(route,liveMeta) {
  return liveMeta?.table ? masterForms[route] : null
}

function ErpGridView({ page, config, onNotify, liveMeta, onReloadLive }) {
  const [trace,setTrace] = useState(null)
  const traceKind = snapshotMode && (page.route==='/MES/Production' ? 'production' : page.route==='/SO/SO1' ? 'sales' : null)
  const master = isMasterForm(page.route,liveMeta)
  const detailSpec = masterDetailSpecs[page.route]
  const childGridRef = useRef(null)
  const [masterTab,setMasterTab] = useState(0)
  const sections = master ? Object.keys(master) : []
  const formColumns = master ? Object.entries(master[sections[masterTab]]).map(([key,label])=>({key,label})) : config.columns

  const advanced = liveMeta?.advanced?.length ? liveMeta.advanced : null
  const overview = byParent[page.route]
  const code = page.route.split('/').pop()
  const roleWrite = hasUiPermission('write')
  const roleApprove = hasUiPermission('approve')
  const isReadOnly = Boolean(liveMeta?.readOnly) || !roleWrite
  const hasImport = !isReadOnly && (!overview || ['SQ1','TO2','SO1'].includes(code))
  const canEdit = !isReadOnly && !['PR1','ActivityStamp','ActivityStampTO2'].includes(code)
  const canAdd = !isReadOnly && !['DMLo','UpdateTemLog','ActivityStamp','UpdatePallet','ActivityStampTO2'].includes(code)
  const [importing,setImporting] = useState(false)
  const [columnSearch,setColumnSearch] = useState('')
  const openForm = (id, mode) => {
    const sep = overview.route.includes('?') ? '&' : '?'
    const params = []
    if (id) params.push('row=' + id)
    if (mode) params.push('mode=' + mode)
    window.location.hash = overview.route + (params.length ? sep + params.join('&') : '')
  }
  const [columnDialog, setColumnDialog] = useState(false)
  const [hidden, setHidden] = useState([])
  const displayColumns = useMemo(() => gridColumnsFor(page.route, liveMeta?.displayColumns ?? config.columns), [page.route, liveMeta?.displayColumns, config.columns])
  const visibleColumns = displayColumns.filter(c => !hidden.includes(c.key))
  const isVoucher = config.kind === 'voucher'
  const isLive = Boolean(liveMeta?.table)
  const [rows, setRows] = useState(config.rows)
  const [selected, setSelected] = useState(() => new Set())
  const [keyword, setKeyword] = useState('')
  const [colFilters, setColFilters] = useState({})
  const [advOpen, setAdvOpen] = useState(false)
  const [modalMode, setModalMode] = useState(null) // null | 'add' | 'edit'
  const [formData, setFormData] = useState({})
  const [modalLookup, setModalLookup] = useState(null)
  const [saving, setSaving] = useState(false)
  const frozenOffsets = useMemo(() => computeFrozenOffsets(visibleColumns, 76), [visibleColumns])
  const headerGroups = useMemo(() => buildHeaderGroups(visibleColumns), [visibleColumns])

  useEffect(() => {
    setRows(config.rows)
    setSelected(new Set())
    setModalMode(null)
  }, [config])

  useEffect(() => {
    setKeyword('')
    setColFilters({})
    setAdvOpen(false)
  }, [config.title, liveMeta?.table])

  const filtered = useMemo(() => {
    if (isLive) return rows
    const kw = keyword.trim().toLowerCase()
    return rows.filter((r) => {
      if (kw) {
        const hit = config.columns.some((c) =>
          String(r[c.key] ?? '').toLowerCase().includes(kw)
        )
        if (!hit) return false
      }
      for (const [k, val] of Object.entries(colFilters)) {
        if (!val) continue
        if (!String(r[k] ?? '').toLowerCase().includes(val.toLowerCase())) return false
      }
      return true
    })
  }, [rows, keyword, colFilters, config.columns, isLive])

  const gridTotals = useMemo(() => computeColumnTotals(visibleColumns, filtered, false), [visibleColumns, filtered])

  // Debounced live reload when typing search/filters
  useEffect(() => {
    if (!isLive || !onReloadLive) return
    const t = setTimeout(() => {
      onReloadLive({ page: 1, search: keyword, filters: colFilters })
    }, 260)
    return () => clearTimeout(t)
  }, [keyword, colFilters, isLive])

  const [excelBusy,setExcelBusy] = useState(false)
  async function exportGridExcel() {
    setExcelBusy(true)
    try {
      const data = selected.size ? filtered.filter(r=>selected.has(r.id)) : [...filtered]
      if (!selected.size && isLive) {
        data.length=0
        let expectedTotal
        const seen=new Set()
        for (let n=1; ; n++) {
          const part=await fetchPageData({route:page.route,label:page.label,moduleCode:page.moduleCode,
            app:page.app,page:n,limit:200,search:keyword,filters:colFilters})
          if (!part.found || !Array.isArray(part.rows) || !Number.isSafeInteger(part.localTotal)) throw Error('Không đọc được danh sách.')
          if (part.localTotal>50000) throw Error('Kết quả vượt 50.000 dòng. Hãy thu hẹp bộ lọc.')
          if (n===1) expectedTotal=part.localTotal
          if (part.localTotal!==expectedTotal) throw Error('Số dòng thay đổi trong lúc xuất. Vui lòng thử lại.')
          for (const r of part.rows) {
            if (seen.has(r._rowid)) throw Error('Phát hiện dòng lặp giữa các trang. Vui lòng thử lại.')
            seen.add(r._rowid)
            data.push(r)
          }
          if (data.length===part.localTotal) break
          if (!part.rows.length || data.length>part.localTotal || n>=part.lastPage) throw Error('Chưa tải đủ số dòng.')
        }
      }
      if (!data.length) return onNotify('Không có dòng để xuất.')
      const {downloadExcel}=await import('../../services/excel')
      downloadExcel(config.title,visibleColumns,data)
      onNotify('Đã xuất '+data.length+' dòng Excel.')
    } catch (e) {onNotify('Không xuất được Excel. '+e.message)}
    finally {setExcelBusy(false)}
  }

  function exportGrid() {
    const data = selected.size ? filtered.filter(row => selected.has(row.id)) : filtered
    if (!data.length) return onNotify('Không có dòng để xuất.')
    downloadCsv(config.title, visibleColumns, data)
  }

  const allChecked = filtered.length > 0 && filtered.every((r) => selected.has(r.id))

  const toggleAll = () => {
    if (allChecked) setSelected(new Set())
    else setSelected(new Set(filtered.map((r) => r.id)))
  }

  const toggleRow = (id) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  useEffect(()=>{if (!modalMode) setMasterTab(0)},[modalMode])
  const openAdd = () => {
    if (overview && isLive) return openForm()
    const empty = {}
    config.columns.forEach((c) => {
      empty[c.key] = c.key === 'trangThai' || c.key === 'status' ? (isVoucher ? 'Chờ duyệt' : '1') : ''
    })
    setFormData(empty)
    setModalMode('add')
  }

  const openEdit = () => {
    const firstId = [...selected][0]
    const target = rows.find((r) => r.id === firstId)
    if (!target) {
      onNotify('Vui lòng chọn 1 dòng để sửa.')
      return
    }
    if (overview && isLive) return openForm(target.id, 'edit')
    setFormData({ ...target })
    setModalMode('edit')
  }

  const saveModal = async (e) => {
    e.preventDefault()
    if (isLive) {
      setSaving(true)
      try {
        const payload = {}
        const keys = master ? Object.values(master).flatMap(group=>Object.keys(group)) : config.columns.map(c=>c.key)
        for (const key of keys) if (formData[key] !== undefined) payload[key] = formData[key]
        const adding=modalMode==='add'
        if (detailSpec) {
          if (!childGridRef.current) throw Error('Chưa tải được bảng chi tiết.')
          const operations=childGridRef.current.operations({...formData,...payload})
          await saveLocalBatch([{table:liveMeta.table,id:adding?undefined:formData.id,values:payload},...operations])
        } else if(adding) await createRow(liveMeta.table,payload)
        else await updateRow(liveMeta.table,formData.id,payload)
        onNotify('Đã lưu '+liveMeta.table+' vào dữ liệu cục bộ.')
        setModalMode(null)
        setSelected(new Set())
        onReloadLive?.({ search: keyword, filters: colFilters })
      } catch (err) {
        onNotify(`Lỗi lưu DB: ${err.message}`)
      } finally {
        setSaving(false)
      }
      return
    }

    if (snapshotMode) {
      onNotify('Không thể lưu: màn hình chưa gắn bảng dữ liệu PostgreSQL.')
      return
    }
    if (modalMode === 'add') {
      const nextId = rows.reduce((m, r) => Math.max(m, r.id), 0) + 1
      setRows([{ ...formData, id: nextId }, ...rows])
      onNotify('Đã thêm mới bản ghi (mock).')
    } else if (modalMode === 'edit') {
      setRows(rows.map((r) => (r.id === formData.id ? { ...formData } : r)))
      onNotify('Đã cập nhật bản ghi (mock).')
    }
    setModalMode(null)
  }

  const handleDelete = async () => {
    if (selected.size === 0) {
      onNotify('Vui lòng chọn ít nhất 1 dòng để xóa.')
      return
    }
    if (isLive) {
      try {
        const res = await deleteRows(liveMeta.table, [...selected])
        onNotify(`Đã xóa ${res.changes} dòng khỏi ${liveMeta.table} (Local DB).`)
        setSelected(new Set())
        onReloadLive?.({ search: keyword, filters: colFilters })
      } catch (err) {
        onNotify(`Lỗi xóa DB: ${err.message}`)
      }
      return
    }
    if (snapshotMode) {
      onNotify('Không thể xóa: màn hình chưa gắn bảng dữ liệu PostgreSQL.')
      return
    }
    setRows((prev) => prev.filter((r) => !selected.has(r.id)))
    onNotify(`Đã xóa ${selected.size} dòng (mock).`)
    setSelected(new Set())
  }

  const totalPages = isLive ? Math.max(1, Math.ceil((liveMeta.localTotal || 0) / (liveMeta.limit || 50))) : 1

  return (
    <div className="flex flex-col h-[calc(100vh-45px)] bg-white">
      {trace && <MesTrace initial={trace} close={()=>setTrace(null)}/>}
      <SubHeaderBar
        title={config.title}
        count={config.totalCount}
        showCaret
        badge={
          isLive && !snapshotMode ? (
            <span
              title={`Dữ liệu thật đang đọc/ghi từ SQLite local (${liveMeta.localTotal} dòng local / ~${liveMeta.remoteApproxRows ?? '?'} dòng trên server gốc)`}
              className="hidden sm:inline-flex items-center gap-1 ml-2 px-2 py-0.5 text-[11px] font-medium bg-[#e6f4ea] text-[#1e6e2e] border border-[#b7dfc0] rounded-[2px] shrink-0"
            >
              <Database className="w-3 h-3" />
              {liveMeta.table}
            </span>
          ) : null
        }
        actions={
          <>
            {traceKind && <button className="shrink-0 bg-[#005e9c] px-3 py-1 text-white" onClick={()=>setTrace({kind:traceKind,number:''})}>Truy xuất ERP/MES</button>}
            <IconBtn
              icon={RotateCw}
              title="Làm mới"
              onClick={() => {
                setKeyword('')
                setColFilters({})
                if (isLive && onReloadLive) onReloadLive({ page: 1, search: '', filters: {} })
                onNotify('Đã làm mới dữ liệu.')
              }}
            />
            {canAdd && <IconBtn icon={Plus} title="Thêm mới" onClick={openAdd} />}
            {canEdit && <IconBtn icon={SquarePen} title="Sửa" onClick={openEdit} />}
            {canAdd && <IconBtn icon={Copy} title="Sao chép dòng đang chọn" onClick={() => {
              const firstId = [...selected][0]
              const target = rows.find((r) => r.id === firstId)
              if (!target) return onNotify('Vui lòng chọn 1 dòng để sao chép.')
              const copy = { ...target }
              delete copy.id
              if (copy.so_ct) copy.so_ct = ''
              setFormData(copy)
              setModalMode('add')
            }} />}
            {!isReadOnly && roleApprove && isVoucher && isLive && <IconBtn icon={CheckCircle2} title="Duyệt chứng từ đang chọn" onClick={async () => {
              if (!selected.size) return onNotify('Vui lòng chọn ít nhất 1 chứng từ để duyệt.')
              try {
                const res = await approveVouchers(page.route, [...selected], true)
                onNotify(`Đã duyệt ${res.count ?? res.changes ?? selected.size} chứng từ${res.postedMovements ? ` (${res.postedMovements} bút toán kho)` : ''}.`)
                setSelected(new Set())
                onReloadLive?.({ search: keyword, filters: colFilters })
              } catch (err) { onNotify('Lỗi duyệt: ' + err.message) }
            }} />}
            <IconBtn icon={FileSpreadsheet} title="Xuất Excel (.xlsx)" disabled={excelBusy} onClick={exportGridExcel}/>
            {isVoucher ? (
              <>
                <IconBtn icon={Upload} title="Xuất CSV để mở bằng Excel" onClick={exportGrid} />
                {hasImport && <IconBtn icon={Download} title="Nhập Excel" onClick={() => setImporting(true)} />}
                {['/SO/SO1','/PO/PR1'].includes(page.route) && <IconBtn icon={ArrowUpCircle} title="Import dữ liệu từ file Excel" onClick={() => setImporting(true)} />}
              </>
            ) : (
              <>
                {hasImport && <IconBtn icon={Download} title="Nhập Excel" onClick={() => setImporting(true)} />}
                <IconBtn icon={Upload} title="Xuất CSV để mở bằng Excel" onClick={exportGrid} />
              </>
            )}
            {!isReadOnly && <IconBtn icon={Trash2} title="Xóa" danger onClick={handleDelete} />}
            <IconBtn icon={Settings} title="Tùy chỉnh cột" onClick={() => setColumnDialog(true)} />
          </>
        }
      />

      {/* Full-width search bar */}
      <div className="flex items-stretch border-b border-[#d5dbe1] bg-white px-0 py-1.5 shrink-0">
        <div className="flex items-stretch w-full px-1">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Nhập từ khóa tìm kiếm"
            className="flex-1 h-[32px] px-2.5 text-[13px] border border-[#cfd6dc] rounded-none outline-none focus:border-[#005e9c]"
          />
          {isVoucher && page.route !== '/IN/DNV' && (
            <button
              type="button"
              onClick={() => setAdvOpen((o) => !o)}
              title="Tìm kiếm nâng cao"
              className="w-[32px] h-[32px] bg-[#dce6f0] hover:bg-[#cbd9e8] border border-l-0 border-[#cfd6dc] inline-flex items-center justify-center text-[#005e9c] cursor-pointer"
            >
              {advOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => onNotify(`Tìm thấy ${filtered.length} bản ghi phù hợp.`)}
            className="w-[36px] h-[32px] bg-[#005e9c] hover:bg-[#004a7c] inline-flex items-center justify-center text-white cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Optional Voucher Advanced Filter */}
      {advanced && advOpen && <AdvancedSearch params={advanced} initial={colFilters} apply={f=>{setColFilters(f);setAdvOpen(false)}}/>}
      {!advanced && isVoucher && advOpen && (
        <div className="bg-[#f7f9fb] border-b border-[#d5dbe1] px-4 py-2.5 grid grid-cols-2 md:grid-cols-4 gap-3 text-[12.5px] shrink-0">
          <div>
            <label className="block text-[#464c54] mb-1">Từ ngày</label>
            <input type="text" defaultValue="01/01/2026" className="w-full h-7 px-2 border border-[#cfd6dc] bg-white outline-none" />
          </div>
          <div>
            <label className="block text-[#464c54] mb-1">Đến ngày</label>
            <input type="text" defaultValue="17/12/2026" className="w-full h-7 px-2 border border-[#cfd6dc] bg-white outline-none" />
          </div>
          <div>
            <label className="block text-[#464c54] mb-1">Trạng thái</label>
            <select
              value={colFilters.trangThai || ''}
              onChange={(e) => setColFilters((f) => ({ ...f, trangThai: e.target.value }))}
              className="w-full h-7 px-2 border border-[#cfd6dc] bg-white outline-none"
            >
              <option value="">Tất cả</option>
              <option value="Chờ duyệt">Chờ duyệt</option>
              <option value="Duyệt">Duyệt</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setAdvOpen(false)}
              className="h-7 px-3 bg-[#005e9c] text-white text-[12.5px] cursor-pointer"
            >
              Áp dụng lọc
            </button>
          </div>
        </div>
      )}

      {/* Dense spreadsheet-style grid */}
      <div hidden={advanced && advOpen} className="flex-1 overflow-auto gf-scroll">
        <table className="border-collapse text-[13px] text-[#333] min-w-full">
          <thead className="sticky top-0 z-20">
            {/* Column labels (supports 2-level group headers + frozen columns) */}
            {headerGroups ? (
              <>
                <tr className="bg-[#f4f6f8] border-b border-[#d5dbe1] text-[#333] font-semibold">
                  <th rowSpan={2} className="sticky left-0 z-30 bg-[#f4f6f8] w-10 min-w-[40px] py-2 px-2 text-center border-r border-[#e1e5ea] text-[#005e9c]">#</th>
                  <th rowSpan={2} className="sticky left-[40px] z-30 bg-[#f4f6f8] w-9 min-w-[36px] py-2 px-2 text-center border-r border-[#e1e5ea]">
                    <input type="checkbox" checked={allChecked} onChange={toggleAll} className="cursor-pointer align-middle" />
                  </th>
                  {headerGroups.topRow.map((item) =>
                    item.type === 'group' ? (
                      <th key={item.key} colSpan={item.colSpan} className="py-1.5 px-2.5 text-center border-r border-[#d5dbe1] bg-[#e9eef4] font-semibold text-[12px] text-[#005e9c]">
                        {item.label}
                      </th>
                    ) : (
                      <th
                        key={item.key}
                        rowSpan={2}
                        style={{
                          minWidth: item.col.width,
                          ...(frozenOffsets.has(item.col.key) ? { position: 'sticky', left: frozenOffsets.get(item.col.key), zIndex: 25 } : {}),
                        }}
                        className="py-2 px-2.5 text-center border-r border-[#e1e5ea] bg-[#f4f6f8] whitespace-nowrap font-semibold text-[12.5px]"
                      >
                        {item.col.label}
                      </th>
                    )
                  )}
                </tr>
                <tr className="bg-[#f4f6f8] border-b border-[#d5dbe1] text-[#333] font-semibold">
                  {headerGroups.bottomRow.map((col) => (
                    <th
                      key={col.key}
                      style={{
                        minWidth: col.width,
                        ...(frozenOffsets.has(col.key) ? { position: 'sticky', left: frozenOffsets.get(col.key), zIndex: 25 } : {}),
                      }}
                      className="py-1.5 px-2.5 text-center border-r border-[#e1e5ea] bg-[#f4f6f8] whitespace-nowrap font-semibold text-[12px]"
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </>
            ) : (
              <tr className="bg-[#f4f6f8] border-b border-[#d5dbe1] text-[#333] font-semibold">
                <th className="sticky left-0 z-30 bg-[#f4f6f8] w-10 min-w-[40px] py-2 px-2 text-center border-r border-[#e1e5ea] text-[#005e9c]">
                  #
                </th>
                <th className="sticky left-[40px] z-30 bg-[#f4f6f8] w-9 min-w-[36px] py-2 px-2 text-center border-r border-[#e1e5ea]">
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={toggleAll}
                    className="cursor-pointer align-middle"
                  />
                </th>
                {visibleColumns.map((col) => (
                  <th
                    key={col.key}
                    style={{
                      minWidth: col.width,
                      ...(frozenOffsets.has(col.key) ? { position: 'sticky', left: frozenOffsets.get(col.key), zIndex: 25 } : {}),
                    }}
                    className={`py-2 px-2.5 text-center border-r border-[#e1e5ea] whitespace-nowrap font-semibold text-[12.5px] ${frozenOffsets.has(col.key) ? 'bg-[#eef3f8]' : 'bg-[#f4f6f8]'}`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            )}
            {/* Inline per-column filter inputs */}
            <tr className="bg-[#fafbfc] border-b border-[#d5dbe1]">
              <th className="sticky left-0 z-30 bg-[#fafbfc] border-r border-[#e1e5ea] p-1" />
              <th className="sticky left-[40px] z-30 bg-[#fafbfc] border-r border-[#e1e5ea] p-1" />
              {visibleColumns.map((col) => (
                <th
                  key={col.key}
                  style={frozenOffsets.has(col.key) ? { position: 'sticky', left: frozenOffsets.get(col.key), zIndex: 25 } : undefined}
                  className="bg-[#fafbfc] border-r border-[#e1e5ea] p-1 font-normal"
                >
                  <div className="flex items-center bg-white border border-[#dce1e6] h-[24px] px-1">
                    <input
                      type="text"
                      disabled={col.readOnly}
                      value={colFilters[col.key] || ''}
                      onChange={(e) =>
                        setColFilters((prev) => ({ ...prev, [col.key]: e.target.value }))
                      }
                      className="w-full text-[12px] outline-none bg-transparent min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setColFilters((prev) => ({ ...prev, [col.key]: '' }))
                      }
                      className="text-[#9aa2a9] hover:text-[#333] ml-0.5 cursor-pointer shrink-0"
                      title="Xóa lọc"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, idx) => {
              const isSel = selected.has(row.id)
              const stickyBg = isSel ? 'bg-[#e7f2fb]' : 'bg-white'
              return (
                <tr
                  key={row.id}
                  onDoubleClick={() => {
                    if (!canEdit && !(snapshotMode && overview && isLive)) return
                    if (overview && isLive) return openForm(row.id, 'view')
                    setFormData({ ...row })
                    setModalMode('edit')
                  }}
                  className={`border-b border-[#e5e8ec] h-[30px] ${
                    isSel ? 'bg-[#e7f2fb]' : 'bg-white hover:bg-[#f5f9fd]'
                  }`}
                >
                  <td className={`sticky left-0 z-10 ${stickyBg} text-center text-[#555] border-r border-[#ebeff3] px-2`}>
                    {idx + 1}
                  </td>
                  <td className={`sticky left-[40px] z-10 ${stickyBg} text-center border-r border-[#ebeff3] px-2`}>
                    <input
                      type="checkbox"
                      checked={isSel}
                      onChange={() => toggleRow(row.id)}
                      className="cursor-pointer align-middle"
                    />
                  </td>
                  {visibleColumns.map((col) => {
                    const isFrozen = frozenOffsets.has(col.key)
                    const formatted = formatCellValue(row[col.key], col)
                    return (
                      <td
                        key={col.key}
                        style={{
                          maxWidth: col.width + 60,
                          ...(isFrozen ? { position: 'sticky', left: frozenOffsets.get(col.key), zIndex: 10 } : {}),
                        }}
                        className={`px-2.5 py-1 border-r border-[#ebeff3] truncate whitespace-nowrap ${
                          isFrozen ? stickyBg : ''
                        } ${
                          col.align === 'right'
                            ? 'text-right'
                            : col.align === 'center'
                            ? 'text-center'
                            : 'text-left'
                        }`}
                        title={formatted}
                      >
                         {traceKind && col.key===(traceKind==='production'?'production_order':'so_ct') && row[col.key] ? (
                          <button className="text-[#005e9c] underline" onDoubleClick={e=>e.stopPropagation()}
                            onClick={()=>setTrace({kind:traceKind,number:String(row[col.key]).trim()})}>{formatted}</button>
                        ) : isCheckboxColumn(col) ? (
                          <input type="checkbox" readOnly checked={isTruthyFlag(row[col.key])} className="align-middle pointer-events-none" />
                        ) : (
                          formatted
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={visibleColumns.length + 2}
                  className="py-10 text-center text-[#7b8087] text-[13px]"
                >
                  Không có dữ liệu phù hợp với điều kiện lọc.
                </td>
              </tr>
            )}
          </tbody>
          {gridTotals && (
            <tfoot className="sticky bottom-0 z-10 bg-[#eef3f8] border-t-2 border-[#c7d3e0] font-semibold text-[12.5px]">
              <tr>
                <td colSpan={2} className="sticky left-0 z-20 bg-[#eef3f8] text-center py-1.5 px-2 border-r border-[#d5dbe1] text-[#005e9c]">Tổng</td>
                {visibleColumns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-2.5 py-1.5 border-r border-[#d5dbe1] whitespace-nowrap ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                  >
                    {gridTotals[col.key] !== undefined ? formatCellValue(gridTotals[col.key], col) : ''}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Live pagination bar */}
      {isLive && (
        <div className="h-[34px] bg-[#f4f6f8] border-t border-[#d5dbe1] px-3 flex items-center justify-between text-[12px] text-[#464c54] shrink-0">
          <span>
            Đang hiển thị <strong>{rows.length}</strong> / <strong>{liveMeta.localTotal}</strong> dòng trong {snapshotMode ? "erp_full" : "Local DB"} (<code>{liveMeta.table}</code>)
            {liveMeta.remoteApproxRows ? ` · Gốc: ~${Number(liveMeta.remoteApproxRows).toLocaleString('vi-VN')}` : ''}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={(liveMeta.page || 1) <= 1}
              onClick={() => onReloadLive?.({ page: (liveMeta.page || 1) - 1, search: keyword, filters: colFilters })}
              className="h-6 w-6 inline-flex items-center justify-center border border-[#c7d0d9] bg-white disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span>
              Trang <strong>{liveMeta.page || 1}</strong> / {totalPages}
            </span>
            <button
              type="button"
              disabled={(liveMeta.page || 1) >= totalPages}
              onClick={() => onReloadLive?.({ page: (liveMeta.page || 1) + 1, search: keyword, filters: colFilters })}
              className="h-6 w-6 inline-flex items-center justify-center border border-[#c7d0d9] bg-white disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit modal */}
      {importing && <ImportDialog columns={config.columns} close={()=>setImporting(false)}
        onImport={isLive ? async data => {
          const result = await importGridRows(page.route, data)
          onReloadLive?.({ search: keyword, filters: colFilters })
          onNotify('Đã nhập ' + result.inserted + ' dòng vào SQLite local.')
        } : undefined}/>}
      {columnDialog && (
        <div className="fixed inset-0 bg-black/40 z-[2000] grid place-items-center" onClick={() => setColumnDialog(false)}>
          <section role="dialog" aria-label="Tùy chỉnh cột" onClick={e => e.stopPropagation()} className="bg-white w-96 max-w-full shadow-xl text-sm">
            <header className="bg-[#005e9c] text-white flex justify-between p-3">Ẩn/ Hiện cột
              <button onClick={() => setColumnDialog(false)}><X size={17}/></button>
            </header>
            <div className="max-h-[65vh] overflow-auto p-3">
              <input placeholder="Tìm kiếm cột với khóa" className="border border-gray-300 p-1 w-full mb-2" value={columnSearch} onChange={e=>setColumnSearch(e.target.value)}/>
              <label className="flex gap-2 py-1"><input type="checkbox" checked={!hidden.length} onChange={e=>setHidden(e.target.checked?[]:displayColumns.slice(1).map(c=>c.key))}/>Tất cả</label>
              {displayColumns.filter(c=>c.label.toLowerCase().includes(columnSearch.toLowerCase())).map(c => <label className="flex gap-2 py-1" key={c.key}>
                <input type="checkbox" checked={!hidden.includes(c.key)}
                  disabled={visibleColumns.length === 1 && visibleColumns[0].key === c.key}
                  onChange={e => setHidden(e.target.checked ? hidden.filter(k => k !== c.key) : [...hidden,c.key])}/>
                {c.label}
              </label>)}
            </div>
            <footer className="border-t border-gray-200 p-3 flex justify-between">
              <button onClick={() => setHidden([])}>Hiện tất cả</button>
              <button className="bg-[#005e9c] text-white px-4 py-1" onClick={() => setColumnDialog(false)}>Đóng</button>
            </footer>
          </section>
        </div>
      )}
      {modalMode && (
        <div
          className="fixed inset-0 bg-black/40 z-[2000] flex items-center justify-center p-4"
          onClick={() => setModalMode(null)}
        >
          <form
            onSubmit={saveModal}
            onClick={(e) => e.stopPropagation()}
            className={'w-full max-h-[94dvh] overflow-auto bg-white border border-[#cfd6dc] shadow-xl '+(master?'max-w-6xl':'max-w-2xl')}
          >
            <div className="h-10 bg-[#005e9c] text-white px-4 flex items-center justify-between text-[13.5px] font-medium">
              <span>
                {modalMode === 'add' ? 'THÊM MỚI' : 'CẬP NHẬT'} — {config.title}
              </span>
              <button type="button" onClick={() => setModalMode(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap border-b border-[#ddd] text-[#005e9c] text-sm">
              {sections.map((name,i)=><button type="button" key={name} onClick={()=>setMasterTab(i)}
                className={'px-3 py-2 '+(i===masterTab?'bg-gray-100 font-bold':'')}>{name}</button>)}
            </div>
            <div className={'p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[65vh] overflow-y-auto gf-scroll text-[13px] '+(master?'lg:grid-cols-4':'')}>
              {formColumns.map((col) => {
                const { key, label, required } = col
                const isCheck = isCheckboxColumn(col)
                const isDate = isDateColumn(col)
                const hasLookup = ['ma_kh','ma_ncc','ma_vt','ma_sp','ma_kho','ma_lo','ma_nv','ma_nvpt','ma_nvbh','ma_khuon','ma_may','machine_code','line_code','ma_loi','ma_cp','nh_vt1','nh_kh1','product_code','material_code','uom','dvt','routing_code','operation_code','process_group_code','step_code','station_code','ma_dvdl','ma_ccdc','ma_nt','ma_thue','ma_tt'].includes(key) && modalMode !== 'view'
                const rawVal = formData[key] ?? ''
                const dateVal = isDate && /^\d{4}-\d{2}-\d{2}/.test(String(rawVal)) ? String(rawVal).slice(0, 10) : rawVal
                return (
                  <label key={key} className="text-[#464c54]">
                    {label}{required && <span className="text-red-600"> *</span>}
                    {isCheck ? (
                      <input type="checkbox" className="ml-2 align-middle" checked={isTruthyFlag(rawVal)}
                        onChange={e=>setFormData(prev=>({...prev,[key]:e.target.checked?1:0}))}/>
                    ) : key === 'status' ? (
                      <select value={String(rawVal || '1')} onChange={e=>setFormData(prev=>({...prev,[key]:e.target.value}))}
                        className="mt-0.5 block w-full h-[27px] px-2 border border-[#cfd6dc] bg-white outline-none focus:border-[#005e9c]">
                        <option value="1">1 - Sử dụng</option>
                        <option value="0">0 - Ngừng sử dụng</option>
                      </select>
                    ) : isDate ? (
                      <span className="block mt-0.5">
                        <DateInput value={dateVal} required={Boolean(required)} onChange={v=>setFormData(prev=>({...prev,[key]:v}))} />
                      </span>
                    ) : (
                      <span className="flex mt-0.5">
                        <input
                          type="text"
                          required={Boolean(required)}
                          value={rawVal}
                          onChange={e=>setFormData(prev=>({...prev,[key]:e.target.value}))}
                          className="block w-full min-w-0 h-[27px] px-2 border border-[#cfd6dc] outline-none focus:border-[#005e9c]"
                        />
                        {hasLookup && (
                          <button
                            type="button"
                            title={'Chọn ' + label}
                            onClick={() => setModalLookup({ key, label, value: rawVal })}
                            className="w-8 shrink-0 bg-[#eee] hover:bg-[#e3e7eb] border border-l-0 border-[#cfd6dc] inline-flex items-center justify-center text-[#555] cursor-pointer"
                          >
                            <Search className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </span>
                    )}
                  </label>
                )
              })}
            </div>
            {detailSpec && isLive && (
              <MasterDetailGrid key={page.route+':'+(formData.id??'new')} isNew={modalMode==='add'} ref={childGridRef} spec={detailSpec} parentData={formData} />
            )}
            {modalLookup && (
              <Lookup
                field={modalLookup}
                close={() => setModalLookup(null)}
                select={(v) => {
                  setFormData(prev => ({ ...prev, [modalLookup.key]: v }))
                  setModalLookup(null)
                }}
              />
            )}
            <div className="px-4 py-2.5 bg-[#f4f6f8] border-t border-[#e1e5ea] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="h-8 px-4 border border-[#c7d0d9] bg-white text-[#393939] text-[13px] cursor-pointer hover:bg-[#f0f2f4]"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-8 px-4 bg-[#005e9c] text-white text-[13px] cursor-pointer hover:bg-[#004a7c] inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Đang lưu...' : 'Lưu lại'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

/* ---------------- REPORT VIEW (Điều kiện lọc -> Kết quả) ---------------- */
const mesTitleFields = new Set(['MESBKThayKhuon', 'MESBKSetup', 'MESBKPhatSinh', 'MESBCNSVH', 'MfBCNVL', 'QcBcTHLoiTP'])
const erpWithoutTitle = new Set(['SOBKDuBaoTieuThu', 'BCCanhBaoHSD', 'INBCTonKhoTheoSoKhuon',
  'INBCViTriKhoTrong', 'INBCTKTheoTTTem', 'MfBcCauTrucSP'])
function ErpReportView({ page, config, onNotify }) {
  const [tab, setTab] = useState('filter') // 'filter' | 'result'
  const [lookup,setLookup] = useState(null)
  const [values,setValues] = useState({})
  const [template, setTemplate] = useState('Mẫu in chỉ số lượng')
  const [printTitle, setPrintTitle] = useState(config.printTitle)
  const [chipVal, setChipVal] = useState('HTMP QM')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [colFilters, setColFilters] = useState({})
  const local = Object.hasOwn(localDocumentReports, page.route) || Object.hasOwn(localTableReports, page.route) || Boolean(config.dbBacked)
  const templateColumns = config.templates?.find(item => item.name === template)?.columns
  const gridColumns = templateColumns?.length ? templateColumns : config.reportColumns
  const rawResultRows = local ? result?.rows || [] : gridColumns?.length ? [] : config.rows
  const [layoutMessage,setLayoutMessage] = useState('')
  const defaultTemplate = config.defaultTemplate || config.templates?.[0]?.name || 'Mẫu in chỉ số lượng'
  const headers = template === defaultTemplate && reportHeaders[page.route]
  const [detail, setDetail] = useState(false)
  const sourceDetail = result?.engine?.startsWith('snapshot-')
  const dynamicGrid = result?.pivot || result?.grouped
  const view = !dynamicGrid && !detail && reportView(page.route, gridColumns || [], headers, values)
  const resultColumns = dynamicGrid ? result.columns : view?.columns || (sourceDetail ? result.columns : gridColumns?.length ? gridColumns : local ? result?.columns || [] : config.columns)
  const ordinalKeys = new Set(['stt', 'rownum', 'row_number'])
  const hasOrdinal = view ? !view.offset : resultColumns.some(c => ordinalKeys.has(c.key.toLowerCase()))
  const numberGutter = view?.offset === 2
  const ignoredFields = result?.ignored?.map(key => config.filters.find(field => field.key === key)?.label || key)
  const resultRows = useMemo(() => {
    const activeCols = Object.entries(colFilters).filter(([, v]) => String(v || '').trim() !== '')
    const kw = !local ? keyword.trim().toLowerCase() : ''
    if (!activeCols.length && !kw) return rawResultRows
    return rawResultRows.filter(row => {
      if (kw && !resultColumns.some(c => String(row[c.key] ?? '').toLowerCase().includes(kw))) return false
      for (const [k, v] of activeCols) {
        const needle = String(v).trim().toLowerCase()
        const cell = String(row[k] ?? '').toLowerCase()
        if (!cell.includes(needle)) return false
      }
      return true
    })
  }, [rawResultRows, colFilters, keyword, local, resultColumns])

  async function runReport(number = 1, overrideKeyword) {
    if (!local) {
      setTab('result')
      return
    }
    setBusy(true)
    const units = config.filters.find(field => field.type === 'chip')
    const baseQuery = units && chipVal && !values[units.key] ? { ...values, [units.key]: '001' } : { ...values }
    const kw = (overrideKeyword !== undefined ? overrideKeyword : keyword).trim()
    const query = kw ? { ...baseQuery, keyword: kw } : baseQuery
    try {
      const response = await fetchDocumentReport(page.route, query, number, template)
      setResult(response)
      setDetail(tab === 'result' && detail)
      setLayoutMessage('')
      setTab('result')
    } catch (error) {
      setResult(null)
      setDetail(false)
      setLayoutMessage(error.message)
      if (gridColumns?.length && error.status >= 400 && ![401,403].includes(error.status)) setTab('result')
      else { setTab('filter'); onNotify(error.message) }
    } finally {
      setBusy(false)
    }
  }

  async function exportReport(excel=false) {
    const download = excel ? (await import('../../services/excel')).downloadExcel : downloadCsv
    const fileTitle = (printTitle || config.title) + (snapshotMode ? ' - erp_full' : local ? ' - SQLite local' : ' - Du lieu mau')
    const activeCols = Object.entries(colFilters).filter(([, v]) => String(v || '').trim() !== '')
    const canExportAll = local && result?.engine === 'postgresql' && (result.total > (result.groupCount ?? result.rows?.length ?? 0))
    if (!canExportAll) {
      try { download(fileTitle, resultColumns, resultRows) } catch(e) { onNotify(e.message) }
      return
    }
    setExporting(true)
    onNotify(`Đang tải toàn bộ ${result.total} dòng để xuất tệp…`)
    try {
      const units = config.filters.find(field => field.type === 'chip')
      const baseQuery = units && chipVal && !values[units.key] ? { ...values, [units.key]: '001' } : { ...values }
      const kw = keyword.trim()
      const query = kw ? { ...baseQuery, keyword: kw } : baseQuery
      const fullRes = await fetchDocumentReport(page.route, query, 1, template, { exportAll: true })
      if (fullRes.total > (fullRes.groupCount ?? fullRes.rows?.length)) throw new Error('Máy chủ chưa trả đủ số dòng. Hãy thu hẹp bộ lọc.')
      let rowsToExport = fullRes.rows || []
      if (activeCols.length) {
        rowsToExport = rowsToExport.filter(row =>
          activeCols.every(([k, v]) => String(row[k] ?? '').toLowerCase().includes(String(v).trim().toLowerCase()))
        )
      }
      download(fileTitle, fullRes.pivot || fullRes.grouped ? fullRes.columns : resultColumns, rowsToExport)
      onNotify(`Đã xuất ${rowsToExport.length} dòng.`)
    } catch (error) {
      onNotify(`Không xuất được toàn bộ dữ liệu: ${error.message}`)
    } finally {
      setExporting(false)
    }
  }

  useEffect(() => {
    setTab('filter')
    setResult(null)
    setLayoutMessage('')
    setDetail(false)
    setKeyword('')
    setColFilters({})
    setValues(reportDefaults(config.filters))
    setTemplate(config.defaultTemplate || config.templates?.[0]?.name || 'Mẫu in chỉ số lượng')
    setPrintTitle(config.printTitle?.toUpperCase())
    setChipVal('HTMP QM')
  }, [config])

  return (
    <div className="flex flex-col h-[calc(100vh-45px)] bg-white">
      <SubHeaderBar
        title={
          tab === 'result' && !layoutMessage
            ? `${config.title} (${result?.total ?? resultRows.length}${result?.grouped ? ' vật tư' : ''})`
            : config.title
        }
        actions={
          <>
            <IconBtn
              icon={RotateCw}
              title="Làm mới"
              disabled={tab === 'filter' || busy}
              onClick={() => runReport(result?.page || 1)}
            />
            <IconBtn icon={FileSpreadsheet} title="Xuất Excel (.xlsx)" disabled={tab!=='result' || !resultRows.length || exporting} onClick={()=>exportReport(true)}/>
            <IconBtn
              icon={Upload}
              title={local ? "Xuất CSV toàn bộ kết quả" : "Xuất CSV kết quả mẫu"}
              disabled={tab !== 'result' || !resultRows.length || exporting}
              onClick={()=>exportReport()}
            />
            <IconBtn
              icon={Printer}
              title="In báo cáo"
              disabled={tab === 'filter'}
              onClick={() => window.print()}
            />
            <IconBtn
              icon={Settings}
              title="Tùy chỉnh mẫu"
              disabled={tab === 'filter'}
              onClick={() => setTab('filter')}
            />
            <IconBtn
              icon={Search}
              title="Hiện/ẩn điều kiện lọc"
              onClick={() => tab === 'filter' ? runReport() : setTab('filter')}
            />
          </>
        }
      />

      {/* Tab bar: shown on filter view; hidden on result view to match 1002 */}
      {tab === 'filter' && (
      <div className="h-[36px] border-b border-[#d5dbe1] bg-white flex items-stretch justify-between px-0 shrink-0">
        <div className="flex items-stretch">
          <button data-tab="filter"
            type="button"
            onClick={() => setTab('filter')}
            className="px-2 text-[14px] border-r border-[#d5dbe1] cursor-pointer bg-[#e9e9e9] text-[#005e9c] font-semibold"
          >
            Điều kiện lọc
          </button>
        </div>
        <button
          type="button"
          title="Đặt lại điều kiện lọc"
          onClick={() => {
            setChipVal('HTMP QM')
            setLayoutMessage('')
            setDetail(false)
            setKeyword('')
            setColFilters({})
            setResult(null)
            setTab('filter')
            setValues(reportDefaults(config.filters))
            setTemplate(config.defaultTemplate || config.templates?.[0]?.name || 'Mẫu in chỉ số lượng')
            setPrintTitle(config.printTitle?.toUpperCase())
            onNotify('Đã đặt lại điều kiện lọc mặc định.')
          }}
          className="w-[52px] border-l border-[#d5dbe1] inline-flex items-center justify-center text-[#005e9c] hover:bg-[#f0f4f8] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
      )}

      {tab === 'filter' ? (
        <div className="flex-1 overflow-auto px-[12px] pt-[5px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-[24px] gap-y-[4.5px] text-[13px]">
            {lookup && <Lookup field={lookup} close={()=>setLookup(null)} select={(v,caption)=>{if(lookup.type==='chip')setChipVal(caption||v);setValues({...values,[lookup.key]:v});setLookup(null)}}/>}
            {config.filters.map((f) => (
              <div key={f.key}>
                <label className="block text-[#333] mb-1 text-[13px]">{f.label}{f.required && <span className="text-red-600"> *</span>}</label>
                {f.type === 'date' && (
                  <DateInput format="vn" value={values[f.key] ?? ''} onChange={v => setValues({ ...values, [f.key]: v })} />
                )}
                {f.type === 'lookup' && (
                  <div className="flex items-stretch h-[27px] border border-[#cfd6dc] focus-within:border-[#005e9c]">
                    <input
                      type="text"
                      value={values[f.key] || ''}
                      onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          setLookup({ ...f, value: values[f.key], initialQuery: String(values[f.key] || '').trim() })
                        }
                      }}
                      className="flex-1 px-2 text-[13px] outline-none min-w-0"
                    />
                    <button
                      type="button"
                      title={'Chọn ' + f.label}
                      onClick={() => setLookup({ ...f, value: values[f.key], initialQuery: String(values[f.key] || '').trim() })}
                      className="w-[36px] shrink-0 bg-[#eee] hover:bg-[#e3e7eb] border-l border-[#cfd6dc] inline-flex items-center justify-center text-[#555] cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {f.type === 'chip' && (
                  <div className="flex items-stretch h-[27px] border border-[#cfd6dc]">
                    <div className="flex-1 px-1.5 flex items-center gap-1 min-w-0 overflow-hidden">
                      {chipVal && (
                        <span className="inline-flex items-center gap-1 bg-[#e9ecef] text-[#333] text-[12px] px-1.5 py-0.5 rounded-[2px]">
                          {chipVal}
                          <button
                            type="button"
                            onClick={() => {setChipVal('');setValues({...values,[f.key]:''})}}
                            className="text-[#777] hover:text-[#111] cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      title="Chọn đơn vị" onClick={() => setLookup(f)}
                      className="w-[36px] shrink-0 bg-[#eee] hover:bg-[#e3e7eb] border-l border-[#cfd6dc] inline-flex items-center justify-center text-[#555] cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {/^cthang[12]$/.test(f.key) ? (
                  <select value={values[f.key]} onChange={e=>setValues({...values,[f.key]:e.target.value})} className="w-full h-[27px] px-2 border border-[#cfd6dc]">
                    {Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')).map(m=><option key={m}>{m}</option>)}
                  </select>
                ) : f.type === 'select' && (
                  <select value={typeof f.options[0]==='object' ? (values[f.key] ?? '') : f.options.includes(values[f.key])?values[f.key]:f.options[Number(values[f.key])]||f.options[0]} onChange={e=>setValues({...values,[f.key]:e.target.value})} className="w-full h-[27px] px-2 border border-[#cfd6dc] bg-white text-[13px] outline-none">
                    {f.options.map((o) => (
                      <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
                    ))}
                  </select>
                )}
                {f.type === 'time' && (
                  <TimeInput value={values[f.key] ?? ''} onChange={(val) => setValues({ ...values, [f.key]: val })} />
                )}
                {['text','number'].includes(f.type) && (
                  <input type={f.type} value={values[f.key]??''} onChange={e=>setValues({...values,[f.key]:e.target.value})} className="w-full h-[27px] px-2 border border-[#cfd6dc] text-[13px] outline-none" />
                )}
              </div>
            ))}
          </div>

          <div className="h-[22px]"/>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-[24px] text-[13px]">
            <div>
              <label className="block text-[#333] mb-1 text-[13px]">
                {config.templateLabel||'Mẫu báo cáo'} <span className="text-[#e24d42]">*</span>
              </label>
              <select
                value={template}
                onChange={e=>{setTemplate(e.target.value);setPrintTitle(config.templates?.find(t=>t.name===e.target.value)?.title?.toUpperCase()||config.printTitle)}}
                className="w-full h-[27px] px-2 border border-[#cfd6dc] bg-white outline-none"
              >
                {(config.templates?.length ? config.templates.map(t=>t.name) : ['Mẫu in chỉ số lượng','Mẫu in đầy đủ số lượng & giá trị']).map((name,i)=><option key={i}>{name}</option>)}
              </select>
            </div>
            <div hidden={config.showTitle===false} className="lg:col-span-2">
              <label className="block text-[#333] mb-1 text-[13px]">Tiêu đề mẫu in</label>
              <div className="flex items-center h-[27px] border border-[#cfd6dc] px-2">
                <input
                  type="text"
                  value={printTitle}
                  onChange={(e) => setPrintTitle(e.target.value)}
                  className="flex-1 text-[13px] outline-none"
                />
                {printTitle && (
                  <button type="button" onClick={() => setPrintTitle('')} className="text-[#9aa2a9] cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => runReport()}
              disabled={busy}
              className="h-[27px] w-[102px] bg-[#005e9c] hover:bg-[#004a7c] text-white text-[13px] font-medium cursor-pointer"
            >
              {busy ? 'Đang tải…' : 'Xem báo cáo'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-auto gf-scroll">
          {(layoutMessage || ignoredFields?.length > 0 || (sourceDetail && headers)) && (
            <div className="flex items-center gap-3 border-b border-[#e5e8ec] bg-[#f7f9fb] px-3 py-1 text-[12px]">
              <span className="mr-auto flex items-center gap-2">
                {layoutMessage && <span role="alert" className="text-red-700">Không tải được dữ liệu. {layoutMessage}</span>}
                {ignoredFields?.length > 0 && <span className="text-[#804500]">Chưa áp dụng: {ignoredFields.join(', ')}</span>}
              </span>
              {sourceDetail && headers && (
                <button type="button" className="text-[#005e9c] hover:underline cursor-pointer" onClick={() => setDetail(!detail)}>
                  {detail ? 'Mẫu báo cáo' : 'Xem dữ liệu chi tiết'}
                </button>
              )}
            </div>
          )}
          <div className="flex items-center gap-2 px-2 py-1.5 bg-white border-b border-[#d5dbe1]">
            <div className="flex items-center flex-1 h-[32px] border border-[#cfd6dc] bg-white focus-within:border-[#005e9c]">
              <input
                type="text"
                placeholder="Nhập từ khóa tìm kiếm"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') runReport(1)
                }}
                className="flex-1 h-full px-2.5 text-[13px] outline-none bg-transparent"
              />
              {keyword && (
                <button
                  type="button"
                  title="Xóa từ khóa"
                  onClick={() => {
                    setKeyword('')
                    if (local) runReport(1, '')
                  }}
                  className="px-2 text-[#9aa2a9] hover:text-[#333] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                title="Tìm kiếm"
                disabled={busy}
                onClick={() => runReport(1)}
                className="w-[34px] h-full bg-[#005e9c] hover:bg-[#004a7c] text-white inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
            {Object.values(colFilters).some((v) => String(v || '').trim() !== '') && (
              <button
                type="button"
                onClick={() => setColFilters({})}
                className="h-[32px] px-2.5 border border-[#cfd6dc] text-[12px] text-[#005e9c] hover:bg-[#f0f4f8] whitespace-nowrap cursor-pointer"
              >
                Xóa lọc cột
              </button>
            )}
            {local && result && result.total > result.limit && (
              <div className="flex items-center gap-2 text-[12px] text-[#333] whitespace-nowrap pl-1">
                <button
                  type="button"
                  disabled={busy || result.page <= 1}
                  onClick={() => runReport(result.page - 1)}
                  className="px-2 h-[32px] border border-[#cfd6dc] hover:bg-[#f0f4f8] disabled:opacity-40 cursor-pointer"
                >
                  Trang trước
                </button>
                <span>{result.page} / {Math.max(1, Math.ceil(result.total / result.limit))}</span>
                <button
                  type="button"
                  disabled={busy || result.page * result.limit >= result.total}
                  onClick={() => runReport(result.page + 1)}
                  className="px-2 h-[32px] border border-[#cfd6dc] hover:bg-[#f0f4f8] disabled:opacity-40 cursor-pointer"
                >
                  Trang sau
                </button>
              </div>
            )}
          </div>
          {(() => {
            const repGroups = buildHeaderGroups(resultColumns)
            const repFrozen = computeFrozenOffsets(resultColumns, (numberGutter ? 40 : 0) + (hasOrdinal ? 0 : 40))
            const repTotals = (() => {
              if (result?.grouped) return null
              const pageTotals = result?.pivot ? null : computeColumnTotals(resultColumns, resultRows, true)
              const hasColFilter = Object.values(colFilters || {}).some((v) => String(v || '').trim() !== '')
              if (!hasColFilter && result?.summaryRow && typeof result.summaryRow === 'object') {
                const merged = { ...(pageTotals || {}) }
                for (const c of resultColumns) {
                  const raw = result.summaryRow[c.key]
                  if (raw !== undefined && raw !== null && raw !== '' && Number.isFinite(Number(raw))) {
                    merged[c.key] = Number(raw)
                  }
                }
                return Object.keys(merged).length ? merged : pageTotals
              }
              return pageTotals
            })()
            const renderColFilterCell = (c) => {
              if (ordinalKeys.has(c.key.toLowerCase()) || isCheckboxColumn(c) || isDateColumn(c)) {
                return (
                  <th
                    key={`flt-${c.key}`}
                    style={repFrozen.has(c.key) ? { position: 'sticky', left: repFrozen.get(c.key), zIndex: 25 } : undefined}
                    className="py-1 px-1 border-r border-[#e1e5ea] bg-[#f4f6f8]"
                  />
                )
              }
              const val = colFilters[c.key] || ''
              return (
                <th
                  key={`flt-${c.key}`}
                  style={repFrozen.has(c.key) ? { position: 'sticky', left: repFrozen.get(c.key), zIndex: 25 } : undefined}
                  className="py-1 px-1 border-r border-[#e1e5ea] bg-[#f4f6f8] font-normal"
                >
                  <div className="flex items-center h-[24px] bg-white border border-[#cfd6dc] px-1 focus-within:border-[#005e9c]">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => setColFilters((prev) => ({ ...prev, [c.key]: e.target.value }))}
                      aria-label={`Lọc ${c.label}`}
                      className="w-full min-w-0 text-[12px] outline-none bg-transparent"
                    />
                    {val && (
                      <button
                        type="button"
                        onClick={() => setColFilters((prev) => ({ ...prev, [c.key]: '' }))}
                        className="text-[#9aa2a9] hover:text-[#333] ml-0.5 cursor-pointer"
                        title="Xóa lọc"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </th>
              )
            }
            return (
          <table className="border-collapse text-[13px] min-w-full">
            <thead className="sticky top-0 z-20 bg-[#f4f6f8] border-b border-[#d5dbe1]">
              {view ? view.rows.map((row,r) => <tr key={r}>{row.map((label,i) =>
                <th key={i} colSpan={r ? 1 : view.spans[i]} rowSpan={!r && view.spans[i] === 1 ? view.rows.length : 1}
                  className="bg-[#f4f6f8] border border-[#d5dbe1] px-3 py-2 whitespace-nowrap">{label}</th>)}</tr>) : repGroups ? (
                <>
                  <tr>
                    {!hasOrdinal && <th rowSpan={2} className="sticky left-0 z-30 bg-[#f4f6f8] w-10 py-2 px-2 text-center border-r border-[#e1e5ea]">STT</th>}
                    {repGroups.topRow.map((item) =>
                      item.type === 'group' ? (
                        <th key={item.key} colSpan={item.colSpan} className="py-1.5 px-2.5 text-center border-r border-[#d5dbe1] bg-[#e9eef4] font-semibold text-[12px] text-[#005e9c]">
                          {item.label}
                        </th>
                      ) : (
                        <th
                          key={item.key}
                          rowSpan={2}
                          style={{
                            minWidth: item.col.width,
                            ...(repFrozen.has(item.col.key) ? { position: 'sticky', left: repFrozen.get(item.col.key), zIndex: 25 } : {}),
                          }}
                          className="py-2 px-2.5 text-center border-r border-[#e1e5ea] bg-[#f4f6f8] font-semibold text-[12.5px]"
                        >
                          {item.col.label}
                        </th>
                      )
                    )}
                  </tr>
                  <tr>
                    {repGroups.bottomRow.map((c) => (
                      <th key={c.key} style={{ minWidth: c.width }} className="py-1.5 px-2.5 text-center border-r border-[#e1e5ea] bg-[#f4f6f8] font-semibold text-[12px]">
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </>
              ) : (
                <tr>
                  {numberGutter && <th className="w-10 bg-[#f4f6f8]">#</th>}
                  {!hasOrdinal && <th className="sticky left-0 z-30 bg-[#f4f6f8] w-10 py-2 px-2 text-center border-r border-[#e1e5ea]">STT</th>}
                  {resultColumns.map((c) => (
                    <th
                      key={c.key}
                      style={{
                        minWidth: c.width,
                        ...(repFrozen.has(c.key) ? { position: 'sticky', left: repFrozen.get(c.key), zIndex: 25 } : {}),
                      }}
                      className={`py-2 px-2.5 text-center border-r border-[#e1e5ea] font-semibold text-[12.5px] ${repFrozen.has(c.key) ? 'bg-[#eef3f8]' : 'bg-[#f4f6f8]'}`}
                    >
                      {c.label}
                    </th>
                  ))}
                </tr>
              )}
              {resultColumns.length > 0 && (
                <tr className="border-t border-[#d5dbe1] bg-[#f4f6f8]">
                  {numberGutter && <th className="bg-[#f4f6f8] border-r border-[#e1e5ea]" />}
                  {!hasOrdinal && <th className="sticky left-0 z-30 bg-[#f4f6f8] border-r border-[#e1e5ea]" />}
                  {resultColumns.map(renderColFilterCell)}
                </tr>
              )}
            </thead>
            <tbody>
              {resultRows.map((r, i) => (
                <tr key={r.id ?? i} className={'border-b border-[#e5e8ec] hover:bg-[#f5f9fd] '+(result?.grouped && Number(r.sysorder)!==5?'font-semibold bg-blue-50':'')}>
                  {numberGutter && <td className="text-center">{i+1}</td>}
                  {!hasOrdinal && <td className="sticky left-0 z-10 bg-white py-1.5 px-2 text-center border-r border-[#ebeff3]">{result?.grouped ? (Number(r.sysorder)===1 ? r.materialIndex : '') : i + 1 + (result ? (result.page - 1) * result.limit : 0)}</td>}
                  {resultColumns.map((c) => {
                    const isFrozen = repFrozen.has(c.key)
                    const val = ordinalKeys.has(c.key.toLowerCase()) ? i + 1 + (result ? (result.page - 1) * result.limit : 0) : formatCellValue(r[c.key], c)
                    return (
                      <td
                        key={c.key}
                        style={isFrozen ? { position: 'sticky', left: repFrozen.get(c.key), zIndex: 10 } : undefined}
                        className={`py-1.5 px-2.5 border-r border-[#ebeff3] whitespace-nowrap ${isFrozen ? 'bg-white' : ''} ${
                          c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left'
                        }`}
                      >
                        {isCheckboxColumn(c) ? (
                          <input type="checkbox" readOnly checked={isTruthyFlag(r[c.key])} className="align-middle pointer-events-none" />
                        ) : val}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
            {repTotals && (
              <tfoot className="sticky bottom-0 z-10 bg-[#eef3f8] border-t-2 border-[#c7d3e0] font-semibold text-[12.5px]">
                <tr>
                  {numberGutter && <td/>}
                  {!hasOrdinal && <td className="sticky left-0 z-20 bg-[#eef3f8] py-1.5 px-2 text-center border-r border-[#d5dbe1] text-[#005e9c]">Tổng</td>}
                  {resultColumns.map((c, idx) => (
                    <td
                      key={c.key}
                      className={`py-1.5 px-2.5 border-r border-[#d5dbe1] whitespace-nowrap ${c.align === 'right' ? 'text-right' : 'text-left'}`}
                    >
                      {hasOrdinal && idx === 0 && repTotals[c.key] === undefined
                        ? 'Tổng cộng'
                        : repTotals[c.key] !== undefined
                        ? formatCellValue(repTotals[c.key], c)
                        : ''}
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
            )
          })()}
          {!layoutMessage && !resultRows.length && <p className="p-4">Không có dòng dữ liệu phù hợp.</p>}
        </div>
      )}
    </div>
  )
}

/* ---------------- QR CODE / PACKING VIEW ---------------- */
function ErpQrView({ config, onNotify }) {
  const [records, setRecords] = useState(config.records)
  const [active, setActive] = useState(config.records[0])
  const [copies, setCopies] = useState(1)

  useEffect(() => {
    setRecords(config.records)
    setActive(config.records[0])
  }, [config])

  const labelData=active && {serial:active.serial, product:active.maVt,productName:active.tenVt,
    lot:active.maLo,qty:active.soLuong,uom:active.dvt,date:active.ngayIn,warehouse:active.kho,kind:active.kind||config.code}
  const handlePrint = () => {
    if (!active) return
    printLocalLabel({ ...labelData, copies })
      .catch(error => onNotify(error.message))
  }

  return (
    <div className="flex flex-col h-[calc(100vh-45px)] bg-white">
      <SubHeaderBar
        title={config.title}
        count={records.length}
        actions={
          <>
            <IconBtn icon={Printer} title="In tem đã chọn" onClick={handlePrint} />
            <IconBtn icon={RotateCw} title="Làm mới" onClick={() => onNotify('Đã làm mới danh sách tem.')} />
          </>
        }
      />

      <div className="flex-1 overflow-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-4 bg-[#f7f8fa]">
        {/* Left: Live QR label preview */}
        <div className="bg-white border border-[#dce1e6] p-4 flex flex-col gap-3 h-fit">
          <div className="text-[13px] font-semibold text-[#005e9c] flex items-center gap-1.5 border-b border-[#e5e8ec] pb-2">
            <QrCode className="w-4 h-4" />
            Xem trước mẫu tem QR
          </div>
          {active && (
            <IndustrialLabelCard {...labelData} />
          )}
          <div className="grid grid-cols-2 gap-2 text-[12.5px]">
            <div>
              <label className="block text-[#555] mb-1">Số bản in</label>
              <input
                type="number"
                min={1}
                max={50}
                value={copies}
                onChange={(e) => setCopies(Number(e.target.value) || 1)}
                className="w-full h-8 px-2 border border-[#cfd6dc] outline-none"
              />
            </div>
            <div>
              <label className="block text-[#555] mb-1">Khổ giấy</label>
              <select className="w-full h-8 px-2 border border-[#cfd6dc] bg-white outline-none">
                <option>100 × 60 mm</option>
                <option>80 × 50 mm</option>
                <option>50 × 30 mm</option>
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={handlePrint}
            className="h-9 bg-[#005e9c] hover:bg-[#004a7c] text-white text-[13px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            In tem ngay
          </button>
        </div>

        {/* Right: Label list */}
        <div className="lg:col-span-2 bg-white border border-[#dce1e6] overflow-auto gf-scroll">
          <table className="w-full border-collapse text-[12.5px]">
            <thead className="sticky top-0 bg-[#f4f6f8] border-b border-[#d5dbe1]">
              <tr>
                <th className="py-2 px-2 text-center border-r border-[#e1e5ea]">#</th>
                <th className="py-2 px-2 text-left border-r border-[#e1e5ea]">Serial Tem</th>
                <th className="py-2 px-2 text-left border-r border-[#e1e5ea]">Mã vật tư</th>
                <th className="py-2 px-2 text-left border-r border-[#e1e5ea]">Mã lô</th>
                <th className="py-2 px-2 text-right border-r border-[#e1e5ea]">Số lượng</th>
                <th className="py-2 px-2 text-center border-r border-[#e1e5ea]">Kho</th>
                <th className="py-2 px-2 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr
                  key={r.id}
                  onClick={() => setActive(r)}
                  className={`border-b border-[#e5e8ec] cursor-pointer ${
                    active?.id === r.id ? 'bg-[#e7f2fb]' : 'hover:bg-[#f5f9fd]'
                  }`}
                >
                  <td className="py-1.5 px-2 text-center border-r border-[#ebeff3]">{i + 1}</td>
                  <td className="py-1.5 px-2 font-mono text-[#005e9c] border-r border-[#ebeff3]">{r.serial}</td>
                  <td className="py-1.5 px-2 border-r border-[#ebeff3]">{r.maVt}</td>
                  <td className="py-1.5 px-2 border-r border-[#ebeff3]">{r.maLo}</td>
                  <td className="py-1.5 px-2 text-right border-r border-[#ebeff3]">{r.soLuong} {r.dvt}</td>
                  <td className="py-1.5 px-2 text-center border-r border-[#ebeff3]">{r.kho}</td>
                  <td className="py-1.5 px-2 text-center">
                    <span
                      className={`px-2 py-0.5 text-[11.5px] rounded-[2px] ${
                        r.trangThai === 'Đã in'
                          ? 'bg-[#e6f4ea] text-[#2e7d32]'
                          : 'bg-[#fff3cd] text-[#856404]'
                      }`}
                    >
                      {r.trangThai}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ---------------- PROCESS & SETTINGS VIEW ---------------- */
const settingsView={kind:'settings',title:'Tùy chọn hệ thống'}
export function SystemOptions({close}){
  const [notice,setNotice]=useState('')
  return <div role="dialog" aria-label="Tùy chọn hệ thống" className="fixed inset-0 z-[2100] bg-black/40 p-3 flex justify-center">
    <div className="w-full max-w-5xl bg-white shadow-xl">
      <div className="flex justify-between bg-[#005e9c] px-3 text-white h-8 items-center text-sm">
        <span role="status">{notice||'Tham số chung và tham số theo đơn vị cơ sở'}</span>
        <button title="Đóng tùy chọn" onClick={close}><X size={17}/></button>
      </div>
      <ErpProcessView config={settingsView} onNotify={setNotice}/>
    </div>
  </div>
}
function ErpProcessView({ config, onNotify }) {
  const [history, setHistory] = useState(config.history || [])
  const [sysOpts, setSysOpts] = useState([])
  const [dvcsOpts, setDvcsOpts] = useState([])
  const [optTab, setOptTab] = useState('sys')
  const [optQuery, setOptQuery] = useState('')
  const [dirtyOpts, setDirtyOpts] = useState({})
  const [savingOpts,setSavingOpts]=useState(false)
  const [optionsError,setOptionsError]=useState('')

  useEffect(() => {
    setHistory(config.history || [])
    if (config.kind === 'settings') {
      let active=true
      setOptionsError('')
      Promise.all([localRows('sys_options'),localRows('sys_optionsdvcs')]).then(([s,d])=>{
        if(!active)return
        setSysOpts(s)
        setDvcsOpts(d)
        setDirtyOpts({})
      }).catch(err=>{if(active)setOptionsError(err.message)})
      return ()=>{active=false}
    }
  }, [config])

  const saveRealOptions = async () => {
    if(savingOpts)return
    const entries=Object.entries(dirtyOpts)
    if(!entries.length)return onNotify('Chưa có thay đổi tham số mới.')
    setSavingOpts(true)
    try {
      await saveLocalBatch(entries.map(([key,value1])=>{
        const [tab,id]=key.split(':')
        return {table:tab==='sys'?'sys_options':'sys_optionsdvcs',id:Number(id),values:{value1}}
      }))
      const merge=tab=>rows=>rows.map(o=>({...o,value1:dirtyOpts[tab+':'+o.id]??o.value1}))
      setSysOpts(merge('sys'))
      setDvcsOpts(merge('dvcs'))
      setDirtyOpts({})
      onNotify('Đã lưu '+entries.length+' tham số.')
    } catch(err){onNotify('Lỗi lưu tham số: '+err.message)}
    finally{setSavingOpts(false)}
  }

  if (config.kind === 'settings') {
    const activeList = optTab === 'sys' ? sysOpts : dvcsOpts
    const q = optQuery.trim().toLowerCase()
    const visibleOpts = activeList.filter(
      (o) =>
        !q ||
        String(o.ma_dvcs || '').toLowerCase().includes(q) || String(o.option_name || '').toLowerCase().includes(q) ||
        String(o.descript || '').toLowerCase().includes(q) ||
        String(o.value1 || '').toLowerCase().includes(q)
    )
    return (
      <div className="flex flex-col h-[calc(100vh-45px)] bg-white">
        <SubHeaderBar
          title={config.title}
          badge={
            activeList.length > 0 ? (
              <span className="px-2 py-0.5 bg-[#e6f6ec] text-[#146c2e] text-[11.5px] font-medium">
                DB: {optTab === 'sys' ? 'sys_options' : 'sys_optionsdvcs'} ({activeList.length})
              </span>
            ) : null
          }
          actions={
            <IconBtn icon={Save} title="Lưu tham số hệ thống" onClick={saveRealOptions} />
          }
        />
        <div className="flex-1 overflow-auto p-4 bg-[#f7f8fa]">
          <div className="max-w-5xl flex flex-col gap-3">
            {optionsError ? <p role="alert">{optionsError}</p> : sysOpts.length || dvcsOpts.length ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#dce1e6] p-2.5">
                  <div className="flex items-center gap-1.5 text-[12.5px]">
                    <button
                      type="button"
                      onClick={() => { setOptTab('sys') }}
                      className={`px-3 py-1 border cursor-pointer ${optTab === 'sys' ? 'bg-[#005e9c] text-white border-[#005e9c] font-medium' : 'bg-[#f8f9fa] border-[#cfd6dc]'}`}
                    >
                      Tham số hệ thống chung ({sysOpts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => { setOptTab('dvcs') }}
                      className={`px-3 py-1 border cursor-pointer ${optTab === 'dvcs' ? 'bg-[#005e9c] text-white border-[#005e9c] font-medium' : 'bg-[#f8f9fa] border-[#cfd6dc]'}`}
                    >
                      Tham số theo ĐVCS ({dvcsOpts.length})
                    </button>
                  </div>
                  <div className="flex items-center border border-[#cfd6dc] h-8 px-2 w-72 bg-white">
                    <Search className="w-3.5 h-3.5 text-[#777] mr-1.5" />
                    <input
                      type="text"
                      value={optQuery}
                      onChange={(e) => setOptQuery(e.target.value)}
                      placeholder="Tìm mã hoặc mô tả tham số..."
                      className="w-full text-[12.5px] outline-none"
                    />
                  </div>
                </div>
                <div className="bg-white border border-[#dce1e6] divide-y divide-[#eef0f2]">
                  {visibleOpts.map((o) => {
                    const optionKey=optTab+':'+o.id
                    const curVal = dirtyOpts[optionKey] ?? o.value1 ?? ''
                    return (
                      <div key={o.id} className="px-4 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] hover:bg-[#f5f9fd]">
                        <div className="min-w-0">
                          <div className="text-[#222] font-medium">{o.descript || o.option_name}</div>
                          <div className="text-[11.5px] font-mono text-[#005e9c]">
                            {o.option_name} {o.ma_dvcs ? `· ĐVCS: ${o.ma_dvcs}` : ''}
                          </div>
                        </div>
                        <input
                          type="text"
                          value={curVal} disabled={savingOpts}
                          onChange={e=>{
                            const value=e.target.value
                            setDirtyOpts(prev=>{
                              const next={...prev,[optionKey]:value}
                              if(value===String(o.value1??''))delete next[optionKey]
                              return next
                            })
                          }}
                          className="h-8 w-64 px-2.5 border border-[#cfd6dc] outline-none focus:border-[#005e9c] shrink-0"
                        />
                      </div>
                    )
                  })}
                </div>
                <div>
                  <button
                    type="button"
                    onClick={saveRealOptions}
                    className="h-9 px-5 bg-[#005e9c] hover:bg-[#004a7c] text-white text-[13px] font-medium cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    Lưu thay đổi vào SQLite ({Object.keys(dirtyOpts).length})
                  </button>
                </div>
              </>
            ) : (
              <p>Đang tải tham số…</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-45px)] bg-white">
      <SubHeaderBar title={config.title} />
      <div className="flex-1 overflow-auto p-4 bg-[#f7f8fa] flex flex-col gap-4">
        <div className="bg-white border border-[#dce1e6] p-4">
          <p className="text-[13px] text-[#555] m-0 mb-3">{config.description}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[13px]">
            {config.fields.map((f) => (
              <div key={f.key}>
                <label className="block text-[#333] mb-1 text-[12.5px]">{f.label}</label>
                {f.type === 'chip' ? (
                  <div className="h-8 border border-[#cfd6dc] px-2 flex items-center bg-[#f8f9fa]">
                    <span className="bg-[#e9ecef] text-[12px] px-1.5 py-0.5">{f.defaultValue}</span>
                  </div>
                ) : f.type === 'select' ? (
                  <select defaultValue={f.defaultValue} className="w-full h-8 px-2 border border-[#cfd6dc] bg-white outline-none">
                    {f.options.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input type="text" defaultValue={f.defaultValue} className="w-full h-8 px-2 border border-[#cfd6dc] outline-none" />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                const now = new Date()
                const stamp = `17/12/2026 ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
                setHistory([
                  { time: stamp, user: 'IT.ERP', status: 'Thành công', note: `Vừa thực hiện ${config.title.toLowerCase()} (demo)` },
                  ...history,
                ])
                onNotify(`Đã thực hiện "${config.title}" thành công (demo).`)
              }}
              className="h-9 px-5 bg-[#005e9c] hover:bg-[#004a7c] text-white text-[13px] font-medium cursor-pointer inline-flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              {config.ctaLabel}
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#dce1e6]">
          <div className="px-4 py-2 bg-[#f4f6f8] border-b border-[#e1e5ea] text-[13px] font-semibold text-[#005e9c]">
            Lịch sử thực hiện gần đây
          </div>
          <table className="w-full border-collapse text-[12.5px]">
            <thead className="bg-[#fafbfc] border-b border-[#e1e5ea]">
              <tr>
                <th className="py-2 px-3 text-left border-r border-[#ebeff3] w-44">Thời gian</th>
                <th className="py-2 px-3 text-left border-r border-[#ebeff3] w-32">Tài khoản</th>
                <th className="py-2 px-3 text-center border-r border-[#ebeff3] w-32">Trạng thái</th>
                <th className="py-2 px-3 text-left">Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={i} className="border-b border-[#eef0f2]">
                  <td className="py-2 px-3 border-r border-[#ebeff3]">{h.time}</td>
                  <td className="py-2 px-3 border-r border-[#ebeff3] font-medium">{h.user}</td>
                  <td className="py-2 px-3 border-r border-[#ebeff3] text-center text-[#2e7d32]">{h.status}</td>
                  <td className="py-2 px-3 text-[#555]">{h.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

import ProductionForm from './ProductionForm'
function InstantStock({ page }) {
  const [values, setValues] = useState({ma_kho: '', ma_vt: ''})
  const [lookup, setLookup] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [report, setReport] = useState(null)
  function change(key, value) {
    setReport(null)
    setValues(previous => ({...previous, [key]: value}))
    setMessage('')
  }
  async function calculate(event, page = 1) {
    event?.preventDefault()
    if (busy) return
    if (!values.ma_kho.trim()) return setMessage('Nhập mã kho.')
    setBusy(true)
    setMessage('')
    try {
      if (snapshotMode) {
        const data = await fetchStockReport({warehouse: values.ma_kho.trim(), product: values.ma_vt.trim(), page})
        setReport(data)
        if (!data.total) setMessage('Không có tồn khác 0 theo bộ lọc.')
        return
      }
      const {rows} = await fetchStockReport({warehouse: values.ma_kho, product: values.ma_vt})
      setMessage(rows.length ? `Sổ MES cục bộ có ${rows.length} dòng tồn kho.` : 'Sổ MES cục bộ chưa có giao dịch phù hợp.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }
  return <section className="min-h-[calc(100vh-45px)] bg-white text-[13px] text-[#333]">
    <SubHeaderBar title={page.label} actions={<div className="flex items-center gap-4 px-2 text-[#005e9c]">
      <button title="Làm mới" disabled={busy} onClick={() => {setReport(null); setValues({ma_kho:'',ma_vt:''}); setMessage('')}}><RefreshCw size={16}/></button>
      {[Plus, Copy, SquarePen, Upload, Trash2, Settings].map((Icon, index) =>
        <Icon key={index} size={16} aria-hidden="true" className={Icon === Trash2 ? 'text-red-500' : ''}/>)}
    </div>}/>
    <form onSubmit={calculate} className="mx-auto mt-2 w-[98%] border border-[#d5d5d5] lg:w-[66%]">
      <fieldset disabled={busy} className="grid gap-6 px-[38px] pt-4 pb-2.5 md:grid-cols-3">
        <label>Mã ĐVCS <span className="text-red-600">*</span>
          <input disabled value="001" className="block h-[27px] w-full border border-[#ccc] bg-[#eee] px-1"/>
        </label>
        {[['ma_kho','Mã kho'],['ma_vt','Mã vật tư']].map(([key,label]) =>
          <div key={key}><label htmlFor={key}>{label}{key === 'ma_kho' && <span className="text-red-600"> *</span>}</label>
            <div className="flex h-[27px] border border-[#ccc]">
              <input id={key} className="min-w-0 flex-1 px-1" required={key === 'ma_kho'} value={values[key]} onChange={e=>change(key,e.target.value)}/>
              <button type="button" title={'Chọn '+label} className="grid w-9 place-items-center border-l border-[#ccc] bg-[#eee]"
                onClick={()=>setLookup({key,label,value:values[key]})}><Search size={14}/></button>
            </div>
          </div>)}
      </fieldset>
      <footer className="flex items-center justify-end gap-3 border-t border-[#ccc] bg-[#e1edf9] p-[15px]">
        <span role="status">{message}</span>
        <button disabled={busy} className="h-[27px] bg-[#005e9c] px-3 text-white disabled:opacity-50" title={snapshotMode?'Tính thử, không ghi dữ liệu':'Tính trên sổ MES cục bộ'}>{busy ? 'Đang tính…' : snapshotMode ? 'Tính thử' : 'Thực hiện'}</button>
      </footer>
    </form>
    {snapshotMode && <div className="mx-auto my-4 w-[98%]">
      <p className="mb-2 text-slate-600">Tính thử theo sổ kho trên bản sao. Không cập nhật tồn kho đang lưu.</p>
      {report && <>
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#e1edf9] px-3 py-2">
          <div>Kỳ {report.start} – {report.through} · Bản sao {report.captured.slice(0,10)} · <b>{report.total} dòng</b> · <b className={report.changed ? 'text-amber-800' : 'text-green-800'}>{report.changed} chênh lệch</b></div>
          {report.total>report.size && <div className="flex items-center gap-3">
            <button disabled={busy || report.page===1} className="disabled:opacity-40" onClick={()=>calculate(null,report.page-1)}>Trang trước</button>
            {report.page} / {Math.ceil(report.total/report.size)}
            <button disabled={busy || report.page*report.size>=report.total} className="disabled:opacity-40" onClick={()=>calculate(null,report.page+1)}>Trang sau</button>
          </div>}
        </div>
        <div className="max-h-[58vh] overflow-auto border">
          <table className="w-full whitespace-nowrap">
            <thead className="sticky top-0 bg-[#005e9c] text-white"><tr>
              {['Mã vật tư','Lô','Serial','Vị trí','Đang lưu','Tính lại','Chênh lệch'].map((label,i)=>
                <th key={label} className={'p-2 '+(i<4?'text-left':'text-right')}>{label}</th>)}
            </tr></thead>
            <tbody>{report.rows.map((r,i)=><tr key={i} className={r.delta!=='0'?'bg-amber-50 text-amber-900':'even:bg-slate-50'}>
              {[r.ma_vt,r.lot,r.serial,r.location].map((x,j)=><td className="border-b p-2" key={j}>{x || '—'}</td>)}
              {[r.saved,r.calculated,r.delta].map((x,j)=><td className="border-b p-2 text-right tabular-nums" key={j}>{x.replace('.',',')}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
        <p className="mt-1 text-xs text-slate-600">Chênh lệch = Tính lại − Đang lưu. Ẩn dòng có cả hai số lượng bằng 0.</p>
      </>}
    </div>}
    {lookup && <Lookup field={lookup} close={()=>setLookup(null)} select={value=>{change(lookup.key,value);setLookup(null)}}/>}
  </section>
}

export default function ErpSubpage({ page }) {
  if(snapshotMode && ['/MES/Production','/IN/MesInventory'].includes(page.route))
    return <StandardPage page={{...page,kind:page.route.includes('/Vouchers/')?'voucher':'list'}}/>
  if (page.route === '/IN/List/INTonKhoTucThoi') return <InstantStock page={page}/>
  if (!snapshotMode && page.route === '/MF/Reports/MfBcCauTrucSP') return <BomComponentsReport />
  if (page.route === '/MES/PhanBoTGDung') return <StopLineAllocation />
  if (page.route === '/MES/Vouchers/CNKhuon') return <MoldSetupWorkspace mode="mold" />
  if (page.route === '/MES/Vouchers/CNSetupMay') return <MoldSetupWorkspace mode="setup" />
  if (page.route === '/MES/QC/OQC') return <QualityWorkspace kind='oqc' />
  if (page.route === '/MES/QC/GiaHanHSD') return <QualityWorkspace kind='expiry' />
  if (page.route==='/MES/ITG/DSTinhTrangMay') return <MachineStatus/>
  if (page.route==='/IN/Report/INBCTrangThaiKho') return <WarehouseStatus/>
  if (page.route==='/SO/Report/SOBKImportGia') return <PriceImportReport/>
  if (page.route === '/SO/ChiThiLoXuat' || (page.app === 'ERP' && page.kind === 'qr')) {
    return <ProductionForm page={page} />
  }
  return <StandardPage page={page} />
}

function StandardPage({ page }) {
  const fallbackConfig = useMemo(() => getPageConfig(page), [page])
  const [loadError,setLoadError]=useState('')
  const [liveData, setLiveData] = useState(null)
  const [toast, setToast] = useState('')
  const app = page.app || (page.route.startsWith('/MES') ? 'MES' : 'ERP')

  const loadLive = useCallback(
    async (opts = {}) => {
      try {
        const res = await fetchPageData({
          route: page.route,
          label: page.label,
          moduleCode: page.moduleCode,
          app,
          page: opts.page ?? 1,
          limit: 50,
          search: opts.search ?? '',
          filters: opts.filters ?? {},
        })
        if (res && res.found && (page.kind !== 'report' || res.kind === 'report') && (page.app !== 'ERP' || res.kind === page.kind)) {
          setLoadError('')
          setLiveData(res)
        } else {
          setLoadError('Màn hình này chưa có dữ liệu tương ứng trên erp_full.')
          setLiveData(null)
        }
      } catch (error) {
        setLoadError(error.message)
        setLiveData(null)
      }
    },
    [page.route, page.label, page.moduleCode, app]
  )

  useEffect(() => {
    setLiveData(null)
    if (snapshotMode || fallbackConfig.kind === 'list' || fallbackConfig.kind === 'voucher' || fallbackConfig.kind === 'report') {
      loadLive({ page: 1 })
    }
  }, [loadLive, fallbackConfig.kind])

  const config = useMemo(() => {
    if (!liveData || !liveData.found) return fallbackConfig
    if ((liveData.kind === 'list' || liveData.kind === 'voucher') && liveData.table && liveData.columns?.length) {
      const countDisplay =
        liveData.remoteApproxRows && liveData.remoteApproxRows > liveData.localTotal
          ? String(liveData.remoteApproxRows).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
          : String(liveData.localTotal ?? liveData.rows?.length ?? 0)
      return {
        ...fallbackConfig,
        kind: liveData.kind,
        title: liveData.title || fallbackConfig.title,
        totalCount: countDisplay,
        columns: liveData.columns,
        rows: liveData.rows || [],
      }
    }
    if (liveData.kind === 'report') {
      return {
        ...fallbackConfig,
        dbBacked: true,
        title: liveData.title || fallbackConfig.title,
        printTitle: liveData.printTitle || fallbackConfig.printTitle,
        filters: liveData.filters?.length ? liveData.filters.filter(f=>f.key!=='mau_bc') : fallbackConfig.filters,
        templateLabel: liveData.filters?.find(f=>f.key==='mau_bc')?.label,
        templates: liveData.templates,
        defaultTemplate: liveData.defaultTemplate,
        reportColumns: liveData.columns,
        showTitle: page.app === 'MES' ? mesTitleFields.has(page.route.split('/').pop())
          : !erpWithoutTitle.has(page.route.split('/').pop()),
      }
    }
    return fallbackConfig
  }, [fallbackConfig, liveData])

  if(snapshotMode && !liveData)return <p className="p-5">{loadError || 'Đang đọc erp_full…'}</p>

  return (
    <>
      {config.kind === 'report' ? (
        <ErpReportView page={page} config={config} onNotify={setToast} />
      ) : config.kind === 'qr' ? (
        <ErpQrView config={config} onNotify={setToast} />
      ) : config.kind === 'process' || config.kind === 'settings' ? (
        <ErpProcessView config={config} onNotify={setToast} />
      ) : (
        <ErpGridView
          page={page}
          config={config}
          onNotify={setToast}
          liveMeta={liveData?.table ? liveData : null}
          onReloadLive={loadLive}
        />
      )}
      <Toast message={toast} onClose={() => setToast('')} />
    </>
  )
}
