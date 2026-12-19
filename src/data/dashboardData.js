// Grafana classic light-theme palette used across 3SERP / 3SiReport
export const GF_PALETTE = [
  '#73BF69', // green
  '#EAB839', // amber
  '#6ED0E0', // cyan
  '#EF843C', // orange
  '#E24D42', // red
  '#1F78C1', // blue
  '#BA43A9', // magenta
  '#705DA0', // purple
  '#508642', // dark green
  '#CCA300', // gold
  '#447EBC', // steel blue
  '#C15C17', // dark orange
  '#890F02', // crimson
  '#0A437C', // navy
  '#6D1F62', // plum
  '#584477', // indigo
  '#B7DBAB', // sage
]

// Helper to format Vietnamese thousands separator (dot) and decimal (comma)
export function fmtVi(num, decimals = 0) {
  if (num === null || num === undefined || Number.isNaN(num)) return ''
  const fixed = decimals > 0 ? Number(num).toFixed(decimals) : String(Math.round(num))
  const [intPart, decPart] = fixed.split('.')
  const withDots = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return decPart ? `${withDots},${decPart}` : withDots
}

export const DASHBOARD_TABS = [
  { id: 'GDB_OEE', label: 'Dashboard OEE', heading: 'DASHBOARD OEE' },
  {
    id: 'GDB_BCTKHSX',
    label: 'Dashboard báo cáo tổng kết hàng sản xuất',
    heading: 'DASHBOARD BÁO CÁO TỔNG KẾT HÀNG SẢN XUẤT',
  },
  {
    id: 'GDB_BCTKHSX2',
    label: 'Dashboard tổng kết hàng sản xuất theo nhóm KH2',
    heading: 'DASHBOARD TỔNG KẾT HÀNG SẢN XUẤT THEO NHÓM KH2',
  },
  {
    id: 'GDB_THSLTK',
    label: 'Dashboard tổng hợp số lần thay khuôn',
    heading: 'DASHBOARD TỔNG HỢP SỐ LẦN THAY KHUÔN',
  },
  {
    id: 'GDB_TLLKTK',
    label: 'Dashboard tỷ lệ lỗi khi thay khuôn',
    heading: 'DASHBOARD TỶ LỆ LỖI KHI THAY KHUÔN',
  },
  {
    id: 'GDB_TopLoiDCTheoNNNDC1',
    label: 'Dashboard top lỗi dừng chuyền theo nhóm nguyên nhân dừng chuyền 1',
    heading: 'DASHBOARD TOP LỖI DỪNG CHUYỀN THEO NHÓM NGUYÊN NHÂN DỪNG CHUYỀN 1',
  },
  {
    id: 'GDB_THLDC',
    label: 'Dashboard tổng hợp lỗi dừng chuyền',
    heading: 'DASHBOARD TỔNG HỢP LỖI DỪNG CHUYỀN',
  },
  {
    id: 'GDB_TopLoiDCTheoNDC1',
    label: 'Dashboard top lỗi dừng chuyền theo dây chuyền (máy)',
    heading: 'DASHBOARD TOP LỖI DỪNG CHUYỀN THEO DÂY CHUYỀN (MÁY)',
  },
  {
    id: 'GDB_TLNGTHEOLSX',
    label: 'Dashboard tổng hợp top 10 mã hàng lỗi NG cao',
    heading: 'DASHBOARD TỔNG HỢP TOP 10 MÃ HÀNG LỖI NG CAO',
  },
  {
    id: 'GDB_TopLoiSX',
    label: 'Dashboard top 10 lỗi trong SX theo nhóm VT6',
    heading: 'DASHBOARD TOP 10 LỖI TRONG SX THEO NHÓM VT6',
  },
  {
    id: 'GDB_TYLEKHO33',
    label: 'Dashboard tồn và tỷ lệ NG kho 33',
    heading: 'DASHBOARD TỒN VÀ TỶ LỆ NG KHO 33',
  },
  {
    id: 'GDB_ERP',
    label: 'Dashboard Cảnh báo hạn sử dụng',
    heading: 'DASHBOARD CẢNH BÁO HẠN SỬ DỤNG',
  },
  {
    id: 'GDB_NHA_MAY',
    label: 'Dashboard chung toàn nhà máy cho sản xuất',
    heading: 'DASHBOARD CHUNG TOÀN NHÀ MÁY CHO SẢN XUẤT',
  },
  {
    id: 'GDB_NHA_MAY_QC',
    label: 'Dashboard chung toàn nhà máy cho QC',
    heading: 'DASHBOARD CHUNG TOÀN NHÀ MÁY CHO QC',
  },
  {
    id: 'GDB_QLTD',
    label: 'Dashboard SX – Quản lý trọng điểm',
    heading: 'DASHBOARD SX – QUẢN LÝ TRỌNG ĐIỂM',
  },
]

