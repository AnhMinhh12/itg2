import { useEffect, useState } from 'react'
import { X, Search } from 'lucide-react'
import { ERP_PAGE_MAP } from '../../data/erpMenu'
import { fetchPageData, localRows } from '../../services/api'

// [regex, erpRouteOrNull, tableOrKey, keyCol, labelCol, extraCols...]
const sources = [
  [/ma_loai_ck/i,null,'dmloaick','ma_loai','ten_loai',['tk_no','tk_co']],
  [/^ma_ck\b|mã ck/i, null, 'dmmack', 'ma_ck', 'ten_ck', ['pt_ck','tien_ck']],
  [/mes_scheduling_code|số w\/o|lịch sx/i, null, 'mes_scheduling_output', 'mes_scheduling_code', 'product_code', ['machine_code', 'mold_code']],
  [/nh_vt|nhóm (vt|vật tư)/i, '/IN/List/DMNhomVT', 'ma_nh', 'ten_nh', ['loai_nh']],
  [/nh_kh|nhóm (kh|khách)/i, '/SO/List/DMNhomKH', 'ma_nh', 'ten_nh', ['loai_nh']],
  [/ma_vi_tri|vị trí/i, '/IN/List/DMViTri', 'ma_vi_tri', 'ten_vi_tri', ['ma_kho', 'ma_day']],
  [/ma_lo\b|mã lô/i, '/IN/List/DMLo', 'ma_lo', 'ten_lo', ['ma_vt', 'ngay_hhsd']],
  [/ma_kho|kho hàng|warehouse_/i, '/IN/List/DMKhoHang', 'ma_kho', 'ten_kho', ['ma_dvcs']],
  [/ma_vt|product_code|material_code|ma_sp|vật tư|sản phẩm|hạt nhựa/i, '/IN/List/DMVatTu', 'ma_vt', 'ten_vt', ['dvt', 'model']],
  [/nhà cung cấp|ncc/i, '/PO/List/DMNCC', 'ma_kh', 'ten_kh', ['ma_so_thue', 'dien_thoai']],
  [/ma_kh\d*\b|khách hàng/i, '/SO/List/DMKhachHang', 'ma_kh', 'ten_kh', ['ma_so_thue', 'dien_thoai']],
  [/nhân viên|ma_nv|nguoi_phu_trach|employee_code|staff_code/i, '/SO/List/DMNhanVien', 'ma_kh', 'ten_kh', ['dien_thoai']],
  [/ma_khuon|mold_code|khuôn/i, null, 'dmhosokhuon', 'ma_khuon', 'ten_khuon', ['so_cavity', 'loai_gate']],
  [/ma_may|machine_code|máy/i, null, 'mflist_machine', 'machine_code', 'machine_name', ['branch_code']],
  [/ma_day_chuyen|line_code|dây chuyền/i, null, 'mflist_line', 'line_code', 'line_name', ['factory_code']],
  [/station_code|mã trạm|trạm/i, null, 'mflist_station', 'station_code', 'station_name', ['branch_code']],
  [/step_code|ma_cong_doan/i, null, 'mflist_step','step_code','step_name',['station_code']],
  [/process_group_code/i,null,'mflist_process_group','process_group_code','process_group_name'],
  [/operation_code|công đoạn/i, null, 'mflist_operation', 'operation_code', 'operation_name', ['work_center_code']],
  [/routing_code|quy trình/i, null, 'mflist_routing', 'routing_code', 'routing_name'],
  [/bom_code|mã bom|cấu trúc/i, null, 'mfbom', 'bom_code', 'product_code', ['bom_version', 'uom']],
  [/ma_chi_tieu|chỉ tiêu/i, null, 'qcdmchitieu', 'ma_chi_tieu', 'ten_chi_tieu', ['ma_dvdl', 'gia_tri_mac_dinh']],
  [/ma_nh_chi_tieu|bai_kiem_tra|bài kiểm tra/i, null, 'qcdmnhchitieu', 'ma_nh_chi_tieu', 'ten_nh_chi_tieu'],
  [/ma_dvdl|đơn vị đo|đv đo/i, null, 'qcdmdvdl', 'ma_dvdl', 'ten_dvdl'],
  [/ma_ccdc|ma_dung_cu|dụng cụ đo/i, null, 'dmdungcudo', 'ma_dung_cu', 'ten_dung_cu'],
  [/ma_loi|error_code|mã lỗi/i, null, 'dmloi', 'ma_loi', 'ten_loi', ['nh_loi1']],
  [/ma_cp|chi phí/i, null, 'dmcp', 'ma_cp', 'ten_cp'],
  [/\bdvt\b|\buom\b|đơn vị tính|^đvt$/i, null, 'dmdvt', 'dvt', 'ten_dvt'],
  [/ma_thue_nk|thuế nk/i, null, 'dmthuenk', 'ma_thue_nk', 'ten_thue_nk', ['thue_suat_nk']],
  [/ma_thue|mã thuế|thuế gtgt/i, null, 'dmthue', 'ma_thue', 'ten_thue', ['thue_suat']],
  [/ma_nt|ngoại tệ/i, null, 'dmnt', 'ma_nt', 'ten_nt', ['ty_gia']],
  [/ma_tt|mã thanh toán|điều khoản tt/i, null, 'dmtt', 'ma_tt', 'ten_tt', ['han_tt']],
  [/ma_httt|hình thức thanh toán/i, null, 'dmhttt', 'ma_httt', 'ten_httt'],
  [/ma_dkthuongmai|điều kiện thương mại/i, null, 'dmdkthuongmai', 'ma_dkthuongmai', 'ten_dkthuongmai'],
  [/ma_dvcs|branch_code|đơn vị cơ sở/i, null, 'dmdvcs', 'ma_dvcs', 'ten_dvcs'],
]

