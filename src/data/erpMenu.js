import productionRoutes from './erp1002.js'
// Complete ITG 3SERP top navigation hierarchy (197 leaf items across 6 modules)
// Extracted directly from http://10.0.6.2:1004/Solution/ERP/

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

const RAW_MODULES = [
  {
    code: 'SO',
    label: 'Bán hàng',
    entries: [
      {
        group: 'Kế hoạch',
        items: [
          'Khai báo kế hoạch doanh số theo nhân viên',
          'Báo cáo tình hình thực hiện kế hoạch bán hàng',
        ],
      },
      {
        group: 'Nhu cầu sản xuất',
        items: ['Dự báo tiêu thụ'],
      },
      {
        group: 'Quản lý tính giá',
        items: [
          'Danh mục giá vật tư',
          'Danh mục giá vận chuyển',
          'Danh mục giá nguồn lực',
          'Danh mục giá công đoạn',
          'BOM List Sale',
          'Tính giá bán',
        ],
      },
      {
        group: 'Quy trình bán hàng',
        items: [
          'Phiếu báo giá',
          'Đơn hàng (Hợp đồng)',
          'Lệnh giao hàng',
          'Phiếu xuất kho bán hàng',
          'Chỉ thị lô xuất hàng',
          'Invoice & Packing list',
          'Phiếu xuất hóa đơn GTGT',
        ],
      },
      {
        group: 'Quy trình đổi trả hàng',
        items: [
          'Phiếu yêu cầu đổi, trả hàng bán',
          'Phiếu nhận hàng bán bị trả lại',
          'Phiếu xuất kho giao hàng',
        ],
      },
      {
        group: 'Danh mục khai báo',
        items: [
          'Danh mục nhóm khách hàng',
          'Danh mục khách hàng',
          'Danh mục nhân viên',
          'Danh mục thuế GTGT',
          'Danh mục mã chiết khấu',
          'Danh mục thanh toán',
          'Danh mục hình thức thanh toán',
          'Danh mục bộ phận',
          'Danh mục nhóm bộ phận',
          'Danh mục phương tiện vận chuyển',
          'Danh mục nhân viên bán hàng, thu ngân, vận chuyển',
          'Danh mục ngân hàng',
        ],
      },
      {
        group: 'Chính sách bán hàng',
        items: ['Danh mục bảng giá', 'Lịch sử thay đổi giá'],
      },
      {
        group: 'Bảng kê',
        items: [
          'Bảng kê phiếu xuất kho bán hàng',
          'Bảng kê giấy báo giá',
          'Bảng kê đơn hàng bán',
          'Bảng kê lệnh giao hàng',
          'Bảng kê hóa đơn VAT',
          'Bảng kê phiếu yêu cầu đổi trả hàng bán',
          'Bảng kê chi tiết hàng bán trả lại',
          'Bảng kê invoice',
        ],
      },
      {
        group: 'Báo cáo',
        items: [
          'Tổng hợp bán hàng',
          'Báo cáo bán hàng theo 2 chỉ tiêu',
          'Doanh số bán hàng theo khách hàng',
          'Báo cáo doanh số bán hàng theo nhóm hàng',
          'Báo cáo quy trình bán hàng',
          'Báo cáo tổng hợp hàng bán bị trả lại',
          'Báo cáo bán hàng CostDown',
          'Báo cáo phân tích theo thời gian',
          'Báo cáo tiến độ giao hàng',
        ],
      },
      {
        group: 'Báo cáo đặc thù',
        items: [
          'Tổng hợp bán hàng theo tuần/tháng',
          'Báo cáo lịch sử đơn hàng',
        ],
      },
    ],
  },
  {
    code: 'PO',
    label: 'Mua hàng',
    entries: [
      {
        group: 'Chính sách mua hàng',
        items: ['Cập nhật báo giá NCC', 'Duyệt báo giá NCC'],
      },
      {
        group: 'Quy trình mua hàng',
        items: [
          'Phiếu yêu cầu mua hàng',
          'Đơn hàng mua',
          'Phiếu yêu cầu nhập hàng',
          'Phiếu nhập hàng',
          'Hóa đơn mua hàng',
          'Phiếu nhập tiền chi phí',
        ],
      },
      {
        group: 'Quy trình đổi trả hàng',
        items: [
          'Phiếu yêu cầu xuất đổi, trả lại NCC',
          'Phiếu xuất trả lại NCC',
        ],
      },
      {
        group: 'Danh mục khai báo',
        items: [
          'Danh mục nhóm nhà cung cấp',
          'Danh mục nhà cung cấp',
          'Danh mục nhóm chi phí',
          'Danh mục chi phí',
          'Danh mục thuế nhập khẩu',
          'Danh mục xuất xứ',
          'Danh mục loại chiết khấu',
          'Danh mục giá mua nhà cung cấp',
          'Danh mục điều kiện thương mại',
        ],
      },
      {
        group: 'Bảng kê',
        items: [
          'Bảng kê phiếu yêu cầu mua hàng',
          'Bảng kê đơn hàng mua',
          'Bảng kê phiếu yêu cầu nhập hàng',
          'Bảng kê phiếu nhập hàng',
          'Bảng kê hóa đơn mua hàng',
          'Bảng kê phiếu yêu cầu đổi trả NCC',
          'Bảng kê phiếu xuất trả lại NCC',
        ],
      },
      {
        group: 'Báo cáo',
        items: [
          'Tổng hợp hàng nhập mua',
          'Hàng nhập nhóm theo 2 chỉ tiêu',
          'Báo cáo tình trạng đơn hàng mua',
          'Tổng hợp hàng xuất trả lại NCC',
          'Báo cáo lịch sử thay đổi giá NCC',
          'Doanh số mua hàng theo NCC',
          'Báo cáo costdown nhà cung cấp',
        ],
      },
    ],
  },
  {
    code: 'IN',
    label: 'Kho vận',
    entries: [
      {
        group: 'Cập nhật số dư đầu',
        items: ['Cập nhật tồn kho đầu kỳ', 'Chuyển số dư'],
      },
      {
        group: 'Quy trình nhập xuất kho',
        items: [
          'Phiếu yêu cầu xuất kho',
          'Phiếu xuất kho',
          'Phiếu nhập kho',
          'Phiếu yêu cầu nhập kho',
          'Phiếu lắp ráp, xuất tách',
        ],
      },
      {
        group: 'Quy trình điều chuyển kho',
        items: [
          'Lệnh điều chuyển kho',
          'Phiếu xuất điều chuyển kho',
          'Phiếu nhập điều chuyển kho',
        ],
      },
      {
        group: 'Quy trình kiểm kê',
        items: [
          'Phiếu kiểm kê hàng hóa',
          'Chênh lệch kiểm kê hàng hóa',
          'Cập nhật tem theo kiểm kê',
        ],
      },
      {
        group: 'Danh mục khai báo',
        items: [
          'Danh mục sản phẩm, vật tư',
          'Danh mục nhóm hàng vật tư',
          'Danh mục kho hàng',
          'Danh mục đơn vị tính',
          'Danh mục quy đổi ĐVT',
          'Danh mục vị trí kho hàng',
          'Danh mục lô',
          'Danh mục kỳ kiểm kê',
          'Danh mục loại nhập xuất',
          'Danh mục loại vật tư',
          'Danh mục dãy',
        ],
      },
      {
        group: 'Bảng kê',
        items: [
          'Bảng kê phiếu nhập kho',
          'Bảng kê phiếu xuất kho',
          'Bảng kê phiếu nhập, xuất điều chuyển',
          'Bảng kê nhập xuất theo lô',
          'Bảng kê phiếu kiểm kê',
        ],
      },
      {
        group: 'Quản lý thuộc tính vật tư',
        items: [
          'Danh mục thuộc tính',
          'Danh mục nhóm thuộc tính vật tư',
          'Khai báo giá trị thuộc tính vật tư',
          'Thư viện vật tư',
        ],
      },
      {
        group: 'Báo cáo',
        items: [
          'Tổng hợp hàng nhập kho',
          'Tổng hợp hàng xuất kho',
          'Thẻ kho/Sổ chi tiết vật tư',
          'Báo cáo tồn kho',
          'Báo cáo tồn theo kho',
          'Tổng hợp nhập xuất tồn',
          'Tổng hợp nhập xuất tồn theo lô',
          'Tổng hợp nhập xuất tồn theo vị trí',
          'Báo cáo tuổi hàng theo lô',
          'Báo cáo tồn kho theo thời gian',
          'Nhật ký nhập xuất tồn',
          'Báo cáo tồn lô theo vị trí',
          'Báo cáo tồn kho theo chỉ thị xuất trên lệnh',
          'Gợi ý lấy hàng theo lệnh giao(chưa chỉ thị)',
          'Gợi ý lấy hàng theo lệnh(đã chỉ thị)',
          'Báo cáo kiểm soát tồn kho số lượng và tồn lô',
          'Báo cáo tồn lô theo vị trí tất các kho',
          'Báo cáo chênh lệch kiểm kê',
          'Báo cáo check serial kiểm kê',
          'Báo cáo cảnh báo hạn sử dụng',
          'Báo cáo tồn kho theo số khuôn',
          'Báo cáo so sánh tồn kho với trạng thái tem',
        ],
      },
      {
        group: 'Trạng thái kho',
        items: ['Báo cáo vị trí kho chưa có hàng', 'Trạng thái kho'],
      },
      {
        group: 'In tem QR code',
        items: [
          'In tem lấy mẫu',
          'In tem NVL',
          'In tem TP/BTP',
          'In tem túi',
          'In Tem Khuôn',
          'In tem Ariston',
          'In tem EERO',
          'In tem hàng thử khuôn, hàng Even',
          'Tách thùng',
          'Gộp thùng',
          'Đóng pallet',
          'Cập nhật thông tin tem thùng',
          'Truy xuất Tách/Gộp thùng',
          'Báo cáo tổng hợp nhập xuất theo serial tem thùng',
          'Danh sách tem đang quét',
          'Cập nhật tem Pallet',
          'Báo cáo tồn theo kho Tem',
          'Báo cáo tồn lô theo vị trí Tem',
          'Bảng kê thông tin tem thùng',
          'Báo cáo tồn kho theo trạng thái tem',
        ],
      },
      { direct: 'Tính tồn kho tức thời' },
    ],
  },
  {
    code: 'MFG',
    label: 'Sản xuất',
    entries: [
      {
        group: 'Quản lý sản phẩm',
        items: ['Danh mục sản phẩm'],
      },
      {
        group: 'Hoạch định năng lực sản xuất',
        items: [
          'Khai báo ngày nghỉ lễ',
          'Bảng tính năng lực',
          'Khai báo năng lực theo tháng',
        ],
      },
      {
        group: 'Nhu cầu sản xuất',
        items: ['Tổng hợp nhu cầu'],
      },
      {
        group: 'Kế hoạch',
        items: [
          'Khai báo tỷ lệ đặt NVL theo khách hàng',
          'Tính kế hoạch sản xuất',
          'Phương pháp tính kế hoạch NVL',
          'Tính kế hoạch nguyên vật liệu',
          'Kế hoạch nguyên vật liệu',
          'Danh mục số lượng NVL có ECN cần clear',
          'Tính tồn tại máy',
          'Danh mục tỷ lệ nhựa tái sinh tính tồn đầu KHNVL',
          'Job khai báo giờ chạy KHSX',
        ],
      },
      {
        group: 'Báo cáo sản xuất',
        items: ['Báo cáo cảnh bảo pull in, push out'],
      },
    ],
  },
  {
    code: 'NMD',
    label: 'New model',
    entries: [
      {
        group: 'Cập nhật dữ liệu',
        items: [
          'Ghi nhận thông tin giao mẫu FA và giao hàng event',
          'Thông tin ECN',
        ],
      },
      {
        group: 'Báo cáo',
        items: [
          'Báo cáo theo dõi tiến độ ECN',
          'Báo cáo theo dõi tiến độ NMD',
          'Báo cáo cấu trúc sản phẩm',
        ],
      },
      {
        group: 'Danh mục khai báo',
        items: [
          'Danh mục công đoạn sản xuất',
          'Danh mục quy trình sản xuất',
          'Danh mục cấu trúc sản phẩm',
          'Danh mục nhóm quy trình sản xuất',
          'Khai báo quy trình sản xuất sản phẩm',
          'Danh mục quản lý tài liệu PPAP',
        ],
      },
    ],
  },
  {
    code: 'DOC', label: 'Tài liệu', entries: [{ direct: 'Danh sách tài liệu' }],
  },
  {
    code: 'SYS',
    label: 'Hệ thống',
    entries: [
      {
        group: 'Khai báo',
        items: [
          'Danh mục đơn vị cơ sở',
          'Tham số chung',
          'Tham số theo ĐVCS',
          'Ngày bắt đầu năm tài chính và nhập liệu',
          'Mặc định chứng từ',
        ],
      },
      { direct: 'Lịch sử truy cập' },
      { direct: 'Khóa số liệu' },
      { direct: 'Thiết lập', danger: true },
    ],
  },
]