export const NAV_MENUS = [
  { label: 'Dashboards', items: [] },
  {
    label: 'Bán hàng',
    items: ['Đơn hàng bán', 'Kế hoạch giao hàng', 'Phiếu xuất kho bán hàng', 'Báo cáo doanh thu'],
  },
  {
    label: 'Mua hàng',
    items: ['Yêu cầu mua hàng', 'Đơn mua hàng (PO)', 'Phiếu nhập mua', 'Đánh giá nhà cung cấp'],
  },
  {
    label: 'Kho vận',
    items: ['Nhập kho', 'Xuất kho', 'Chuyển kho nội bộ', 'Tồn kho & Hạn sử dụng', 'Kho Sorting (33)'],
  },
  {
    label: 'Sản xuất',
    items: ['Lệnh sản xuất', 'Kế hoạch sản xuất', 'Ghi nhận sản lượng', 'Quản lý thay khuôn', 'Nhật ký dừng chuyền'],
  },
  {
    label: 'New model',
    items: ['Danh mục dự án', 'BOM & Quy trình', 'Thử khuôn (Trial)', 'Phê duyệt mẫu'],
  },
  {
    label: 'Hệ thống',
    items: ['Quản lý người dùng', 'Phân quyền', 'Cấu hình ngôn ngữ', 'Cài đặt 3SiReport'],
  },
]

// #1 Dashboard OEE
export const OEE_DAYS = ['Thứ 6', 'Thứ 7', 'Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5']
export const OEE_DATASETS = {
  'Dây chuyền máy đúc số 1 + Dây chuyền máy đúc số 2': {
    availability: [100, 100, 89, 28, 26, 29, 0],
    performance: [98, 106, 78, 180, 122, 41, 0],
    quality: [100, 100, 100, 100, 100, 50, 0],
    oee: [97, 105, 71, 24, 32, 16, 0],
  },
  'Dây chuyền máy đúc số 1': {
    availability: [98, 96, 91, 45, 52, 61, 0],
    performance: [102, 104, 88, 115, 108, 72, 0],
    quality: [100, 99.5, 100, 99, 98.5, 86, 0],
    oee: [99.9, 99.3, 80.1, 51.2, 55.3, 37.8, 0],
  },
  'Dây chuyền máy đúc số 2': {
    availability: [100, 100, 86, 22, 18, 20, 0],
    performance: [94, 108, 69, 195, 134, 35, 0],
    quality: [100, 100, 100, 100, 100, 42, 0],
    oee: [94, 108, 59.3, 42.9, 24.1, 2.9, 0],
  },
}

// #2 Báo cáo tổng kết hàng sản xuất
export const BCTKHSX_PERIODS = [
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
  'Tuần 48',
  'Tuần 49',
  'Tuần 50',
  'Tuần 51',
]
export const BCTKHSX_BY_GROUP = {
  'Khách hàng điện tử': {
    qty: [14137687, 16649660, 15228056, 9358610, 3092265, 4048340, 4153224, 1760319],
    rate: [0.44, 0.37, 0.39, 0.29, 0.39, 0.32, 0.30, 0.25],
  },
  'Khách hàng eero': {
    qty: [3405115, 5204306, 4769838, 1850775, 926856, 763446, 752549, 413008],
    rate: [0.18, 0.21, 0.19, 0.15, 0.22, 0.17, 0.14, 0.12],
  },
  'Khách hàng ô tô - xe máy': {
    qty: [3486271, 3805217, 3060563, 1608326, 767216, 628031, 804502, 275717],
    rate: [0.22, 0.19, 0.24, 0.20, 0.21, 0.18, 0.16, 0.15],
  },
  'Khách hàng khác': {
    qty: [39522, 161865, 182289, 148459, 26063, 34020, 88981, 33394],
    rate: [0.11, 0.09, 0.13, 0.10, 0.08, 0.12, 0.10, 0.07],
  },
}

