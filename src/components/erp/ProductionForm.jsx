import { businessDate } from '../../data/voucherPricing'
import { useState, useEffect } from 'react'
import { LocalQr, IndustrialLabelCard, printLocalLabel } from './LocalQr'
import { localRows, lookupCarton, generateLocalQr, splitLocalCarton, mergeLocalCartons, packLocalPallet, fetchChiThiLoXuatData, fetchChiThiLoXuatTonLo, saveChiThiLoXuat, snapshotMode } from '../../services/api'
import { ChevronUp, ChevronDown, RotateCw, Search, Printer, Trash2, Plus } from 'lucide-react'
import Lookup from './Lookup'
import { formatCellValue } from './gridFormat'

const packing = 'Mã khay|SL SP/Khay|SL khay/Thùng|Mã NVL|Trọng lượng thực|Trọng lượng tổng|Model|Ngày GH|Số PO'
const labelEnd = 'UL code|SL sheet|Cửa nhập|Ngày SX|HSD|SAI THÙNG|SAI SỐ LƯỢNG|SAI KHAY'
const carton = `Mã vật tư|Tên vật tư|Mã VT 2|ĐVT|Hệ số|Số lượng|Mã thùng|Số lượng quy cách|Mã KH|Tên KH|Mã lô|${packing}|Cav No|Die No.|Rev/His|${labelEnd}|Màu tem|Ghi chú`
const productStart = '#|delete|Mã vật tư *|Tên vật tư|Mã VT 2|ĐVT *|Hệ số|Bắt đầu từ|Số lượng *|Mã thùng'
const grids = {
  Materials: ['#|delete|Mã vật tư *|Tên vật tư|ĐVT *|Hệ số|Số lượng *|Số lượng quy cách *|Mã lô|Mã lô NCC|Mã NCC|Ngày SX|HSD|Người thực hiện|Máy|Website|Ghi chú|Tỷ lệ trộn|Trộn NC + TS|Trộn NC + TH|Tái sinh GATE|Tái sinh HÀNG|Máy xay chậm|Xả máy NC|Xả máy TS|Xả máy TR'],
  Products: [`${productStart}|Số lượng quy cách *|Mã lô|Màu tem|Die No.|Số cavity từ|Số cavity đến|Rev/His|Ghi chú|Mã khuôn|Mã KH|Tên KH|${packing}|${labelEnd}|Box No|Package Specification|RoHS label|Event|Sample|MP|Mold Change|Material Change|Process Change|Design Change`],
  Productss: [`${productStart}|Số lượng quy cách / túi *|Mã KH|Tên KH|Mã lô|${packing}|Số cavity từ|Số cavity đến|Die No.|Rev/His|${labelEnd}|Màu tem|Ghi chú`],
  SplitCarton: ['#|delete|' + carton.replace('Số lượng|', 'Số lượng *|').replace('quy cách|', 'quy cách *|')],
  MergeCartons: ['#|' + carton, '#|delete|' + carton],
  Pallets: ['#|delete|Mã VT|Tên VT|ĐVT|Hệ số|Số lượng|Mã lô', 'STT|ID Pallet|Ngày nhập|Mã vật tư|Tên vật tư|Số lượng|Mã lô|Trạng thái'],
  CartonInfo: ['#|ID tem|ID tem mới'],
  ChiThiLoXuat: ['STT|Ngày CT|Mã vật tư|Tên vật tư|ĐVT|Mã kho|Số lượng|SL đã chỉ thị lô|SL còn lại|Ngày GH|Giờ GH',
    '#|Mã vật tư|Mã lô *|Tồn|Số lượng *|Ngày nhập'],
}