// Preserve real observed hashes for the 3 sampled pages
const ROUTE_OVERRIDES = {
  'IN::Tính tồn kho tức thời': '/IN/List/INTonKhoTucThoi',
  'SO::Danh mục khách hàng': '/SO/List/DMKhachHang',
  'SO::Đơn hàng (Hợp đồng)': '/SO/SO1',
  'IN::Báo cáo tồn kho': '/IN/Report/InBCTonKho',
}

function classifyKind(moduleCode, group, label) {
  const l = label.toLowerCase()
  const g = (group || '').toLowerCase()

  if (
    l.startsWith('báo cáo') ||
    l.startsWith('bảng kê') ||
    l.startsWith('tổng hợp') ||
    l.startsWith('doanh số') ||
    l.startsWith('thẻ kho') ||
    l.startsWith('nhật ký') ||
    l.startsWith('hàng nhập nhóm') ||
    l.startsWith('gợi ý lấy hàng') ||
    l.startsWith('truy xuất') ||
    g.startsWith('báo cáo') ||
    g === 'bảng kê'
  ) {
    return 'report'
  }

  if (g === 'in tem qr code' || l.startsWith('in tem') || l.includes('thùng') || l.includes('pallet')) {
    return 'qr'
  }

  if (
    l.startsWith('tính ') ||
    l.startsWith('chuyển số dư') ||
    l.startsWith('khóa số liệu') ||
    l.startsWith('job ') ||
    l.startsWith('ngày bắt đầu') ||
    l === 'thiết lập' ||
    l.startsWith('tham số') ||
    l.startsWith('mặc định chứng từ')
  ) {
    return 'process'
  }

  if (
    l.startsWith('phiếu ') ||
    l.startsWith('đơn hàng') ||
    l.startsWith('lệnh ') ||
    l.startsWith('hóa đơn') ||
    l.startsWith('invoice') ||
    l.startsWith('chỉ thị') ||
    l.startsWith('chênh lệch') ||
    g.startsWith('quy trình')
  ) {
    return 'voucher'
  }

  return 'list'
}

