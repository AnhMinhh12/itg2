import { MES_PAGE_MAP } from './mesMenu.js'
import { ERP_PAGE_MAP } from './erpMenu.js'

const payment = 'Điều khoản thanh toán'
const shipping = ['Chi tiết', 'Tổng hợp', 'Chiết khấu', 'Vật tư đóng gói']
const forms = [
  ['SO/SQ1', payment, ['Tổng hợp','File báo giá','BG chi tiết','BG tổng quát','BG chung']],
  ['SO/SO1','Hóa đơn',['Tổng hợp','Chi tiết lịch giao hàng','Chiết khấu'],'Đơn hàng bán'],
  ['SO/TO2',null,['Tổng hợp','Chi tiết lịch giao hàng','Chỉ thị lô xuất']],
  ['SO/HDA',null,shipping],
  ['SO/DX2',null,shipping],
  ['SO/RQ1',null,null,'Yêu cầu đổi trả hàng bán'],
  ['SO/HDF',null,null,'Phiếu nhận hàng bán trả lại'],
  ['PO/BG0',null,null,'Phiếu báo giá nhà cung cấp'],
  ['PO/PR0',null,['Chi tiết','File đính kèm']],
  ['PO/PO1',payment,['Tổng hợp','Lịch nhận hàng YC','Lịch nhận hàng TT','Chi phí','Chiết khấu']],
  ['PO/YCN'],
  ['PO/PR1',payment,['Chi tiết','Chi phí','Chiết khấu']],
  ['PO/RQ2',null,null,'Phiếu yêu cầu xuất đổi, trả lại nhà cung cấp'],
  ['PO/PXC',null,['Chi tiết','Chiết khấu'],'Phiếu xuất trả lại Nhà CC'],
  ['IN/DXV'], ['IN/PXA'], ['IN/PND'], ['IN/DNV'], ['IN/PXB'],
  ['IN/KK0',null,['Chi tiết kiểm kê','Chi tiết thùng'],'Phiếu kiểm kê hàng hóa'],
]

export const byParent = {}
export const byOverview = {}
for (const [path, extra, details, title] of forms) {
  const [module, code] = path.split('/')
  const parent = ERP_PAGE_MAP['/' + path]
  const route = code === 'DX2' ? '/SO/HDAOverview?from=DX2'
    : module === 'SO' ? '/' + path + 'Overview' : '/' + path + '/' + code + 'Overview'
  const tabs = ['Thông tin chính']
  if (extra) tabs.push(extra)
  if (code !== 'BG0') tabs.push('Quy trình nghiệp vụ')
  const view = {route, parent, code, label: title || parent.label, tabs, details: details || ['Chi tiết']}
  byParent[parent.route] = view
  byOverview[route] = view
}
export function overviewFor(route) {
  const [path, qs] = route.split('?')
  if (!qs) return byOverview[path]
  const params = new URLSearchParams(qs)
  params.delete('row')
  params.delete('mode')
  const rest = params.toString()
  return byOverview[rest ? `${path}?${rest}` : path]
}
const mesVoucherForms = [
  ['/MES/Vouchers/CNKhuon', ['Chi tiết tạm dừng', 'Ghi chú']],
  ['/MES/Vouchers/CNSetupMay', ['Chi tiết setup', 'NVL setup', 'Tạm dừng']],
  ['/MES/MF/PD1', ['Chi tiết lệnh sản xuất', 'Vật tư', 'Quy trình']],
  ['/MES/MF/PD2', ['Chi tiết lệnh trộn']],
  ['/MES/QC/IQC', ['Chi tiết kiểm tra', 'Chi tiết lỗi']],
  ['/MES/QC/PSR', ['Chi tiết tuyển chọn', 'Kết quả', 'Hàng đạt', 'Hàng NG', 'Seri hàng NG']],
  ['/MES/QC/QCC', ['Chi tiết phản hồi', 'Theo dõi', 'Khách hàng', 'Xử lý', 'Danh sách lỗi']],
  ['/MES/QC/PQC', ['Chi tiết kiểm tra', 'Chi tiết lỗi', 'Danh sách lô']],
]

export const mesVoucherRoutes = new Set(mesVoucherForms.map(([path]) => path))
for (const [path, details] of mesVoucherForms) {
  const parent = MES_PAGE_MAP[path]
  const route = path + '/Overview'
  const view = { route, parent, code:path.split('/').pop(), label:parent.label, tabs:['Thông tin chính'], details }
  byParent[path] = view
  byOverview[route] = view
}
