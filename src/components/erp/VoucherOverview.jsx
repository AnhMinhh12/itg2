import { voucherReferences } from './voucherReferences.mjs'
import {snapshotMode, hasUiPermission} from '../../services/api'
import {useState, useEffect} from 'react'
import {FileSpreadsheet, Search, Save, FilePlus, Plus, SquarePen, X, ChevronUp, ChevronDown, Trash2, Download, Printer, Copy, CheckCircle2, FileDown, ArrowRight, ExternalLink} from 'lucide-react'
import {readVoucher, saveVoucher, itemBalances, localRows} from '../../services/api'
import {evaluateSampleRow,sampleConclusion} from '../../data/qualitySamples'
import Lookup from './Lookup'
import { businessDate, priceLine, orderSummary, orderAdjustments } from '../../data/voucherPricing'
import { indexBalances, soleStockWarehouse, openingBalance, copyVoucherDraft, voucherPayload, filterReferences } from '../../data/voucherDraft'
import ImportDialog from './ImportDialog'
import DateInput from './DateInput'
import {voucherTabs, voucherColumns} from '../../data/voucherLayouts'
import {voucherHeaders} from '../../data/voucherHeaders'
import {byParent} from '../../data/overview'
import {printVoucherDocument} from './voucherPrint'
import {
  isCheckboxColumn,
  isDateColumn,
  isNumericColumn,
  isTruthyFlag,
  formatSpacedNumber,
  computeFrozenOffsets,
  buildHeaderGroups,
} from './gridFormat'

const refSources = {
  SO1: { table: 'ph61', sourceRoute: '/SO/SQ1', label: 'Phiếu báo giá (SQ1)', targetKey: 'so_ct_so1_goc', refCol: 'stt_rec_sq1', lnCol: 'ln_sq1' },
  TO2: { table: 'ph64', sourceRoute: '/SO/SO1', label: 'Đơn hàng bán (SO1)', targetKey: 'so_dh', refCol: 'stt_rec_so1', lnCol: 'ln_so1' },
  HDA: { table: 'ph96', sourceRoute: '/SO/TO2', label: 'Lệnh giao hàng (TO2)', targetKey: 'so_dh', refCol: 'stt_rec_to2', lnCol: 'ln_to2' },
  DX2: { table: 'ph96', sourceRoute: '/SO/TO2', label: 'Lệnh giao hàng (TO2)', targetKey: 'so_dh', refCol: 'stt_rec_to2', lnCol: 'ln_to2' },
  HDF: { table: 'ph81', sourceRoute: '/SO/HDA', label: 'Phiếu xuất kho bán hàng (HDA)', targetKey: 'so_ct_hda', refCol: 'stt_rec_hda', lnCol: 'ln_hda' },
  PO1: { table: 'ph91', sourceRoute: '/PO/PR0', label: 'Phiếu yêu cầu mua hàng (PR0)', targetKey: 'so_ct_po1_goc', refCol: 'stt_rec_pr0', lnCol: 'ln_pr0' },
  YCN: { table: 'ph94', sourceRoute: '/PO/PO1', label: 'Đơn hàng mua (PO1)', targetKey: 'so_dh', refCol: 'stt_rec_po1', lnCol: 'ln_po1' },
  PR1: { table: 'ph94', sourceRoute: '/PO/PO1', label: 'Đơn hàng mua (PO1)', targetKey: 'so_hd', refCol: 'stt_rec_po1', lnCol: 'ln_po1' },
  PXC: { table: 'ph77', sourceRoute: '/PO/PR1', label: 'Phiếu nhập mua (PR1)', targetKey: 'dien_giai', refCol: 'stt_rec_pr1', lnCol: 'ln_pr1' },
  PND: { table: 'phdnv', sourceRoute: '/IN/DNV', label: 'Phiếu yêu cầu nhập kho (DNV)', targetKey: 'dien_giai', refCol: 'stt_rec_dnv', lnCol: 'ln_dnv' },
  PXA: { table: 'phdxnvl', sourceRoute: '/IN/DXV', label: 'Phiếu yêu cầu xuất kho (DXV)', targetKey: 'dien_giai', refCol: 'stt_rec_dxv', lnCol: 'ln_dxv' },
}

const invoiceFields = [
  ['ma_kh2', 'Khách hàng (HĐ)', 1], ['ong_ba2', 'Người liên lạc', 1], ['ma_so_thue2', 'Mã số thuế', 1],
  ['dia_chi2', 'Địa chỉ xuất HĐ', 0], ['ma_tt', 'Mã thanh toán', 1], ['ma_httt', 'Hình thức thanh toán', 1],
  ['cang_di', 'Cảng bốc hàng', 1], ['cang_den', 'Cảng dỡ hàng', 1], ['ma_vc', 'Hình thức vận chuyển', 1],
  ['ma_dkthuongmai', 'Điều kiện thương mại', 1], ['ngay_tt', 'Ngày hết hạn TT', 1], ['pt_tt_ck', '% Chiết khấu TT', 1],
]
const paymentFields = [
  ['ma_tt', 'Mã thanh toán', 1], ['ma_httt', 'Hình thức thanh toán', 1], ['ngay_tt', 'Ngày hết hạn TT', 1],
  ['ma_dkthuongmai', 'Điều kiện thương mại', 1], ['ma_vc', 'Hình thức vận chuyển', 1], ['ngay_hl', 'Ngày hiệu lực', 1],
  ['payment_term', 'Điều khoản thanh toán', 0], ['leadtime_condition', 'Điều kiện giao hàng (Leadtime)', 0], ['other_condition', 'Điều kiện khác', 0],
]
const detailLookupKeys = new Set(['ma_vt', 'ma_sp', 'ma_kho', 'ma_lo', 'ma_vi_tri', 'ma_loi', 'ma_cp', 'ma_khuon', 'dvt', 'ma_thue', 'ma_cong_doan'])
const basic = ['Mã vật tư','Tên vật tư','ĐVT','Mã kho','Số lượng','Đơn giá','Thành tiền','Ghi chú']
const grids = {
  'Chi tiết lịch giao hàng':['Mã vật tư','Tên vật tư','ĐVT','Ngày YC GH','Ngày GH','Số lượng','Số PO','Hàng KM','Ghi chú','SL đã giao','Ngày xuất kho','Ngày cập nhật','Giờ cập nhật'],
  'Chiết khấu':['Mã loại CK','Tên loại CK','% CK','Tiền CK','TK CK'],
  'Chi phí':['Mã chi phí','Tên chi phí','Số tiền','Ghi chú'],
  'Chỉ thị lô xuất':['Mã vật tư','Mã kho','Mã lô','Số lượng'],
  'Vật tư đóng gói':['Mã vật tư','Tên vật tư','ĐVT','Số lượng'],
  'Quy trình nghiệp vụ':['Số CT','Ngày CT','Mã khách','Tên khách hàng','Giao dịch'],
  'Chi tiết kiểm kê':['Mã vật tư','ĐVT','Mã kho','Mã lô','Vị trí','Tồn sổ sách','Số lượng','Chênh lệch','Ghi chú'],
  'Chi tiết tạm dừng':['Giờ bắt đầu','Giờ kết thúc','Mã lỗi','Nguyên nhân','Ghi chú'],
  'Chi tiết setup':['Mã chỉ tiêu','Giá trị chuẩn','Giá trị thực tế','Đánh giá','Ghi chú'],
  'NVL setup':['Mã NVL','Tên NVL','ĐVT','Số lượng','Mã lô','Ghi chú'],
  'Tạm dừng':['Giờ bắt đầu','Giờ kết thúc','Lý do','Ghi chú'],
  'Chi tiết kiểm tra':['Mã chỉ tiêu','Đơn vị đo','Dụng cụ đo','Giá trị chuẩn','Giá trị đo','Kết quả','Ghi chú'],
  'Chi tiết lỗi':['Mã lỗi','Tên lỗi','Số lượng','Ghi chú'],
  'Danh sách lỗi':['Mã lỗi','Tên lỗi','SL lỗi','Nguyên nhân','Đối sách'],
  'Danh sách lô':['Mã lô','Mã vật tư','Số lượng','Kết quả','Ghi chú'],
  'Ghi chú':['Nội dung','Người ghi','Ngày giờ'],
}
const orderColumns = ['Mã vật tư','Tên vật tư','ĐVT','Hệ số','Hàng KM','Mã kho','Tồn','Số lượng revise','Số lượng','Giá chuẩn','Giá bán','Giá chênh lệch']
const transactions = {
  SO1: [['1','Đơn hàng -> Lệnh giao hàng'],['2','Đơn hàng -> Phiếu xuất kho giao hàng'],['3','Đơn hàng -> Phiếu xuất điều chuyển'],['10','Giao bù hàng thiếu']],
  PO1: [['1','Đơn hàng mua trong nước'],['2','Đơn hàng mua nhập khẩu']],
}
const categories = [['1','PO'],['2','AO'],['3','PO Survey'],['4','Event']]
const statusOptions = [
  ['0', '0 - Lập chứng từ'],
  ['1', '1 - Chờ duyệt'],
  ['2', '2 - Duyệt'],
  ['11', '11 - Chờ duyệt'],
  ['12', '12 - Duyệt'],
  ['13', '13 - Duyệt'],
  ['14', '14 - Hoàn thành'],
  ['15', '15 - Hoàn thành'],
  ['3', '3 - Hoàn thành'],
  ['4', '4 - Đóng / Hủy'],
  ['5', '5 - Đóng'],
]
const statusDisplayNames = {
  '0': 'Lập chứng từ',
  '1': 'Chờ duyệt',
  '2': 'Duyệt',
  '11': 'Chờ duyệt',
  '12': 'Duyệt',
  '13': 'Duyệt',
  '14': 'Hoàn thành',
  '15': 'Hoàn thành',
  '3': 'Hoàn thành',
  '4': 'Đóng / Hủy',
  '5': 'Đóng',
}
const getStatusLabel = (status) => {
  const s = String(status ?? '').trim()
  return statusDisplayNames[s] || s || 'Chưa rõ'
}
const currencyOptions = ['VND', 'USD', 'JPY', 'EUR', 'CNY']
const formatGridNumber = (value, col, isVnd = true) => {
  if (value === null || value === undefined || value === '') return ''
  const num = Number(value)
  if (!Number.isFinite(num)) return String(value)
  const fmt = col?.format || ''
  const key = (col?.key || '').toLowerCase()
  if (fmt === 'FORMAT_SL' || /^so_luong|ton13?$|^ton$/i.test(key)) return formatSpacedNumber(num, 4, true)
  if (fmt === 'FORMAT_TY_GIA' || key === 'ty_gia') return formatSpacedNumber(num, 5, true)
  if (fmt === 'FORMAT_TIEN' || (!isVnd && false) || /^(tien2?|t_tien|ck|thue)$/i.test(key)) return formatSpacedNumber(num, 0)
  if (fmt === 'FORMAT_TIEN_NT' || /_nt2?$/.test(key)) return formatSpacedNumber(num, isVnd ? 0 : 2)
  if (fmt === 'FORMAT_GIA' || fmt === 'FORMAT_GIA_NT' || /^gia/.test(key)) return formatSpacedNumber(num, 5, false)
  if (fmt === 'FORMAT_HESO' || key === 'he_so') return formatSpacedNumber(num, 2, true)
  return formatSpacedNumber(num, 4, false)
}
const tabs = (items,current,select) => items.map(t=><button key={t} onClick={()=>select(t)}
  className={'px-3 py-2 text-[#005e9c] border-r border-gray-200 cursor-pointer '+(current===t?'font-semibold bg-[#e8e8e8]':'hover:bg-[#edf5fc]')}>{t}</button>)

