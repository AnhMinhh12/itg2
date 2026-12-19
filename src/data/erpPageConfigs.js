// Deterministic realistic Vietnamese ERP metadata & mock data for all 197 pages
// Note: Uses synthetic company/contact placeholders (no real personal emails/phones).

function hashCode(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

function seededRand(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const SAMPLE_CUSTOMERS = [
  ['KH0001', 'Công ty TNHH Điện tử Thăng Long', 'DTTL', 'VN01', 'Nguyễn Minh Anh', 'KCN Thăng Long, Đông Anh, Hà Nội'],
  ['KH0002', 'Công ty TNHH Công nghệ Chính xác Việt Nhật', 'CNCX', 'VN02', 'Trần Quốc Bảo', 'KCN Quang Minh, Mê Linh, Hà Nội'],
  ['KH0004', 'Công ty TNHH Linh kiện Bắc Ninh', 'LKBN', 'VN04', 'Lê Văn Hùng', 'KCN Quế Võ, Bắc Ninh'],
  ['KH0007', 'Công ty Cổ phần Cơ khí Phú Thọ', 'CKPT', 'VN07', 'Phạm Thị Lan', 'KCN Thụy Vân, Việt Trì, Phú Thọ'],
  ['KH0013', 'Công ty TNHH Thiết bị Gia dụng Hòa Bình', 'GDHB', 'VN13', 'Đỗ Hoàng Nam', 'KCN Lương Sơn, Hòa Bình'],
  ['KH0015', 'Công ty TNHH Sản xuất Khuôn mẫu Hà Nội', 'KMHN', 'VN15', 'Vũ Thị Mai', 'KCN Nội Bài, Sóc Sơn, Hà Nội'],
  ['KH0016', 'Công ty TNHH Nhựa Kỹ thuật Vĩnh Phúc', 'NKVP', 'VN16', 'Bùi Đức Tuấn', 'KCN Khai Quang, Vĩnh Yên, Vĩnh Phúc'],
  ['KH0017', 'Công ty TNHH Công nghiệp Hải Phòng', 'CNHP', 'VN17', 'Hoàng Thu Trang', 'KCN VSIP, Thủy Nguyên, Hải Phòng'],
  ['KH0018', 'Công ty TNHH Điện tử Hưng Yên', 'DTHY', 'VN18', 'Ngô Gia Huy', 'KCN Phố Nối A, Văn Lâm, Hưng Yên'],
  ['KH0020', 'Công ty Cổ phần Phụ tùng Ô tô Đông Á', 'PTDA', 'VN20', 'Đặng Thị Thảo', 'KCN Tiên Sơn, Từ Sơn, Bắc Ninh'],
]

const SAMPLE_SUPPLIERS = [
  ['NCC001', 'Công ty TNHH Hạt nhựa Kỹ thuật Á Châu', 'HNAC', 'Trịnh Văn Long', 'KCN Bắc Thăng Long, Hà Nội'],
  ['NCC002', 'Công ty Cổ phần Bao bì Công nghiệp Việt', 'BBCN', 'Lý Thị Hạnh', 'KCN Yên Phong, Bắc Ninh'],
  ['NCC005', 'Công ty TNHH Thép Khuôn mẫu Phương Đông', 'TKPD', 'Phan Quang Dũng', 'KCN Đình Vũ, Hải Phòng'],
  ['NCC008', 'Công ty TNHH Vật tư Tiêu hao Minh Phát', 'VTMP', 'Võ Thị Ngọc', 'KCN Quang Minh, Hà Nội'],
  ['NCC012', 'Công ty TNHH Hóa chất & Phụ gia Tân Tiến', 'HCTT', 'Mai Xuân Kiên', 'KCN Đại An, Hải Dương'],
  ['NCC015', 'Công ty TNHH Thiết bị Tự động hóa Delta', 'TDDT', 'Đinh Văn Sơn', 'KCN Tân Bình, TP.HCM'],
]

const SAMPLE_ITEMS = [
  ['68055705', 'Vỏ nhựa mặt trước model H1', 'PCS', 'TP - Thành phẩm', 'KHO-TP'],
  ['H131-TBT-H612', 'Khung đỡ cảm biến ABS đen', 'PCS', 'TP - Thành phẩm', 'KHO-TP'],
  ['RC6-3521-000', 'Bánh răng trục dẫn động POM', 'PCS', 'BTP - Bán thành phẩm', 'KHO-BTP'],
  ['RC6-3909-000', 'Nắp che bo mạch PC/ABS', 'PCS', 'TP - Thành phẩm', 'KHO-TP'],
  ['16020769A', 'Khay định vị linh kiện PP', 'PCS', 'BTP - Bán thành phẩm', 'KHO-CXL'],
  ['RC6-8348-000', 'Thanh trượt giảm chấn PA66', 'PCS', 'TP - Thành phẩm', 'KHO-TP'],
  ['425-00124', 'Hạt nhựa ABS HI121H nguyên sinh', 'KG', 'NVL - Nguyên vật liệu', 'KHO-NVL'],
  ['431-00020', 'Hạt nhựa POM M90-44 tự nhiên', 'KG', 'NVL - Nguyên vật liệu', 'KHO-NVL'],
  ['4A3-5986-000', 'Tem nhãn barcode 50x30mm', 'CUON', 'VTP - Vật tư phụ', 'KHO-VTP'],
  ['4FF005401', 'Túi PE chống tĩnh điện 20x30', 'CAI', 'BB - Bao bì', 'KHO-BB'],
]

const SAMPLE_WAREHOUSES = [
  'KHO-NVL - Kho Nguyên vật liệu',
  'KHO-TP - Kho Thành phẩm',
  'KHO-BTP - Kho Bán thành phẩm',
  'KHO-CXL - Kho Sorting (33) Mới',
  'KHO-NG - Kho Hàng lỗi',
  'KHO-VTP - Kho Vật tư phụ',
]

const VOUCHER_STATUSES = ['Chờ duyệt', 'Duyệt', 'Đang thực hiện', 'Hoàn thành']
const DEPT_LIST = ['Phòng Kế hoạch', 'Xưởng Đúc 1', 'Xưởng Đúc 2', 'Phòng QC', 'Kho vận', 'Phòng Mua hàng', 'Phòng Kinh doanh']

function fmtDate(d) {
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}

function fmtMoney(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export function getPageConfig(page) {
  const seed = hashCode(`${page.route}::${page.label}`)
  const rand = seededRand(seed)
  const l = page.label.toLowerCase()

  const pick = (arr) => arr[Math.floor(rand() * arr.length)]
  const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min
  const randDate = (daysBack = 120) => {
    const d = new Date(2026, 11, 17)
    d.setDate(d.getDate() - randInt(0, daysBack))
    return fmtDate(d)
  }

  // ---- 1. PROCESS / SETTINGS / SYSTEM TASK ----
  if (page.kind === 'process') {
    if (l.includes('tham số') || l === 'thiết lập' || l.includes('mặc định chứng từ')) {
      return {
        kind: 'settings',
        title: page.label.toUpperCase(),
        groups: [
          {
            name: 'Cấu hình chung',
            rows: [
              { code: 'MA_DVCS_MD', name: 'Đơn vị cơ sở mặc định', value: '001 - HTMP QM', type: 'text' },
              { code: 'MA_NT_MD', name: 'Đồng tiền hạch toán mặc định', value: 'VND', type: 'select', options: ['VND', 'USD', 'JPY'] },
              { code: 'NAM_TC', name: 'Năm tài chính hiện hành', value: '2026', type: 'text' },
              { code: 'NGAY_BD_NHAP', name: 'Ngày bắt đầu nhập liệu', value: '01/01/2026', type: 'text' },
            ],
          },
          {
            name: 'Quy tắc vận hành & kiểm soát',
            rows: [
              { code: 'AUTO_APPROVE', name: 'Tự động duyệt chứng từ nội bộ', value: 'Không', type: 'select', options: ['Có', 'Không'] },
              { code: 'CHECK_TON_LO', name: 'Bắt buộc kiểm tra tồn theo lô khi xuất kho', value: 'Có', type: 'select', options: ['Có', 'Không'] },
              { code: 'CHECK_HSD', name: 'Cảnh báo vật tư sắp hết hạn trước (ngày)', value: '30', type: 'text' },
              { code: 'FORMAT_SO_CT', name: 'Định dạng số chứng từ tự động', value: '{DVCS}-{YY}{MM}-{SEQ:6}', type: 'text' },
            ],
          },
          {
            name: 'Kết nối & giao diện',
            rows: [
              { code: 'REPORT_URL', name: 'Máy chủ 3SiReport (Grafana)', value: 'http://10.0.6.2:1006', type: 'text' },
              { code: 'PAGE_SIZE', name: 'Số dòng tải mặc định trên lưới dữ liệu', value: '50', type: 'select', options: ['25', '50', '100', '200'] },
              { code: 'LANG_DEFAULT', name: 'Ngôn ngữ hiển thị mặc định', value: 'vi-VN', type: 'select', options: ['vi-VN', 'en-US', 'ja-JP'] },
            ],
          },
        ],
      }
    }

    const isLock = l.includes('khóa số liệu')
    return {
      kind: 'process',
      title: page.label.toUpperCase(),
      description: `Thực hiện tác vụ "${page.label}" cho đơn vị cơ sở HTMP QM (001). Hệ thống sẽ ghi nhận nhật ký sau khi hoàn tất.`,
      ctaLabel: isLock ? 'Khóa số liệu' : l.includes('job') ? 'Chạy Job ngay' : 'Thực hiện',
      fields: [
        { key: 'dvcs', label: 'Mã ĐVCS', type: 'chip', defaultValue: 'HTMP QM' },
        { key: 'tuNgay', label: isLock ? 'Khóa đến ngày' : 'Từ ngày', type: 'date', defaultValue: isLock ? '30/11/2026' : '01/12/2026' },
        ...(!isLock ? [{ key: 'denNgay', label: 'Đến ngày', type: 'date', defaultValue: '17/12/2026' }] : []),
        {
          key: 'phamVi',
          label: 'Phạm vi áp dụng',
          type: 'select',
          options: ['Tất cả phân hệ', 'Bán hàng (SO)', 'Mua hàng (PO)', 'Kho vận (IN)', 'Sản xuất (MFG)'],
          defaultValue: 'Tất cả phân hệ',
        },
        { key: 'ghiChu', label: 'Ghi chú thực hiện', type: 'text', defaultValue: '' },
      ],
      history: Array.from({ length: 6 }, (_, i) => ({
        time: `${randDate(40)} ${String(randInt(8, 17)).padStart(2, '0')}:${String(randInt(10, 59)).padStart(2, '0')}`,
        user: i % 2 === 0 ? 'IT.ERP' : 'ADMIN.SX',
        status: 'Thành công',
        note: `Hoàn tất ${page.label.toLowerCase()} (${randInt(12, 480)} bản ghi xử lý)`,
      })),
    }
  }

  // ---- 2. QR CODE / PACKING ----
  if (page.kind === 'qr') {
    return {
      kind: 'qr',
      title: page.label.toUpperCase(),
      records: Array.from({ length: 14 }, (_, i) => {
        const it = SAMPLE_ITEMS[i % SAMPLE_ITEMS.length]
        const serial = `QR2612${String(100000 + ((seed + i * 37) % 899999))}`
        return {
          id: i + 1,
          serial,
          maVt: it[0],
          tenVt: it[1],
          maLo: `2612${String(randInt(1, 28)).padStart(2, '0')}`,
          soLuong: randInt(50, 2000),
          dvt: it[2],
          kho: it[4],
          ngayIn: randDate(30),
          trangThai: i % 5 === 0 ? 'Chưa in' : 'Đã in',
        }
      }),
    }
  }

  // ---- 3. REPORT / BẢNG KÊ ----
  if (page.kind === 'report') {
    let columns = []
    let filters = []
    let rows = []

    if (page.route === '/IN/Report/InBCTonKho' || (page.moduleCode === 'IN' && l.includes('tồn'))) {
      filters = [
        { key: 'denNgay', label: 'Đến ngày', type: 'date', defaultValue: '17/12/2026' },
        { key: 'kho', label: 'Kho hàng', type: 'lookup' },
        { key: 'maVt', label: 'Mã vật tư', type: 'lookup' },
        { key: 'vt1', label: 'Nhóm VT 1', type: 'lookup' },
        { key: 'vt2', label: 'Nhóm VT 2', type: 'lookup' },
        { key: 'vt3', label: 'Nhóm VT 3', type: 'lookup' },
        { key: 'vt4', label: 'Nhóm VT 4', type: 'lookup' },
        { key: 'vt5', label: 'Nhóm VT 5', type: 'lookup' },
        { key: 'vt6', label: 'Nhóm VT 6(NCC/KH)', type: 'lookup' },
        { key: 'vt7', label: 'Nhóm VT 7', type: 'lookup' },
        { key: 'tkVt', label: 'TK vật tư', type: 'lookup' },
        { key: 'dvcs', label: 'Mã ĐVCS', type: 'chip', defaultValue: 'HTMP QM' },
        { key: 'nhomTheo', label: 'Nhóm theo', type: 'select', options: ['Chọn', 'Kho hàng', 'Nhóm vật tư', 'Mã lô', 'Vị trí'] },
      ]
      columns = [
        { key: 'maVt', label: 'Mã vật tư', width: 130 },
        { key: 'tenVt', label: 'Tên vật tư', width: 260 },
        { key: 'dvt', label: 'ĐVT', width: 70, align: 'center' },
        { key: 'kho', label: 'Mã kho', width: 110 },
        { key: 'maLo', label: 'Mã lô', width: 110 },
        { key: 'viTri', label: 'Vị trí', width: 100 },
        { key: 'tonDau', label: 'Tồn đầu kỳ', width: 110, align: 'right' },
        { key: 'nhap', label: 'Nhập trong kỳ', width: 115, align: 'right' },
        { key: 'xuat', label: 'Xuất trong kỳ', width: 115, align: 'right' },
        { key: 'tonCuoi', label: 'Tồn cuối kỳ', width: 115, align: 'right' },
      ]
      rows = Array.from({ length: 24 }, (_, i) => {
        const it = SAMPLE_ITEMS[(i + seed) % SAMPLE_ITEMS.length]
        const tonDau = randInt(500, 15000)
        const nhap = randInt(200, 8000)
        const xuat = randInt(100, Math.min(tonDau + nhap, 9000))
        return {
          id: i + 1,
          maVt: it[0],
          tenVt: it[1],
          dvt: it[2],
          kho: it[4],
          maLo: `2611${String(randInt(10, 29))}`,
          viTri: `A${randInt(1, 6)}-${String(randInt(1, 12)).padStart(2, '0')}`,
          tonDau: fmtMoney(tonDau),
          nhap: fmtMoney(nhap),
          xuat: fmtMoney(xuat),
          tonCuoi: fmtMoney(tonDau + nhap - xuat),
        }
      })
      if (page.route === '/IN/Report/InBCTonKho') {
        columns = [
          { key: 'maVt', label: 'Mã vật tư', width: 130 },
          { key: 'tenVt', label: 'Tên vật tư', width: 260 },
          { key: 'tenVt2', label: 'Tên vật tư 2', width: 220 },
          { key: 'dvt', label: 'ĐVT', width: 70, align: 'center' },
          { key: 'nhom6', label: 'Nhóm VT 6(KH/NCC)', width: 160 },
          { key: 'tonCuoi', label: 'Số lượng', width: 115, align: 'right' },
        ]
        rows = []
      }
    } else if (page.moduleCode === 'SO') {
      filters = [
        { key: 'tuNgay', label: 'Từ ngày', type: 'date', defaultValue: '01/12/2026' },
        { key: 'denNgay', label: 'Đến ngày', type: 'date', defaultValue: '17/12/2026' },
        { key: 'maKh', label: 'Mã khách hàng', type: 'lookup' },
        { key: 'nhomKh', label: 'Nhóm khách hàng', type: 'lookup' },
        { key: 'maVt', label: 'Mã vật tư', type: 'lookup' },
        { key: 'nvbh', label: 'Nhân viên bán hàng', type: 'lookup' },
        { key: 'soCt', label: 'Số chứng từ', type: 'text' },
        { key: 'dvcs', label: 'Mã ĐVCS', type: 'chip', defaultValue: 'HTMP QM' },
      ]
      columns = [
        { key: 'ngayCt', label: 'Ngày CT', width: 100, align: 'center' },
        { key: 'soCt', label: 'Số CT', width: 145 },
        { key: 'maKh', label: 'Mã KH', width: 95 },
        { key: 'tenKh', label: 'Tên khách hàng', width: 250 },
        { key: 'maVt', label: 'Mã vật tư', width: 130 },
        { key: 'tenVt', label: 'Tên vật tư', width: 220 },
        { key: 'soLuong', label: 'Số lượng', width: 100, align: 'right' },
        { key: 'donGia', label: 'Đơn giá', width: 110, align: 'right' },
        { key: 'thanhTien', label: 'Thành tiền', width: 130, align: 'right' },
      ]
      rows = Array.from({ length: 24 }, (_, i) => {
        const kh = SAMPLE_CUSTOMERS[(i + seed) % SAMPLE_CUSTOMERS.length]
        const it = SAMPLE_ITEMS[(i * 3 + seed) % SAMPLE_ITEMS.length]
        const sl = randInt(100, 5000)
        const dg = randInt(12, 180) * 1000
        return {
          id: i + 1,
          ngayCt: randDate(60),
          soCt: `001-2612-${String(100001 + i)}`,
          maKh: kh[0],
          tenKh: kh[1],
          maVt: it[0],
          tenVt: it[1],
          soLuong: fmtMoney(sl),
          donGia: fmtMoney(dg),
          thanhTien: fmtMoney(sl * dg),
        }
      })
    } else if (page.moduleCode === 'PO') {
      filters = [
        { key: 'tuNgay', label: 'Từ ngày', type: 'date', defaultValue: '01/12/2026' },
        { key: 'denNgay', label: 'Đến ngày', type: 'date', defaultValue: '17/12/2026' },
        { key: 'maNcc', label: 'Mã nhà cung cấp', type: 'lookup' },
        { key: 'nhomNcc', label: 'Nhóm NCC', type: 'lookup' },
        { key: 'maVt', label: 'Mã vật tư', type: 'lookup' },
        { key: 'kho', label: 'Kho nhập', type: 'lookup' },
        { key: 'trangThai', label: 'Trạng thái', type: 'select', options: ['Tất cả', ...VOUCHER_STATUSES] },
        { key: 'dvcs', label: 'Mã ĐVCS', type: 'chip', defaultValue: 'HTMP QM' },
      ]
      columns = [
        { key: 'ngayCt', label: 'Ngày CT', width: 100, align: 'center' },
        { key: 'soCt', label: 'Số CT', width: 145 },
        { key: 'maNcc', label: 'Mã NCC', width: 95 },
        { key: 'tenNcc', label: 'Tên nhà cung cấp', width: 250 },
        { key: 'maVt', label: 'Mã vật tư', width: 130 },
        { key: 'soLuong', label: 'Số lượng', width: 100, align: 'right' },
        { key: 'donGia', label: 'Đơn giá', width: 110, align: 'right' },
        { key: 'thanhTien', label: 'Thành tiền', width: 130, align: 'right' },
      ]
      rows = Array.from({ length: 22 }, (_, i) => {
        const ncc = SAMPLE_SUPPLIERS[(i + seed) % SAMPLE_SUPPLIERS.length]
        const it = SAMPLE_ITEMS[(i + 6) % SAMPLE_ITEMS.length]
        const sl = randInt(50, 3000)
        const dg = randInt(15, 250) * 1000
        return {
          id: i + 1,
          ngayCt: randDate(60),
          soCt: `PO-2612-${String(100001 + i)}`,
          maNcc: ncc[0],
          tenNcc: ncc[1],
          maVt: it[0],
          soLuong: fmtMoney(sl),
          donGia: fmtMoney(dg),
          thanhTien: fmtMoney(sl * dg),
        }
      })
    } else {
      filters = [
        { key: 'tuNgay', label: 'Từ ngày', type: 'date', defaultValue: '01/12/2026' },
        { key: 'denNgay', label: 'Đến ngày', type: 'date', defaultValue: '17/12/2026' },
        { key: 'maVt', label: 'Mã vật tư / SP', type: 'lookup' },
        { key: 'kho', label: 'Kho hàng / Xưởng', type: 'lookup' },
        { key: 'nhom', label: 'Nhóm phân loại', type: 'lookup' },
        { key: 'trangThai', label: 'Trạng thái', type: 'select', options: ['Tất cả', ...VOUCHER_STATUSES] },
        { key: 'dvcs', label: 'Mã ĐVCS', type: 'chip', defaultValue: 'HTMP QM' },
      ]
      columns = [
        { key: 'ngay', label: 'Ngày ghi nhận', width: 110, align: 'center' },
        { key: 'ma', label: 'Mã chứng từ / Ref', width: 145 },
        { key: 'maVt', label: 'Mã vật tư', width: 130 },
        { key: 'tenVt', label: 'Diễn giải / Tên vật tư', width: 250 },
        { key: 'boPhan', label: 'Bộ phận / Kho', width: 150 },
        { key: 'soLuong', label: 'Số lượng', width: 105, align: 'right' },
        { key: 'tyLe', label: 'Tỷ lệ (%)', width: 90, align: 'right' },
        { key: 'trangThai', label: 'Trạng thái', width: 120 },
      ]
      rows = Array.from({ length: 22 }, (_, i) => {
        const it = SAMPLE_ITEMS[(i + seed) % SAMPLE_ITEMS.length]
        return {
          id: i + 1,
          ngay: randDate(45),
          ma: `${page.moduleCode}-2612-${String(1000 + i)}`,
          maVt: it[0],
          tenVt: it[1],
          boPhan: pick(DEPT_LIST),
          soLuong: fmtMoney(randInt(20, 4500)),
          tyLe: `${(rand() * 15).toFixed(2)}%`,
          trangThai: pick(VOUCHER_STATUSES),
        }
      })
    }

    return {
      kind: 'report',
      title: page.label.toUpperCase(),
      printTitle: page.label.replace(/^Báo cáo\s+/i, '').toUpperCase(),
      filters,
      columns,
      rows,
    }
  }

  // ---- 4. VOUCHER (Chứng từ) ----
  if (page.kind === 'voucher') {
    // Explicit exact match for MES landing page: Phiếu tuyển chọn hàng hóa (#/MES/QC/PSR)
    if (page.route === '/MES/QC/PSR' || l === 'phiếu tuyển chọn hàng hóa') {
      const columns = [
        { key: 'trangThai', label: 'Trạng thái', width: 95 },
        { key: 'dvcs', label: 'Mã ĐVCS', width: 80, align: 'center' },
        { key: 'ngay', label: 'Ngày lập / lấy mẫu', width: 130, align: 'center' },
        { key: 'soCt', label: 'Số chứng từ', width: 135 },
        { key: 'dienGiai', label: 'Diễn giải', width: 195 },
        { key: 'nv', label: 'Nhân viên phụ trách', width: 140 },
        { key: 'boPhan', label: 'Bộ phận', width: 130 },
        { key: 'soLuong', label: 'Số lượng tuyển chọn', width: 145, align: 'right' },
        { key: 'loi', label: 'Lỗi phát sinh', width: 120 },
      ]
      const samplePsr = [
        ['25/07/2025', '001-2507-000001', 'sản phẩm NG thùng 2...', 'HP0102', 'P-QC', '1 655.0000', 'A27'],
        ['06/08/2024', '001-2408-00017', '', 'HP1039', 'P-QC', '600.0000', 'A4'],
        ['05/08/2024', '001-2408-00016', 'kiem lai 100%', 'HP2142', 'NHOM-VPQC', '177.0000', 'A9,B1'],
        ['05/08/2024', '001-2408-00015', 'kiem lai 100%', 'HP2142', 'P-QC', '2 160.0000', 'B19,E10'],
        ['05/08/2024', '001-2408-00013', '', 'HP0026', 'P-QC', '91.0000', 'D1'],
        ['04/08/2024', '001-2408-00012', '', 'HP1585', 'NHOM-VPQC', '91.0000', 'E12,G11'],
        ['03/08/2024', '001-2408-00011', 'Bavia', 'HP2473', 'P-QA', '2 115.0000', 'A30'],
        ['02/08/2024', '001-2408-00009', 'Bấm màn hình', 'HP2473', 'P-QA', '1 364.0000', 'D8'],
        ['02/08/2024', '001-2408-00008', 'NG không vào jig', 'HP2473', 'P-QA', '175.0000', 'A30'],
        ['02/08/2024', '001-2408-00007', '', 'HP0102', 'P-QC', '3 920.0000', 'D10'],
        ['02/08/2024', '001-2408-00006', '', 'HP2473', 'P-QA', '738.0000', 'A46'],
        ['02/08/2024', '001-2408-00005', 'kiểm 100%', 'HP2142', 'P-QC', '83.0000', 'G3'],
        ['01/08/2024', '001-2408-00003', '', 'HP1649', 'P-QC', '500.0000', 'B19'],
        ['24/07/2024', '001-2407-00235', '', 'HP0535', 'P-QA', '1 120.0000', 'B19'],
        ['24/07/2024', '001-2407-00234', '', 'HP0535', 'P-QA', '6 213.0000', 'A9'],
        ['23/07/2024', '001-2407-00233', '', 'HP2030', 'NHOM-IT', '60.0000', 'A13,A46'],
        ['23/07/2024', '001-2407-00232', 'Kiểm 100%', 'HP2473', 'P-QA', '16 619.0000', 'A30'],
        ['22/07/2024', '001-2407-00230', '', 'HP2473', 'P-QA', '15 744.0000', 'K1'],
        ['21/07/2024', '001-2407-00228', 'Kiểm ngoại quan', 'HP0102', 'P-QC', '420.0000', 'A1'],
      ]
      const rows = samplePsr.map((r, i) => ({
        id: i + 1,
        trangThai: 'Lập phiếu',
        dvcs: '001',
        ngay: r[0],
        soCt: r[1],
        dienGiai: r[2],
        nv: r[3],
        boPhan: r[4],
        soLuong: r[5],
        loi: r[6],
      }))
      return { kind: 'voucher', title: 'PHIẾU TUYỂN CHỌN HÀNG HÓA', totalCount: '19', columns, rows }
    }

    const isSO = page.moduleCode === 'SO'
    const isPO = page.moduleCode === 'PO'
    const totalCount =
      page.route === '/SO/SO1' ? '579 110' : fmtMoney(randInt(180, 24500))

    const columns = isSO
      ? [
          { key: 'trangThai', label: 'Trạng thái', width: 110 },
          { key: 'ngayCt', label: 'Ngày CT', width: 100, align: 'center' },
          { key: 'soCt', label: 'Số CT', width: 145 },
          { key: 'maGd', label: 'Mã giao dịch', width: 95, align: 'center' },
          { key: 'tenGd', label: 'Tên giao dịch', width: 185 },
          { key: 'soPoKh', label: 'Số PO KH', width: 135 },
          { key: 'maDoiTuong', label: 'Mã khách hàng', width: 115 },
          { key: 'tenDoiTuong', label: 'Tên khách hàng', width: 250 },
          { key: 'diaChi', label: 'Địa chỉ', width: 240 },
          { key: 'nguoiLh', label: 'Người liên hệ', width: 140 },
          { key: 'tongTien', label: 'Tổng tiền', width: 125, align: 'right' },
        ]
      : isPO
      ? [
          { key: 'trangThai', label: 'Trạng thái', width: 110 },
          { key: 'ngayCt', label: 'Ngày CT', width: 100, align: 'center' },
          { key: 'soCt', label: 'Số CT', width: 145 },
          { key: 'maGd', label: 'Mã giao dịch', width: 95, align: 'center' },
          { key: 'tenGd', label: 'Tên giao dịch', width: 185 },
          { key: 'maDoiTuong', label: 'Mã NCC', width: 105 },
          { key: 'tenDoiTuong', label: 'Tên nhà cung cấp', width: 250 },
          { key: 'kho', label: 'Kho nhập', width: 170 },
          { key: 'tongTien', label: 'Tổng tiền', width: 125, align: 'right' },
        ]
      : [
          { key: 'trangThai', label: 'Trạng thái', width: 110 },
          { key: 'ngayCt', label: 'Ngày CT', width: 100, align: 'center' },
          { key: 'soCt', label: 'Số CT', width: 145 },
          { key: 'maGd', label: 'Loại NX', width: 90, align: 'center' },
          { key: 'tenGd', label: 'Diễn giải', width: 210 },
          { key: 'kho', label: 'Kho hàng', width: 200 },
          { key: 'boPhan', label: 'Bộ phận', width: 140 },
          { key: 'nguoiLap', label: 'Người lập', width: 120 },
          { key: 'tongSl', label: 'Tổng SL', width: 105, align: 'right' },
        ]

    const rows = Array.from({ length: 28 }, (_, i) => {
      const kh = SAMPLE_CUSTOMERS[(i + seed) % SAMPLE_CUSTOMERS.length]
      const ncc = SAMPLE_SUPPLIERS[(i + seed) % SAMPLE_SUPPLIERS.length]
      const d = new Date(2026, 8 - Math.floor(i / 6), 28 - ((i * 2) % 25))
      return {
        id: i + 1,
        trangThai: i < 4 ? 'Chờ duyệt' : i % 3 === 0 ? 'Chờ duyệt' : 'Duyệt',
        ngayCt: fmtDate(d),
        soCt: `001-26${String(d.getMonth() + 1).padStart(2, '0')}-${String(100001 + (28 - i)).slice(-6)}`,
        maGd: i % 4 === 1 ? '10' : '1',
        tenGd: isSO
          ? i % 4 === 1
            ? 'Giao bù hàng thiếu'
            : 'Đơn hàng -> Lệnh giao hàng'
          : isPO
          ? 'Mua NVL phục vụ sản xuất'
          : `${page.label} định kỳ`,
        soPoKh: i > 6 ? `PO26H${randInt(100000, 999999)}` : '',
        maDoiTuong: isSO ? kh[0] : ncc[0],
        tenDoiTuong: isSO ? kh[1] : ncc[1],
        diaChi: isSO ? kh[5] : ncc[4],
        nguoiLh: isSO ? kh[4] : ncc[3],
        kho: pick(SAMPLE_WAREHOUSES),
        boPhan: pick(DEPT_LIST),
        nguoiLap: i % 2 === 0 ? 'IT.ERP' : 'KHO.01',
        tongSl: fmtMoney(randInt(100, 12000)),
        tongTien: fmtMoney(randInt(25, 850) * 1000000),
      }
    })

    return {
      kind: 'voucher',
      title: page.label.toUpperCase(),
      totalCount,
      columns,
      rows,
    }
  }

  // ---- 5. MASTER DATA LIST (Danh mục) ----
  if (l === 'danh sách tình trạng vận hành máy' || l === 'danh mục máy') {
    const statuses = ['Đang chạy', 'Đang chạy', 'Đang chạy', 'Thay khuôn', 'Dừng kế hoạch', 'Sự cố máy']
    const machines = ['DUC-0023', 'DUC-0045', 'DUC-0063', 'DUC-0078', 'DUC-0081', 'DUC-0088', 'DUC-0208', 'DUC-0251', 'DUC-0252', 'DUC-0267', 'DUC-0301', 'DUC-0312']
    const columns = [
      { key: 'maMay', label: 'Mã máy', width: 115 },
      { key: 'tenMay', label: 'Tên máy đúc', width: 210 },
      { key: 'trangThai', label: 'Trạng thái', width: 130 },
      { key: 'lsx', label: 'Lệnh SX hiện tại', width: 145 },
      { key: 'maSp', label: 'Mã sản phẩm', width: 140 },
      { key: 'khuon', label: 'Mã khuôn', width: 120 },
      { key: 'ca', label: 'Ca làm việc', width: 100, align: 'center' },
      { key: 'shot', label: 'Số shot', width: 100, align: 'right' },
      { key: 'oee', label: 'OEE (%)', width: 95, align: 'right' },
    ]
    const rows = machines.map((m, i) => {
      const it = SAMPLE_ITEMS[i % 6]
      return {
        id: i + 1,
        maMay: m,
        tenMay: `Máy ép nhựa ${m} (${120 + (i % 4) * 60}T)`,
        trangThai: statuses[(i + seed) % statuses.length],
        lsx: `LSX-2612-${String(101 + i)}`,
        maSp: it[0],
        khuon: `MD-${String(200 + i * 7)}`,
        ca: i % 2 === 0 ? 'Ca 1' : 'Ca 2',
        shot: fmtMoney(randInt(450, 9800)),
        oee: `${(62 + (i * 5) % 34).toFixed(1)}%`,
      }
    })
    return { kind: 'list', title: page.label.toUpperCase(), totalCount: '48', columns, rows }
  }

  if (page.route === '/SO/List/DMKhachHang' || l === 'danh mục khách hàng') {
    const columns = [
      { key: 'ma', label: 'Mã khách hàng', width: 120 },
      { key: 'ten', label: 'Tên khách hàng', width: 255 },
      { key: 'ten2', label: 'Tên khách hàng 2', width: 165 },
      { key: 'vietTat', label: 'Tên viết tắt', width: 115 },
      { key: 'maHtmp', label: 'Mã HTMP', width: 100 },
      { key: 'nguoiLh', label: 'Người liên hệ', width: 145 },
      { key: 'dienThoai', label: 'Điện thoại', width: 125 },
      { key: 'email', label: 'Email', width: 195 },
      { key: 'diaChi', label: 'Địa chỉ', width: 240 },
    ]
    const rows = Array.from({ length: 24 }, (_, i) => {
      const c = SAMPLE_CUSTOMERS[i % SAMPLE_CUSTOMERS.length]
      const suffix = i >= 10 ? ` - CN${Math.floor(i / 10)}` : ''
      return {
        id: i + 1,
        ma: i === 0 ? 'HTMP' : `KH${String(i + 1).padStart(4, '0')}`,
        ten: i === 0 ? 'Công ty Cổ phần HTMP Việt Nam' : `${c[1]}${suffix}`,
        ten2: i === 0 ? 'HTMP' : c[2],
        vietTat: i === 0 ? 'HTMP' : c[2],
        maHtmp: i % 3 === 0 ? `V${110 + i}` : '',
        nguoiLh: i === 0 ? '' : c[4],
        dienThoai: i === 0 ? '' : `090 000 ${String(1000 + i * 17)}`,
        email: i === 0 ? '' : `contact${i + 1}@example.vn`,
        diaChi: i === 0 ? 'Lô 38-2 KCN Quang Minh, Hà Nội' : c[5],
      }
    })
    return { kind: 'list', title: 'DANH MỤC KHÁCH HÀNG', totalCount: '116', columns, rows }
  }

  if (l.includes('nhà cung cấp') && !l.includes('nhóm')) {
    const columns = [
      { key: 'ma', label: 'Mã NCC', width: 115 },
      { key: 'ten', label: 'Tên nhà cung cấp', width: 270 },
      { key: 'vietTat', label: 'Tên viết tắt', width: 115 },
      { key: 'nguoiLh', label: 'Người liên hệ', width: 145 },
      { key: 'dienThoai', label: 'Điện thoại', width: 125 },
      { key: 'diaChi', label: 'Địa chỉ', width: 260 },
      { key: 'trangThai', label: 'Trạng thái', width: 115 },
    ]
    const rows = Array.from({ length: 18 }, (_, i) => {
      const s = SAMPLE_SUPPLIERS[i % SAMPLE_SUPPLIERS.length]
      return {
        id: i + 1,
        ma: `NCC${String(i + 1).padStart(3, '0')}`,
        ten: `${s[1]}${i >= 6 ? ` (${i + 1})` : ''}`,
        vietTat: s[2],
        nguoiLh: s[3],
        dienThoai: `024 0000 ${String(2000 + i * 13)}`,
        diaChi: s[4],
        trangThai: 'Đang sử dụng',
      }
    })
    return { kind: 'list', title: page.label.toUpperCase(), totalCount: '84', columns, rows }
  }

  if (l.includes('vật tư') || l.includes('sản phẩm')) {
    const columns = [
      { key: 'ma', label: 'Mã vật tư', width: 140 },
      { key: 'ten', label: 'Tên sản phẩm / vật tư', width: 270 },
      { key: 'dvt', label: 'ĐVT', width: 75, align: 'center' },
      { key: 'loai', label: 'Loại vật tư', width: 170 },
      { key: 'kho', label: 'Kho mặc định', width: 120 },
      { key: 'qlLo', label: 'Theo dõi lô', width: 95, align: 'center' },
      { key: 'trangThai', label: 'Trạng thái', width: 120 },
    ]
    const rows = Array.from({ length: 24 }, (_, i) => {
      const it = SAMPLE_ITEMS[i % SAMPLE_ITEMS.length]
      return {
        id: i + 1,
        ma: i >= 10 ? `${it[0]}-${i}` : it[0],
        ten: `${it[1]}${i >= 10 ? ` (Rev ${i % 4})` : ''}`,
        dvt: it[2],
        loai: it[3],
        kho: it[4],
        qlLo: i % 2 === 0 ? 'Có' : 'Không',
        trangThai: 'Sử dụng',
      }
    })
    return { kind: 'list', title: page.label.toUpperCase(), totalCount: '1 428', columns, rows }
  }

  if (l.includes('lịch sử truy cập')) {
    const columns = [
      { key: 'thoiGian', label: 'Thời gian', width: 160, align: 'center' },
      { key: 'user', label: 'Tài khoản', width: 120 },
      { key: 'hanhDong', label: 'Hành động', width: 150 },
      { key: 'chucNang', label: 'Chức năng', width: 240 },
      { key: 'ip', label: 'Địa chỉ IP', width: 130 },
      { key: 'ketQua', label: 'Kết quả', width: 110 },
    ]
    const actions = ['Đăng nhập', 'Xem báo cáo', 'Mở danh mục', 'Xuất Excel', 'Cập nhật chứng từ']
    const funcs = ['Dashboard OEE', 'Đơn hàng (Hợp đồng)', 'Báo cáo tồn kho', 'Danh mục khách hàng', 'Phiếu xuất kho']
    const rows = Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      thoiGian: `${randDate(10)} ${String(randInt(7, 17)).padStart(2, '0')}:${String(randInt(0, 59)).padStart(2, '0')}:12`,
      user: i % 3 === 0 ? 'IT.ERP' : i % 3 === 1 ? 'SX.PLAN01' : 'KHO.USER02',
      hanhDong: pick(actions),
      chucNang: pick(funcs),
      ip: `10.0.6.${randInt(10, 210)}`,
      ketQua: 'Thành công',
    }))
    return { kind: 'list', title: page.label.toUpperCase(), totalCount: '12 840', columns, rows }
  }

  // Generic master data list
  const shortPrefix = page.label
    .replace(/^Danh mục\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase()
    .replace(/[^A-Z]/g, 'M') || 'DM'

  const columns = [
    { key: 'ma', label: 'Mã', width: 130 },
    { key: 'ten', label: 'Tên / Diễn giải', width: 290 },
    { key: 'nhom', label: 'Nhóm / Phân loại', width: 180 },
    { key: 'donVi', label: 'Đơn vị cơ sở', width: 130 },
    { key: 'ngayCn', label: 'Ngày cập nhật', width: 120, align: 'center' },
    { key: 'nguoiCn', label: 'Người cập nhật', width: 125 },
    { key: 'trangThai', label: 'Trạng thái', width: 120 },
  ]
  const rows = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    ma: `${shortPrefix}-${String(i + 1).padStart(3, '0')}`,
    ten: `${page.label.replace(/^Danh mục\s+/i, '')} mẫu #${i + 1}`,
    nhom: page.group || page.moduleLabel,
    donVi: '001 - HTMP QM',
    ngayCn: randDate(90),
    nguoiCn: i % 2 === 0 ? 'IT.ERP' : 'ADMIN',
    trangThai: i === 18 ? 'Ngừng dùng' : 'Sử dụng',
  }))

  return {
    kind: 'list',
    title: page.label.toUpperCase(),
    totalCount: fmtMoney(randInt(12, 320)),
    columns,
    rows,
  }
}
