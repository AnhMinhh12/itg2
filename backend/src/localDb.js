import {mesVoucherRoutes} from '../../src/data/overview.js'
import {localDocumentReports, localTableReports} from '../../src/data/localDocumentReports.js'
import mesRoutes from '../../src/data/mes1002.js'
import fs from 'node:fs'
import productionRoutes from '../../src/data/erp1002.js'
const mesViews = new Map(mesRoutes.flatMap(([, , pages])=>pages.map(([,route,kind])=>[
  (route.startsWith('/MES/')?route:'/MES'+route).toLowerCase(),kind
])))
const erpViews = new Map(productionRoutes.map(([, , , route, kind]) => [route.toLowerCase(), kind]))
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { isDeniedTable } from './constants.js'
import {
  ensureErpCoreTables,
  writeAuditLog,
  generateVoucherIdentity,
  persistDetailTableLines,
  postVoucherInventory,
  unpostVoucherInventory,
  runAggregateReport,
  getDashboardLiveSummary,
} from './erpCore.js'
import {
  generateQrLabels,
  splitCarton,
  mergeCartons,
  packPallet,
  getCartonLineage,
  evaluateQcMeasurements,
  explodeBomMultiLevel,
} from './packagingQc.js'
import {
  loginLocalUser,
  getSessionUser,
  logoutLocalUser,
  changeLocalPassword,
  listLocalUsers,
} from './auth.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const LOCAL_DB_PATH = process.env.ITG_SQLITE_TEST_COPY || path.resolve(__dirname, '..', 'data', '3serp_local.db')

let db = null
let memStore = null
let tableIndex = null // lowerName -> { name, columns: [...], colSet: Set }
let langMap = null    // lower(name) -> Vietnamese caption
let cmdCache = null
let listInfoCache = null
let dmctCache = null
let reportsCache = null
let statsCache = null

export function initMetadataFromMemory(store) {
  memStore = store || null
  resetLocalCache()
}

function q(ident) {
  return `"${String(ident).replace(/"/g, '""')}"`
}

export function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .toLowerCase()
}

export function hasLocalDb() {
  return fs.existsSync(LOCAL_DB_PATH)
}

export function getLocalDb() {
  if (!hasLocalDb()) {
    throw new Error('Chưa có file local DB (backend/data/3serp_local.db). Hãy chạy: npm run sync --prefix backend')
  }
  if (!db) {
    db = new DatabaseSync(LOCAL_DB_PATH)
    db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;')
  }
  return db
}

export function resetLocalCache() {
  tableIndex = null
  langMap = null
  cmdCache = null
  listInfoCache = null
  dmctCache = null
  reportsCache = null
  statsCache = null
}