// Map raw DB detail fields into target voucher visible columns
function mapRawDetailToTargetRow(raw, visibleCols, vtMap, stockMap, defaultKho = '') {
  const code = String(raw.ma_vt || raw.ma_sp || raw.product_code || raw.material_code || '').trim()
  const vt = vtMap[code] || {}
  const qty = raw.so_luong ?? raw.so_luong_yc ?? raw.so_luong_qd ?? raw.sl_nhap ?? raw.sl_xuat ?? ''
  const price = raw.gia_nt2 ?? raw.gia_mua_nt ?? raw.gia2 ?? raw.gia_nt ?? raw.gia ?? raw.gia0 ?? raw.don_gia1 ?? ''
  const amount = raw.tien_nt2 ?? raw.tien_mua_nt ?? raw.tien2 ?? raw.tien_nt ?? raw.tien ?? (Number(qty) && Number(price) ? Math.round(Number(qty) * Number(price) * 100) / 100 : '')
  const kho = String(raw.ma_kho || defaultKho || (visibleCols.some(c=>c.key==='ma_kho') ? soleStockWarehouse(stockMap,code) : '')).trim()
  const row = {}
  for (const col of visibleCols) {
    const k = (col.key || '').toLowerCase()
    const lbl = col.label
    if (raw[col.key] !== undefined && raw[col.key] !== null && raw[col.key] !== '') {
      row[lbl] = String(raw[col.key])
      continue
    }
    if (k === 'ma_vt' || k === 'ma_sp' || /^mã (vật tư|vt|hàng|sản phẩm)/i.test(lbl)) row[lbl] = code
    else if (k === 'ten_vt' || k === 'ten_sp' || /^tên (vật tư|vt|hàng|sản phẩm)/i.test(lbl)) row[lbl] = raw.ten_vt || vt.ten_vt || ''
    else if (k === 'dvt' || k === 'dvt1' || /^đvt/i.test(lbl)) row[lbl] = raw.dvt || raw.dvt1 || vt.dvt || ''
    else if (k === 'he_so' || /^hệ số$/i.test(lbl)) row[lbl] = String(raw.he_so ?? 1)
    else if (k === 'ma_kho' || /^mã kho/i.test(lbl)) row[lbl] = kho
    else if (k === 'ton13' || k === 'ton' || /^tồn/i.test(lbl)) row[lbl] = openingBalance(stockMap, code, kho)
    else if (k === 'so_luong_yc' || k === 'so_luong' || k === 'so_luong_qd' || /^số lượng( \(quy đổi\))?$/i.test(lbl)) row[lbl] = String(qty)
    else if (k === 'gia' || k === 'gia_nt2' || k === 'gia_nt' || /^(đơn giá|giá bán|giá mua)$/i.test(lbl)) row[lbl] = price !== '' ? String(price) : ''
    else if (k === 'tien_mua_nt' || k === 'tien' || k === 'tien_nt2' || k === 'tien_nt' || /^thành tiền/i.test(lbl)) row[lbl] = amount !== '' ? String(amount) : ''
    else if (k === 'dien_giai' || k === 'ghi_chu' || /ghi chú/i.test(lbl)) row[lbl] = raw.ghi_chu || raw.dien_giai || ''
  }
  return row
}