// #3 Tổng kết hàng sản xuất theo nhóm KH2
export const BCTKHSX2_DATA = {
  periods: BCTKHSX_PERIODS,
  dienTu: [14408499, 16893281, 15457466, 9472212, 3145758, 4102116, 4202405, 1780823],
  eero: [3405115, 5204306, 4769838, 1850775, 926856, 763446, 752549, 413008],
  khac: [39522, 161865, 182289, 148459, 26063, 34020, 88981, 33394],
  oto: [3486271, 3805217, 3060563, 1608326, 767216, 628031, 804502, 275717],
  rate: [0.25, 0.21, 0.27, 0.21, 0.27, 0.25, 0.21, 0.16],
}

// #4 & #15 Thay khuôn
export const MOLD_WEEKS = [
  'Tuần 44',
  'Tuần 45',
  'Tuần 46',
  'Tuần 47',
  'Tuần 48',
  'Tuần 49',
  'Tuần 50',
  'Tuần 51',
]
export const MOLD_COUNT = {
  planned: [847, 800, 659, 797, 724, 896, 839, 426],
  incident: [53, 38, 16, 31, 29, 44, 24, 30],
  total: [900, 838, 675, 828, 753, 940, 863, 456],
}
export const MOLD_TIME = {
  planned: [9935.488, 9816.506, 7238.633, 8848.753, 7981.621, 9063.5, 8666.536, 4989.79],
  incident: [2229.232, 555.505, 107.171, 392.483, 563.381, 377.675, 555.446, 233.039],
  avgIncident: [42.061, 14.619, 6.698, 12.661, 19.427, 8.584, 23.144, 7.768],
  avgPlanned: [11.73, 12.271, 10.984, 11.103, 11.024, 10.116, 10.33, 11.713],
}

// #5 Tỷ lệ lỗi khi thay khuôn (17 error codes matching snapshot + screenshot colors)
export const MOLD_ERROR_PIE = [
  { name: 'C1 - Chờ khuôn lên sản xuất', value: 44.29, color: '#7D6BA8' },
  { name: 'A1 - Dừng máy theo kế hoạch', value: 19.58, color: '#EAB839' },
  { name: 'C10 - Mắc gate, mắc runner do khuôn=>Thiếu nhựa, NGKT, NG ngoại quan (5/5)', value: 7.07, color: '#589C4B' },
  { name: 'A11 - Tẩy nòng trục vít, hot do kế hoạch đổi màu nhựa khó(Bột màu…) (5/5)', value: 6.91, color: '#6ED0E0' },
  { name: 'A12 - Chờ nâng hạ nhiệt trục vít do lập KHSX', value: 5.28, color: '#EF843C' },
  { name: 'A3 - Thử khuôn', value: 3.45, color: '#E24D42' },
  { name: 'A5 - Trùng cẩu do lập KHSX', value: 2.60, color: '#1F78C1' },
  { name: 'C32 - Dò nước do: ốc nước hỏng, dây nước trên khuôn bục …', value: 2.10, color: '#C15C17' },
  { name: 'A6 - Chờ KHSX revise', value: 1.75, color: '#BA43A9' },
  { name: 'D1 - Máy ép lỗi nhiệt => cháy nhựa, giòn, bavia (5/5) (5/5)', value: 1.45, color: '#0A437C' },
  { name: 'D3 - Máy ép lỗi điều khiển (5/5)', value: 1.15, color: '#6D1F62' },
  { name: 'C31 - Sản phẩm dính dầu ( kỹ thuật xử lý giúp max 15 phút )', value: 0.95, color: '#447EBC' },
  { name: 'C33 - Dây Limit khuôn chạm vỏ gây cháy cầu trì máy ép', value: 0.85, color: '#890F02' },
  { name: 'C28 - Lỗi limit pin, slider, core dầu do khuôn (5/5)', value: 0.72, color: '#CCA300' },
  { name: 'D6 - Máy ép lỗi phần cơ (5/5)', value: 0.65, color: '#584477' },
  { name: 'K10 - Không báo đủ hàng trước 30 phút dẫn đến máy dừng', value: 0.62, color: '#B7DBAB' },
  { name: 'M20 - Thiếu nhân sự lên khuôn hoặc chạy lại sau khi sửa xong khuôn, thiết bị', value: 0.58, color: '#F4D598' },
]

// #6 Top lỗi dừng chuyền theo bộ phận
export const TOP_DOWNTIME_DEPT = [
  { code: 'A1', value: 3348.891 },
  { code: 'M4', value: 2279.529 },
  { code: 'M16', value: 2199.109 },
  { code: 'C14', value: 2178.813 },
  { code: 'D2', value: 2131.672 },
  { code: 'B2', value: 1802.763 },
  { code: 'B1', value: 1593.616 },
  { code: 'C15', value: 1323.733 },
  { code: 'C22', value: 1316.606 },
  { code: 'C10', value: 1283.83 },
]