export function getTableIndex() {
  if (tableIndex) return tableIndex
  if (memStore?.tableIndex) {
    tableIndex = memStore.tableIndex
    return tableIndex
  }
  const conn = getLocalDb()
  const rows = conn
    .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`)
    .all()
  const map = new Map()
  for (const r of rows) {
    if (r.name.startsWith('_local_') || isDeniedTable(r.name)) continue
    const cols = conn.prepare(`PRAGMA table_info(${q(r.name)})`).all()
    map.set(r.name.toLowerCase(), {
      name: r.name,
      columns: cols.map((c) => ({ name: c.name, type: c.type })),
      colSet: new Set(cols.map((c) => c.name)),
      colLower: new Map(cols.map((c) => [c.name.toLowerCase(), c.name])),
    })
  }
  tableIndex = map
  return map
}

export function getSyncMeta() {
  const conn = getLocalDb()
  const rows = conn.prepare(`SELECT key, value FROM _sync_meta`).all()
  return Object.fromEntries(rows.map((r) => [r.key, r.value]))
}

function getStatsMap() {
  if (statsCache) return statsCache
  if (memStore?.stats) {
    statsCache = memStore.stats
    return statsCache
  }
  const conn = getLocalDb()
  const rows = conn.prepare(`SELECT * FROM _table_stats`).all()
  statsCache = new Map(rows.map((r) => [r.table_name.toLowerCase(), r]))
  return statsCache
}

function getLangMap() {
  if (langMap) return langMap
  const map = new Map()
  const idx = getTableIndex()
  if (memStore?.langRows) {
    for (const r of memStore.langRows) {
      const f = String(r.form || '').trim().toLowerCase()
      const n = String(r.name || '').trim().toLowerCase()
      if (f && n) map.set(`${f}::${n}`, String(r.value).trim())
      if (n && !map.has(`*::${n}`)) map.set(`*::${n}`, String(r.value).trim())
    }
  } else if (idx.has('sys_languages_data')) {
    const conn = getLocalDb()
    const rows = conn.prepare(`SELECT form, name, value FROM sys_languages_data WHERE value IS NOT NULL AND value != ''`).all()
    for (const r of rows) {
      const f = String(r.form || '').trim().toLowerCase()
      const n = String(r.name || '').trim().toLowerCase()
      if (f && n) map.set(`${f}::${n}`, String(r.value).trim())
      if (n && !map.has(`*::${n}`)) map.set(`*::${n}`, String(r.value).trim())
    }
  }
  langMap = map
  return map
}

const FIELD_CAPTIONS = {
  time0: 'Giờ tạo',
  time2: 'Giờ sửa',
  date0: 'Ngày tạo',
  date2: 'Ngày sửa',
  user_name0: 'Người tạo',
  user_name2: 'Người sửa',
  user_id0: 'Người tạo',
  user_id2: 'Người sửa',
  gio_tao: 'Giờ tạo',
  gio_sua: 'Giờ sửa',
  nguoi_tao: 'Người tạo',
  nguoi_sua: 'Người sửa',
  sl_ton: 'SL tồn',
  tien_nhap: 'Tiền nhập',
  tien_xuat: 'Tiền xuất',
  tien_ton: 'Tiền tồn',
  tien_nhap_nt: 'Tiền nhập NT',
  tien_xuat_nt: 'Tiền xuất NT',
  tien_ton_nt: 'Tiền tồn NT',
  ngay_gh: 'Ngày giao hàng',
  gio_gh: 'Giờ giao hàng',
  ngay_gh_ph: 'Ngày giao hàng',
  gio_gh_ph: 'Giờ giao hàng',
  ngay_gh_tt: 'Ngày GH thực tế',
  so_luong_gh: 'SL giao hàng',
  so_luong_da_lo: 'SL đã chỉ thị lô',
  so_luong_cl: 'SL còn lại',
  gia_chuan_nt: 'Giá chuẩn NT',
  gia_chenh_lech_nt: 'Giá chênh lệch NT',
  t_tt_nt: 'Tổng TT NT',
  dia_chi_vat: 'Địa chỉ VAT',
  nguoi_phu_trach: 'Người phụ trách',
  tk: 'Tài khoản mặc định',
  ngay_hua_nh: 'Ngày nhận hàng',
  ngay_hd: 'Ngày HĐ',
  so_hd: 'Số HĐ',
  dc_ngan_hang: 'Địa chỉ ngân hàng',
  fax: 'Fax',
  website: 'Website',
  ghi_chu: 'Ghi chú',
  ghi_chu_error: 'Ghi chú lỗi',
  ma_bp: 'Bộ phận',
  ma_htmp: 'Mã HTMP',
  // Common ERP/MES fields that are frequently copy-pasted or raw in sys_gridconfig
  so_ct: 'Số CT',
  so_ct0: 'Số CT0',
  so_ct_goc: 'Số CT gốc',
  so_ct_hda: 'Số CT HDA',
  so_ct_to1: 'Số CT TO1',
  so_ct_pxb: 'Số CT PXB',
  so_ct_pnf: 'Số CT PNF',
  so_po: 'Số PO',
  so_po_gh: 'Số PO giao hàng',
  so_wo: 'Số W/O',
  ngay_ct: 'Ngày CT',
  ngay_lct: 'Ngày lập CT',
  ngay_ct1: 'Ngày CT 1',
  ngay_ct2: 'Ngày CT 2',
  ngay_nh: 'Ngày nhận hàng',
  ngay_yc: 'Ngày yêu cầu',
  ngay_ve_tc: 'Ngày về tiêu chuẩn',
  ngay_nhu_cau: 'Ngày nhu cầu',
  ngay_gh_hda: 'Ngày GH HDA',
  ngay_sua: 'Ngày sửa',
  ngay_tao: 'Ngày tạo',
  ngay_bd: 'Ngày bắt đầu',
  ngay_kt: 'Ngày kết thúc',
  gio_bd: 'Giờ bắt đầu',
  gio_kt: 'Giờ kết thúc',
  date_kt: 'Ngày kết thúc',
  time_kt: 'Giờ kết thúc',
  create_date: 'Ngày tạo',
  create_time: 'Giờ tạo',
  end_date: 'Ngày kết thúc',
  end_time: 'Giờ kết thúc',
  ngay_dk: 'Ngày đăng ký',
  gio_dk: 'Giờ đăng ký',
  ma_ct: 'Mã CT',
  ma_gd: 'Mã GD',
  ten_gd: 'Tên giao dịch',
  ma_nx: 'Mã NX',
  ma_day_chuyen: 'Mã dây chuyền',
  line_code: 'Mã dây chuyền',
  machine_code: 'Mã máy',
  step_code: 'Mã công đoạn',
  product_code: 'Mã sản phẩm',
  material_code: 'Mã nguyên vật liệu',
  material_name: 'Tên nguyên vật liệu',
  material_replace_code: 'Mã NVL thay thế',
  quantity_replace: 'SL thay thế',
  mes_scheduling_code: 'Số W/O',
  id_oi: 'ID OI',
  id_setup: 'ID Setup',
  id_tem_tui: 'ID tem túi',
  ma_kh: 'Mã khách hàng',
  ten_kh: 'Tên khách hàng',
  ten_kh2: 'Tên KH 2',
  ma_ncc: 'Mã NCC',
  ten_ncc: 'Tên NCC',
  ma_vt: 'Mã vật tư',
  ten_vt: 'Tên vật tư',
  ten_vt2: 'Tên vật tư 2',
  ma_sp: 'Mã sản phẩm',
  ten_sp: 'Tên sản phẩm',
  ten_nh: 'Tên nhóm',
  ten_nh_vt6: 'Tên nhóm VT 6',
  ten_bp: 'Tên bộ phận',
  ma_kho: 'Mã kho',
  ma_khon: 'Mã kho nhập',
  ma_kho_xuat: 'Mã kho xuất',
  ma_kho_nhap: 'Mã kho nhập',
  ma_lo: 'Mã lô',
  ma_vi_tri: 'Mã vị trí',
  ma_vi_trin: 'Mã vị trí nhập',
  ma_ky: 'Mã kỳ',
  ma_nt: 'Mã ngoại tệ',
  dvt: 'ĐVT',
  dien_giai: 'Diễn giải',
  muc_dich_su_dung: 'Mục đích sử dụng',
  status: 'Mã trạng thái',
  status_name: 'Trạng thái',
  statusname: 'Trạng thái',
  tinh_trang: 'Tình trạng',
  loai_hinh: 'Loại hình',
  loai_hinh_name: 'Loại hình',
  name_loai_hinh: 'Tên loại hình',
  fc_name: 'Tên dự báo',
  so_luong: 'Số lượng',
  sl_rev: 'SL điều chỉnh',
  sl_close: 'SL đóng',
  sl_min: 'SL tối thiểu',
  sl_nhan: 'SL nhận',
  sl_xuat: 'SL xuất',
  sl_nhap: 'SL nhập',
  sl_ok: 'SL đạt (OK)',
  ng_qty: 'SL lỗi (NG)',
  so_luong_yc: 'SL yêu cầu',
  so_luong_dh: 'SL đặt hàng',
  so_luong_dong: 'SL đã đóng',
  so_luong_cl: 'SL còn lại',
  so_luong_to2: 'SL lệnh GH',
  so_luong_to2_cl: 'SL lệnh GH còn lại',
  so_luong_01: 'SL nhập kỳ 1',
  chenh_lech_01: 'Chênh lệch kỳ 1',
  chenh_lech_12: 'Chênh lệch kỳ 12',
  so_luong_mau: 'SL mẫu',
  so_luong_ng: 'SL lỗi (NG)',
  so_luong_ok: 'SL đạt (OK)',
  so_lan_kt: 'Số lần kiểm tra',
  so_lan_dung_may: 'Số lần dừng máy',
  so_thung: 'Số thùng',
  sl_theo_thung: 'SL theo thùng',
  so_luong_kh: 'SL kế hoạch',
  so_luong_tt: 'SL thực tế',
  so_luong_tem: 'SL tem',
  sl_su_dung: 'SL sử dụng',
  sl_cap: 'SL đã cấp',
  sl_cl: 'SL còn lại',
  sl_da_cap: 'SL đã cấp',
  sl_ton_tt: 'SL tồn thực tế',
  sl_da_cap_tt: 'SL đã cấp thực tế',
  sl_can_thu_hoi: 'SL cần thu hồi',
  sl_sau_can: 'SL sau cân',
  seri: 'Số seri',
  serial: 'Số seri',
  seri_thung: 'Seri thùng',
  serial_tem_thung: 'Seri tem thùng',
  serial_tem_sp: 'Seri tem SP',
  stt: 'STT',
  stt_tem: 'STT tem',
  staff_name: 'Nhân viên',
  ma_nv: 'Mã NV',
  ten_nv: 'Tên NV',
  ma_nv_tao: 'Mã NV tạo',
  ten_nv_tao: 'Tên NV tạo',
  ma_dvcs: 'Mã ĐVCS',
  chi_tieu: 'Chỉ tiêu',
  min: 'Giá trị min',
  max: 'Giá trị max',
  grade: 'Mã nhựa (Grade)',
  goc_nhua: 'Gốc nhựa',
  xcolor_name: 'Màu sắc',
  maker: 'Hãng sản xuất',
  nuoc_sx: 'Nước sản xuất',
  chong_chay_yn: 'Chống cháy',
  brom_yn: 'Không Brom',
  gia_von_tt: 'Giá vốn thực tế',
  cavity: 'Số cavity',
  oqm_thung: 'Quy cách thùng (OQM)',
  load_time: 'Thời gian tải',
  net_operation_time: 'Thời gian chạy ròng',
  net_operation_time_rate: 'Tỷ lệ chạy ròng (%)',
  prepare_time: 'Thời gian chuẩn bị',
  time_ok: 'Thời gian OK',
  time_ng: 'Thời gian NG',
  skip_shot: 'Số shot bỏ qua',
  performance: 'Hiệu suất (P)',
  quality: 'Chất lượng (Q)',
  oee_rate: 'OEE (%)',
  error_code: 'Mã lỗi',
  error_name: 'Tên lỗi',
  ten_phan_loai: 'Phân loại lỗi',
  phuong_an_xl: 'Phương án xử lý',
  ma_cong_doan: 'Mã công đoạn',
  ten_cong_doan: 'Tên công đoạn',
  trang_thai_tuyen_chon: 'Trạng thái tuyển chọn',
  gia_cong: 'Gia công',
  ma_nh_chi_tieu: 'Nhóm chỉ tiêu',
  process_yn: 'Theo công đoạn',
  ma_chi_tieu: 'Mã chỉ tiêu',
  ten_chi_tieu: 'Tên chỉ tiêu',
  ma_dvdl: 'Đơn vị đo',
  kieu_gia_tri: 'Kiểu giá trị',
  kieu_so_sanh: 'Kiểu so sánh',
  item: 'Hạng mục',
  gtri_mac_dinh: 'Giá trị mặc định',
  khoang_fa: 'Khoảng FA',
  khoang_fa_min: 'FA Min',
  khoang_fa_max: 'FA Max',
  vi_tri_do: 'Vị trí đo',
  ma_ccdc: 'Mã dụng cụ đo',
  so_seri_dung_cu: 'Số seri dụng cụ',
  tan_suat_do: 'Tần suất đo',
  ly_do_thay_doi: 'Lý do thay đổi',
}

function smartFieldCaption(fieldname) {
  const n = String(fieldname || '').trim().toLowerCase()
  if (FIELD_CAPTIONS[n]) return FIELD_CAPTIONS[n]
  let m
  if ((m = /^nh_vt(\d+)$/.exec(n))) return `Nhóm VT ${m[1]}`
  if ((m = /^nh_kh(\d+)$/.exec(n))) return `Nhóm KH ${m[1]}`
  if ((m = /^gia_von_cd_t(\d+)$/.exec(n))) return `Giá vốn costdown tháng ${m[1]}`
  if ((m = /^gia_von_t(\d+)$/.exec(n))) return `Giá vốn tháng ${m[1]}`
  if ((m = /^sl_nhap_q(\d+)$/.exec(n))) return `SL mua hàng quý ${['I','II','III','IV'][+m[1]-1] || m[1]}`
  if ((m = /^sl_nhap_t(\d+)$/.exec(n))) return `SL mua hàng tháng ${m[1]}`
  if ((m = /^gia_q(\d+)$/.exec(n))) return `Đơn giá mua BQ quý ${['I','II','III','IV'][+m[1]-1] || m[1]}`
  if ((m = /^gia_t(\d+)$/.exec(n))) return `Đơn giá mua BQ tháng ${m[1]}`
  if ((m = /^tien_q(\d+)$/.exec(n))) return `Giá trị mua hàng quý ${['I','II','III','IV'][+m[1]-1] || m[1]}`
  if ((m = /^tien_t(\d+)$/.exec(n))) return `Giá trị mua hàng tháng ${m[1]}`
  return null
}

function translateCaption(form, fieldname, fallback) {
  const lm = getLangMap()
  const f = String(form || '').trim().toLowerCase()
  const n = String(fieldname || '').trim().toLowerCase()
  const fb = String(fallback || '').trim()
  const clean = (txt) => (n === 't_tien2' && txt === 'Đến tổng tiền' ? 'Tổng tiền' : txt)
  const valid = (txt) => txt && txt.toLowerCase() !== n && txt.length > 1
  // Exact 1002 overrides for known copy-pasted / stale metadata captions
  if ((f.includes('dmkhohang') || f === 'dmkho' || f === 'dmkho1') && n === 'ong_ba') return 'Thủ kho'
  if ((f.includes('dmkhohang') || f === 'dmkho' || f === 'dmkho1') && n === 'ng_yn') return 'Kho hàng lỗi/Không tính KHSX'
  if (f.includes('ycn') && n === 'ngay_hua_nh') return 'Ngày nhận hàng'
  if (f.includes('pr1') && n === 'ngay_hd') return 'Ngày HĐ'
  if (f.includes('pr1') && n === 'so_hd') return 'Số HĐ'
  if (f.includes('bg0') && n === 'so_ct') return 'Số CT'
  if (f.includes('bg0') && n === 'ma_kh') return 'Mã nhà cung cấp'
  if (f.includes('bg0') && n === 'ten_kh') return 'Tên nhà cung cấp'
  if (n === 'user_name0' && (!valid(fb) || fb === 'Mã hàng' || f.includes('dmnhomkh'))) return 'Người tạo'
  if (n === 'user_name2' && (!valid(fb) || fb === 'Mã hàng' || f.includes('dmnhomkh'))) return 'Người sửa'
  if (n === 'date0' && (!valid(fb) || f.includes('dmnhomkh'))) return 'Ngày tạo'
  if (n === 'date2' && (!valid(fb) || f.includes('dmnhomkh'))) return 'Ngày sửa'
  if (n === 'time0' && (!valid(fb) || f.includes('dmnhomkh'))) return 'Giờ tạo'
  if (n === 'time2' && (!valid(fb) || f.includes('dmnhomkh'))) return 'Giờ sửa'
  if (f && lm.has(`${f}::${n}`) && valid(lm.get(`${f}::${n}`))) return clean(lm.get(`${f}::${n}`))
  if (f && lm.has(`${f}::${n}_lbl`) && valid(lm.get(`${f}::${n}_lbl`))) return clean(lm.get(`${f}::${n}_lbl`))
  if (f && !f.endsWith('ct') && lm.has(`${f}ct::${n}`) && valid(lm.get(`${f}ct::${n}`))) return clean(lm.get(`${f}ct::${n}`))
  if (f && !f.endsWith('ct') && lm.has(`${f}ct::${n}_lbl`) && valid(lm.get(`${f}ct::${n}_lbl`))) return clean(lm.get(`${f}ct::${n}_lbl`))
  if (FIELD_CAPTIONS[n] && (!fb || !valid(fb) || ['Ngày CT', 'Ngày CT0', 'Số CT0', 'Ngày nhập', 'Số CT', 'Số lượng', 'Địa chỉ', 'Giá chuẩn', 'Giá chênh lệch', 'Tổng TT', 'Ngày', 'Tên NCC', 'Mã thanh toán'].includes(fb))) {
    return FIELD_CAPTIONS[n]
  }
  const nhVt = /^nh_vt(\d+)$/.exec(n)
  if (nhVt && (!valid(fb) || /^(mã ncc|mã vật tư|mã vt|tên vt|nhóm)$/i.test(fb))) return `Nhóm VT ${nhVt[1]}`
  const nhKh = /^nh_kh(\d+)$/.exec(n)
  if (nhKh && (!valid(fb) || /^(mã kh|tên vt|mã khách hàng|nhóm)$/i.test(fb))) return `Nhóm KH ${nhKh[1]}`
  const giaVonCd = /^gia_von_cd_t(\d+)$/.exec(n)
  if (giaVonCd) return `Giá vốn costdown tháng ${giaVonCd[1]}`
  const giaVon = /^gia_von_t(\d+)$/.exec(n)
  if (giaVon) return `Giá vốn tháng ${giaVon[1]}`
  if (valid(fb)) return clean(fb)
  if (lm.has(`*::${n}`) && valid(lm.get(`*::${n}`))) return clean(lm.get(`*::${n}`))
  if (FIELD_CAPTIONS[n]) return FIELD_CAPTIONS[n]
  const smart = smartFieldCaption(n)
  if (smart) return smart
  return clean(fb || fieldname)
}

function dedupeGridCaptions(cols, formHint) {
  if (!cols || cols.length < 2) return cols
  const counts = new Map()
  for (const c of cols) {
    const k = String(c.label || '').trim().toLowerCase()
    if (k) counts.set(k, (counts.get(k) || 0) + 1)
  }
  const hasDup = [...counts.values()].some((v) => v > 1)
  if (!hasDup) return cols
  const lm = getLangMap()
  const f = String(formHint || '').trim().toLowerCase()
  const result = cols.map((c) => {
    const norm = String(c.label || '').trim().toLowerCase()
    if ((counts.get(norm) || 0) <= 1) return c
    const key = String(c.key || '').trim().toLowerCase()
    const smart = smartFieldCaption(key)
    if (smart) return { ...c, label: smart }
    if (f && lm.has(`${f}::${key}`)) {
      const v = String(lm.get(`${f}::${key}`) || '').trim()
      if (v && v.toLowerCase() !== norm) return { ...c, label: v }
    }
    return c
  })
  // Second pass: if two columns still share the exact same label (e.g. MESBKDKep đoạn 1..8),
  // append their group header text if available so every column is unambiguous.
  const counts2 = new Map()
  for (const c of result) {
    const k = String(c.label || '').trim().toLowerCase()
    if (k) counts2.set(k, (counts2.get(k) || 0) + 1)
  }
  const seen2 = new Map()
  return result.map((c) => {
    const k = String(c.label || '').trim().toLowerCase()
    if ((counts2.get(k) || 0) <= 1) return c
    const idx = (seen2.get(k) || 0) + 1
    seen2.set(k, idx)
    if (c.groupHeader?.text) {
      return { ...c, label: `${c.label} (${c.groupHeader.text})` }
    }
    return { ...c, label: `${c.label} (${idx})` }
  })
}

function getCommands() {
  if (cmdCache) return cmdCache
  const raw = memStore?.commands ?? (getTableIndex().has('sys_command') ? getLocalDb().prepare(`SELECT * FROM sys_command`).all() : [])
  cmdCache = raw.map((c) => ({
    ...c,
    _normText: normalizeText(c.text),
    _urlLower: String(c.url || '').trim().toLowerCase(),
    _stateLower: String(c.state || '').trim().toLowerCase(),
    _appUpper: String(c.app || '').trim().toUpperCase(),
  }))
  return cmdCache
}

function getListInfo() {
  if (listInfoCache) return listInfoCache
  const raw = memStore?.listInfo ?? (getTableIndex().has('sys_listinfo') ? getLocalDb().prepare(`SELECT * FROM sys_listinfo`).all() : [])
  listInfoCache = raw.map((r) => ({
    ...r,
    _stateLower: String(r.state || '').trim().toLowerCase(),
    _normTitle: normalizeText(r.title),
  }))
  return listInfoCache
}

function getDmct() {
  if (dmctCache) return dmctCache
  const raw = memStore?.dmct ?? (getTableIndex().has('sys_dmct') ? getLocalDb().prepare(`SELECT * FROM sys_dmct`).all() : [])
  dmctCache = raw.map((r) => ({
    ...r,
    _mactLower: String(r.ma_ct || '').trim().toLowerCase(),
    _normTitle: normalizeText(r.ten_ct),
  }))
  return dmctCache
}

function getReports() {
  if (reportsCache) return reportsCache
  const raw = memStore?.reports ?? (getTableIndex().has('sys_reports') ? getLocalDb().prepare(`SELECT * FROM sys_reports`).all() : [])
  reportsCache = raw.map((r) => ({
    ...r,
    _stateLower: String(r.state || '').trim().toLowerCase(),
    _normText: normalizeText(r.rep_text || r.rep_title),
  }))
  return reportsCache
}

const NUMERIC_STYLES = new Set([
  'FORMAT_SL', 'FORMAT_TIEN', 'FORMAT_TIEN_NT', 'FORMAT_GIA', 'FORMAT_GIA_NT',
  'FORMAT_NUMBER', 'FORMAT_HESO', 'FORMAT_TY_GIA',
])
const CENTER_STYLES = new Set([
  'FORMAT_DATE_GRID', 'FORMAT_TIME', 'CHECKBOX', 'CHECKBOX_ROLE', 'FORMAT_STT',
])

function getGridColumns(gridIds, tableInfo, formHint) {
  const idx = getTableIndex()
  if (!memStore?.gridConfigByLowerId && !idx.has('sys_gridconfig')) return []

  for (const gid of gridIds.filter(Boolean)) {
    const rows = memStore?.gridConfigByLowerId
      ? (memStore.gridConfigByLowerId.get(String(gid).trim().toLowerCase()) || [])
      : getLocalDb()
          .prepare(
            `SELECT fieldname, fieldcaption, visible, hidden_yn, width_web, fieldposition, style,
                    frozen_yn, required_yn, editable_yn, footer_total_yn, summary_type,
                    groupheader_yn, grouplevel, grouplength, grouptext, opt_lookup
             FROM sys_gridconfig
             WHERE LOWER(gridid) = LOWER(?)
             ORDER BY CAST(COALESCE(fieldposition, 999) AS INTEGER) ASC`
          )
          .all(gid)

    const visibleRows = rows.filter((r) => {
      const vis = r.visible === null || r.visible === undefined ? true : Number(r.visible) !== 0
      const hid = Number(r.hidden_yn || 0) === 1
      return vis && !hid && r.fieldname
    })

    if (visibleRows.length > 0) {
      const seen = new Set()
      const cols = []
      for (const r of visibleRows) {
        const rawField = String(r.fieldname).trim()
        const actualKey = tableInfo ? tableInfo.colLower.get(rawField.toLowerCase()) : rawField
        if (!actualKey || seen.has(actualKey)) continue
        seen.add(actualKey)
        const w = Math.max(70, Math.min(340, Number(r.width_web) || 140))
        const style = String(r.style || '').trim().toUpperCase()
        const isNum =
          NUMERIC_STYLES.has(style) ||
          (tableInfo &&
            ['INTEGER', 'REAL'].includes(
              (tableInfo.columns.find((c) => c.name === actualKey)?.type || '').toUpperCase()
            ))
        const align = CENTER_STYLES.has(style) ? 'center' : isNum ? 'right' : 'left'
        const hasGroup = Number(r.groupheader_yn || 0) === 1 && Number(r.grouplength || 0) > 0
        cols.push({
          key: actualKey,
          label: translateCaption(formHint || gid, actualKey, r.fieldcaption),
          width: w,
          align,
          format: style || undefined,
          frozen: Number(r.frozen_yn || 0) === 1,
          required: Number(r.required_yn) === 1,
          editable: r.editable_yn === null || r.editable_yn === undefined ? true : Number(r.editable_yn) !== 0,
          footerTotal: Number(r.footer_total_yn || 0) === 1 || Boolean(r.summary_type),
          ...(hasGroup ? {
            groupHeader: {
              text: translateCaption(formHint || gid, r.grouptext, r.grouptext),
              length: Number(r.grouplength) || 1,
              level: Number(r.grouplevel) || 1,
            },
          } : {}),
          ...(r.opt_lookup ? { optLookup: String(r.opt_lookup).trim() } : {}),
        })

      }
      if (cols.length > 0) return dedupeGridCaptions(cols, formHint || gid)
    }
  }

  // Fallback to first 16 raw table columns (with Vietnamese translation if found)
  if (tableInfo) {
    return dedupeGridCaptions(tableInfo.columns
      .filter((c) => !['guid', 'stt_rec0', 'row_id'].includes(c.name.toLowerCase()))
      .slice(0, 16)
      .map((c) => ({
        key: c.name,
        label: translateCaption(formHint || tableInfo.name, c.name, c.name),
        width: 145,
        align: ['INTEGER', 'REAL'].includes((c.type || '').toUpperCase()) ? 'right' : 'left',
      })), formHint || tableInfo.name)
  }
  return []
}

const auditFields = {
  user_name0: 'Người tạo', date0: 'Ngày tạo', time0: 'Giờ tạo',
  user_name2: 'Người sửa', date2: 'Ngày sửa', time2: 'Giờ sửa',
}
const auditedLists = new Set(['listnndungmay','qcdmdvdl','qcdmnhloi','dmdungcudo',
  'activitystampto2','activitystamp','qcdmnhchitieu','qcdmvt','dmtailieuapqp',
  'mfliststation','listdmkhuon','dmnhomnndungmay','dmmayduc',
  'dmnhomkh','dmthanhtoan','dmhttt','dmnhomncc','dmquoctich',
  'dmloaick','dmdkthuongmai','dmnhomvt','dmdvt','dmvitri','mfdmfc','dmgiamuakh','mflistrouting','mfbom','mflistprocessgroup'])
const statusLists = new Set(['qcdmchitieu','qcdmloi','dmnhanvien','dmthuegtgt','dmncc','dmthuenk','dmkho','dmqddvt','dmlo','dmcp','dmbanggia',
  'mflistoperation','mfbombop','dmtailieuppap','mflistmachine','mflistlinegr','mflistline','dmdieukienep','dmhosokhuon',
  'updatetemlog', 'updatepallet'])

// Keep lookup columns in the display grid without exposing them to CRUD or imports.
function displayGrid(gridIds, table, state, columns, voucher = false) {
  const list = state.toLowerCase()
  const headerGrid = ['mfdmfc', 'dmgiamuakh', 'dmbanggia', 'mflistrouting', 'mflistprocessgroup',
    'mflistline', 'dmdieukienep', 'dmhosokhuon', 'qcdmvt', 'dmtailieuapqp'].includes(list)
  const configured = getGridColumns(headerGrid ? [state] : gridIds, null, state)
  if (!configured.length) return columns
  const stored = new Map(columns.map(column => [column.key.toLowerCase(), column]))
  const grid = configured.map(column => stored.get(column.key.toLowerCase()) || { ...column, readOnly: true })
  const status = { key: 'statusname', label: 'Trạng thái', width: 135, readOnly: true }
  if (list === 'dmvattu') {
    const expiry = grid.findIndex(column => column.key === 'ql_han_su_dung')
    grid.splice(expiry < 0 ? grid.length : expiry, 0, status)
  }
  if (auditedLists.has(list) || statusLists.has(list)) grid.push(status)
  if (auditedLists.has(list)) {
    for (const [key, label] of Object.entries(auditFields)) {
      if (list === 'activitystamp' && key.endsWith('2')) continue
      if (!grid.some(column => column.key === key)) {
        grid.push({ key, label, width: 120, readOnly: true })
      }
    }
  }
  if (list === 'dmgiamuakh' || list === 'mfbom') {
    grid.push(
      { key: 'username_appr', label: 'Người duyệt', width: 140, readOnly: true },
      { key: 'date_appr', label: 'Ngày duyệt', width: 120, readOnly: true },
      { key: 'time_appr', label: 'Giờ duyệt', width: 100, readOnly: true },
    )
  }
  if (state === 'TO2') {
    const hour = grid.findIndex(column => column.key === 'gio_gh')
    const transaction = grid.findIndex(column => column.key === 'ten_gd')
    if (transaction >= 0 && hour > transaction) {
      const [column] = grid.splice(hour, 1)
      grid.splice(transaction, 0, column)
    }
  }
  if ((list === 'wo2' || (voucher && table.colSet.has('status'))) && !grid.some(column => column.key === status.key)) {
    grid.unshift(status)
  }
  if (state.toLowerCase() === 'dmkhachhang') {
    const order = 'ma_kh ten_kh ten_kh2 ten_viet_tat ma_htmp ong_ba dien_thoai e_mail dia_chi ma_tinh ma_huyen ma_nvpt nh_kh1 nh_kh2 nh_kh3 nh_kh4 nh_kh5 ds_ma_dvcs ds_tk_cn ma_nt tk cn_max ten_cty_vat dia_chi_vat ong_ba_vat ma_so_thue kh_yn cc_yn ma_tt ma_httt ma_dkthuongmai ma_nvbh ma_vc ten_lay_gia tk_nh ten_tk ma_ngan_hang statusname'.split(' ')
    const byKey = new Map(grid.map(column => [column.key, column]))
    byKey.set('statusname', status)
    byKey.set('ten_lay_gia', { key: 'ten_lay_gia', label: 'Cách lấy giá', width: 140, readOnly: true })
    return order.map(key => byKey.get(key) || stored.get(key)).filter(Boolean)
  }
  return grid
}

export function populateGridLabels(meta, rows) {
  if (!meta.displayColumns || !rows.length) return
  const tables = getTableIndex()
  const colKeys = new Set(meta.displayColumns.map(c => c.key))
  const stateLower = String(meta.state || '').toLowerCase()
  const statuses = memStore?.statuses
    ? memStore.statuses.filter(s => String(s.state || '').toLowerCase() === stateLower)
    : (tables.has('sys_status') ? getLocalDb().prepare('SELECT * FROM sys_status WHERE lower(state)=lower(?)').all(meta.state) : [])
  const transactions = memStore?.dmmagd
    ? memStore.dmmagd.filter(g => String(g.ma_ct || '').toLowerCase() === stateLower)
    : (tables.has('sys_dmmagd') ? getLocalDb().prepare('SELECT ma_gd,ten_gd FROM sys_dmmagd WHERE lower(ma_ct)=lower(?)').all(meta.state) : [])

  const lookupMap = (tableName, keyCol, valCol, codes) => {
    if (memStore || !codes.length || !tables.has(tableName)) return new Map()
    const unique = [...new Set(codes)].slice(0, 200)
    const ph = unique.map(() => '?').join(',')
    const found = getLocalDb().prepare(`SELECT ${q(keyCol)} AS k, ${q(valCol)} AS v FROM ${q(tableName)} WHERE ${q(keyCol)} IN (${ph})`).all(...unique)
    return new Map(found.map(r => [String(r.k).trim(), r.v]))
  }

  const khMap = colKeys.has('ten_kh') ? lookupMap('dmkh', 'ma_kh', 'ten_kh', rows.filter(r => !r.ten_kh && r.ma_kh).map(r => String(r.ma_kh).trim())) : null
  const vtMap = colKeys.has('ten_vt') ? lookupMap('dmvt', 'ma_vt', 'ten_vt', rows.filter(r => !r.ten_vt && r.ma_vt).map(r => String(r.ma_vt).trim())) : null
  const khoMap = colKeys.has('ten_kho') ? lookupMap('dmkho', 'ma_kho', 'ten_kho', rows.filter(r => !r.ten_kho && r.ma_kho).map(r => String(r.ma_kho).trim())) : null
  const loiMap = colKeys.has('ten_loi') ? lookupMap('dmloi', 'ma_loi', 'ten_loi', rows.filter(r => !r.ten_loi && r.ma_loi).map(r => String(r.ma_loi).trim())) : null

  const fallbackStatusNames = { '0': 'Lập chứng từ', '1': 'Chờ duyệt', '2': 'Duyệt', '11': 'Chờ duyệt', '12': 'Duyệt', '13': 'Duyệt', '14': 'Hoàn thành', '15': 'Hoàn thành', '3': 'Hoàn thành', '4': 'Đóng / Hủy', '5': 'Đóng' }
  for (const row of rows) {
    const matches = statuses.filter(item => String(item.status) === String(row.status))
    const match = matches.find(item => String(item.loai_gd) === String(row.ma_gd))
    row.statusname ??= match?.statusname ?? matches[0]?.statusname ?? fallbackStatusNames[String(row.status)] ?? row.status
    row.ten_gd ??= transactions.find(item => String(item.ma_gd) === String(row.ma_gd))?.ten_gd
    if (khMap && !row.ten_kh && row.ma_kh) row.ten_kh = khMap.get(String(row.ma_kh).trim()) ?? ''
    if (vtMap && !row.ten_vt && row.ma_vt) row.ten_vt = vtMap.get(String(row.ma_vt).trim()) ?? ''
    if (khoMap && !row.ten_kho && row.ma_kho) row.ten_kho = khoMap.get(String(row.ma_kho).trim()) ?? ''
    if (loiMap && !row.ten_loi && row.ma_loi) row.ten_loi = loiMap.get(String(row.ma_loi).trim()) ?? ''
  }
}

function getReportParams(stateId) {
  if (!stateId || (!memStore?.reportParamsByState && !getTableIndex().has('sys_reportparams'))) return []
  const rows = memStore?.reportParamsByState
    ? (memStore.reportParamsByState.get(String(stateId).trim().toLowerCase()) || [])
    : getLocalDb().prepare(`SELECT * FROM sys_reportparams WHERE lower(stateid)=lower(?) AND coalesce(show_yn,1)<>0
        ORDER BY cast("index" as integer),rowid`).all(stateId)
  const exact = rows.some(r=>r.stateid===stateId)
  const fields = []
  for (const r of rows) {
    const key = r.column_name?.trim()
    if (!key || (exact && r.stateid!==stateId) || fields.some(f=>f.key===key)) continue
    if (key==='cdieu_chuyen' && /^InBCTonTheo(Lo|Vitri)$/i.test(stateId)) continue
    const kind = r.control_type
    const label = translateCaption(stateId,key,r.column_title || key)
    const type = /^c?ma_dvcs$/i.test(key) ? 'chip' :
      ['options','chosen'].includes(kind) ? 'select' :
      ['lookup','time','date'].includes(kind) ? kind : kind==='number_html'?'number':'text'
    let options
    if (key === 'cgroup' && stateId === 'InBCTonTheoLo') options = ['Không', 'Có']
    else if (key === 'in_tong_sl' && stateId === 'InBCTHNXT') options = ['Không in dòng tổng cộng', 'In dòng tổng cộng']
    else if (key === 'cgroup' && /^InBC/i.test(stateId)) options = ['Chọn', 'Loại vật tư', ...Array.from({ length: 5 }, (_, i) => 'Nhóm VT ' + (i + 1))]
    else if (/^c?status/i.test(key) && (memStore?.statuses || getTableIndex().has('sys_status'))) {
      const stRows = memStore?.statuses
        ? [...new Set(memStore.statuses.map(s => s.statusname).filter(v => v && String(v).trim()))].slice(0, 15).map(statusname => ({ statusname }))
        : getLocalDb().prepare('SELECT DISTINCT statusname FROM sys_status WHERE statusname IS NOT NULL AND trim(statusname) <> \'\' ORDER BY status LIMIT 15').all()
      options = ['Tất cả', ...stRows.map(s => s.statusname)]
    } else if (/^c?(ma_gd|giaodich)/i.test(key) && (memStore?.dmmagd || getTableIndex().has('sys_dmmagd'))) {
      const gdRows = memStore?.dmmagd
        ? [...new Set(memStore.dmmagd.map(g => g.ten_gd).filter(v => v && String(v).trim()))].slice(0, 15).map(ten_gd => ({ ten_gd }))
        : getLocalDb().prepare('SELECT DISTINCT ten_gd FROM sys_dmmagd WHERE ten_gd IS NOT NULL AND trim(ten_gd) <> \'\' LIMIT 15').all()
      options = ['Tất cả', ...gdRows.map(g => g.ten_gd)]
    } else if (/^c?ma_nt$/i.test(key) && (memStore?.dmnt || getTableIndex().has('dmnt'))) {
      const ntRows = memStore?.dmnt || getLocalDb().prepare('SELECT ma_nt FROM dmnt ORDER BY ma_nt').all()
      options = ['Tất cả', ...ntRows.map(n => n.ma_nt)]
    } else if (/^c?(ma_ca|ca)$/i.test(key) && (memStore?.dmca || getTableIndex().has('dmca'))) {
      const caRows = memStore?.dmca || getLocalDb().prepare('SELECT ten_ca FROM dmca ORDER BY ma_ca').all()
      options = ['Tất cả', ...caRows.map(c => c.ten_ca)]
    } else if (/^cgroup/i.test(key)) {
      options = ['Không nhóm', 'Mã vật tư', 'Khách hàng', 'Kho', 'Nhóm VT 1', 'Nhóm VT 2']
    } else if (key.endsWith('_yn')) options = ['Không', 'Có']
    else options = ['Chọn', 'Tất cả']
    if (['SOBCDSTheoNhomVT','InBCTonTheoKho','InBCTonKho'].includes(stateId) && ['cgroup','cgroup_by'].includes(key)) {
      const form = /form\s*=\s*'([^']+)'/i.exec(r.where_clause || '')?.[1]
      const groups = memStore?.groupOptions?.filter(o=>o.form===form)
      if (groups?.length) options = [{value:'',label:'Chọn'}, ...groups.map(o=>({value:o.form_value,label:o.form_name}))]
    }
    const lookupTable = String(r.load_from||'').replace(/^LK_/i,'').replace(/_report$/i,'').toLowerCase()
    const table = /^dm[a-z0-9_]+$/.test(lookupTable) && getTableIndex().get(lookupTable)
    const lookup = table && table.colSet.has(r.form_value) && table.colSet.has(r.form_name)
      ? [table.name,r.form_value,r.form_name] : null
    fields.push({key,label,type,lookup,multiple:!!Number(r.multi_sel_yn),required:!!Number(r.required_yn),
      defaultValue:r.value_df || '',options})
  }
  function moveBefore(key, before) {
    const index=fields.findIndex(f=>f.key===key)
    if(index<0 || !fields.some(f=>f.key===before))return
    const [item]=fields.splice(index,1)
    fields.splice(fields.findIndex(f=>f.key===before),0,item)
  }
  if(stateId==='SOBKLenhGiaoHang') moveBefore('dto_gh','cso_ct')
  if(stateId==='InBKNhap') {
    moveBefore('cma_gd','cgroup_yn')
    moveBefore('ctk_vt','cma_vv')
  }
  if(stateId==='InTHNhap') moveBefore('cma_vv','ctk_vt')
  if(stateId==='InTHXuat') moveBefore('cnh_vt7','ctk_vt')
  if(stateId==='InTHNhap') moveBefore('cma_ct','cma_dvcs')
  if (stateId==='SOBC2ChiTieu' && fields.filter(f=>f.key==='cgroup').length===1) {
    const i=fields.findIndex(f=>f.key==='cgroup')
    if(i>=0) fields.splice(i+1,0,{...fields[i],key:'cgroup2'})
  }
  return fields
}

function searchParams(code) {
  const rows = memStore?.advSearchByState
    ? (memStore.advSearchByState.get(code) || [])
    : getLocalDb().prepare(`SELECT * FROM sys_advance_search_params
        WHERE stateid=? AND show_yn=1 ORDER BY ph_yn DESC, "index"`).all(code)
  return rows.map(r=>{
    const key = r.column_name
    const column = r.column_compare || key
    const range = /^(ngay_ct|so_ct|t_so_luong|t_tien|t_tt)[12]$/.test(key)
    return {key:range ? (key.endsWith('1')?'min_':'max_')+column : column,
      label:translateCaption(code,key,r.column_title),type:r.control_type,detail:!r.ph_yn}
  })
}

export function resolvePageMetadata({ route = '', label = '', moduleCode = '', app = 'ERP' }) {
  const idx = getTableIndex()
  const stats = getStatsMap()
  const routeLower = String(route).replace(/^#/, '').trim().toLowerCase()
  const strippedMes = app === 'MES' && routeLower.startsWith('/mes/') ? routeLower.slice(4) : routeLower
  const normLabel = normalizeText(label)
  const expected = app === 'ERP' ? erpViews.get(routeLower) : mesViews.get(routeLower)
  const cmds = getCommands()

  // 1. Find matching sys_command entry
  let cmd =
    cmds.find((c) => c._urlLower === routeLower || c._urlLower === strippedMes) ||
    cmds.find((c) => c._normText && c._normText === normLabel && (!app || c._appUpper === app.toUpperCase())) ||
    cmds.find((c) => c._normText && c._normText === normLabel)

  const code = String(route).split('/').pop()
  if (app==='MES' && routeLower==='/mes/vouchers/cnkhuon') {
    const table=idx.get('mes_oi_van_hanh_khuon')
    if (table) return {found:true,kind:'voucher',title:(label||'CHỨC NĂNG LÊN KHUÔN').toUpperCase(),table:table.name,
      columns:getGridColumns(['CNKhuon','mes_oi_van_hanh_khuon'],table,'CNKhuon')}
  }
  if (app==='MES' && routeLower==='/mes/vouchers/cnsetupmay') {
    const table=idx.get('mes_oi_setup_may')
    if (table) return {found:true,kind:'voucher',title:(label||'CHỨC NĂNG SETUP, VẬN HÀNH MÁY').toUpperCase(),table:table.name,
      columns:getGridColumns(['CNSetupMay','mes_oi_setup_may'],table,'CNSetupMay')}
  }
  if (app==='MES' && routeLower==='/mes/qc/dmchiphi') {
    const table=idx.get('dmcp')
    if (table) return {found:true,kind:'list',title:(label||'DANH MỤC KHAI BÁO CHI PHÍ').toUpperCase(),table:table.name,
      pkey:'ma_cp',remoteApproxRows:stats.get('dmcp')?.remote_approx_rows ?? null,
      columns:getGridColumns(['DMChiPhi','dmcp'],table,'DMChiPhi')}
  }
  const state = cmd?.state ? String(cmd.state).trim() : ''
  const stateLower = state.toLowerCase()

  // 2. Match sys_listinfo (Master data)
  const listInfos = getListInfo()
  let li =
    (stateLower && listInfos.find((r) => r._stateLower === stateLower)) ||
    listInfos.find((r) => r._normTitle && r._normTitle === normLabel)

  if (expected !== 'report' && expected !== 'voucher' && li && li.table_name) {
    const tInfo = idx.get(String(li.table_name).trim().toLowerCase())
    if (tInfo) {
      const st = stats.get(tInfo.name.toLowerCase())
      const columns = getGridColumns(
        [li.gridid_list, li.state, state, tInfo.name],
        tInfo,
        li.state || state
      )
      return {
        found: true,
        kind: expected === 'voucher' ? 'voucher' : 'list',
        title: (label || li.title || tInfo.name).toUpperCase(),
        table: tInfo.name,
        pkey: li.pkey || '',
        displayColumns: displayGrid([li.gridid_list, li.state, state, tInfo.name], tInfo, li.state || state, columns),
        state: li.state,
        whereDef: String(li.where_def || '').trim(),
        unitLoginYn: Boolean(li.unit_login_yn),
        remoteApproxRows: st?.remote_approx_rows ?? null,
        columns,
      }
    }
  }

  // 3. Match sys_dmct (Voucher)
  const dmcts = getDmct()
  const paramsCtLower = String(cmd?.paramsct || '').trim().toLowerCase()
  const cmdUrlTail = String(cmd?._urlLower || '').split('/').filter(Boolean).pop() || ''
  let dm =
    (expected === 'voucher' && dmcts.find(d=>d._mactLower===code.toLowerCase())) ||
    (stateLower && dmcts.find((r) => r._mactLower === stateLower)) ||
    (paramsCtLower && dmcts.find((r) => r._mactLower === paramsCtLower)) ||
    (cmdUrlTail && dmcts.find((r) => r._mactLower === cmdUrlTail)) ||
    dmcts.find((r) => r._normTitle && r._normTitle === normLabel) ||
    dmcts.find((r) => r._normTitle && normLabel && (r._normTitle.includes(normLabel) || normLabel.includes(r._normTitle)))

  if (expected !== 'report' && expected !== 'list' && dm && dm.m_ph) {
    const tInfo = idx.get(String(dm.m_ph).trim().toLowerCase())
    if (tInfo) {
      const st = stats.get(tInfo.name.toLowerCase())
      const columns = getGridColumns(
        [dm.ma_ct, dm.gridid_list, state, `${dm.ma_ct}${dm.m_ph}`, tInfo.name],
        tInfo,
        dm.ma_ct
      )
      return {
        found: true,
        kind: 'voucher',
        advanced: searchParams(dm.ma_ct),
        displayColumns: displayGrid([dm.ma_ct, dm.gridid_list, state, `${dm.ma_ct}${dm.m_ph}`, tInfo.name], tInfo, dm.ma_ct, columns, true),
        title: (label || dm.ten_ct || tInfo.name).toUpperCase(),
        table: tInfo.name,
        detailTable: dm.m_ct ? String(dm.m_ct).toLowerCase() : null,
        state: dm.ma_ct,
        whereDef: String((listInfos.find((r) => r._stateLower === dm._mactLower) || li)?.where_def || '').trim(),
        unitLoginYn: Boolean((listInfos.find((r) => r._stateLower === dm._mactLower) || li)?.unit_login_yn),
        remoteApproxRows: st?.remote_approx_rows ?? null,
        columns,
      }
    }
  }

  // 4. Match sys_reports (Report — returns real filter parameters + grid columns)
  const reports = getReports()
  let rep =
    reports.find(r=>r.state===code) ||
    (stateLower && reports.find((r) => r._stateLower === stateLower)) ||
    reports.find((r) => r._normText && r._normText === normLabel)

  if (rep && (!expected || expected === 'report')) {
    const filters = getReportParams(rep.state)
    const columns = getGridColumns([rep.gridid, rep.state], null, rep.state)
    const templates = reports.filter(r=>r.state===rep.state)
      .sort((a,b)=>String(a.rep_id).localeCompare(String(b.rep_id)))
      .map(r=>({name:(r.rep_text || r.rep_title || r.state).trim(),title:r.rep_title,repId:String(r.rep_id || '001').trim(),gridId:String(r.gridid || rep.state || '').trim(),columns:getGridColumns([r.gridid],null,r.state)}))
    const fallbackTemplateCols = templates.find(t => t.columns.length)?.columns || columns
    for (const t of templates) {
      if (!t.columns.length && fallbackTemplateCols.length) t.columns = fallbackTemplateCols
    }
    // The 1002 screen defaults to the inventory-count template and positions
    // closing stock before the count variance, unlike the saved grid metadata.
    const inventoryCount = rep.state === 'InBCTHNXT'
      ? templates.find(template => template.name === 'Mẫu tách số lượng kiểm kê') : null
    if (inventoryCount) {
      const varianceIndex = inventoryCount.columns.findIndex(column => column.key === 'sl_cl_kk')
      const closingIndex = inventoryCount.columns.findIndex(column => column.key === 'ton_cuoi')
      if (varianceIndex >= 0 && closingIndex >= 0 && varianceIndex < closingIndex) {
        const [closing] = inventoryCount.columns.splice(closingIndex, 1)
        inventoryCount.columns.splice(varianceIndex, 0, closing)
      }
    }
    return {
      found: true,
      kind: 'report',
      title: (label || rep.rep_text || rep.rep_title || '').toUpperCase(),
      templates,
      defaultTemplate: inventoryCount?.name,
      printTitle: (rep.rep_title || label || '').replace(/^Báo cáo\s+/i, '').toUpperCase(),
      state: rep.state,
      table: null,
      filters,
      columns,
    }
  }

  if (expected === 'report') return { found: false }

  // 5. Fallback: match by exact state/url suffix against known local tables
  const lastSeg = routeLower.split('/').filter(Boolean).pop() || ''
  const cleanSeg = lastSeg.replace(/[^a-z0-9_]/g, '')
  if (cleanSeg && idx.has(cleanSeg) && !cleanSeg.startsWith('sys_') && !cleanSeg.startsWith('_')) {
    const tInfo = idx.get(cleanSeg)
    const st = stats.get(tInfo.name.toLowerCase())
    return {
      found: true,
      kind: 'list',
      title: (label || tInfo.name).toUpperCase(),
      table: tInfo.name,
      remoteApproxRows: st?.remote_approx_rows ?? null,
      columns: getGridColumns([state, tInfo.name], tInfo, tInfo.name),
    }
  }

  return { found: false }
}

export function queryLocalTable(tableName, query = {}) {
  if (isDeniedTable(tableName)) {
    const err = new Error('Bảng này bị hạn chế truy cập.')
    err.status = 403
    throw err
  }
  const tInfo = getTableIndex().get(String(tableName).toLowerCase())
  if (!tInfo) {
    const err = new Error(`Không tìm thấy bảng "${tableName}" trong local DB.`)
    err.status = 404
    throw err
  }

  const page = Math.max(1, Number(query.page || 1) || 1)
  const limit = Math.min(200, Math.max(1, Number(query.limit || 50) || 50))
  const offset = (page - 1) * limit
  const search = String(query.search || '').trim()

  const where = []
  const params = []

  for (const [k, raw] of Object.entries(query)) {
    if (!k.startsWith('filter_')) continue
    const col = k.slice('filter_'.length)
    const range = /^(min|max)_(ngay_ct|so_ct|t_so_luong|t_tien2|t_tien|t_tt)$/.exec(col)
    if (range && raw !== '') {
      const actual = tInfo.colLower.get(range[2])
      if (!actual) continue
      const numeric = range[2].startsWith('t_')
      const expr = numeric ? `CAST(${q(actual)} AS REAL)` : range[2] === 'ngay_ct' ? `substr(${q(actual)},1,10)` : q(actual)
      where.push(`${expr} ${range[1] === 'min' ? '>=' : '<='} ?`)
      params.push(numeric ? Number(raw) : String(raw))
      continue
    }
    const actual = tInfo.colLower.get(col.toLowerCase())
    if (!actual && raw && tInfo.colSet.has('stt_rec') && /^(ma_vt|so_ct_\w+|so_po|so_do)$/.test(col)) {
      const code=String(query.route||'').split('/').pop()
      const source=getLocalDb().prepare('SELECT gridid_list FROM sys_dmct WHERE ma_ct=? AND lower(m_ph)=lower(?)').get(code,tInfo.name)
      const lines=getTableIndex().get(source?.gridid_list?.split(',')[0].slice(code.length).toLowerCase())
      if(lines?.name.startsWith('ct') && lines.colSet.has('stt_rec') && lines.colSet.has(col)) {
        where.push(`stt_rec IN (SELECT stt_rec FROM ${q(lines.name)} WHERE ${q(col)} LIKE ?)`)
        params.push('%'+String(raw).trim()+'%')
      }
      continue
    }
    const val = String(raw || '').trim()
    if (!actual || !val) continue
    where.push(`CAST(${q(actual)} AS TEXT) LIKE ?`)
    params.push(`%${val}%`)
  }

  if (search) {
    const cols = tInfo.columns.slice(0, 14)
    if (cols.length > 0) {
      where.push(`(${cols.map((c) => `CAST(${q(c.name)} AS TEXT) LIKE ?`).join(' OR ')})`)
      cols.forEach(() => params.push(`%${search}%`))
    }
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
  const sortActual = query.sort ? tInfo.colLower.get(String(query.sort).toLowerCase()) : null
  const sortDir = String(query.dir || 'asc').toLowerCase() === 'desc' ? 'DESC' : 'ASC'
  const orderSql = sortActual ? `ORDER BY ${q(sortActual)} ${sortDir}` : `ORDER BY rowid DESC`

  const conn = getLocalDb()
  const countRow = conn.prepare(`SELECT COUNT(*) AS total FROM ${q(tInfo.name)} ${whereSql}`).get(...params)
  const rows = conn
    .prepare(`SELECT rowid AS _rowid, * FROM ${q(tInfo.name)} ${whereSql} ${orderSql} LIMIT ? OFFSET ?`)
    .all(...params, limit, offset)

  if(tInfo.name==='mes_oi_van_hanh_khuon' && conn.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='_local_mold_checks'").get()){
    const read=conn.prepare('SELECT data FROM _local_mold_checks WHERE rid=? AND ref=?')
    for(const row of rows)row.moldChecks=JSON.parse(read.get(row._rowid,row.id_vh)?.data??'{}')
  }
  return {
    table: tInfo.name,
    page,
    limit,
    localTotal: Number(countRow?.total || 0),
    rows: rows.map((r) => ({ ...r, id: r._rowid })),
  }
}

export function saveLocalBatch(operations) {
  if (!Array.isArray(operations) || !operations.length) throw Error('Chưa có dữ liệu để lưu.')
  const db=getLocalDb()
  db.exec('BEGIN IMMEDIATE')
  try {
    const  results =operations.map(({table,id,values,remove,checks})=>{
      if (remove) {
        const result=deleteLocalRows(table,remove)
        if (result.changes!==remove.length) throw Error('Dòng đã thay đổi. Hãy tải lại dữ liệu.')
        return result
      }
      const result=id==null?insertLocalRow(table,values):updateLocalRow(table,id,values)
      if (id!=null&&!result.changes) throw Error('Không tìm thấy dòng cần cập nhật trong '+table)
      const rid=id??result.id
      if(table==='mes_oi_van_hanh_khuon' && values.id_vh && checks){
        db.exec('CREATE TABLE IF NOT EXISTS _local_mold_checks (rid INTEGER PRIMARY KEY,ref TEXT NOT NULL,data TEXT NOT NULL)')
        db.prepare('INSERT OR REPLACE INTO _local_mold_checks VALUES (?,?,?)').run(rid,values.id_vh,JSON.stringify(checks))
      }
      return {...result,id:rid}
    })
    db.exec('COMMIT')
    return results
  } catch(error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function itemBalances() {
  const db=getLocalDb()
  const parts=[]
  if(getTableIndex().has('cdvt')) parts.push('SELECT ma_kho,ma_vt,ton00 FROM cdvt')
  if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='_local_stock_ledger'").get())
    parts.push('SELECT ma_kho,ma_vt,CASE WHEN nxt=1 THEN so_luong ELSE -so_luong END ton00 FROM _local_stock_ledger')
  if(!parts.length) return []
  return db.prepare('SELECT ma_kho,ma_vt,round(sum(ton00),6) ton00 FROM ('+parts.join(' UNION ALL ')+') GROUP BY ma_kho,ma_vt').all()
}

export function warehouseBalances(){
  const db=getLocalDb()
  const index=getTableIndex()
  const parts=[]
  if(index.has('cdvt13'))parts.push("SELECT ma_kho,ma_vi_tri,ma_vt,ma_lo,so_seri_vt,ton13 FROM cdvt13")
  if(index.has('dmlo'))parts.push("SELECT ma_kho,ma_vi_tri,ma_vt,ma_lo,'' so_seri_vt,ton13 FROM dmlo l WHERE ton13>0 AND trim(coalesce(ma_vi_tri,''))<>'' "+
    (index.has('cdvt13')?"AND NOT EXISTS(SELECT 1 FROM cdvt13 c WHERE c.ma_kho=l.ma_kho AND c.ma_vt=l.ma_vt AND c.ma_lo=l.ma_lo AND c.ma_vi_tri=l.ma_vi_tri)":""))
  if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='_local_stock_ledger'").get())
    parts.push("SELECT ma_kho,ma_vi_tri,ma_vt,ma_lo,'' so_seri_vt,CASE WHEN nxt=1 THEN so_luong ELSE -so_luong END ton13 FROM _local_stock_ledger")
  if(!parts.length)return []
  return db.prepare(`SELECT ma_kho,ma_vi_tri,ma_vt,ma_lo,group_concat(nullif(so_seri_vt,'')) so_seri_vt,
    round(sum(ton13),4) ton13 FROM (${parts.join(' UNION ALL ')})
    GROUP BY ma_kho,coalesce(ma_vi_tri,''),ma_vt,coalesce(ma_lo,'') HAVING sum(ton13)>0`).all()
}

export function priceImportHistory(){
  const db=getLocalDb()
  if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='_local_price_imports'").get())return []
  return db.prepare('SELECT imported_at,data FROM _local_price_imports ORDER BY rowid DESC').all()
    .map(row=>({...JSON.parse(row.data),imported_at:row.imported_at}))
}

export function importSellingPrices(rows){
  if(!Array.isArray(rows)||!rows.length||rows.length>1000)throw Error('Chọn từ 1 đến 1.000 dòng giá.')
  const db=getLocalDb()
  db.exec('BEGIN IMMEDIATE')
  try{
    db.exec('CREATE TABLE IF NOT EXISTS _local_price_imports(imported_at TEXT,data TEXT)')
    const log=db.prepare("INSERT INTO _local_price_imports VALUES(datetime('now','localtime'),?)")
    const hasList=db.prepare("SELECT 1 FROM dmbanggia WHERE trim(ma_bang_gia)=? AND status='1'")
    const duplicate=db.prepare("SELECT 1 FROM dmbanggiact WHERE trim(ma_bang_gia)=? AND trim(ma_vt)=? AND coalesce(trim(ma_kh),'')=? AND trim(dvt)=? AND trim(ma_nt)=? AND coalesce(sl_min,0)=? AND date(ngay_bd,'+7 hours')<=? AND date(ngay_kt,'+7 hours')>=?")
    const validDate=v=>/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
    for(const [index,raw] of rows.entries()){
      const error=message=>{throw Error('Dòng '+(index+2)+' – '+message)}
      const value=k=>String(raw[k]??'').trim()
      const ma_bang_gia=value('ma_bang_gia'),ma_vt=value('ma_vt'),ma_kh=value('ma_kh'),dvt=value('dvt')
      const ma_nt=value('ma_nt').toUpperCase(),ngay_bd=value('ngay_bd'),ngay_kt=value('ngay_kt')
      const sl_min=Number(value('sl_min')||0),gia_nt=Number(value('gia_nt'))
      if(!hasList.get(ma_bang_gia))error('Bảng giá không tồn tại hoặc không hoạt động.')
      if(!ma_vt||!dvt||!ma_nt)error('Thiếu mã vật tư, ĐVT hoặc ngoại tệ.')
      if(!validDate(ngay_bd)||!validDate(ngay_kt)||ngay_bd>ngay_kt)error('Kiểm tra ngày hiệu lực theo định dạng YYYY-MM-DD.')
      if(!Number.isFinite(gia_nt)||gia_nt<=0||!Number.isFinite(sl_min)||sl_min<0)error('Đơn giá hoặc số lượng không hợp lệ.')
      if(duplicate.get(ma_bang_gia,ma_vt,ma_kh,dvt,ma_nt,sl_min,ngay_kt,ngay_bd))error('Trùng khoảng hiệu lực của giá hiện có.')
      const record={ma_bang_gia,ma_vt,ma_kh,dvt,ma_nt,ngay_bd,ngay_kt,sl_min,gia_nt,gia:ma_nt==='VND'?gia_nt:null,loai_gia:ma_kh?3:1}
      insertLocalRow('dmbanggiact',record)
      log.run(JSON.stringify(record))
    }
    db.exec('COMMIT')
    return {inserted:rows.length}
  }catch(error){db.exec('ROLLBACK');throw error}
}

export function insertLocalRow(tableName, body = {}) {
  if (isDeniedTable(tableName) || tableName.startsWith('_')) {
    const err = new Error('Không được phép ghi bảng này.')
    err.status = 403
    throw err
  }
  const tInfo = getTableIndex().get(String(tableName).toLowerCase())
  if (!tInfo) {
    const err = new Error(`Không tìm thấy bảng "${tableName}".`)
    err.status = 404
    throw err
  }

  const cols = []
  const vals = []
  for (const [k, v] of Object.entries(body)) {
    const actual = tInfo.colLower.get(k.toLowerCase())
    if (!actual) continue
    cols.push(q(actual))
    vals.push(v === '' || v === undefined ? null : v)
  }
  if (cols.length === 0) {
    const err = new Error('Không có cột hợp lệ để thêm mới.')
    err.status = 400
    throw err
  }

  const conn = getLocalDb()
  const res = conn
    .prepare(`INSERT INTO ${q(tInfo.name)} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`)
    .run(...vals)
  return { ok: true, id: Number(res.lastInsertRowid) }
}

export function updateLocalRow(tableName, rowid, body = {}) {
  if (isDeniedTable(tableName) || tableName.startsWith('_')) {
    const err = new Error('Không được phép sửa bảng này.')
    err.status = 403
    throw err
  }
  const tInfo = getTableIndex().get(String(tableName).toLowerCase())
  if (!tInfo) {
    const err = new Error(`Không tìm thấy bảng "${tableName}".`)
    err.status = 404
    throw err
  }

  const sets = []
  const vals = []
  for (const [k, v] of Object.entries(body)) {
    const actual = tInfo.colLower.get(k.toLowerCase())
    if (!actual) continue
    sets.push(`${q(actual)} = ?`)
    vals.push(v === '' || v === undefined ? null : v)
  }
  if (sets.length === 0) {
    const err = new Error('Không có cột hợp lệ để cập nhật.')
    err.status = 400
    throw err
  }

  const conn = getLocalDb()
  const res = conn
    .prepare(`UPDATE ${q(tInfo.name)} SET ${sets.join(', ')} WHERE rowid = ?`)
    .run(...vals, Number(rowid))
  return { ok: true, changes: Number(res.changes) }
}

export function deleteLocalRows(tableName, ids = []) {
  if (isDeniedTable(tableName) || tableName.startsWith('_')) {
    const err = new Error('Không được phép xóa bảng này.')
    err.status = 403
    throw err
  }
  const tInfo = getTableIndex().get(String(tableName).toLowerCase())
  if (!tInfo) {
    const err = new Error(`Không tìm thấy bảng "${tableName}".`)
    err.status = 404
    throw err
  }
  const numIds = ids.map((x) => Number(x)).filter((x) => Number.isInteger(x) && x > 0)
  if (!numIds.length) return { ok: true, changes: 0 }

  const conn = getLocalDb()
  if (tInfo.colSet.has('stt_rec')) {
    const doomed = conn
      .prepare(`SELECT stt_rec FROM ${q(tInfo.name)} WHERE rowid IN (${numIds.map(() => '?').join(', ')})`)
      .all(...numIds)
    for (const r of doomed) {
      if (r.stt_rec) unpostVoucherInventory(conn, r.stt_rec)
    }
  }
  const res = conn
    .prepare(`DELETE FROM ${q(tInfo.name)} WHERE rowid IN (${numIds.map(() => '?').join(', ')})`)
    .run(...numIds)
  return { ok: true, changes: Number(res.changes) }
}

// Store form-only fields and editable line grids separately from the sampled production schema.
export function formTable(route) {
  const base = productionRoutes.find(entry => entry[3] === route && entry[4] === 'voucher')
  const mes = mesVoucherRoutes.has(route)
  if ((!base && !mes) || route === '/SO/ChiThiLoXuat') throw new Error('Chứng từ không hợp lệ')
  const mesLabel = mes ? mesRoutes.flatMap(([, , pages]) => pages).find(([, r]) => (r.startsWith('/MES/') ? r : '/MES' + r) === route)?.[0] : undefined
  const meta = resolvePageMetadata({route, label:base?.[2] || mesLabel, moduleCode:base?.[0], app:mes?'MES':'ERP'})
  if (!meta.table || isDeniedTable(meta.table) || meta.kind !== 'voucher') throw new Error('Không có bảng chứng từ')
  return meta
}

import {byParent as voucherViews} from '../../src/data/overview.js'

function primaryRows(route,lines,grid){
  const view=voucherViews[route]
  const primary=lines?.[view?.details[0]] ?? lines?.[grid]
  if(Array.isArray(primary))return primary
  return view ? [] : Object.values(lines??{}).find(Array.isArray)??[]
}

export function readVoucher(route, id, preview) {
  const {table, columns} = formTable(route)
  const code=route.split('/').pop()
  const gridCode=code==='DX2'?'HDA':code
  const config = getDmct().find((d) => String(d.ma_ct || '').trim() === gridCode)
  const grids=String(config?.gridid_list||'').split(',').filter(Boolean).map(grid=>{
    const names=new Set()
    const cols=getGridColumns([grid],null,grid).map(c=>{
      let label = c.label
      if(grid==='SO1ct64') label=({sl_rev:'Số lượng revise',gia_chuan:'Giá chuẩn',gia_nt2:'Giá bán',gia_chenh_lech:'Giá chênh lệch'})[c.key]||label
      if(names.has(label)) {
        const suffix = /_qd$/.test(c.key)?'quy đổi':/_nt/.test(c.key)?'ngoại tệ':'quy đổi'
        const base=label+' ('+suffix+')'
        label=base
        for(let n=2;names.has(label);n++) label=base+' '+n
      }
      names.add(label)
      return {...c,label}
    })
    if (grid === 'IQCctiqc' || grid === 'PQCctpqc') {
      const resultIndex = cols.findIndex(column => column.key === 'ket_qua')
      const samples = []
      for (let i = 1; i <= 10; i++) {
        samples.push({key: 'gia_tri' + i, label: 'Giá trị mẫu ' + i, width: 120},
          {key: 'kq_danh_gia' + i, label: 'Kết quả mẫu ' + i, width: 120})
      }
      const existing = new Set(cols.map(column => column.key))
      cols.splice(resultIndex < 0 ? cols.length : resultIndex, 0, ...samples.filter(column => !existing.has(column.key)))
    }
    return {grid,cols}
  })
  if (!id) {
    const draft = {columns, grids, fields: {}, lines: {}}
    if (preview && ['SO1','PO1'].includes(code)) {
      draft.nextNumber = generateVoucherIdentity(getLocalDb(),getTableIndex().get(table.toLowerCase()),code,preview.branch,preview.date).so_ct
    }
    return draft
  }
  const db = getLocalDb()
  const row = db.prepare(`SELECT * FROM ${q(table)} WHERE rowid=?`).get(Number(id))
  if (!row) throw new Error('Không tìm thấy chứng từ')
  const hasForms = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='_local_forms'").get()
  const extra = hasForms && db.prepare('SELECT data FROM _local_forms WHERE source=? AND rid=?').get(table, Number(id))
  const {fields = {}, lines = {}} = extra ? JSON.parse(extra.data) : {}
  for (const [k, v] of Object.entries(row)) {
    if (fields[k] === undefined && v !== null && v !== undefined) fields[k] = v
  }
  for (const {key} of columns) fields[key] = row[key] ?? fields[key] ?? ''
  const statusMap = { '0': 'Lập chứng từ', '1': 'Chờ duyệt', '2': 'Duyệt', '11': 'Chờ duyệt', '12': 'Duyệt', '13': 'Duyệt', '14': 'Hoàn thành', '15': 'Hoàn thành', '3': 'Hoàn thành', '4': 'Đóng / Hủy', '5': 'Đóng' }
  if (fields.status !== undefined && fields.status !== '' && !fields.statusname) {
    fields.statusname = statusMap[String(fields.status)] ?? String(fields.status)
  }
  let rawLines = []
  if(!extra && row.stt_rec) {
    for(const {grid,cols} of grids){
      const src=getTableIndex().get(grid.slice(gridCode.length).toLowerCase())
      if(!src?.name.startsWith('ct') || !src.colSet.has('stt_rec'))continue
      const detail=db.prepare(`SELECT * FROM ${q(src.name)} WHERE stt_rec=? OR trim(stt_rec)=trim(?) ORDER BY rowid`).all(row.stt_rec, String(row.stt_rec))
      populateGridLabels({ displayColumns: cols, state: grid }, detail)
      if (grid===grids[0].grid) rawLines = detail
      lines[grid]=detail.map(r=>Object.fromEntries(cols.map(c=>[c.label,r[c.key]??''])))
    }
  } else if (extra && grids[0]) {
    const savedRows = primaryRows(route,lines,grids[0].grid)
    const colByLabel = new Map(grids[0].cols.map(c => [c.label, c.key]))
    rawLines = savedRows.map(r => {
      const obj = {}
      for (const [lbl, val] of Object.entries(r || {})) {
        obj[colByLabel.get(lbl) || lbl] = val
      }
      return obj
    })
  }
  const linkedFlow = buildVoucherProcessChain(db, getTableIndex(), gridCode, row)
  return {columns, grids, fields, lines, rawLines, linkedFlow}
}

const VOUCHER_CHAINS = [
  [
    ['SQ1', '/SO/SQ1', 'ph61', 'Phiếu báo giá'],
    ['SO1', '/SO/SO1', 'ph64', 'Đơn hàng bán'],
    ['TO2', '/SO/TO2', 'ph96', 'Lệnh giao hàng'],
    ['HDA', '/SO/HDA', 'ph81', 'Xuất kho bán hàng'],
    ['HDF', '/SO/HDF', 'ph76', 'Hàng bán trả lại'],
  ],
  [
    ['BG0', '/PO/BG0', 'phbgncc', 'Báo giá NCC'],
    ['PR0', '/PO/PR0', 'ph91', 'Yêu cầu mua hàng'],
    ['PO1', '/PO/PO1', 'ph94', 'Đơn hàng mua'],
    ['YCN', '/PO/YCN', 'phycn', 'Yêu cầu nhập hàng'],
    ['PR1', '/PO/PR1', 'ph77', 'Phiếu nhập mua'],
    ['PXC', '/PO/PXC', 'ph86', 'Xuất trả NCC'],
  ],
  [
    ['DNV', '/IN/DNV', 'phdnv', 'Yêu cầu nhập kho'],
    ['PND', '/IN/PND', 'ph74', 'Phiếu nhập kho'],
  ],
  [
    ['DXV', '/IN/DXV', 'phdxnvl', 'Yêu cầu xuất kho'],
    ['PXA', '/IN/PXA', 'ph84', 'Phiếu xuất kho'],
  ],
]

function buildVoucherProcessChain(db, idx, code, row) {
  const chain = VOUCHER_CHAINS.find((c) => c.some(([k]) => k === code))
  if (!chain || !row) return { steps: [], docs: [] }
  const soCt = String(row.so_ct || '').trim()
  const refNums = [row.so_ct, row.so_dh, row.so_hd, row.so_ct_so1_goc, row.so_ct_po1_goc, row.so_ct_hda]
    .map((v) => String(v || '').trim())
    .filter(Boolean)
  const maKh = String(row.ma_kh || '').trim()
  const docs = []
  for (const [stepCode, stepRoute, tbl, stepLabel] of chain) {
    const tInfo = idx.get(tbl)
    if (!tInfo) continue
    const refCols = ['so_ct', 'so_dh', 'so_hd', 'so_ct_so1_goc', 'so_ct_po1_goc', 'so_ct_hda'].filter((c) => tInfo.colSet.has(c))
    let matched = []
    if (refNums.length && refCols.length) {
      const conds = []
      const args = []
      for (const rc of refCols) {
        for (const num of refNums) {
          conds.push(`trim(${q(rc)}) = ?`)
          args.push(num)
        }
      }
      matched = db.prepare(`SELECT rowid AS id, * FROM ${q(tInfo.name)} WHERE ${conds.join(' OR ')} ORDER BY rowid DESC LIMIT 5`).all(...args)
    }
    if (!matched.length && maKh && tInfo.colSet.has('ma_kh')) {
      matched = db.prepare(`SELECT rowid AS id, * FROM ${q(tInfo.name)} WHERE trim(ma_kh) = ? ORDER BY rowid DESC LIMIT 2`).all(maKh)
    }
    for (const m of matched) {
      docs.push({
        id: m.id,
        code: stepCode,
        route: stepRoute,
        stepLabel,
        so_ct: String(m.so_ct || '').trim(),
        ngay_ct: String(m.ngay_ct || '').slice(0, 10),
        ma_kh: String(m.ma_kh || '').trim(),
        dien_giai: String(m.dien_giai || '').trim(),
        status: String(m.status ?? ''),
        current: stepCode === code && String(m.so_ct || '').trim() === soCt,
      })
    }
  }
  populateGridLabels({ displayColumns: [{ key: 'ten_kh' }], state: code }, docs)
  return {
    steps: chain.map(([k, r, , lbl]) => ({ code: k, route: r, label: lbl, active: k === code })),
    docs,
  }
}

export function saveVoucher({route, id, fields, lines}, { inTransaction = false } = {}) {
  const meta = formTable(route)
  const { table, columns, detailTable } = meta
  const maCt = route.split('/').pop()
  const idx = getTableIndex()
  const tInfo = idx.get(table.toLowerCase())
  const payload = Object.fromEntries(columns.filter(c => Object.hasOwn(fields, c.key)).map(c => [c.key, fields[c.key]]))
  const db = getLocalDb()
  if (!inTransaction) db.exec('BEGIN IMMEDIATE')
  try {
    ensureErpCoreTables(db)
    db.exec('CREATE TABLE IF NOT EXISTS _local_forms(source TEXT, rid INTEGER, data TEXT, PRIMARY KEY(source,rid))')
    db.exec(`CREATE TRIGGER IF NOT EXISTS ${q('_forms_delete_'+table)} AFTER DELETE ON ${q(table)}
      BEGIN DELETE FROM _local_forms WHERE source='${table.replaceAll("'","''")}' AND rid=OLD.rowid; END`)

    const creating=!id
    let sttRec = fields.stt_rec || ''
    if (id) {
      const existing = tInfo.colSet.has('stt_rec')
        ? db.prepare(`SELECT stt_rec, so_ct FROM ${q(table)} WHERE rowid=?`).get(Number(id))
        : null
      sttRec = existing?.stt_rec || sttRec
      if (!updateLocalRow(table, id, payload).changes) throw new Error('Chứng từ không còn tồn tại')
    } else {
      const generated = generateVoucherIdentity(db, tInfo, maCt, fields.ma_dvcs || '001', fields.ngay_ct)
      if (tInfo.colSet.has('so_ct') && !payload.so_ct) payload.so_ct = generated.so_ct
      if (tInfo.colSet.has('stt_rec') && !payload.stt_rec) payload.stt_rec = generated.stt_rec
      if (tInfo.colSet.has('ma_ct') && !payload.ma_ct) payload.ma_ct = maCt
      sttRec = payload.stt_rec || generated.stt_rec
      id = insertLocalRow(table, payload).id
    }

    db.prepare('INSERT OR REPLACE INTO _local_forms VALUES (?,?,?)').run(table, Number(id), JSON.stringify({ fields, lines }))

    const gridInfo = readVoucher(route).grids?.[0]
    const primaryLines=primaryRows(route,lines,gridInfo?.grid)
    if (detailTable && sttRec) {
      persistDetailTableLines(db, idx, detailTable, sttRec, maCt, { ...fields, ...payload }, primaryLines, gridInfo?.cols)
    }

    const effectiveStatus = String(payload.status ?? fields.status ?? '')
    if (effectiveStatus === '2') {
      postVoucherInventory(db, idx, maCt, sttRec, { ...fields, ...payload }, primaryLines)
    } else if (sttRec) {
      unpostVoucherInventory(db, sttRec)
    }

    writeAuditLog(db, {
      action: creating ? 'CREATE_VOUCHER' : 'SAVE_VOUCHER',
      entity: maCt,
      refId: payload.so_ct || id,
      summary: `Lưu chứng từ ${maCt} (${primaryLines.length} dòng chi tiết, trạng thái=${effectiveStatus || '0'})`,
    })

    if (!inTransaction) db.exec('COMMIT')
    return { id, so_ct: payload.so_ct || fields.so_ct || '', stt_rec: sttRec }
  } catch (error) {
    if (!inTransaction) db.exec('ROLLBACK')
    throw error
  }
}