export default function VoucherOverview({view,id,initialMode,navigate}) {
  const [tab,setTab]=useState(view.tabs[0])
  const [sub,setSub]=useState(view.details[0])
  const [manualPrice,setManualPrice]=useState(false)
  const [editing,setEditing]=useState(()=>!id || initialMode==='edit')
  const [focusedCell,setFocusedCell]=useState(null)
  const [fold,setFold]=useState(false)
  const [data,setData]=useState(null)
  const [dirty,setDirty]=useState(false)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [lookup,setLookup]=useState(null)
  const [importing,setImporting]=useState(false)
  const [refPicker,setRefPicker]=useState(null)
  const matches = refPicker ? filterReferences(refPicker.rows, refPicker.query) : []
  const [notice,setNotice]=useState('')
  const [vtCatalog,setVtCatalog]=useState({})
  const [stockCatalog,setStockCatalog]=useState(()=>new Map())
  const [khCatalog,setKhCatalog]=useState({})
  const [prices,setPrices]=useState(null)
  const priced = ['SO1','PO1'].includes(view.code)
  useEffect(()=>{
    let active=true
    setPrices(null)
    if (priced && !snapshotMode) {
      const sale = view.code==='SO1'
      Promise.all([localRows(sale?'dmbanggiact':'dmgiamuact'), sale?localRows('dmbanggia'):[],localRows('dmthue'),localRows('dmmack')])
        .then(([rows,headers,taxes,discounts])=>{if(active)setPrices({rows,headers,taxes,discounts,code:view.code})})
        .catch(()=>{if(active)setError('Không tải được bảng giá. Vui lòng kiểm tra đơn giá nhập tay.')})
    }
    return ()=>{active=false}
  },[view.code,priced])

  const refSpecs = view.code === 'PR1'
    ? [refSources.PR1, { table: 'phycn', sourceRoute: '/PO/YCN', label: 'Yêu cầu nhập hàng (YCN)', refCol: 'stt_rec_ycn', lnCol: 'ln_ycn' }]
    : [refSources[view.code]].filter(Boolean)
  const route=view.parent.route

  const newOrder = record => {
    if (!priced) return record
    const today = businessDate(new Date().toISOString())
    return {...record, fields:{ma_dvcs:'001',ngay_ct:today,ngay_lct:today,status:'1',ma_gd:'1',
      ...(view.code==='PO1'?{ma_nt:'VND',ty_gia:1}:{ty_gia:0,phan_loai:'1',loai_ban:'1'}), ...record.fields}}
  }
  const [numberHint,setNumberHint]=useState('')
  const branch=data?.fields?.ma_dvcs
  const date=data?.fields?.ngay_ct
  const draftOrder=priced && (!id || data?.copied)
  useEffect(()=>{
    setNumberHint('')
    if (!draftOrder || !branch || !date) return
    let active=true
    const timer=setTimeout(()=>readVoucher(route,null,{branch,date}).then(result=>{
      if(active)setNumberHint(result.nextNumber || '')
    }).catch(()=>{}),200)
    return ()=>{active=false;clearTimeout(timer)}
  },[draftOrder,route,branch,date,data?.grids])
  useEffect(()=>{
    let active=true
    setError('')
    setNotice('')
    setEditing(!id || initialMode==='edit')
    readVoucher(route,id).then(r=>{if(active){setData(id?r:newOrder(r));setDirty(false)}}).catch(e=>{if(active)setError(e.message)})
    return ()=>{active=false}
  },[route,id,initialMode])

  // Cache master catalogs (dmvt, cdvt, dmkh) for instant auto-fill when picking SKU or Customer
  useEffect(()=>{
    let active=true
    if(snapshotMode)return
    Promise.all([
      localRows('dmvt').catch(()=>[]),
      itemBalances().catch(()=>localRows('cdvt').catch(()=>[])),
      localRows('dmkh').catch(()=>[]),
    ]).then(([vts, stocks, khs]) => {
      if (!active) return
      const vMap = {}
      for (const v of vts) if (v.ma_vt) vMap[String(v.ma_vt).trim()] = v
      const sMap = indexBalances(stocks)
      const kMap = {}
      for (const k of khs) if (k.ma_kh) kMap[String(k.ma_kh).trim()] = k
      setVtCatalog(vMap)
      setStockCatalog(sMap)
      setKhCatalog(kMap)
    })
    return ()=>{active=false}
  },[])

  const close=()=>{if(viewing || !dirty || window.confirm('Thông tin chưa được lưu, bạn có muốn đóng?')) navigate(route)}
  if(!data)return <div className="p-5">{error || 'Đang tải…'} <button onClick={close}>Đóng</button></div>
  const viewing = Boolean(id) && !data.copied && !editing
  const {fields,lines,columns}=data
  const isVnd = !fields.ma_nt || String(fields.ma_nt).trim().toUpperCase() === 'VND'
  const main=tab===view.tabs[0]
  const process=tab==='Quy trình nghiệp vụ'
  const section=process?tab:sub
  const details = voucherTabs(view)
  const current = details.find(item => item.section === section)
  const attachment = current?.attachment || section.startsWith('File')
  const schema = data.grids?.[current?.gridIndex]
  const fallback = grids[section] || (section.startsWith('Lịch nhận')?['Mã vật tư','Ngày nhận','Số lượng','Ghi chú']:view.code==='SO1'?orderColumns:basic)
  const visible = schema?.cols.length ? voucherColumns(schema) : fallback.map(label => ({label, width: 112}))
  const cols = visible.map(column => column.label)
  const detailFrozen = computeFrozenOffsets(visible, 48)
  const detailGroups = buildHeaderGroups(visible)
  const activeLineKey = lines[section] ? section : (schema?.grid && lines[schema.grid] ? schema.grid : section)
  const rows = lines[activeLineKey] || []
  const qualityGrid=['IQC','PQC'].includes(view.code) && section===view.details[0]
  const pricingGrid = priced && section===view.details[0]
  const orderGrid=data.grids?.[0]
  const orderRows = lines[view.details[0]] ?? lines[orderGrid?.grid] ?? []
  const orderCols = orderGrid ? voucherColumns(orderGrid) : visible
  const baseOrder=priced?orderSummary(view.code,fields,orderRows,orderCols):null
  const adjusted=priced?orderAdjustments(fields,lines,data.grids,baseOrder.amount-baseOrder.items):null
  const summary=priced?orderSummary(view.code,adjusted.header,orderRows,orderCols):null
  const displayRows = pricingGrid && !rows.length ? [{}] : adjusted?.lines[activeLineKey]??rows
  const catalog = prices?.code===view.code ? prices : {rows:[],headers:[]}
  const refreshPrices = (header, source=lines) => {
    const grid = data.grids?.[0]
    const key = source[view.details[0]] ? view.details[0] : grid?.grid
    if (!priced || !grid || !source[key]) return source
    const columns = voucherColumns(grid)
    return {...source,[key]:source[key].map(row=>priceLine(view.code,header,row,columns,catalog))}
  }

  const update=patch=>{setDirty(true);setData({...data,...patch})}

  // Auto-fill item name, UOM, stock, warehouse, and recalculate line amount
  const enrichItemRow = (row, changedColKey, newVal) => {
    const nextRow = { ...row }
    if (changedColKey==='pt_ck' && !String(newVal??'').trim()) {
      for (const c of visible) if (['tien_ck_nt','tien_ck','ck_nt','ck'].includes(c.key)) nextRow[c.label]=''
    }

    const itemChanged = ['ma_vt','ma_sp'].includes(changedColKey)
    if (itemChanged || changedColKey === 'ma_kho') {
      const itemCol = visible.find(c => ['ma_vt','ma_sp'].includes(c.key))
      const khoCol = visible.find(c => c.key === 'ma_kho')
      const sku = String((itemChanged ? newVal : row[itemCol?.label]) ?? '').trim()
      const vt = vtCatalog[sku]
      const kho = String((khoCol ? row[khoCol.label] : fields.ma_kho) || (itemChanged ? fields.ma_kho : '') || '').trim()
        || (itemChanged && khoCol ? soleStockWarehouse(stockCatalog,sku) : '')
      if (khoCol && itemChanged) nextRow[khoCol.label] = kho
      for (const {key, label} of visible) {
        if (['ton13','ton'].includes(key) || /^tồn$/i.test(label)) {
          nextRow[label] = openingBalance(stockCatalog, sku, kho)
        }
        if (!itemChanged) continue
        if (['ten_vt','ten_sp'].includes(key) || /^tên (vật tư|vt|hàng|sản phẩm)/i.test(label)) nextRow[label] = vt?.ten_vt || ''
        else if (['dvt','dvt1'].includes(key) || /^đvt$/i.test(label)) nextRow[label] = vt?.dvt || ''
        else if (key === 'he_so') nextRow[label] = vt ? '1' : ''
      }
    }
    if (pricingGrid) return priceLine(view.code,fields,nextRow,visible,catalog,changedColKey)
    const qtyCol = visible.find(c => ['so_luong','so_luong_qd'].includes(c.key) || /^số lượng( \(quy đổi\))?$/i.test(c.label))
    const priceCol = visible.find(c => ['gia','gia_nt2','gia_nt','gia0'].includes(c.key) || /^(đơn giá|giá bán|giá mua)$/i.test(c.label))
    const amtCol = visible.find(c => ['tien','tien_nt2','tien_nt','tien0'].includes(c.key) || /^thành tiền$/i.test(c.label))
    if (priceCol && amtCol && [priceCol.key,qtyCol?.key].includes(changedColKey) && changedColKey && !String(newVal ?? '').trim()) {
      nextRow[amtCol.label] = ''
      return nextRow
    }
    const qty = Number(qtyCol ? nextRow[qtyCol.label] : nextRow['Số lượng'])
    const price = Number(priceCol ? nextRow[priceCol.label] : (nextRow['Đơn giá'] ?? nextRow['Giá bán']))
    if (amtCol && Number.isFinite(qty) && Number.isFinite(price) && (nextRow[priceCol?.label] != null && nextRow[priceCol?.label] !== '')) {
      nextRow[amtCol.label] = String(Math.round(qty * price * 100) / 100)
    }
    return nextRow
  }

  const applySamples=(next,header=fields)=>{
    const checked=next.map(r=>evaluateSampleRow(r,visible,header.so_luong_mau))
    const result=visible.find(c=>c.key==='ket_qua')?.label
    update({lines:{...lines,[activeLineKey]:checked},fields:{...header,ket_qua:sampleConclusion(checked.map(r=>r[result]))}})
  }
  async function loadQualitySpecs(){
    const sku=String(fields.ma_vt||fields.ma_sp||'').trim()
    if(!sku)return setError('Chọn vật tư hoặc sản phẩm trước khi nạp chỉ tiêu.')
    if(rows.length&&!window.confirm('Thay các dòng kiểm tra hiện tại bằng chỉ tiêu trong danh mục?'))return
    setBusy(true)
    setError('')
    try {
      const specs=(await localRows('qcdmvtct',{ma_vt:sku})).filter(s=>String(s.ma_vt).trim()===sku &&
        (!fields.ma_cong_doan||String(s.step_code).trim()===String(fields.ma_cong_doan).trim()) &&
        (!fields.bai_kiem_tra||String(s.ma_nh_chi_tieu).trim()===String(fields.bai_kiem_tra).trim()))
      if(!specs.length)throw Error('Không có chỉ tiêu phù hợp với mã hàng và công đoạn trong bản mẫu.')
      if(new Set(specs.map(s=>JSON.stringify([s.step_code,s.ma_nh_chi_tieu]))).size>1)throw Error('Có nhiều bộ chỉ tiêu. Nhập bài kiểm tra hoặc công đoạn cụ thể.')
      const next=specs.map(s=>Object.fromEntries(visible.map(c=>[c.label,s[c.key]??(c.key==='ten_dvdl'?s.ma_dvdl:'')])))
      applySamples(next,{...fields,bai_kiem_tra:specs[0].ma_nh_chi_tieu})
      setNotice('Đã nạp '+next.length+' chỉ tiêu. Nhập giá trị mẫu để đánh giá.')
    }catch(err){setError(err.message)}finally{setBusy(false)}
  }
  const putRows = next => {
    if(qualityGrid)return applySamples(next)
    const recalc = next.map(r => enrichItemRow(r))
    update({ lines: { ...lines, [activeLineKey]: recalc } })
  }

  const updateHeaderField = (key, val) => {
    const nextFields = { ...fields, [key]: val }
    if (key === 'ma_kh' || key === 'ma_ncc') {
      const previous = khCatalog[String(fields[key] || '').trim()] || {}
      const partner = khCatalog[String(val || '').trim()] || {}
      for (const name of ['ten_kh','dia_chi','ong_ba','dien_thoai','ma_so_thue2']) {
        const source = name === 'ma_so_thue2' ? 'ma_so_thue' : name
        if (!fields[name] || String(fields[name]).trim() === String(previous[source] ?? '').trim()) {
          nextFields[name] = partner[source] ?? ''
        }
      }
    }
    if(qualityGrid && key==='so_luong_mau' && rows.length)return applySamples(rows,nextFields)
    const affectsPrice = ['ma_kh','ma_dvcs','ngay_ct','ma_nt','ma_dkthuongmai','ma_bang_gia','ty_gia','loai_ban','cach_tinh_thue'].includes(key)
    update({ fields: nextFields, lines: affectsPrice ? refreshPrices(nextFields) : lines })
  }

  const input=([key,label,half,kind])=>{
    const rawVal = fields[key] ?? ''
    const isDate = key.startsWith('ngay_')
    const dateVal = isDate ? businessDate(rawVal) : rawVal
    const options=kind==='gd'?transactions[view.code]:kind==='category'?categories:null
    const preview=key==='so_ct' && draftOrder && !rawVal
    const locked = viewing || (priced && key==='so_ct')
    const boxCls = locked ? 'bg-[#eee] border-[#ddd] text-[#333]' : 'bg-white border-[#ccc]'
    const isPartnerChip = ['ma_kh','ma_ncc','ma_kh2'].includes(key) && String(rawVal).trim() !== ''
    const partnerCode = String(rawVal).trim()
    const partnerName = isPartnerChip
      ? ((key === 'ma_kh' || key === 'ma_ncc') && fields.ten_kh ? fields.ten_kh : khCatalog[partnerCode]?.ten_kh)
      : ''
    const showCurrencyRate = kind === 'currencyRate'
    const currentCurrency = String(fields.ma_nt || 'VND').trim() || 'VND'
    const displayRate = viewing
      ? formatSpacedNumber(currentCurrency === 'VND' && !Number(fields.ty_gia) ? 1 : fields.ty_gia, 5, true)
      : (currentCurrency === 'VND' && !Number(fields.ty_gia) ? '1' : (fields.ty_gia ?? ''))
    if (kind === 'checkbox') {
      return (
        <label key={key} className={'col-span-2 inline-flex items-center gap-1.5 h-[27px] mt-5 ' + (viewing ? 'cursor-default text-[#444]' : 'cursor-pointer')}>
          <input type="checkbox" disabled={viewing} checked={isTruthyFlag(rawVal)} onChange={e=>updateHeaderField(key,e.target.checked?1:0)}/> {label}
        </label>
      )
    }
    return <label key={key} className={half?'':'col-span-2'}>{label}
      {(['ma_kh','ma_ncc','ma_vt','ma_sp','nguoi_phu_trach'].includes(key) || (key==='so_ct'&&!priced))&&<span className="text-red-600"> *</span>}
      <span className="flex mt-1">
        {showCurrencyRate ? (
          <div className="flex w-full min-w-0">
            <select aria-label="Ngoại tệ" disabled={viewing}
              className={'h-[27px] w-[62px] shrink-0 border px-1 ' + (viewing ? 'bg-[#eee] border-[#ddd] text-[#333]' : 'bg-white border-[#ccc]')}
              value={currentCurrency}
              onChange={e=>updateHeaderField('ma_nt',e.target.value)}>
              {!currencyOptions.includes(currentCurrency) && <option value={currentCurrency}>{currentCurrency}</option>}
              {currencyOptions.map(c=><option key={c} value={c}>{c}</option>)}
            </select>
            <input aria-label="Tỷ giá" type="text" readOnly={viewing}
              className={'block h-[27px] w-full min-w-0 border border-l-0 px-2 text-right focus:outline-[#005e9c] ' + boxCls}
              value={displayRate}
              onChange={e=>updateHeaderField('ty_gia',e.target.value)}/>
          </div>
        ) : partnerName ? (
          <div title={`${partnerCode} - ${partnerName}`}
            className={'flex items-center h-[27px] w-full min-w-0 border px-1 ' + (viewing ? 'bg-[#eee] border-[#ddd]' : 'bg-white border-[#ccc]')}>
            <span className="inline-flex items-center gap-1 max-w-full bg-[#e4ecf5] border border-[#bfd2e6] text-[#1e3a5f] text-[12px] px-1.5 py-[1px] rounded-[2px] min-w-0">
              <span className="truncate">{partnerName}</span>
              {!viewing && (
                <button type="button" title="Xóa đối tượng" aria-label="Xóa đối tượng"
                  onClick={e=>{e.preventDefault();updateHeaderField(key,'')}}
                  className="text-[#5a6c80] hover:text-red-600 cursor-pointer shrink-0 leading-none">×</button>
              )}
            </span>
          </div>
        ) : options ? <select disabled={viewing} className={'h-[27px] w-full border px-1 ' + boxCls} value={String(rawVal)} onChange={e=>updateHeaderField(key,e.target.value)}>
          {!options.some(([v])=>v===String(rawVal)) && <option value={rawVal}>{rawVal || 'Chọn giá trị'}</option>}
          {options.map(([v,text])=><option key={v} value={v}>{v} - {text}</option>)}
        </select> : kind==='original' ? <input readOnly className="w-full h-[27px] bg-[#eee] border border-[#ddd] px-2" value={rawVal || (fields.so_ct_so1_cu || fields.so_ct_po1_cu ? 'Đơn hàng điều chỉnh' : 'Đơn hàng gốc')}/>
        : kind==='memo' ? <textarea readOnly={viewing} className={'w-full h-[81px] border px-2 ' + boxCls} value={rawVal} onChange={e=>updateHeaderField(key,e.target.value)}/>
        : kind === 'status' ? (
          <select disabled={viewing} className={'block h-[27px] w-full min-w-0 border px-1.5 focus:outline-[#005e9c] ' + boxCls}
            value={String(rawVal || '0')} onChange={e=>updateHeaderField(key,e.target.value)}>
            {statusOptions.map(([v,text])=><option key={v} value={v}>{text}</option>)}
            {rawVal && !statusOptions.some(([v])=>v===String(rawVal)) && <option value={rawVal}>{rawVal}</option>}
          </select>
        ) : isDate ? (
          viewing ? (
            <input readOnly type="text" className="block h-[27px] w-full min-w-0 border border-[#ddd] px-2 bg-[#eee] text-[#333]"
              value={dateVal ? dateVal.split('-').reverse().join('/') : ''} />
          ) : (
            <DateInput value={dateVal} onChange={val=>updateHeaderField(key,val)} />
          )
        ) : (
          <input type="text"
            placeholder={preview ? numberHint || 'Tự cấp khi lưu' : undefined}
            title={preview ? 'Số dự kiến, hệ thống cấp số chính thức khi lưu' : undefined}
            readOnly={locked}
            className={'block h-[27px] w-full min-w-0 border px-2 focus:outline-[#005e9c] ' + boxCls}
            value={rawVal}
            onChange={e=>updateHeaderField(key,e.target.value)}/>
        )}
        {!viewing && !showCurrencyRate && ['ma_kh','ma_kh2','ma_ncc','ma_vt','ma_sp','ma_nvbh','ma_nv','nguoi_phu_trach','ma_nvgh','ma_kho','ma_khon','ma_kho_nhap','ma_kho_xuat','ma_lo','ma_khuon','ma_khuon_len','ma_khuon_xuong','ma_may','ma_day_chuyen','machine_code','line_code','ma_loi','error_code','ma_nt','ma_tt','ma_httt','ma_dkthuongmai','ma_cong_doan','bai_kiem_tra'].includes(key)&&<button type="button" title={'Chọn '+label} className="bg-gray-100 border border-l-0 border-[#ccc] px-3 cursor-pointer" onClick={()=>setLookup({key,label,value:rawVal})}><Search size={13}/></button>}
      </span>
    </label>
  }

  async function save(again) {
    setBusy(true)
    try {
      if(!dirty)throw Error('Chưa nhập thông tin chứng từ.')
      const header={...fields}
      if(!columns.some(c=>Object.hasOwn(header,c.key)))throw Error('Hãy nhập thông tin chính.')
      if (summary) {
        header.t_so_luong=summary.qty
        const rate=header.ma_nt==='VND'?1:Number(header.ty_gia)
        const totals = view.code==='SO1'
          ? [['t_tien_nt2','t_tien2',summary.amount]]
          : [['t_tien_mua_nt','t_tien_mua',summary.amount],['t_tien_nt0','t_tien0',summary.taxable]]
        if (summary.discount<0 || summary.discount+summary.items>summary.amount)throw Error('Kiểm tra lại chiết khấu và tiền hàng.')
        totals.push(['t_ck_hd_nt','t_ck_hd',summary.discount],['t_ck_nt','t_ck',summary.items],['t_thue_nt','t_thue',summary.tax],['t_tt_nt','t_tt',summary.total])
        if(view.code==='PO1')totals.push(['t_cp_nt','t_cp',summary.costs])
        for(const [foreign,local,value] of totals) {
          header[foreign]=value
          if(rate>0)header[local]=Math.round(value*rate)
        }
      }
      await saveVoucher(voucherPayload(route,id,{...data,fields:header,lines:adjusted?.lines??lines}))
      if(!again) navigate(route)
      else if(id) navigate(view.route)
      else {setData(newOrder({fields:{},columns,grids:data.grids?.slice(),lines:{}}));setDirty(false);setTab(view.tabs[0]);setSub(view.details[0]);setError('');setNotice('')}
    } catch(e){setError(e.message)} finally{setBusy(false)}
  }

  const totalByPattern = (re) => {
    const col = visible.find(c => re.test(c.label) || re.test(c.key || ''))
    if (!col) return null
    return rows.reduce((sum, r) => sum + (Number(r[col.label]) || 0), 0)
  }
  // SQ1 ẩn so_luong trên lưới. Chỉ cộng dữ liệu đã lưu khi đơn vị tính đồng nhất.
  const savedQty = viewing && view.code==='SQ1' && data.rawLines?.length && main &&
    new Set(data.rawLines.map(r=>r.dvt?.trim())).size===1 &&
    data.rawLines.every(r=>r.so_luong!=null && Number.isFinite(Number(r.so_luong)))
    ? data.rawLines.reduce((sum,r)=>sum+Number(r.so_luong),0) : null
  const qtyTotal = summary?.qty ?? savedQty ?? totalByPattern(/^số lượng( \(quy đổi\))?$|^so_luong$/i)
  const amtTotal = summary?.amount ?? (totalByPattern(/^thành tiền$|^tien(_nt2?)?$/i) || Number(fields.t_tien) || 0)
  const ckTotal = summary ? summary.items+summary.discount : Number(fields.t_ck) || 0
  const taxTotal = summary?.tax ?? (Number(fields.t_thue) || 0)
  const grandTotal = summary?.total ?? (Number(fields.t_tt) || (amtTotal - ckTotal + taxTotal))

  const handlePrint = () => {
    try {
      printVoucherDocument({
        view,
        fields,
        visible: priced ? orderCols : visible,
        rows: priced ? orderRows : rows,
        totals: { qty: qtyTotal, amount: amtTotal, discount: ckTotal, tax: taxTotal,duty:summary?.duty,costs:summary?.costs, grandTotal },
      })
    } catch (e) {
      setError(e.message)
    }
  }

  const handlePickReference = async (r) => {
    setBusy(true)
    setError('')
    try {
      const patch = {
        ...(r.ma_kh ? { ma_kh: String(r.ma_kh).trim() } : {}),
        ...(r.ong_ba ? { ong_ba: r.ong_ba } : {}),
        ...(r.dien_thoai ? { dien_thoai: r.dien_thoai } : {}),
        ...(r.dia_chi ? { dia_chi: r.dia_chi } : {}),
        ...(r.ma_kho ? { ma_kho: String(r.ma_kho).trim() } : {}),
        ...(r.ma_nt ? { ma_nt: String(r.ma_nt).trim() } : {}),
        ...(r.ty_gia ? { ty_gia: r.ty_gia } : {}),
        ...(r.dien_giai ? { dien_giai: r.dien_giai } : {}),
        ...(r.so_ct && refPicker.targetKey ? { [refPicker.targetKey]: String(r.so_ct).trim() } : {}),
      }
      let pulledLines = []
      if (refPicker.sourceRoute && r.id) {
        const srcDoc = await readVoucher(refPicker.sourceRoute, r.id)
        if (srcDoc?.rawLines?.length) {
          pulledLines = srcDoc.rawLines.map((raw) => {
            const mapped = mapRawDetailToTargetRow(raw, visible, vtCatalog, stockCatalog, patch.ma_kho || fields.ma_kho)
            return { ...mapped, ...voucherReferences(refPicker, raw, r.stt_rec) }
          })
        }
      }
      if (!pulledLines.length && !window.confirm('Không tìm thấy dòng vật tư trong chứng từ nguồn. Chỉ lấy thông tin đầu phiếu?')) return
      const nextLines = pulledLines.length
        ? { ...lines, [activeLineKey]: [...rows, ...pulledLines] }
        : lines
      const nextFields = { ...fields, ...patch }
      update({ fields: nextFields, lines: refreshPrices(nextFields,nextLines) })
      setNotice(
        `Đã kéo đầu phiếu${pulledLines.length ? ` và ${pulledLines.length} dòng vật tư chi tiết` : ''} từ chứng từ ${String(r.so_ct || '').trim()}.`
      )
      setRefPicker(null)
    } catch (e) {
      setError(e.message)
      setRefPicker(null)
    } finally {
      setBusy(false)
    }
  }

  return <div className="flex flex-col h-[calc(100dvh-45px)] text-[13px] bg-white text-[#333]">
    <header className="bg-[#ddd] h-[43px] shrink-0 px-2 flex items-center gap-3 text-[#005e9c]">
      <h1 className="mr-auto text-base uppercase">
        {viewing
          ? `${view.label} (Trạng thái : ${fields.statusname || getStatusLabel(fields.status)})`
          : `${data.copied?'BẢN SAO MỚI':id?'SỬA':'THÊM MỚI'} : ${view.label}`}
      </h1>
      {!attachment && <button type="button" title="Xuất Excel tab chi tiết" disabled={busy || !rows.length}
        className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 disabled:opacity-40"
        onClick={async()=>{
          try {
            const {downloadExcel}=await import('../../services/excel')
            downloadExcel([view.code,fields.so_ct,section].filter(Boolean).join(' - '),
              visible.map(c=>({...c,key:c.label,label:c.caption ?? c.label})),displayRows)
          } catch(e) {setError(e.message)}
        }}><FileSpreadsheet size={17}/></button>}
      {viewing ? (
        <>
          {hasUiPermission('write') && <button disabled={busy} title="Thêm mới"  onClick={()=>navigate(view.route)} className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px]"><Plus size={18}/></button>}
          {hasUiPermission('write') && <button disabled={busy} title="Sửa" onClick={()=>setEditing(true)} className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px]"><SquarePen size={17}/></button>}
          {hasUiPermission('write') && <button disabled={busy} title="Sao chép thành phiếu mới" onClick={()=>{
            setData({columns, grids:data.grids, ...copyVoucherDraft(data)})
            setEditing(true)
            setError('')
            setDirty(true)
            setNotice('Đã sao chép dữ liệu phiếu sang bản nháp mới — bấm Lưu để tạo phiếu.')
          }} className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px]"><Copy size={16}/></button>}
          <button title="In phiếu A4 / A5" onClick={handlePrint} className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px]"><Printer size={17}/></button>
        </>
      ) : (
        <>
          {hasUiPermission('write') && <button disabled={busy} title="Lưu" onClick={()=>save(false)} className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px]"><Save size={17}/></button>}
          {hasUiPermission('write') && <button disabled={busy} title="Lưu & Thêm mới" onClick={()=>save(true)} className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px]"><FilePlus size={17}/></button>}
          {hasUiPermission('write') && <button disabled={busy} title="Sao chép thành phiếu mới" onClick={()=>{
            setData({columns, grids:data.grids, ...copyVoucherDraft(data)})
            setError('')
            setDirty(true)
            setNotice('Đã sao chép dữ liệu phiếu sang bản nháp mới — bấm Lưu để tạo phiếu.')
          }} className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px]"><Copy size={16}/></button>}
          {hasUiPermission('approve') && <button disabled={busy} title={['2','12','13'].includes(String(fields.status)) ? 'Hủy duyệt chứng từ' : 'Duyệt chứng từ'} onClick={()=>{
            const approved = ['2','12','13'].includes(String(fields.status))
            const next = approved ? '0' : '2'
            update({fields:{...fields, status: next}})
            setNotice(next==='2' ? 'Đã chuyển trạng thái sang 2 - Duyệt (bấm Lưu để ghi nhận sổ kho).' : 'Đã hủy duyệt về 0 - Lập chứng từ.')
          }} className={'cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px] ' + (['2','12','13'].includes(String(fields.status)) ? 'text-emerald-700' : '')}><CheckCircle2 size={17}/></button>}
          {refSpecs.map(refSpec => <button key={refSpec.table} type="button" disabled={busy || !main || section!==view.details[0]} title={'Lấy dữ liệu từ ' + refSpec.label + ' ở tab chi tiết đầu tiên'} onClick={async()=>{
            try {
              const srcRows = await localRows(refSpec.table)
              setRefPicker({ ...refSpec, rows: srcRows, query: '' })
            } catch (e) { setError(e.message) }
          }} className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px]"><FileDown size={17}/>{refSpecs.length > 1 && refSpec.sourceRoute.split('/').pop()}</button>)}
          {qualityGrid && <button type="button" className="cursor-pointer hover:bg-[#c8d8e8] px-2 py-1" disabled={busy} onClick={loadQualitySpecs}>Nạp chỉ tiêu</button>}
          {pricingGrid && draftOrder && <label className="flex items-center gap-1 px-2"><input type="checkbox" checked={manualPrice} onChange={e=>setManualPrice(e.target.checked)}/>Nhập giá tay</label>}
          {pricingGrid && <button disabled={busy || !catalog.rows.length || !rows.length}
            className="cursor-pointer hover:bg-[#c8d8e8] px-2 py-1 disabled:opacity-50"
            title="Tra bảng giá theo ngày lập, đối tác, ngoại tệ và số lượng. Giữ giá nhập tay."
            onClick={()=>{
              const next = refreshPrices(fields)
              const label = visible.find(c=>c.key===(view.code==='PO1'?'gia_mua_nt':'gia_nt2'))?.label
              const missing = next[activeLineKey].filter(r=>!String(r[label]??'').trim()).length
              update({lines:next})
              setNotice(missing ? `Còn ${missing} dòng chưa có giá. Kiểm tra ngày lập, đối tác, ngoại tệ, số lượng và ${view.code==='PO1'?'điều kiện thương mại':'ĐVCS, ĐVT'}.` : 'Các dòng đều có giá. Đã giữ nguyên giá nhập tay.')
            }}>Tra giá</button>}
          <button title="In phiếu A4 / A5" onClick={handlePrint} className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px]"><Printer size={17}/></button>
          <button title="Import dòng chi tiết" disabled={!main || attachment} onClick={()=>setImporting(true)} className="cursor-pointer hover:bg-[#c8d8e8] p-1.5 rounded-[2px] disabled:opacity-40"><Download size={17}/></button>
        </>
      )}
      <button title="Thoát" disabled={busy} className="text-red-600 cursor-pointer hover:bg-[#f7d9d7] p-1.5 rounded-[2px]" onClick={close}><X size={18}/></button>
    </header>
    {error && <p role="alert" className="text-red-700 px-2 py-1 bg-red-50 border-b border-red-200">{error}</p>}
    {notice && !error && <p role="status" className="text-[#005e9c] px-2 py-1 bg-[#edf5fc] border-b border-[#cde0f2] text-xs">{notice}</p>}
    <div className="flex items-center bg-[#fafafa] border-b border-[#ddd]">{tabs(view.tabs,tab,setTab)}
      {main&&<button className="ml-auto px-4 cursor-pointer" title="Thu gọn" onClick={()=>setFold(!fold)}>{fold?<ChevronDown size={16}/>:<ChevronUp size={16}/>}</button>}
    </div>
    {main&&!fold&&<div className="p-2 max-h-[44vh] overflow-auto">
      {voucherHeaders[view.code]?<>
        <div className="grid md:grid-cols-3 gap-6">{voucherHeaders[view.code].groups.map((group,i)=><div key={i} className="grid grid-cols-2 gap-x-3 gap-y-1 content-start">{group.map(input)}</div>)}</div>
        {voucherHeaders[view.code].checks?.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 mt-2 border-t border-gray-200 pt-2">
            {view.code==='SO1'&&<select aria-label="Loại giá bán" disabled={viewing}
              className={'border h-[27px] px-2 min-w-44 ' + (viewing ? 'bg-[#eee] border-[#ddd] text-[#333]' : 'bg-white border-[#ccc]')}
              value={fields.loai_ban??''} onChange={e=>updateHeaderField('loai_ban',e.target.value)}>
              <option value="">Chọn giá bán</option><option value="1">Giá bán buôn</option><option value="2">Giá bán lẻ</option>
            </select>}
            {voucherHeaders[view.code].checks.map(([k,lbl])=><label key={k} className={'inline-flex items-center gap-1.5 ' + (viewing ? 'cursor-default text-[#444]' : 'cursor-pointer')}>
              <input type="checkbox" disabled={viewing} checked={isTruthyFlag(fields[k])} onChange={e=>updateHeaderField(k,e.target.checked?1:0)}/> {lbl}
            </label>)}
          </div>
        )}
      </>:<div className="grid grid-cols-2 md:grid-cols-6 gap-2">{columns.map(c=>input([c.key,c.label,1]))}</div>}
    </div>}
    {!main&&!process&&<div className="grid grid-cols-2 md:grid-cols-6 gap-3 p-3">{(tab==='Hóa đơn'?invoiceFields:view.code==='PO1'?[...paymentFields,['ngay_nh','Ngày nhận hàng',1],['ma_kho','Mã kho',1]]:paymentFields).map(([key,label,half])=>input([key,label,half]))}</div>}

    {process && (
      <div className="flex-1 overflow-auto p-4 bg-[#f7f9fb]">
        <div className="bg-white border border-[#dce1e6] p-4 mb-4">
          <div className="text-[13px] font-semibold text-[#005e9c] mb-3">Chuỗi quy trình liên kết chứng từ</div>
          {data.linkedFlow?.steps?.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {data.linkedFlow.steps.map((st, idx) => (
                <div key={st.code} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(st.route)}
                    className={`px-3 py-1.5 border text-[12.5px] cursor-pointer transition-colors ${
                      st.active
                        ? 'bg-[#005e9c] text-white border-[#005e9c] font-semibold shadow-sm'
                        : 'bg-[#f4f6f8] text-[#333] border-[#cfd6dc] hover:border-[#005e9c]'
                    }`}
                  >
                    <span className="font-mono text-[11px] opacity-80 mr-1.5">[{st.code}]</span>
                    {st.label}
                  </button>
                  {idx < data.linkedFlow.steps.length - 1 && <ArrowRight size={15} className="text-[#8e959c]" />}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#666]">Chứng từ độc lập — không thuộc chuỗi kế thừa nhiều bước.</p>
          )}
        </div>

        <div className="bg-white border border-[#dce1e6]">
          <div className="px-4 py-2 bg-[#f4f6f8] border-b border-[#e1e5ea] text-[13px] font-semibold text-[#005e9c]">
            Danh sách chứng từ liên quan ({data.linkedFlow?.docs?.length || 0})
          </div>
          <table className="w-full border-collapse text-[12.5px]">
            <thead className="bg-[#fafbfc] border-b border-[#d5dbe1]">
              <tr>
                <th className="py-2 px-3 text-center border-r border-[#e1e5ea] w-12">STT</th>
                <th className="py-2 px-3 text-left border-r border-[#e1e5ea]">Loại chứng từ</th>
                <th className="py-2 px-3 text-left border-r border-[#e1e5ea]">Số CT</th>
                <th className="py-2 px-3 text-center border-r border-[#e1e5ea]">Ngày CT</th>
                <th className="py-2 px-3 text-left border-r border-[#e1e5ea]">Đối tượng</th>
                <th className="py-2 px-3 text-left border-r border-[#e1e5ea]">Diễn giải</th>
                <th className="py-2 px-3 text-center w-24">Mở phiếu</th>
              </tr>
            </thead>
            <tbody>
              {(data.linkedFlow?.docs || []).map((doc, i) => {
                const targetView = byParent[doc.route]
                const openUrl = targetView ? `${targetView.route}${targetView.route.includes('?') ? '&' : '?'}row=${doc.id}` : doc.route
                return (
                  <tr key={`${doc.code}-${doc.id}-${i}`} className={`border-b border-[#e5e8ec] ${doc.current ? 'bg-[#e7f2fb] font-medium' : 'hover:bg-[#f5f9fd]'}`}>
                    <td className="py-1.5 px-2 text-center border-r border-[#ebeff3]">{i + 1}</td>
                    <td className="py-1.5 px-3 border-r border-[#ebeff3]"><span className="font-mono text-[#005e9c] mr-1">{doc.code}</span> — {doc.stepLabel}</td>
                    <td className="py-1.5 px-3 font-mono text-[#005e9c] border-r border-[#ebeff3]">{doc.so_ct} {doc.current && <span className="ml-1 text-[11px] bg-[#005e9c] text-white px-1.5 py-0.5">Đang mở</span>}</td>
                    <td className="py-1.5 px-3 text-center border-r border-[#ebeff3]">{doc.ngay_ct}</td>
                    <td className="py-1.5 px-3 border-r border-[#ebeff3]">{doc.ma_kh} {doc.ten_kh ? `- ${doc.ten_kh}` : ''}</td>
                    <td className="py-1.5 px-3 border-r border-[#ebeff3] truncate max-w-[260px]">{doc.dien_giai}</td>
                    <td className="py-1.5 px-2 text-center">
                      <button type="button" onClick={() => navigate(openUrl)} className="inline-flex items-center gap-1 text-[#005e9c] hover:underline cursor-pointer">
                        Xem <ExternalLink size={12} />
                      </button>
                    </td>
                  </tr>
                )
              })}
              {(!data.linkedFlow?.docs || data.linkedFlow.docs.length === 0) && (
                <tr><td colSpan={7} className="py-8 text-center text-[#7b8087]">Chưa có chứng từ liên kết được ghi nhận cho phiếu này.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    )}

    {main&&<div className="flex shrink-0 overflow-x-auto bg-[#f9f9f9] border-y border-[#ddd]">
      {details.map(item => <button key={item.section} onClick={()=>setSub(item.section)}
        aria-pressed={sub === item.section}
        className="whitespace-nowrap px-3 py-2 text-[#005e9c] border-r border-gray-200 hover:bg-[#edf5fc] aria-pressed:bg-[#e8e8e8] aria-pressed:font-semibold cursor-pointer">
        {item.label}{item.required && <span className="text-red-600">*</span>}
      </button>)}
    </div>}
    {main&&<div className="flex-1 min-h-24 overflow-auto p-2">
      {attachment?<div>
        <div className="flex items-center gap-3">
          <label className="text-[13px] font-medium text-[#333]">Chọn tài liệu</label>
          <input type="file" disabled={viewing} onChange={e=>{const f=e.target.files[0];if(f)putRows([...rows,{name:f.name,size:Math.max(1,Math.round(f.size/1024))+' KB',date:new Date().toLocaleDateString('vi-VN'),user:'IT.ERP'}])}}/>
          <span className="text-xs text-[#666]">(Lưu thông tin tệp đính kèm theo hồ sơ chứng từ local)</span>
        </div>
        <table className="mt-2 w-full border-collapse"><thead><tr>
          <th className="border border-[#ddd] bg-[#f1f1f1] p-2 w-10">STT</th>
          {['Tên tệp đính kèm','Loại / Dung lượng','Ngày tải lên','Người tải','Ghi chú / Mô tả'].map(label=><th className="border border-[#ddd] bg-[#f1f1f1] p-2" key={label}>{label}</th>)}
          <th className="border border-[#ddd] bg-[#f1f1f1] p-2 w-10"/>
        </tr></thead><tbody>{rows.map((row,i)=><tr key={i}>
          <td className="border border-[#ddd] p-1 text-center">{i+1}</td>
          <td className="border border-[#ddd] p-1 font-medium text-[#005e9c]">{row.name ?? row[cols[0]]}</td>
          <td className="border border-[#ddd] p-1 text-center text-xs text-[#666]">{row.size || '—'}</td>
          <td className="border border-[#ddd] p-1 text-center text-xs text-[#666]">{row.date || '—'}</td>
          <td className="border border-[#ddd] p-1 text-center text-xs text-[#666]">{row.user || 'IT.ERP'}</td>
          <td className="border border-[#ddd]"><input aria-label="Mô tả" className="w-full p-1 outline-none"
            value={row[schema ? cols[1] : 'description'] ?? ''}
            onChange={e=>putRows(rows.map((line,j)=>i===j?{...line,[schema ? cols[1] : 'description']:e.target.value}:line))}/></td>
          <td className="border border-[#ddd] text-center"><button type="button" title="Xóa tệp" className="text-red-600 cursor-pointer" onClick={()=>putRows(rows.filter((_,j)=>i!==j))}><Trash2 size={14}/></button></td>
        </tr>)}</tbody></table></div>:
      <table className="border-collapse min-w-full">
        <thead className="bg-[#f1f1f1] sticky top-0 z-20">
          {detailGroups ? (
            <>
              <tr>
                <th rowSpan={2} className="sticky left-0 z-30 bg-[#f1f1f1] border border-[#ddd] w-12">
                  {!viewing && <button type="button" title="Thêm dòng" className="cursor-pointer text-[#005e9c]" onClick={()=>putRows([...rows,{}])}><Plus size={16}/></button>}
                </th>
                {detailGroups.topRow.map(item => item.type === 'group' ? (
                  <th key={item.key} colSpan={item.colSpan} className="border border-[#ddd] bg-[#e9eef4] text-[#005e9c] h-7 px-2 text-xs">{item.label}</th>
                ) : (
                  <th key={item.key} rowSpan={2} style={{minWidth:item.col.width,...(detailFrozen.has(item.col.key)?{position:'sticky',left:detailFrozen.get(item.col.key),zIndex:25}:{})}}
                    className="border border-[#ddd] bg-[#f1f1f1] h-8 px-2">{item.col.caption ?? item.col.label}{item.col.required && <span className="text-red-600"> *</span>}</th>
                ))}
              </tr>
              <tr>
                {detailGroups.bottomRow.map(column => (
                  <th key={column.label} style={{minWidth:column.width}} className="border border-[#ddd] bg-[#f1f1f1] h-7 px-2 text-xs">
                    {column.caption ?? column.label}{column.required && <span className="text-red-600"> *</span>}
                  </th>
                ))}
              </tr>
            </>
          ) : (
            <tr>
              <th className="sticky left-0 z-30 bg-[#f1f1f1] border border-[#ddd] w-12">
                {!viewing && <button type="button" title="Thêm dòng" className="cursor-pointer text-[#005e9c]" onClick={()=>putRows([...rows,{}])}><Plus size={16}/></button>}
              </th>
              {visible.map(column=><th key={column.label}
                style={{minWidth:column.width,...(detailFrozen.has(column.key)?{position:'sticky',left:detailFrozen.get(column.key),zIndex:25}:{})}}
                className={'border border-[#ddd] h-8 px-2 ' + (detailFrozen.has(column.key)?'bg-[#e9eef4]':'bg-[#f1f1f1]')}>
                {column.caption ?? column.label}{column.required && <span className="text-red-600"> *</span>}
              </th>)}
            </tr>
          )}
        </thead>
        <tbody>{displayRows.map((r,i)=><tr key={i}>
          <td className={'sticky left-0 z-10 border border-[#ddd] text-center ' + (viewing ? 'bg-[#f5f5f5] text-[#666]' : 'bg-white')}>
            {viewing ? (i + 1) : <button type="button" title="Xóa dòng" className="text-red-600 cursor-pointer" onClick={()=>putRows(rows.filter((_,j)=>i!==j))}><Trash2 size={14}/></button>}
          </td>
          {visible.map(column => {
            const c = column.label
            const isCheck = isCheckboxColumn(column)
            const isDate = isDateColumn(column)
            const isNum = isNumericColumn(column)
            const priceOverride = pricingGrid && draftOrder && manualPrice && column.key===(view.code==='PO1'?'gia_mua_nt':'gia_nt2')
            const readOnly = viewing || (!priceOverride && column.editable === false) || (qualityGrid && /^(kq_danh_gia\d+|ket_qua)$/.test(column.key))
            const isFrozen = detailFrozen.has(column.key)
            const canLookup = !readOnly && (detailLookupKeys.has(column.key) || (pricingGrid && column.key==='ma_ck') || column.key==='ma_loai_ck')
            const rawVal = r[c] ?? ''
            const cellKey = `${i}:${c}`
            const isFocused = focusedCell === cellKey
            const shownVal = isNum && !isFocused ? formatGridNumber(rawVal, column, isVnd) : rawVal
            return (
              <td key={c} style={isFrozen ? {position:'sticky',left:detailFrozen.get(column.key),zIndex:10} : undefined}
                className={'border border-[#ddd] ' + (viewing ? 'bg-[#f5f5f5]' : readOnly ? 'bg-[#f7f8fa]' : 'bg-white') + (isCheck ? ' text-center' : '')}>
                {isCheck ? (
                  <input type="checkbox" disabled={readOnly} checked={isTruthyFlag(rawVal)}
                    onChange={e=>putRows(displayRows.map((v,j)=>i===j?{...v,[c]:e.target.checked?'1':'0'}:v))}/>
                ) : (
                  <span className="flex items-center">
                    <input
                      aria-label={column.caption ?? c}
                      title={['ton13','ton'].includes(column.key) ? 'Tồn đầu kỳ theo dữ liệu mẫu. Ô trống khi chưa có dữ liệu.' : undefined}
                      readOnly={readOnly}
                      type={isDate && !readOnly && (!rawVal || /^\d{4}-\d{2}-\d{2}$/.test(String(rawVal))) ? 'date' : 'text'}
                      className={'w-full min-w-0 h-7 px-1 outline-none bg-transparent ' + (isNum ? 'text-right tabular-nums' : column.align === 'center' ? 'text-center' : 'text-left')}
                      value={shownVal}
                      onFocus={()=>{if(!readOnly && isNum) setFocusedCell(cellKey)}}
                      onBlur={()=>{if(focusedCell === cellKey) setFocusedCell(null)}}
                      onChange={e=>{
                        const val = e.target.value
                        const updated = displayRows.map((v,j) => j === i ? enrichItemRow({ ...v, [c]: val }, column.key, val) : v)
                        if(qualityGrid)applySamples(updated)
                        else update({ lines: { ...lines, [activeLineKey]: updated } })
                      }}
                    />
                    {canLookup && (
                      <button type="button" title={'Chọn ' + (column.caption ?? c)} className="px-1.5 text-[#555] hover:text-[#005e9c] cursor-pointer"
                        onClick={()=>setLookup({key:column.key, label:column.caption ?? c, value:rawVal, rowIndex:i, colLabel:c})}>
                        <Search size={12}/>
                      </button>
                    )}
                  </span>
                )}
              </td>
            )
          })}
        </tr>)}</tbody>
      </table>}
    </div>}
    {main&&summary&&<footer className="bg-[#f5f5f5] border-t border-[#ccc] px-3 py-1 grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-1">
      {[
        ['Tổng SL',qtyTotal,amtTotal],['Tổng CKMH',summary.items],view.code==='PO1'?['Tiền thuế NK',summary.duty]:['Tiền thuế',taxTotal],
        view.code==='PO1'?['Tiền tính thuế',summary.taxable]:null,['Tổng CKĐH',summary.discount],view.code==='PO1'?['Tiền thuế',taxTotal]:['Tổng thanh toán',grandTotal],
        ...(view.code==='PO1'?[null,['Tổng CP',summary.costs],['Tổng thanh toán',grandTotal]]:[])
      ].map((entry,i)=>{
        if(!entry)return <div key={i}/>
        const [label,value,money]=entry
        const amount=money??value
        const rate = isVnd ? 1 : Number(fields.ty_gia)
        return <div key={label} className="flex items-center gap-2">
          <b className="flex-1">{label}</b>
          {money!=null&&<output className="text-right tabular-nums w-1/5">{formatSpacedNumber(value, 4, true)}</output>}
          {!isVnd && <output className="bg-[#eee] border border-[#ddd] text-right tabular-nums px-2 py-1 w-[30%]">{formatSpacedNumber(amount, 5, true)}</output>}
          <output title="Quy đổi VND" className="bg-[#eee] border border-[#ddd] text-right tabular-nums px-2 py-1 w-[30%]">{rate>0||!amount?formatSpacedNumber(Math.round(amount*(rate||0)), 0):'—'}</output>
        </div>
      })}
    </footer>}
    {main&&!summary&&<footer className="bg-[#f5f5f5] border-t border-[#ccc] py-3 flex justify-around tabular-nums">
      {qtyTotal!=null && <b>Tổng SL　{formatSpacedNumber(qtyTotal, 4, true)}</b>}
      <span>Thành tiền　{formatSpacedNumber(Math.round(amtTotal), 0)}</span>
      <span>Chiết khấu　{formatSpacedNumber(Math.round(ckTotal), 0)}</span>
      <span>Tiền thuế　{formatSpacedNumber(Math.round(taxTotal), 0)}</span>
      <b>Tổng thanh toán　{formatSpacedNumber(Math.round(grandTotal), 0)}</b>
    </footer>}
    {lookup&&<Lookup field={lookup} close={()=>setLookup(null)} select={(v,label,record)=>{
      if(lookup.rowIndex != null) {
        const updated = displayRows.map((r,j)=>{
          if(j!==lookup.rowIndex)return r
          const row=enrichItemRow({...r,[lookup.colLabel]:v},lookup.key,v)
          if(lookup.key==='ma_loai_ck'||lookup.key==='ma_cp'){
            for(const c of visible){
              if(['ten_loai_ck','ten_cp'].includes(c.key))row[c.label]=label
              if(c.key==='tk_no'&&record?.tk_no)row[c.label]=record.tk_no
            }
          }
          return row
        })
        update({ lines: { ...lines, [activeLineKey]: updated } })
      } else {
        updateHeaderField(lookup.key, v)
      }
      setLookup(null)
    }}/>}
    {refPicker && (
      <div className="fixed inset-0 bg-black/45 z-[2150] flex items-center justify-center p-4" onClick={()=>setRefPicker(null)}>
        <section role="dialog" aria-label={'Lấy dữ liệu từ ' + refPicker.label} onClick={e=>e.stopPropagation()} className="bg-white w-[840px] max-w-full max-h-[82vh] flex flex-col shadow-xl border border-[#cfd6dc]">
          <header className="h-10 bg-[#005e9c] text-white px-4 flex items-center justify-between font-medium">
            <span>Lấy dữ liệu & dòng hàng chi tiết từ {refPicker.label}</span>
            <button type="button" onClick={()=>setRefPicker(null)} className="cursor-pointer"><X size={17}/></button>
          </header>
          <div className="flex items-center gap-2 px-3 pt-2 text-[#005e9c]">
            <Search size={15}/>
            <input autoFocus aria-label="Tìm chứng từ tham chiếu" placeholder="Số CT, ngày, khách hàng, kho, diễn giải…"
              className="flex-1 border border-gray-300 px-2 py-1" value={refPicker.query}
              onChange={e=>setRefPicker({...refPicker, query:e.target.value})}/>
            <span>{matches.length} / {refPicker.rows.length} phiếu</span>
          </div>
          <div className="flex-1 overflow-auto p-2">
            <table className="w-full border-collapse text-[12.5px]">
              <thead className="bg-[#f4f6f8] sticky top-0">
                <tr>
                  {['Số CT', 'Ngày CT', 'Khách hàng / NCC', 'Kho', 'Diễn giải', 'Kéo phiếu'].map(h=><th key={h} className="border border-[#ddd] py-1.5 px-2 text-center">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {!matches.length && <tr><td colSpan={6} className="p-5 text-center">Không tìm thấy chứng từ phù hợp.</td></tr>}
                {matches.map((r, i) => (
                  <tr key={r.id ?? i} className="hover:bg-[#edf5fc]">
                    <td className="border border-[#ddd] px-2 py-1 font-mono text-[#005e9c] font-medium">{r.so_ct}</td>
                    <td className="border border-[#ddd] px-2 py-1 text-center">{String(r.ngay_ct || '').slice(0, 10)}</td>
                    <td className="border border-[#ddd] px-2 py-1">{r.ma_kh || r.ma_bp || ''} {r.ten_kh ? `- ${r.ten_kh}` : ''}</td>
                    <td className="border border-[#ddd] px-2 py-1 text-center">{r.ma_kho || '—'}</td>
                    <td className="border border-[#ddd] px-2 py-1 truncate max-w-[240px]">{r.dien_giai}</td>
                    <td className="border border-[#ddd] px-2 py-1 text-center">
                      <button type="button" disabled={busy} className="bg-[#005e9c] hover:bg-[#004a7c] text-white px-2.5 py-0.5 text-xs cursor-pointer" onClick={()=>handlePickReference(r)}>
                        Lấy phiếu + CT
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    )}
    {importing&&<ImportDialog detail columns={cols.map(label=>({key:label,label}))} close={()=>setImporting(false)} onImport={added=>putRows([...rows,...added])}/>}
  </div>
}