function ProductionGrid({ layout, title, blankNumber, rows = [], onAdd, onChange, onRemove }) {
  const cols = layout.split('|')
  const editable = Boolean(onChange)
  return <div className="overflow-x-auto gf-scroll border-b border-[#ccc] min-h-32">
    <table aria-label={title} className="min-w-full border-collapse text-[13px]">
      <thead><tr className="bg-[#f4f4f4]">
        {cols.map((label,i) => <th key={i}
          className="whitespace-nowrap border border-[#ddd] px-3 py-2 font-semibold">
          {label === '#' && blankNumber ? null : label === 'delete'
            ? (onAdd ? <button type="button" title="Thêm dòng" onClick={onAdd} className="text-[#005e9c] cursor-pointer"><Plus size={15}/></button> : <Trash2 size={14} aria-label="Xóa"/>)
            : label.replace(/ \*$/, '')}
          {label.endsWith(' *') && <span className="text-red-600"> *</span>}
        </th>)}
      </tr></thead>
      <tbody>
        {rows.map((row, idx) => (
          <tr key={idx} className="border-b border-[#e5e8ec] hover:bg-[#f5f9fd]">
            {cols.map((raw, cIdx) => {
              const key = raw.replace(/ \*$/, '')
              if (!key) return <td key={cIdx} className="w-8 border border-[#ddd]" />
              if (key === '#'  || key === 'STT') return <td key={cIdx} className="border border-[#ddd] px-2 py-1 text-center text-[#555]">{idx + 1}</td>
              if (key === 'delete') return (
                <td key={cIdx} className="border border-[#ddd] px-2 py-1 text-center">
                  {onRemove && <button type="button" title="Xóa dòng" onClick={() => onRemove(idx)} className="text-red-600 cursor-pointer"><Trash2 size={14}/></button>}
                </td>
              )
              return (
                <td key={cIdx} className="border border-[#ddd] px-1 py-0.5 whitespace-nowrap">
                  {editable ? (
                    <input
                      aria-label={key}
                      className="w-full min-w-[90px] h-7 px-1 outline-none bg-transparent"
                      value={row[key] ?? ''}
                      onChange={e => onChange(idx, key, e.target.value)}
                    />
                  ) : (
                    <span className="px-1.5">{row[key] ?? ''}</span>
                  )}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
}

const layouts = {
  Materials: [['In tem', 'Loại NVL', 'Mã VT', 'Ngày in']],
  Products: [['In tem', 'Mã VT', 'Ngày in', 'Sửa số bắt đầu'], ['Quản lý mẫu in', 'Mã VT', 'Mẫu in']],
  Productss: [['In tem', 'Mã VT', 'Ngày in', 'Sửa số bắt đầu']],
  SplitCarton: [['Thông tin bổ sung', 'Loại thùng', 'Số lượng thùng', 'Serial thùng']],
  MergeCartons: [['Thông tin bổ sung', 'Loại thùng', 'Serial thùng']],
  Pallets: [['Đóng pallet', 'Số lượng thùng', 'Serial thùng'], ['Check serial thùng', 'Serial thùng']],
  CartonInfo: [['Thông tin truy xuất', 'Serial thùng']],
  ChiThiLoXuat: [['Điều kiện lọc', 'Từ ngày', 'Đến ngày', 'Số CT', 'Trạng thái', 'Mã vật tư', 'Khách hàng']],
}

export default function ProductionForm({page}) {
  const code = page.route.split('/').pop()
  const tabs = layouts[code]
  const [index, setIndex] = useState(0)
  const [collapsed, setCollapsed] = useState(false)
  const [values, setValues] = useState({})
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState(null)
  const [carton, setCarton] = useState(null)
  const [busy, setBusy] = useState(false)
  const [copies, setCopies] = useState(1)
  const [gridRows, setGridRows] = useState({})
  const [rawLotData, setRawLotData] = useState({ ct96: [], ct96lo: [] })
  const [suggestedLots, setSuggestedLots] = useState([])
  const [lookup, setLookup] = useState(null)
  const [section, ...fields] = tabs[index]
  const isLot = code === 'ChiThiLoXuat'
  const print = section === 'In tem'

  async function loadChiThiLo(filterVals) {
    setSuggestedLots([])
    setRawLotData({ ct96: [], ct96lo: [] })
    const from = filterVals['Từ ngày'] || '2026-01-01'
    const to = filterVals['Đến ngày'] || '2026-12-31'
    if (from && to && from > to) throw Error('Ngày kết thúc phải từ ngày bắt đầu trở đi.')
    if (snapshotMode) {
      const res = await fetchChiThiLoXuatData({
        dfrom: from,
        dto: to,
        cso_ct: filterVals['Số CT'] || '',
        cstatus: filterVals['Trạng thái'] || '1',
        cma_vt: filterVals['Mã vật tư'] || '',
        cma_kh: filterVals['Khách hàng'] || '',
      })
      const fOrders = res.ct96 || []
      const fLots = res.ct96lo || []
      setRawLotData({ ct96: fOrders, ct96lo: fLots })
      setGridRows({
        0: fOrders.map(r => ({
          'Ngày CT': formatCellValue(r.ngay_ct, { format: 'FORMAT_DATE_GRID' }),
          'Mã vật tư': r.ma_vt, 'Tên vật tư': r.ten_vt || '', 'ĐVT': r.dvt, 'Mã kho': r.ma_kho,
          'Số lượng': r.so_luong, 'SL đã chỉ thị lô': r.so_luong_da_lo ?? 0, 'SL còn lại': r.so_luong_cl ?? 0,
          'Ngày GH': formatCellValue(r.ngay_gh || r.ngay_gh_ph, { format: 'FORMAT_DATE_GRID' }), 'Giờ GH': r.gio_gh || r.gio_gh_ph || '',
        })),
        1: fLots.map(r => ({
          'Mã vật tư': r.ma_vt, 'Mã lô': r.ma_lo, 'Tồn': r.ton13 ?? 0, 'Số lượng': r.so_luong ?? 0,
          'Ngày nhập': formatCellValue(r.ngay_nhap, { format: 'FORMAT_DATE_GRID' }),
        })),
      })
      return setMessage(`Tìm thấy ${fOrders.length} dòng lệnh giao hàng chờ chỉ thị lô và ${fLots.length} dòng lô đã chỉ thị (so_chithiloxuat_getdata).`)
    }
    const [orders, lots, headers, materials] = await Promise.all(['ct96', 'ct96lo', 'ph96', 'dmvt'].map(t => localRows(t)))
    const key = v => String(v ?? '').trim().toLowerCase()
    const byId = new Map(headers.map(h => [key(h.stt_rec), h]))
    const bySku = new Map(materials.map(m => [key(m.ma_vt), m]))
    const matches = r => {
      const h = byId.get(key(r.stt_rec))
      const day = businessDate(r.ngay_ct || h?.ngay_ct)
      return (!from || day >= from) && (!to || (day && day <= to)) &&
        key(r.ma_vt).includes(key(filterVals['Mã vật tư'])) &&
        key(r.so_ct || h?.so_ct).includes(key(filterVals['Số CT'])) &&
        key(h?.ma_kh).includes(key(filterVals['Khách hàng'])) &&
        (!key(filterVals['Trạng thái']) || key(h?.status) === key(filterVals['Trạng thái']))
    }
    const fOrders = orders.filter(matches), fLots = lots.filter(matches)
    setGridRows({
      0: fOrders.map(r => ({
        'Ngày CT': formatCellValue(r.ngay_ct, { format: 'FORMAT_DATE_GRID' }),
        'Mã vật tư': r.ma_vt, 'Tên vật tư': bySku.get(key(r.ma_vt))?.ten_vt || '', 'ĐVT': r.dvt, 'Mã kho': r.ma_kho,
        'Số lượng': r.so_luong, 'SL đã chỉ thị lô': r.so_luong_da_lo ?? 0, 'SL còn lại': r.so_luong_cl ?? 0,
        'Ngày GH': formatCellValue(r.ngay_gh, { format: 'FORMAT_DATE_GRID' }), 'Giờ GH': r.gio_gh || '',
      })),
      1: fLots.map(r => ({
        'Mã vật tư': r.ma_vt, 'Mã lô': r.ma_lo, 'Tồn': r.ton13 ?? 0, 'Số lượng': r.so_luong ?? 0,
        'Ngày nhập': formatCellValue(r.ngay_nhap, { format: 'FORMAT_DATE_GRID' }),
      })),
    })
    return setMessage(`Tìm thấy ${fOrders.length} dòng lệnh giao hàng và ${fLots.length} dòng chỉ thị lô.`)
  }

  useEffect(() => {
    if (!isLot || !snapshotMode) return
    const defaults = { 'Từ ngày': '2026-01-01', 'Đến ngày': '2026-12-31', 'Trạng thái': '1' }
    setValues(defaults)
    setBusy(true)
    loadChiThiLo(defaults).catch(err => setMessage(err.message)).finally(() => setBusy(false))
  }, [isLot])

  async function suggestFifoLots() {
    if (!rawLotData.ct96.length || busy) return
    setBusy(true)
    try {
      setSuggestedLots([])
      const sample = rawLotData.ct96.slice(0, 20)
      const res = await fetchChiThiLoXuatTonLo({ ct96: sample, ct96lo: rawLotData.ct96lo })
      if (!res.ok) {
        setSuggestedLots([])
        setMessage(res.message || 'Không thể phân bổ lô FIFO (có lệnh giao sớm hơn chưa chỉ thị lô).')
      } else {
        setSuggestedLots(res.rows || [])
        setGridRows(prev => ({
          ...prev,
          1: res.rows.map(r => ({
            'Mã vật tư': r.ma_vt, 'Mã lô': r.ma_lo, 'Tồn': r.ton13 ?? 0, 'Số lượng': r.so_luong ?? 0,
            'Ngày nhập': formatCellValue(r.ngay_nhap, { format: 'FORMAT_DATE_GRID' }),
          })),
        }))
        setMessage(`Đã gợi ý phân bổ ${res.rows.length} dòng lô FIFO (so_chithiloxuat_get_tonlo).`)
      }
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function commitSuggestedLots() {
    if (!suggestedLots.length || busy) return
    setBusy(true)
    try {
      const res = await saveChiThiLoXuat({ allocations: suggestedLots })
      setSuggestedLots([])
      setMessage(`Đã lưu ${res.saved} dòng chỉ thị lô cho ${res.vouchers?.length || 0} lệnh giao hàng.`)
      await loadChiThiLo(values)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }
  function reset() {
    setSuggestedLots([])
    setRawLotData({ ct96: [], ct96lo: [] })
    setValues({})
    setCollapsed(false)
    setMessage('')
    setPreview(null)
    setCarton(null)
    setGridRows({})
  }
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    try { await performAction() } finally { setBusy(false) }
  }
  async function performAction() {
    setPreview(null)
    setCarton(null)
    if (print) {
      const sku = values['Mã VT']?.trim()
      if (!sku) return setMessage('Nhập mã vật tư.')
      try {
        const res = await generateLocalQr({ maVt: sku, ngayIn: values['Ngày in'] || '', copies: Number(copies), kind: code, quantity: Number(values.labelQty??1),maLo:values.labelLot||'',maKho:values.labelWarehouse||'' })
        const first = res.labels[0]
        setPreview({
          serial: first.serial,serials:res.labels.map(label=>label.serial),warehouse:values.labelWarehouse||'—',
          product: sku,
          productName: first.ten_vt || '',
          lot: first.ma_lo || '',
          qty: first.so_luong,
          uom: first.dvt || (code === 'Materials' ? 'KG' : 'PCS'),
          date: first.date,
          kind: code,
        })
        setGridRows(prev => ({
          ...prev,
          0: [...(prev[0] || []), ...res.labels.map(lbl => ({
            'Mã vật tư': lbl.ma_vt, 'Tên vật tư': lbl.ten_vt, 'ĐVT': lbl.dvt, 'Số lượng': lbl.so_luong,
            'Số lượng quy cách': lbl.so_luong, 'Mã lô': lbl.ma_lo, 'Ngày SX': lbl.date, 'Ghi chú': lbl.serial,
          }))],
        }))
        return setMessage(`Đã sinh ${res.labels.length} tem QR.`)
      } catch (error) {
        return setMessage(error.message)
      }
    }
    if (code === 'SplitCarton') {
      try {
        const res = await splitLocalCarton({ serial: values['Serial thùng'], splitCount: Number(values["Số lượng thùng"] || 2) })
        setGridRows({
          0: res.children.map(c => ({
            'Mã vật tư': c.ma_vt, 'Số lượng': c.so_luong, 'Số lượng quy cách': c.so_luong,
            'Ghi chú': `Tách từ ${res.parentSerial} → ${c.serial}`,
          })),
        })
        return setMessage(`Đã tách thùng ${res.parentSerial} thành ${res.children.length} thùng mới.`)
      } catch (error) {
        return setMessage(error.message)
      }
    }
    if (code === 'MergeCartons') {
      try {
        const serials = String(values['Serial thùng'] || '').split(/[,;\s]+/).filter(Boolean)
        const res = await mergeLocalCartons({ serials })
        setGridRows({
          0: res.sourceSerials.map(s => ({ 'Mã vật tư': res.ma_vt, 'Ghi chú': `Thùng nguồn: ${s}` })),
          1: [{ 'Mã vật tư': res.ma_vt, 'Số lượng': res.totalQty, 'Ghi chú': `Thùng gộp mới: ${res.mergedSerial}` }],
        })
        return setMessage(`Đã gộp ${res.sourceSerials.length} thùng thành ${res.mergedSerial} (tổng SL ${res.totalQty}).`)
      } catch (error) {
        return setMessage(error.message)
      }
    }
    if (code === 'Pallets' && section === 'Đóng pallet') {
      try {
        const serials = String(values['Serial thùng'] || '').split(/[,;\s]+/).filter(Boolean)
        if(values['Số lượng thùng'] && Number(values['Số lượng thùng'])!==new Set(serials).size)throw Error('Số serial không khớp số lượng thùng.')
        const res = await packLocalPallet({ serials })
        const item=res.items[0]
        setPreview({kind:'Pallets',serial:res.id_pallet,serials:[res.id_pallet],product:item.ma_vt,productName:item.ten_vt,qty:res.totalQty,lot:res.ma_lo,uom:item.dvt,date:res.date,warehouse:item.ma_kho})
        setGridRows(prev => ({
          ...prev,
          0: res.items.map(t=>({'Mã VT':t.ma_vt,'Mã vật tư':t.ma_vt,'Tên VT':t.ten_vt,'ĐVT':t.dvt,'Serial thùng':t.id_tem,'Số lượng':t.so_luong,'Mã lô':t.ma_lo})),
        }))
        return setMessage(`Đã đóng pallet ${res.id_pallet} (${res.cartons} thùng, tổng SL ${res.totalQty}).`)
      } catch (error) {
        return setMessage(error.message)
      }
    }
    if (code === 'CartonInfo' || section === 'Check serial thùng') {
      try {
        const data = await lookupCarton(values['Serial thùng'])
        setCarton(data)
        if (code === 'CartonInfo') {
          const histRows = (data.history || []).map(h => ({ 'ID tem': h.parent_serial, 'ID tem mới': `${h.child_serial} (${h.action})` }))
          setGridRows({
            0: histRows.length ? histRows : data.tag ? [{ 'ID tem': data.tag.id_tem, 'ID tem mới': data.tag.status || 'Đang tồn' }] : [],
          })
        }
        if (code === 'Pallets' && data.pallet) {
          setGridRows(prev => ({
            ...prev,
            1: [{
              'ID Pallet': data.pallet.id_pallet,
              'Ngày nhập': formatCellValue(data.pallet.ngay_sx, { format: 'FORMAT_DATE_GRID' }),
              'Mã vật tư': data.tag?.id_tem || '',
              'Số lượng': data.pallet.so_luong ?? '',
              'Mã lô': data.pallet.ma_lo || '',
              'Trạng thái': 'Đang tồn',
            }],
          }))
        }
        return setMessage(data.tag || data.pallet || data.history?.length ? 'Kết quả tra cứu' : 'Không tìm thấy seri trong bản sao.')
      } catch (error) {
        return setMessage(error.message)
      }
    }
    if (isLot) {
      setCollapsed(true)
      try {
        return await loadChiThiLo(values)
      } catch (error) {
        return setMessage(error.message)
      }
    }
    setMessage('Đã sẵn sàng nhập liệu trực tiếp trên lưới bên dưới (chế độ cục bộ).')
  }

  return <section className="min-h-[calc(100vh-45px)] bg-white text-[13px] text-[#333]">
    <header className="flex items-center justify-between h-[43px] bg-[#ddd] text-[#005e9c] px-2">
      <h1 className="text-base">{isLot ? page.label.toUpperCase() : 'THÊM MỚI : ' + page.label}</h1>
      <button title="Làm mới" className="p-2" onClick={reset}><RotateCw size={16}/></button>
    </header>
    <div className="flex items-center border-b border-[#ddd] text-[#005e9c]">
      {tabs.map(([name], i) => <button key={name} onClick={() => {setIndex(i);setCollapsed(false);setMessage('');setPreview(null);setCarton(null)}}
        className={'py-3 px-4 border-b-2 ' + (index === i ? 'border-[#005e9c] font-semibold' : 'border-transparent')}>{name}</button>)}
      <button className="ml-auto px-4" aria-label="Thu gọn" aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? <ChevronDown size={16}/> : <ChevronUp size={16}/>}
      </button>
    </div>
    <form hidden={collapsed} className="border-b border-[#ddd] bg-[#fafafa] p-4" onSubmit={submit}>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-3">
        {print&&<>
          <label>Số tem khác serial <input type="number" min="1" max="50" required className="border bg-white px-2 h-7" value={copies} onChange={e=>setCopies(e.target.value)}/></label>
          <label>SL mỗi tem <input type="number" min="0.0001" step="any" required className="border bg-white px-2 h-7" value={values.labelQty??1} onChange={e=>setValues({...values,labelQty:e.target.value})}/></label>
          <label>Mã lô <input className="border bg-white px-2 h-7" placeholder="Tự cấp theo ngày" value={values.labelLot??''} onChange={e=>setValues({...values,labelLot:e.target.value})}/></label>
          <label>Mã kho <input className="border bg-white px-2 h-7" value={values.labelWarehouse??''} onChange={e=>setValues({...values,labelWarehouse:e.target.value})}/></label>
        </>}
        {fields.map(field => {
          const type = /ngày/i.test(field) ? 'date' : field === 'Sửa số bắt đầu' ? 'checkbox' : field === 'Số lượng thùng' ? 'number' : 'text'
          const hasLookup = ['Mã VT', 'Mã vật tư', 'Khách hàng'].includes(field)
          return <label key={field} className="flex items-center gap-2">
            <span className="w-28 shrink-0">{field}</span>
            <span className="flex flex-1 min-w-0">
              <input type={type} min={type === 'number' ? 1 : undefined}
                className={type === 'checkbox' ? '' : 'min-w-0 flex-1 h-7 border border-[#ccc] bg-white px-2 focus:outline-[#005e9c]'}
                value={values[field] ?? ''} checked={type === 'checkbox' ? !!values[field] : undefined}
                onChange={e => setValues({...values,[field]: type === 'checkbox' ? e.target.checked : e.target.value})}/>
              {hasLookup && (
                <button type="button" title={'Chọn ' + field} onClick={() => setLookup({ key: field === 'Khách hàng' ? 'ma_kh' : 'ma_vt', label: field, fieldName: field, value: values[field] ?? '' })}
                  className="w-8 shrink-0 bg-[#eee] hover:bg-[#e3e7eb] border border-l-0 border-[#ccc] inline-flex items-center justify-center text-[#555] cursor-pointer">
                  <Search size={13}/>
                </button>
              )}
            </span>
          </label>
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button disabled={busy} className="flex items-center gap-2 bg-[#005e9c] text-white px-4 py-1.5 cursor-pointer">
          {print ? <Printer size={15}/> : <Search size={15}/>}
          {busy ? 'Đang xử lý…' : print ? 'Tạo tem và xem trước' : code === 'SplitCarton' ? 'Tách thùng' :
            code === 'MergeCartons' ? 'Gộp thùng' : section === 'Đóng pallet' ? 'Đóng pallet' : 'Tra cứu'}
        </button>
        {isLot && snapshotMode && (
          <>
            <button type="button" disabled={busy || !rawLotData.ct96.length} onClick={suggestFifoLots}
              className="flex items-center gap-2 border border-[#005e9c] bg-white text-[#005e9c] hover:bg-[#f0f6fb] px-3 py-1.5 disabled:opacity-50 cursor-pointer">
              Gợi ý phân bổ lô (FIFO)
            </button>
            <button type="button" disabled={busy || !suggestedLots.length} onClick={commitSuggestedLots}
              className="flex items-center gap-2 bg-[#2e7d32] hover:bg-[#256628] text-white px-3 py-1.5 disabled:opacity-50 cursor-pointer">
              Lưu chỉ thị lô ({suggestedLots.length})
            </button>
          </>
        )}
      </div>
    </form>
    {grids[code]?.map((layout, position) => {
      if (code === 'Products' && index !== 0) return null
      const canEdit = layout.includes('|delete|')
      return <ProductionGrid
        key={layout}
        title={page.label + ' · ' + (position + 1)}
        blankNumber={code !== 'Pallets' && code !== 'CartonInfo' && !isLot}
        layout={isLot ? (position === 0 ? '|'+layout : layout.replace('#|','#||')) : layout}
        rows={gridRows[position] || []}
        onAdd={canEdit ? () => setGridRows(prev => ({ ...prev, [position]: [...(prev[position] || []), {}] })) : undefined}
        onChange={canEdit ? (rowIdx, colKey, val) => setGridRows(prev => ({
          ...prev,
          [position]: (prev[position] || []).map((r, i) => i === rowIdx ? { ...r, [colKey]: val } : r),
        })) : undefined}
        onRemove={canEdit ? (rowIdx) => setGridRows(prev => ({
          ...prev,
          [position]: (prev[position] || []).filter((_, i) => i !== rowIdx),
        })) : undefined}
      />
    })}
    {lookup && <Lookup field={lookup} close={() => setLookup(null)} select={v => { setValues(prev => ({ ...prev, [lookup.fieldName]: v })); setLookup(null) }} />}
    {message && <div role="status" className="p-6 text-[#526575] flex flex-col items-center gap-3">
      {preview && (
        <div className="flex flex-col items-center gap-2.5 w-full max-w-[460px]">
          <IndustrialLabelCard {...preview} />
          <div className="flex items-center gap-2 text-[12.5px] text-[#333]">
            <span>{preview.serials.length} tem khác serial</span>
            <button type="button" className="h-7 bg-[#005e9c] hover:bg-[#004a7c] px-3 text-white inline-flex items-center gap-1.5 cursor-pointer" onClick={()=>printLocalLabel(preview).catch(error=>setMessage(error.message))}>
              <Printer size={13}/> In tem chuẩn công nghiệp
            </button>
          </div>
        </div>
      )}
      {carton?.tag && <div className="mb-2">Seri {carton.tag.id_tem} · Kho {carton.tag.ma_kho || '—'} · Vị trí {carton.tag.ma_vi_tri || '—'} · Thùng {carton.tag.box_no ?? '—'}</div>}
      {carton?.pallet && <div>Pallet {carton.pallet.id_pallet} · Lô {carton.pallet.ma_lo || '—'}</div>}
      {message}
    </div>}
  </section>
}