const captions = {
  mflist_step: ['CÔNG ĐOẠN','Mã công đoạn','Tên công đoạn','Trạm'],
  dmkho: ['DANH SÁCH KHO HÀNG', 'Mã kho', 'Tên kho', 'ĐVCS'],
  dmvt: ['DANH MỤC SẢN PHẨM, VẬT TƯ', 'Mã vật tư', 'Tên vật tư', 'ĐVT', 'Model'],
  dmdvcs: ['DANH SÁCH ĐƠN VỊ CƠ SỞ', 'Mã ĐVCS', 'Tên ĐVCS'],
  dmkh: ['DANH SÁCH ĐỐI TÁC / KHÁCH HÀNG / NCC', 'Mã đối tượng', 'Tên đối tượng', 'Mã số thuế', 'Điện thoại'],
  dmvitri: ['DANH MỤC VỊ TRÍ KHO', 'Mã vị trí', 'Tên vị trí', 'Mã kho', 'Mã dãy'],
  dmlo: ['DANH MỤC LÔ HÀNG', 'Mã lô', 'Tên lô', 'Mã vật tư', 'Hạn sử dụng'],
  dmhosokhuon: ['DANH SÁCH HỒ SƠ KHUÔN', 'Mã khuôn', 'Tên khuôn', 'Số Cavity', 'Loại Gate'],
  mfdmkhuon: ['DANH SÁCH KHUÔN', 'Mã khuôn', 'Tên khuôn'],
  mflist_machine: ['DANH MỤC MÁY SẢN XUẤT', 'Mã máy', 'Tên máy', 'ĐVCS'],
  mflist_line: ['DANH MỤC DÂY CHUYỀN', 'Mã dây chuyền', 'Tên dây chuyền', 'Phân xưởng'],
  mflist_station: ['DANH MỤC TRẠM VẬN HÀNH', 'Mã trạm', 'Tên trạm', 'ĐVCS'],
  mflist_operation: ['DANH MỤC CÔNG ĐOẠN SX', 'Mã công đoạn', 'Tên công đoạn', 'Tổ SX'],
  mflist_routing: ['DANH MỤC QUY TRÌNH SX', 'Mã quy trình', 'Tên quy trình'],
  mfbom: ['DANH MỤC CẤU TRÚC BOM', 'Mã BOM', 'Mã sản phẩm', 'Phiên bản', 'ĐVT'],
  qcdmchitieu: ['DANH MỤC CHỈ TIÊU QC', 'Mã chỉ tiêu', 'Tên chỉ tiêu', 'ĐV đo', 'Giá trị chuẩn'],
  qcdmnhchitieu: ['DANH MỤC BÀI KIỂM TRA QC', 'Mã bài KT', 'Tên bài kiểm tra'],
  qcdmdvdl: ['DANH MỤC ĐƠN VỊ ĐO LƯỜNG', 'Mã ĐVĐL', 'Tên đơn vị đo'],
  dmdungcudo: ['DANH MỤC DỤNG CỤ ĐO', 'Mã dụng cụ', 'Tên dụng cụ'],
  dmnndungmay: ['NGUYÊN NHÂN DỪNG MÁY', 'Mã nguyên nhân', 'Tên nguyên nhân dừng'],
  dmloi: ['DANH MỤC MÃ LỖI', 'Mã lỗi', 'Tên lỗi', 'Nhóm lỗi'],
  dmcp: ['DANH MỤC CHI PHÍ', 'Mã chi phí', 'Tên chi phí'],
  dmdvt: ['DANH MỤC ĐƠN VỊ TÍNH', 'Mã ĐVT', 'Tên đơn vị tính'],
  dmthue: ['DANH MỤC THUẾ GTGT', 'Mã thuế', 'Tên thuế', '% Thuế'],
  dmmack: ['DANH MỤC CHIẾT KHẤU', 'Mã CK', 'Tên chiết khấu', '% CK', 'Tiền CK'],
  dmthuenk: ['DANH MỤC THUẾ NHẬP KHẨU', 'Mã thuế NK', 'Tên thuế NK', '% Thuế NK'],
  dmnt: ['DANH MỤC NGOẠI TỆ', 'Mã NT', 'Tên ngoại tệ', 'Tỷ giá'],
  dmtt: ['ĐIỀU KHOẢN THANH TOÁN', 'Mã TT', 'Tên điều khoản', 'Hạn (ngày)'],
  dmhttt: ['HÌNH THỨC THANH TOÁN', 'Mã HTTT', 'Tên hình thức TT'],
  dmdkthuongmai: ['ĐIỀU KIỆN THƯƠNG MẠI', 'Mã ĐKTM', 'Tên điều kiện TM'],
  mes_scheduling_output: ['DANH SÁCH WORK ORDER (LỊCH SX)', 'Số W/O', 'Mã sản phẩm', 'Dây chuyền / Máy', 'Mã khuôn'],
}

