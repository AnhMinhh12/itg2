// Complete ITG 3SMES top navigation hierarchy (82 submenu leaf items + Dashboards + Hệ thống)
// Extracted directly from http://10.0.6.2:1004/Solution/MES/

function slugify(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
}

const RAW_MES_MODULES = [
  {
    code: 'ENG',
    label: 'Kỹ thuật',
    entries: [
      {
        group: 'Danh mục khai báo',
        items: [
          'Danh mục máy',
          'Danh mục trạm',
          'Danh mục nhóm dây chuyền sản xuất',
          'Danh mục dây chuyền sản xuất',
          'Danh mục khuôn',
          'Điều kiện ép',
          'Danh mục nguyên nhân dừng máy',
          'Danh mục nhóm nguyên nhân dừng máy',
        ],
      },
      {
        group: 'Hồ sơ thiết bị',
        items: [
          'Chức năng lên khuôn',
          'Hồ sơ máy đúc',
          'Hồ sơ khuôn',
          'Chức năng Setup, vận hành máy',
        ],
      },
      {
        group: 'Bảng kê',
        items: [
          'Bảng kê lên khuôn',
          'Bảng kê setup, vận hành máy',
          'Bảng kê phát sinh trong sản xuất',
          'Bảng kê điều kiện ép',
        ],
      },
      {
        group: 'Báo cáo',
        items: [
          'Báo cáo thử khuôn',
          'Báo cáo thông tin sản phẩm theo hồ sơ khuôn',
        ],
      },
    ],
  },
  {
    code: 'OPS',
    label: 'Điều hành SX',
    entries: [
      {
        group: 'Danh mục khai báo',
        items: [
          'Ưu tiên dây chuyền theo sản phẩm',
          'Khai báo mã lỗi theo công đoạn sản xuất liên tục',
          'Thao tác sản xuất',
        ],
      },
      {
        group: 'Kế hoạch',
        items: [
          'Lệnh sản xuất',
          'Lịch sản xuất (Import)',
          'Quản lý trộn',
          'Lệnh sản xuất (công đoạn trộn)',
          'Phân bổ thời gian dừng máy giữa 2 phiên làm việc',
        ],
      },
      { direct: 'Khai báo năng lực' },
      {
        group: 'Báo cáo sản xuất',
        items: [
          'Báo cáo kết quả vận hành theo phiên làm việc',
          'Báo cáo thu hồi NVL',
          'Báo cáo Tổng hợp hàng NG theo phiên làm việc',
          'Báo cáo nhân sự vận hành theo phiên làm việc',
          'Báo cáo thời gian dừng chuyền theo từng phiên làm việc',
          'Báo cáo NVL sử dụng theo từng phiên làm việc',
          'Báo cáo số shot bất thường',
          'Báo cáo NVL sử dụng theo từng phiên làm việc (theo mã lô KH)',
          'Báo cáo version OI theo mã dây chuyền',
        ],
      },
      {
        group: 'Báo cáo quản trị',
        items: [
          'Báo cáo OEE',
          'Báo cáo tỷ lệ lỗi khi thay khuôn',
          'Tổng hợp số lần thay khuôn',
          'Báo cáo truy xuất nguồn gốc',
          'Báo cáo tổng hợp lỗi dừng chuyền',
          'Báo cáo tổng kết hàng sản xuất',
        ],
      },
      {
        group: 'Bảng kê',
        items: [
          'Bảng kê phân bổ thời gian dừng chuyền giữa các phiên làm việc',
          'Bảng thống kê cấp nguyên vật liệu',
          'Bảng kê NG linh kiện',
          'Bảng thống kê đăng ký NG trong sản xuất',
          'Bảng thống kê chuẩn bị sản xuất',
          'Bảng kê danh sách nhân viên đứng máy',
          'Bảng kê đóng gói, đóng thùng',
          'Bảng kê Work Order',
          'Bảng kê đóng thùng, đóng gói theo serial sản phẩm',
          'Bảng kê gộp, tách thùng',
          'Bảng kê đóng thùng theo nhân viên đứng máy',
          'Bảng kê bổ sung shot',
          'Bảng kê chi tiết bỏ shot',
          'Bảng kê thay đổi cavity',
        ],
      },
    ],
  },
  {
    code: 'VIS',
    label: 'Trực quan hóa',
    entries: [{ direct: 'Danh sách tình trạng vận hành máy' }],
  },
  {
    code: 'QC',
    label: 'Chất lượng',
    entries: [
      {
        group: 'Báo cáo',
        items: [
          'Báo cáo lỗi phát sinh từ phiếu yêu cầu',
          'Báo cáo tồn kho chưa được xử lý',
          'Báo cáo tỷ lệ lỗi nguyên vật liệu',
          'Báo cáo tuyển chọn hàng hóa',
          'Báo cáo tổng hợp số lượng mã lỗi sản phẩm theo tháng',
          'Báo cáo tỷ lệ lỗi sản phẩm sản xuất',
          'Báo cáo tổng hợp lỗi sản phẩm sản xuất',
          'Báo cáo tổng hợp lỗi nguyên vật liệu',
          'Bảng kê phiếu IQC, IPQC',
          'Bảng kê chi tiết lỗi của phiếu IQC, IPQC',
          'Bảng kê tem theo tình trạng phiếu tuyển chọn hàng hóa',
        ],
      },
      {
        group: 'Cập nhật',
        items: [
          'Phiếu kiểm tra chất lượng IQC',
          'Phiếu theo dõi thông tin phản hồi chất lượng khách hàng',
          'Phiếu tuyển chọn hàng hóa',
          'Phiếu kiểm tra chất lượng IPQC',
          'OQC xác nhận chất lượng',
          'Gia hạn hạn sử dụng',
        ],
      },
      {
        group: 'Khai báo',
        items: [
          'Danh mục đơn vị đo lường',
          'Danh mục chỉ tiêu kiểm tra',
          'Danh mục bài kiểm tra',
          'Khai báo bài kiểm tra theo mã hàng',
          'Danh mục lỗi',
          'Danh mục quản lý tài liệu APQP',
          'Danh mục nhóm lỗi',
          'Danh mục khai báo chi phí',
        ],
      },
    ],
  },
  {
    code: 'MSYS',
    label: 'Hệ thống',
    directRoute: '/MES/SYS/settings',
    entries: [],
  },
]