export const ALL_ERP_PAGES = []
const usedRoutes = new Set()

export const ERP_MODULES = RAW_MODULES.map((mod) => {
  const entries = mod.entries.map((entry) => {
    if (entry.direct) {
      const label = entry.direct
      const kind = mod.code === 'DOC' ? 'document' : classifyKind(mod.code, null, label)
      let route =
        ROUTE_OVERRIDES[`${mod.code}::${label}`] ||
        (mod.code === 'DOC' ? '/Document' : `/${mod.code}/${slugify(label)}`)
      if (usedRoutes.has(route)) route = `${route}-2`
      usedRoutes.add(route)
      const page = {
        route,
        moduleCode: mod.code,
        moduleLabel: mod.label,
        group: null,
        label,
        kind,
        danger: Boolean(entry.danger),
      }
      ALL_ERP_PAGES.push(page)
      return { type: 'direct', ...page }
    }

    const items = entry.items.map((label) => {
      const kind = classifyKind(mod.code, entry.group, label)
      const sub =
        kind === 'list'
          ? 'List'
          : kind === 'report'
          ? 'Report'
          : kind === 'qr'
          ? 'QR'
          : kind === 'process'
          ? 'Task'
          : 'Voucher'
      let route =
        ROUTE_OVERRIDES[`${mod.code}::${label}`] ||
        `/${mod.code}/${sub}/${slugify(label)}`
      if (usedRoutes.has(route)) route = `${route}-${slugify(entry.group)}`
      usedRoutes.add(route)
      const page = {
        route,
        moduleCode: mod.code,
        moduleLabel: mod.label,
        group: entry.group,
        label,
        kind,
      }
      ALL_ERP_PAGES.push(page)
      return page
    })

    return {
      type: 'group',
      group: entry.group,
      items,
    }
  })

  return {
    code: mod.code,
    label: mod.label,
    entries,
  }
})