export function approveVouchers({ route, ids = [], approve = true } = {}) {
  const meta = formTable(route)
  const { table, detailTable } = meta
  const maCt = route.split('/').pop()
  const idx = getTableIndex()
  const tInfo = idx.get(table.toLowerCase())
  const rowIds = [...new Set((ids || []).map(Number).filter(n => Number.isSafeInteger(n) && n > 0))]
  if (!rowIds.length) throw Object.assign(new Error('Chọn ít nhất 1 chứng từ để duyệt.'), { status: 400 })

  const db = getLocalDb()
  db.exec('BEGIN IMMEDIATE')
  try {
    ensureErpCoreTables(db)
    let postedTotal = 0
    for (const rid of rowIds) {
      const row = db.prepare(`SELECT * FROM ${q(table)} WHERE rowid = ?`).get(rid)
      if (!row) throw Object.assign(new Error(`Không tìm thấy chứng từ #${rid}.`), { status: 404 })
      const nextStatus = approve ? '2' : '0'
      if (tInfo.colSet.has('status')) {
        db.prepare(`UPDATE ${q(table)} SET status = ? WHERE rowid = ?`).run(nextStatus, rid)
      }
      const sttRec = row.stt_rec || `LROW${rid}${maCt}`
      if (approve) {
        let detailLines = []
        const hasForms = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='_local_forms'").get()
        const saved = hasForms && db.prepare('SELECT data FROM _local_forms WHERE source=? AND rid=?').get(table, rid)
        if (saved) {
          const parsed = JSON.parse(saved.data)
          detailLines = primaryRows(route,parsed.lines,readVoucher(route).grids?.[0]?.grid)
        } else if (detailTable && row.stt_rec && idx.has(detailTable.toLowerCase())) {
          detailLines = db.prepare(`SELECT * FROM ${q(detailTable)} WHERE stt_rec = ?`).all(row.stt_rec)
        }
        const res = postVoucherInventory(db, idx, maCt, sttRec, row, detailLines)
        postedTotal += res.posted
      } else {
        unpostVoucherInventory(db, sttRec)
      }
      writeAuditLog(db, {
        action: approve ? 'APPROVE_VOUCHER' : 'UNAPPROVE_VOUCHER',
        entity: maCt,
        refId: row.so_ct || rid,
        summary: `${approve ? 'Duyệt' : 'Hủy duyệt'} chứng từ ${maCt} #${row.so_ct || rid}`,
      })
    }
    db.exec('COMMIT')
    return { ok: true, count: rowIds.length, postedMovements: postedTotal }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readDashboardSummary() {
  return getDashboardLiveSummary(getLocalDb(), getTableIndex())
}

export function readAuditLog(limit = 50) {
  const db = getLocalDb()
  ensureErpCoreTables(db)
  return db.prepare('SELECT * FROM _local_audit_log ORDER BY id DESC LIMIT ?').all(Math.min(200, Math.max(1, Number(limit) || 50)))
}

export function applyQualityAction({ kind, ids, days, decision } = {}) {
  const rowIds = Array.isArray(ids) ? [...new Set(ids)] : []
  if (!rowIds.length || rowIds.length > 200 || !rowIds.every(id => Number.isSafeInteger(id) && id > 0)) {
    throw Object.assign(new Error('Chọn từ 1 đến 200 dòng hợp lệ.'), { status: 400 })
  }

  const db = getLocalDb()
  const extend = kind === 'expiry' && Number.isInteger(days) && days > 0 && days <= 3650
  const inspect = kind === 'oqc' && ['Đạt', 'Không đạt'].includes(decision)
  if (!extend && !inspect) {
    throw Object.assign(new Error('Kiểm tra số ngày gia hạn hoặc kết quả xác nhận.'), { status: 400 })
  }

  db.exec('BEGIN IMMEDIATE')
  try {
    if (extend) {
      const update = db.prepare("UPDATE dmlo SET ngay_hhsd = date(ngay_hhsd, ?) WHERE rowid = ? AND date(ngay_hhsd) IS NOT NULL")
      const read = db.prepare('SELECT ma_vt, ma_lo, ngay_hhsd FROM dmlo WHERE rowid = ?')
      const audit = db.prepare("INSERT INTO dmloupdatehsd (ma_vt, ma_lo, ngay_hhsd, ngay_ghdk, date0) VALUES (?, ?, ?, ?, date('now','localtime'))")
      for (const id of rowIds) {
        const before = read.get(id)
        if (!update.run('+' + days + ' days', id).changes) {
          throw Object.assign(new Error('Một lô đã thay đổi hoặc thiếu hạn sử dụng.'), { status: 409 })
        }
        audit.run(before.ma_vt, before.ma_lo, before.ngay_hhsd, read.get(id).ngay_hhsd)
      }
    } else {
      db.exec('CREATE TABLE IF NOT EXISTS _local_oqc (serial TEXT PRIMARY KEY, decision TEXT NOT NULL, recorded_at TEXT NOT NULL)')
      const read = db.prepare('SELECT id_tem FROM intem_log WHERE rowid = ?')
      const record = db.prepare("INSERT OR REPLACE INTO _local_oqc VALUES (?, ?, datetime('now'))")
      for (const id of rowIds) {
        const serial = read.get(id)?.id_tem
        if (!serial) throw Object.assign(new Error('Một tem không còn trong dữ liệu cục bộ.'), { status: 409 })
        record.run(String(serial), decision)
      }
    }
    db.exec('COMMIT')
    return { updated: rowIds.length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readQualityDecisions() {
  const db = getLocalDb()
  const exists = db.prepare("SELECT 1 FROM sqlite_master WHERE name = '_local_oqc' AND type = 'table'").get()
  return exists ? db.prepare('SELECT * FROM _local_oqc').all() : []
}

export const qualitySearch = {
  expiry: { table: 'dmlo', fields: ['ma_vt', 'ma_lo', 'ma_kho', 'ma_kh', 'ma_lo_ncc'], date: 'ngay_hhsd' },
  oqc: { table: 'intem_log', fields: ['id_tem', 'ma_kho'], date: 'date0' },
}

export function queryQualityRows(kind, query = {}) {
  const config = Object.hasOwn(qualitySearch, kind) ? qualitySearch[kind] : null
  if (!config) throw Object.assign(new Error('Loại tra cứu không hợp lệ.'), { status: 400 })

  const clauses = []
  const params = []
  for (const field of config.fields) {
    const value = String(query[field] ?? '').trim().toLowerCase()
    if (!value) continue
    clauses.push(`instr(lower(CAST(source.${q(field)} AS TEXT)), ?) > 0`)
    params.push(value)
  }
  for (const [key, comparison] of [['minDate', '>='], ['maxDate', '<=']]) {
    const value = String(query[key] ?? '')
    if (!value) continue
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw Object.assign(new Error('Ngày lọc phải có dạng YYYY-MM-DD.'), { status: 400 })
    }
    clauses.push(`date(source.${q(config.date)}) ${comparison} ?`)
    params.push(value)
  }

  for (const [key, column, comparison] of [['minBox', 'box_no', '>='], ['maxBox', 'box_no', '<=']]) {
    if (kind !== 'oqc' || !query[key]) continue
    const value = Number(query[key])
    if (!Number.isSafeInteger(value) || value < 0) throw Object.assign(new Error('Số thùng không hợp lệ.'), { status: 400 })
    clauses.push(`source.${column} ${comparison} ?`)
    params.push(value)
  }
  if (kind === 'oqc' && /^[0-9]+$/.test(String(query.status || ''))) {
    clauses.push('source.status_qc = ?')
    params.push(Number(query.status))
  }
  if (kind === 'expiry' && query.expiryStatus === 'expired') clauses.push("date(source.ngay_hhsd) < date('now','localtime')")
  if (kind === 'expiry' && query.expiryStatus === 'valid') clauses.push("date(source.ngay_hhsd) >= date('now','localtime')")
  if (kind === 'expiry' && query.remaining !== undefined && query.remaining !== '') {
    const remaining = Number(query.remaining)
    if (!Number.isSafeInteger(remaining) || remaining < 0) throw Object.assign(new Error('Số ngày còn hạn không hợp lệ.'), { status: 400 })
    clauses.push("julianday(date(source.ngay_hhsd)) - julianday(date('now','localtime')) BETWEEN 0 AND ?")
    params.push(remaining)
  }

  const db = getLocalDb()
  const where = clauses.length ? 'WHERE ' + clauses.join(' AND ') : ''
  const from = `FROM ${q(config.table)} AS source`
  const { total } = db.prepare(`SELECT count(*) AS total ${from} ${where}`).get(...params)
  const limit = 50
  const requested = Number(query.page)
  const lastPage = Math.max(1, Math.ceil(total / limit))
  const page = Number.isSafeInteger(requested) ? Math.max(1, Math.min(requested, lastPage)) : 1
  const hasDecisions = kind === 'oqc' &&
    db.prepare("SELECT 1 FROM sqlite_master WHERE name = '_local_oqc' AND type = 'table'").get()
  const join = hasDecisions ? 'LEFT JOIN _local_oqc AS verification ON verification.serial = CAST(source.id_tem AS TEXT)' : ''
  const decision = hasDecisions ? ', verification.decision' : ''
  const expiry = kind === 'expiry' ? `,
    (SELECT ten_vt FROM dmvt WHERE ma_vt = source.ma_vt LIMIT 1) AS ten_vt,
    CAST(julianday(date('now','localtime')) - julianday(date(source.ngay_nhap)) AS INTEGER) AS storage_days,
    CAST(julianday(date(source.ngay_hhsd)) - julianday(date('now','localtime')) AS INTEGER) AS remaining_days,
    CASE WHEN date(source.ngay_hhsd) < date('now','localtime') THEN 'Hết hạn' ELSE '' END AS expiry_warning,
    (SELECT max(date0) FROM dmloupdatehsd WHERE ma_vt = source.ma_vt AND ma_lo = source.ma_lo) AS last_extended` : ''
  const rows = db.prepare(`SELECT source.rowid AS id, source.* ${decision} ${expiry} ${from} ${join} ${where}
    ORDER BY source.rowid DESC LIMIT ? OFFSET ?`).all(...params, limit, (page - 1) * limit)
  return { rows, total, page, lastPage }
}

export function queryBomComponents(query = {}) {
  const clauses = []
  const values = []
  for (const [field, column] of [
    ['product', 'b.product_code'], ['component', 'm.material_code'], ['operation', 'm.operation_code'],
  ]) {
    const value = String(query[field] || '').trim().toLowerCase()
    if (!value) continue
    clauses.push(`instr(lower(${column}), ?) > 0`)
    values.push(value)
  }
  const where = clauses.length ? 'WHERE ' + clauses.join(' AND ') : ''
  return getLocalDb().prepare(`
    SELECT DISTINCT b.product_code, b.bom_code, b.bom_version, m.material_code, m.operation_code,
      m.uom, m.quantity, m.valid_from, m.valid_to
    FROM mfbom AS b
    JOIN mfbom_material AS m
      ON m.bom_code = b.bom_code AND m.bom_version = b.bom_version AND m.product_code = b.product_code
    ${where}
    ORDER BY b.product_code, b.bom_code, b.bom_version, m.material_code, m.operation_code
    LIMIT 200
  `).all(...values)
}

export function importLocalGrid({ route, rows } = {}) {
  const erp = productionRoutes.find(entry => entry[3] === route)
  const mes = mesRoutes.flatMap(([, , pages]) => pages).find(([, sourceRoute]) =>
    (sourceRoute.startsWith('/MES/') ? sourceRoute : '/MES' + sourceRoute) === route)
  const kind = erp?.[4] || mes?.[2]
  if (!['list', 'voucher'].includes(kind) || !Array.isArray(rows) || !rows.length || rows.length > 500) {
    throw Object.assign(new Error('Trang hoặc số dòng nhập không hợp lệ.'), { status: 400 })
  }
  const meta = resolvePageMetadata({ route, label: erp?.[2] || mes[0], app: erp ? 'ERP' : 'MES' })
  if (!meta.table || /^(sys_|_)/i.test(meta.table) || isDeniedTable(meta.table)) {
    throw Object.assign(new Error('Trang chưa có bảng nghiệp vụ phù hợp trong SQLite.'), { status: 400 })
  }

  const schema = getTableIndex().get(meta.table.toLowerCase())
  const columns = new Set(meta.columns.map(column => column.key))
  const db = getLocalDb()
  db.exec('BEGIN IMMEDIATE')
  try {
    for (const [index, row] of rows.entries()) {
      try {
        if (!row || typeof row !== 'object' || Array.isArray(row) || !Object.keys(row).length) {
          throw new Error('Không có dữ liệu hợp lệ.')
        }
        for (const [key, value] of Object.entries(row)) {
          if (!columns.has(key)) throw new Error('Cột không thuộc lưới: ' + key)
          if (value !== null && !['number', 'string'].includes(typeof value)) throw new Error('Giá trị không hợp lệ ở cột ' + key)
          const type = schema.columns.find(column => column.name === key)?.type.toUpperCase()
          if (value !== '' && value !== null && ['INTEGER', 'REAL'].includes(type)) {
            const number = Number(value)
            if (String(value).trim() === '' || !Number.isFinite(number) || (type === 'INTEGER' && !Number.isSafeInteger(number))) {
              throw new Error('Cần dữ liệu số ở cột ' + key)
            }
            row[key] = number
          }
        }
        insertLocalRow(meta.table, row)
      } catch (error) {
        throw Object.assign(new Error(`Dòng dữ liệu ${index + 1}: ${error.message}`), { status: 400 })
      }
    }
    db.exec('COMMIT')
    return { inserted: rows.length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function findLocalCarton(serial) {
  const value = String(serial || '').trim()
  if (!value || value.length > 180) throw Object.assign(new Error('Nhập một seri tem hợp lệ.'), { status: 400 })
  const db = getLocalDb()
  const tag = db.prepare('SELECT id_tem, status, status_qc, ma_kho, ma_vi_tri, box_no, date0, data_tem FROM intem_log WHERE id_tem = ? LIMIT 1').get(value)
  const pallet = db.prepare('SELECT id_pallet, ma_lo, ngay_sx, ngay_hsd, so_luong_thung, so_luong FROM pallet WHERE serial_tem = ? LIMIT 1').get(value)
  const history = getCartonLineage(db, value)
  return { tag: tag || null, pallet: pallet || null, history }
}

export const generateLocalQrLabels = (body) => generateQrLabels(getLocalDb(), getTableIndex(), body)
export const splitLocalCarton = (body) => splitCarton(getLocalDb(), getTableIndex(), body)
export const mergeLocalCartons = (body) => mergeCartons(getLocalDb(), getTableIndex(), body)
export const packLocalPallet = (body) => packPallet(getLocalDb(), getTableIndex(), body)
export const evaluateLocalQc = (body) => evaluateQcMeasurements(getLocalDb(), getTableIndex(), body)
export const explodeLocalBom = (query) => explodeBomMultiLevel(getLocalDb(), getTableIndex(), query)
export const loginUser = (body) => loginLocalUser(getLocalDb(), body)
export const meUser = (token) => getSessionUser(getLocalDb(), token)
export const logoutUser = (token) => logoutLocalUser(getLocalDb(), token)
export const changePassword = (token, body) => changeLocalPassword(getLocalDb(), token, body)
export const getUsers = () => listLocalUsers(getLocalDb())

export const reportDate = value => {
  if (!value) return ''
  const text = String(value).trim()
  const parts = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text)
  const date = parts ? parts[3]+'-'+parts[2].padStart(2,'0')+'-'+parts[1].padStart(2,'0') : text
  const parsed = new Date(date + 'T00:00:00Z')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(+parsed) || parsed.toISOString().slice(0,10)!==date) {
    throw Object.assign(new Error('Ngày báo cáo không hợp lệ.'), { status: 400 })
  }
  return date
}

export function runLocalDocumentReport({ route, values = {}, requestedPage = 1 } = {}) {
  const source = Object.hasOwn(localDocumentReports, route) ? localDocumentReports[route] : null
  const tableSpec = Object.hasOwn(localTableReports, route) ? localTableReports[route] : null
  if (!source && !tableSpec) throw Object.assign(new Error('Chưa có truy vấn bảng kê cục bộ.'), { status: 404 })
  if (!values || typeof values !== 'object' || Array.isArray(values)) {
    throw Object.assign(new Error('Điều kiện lọc không hợp lệ.'), { status: 400 })
  }
  const page = Math.max(1, Math.min(1_000_000, Number.isSafeInteger(requestedPage) ? requestedPage : 1))
  const displayOnly = new Set(['mau_bc', 'cgroup_yn', 'cgroup', 'cgroup2', 'in_tong_sl'])

  if (tableSpec) {
    const db = getLocalDb()
    const idx = getTableIndex()
    const repMeta = resolvePageMetadata({ route, app: route.startsWith('/MES') ? 'MES' : 'ERP' })
    const agg = runAggregateReport(db, idx, route, values)
    if (agg) {
      const columns = repMeta.columns?.length ? repMeta.columns : Object.keys(agg.rows[0] || {}).map(k => ({ key: k, label: k, width: 130 }))
      return { rows: agg.rows, total: agg.total, page: 1, limit: 200, columns, ignored: [] }
    }
    const table = idx.get(tableSpec.table.toLowerCase())
    if (!table) throw Object.assign(new Error('Không tìm thấy bảng dữ liệu báo cáo trong SQLite.'), { status: 404 })
    const controls = {
      ...(tableSpec.dateCol ? { dfrom: 'min_' + tableSpec.dateCol, dto: 'max_' + tableSpec.dateCol } : {}),
      cso_ct: 'so_ct', cma_dvcs: 'ma_dvcs', cma_kh: 'ma_kh', cma_kho: 'ma_kho',
      cma_vt: table.colSet.has('ma_vt') ? 'ma_vt' : table.colSet.has('product_code') ? 'product_code' : table.colSet.has('ma_sp') ? 'ma_sp' : 'material_code',
      cma_lo: 'ma_lo', cma_may: table.colSet.has('machine_code') ? 'machine_code' : 'ma_may',
      cma_day_chuyen: table.colSet.has('line_code') ? 'line_code' : 'machine_code',
      cma_khuon: table.colSet.has('ma_khuon') ? 'ma_khuon' : 'mold_code',
      cma_loi: table.colSet.has('ma_loi') ? 'ma_loi' : 'error_code',
      cma_nv: table.colSet.has('ma_nv') ? 'ma_nv' : table.colSet.has('employee_code') ? 'employee_code' : 'staff_code',
    }
    const filters = {}
    const ignored = []
    for (const [name, value] of Object.entries(values)) {
      if (value === '' || value == null || displayOnly.has(name) || value === 'Tất cả' || value === 'Chọn') continue
      const field = controls[name]
      const column = field?.replace(/^(min|max)_/, '')
      if (!column || !table.colSet.has(column)) {
        ignored.push(name)
        continue
      }
      filters['filter_' + field] = name === 'dfrom' || name === 'dto' ? reportDate(value) : String(value)
    }
    const sortCol = tableSpec.dateCol && table.colSet.has(tableSpec.dateCol) ? tableSpec.dateCol : undefined
    const data = queryLocalTable(table.name, { ...filters, page, limit: 100, ...(sortCol ? { sort: sortCol, dir: 'desc' } : {}) })
    const columns = repMeta.columns?.length ? repMeta.columns : getGridColumns([table.name], table, table.name)
    populateGridLabels({ displayColumns: columns, state: repMeta.state || '' }, data.rows)
    // Map common stock aliases when querying cdvt / dmlo
    if (table.name === 'cdvt') {
      for (const r of data.rows) { r.so_luong ??= r.ton00 }
    } else if (table.name === 'dmlo') {
      for (const r of data.rows) { r.ton_dau ??= r.sl_nhap; r.ton_cuoi ??= r.ton13 }
    }
    return { rows: data.rows, total: data.localTotal, page, limit: data.limit, columns, ignored }
  }

  const [moduleCode, , label] = productionRoutes.find(entry => entry[3] === source)
  const meta = resolvePageMetadata({route:source,moduleCode,label})
  const table = getTableIndex().get(meta.table)
  const controls = {
    dfrom:'min_ngay_ct', dto:'max_ngay_ct', cso_ct1:'min_so_ct', cso_ct2:'max_so_ct',
    cso_ct:'so_ct', cma_dvcs:'ma_dvcs', cma_kh:'ma_kh', cma_kho:'ma_kho',
    cma_nv:'ma_nv', cma_nvbh:'ma_nvbh', cgiaodich:'ma_gd', cma_gd:'ma_gd', cstatus:'status',
    cma_ky:'ma_ky',
  }
  const filters = {}
  const ignored = []
  for (const [name, value] of Object.entries(values)) {
    if (value === '' || value == null || displayOnly.has(name)) continue
    const field = controls[name]
    const column = field?.replace(/^(min|max)_/, '')
    if (!column || !table.colSet.has(column)) {
      ignored.push(name)
      continue
    }
    filters['filter_'+field] = name === 'dfrom' || name === 'dto' ? reportDate(value) : String(value)
  }
  if (filters.filter_min_ngay_ct && filters.filter_max_ngay_ct && filters.filter_min_ngay_ct > filters.filter_max_ngay_ct) {
    throw Object.assign(new Error('Từ ngày phải nhỏ hơn hoặc bằng Đến ngày.'), { status: 400 })
  }
  const data = queryLocalTable(table.name,{...filters,route:source,page,limit:100,sort:'ngay_ct',dir:'desc'})
  return { rows:data.rows, total:data.localTotal, page, limit:data.limit, columns:meta.columns, ignored }
}