const routeToCaptionKey = {
  '/IN/List/DMVatTu': 'dmvt',
  '/SO/List/DMKhachHang': 'dmkh',
  '/PO/List/DMNCC': 'dmkh',
  '/SO/List/DMNhanVien': 'dmkh',
  '/IN/List/DMKhoHang': 'dmkho',
  '/IN/List/DMViTri': 'dmvitri',
  '/IN/List/DMLo': 'dmlo',
}

export default function Lookup({ field, select, close }) {
  const initialSearch = String(field.initialQuery ?? '').trim()
  const [query, setQuery] = useState(initialSearch)
  const [debouncedQuery, setDebouncedQuery] = useState(initialSearch)
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState([])
  const [rawObjects, setRawObjects] = useState({})
  const [message, setMessage] = useState('')
  const [chosen, setChosen] = useState(
    () => new Set(String(field.value || '').split(',').map((v) => v.trim()).filter(Boolean))
  )

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 200)
    return () => clearTimeout(timer)
  }, [query])

  const source = (field.key==='ma_kh' && /nhà cung cấp|\bncc\b/i.test(field.label) ? sources.find(s=>s[1]==='/PO/List/DMNCC') : null) ?? sources.find(([pattern]) => pattern.test(field.key || '')) ?? sources.find(([pattern])=>pattern.test(field.label || ''))
  const directTable = source && !source[1] ? source[2] : null
  const table = field.lookup?.[0] || directTable
  const captionKey = table || (source?.[1] && routeToCaptionKey[source[1]]) || ''
  const [heading, ...baseHeaders] = captions[captionKey] || [String(field.label || 'TRA CỨU').toUpperCase(), 'Mã', 'Tên']
  const [filters, setFilters] = useState(() => baseHeaders.map(() => ''))

  useEffect(() => {
    setFilters(baseHeaders.map(() => ''))
  }, [captionKey])

  useEffect(() => {
    let active = true
    async function load() {
      if (!source && !table) {
        setMessage('Chưa có danh mục tương ứng trong bản local.')
        return
      }
      let keyCol, labelCol, extraCols = []
      if (field.lookup) {
        ;[, keyCol, labelCol] = field.lookup
      } else if (directTable) {
        ;[, , , keyCol, labelCol, extraCols = []] = source
      } else {
        ;[, , keyCol, labelCol, extraCols = []] = source
      }

      let rows = []
      setLoading(true)
      setMessage('')
      if (table) {
        rows = await localRows(table)
        // Fallback if dmhosokhuon empty -> mfdmkhuon
        if ((!rows || !rows.length) && table === 'dmhosokhuon') {
          rows = await localRows('mfdmkhuon').catch(() => [])
        }
      } else if (source?.[1] && ERP_PAGE_MAP[source[1]]) {
        rows = (await fetchPageData({ ...ERP_PAGE_MAP[source[1]], limit: 200, search: debouncedQuery })).rows
      }
      if (!active) return
      setLoading(false)

      const level = String(field.key || '').match(/nh_(?:vt|kh)(\d)$/)?.[1]
      const available =
        table === 'dmkho' ? (rows || []).filter((r) => String(r.status) === '1').reverse() : rows || []

      const seen = new Set()
      const mapped = []
      const rawMap = {}
      for (const r of available) {
        if (r[keyCol] == null) continue
        if (level && r.loai_nh && String(r.loai_nh) !== level) continue
        const k = String(r[keyCol]).trim()
        if (!k || seen.has(k)) continue
        seen.add(k)
        rawMap[k] = r
        const extras = (extraCols || []).slice(0, Math.max(0, baseHeaders.length - 2)).map((ec) => {
          const val = r[ec]
          if (val == null) return ''
          if (/ngay_|date/i.test(ec)) return String(val).slice(0, 10)
          return String(val).trim()
        })
        const cells = [k, String(r[labelCol] ?? '').trim(), ...extras]
        while (cells.length < baseHeaders.length) cells.push('')
        mapped.push(cells.slice(0, baseHeaders.length))
      }
      setRawObjects(rawMap)
      setItems(mapped)
      if (!mapped.length) setMessage('Không có dữ liệu phù hợp')
    }
    load().catch(() => {
      if (active) {
        setLoading(false)
        setMessage('Không thể đọc danh mục local.')
      }
    })
    const esc = (e) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', esc)
    return () => {
      active = false
      window.removeEventListener('keydown', esc)
    }
  }, [field, source, table, debouncedQuery])

  const visible = items.filter(
    (row) =>
      row.join(' ').toLowerCase().includes(query.toLowerCase()) &&
      row.every((v, i) => String(v || '').toLowerCase().includes((filters[i] || '').toLowerCase()))
  )
  const all = visible.length > 0 && visible.every(([k]) => chosen.has(k))

  function toggle(keys, on) {
    const next = new Set(field.multiple ? chosen : [])
    keys.forEach((k) => (on ? next.add(k) : next.delete(k)))
    setChosen(next)
  }

  function accept() {
    const arr = [...chosen]
    const firstObj = arr.length === 1 ? rawObjects[arr[0]] : null
    select(
      arr.join(', '),
      items
        .filter(([k]) => chosen.has(k))
        .map((r) => r[1])
        .join(', '),
      firstObj
    )
  }

  return (
    <div
      className="fixed inset-0 pt-[3vh] bg-black/50 z-[2150] flex justify-center items-start text-[#333] text-[13px]"
      onClick={close}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        onClick={(e) => e.stopPropagation()}
        className="bg-white flex flex-col w-[900px] max-w-[98vw] h-[92vh] max-h-[700px] shadow-2xl border border-[#cfd6dc]"
      >
        <header className="relative min-h-[58px] text-center text-[#005e9c] text-[19px] pt-3.5 font-bold border-b border-[#e5e8ec]">
          {heading}
          <button className="absolute right-4 top-4 text-gray-500 hover:text-gray-800 cursor-pointer" title="Đóng" onClick={close}>
            <X size={18} />
          </button>
        </header>
        <div className="mx-[13px] mt-2.5 h-[30px] flex shrink-0">
          <input
            autoFocus
            className="flex-1 border border-gray-300 px-2.5 outline-none focus:border-[#005e9c]"
            placeholder="Nhập từ khóa tìm kiếm nhanh trên tất cả các cột..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setDebouncedQuery(query.trim())
            }}
          />
          <button title="Tìm kiếm" onClick={() => setDebouncedQuery(query.trim())} className="bg-[#005e9c] text-white px-3 cursor-pointer">
            <Search size={15} />
          </button>
        </div>
        <div className="px-[13px] py-1.5 text-[12px] flex items-center gap-2">
          <span>Tổng số: <b>{items.length}</b></span>
          <span className="bg-[#86ad70] text-white px-1.5 py-0.5">Chưa chọn: {items.filter(([k]) => !chosen.has(k)).length}</span>
          <span className="bg-[#abb9c3] text-white px-1.5 py-0.5">Đã chọn: {chosen.size}</span>
          <span className="ml-auto text-[#777] text-[11.5px]">Nhấp đúp dòng để chọn nhanh</span>
        </div>
        <div className="mx-3 overflow-auto flex-1 border border-[#ddd] gf-scroll">
          <table className="w-full border-collapse [&_td]:border [&_td]:border-[#ddd] [&_td]:px-2 [&_td]:h-[27px]">
            <thead className="sticky top-0 bg-[#f1f4f7] z-10">
              <tr className="h-[32px]">
                <th className="w-11 border border-[#ddd]">#</th>
                <th className="w-8 border border-[#ddd]">
                  {field.multiple && (
                    <input type="checkbox" checked={all} onChange={() => toggle(visible.map((r) => r[0]), !all)} />
                  )}
                </th>
                {baseHeaders.map((h) => (
                  <th key={h} className="border border-[#ddd] px-2 text-left font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
              <tr className="bg-white">
                <td />
                <td />
                {baseHeaders.map((h, i) => (
                  <td key={h}>
                    <input
                      aria-label={h}
                      type="search"
                      placeholder="Lọc..."
                      className="w-full h-6 px-1 border border-[#e2e6ea] text-[12px] outline-none focus:border-[#005e9c]"
                      value={filters[i] || ''}
                      onChange={(e) => setFilters(filters.map((f, j) => (j === i ? e.target.value : f)))}
                    />
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((cells, i) => {
                const [key, label] = cells
                return (
                  <tr
                    key={key + '-' + i}
                    className={`cursor-pointer ${chosen.has(key) ? 'bg-[#e2eef8]' : 'hover:bg-[#edf5fc]'}`}
                    onDoubleClick={() => select(key, label, rawObjects[key])}
                    onClick={() => toggle([key], !chosen.has(key))}
                  >
                    <td className="text-center text-[#666]">{i + 1}</td>
                    <td className="text-center">
                      <input readOnly type={field.multiple ? 'checkbox' : 'radio'} checked={chosen.has(key)} />
                    </td>
                    {cells.map((c, cIdx) => (
                      <td key={cIdx} className={cIdx === 0 ? 'font-mono font-semibold text-[#005e9c]' : ''}>
                        {c}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
          {loading && <p className="p-4 text-center text-[#777]">Đang tìm…</p>}
          {!loading && message && <p className="p-4 text-center text-[#777]">{message}</p>}
        </div>
        <footer className="flex justify-end bg-[#e2ecf8] px-4 py-2.5 gap-2 mt-2 border-t border-[#ccc]">
          <button className="bg-[#005e9c] hover:bg-[#004a7c] text-white px-4 h-7 font-medium cursor-pointer" onClick={accept}>
            Chọn
          </button>
          <button className="bg-white border border-[#ccc] px-4 h-7 cursor-pointer hover:bg-gray-50" onClick={close}>
            Hủy
          </button>
        </footer>
      </section>
    </div>
  )
}