export const ERP_PAGE_MAP = Object.fromEntries(
  ALL_ERP_PAGES.map((p) => [p.route, p])
)

export const MES_INVENTORY_ROUTE = '/IN/MesInventory'
const mesInventoryPage = {
  route: MES_INVENTORY_ROUTE, label: 'Tồn kho và truy xuất lô MES', kind: 'mes-inventory',
  app: 'ERP', moduleCode: 'IN', moduleLabel: 'Kho vận', type: 'direct',
}
ERP_PAGE_MAP[MES_INVENTORY_ROUTE] = mesInventoryPage

// Keep the test menu for bookmarked pages, but expose only the observed ERP tree.
export const ERP_NAV = ERP_MODULES.filter(m => ['SO','PO','IN','NMD','DOC'].includes(m.code)).map(mod => {
  const groups = new Map()
  for (const [moduleCode, group, label, route, kind] of productionRoutes) {
    if (moduleCode !== mod.code) continue
    if (!groups.has(group)) groups.set(group, {type: 'group', group, items: []})
    const page = {app: 'ERP', moduleCode, moduleLabel: mod.label, group, label, route, kind}
    groups.get(group).items.push(page)
    ERP_PAGE_MAP[route] = page
  }
  return {...mod, entries: [
    ...groups.values(), ...mod.entries.filter(e => e.type === 'direct')]}
})
export const ERP_SEARCH = ERP_NAV.flatMap(mod => mod.entries.flatMap(e => e.items || [e]))