const MES_ROUTE_OVERRIDES = {
  'QC::Phiếu tuyển chọn hàng hóa': '/MES/QC/PSR',
}

function classifyMesKind(group, label) {
  const l = label.toLowerCase()
  const g = (group || '').toLowerCase()
  if (
    l.startsWith('báo cáo') ||
    l.startsWith('bảng kê') ||
    l.startsWith('bảng thống kê') ||
    l.startsWith('tổng hợp') ||
    g.startsWith('báo cáo') ||
    g === 'bảng kê'
  ) {
    return 'report'
  }
  if (l.includes('phân bổ thời gian') || l.includes('gia hạn') || l.includes('oqc xác nhận')) {
    return 'process'
  }
  if (l.startsWith('phiếu ') || l.startsWith('lệnh ') || g === 'cập nhật' || l.startsWith('chức năng ')) {
    return 'voucher'
  }
  return 'list'
}

export const ALL_MES_PAGES = []
const used = new Set()

export const MES_MODULES = RAW_MES_MODULES.map((mod) => {
  if (mod.directRoute) {
    return {
      code: mod.code,
      label: mod.label,
      directRoute: mod.directRoute,
      entries: [],
    }
  }

  const entries = mod.entries.map((entry) => {
    if (entry.direct) {
      const label = entry.direct
      const kind = classifyMesKind(null, label)
      let route = `/MES/${mod.code}/${slugify(label)}`
      if (used.has(route)) route = `${route}-2`
      used.add(route)
      const page = {
        app: 'MES',
        route,
        moduleCode: mod.code,
        moduleLabel: mod.label,
        group: null,
        label,
        kind,
      }
      ALL_MES_PAGES.push(page)
      return { type: 'direct', ...page }
    }

    const items = entry.items.map((label) => {
      const kind = classifyMesKind(entry.group, label)
      let route =
        MES_ROUTE_OVERRIDES[`${mod.code}::${label}`] ||
        `/MES/${mod.code}/${slugify(label)}`
      if (used.has(route)) route = `${route}-${slugify(entry.group)}`
      used.add(route)
      const page = {
        app: 'MES',
        route,
        moduleCode: mod.code,
        moduleLabel: mod.label,
        group: entry.group,
        label,
        kind,
      }
      ALL_MES_PAGES.push(page)
      return page
    })

    return { type: 'group', group: entry.group, items }
  })

  return { code: mod.code, label: mod.label, entries }
})

// Also register the direct Hệ thống route in MES_PAGE_MAP without inflating the 82 count
export const MES_SYSTEM_PAGE = {
  app: 'MES',
  route: '/MES/SYS/settings',
  moduleCode: 'MSYS',
  moduleLabel: 'Hệ thống',
  group: null,
  label: 'Thiết lập hệ thống MES',
  kind: 'process',
}

export const MES_PAGE_MAP = Object.fromEntries([
  ...ALL_MES_PAGES.map((p) => [p.route, p]),
  [MES_SYSTEM_PAGE.route, MES_SYSTEM_PAGE],
])

export const IOTHUB_MODULES = [
  { code: 'IOT_DEV', label: 'Thiết bị IoT', directRoute: '/IOTHUB/devices', entries: [] },
  { code: 'IOT_GW', label: 'Gateway / PLC', directRoute: '/IOTHUB/gateways', entries: [] },
  { code: 'IOT_ALM', label: 'Cảnh báo', directRoute: '/IOTHUB/alerts', entries: [] },
]

import mes1002 from './mes1002.js'

export const PRODUCTION_ROUTE = '/MES/Production'
export const productionPage = {
  route: PRODUCTION_ROUTE, label: 'Điều hành sản xuất', kind: 'production',
  app: 'MES', moduleCode: 'OPS', moduleLabel: 'Điều hành SX', type: 'direct',
}
MES_PAGE_MAP[PRODUCTION_ROUTE] = productionPage

export const MES_NAV = MES_MODULES.filter(mod=>mes1002.some(([code])=>code===mod.code)).map(mod=>{
  const entries=mes1002.filter(([code])=>code===mod.code).map(([,group,children])=>{
    const items=children.map(([label,sourceRoute,kind])=>{
      const route=sourceRoute.startsWith('/MES/')?sourceRoute:'/MES'+sourceRoute
      const page={route,sourceRoute,label,kind,group,app:'MES',moduleCode:mod.code,moduleLabel:mod.label}
      MES_PAGE_MAP[route]=page
      return page
    })
    return group ? {type:'group',group,items} : {type:'direct',...items[0]}
  })
  return {...mod,entries:mod.code === 'OPS' ? [productionPage, ...entries] : entries}
})
export const MES_SEARCH=MES_NAV.flatMap(m=>m.entries.flatMap(e=>e.items||[e]))