// #7 Tổng hợp lỗi dừng chuyền
export const THLDC_TIME = {
  'Theo tuần': {
    labels: ['Tuần 47', 'Tuần 48', 'Tuần 49', 'Tuần 50', 'Tuần 51'],
    runtime: [129134.766, 126535.571, 135899.189, 137912.562, 65943.535],
    rate: [10.48, 12.21, 10.63, 10.44, 0],
  },
  'Theo tháng': {
    labels: ['Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'],
    runtime: [512400, 528900, 541200, 536800, 298400],
    rate: [9.82, 10.45, 11.12, 10.95, 8.74],
  },
}
export const THLDC_MACHINE = [
  { code: 'DUC-0078', value: 229.663 },
  { code: 'DUC-0251', value: 217.413 },
  { code: 'DUC-0267', value: 212.304 },
  { code: 'DUC-0081', value: 171.844 },
  { code: 'DUC-0045', value: 158.1 },
  { code: 'DUC-0208', value: 154.877 },
  { code: 'DUC-0252', value: 142.886 },
  { code: 'DUC-0088', value: 116.278 },
  { code: 'DUC-0023', value: 114.344 },
  { code: 'DUC-0063', value: 112.381 },
]

// #9 Top 10 mã hàng lỗi NG cao
export const TOP_NG_ITEMS = [
  { code: '68055705', qty: 18, rate: 0.13 },
  { code: 'H131-TBT-H612', qty: 12, rate: 0.09 },
  { code: 'RC6-3521-000', qty: 9, rate: 0.07 },
  { code: 'RC6-3909-000', qty: 8, rate: 0.06 },
  { code: '16020769A', qty: 8, rate: 0.06 },
  { code: 'RC6-8348-000', qty: 8, rate: 0.06 },
  { code: 'QC8-3537-000', qty: 7, rate: 0.05 },
  { code: 'QC7-4726-001', qty: 6, rate: 0.04 },
  { code: 'QL3-4766-000', qty: 6, rate: 0.04 },
  { code: 'RC5-7307-000', qty: 6, rate: 0.04 },
]

// #10 Top 10 lỗi trong SX (Pareto)
export const TOP_SX_DEFECTS = [
  { name: 'QC lấy mẫu', qty: 27, cum: 24 },
  { name: 'Tạp chất', qty: 21, cum: 42 },
  { name: 'QC trả mẫu', qty: 18, cum: 58 },
  { name: 'Sliver', qty: 18, cum: 74 },
  { name: 'Loang', qty: 17, cum: 89 },
  { name: 'Khác', qty: 13, cum: 100 },
]

// #11 Kho 33
export const KHO33_RATE = [0.10, 0.15, 0.14, 0.14, 0.18, 0.11, 0.07, 0.17]
export const KHO33_STOCK = [21530, 38457, 33698, 19242, 33899, 25013, 15123, 19242]
export const KHO33_W50 = [
  { label: '1. Tồn đầu W50', value: 25013 },
  { label: '2. P/S mới W50', value: 63673 },
  { label: '3. Xử lý được W50', value: 73563 },
  { label: '4. Tồn cuối W50', value: 15123 },
]

// #12 Cảnh báo hạn sử dụng (rows 1-8 from screenshot + 9-16 realistic + 17-32 exact snapshot)
export const HSD_ROWS = [
  { stt: 1, maVt: '1014092300', maLo: '240824', hsd: '12/12/2026', days: -4, status: 'Hết hạn' },
  { stt: 2, maVt: '1014092300', maLo: '300824', hsd: '19/12/2026', days: 3, status: 'Sắp hết hạn' },
  { stt: 3, maVt: '14AM070210JJX', maLo: '161223', hsd: '30/11/2026', days: -16, status: 'Hết hạn' },
  { stt: 4, maVt: '156211462', maLo: '130626', hsd: '10/12/2026', days: -6, status: 'Hết hạn' },
  { stt: 5, maVt: '156228451', maLo: '130626', hsd: '11/12/2026', days: -5, status: 'Hết hạn' },
  { stt: 6, maVt: '156279490', maLo: '110626', hsd: '09/12/2026', days: -7, status: 'Hết hạn' },
  { stt: 7, maVt: '156279490', maLo: '180125', hsd: '08/01/2027', days: 23, status: 'Sắp hết hạn' },
  { stt: 8, maVt: '156916601', maLo: '130626', hsd: '10/12/2026', days: -6, status: 'Hết hạn' },
  { stt: 9, maVt: '156916601', maLo: '220626', hsd: '22/12/2026', days: 5, status: 'Sắp hết hạn' },
  { stt: 10, maVt: '204-00118', maLo: '050725', hsd: '03/12/2026', days: -14, status: 'Hết hạn' },
  { stt: 11, maVt: '204-00118', maLo: '190725', hsd: '29/12/2026', days: 12, status: 'Sắp hết hạn' },
  { stt: 12, maVt: '218-00452', maLo: '110825', hsd: '07/12/2026', days: -10, status: 'Hết hạn' },
  { stt: 13, maVt: '312-00089', maLo: '030925', hsd: '24/12/2026', days: 7, status: 'Sắp hết hạn' },
  { stt: 14, maVt: '312-00089', maLo: '140925', hsd: '04/01/2027', days: 18, status: 'Sắp hết hạn' },
  { stt: 15, maVt: '410-00315', maLo: '280925', hsd: '14/12/2026', days: -3, status: 'Hết hạn' },
  { stt: 16, maVt: '425-00124', maLo: '101126', hsd: '31/12/2026', days: 14, status: 'Sắp hết hạn' },
  { stt: 17, maVt: '425-00124', maLo: '181126', hsd: '02/01/2027', days: 17, status: 'Sắp hết hạn' },
  { stt: 18, maVt: '425-00124', maLo: '20260726', hsd: '08/12/2026', days: -8, status: 'Hết hạn' },
  { stt: 19, maVt: '425-00124', maLo: '20261020', hsd: '04/12/2026', days: -12, status: 'Hết hạn' },
  { stt: 20, maVt: '425-00124', maLo: '20261021', hsd: '05/12/2026', days: -11, status: 'Hết hạn' },
  { stt: 21, maVt: '425-00124', maLo: '20261104', hsd: '19/12/2026', days: 3, status: 'Sắp hết hạn' },
  { stt: 22, maVt: '425-00124', maLo: '20261111', hsd: '26/12/2026', days: 10, status: 'Sắp hết hạn' },
  { stt: 23, maVt: '425-00140', maLo: '20261113', hsd: '28/12/2026', days: 12, status: 'Sắp hết hạn' },
  { stt: 24, maVt: '431-00020', maLo: '20261127', hsd: '11/01/2027', days: 26, status: 'Sắp hết hạn' },
  { stt: 25, maVt: '4A3-5986-000', maLo: '140223', hsd: '12/01/2027', days: 27, status: 'Sắp hết hạn' },
  { stt: 26, maVt: '4A3-5986-000', maLo: '150223', hsd: '12/01/2027', days: 27, status: 'Sắp hết hạn' },
  { stt: 27, maVt: '4FF004901', maLo: '220324', hsd: '01/01/2027', days: 16, status: 'Sắp hết hạn' },
  { stt: 28, maVt: '4FF005401', maLo: '140624', hsd: '01/12/2026', days: -15, status: 'Hết hạn' },
  { stt: 29, maVt: '4FF005401', maLo: '200324', hsd: '01/01/2027', days: 16, status: 'Sắp hết hạn' },
  { stt: 30, maVt: '4FF005401', maLo: '270124', hsd: '12/01/2027', days: 27, status: 'Sắp hết hạn' },
  { stt: 31, maVt: '4FF005401', maLo: '280124', hsd: '12/01/2027', days: 27, status: 'Sắp hết hạn' },
  { stt: 32, maVt: '5457856', maLo: '140726', hsd: '10/01/2027', days: 25, status: 'Sắp hết hạn' },
]

// #14 QC
export const QC_NG_DEFECTS = [
  { name: 'QC lấy mẫu', qty: 3489, rate: 52 },
  { name: 'Sliver', qty: 632, rate: 62 },
  { name: 'Tạp chất', qty: 504, rate: 99 },
  { name: 'Loang', qty: 489, rate: 77 },
  { name: 'Xước', qty: 271, rate: 91 },
  { name: 'Gas', qty: 251, rate: 85 },
  { name: 'Dính dầu', qty: 213, rate: 88 },
  { name: 'Khác', qty: 133, rate: 90 },
  { name: 'Bọt khí', qty: 76, rate: 92 },
]
