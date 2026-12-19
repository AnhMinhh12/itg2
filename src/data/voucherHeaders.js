// Authentic 3SERP / 3SMES 3-column header layouts (Left: Partner/Entity, Middle: Details/Ref, Right: Document/Dates/Status)
// Format per field: [key, label, halfWidth(1=1col, 0=2cols), controlType('select'|'date'|'text')]

const docRight = [
  ['so_ct', 'Số CT', 1], ['ma_dvcs', 'ĐVCS', 1],
  ['ngay_ct', 'Ngày lập', 1], ['ngay_lct', 'Ngày hạch toán', 1],
  ['ty_gia', 'Tỷ giá', 1, 'currencyRate'],
  ['status', 'Trạng thái', 1, 'status'],
]

export const voucherHeaders = {
  SQ1: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Khách hàng'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi', 'Địa chỉ']],
      [['dien_giai', 'Diễn giải'], ['ma_nvbh', 'Nhân viên bán hàng'], ['ma_bang_gia', 'Bảng giá', 1], ['ngay_hl', 'Ngày hiệu lực', 1], ['ma_dkthuongmai', 'ĐK thương mại']],
      docRight,
    ],
    checks: [['day_gia_vao_bang_gia', 'Đẩy giá vào bảng giá'], ['don_gia_mau', 'Đơn giá mẫu']],
  },
  SO1: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Khách hàng'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi', 'Địa chỉ']],
      [['dien_giai', 'Diễn giải'], ['so_po', 'Số PO KH', 1], ['loai_dh', 'Loại ĐH', 1,'original'], ['so_ct_so1_cu', 'Số ĐH cũ', 1], ['so_ct_so1_goc', 'Số ĐH gốc', 1], ['ma_nvbh', 'Nhân viên bán hàng',1], ['phan_loai','Phân loại',1,'category']],
      [...docRight, ['sx_yn', 'Đơn hàng SX', 0, 'checkbox']],
    ],
    checks: [['cach_tinh_thue', 'Tính thuế sau CK'], ['mau_yn', 'Đơn hàng mẫu']],
  },
  TO2: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Khách hàng'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi_gh', 'Địa chỉ giao hàng']],
      [['dien_giai', 'Diễn giải'], ['ngay_gh', 'Ngày giao hàng', 1], ['gio_gh', 'Giờ giao hàng', 1], ['ma_nvbh', 'NV bán hàng', 1], ['ma_nvgh', 'NV giao hàng', 1], ['ma_vc', 'Vận chuyển']],
      docRight,
    ],
  },
  HDA: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Khách hàng'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi', 'Địa chỉ']],
      [['dien_giai', 'Diễn giải'], ['so_dh', 'Số đơn hàng', 1], ['so_ct_dx2', 'Số phiếu giao', 1], ['ma_kho', 'Mã kho', 1], ['ma_nvbh', 'NV bán hàng', 1], ['so_pallet', 'Số pallet', 1], ['invoice_no', 'Invoice No', 1]],
      docRight,
    ],
    checks: [['handy_yn', 'Quét Handy'], ['sua_thue', 'Sửa thuế']],
  },
  DX2: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Khách hàng'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi', 'Địa chỉ']],
      [['dien_giai', 'Diễn giải'], ['so_dh', 'Số đơn hàng', 1], ['ngay_gh', 'Ngày giao hàng', 1], ['ma_kho', 'Mã kho', 1], ['ma_nvgh', 'NV giao hàng', 1], ['so_pallet', 'Số pallet', 1], ['invoice_no', 'Invoice No', 1]],
      docRight,
    ],
    checks: [['handy_yn', 'Quét Handy']],
  },
  RQ1: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Khách hàng'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi', 'Địa chỉ']],
      [['dien_giai', 'Diễn giải'], ['ma_nvbh', 'NV bán hàng'], ['ma_kho', 'Mã kho']],
      docRight,
    ],
  },
  HDF: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Khách hàng'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi', 'Địa chỉ']],
      [['dien_giai', 'Diễn giải'], ['so_ct_hda', 'Số phiếu xuất bán', 1], ['so_ct_rq1', 'Số YC đổi trả', 1], ['ma_nvbh', 'NV bán hàng']],
      docRight,
    ],
    checks: [['handy_yn', 'Quét Handy']],
  },
  BG0: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Nhà cung cấp'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi', 'Địa chỉ']],
      [['dien_giai', 'Diễn giải'], ['ma_nvbh', 'NV mua hàng']],
      docRight,
    ],
  },
  PR0: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_bp', 'Bộ phận yêu cầu'], ['ma_nv', 'Nhân viên yêu cầu']],
      [['dien_giai', 'Diễn giải'], ['ma_md', 'Mục đích sử dụng']],
      docRight,
    ],
  },
  PO1: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Nhà cung cấp'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi', 'Địa chỉ']],
      [['dien_giai', 'Diễn giải',0,'memo'], ['so_ct_po1_cu', 'Số ĐH cũ', 1], ['so_ct_po1_goc', 'Số ĐH gốc', 1], ['loai_dh','Loại ĐH',1,'original']],
      [...docRight, ['nguoi_phu_trach', 'Người phụ trách']],
    ],
    checks: [['cach_tinh_thue', 'Tính thuế sau CK'], ['qc_yn', 'Kiểm tra QC'], ['tinh_ck', 'Tính chiết khấu']],
  },
  YCN: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Nhà cung cấp'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1]],
      [['dien_giai', 'Diễn giải'], ['ma_kho', 'Mã kho'], ['ma_nv', 'Nhân viên']],
      docRight,
    ],
  },
  PR1: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Nhà cung cấp'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi', 'Địa chỉ']],
      [['dien_giai', 'Diễn giải'], ['so_ct0', 'Số hóa đơn', 1], ['ngay_ct0', 'Ngày hóa đơn', 1], ['so_seri0', 'Số seri HĐ', 1], ['ma_kho', 'Mã kho', 1], ['so_hd', 'Số hợp đồng']],
      docRight,
    ],
    checks: [['handy_yn', 'Quét Handy']],
  },
  RQ2: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Nhà cung cấp'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1]],
      [['dien_giai', 'Diễn giải'], ['ma_kho', 'Mã kho'], ['ma_nvbh', 'NV phụ trách']],
      docRight,
    ],
  },
  PXC: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Nhà cung cấp'], ['ong_ba', 'Người liên lạc', 1], ['dien_thoai', 'Điện thoại', 1], ['dia_chi', 'Địa chỉ']],
      [['dien_giai', 'Diễn giải'], ['ma_kho', 'Mã kho', 1], ['ma_bp', 'Bộ phận', 1], ['ghi_chu', 'Ghi chú']],
      docRight,
    ],
    checks: [['handy_yn', 'Quét Handy'], ['hd_yn', 'Có hóa đơn']],
  },
  DXV: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_bp', 'Bộ phận'], ['ma_nv', 'Nhân viên']],
      [['dien_giai', 'Diễn giải'], ['ma_kho', 'Mã kho']],
      docRight,
    ],
  },
  PXA: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Đối tượng / KH'], ['ong_ba', 'Người nhận hàng'], ['ma_loainx', 'Loại nhập xuất']],
      [['dien_giai', 'Diễn giải'], ['ma_bp', 'Bộ phận', 1], ['ma_day_chuyen', 'Dây chuyền', 1], ['id_oi', 'Phiên OI']],
      docRight,
    ],
    checks: [['handy_yn', 'Quét Handy']],
  },
  PND: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Đối tượng / NCC'], ['ong_ba', 'Người giao hàng'], ['ma_loainx', 'Loại nhập xuất']],
      [['dien_giai', 'Diễn giải'], ['line_code', 'Dây chuyền', 1], ['id_oi', 'Phiên OI', 1]],
      docRight,
    ],
    checks: [['handy_yn', 'Quét Handy'], ['thu_hoi_nvl_oi_yn', 'Thu hồi NVL từ OI']],
  },
  DNV: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_bp', 'Bộ phận'], ['ma_nv', 'Nhân viên']],
      [['dien_giai', 'Diễn giải'], ['ma_kho', 'Mã kho']],
      docRight,
    ],
  },
  PXB: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kho', 'Kho xuất', 1], ['ma_khon', 'Kho nhập', 1], ['ong_ba', 'Người giao', 1], ['ong_ban', 'Người nhận', 1]],
      [['dien_giai', 'Diễn giải'], ['line_code', 'Dây chuyền', 1], ['so_ct_psr', 'Phiếu tuyển chọn', 1]],
      docRight,
    ],
    checks: [['handy_yn', 'Quét Handy']],
  },
  KK0: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_ky', 'Kỳ kiểm kê', 1], ['ma_kho', 'Mã kho', 1], ['ma_day', 'Dãy kho', 1], ['ds_nh_vt', 'Nhóm vật tư', 1]],
      [['dien_giai', 'Diễn giải'], ['ngay_bd', 'Từ ngày', 1], ['ngay_kt', 'Đến ngày', 1]],
      docRight,
    ],
    checks: [['kk_seri_yn', 'Kiểm kê theo seri'], ['update_tem_yn', 'Cập nhật tem'], ['handy_yn', 'Quét Handy']],
  },
  PD1: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_phan_xuong', 'Phân xưởng', 1], ['ma_bp', 'Bộ phận', 1], ['ma_kh', 'Khách hàng']],
      [['dien_giai', 'Diễn giải'], ['so_ct_so1', 'Đơn hàng bán', 1], ['mes_scheduling_code', 'Mã lịch SX', 1], ['ngay_ht', 'Ngày hoàn thành', 1]],
      docRight,
    ],
    checks: [['thu_khuon_yn', 'Lệnh thử khuôn']],
  },
  PD2: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_phan_xuong', 'Phân xưởng', 1], ['ma_bp', 'Bộ phận', 1], ['ma_kh', 'Khách hàng']],
      [['dien_giai', 'Diễn giải'], ['mes_scheduling_code', 'Mã lịch SX', 1], ['ngay_ht', 'Ngày hoàn thành', 1]],
      docRight,
    ],
  },
  IQC: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_ncc', 'Nhà cung cấp'], ['ma_vt', 'Mã vật tư', 1], ['dvt', 'ĐVT', 1], ['ma_lo', 'Mã lô', 1], ['ma_lo_ncc', 'Mã lô NCC', 1]],
      [['bai_kiem_tra', 'Bài kiểm tra'], ['so_luong', 'Số lượng', 1], ['so_luong_mau', 'SL mẫu', 1], ['so_luong_ok', 'SL OK', 1], ['so_luong_ng', 'SL NG', 1], ['ma_nv', 'NV kiểm tra', 1], ['ket_qua', 'Kết quả', 1], ['so_ct_po1', 'Số PO', 1], ['so_ct_ycn', 'Số YCN', 1]],
      docRight,
    ],
    checks: [['mien_kiem_yn', 'Miễn kiểm'], ['handy_yn', 'Quét Handy']],
  },
  PQC: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_cong_doan', 'Công đoạn', 1], ['ma_day_chuyen', 'Dây chuyền', 1], ['ma_sp', 'Mã sản phẩm', 1], ['ma_khuon', 'Mã khuôn', 1], ['ma_lo', 'Mã lô', 1], ['cavity', 'Cavity', 1]],
      [['bai_kiem_tra', 'Bài kiểm tra'], ['so_luong', 'Số lượng', 1], ['so_luong_mau', 'SL mẫu', 1], ['so_luong_ok', 'SL OK', 1], ['so_luong_ng', 'SL NG', 1], ['ma_nv', 'NV kiểm tra', 1], ['ket_qua', 'Kết quả', 1], ['ngay_do', 'Ngày đo', 1], ['gio_do', 'Giờ đo', 1]],
      docRight,
    ],
    checks: [['gia_cong_yn', 'Hàng gia công'], ['mien_kiem_yn', 'Miễn kiểm'], ['handy_yn', 'Quét Handy']],
  },
  PSR: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_nv', 'NV phụ trách', 1], ['ma_bp', 'Bộ phận', 1], ['ma_kho_xuat', 'Kho xuất', 1], ['ma_kho_nhap', 'Kho nhập', 1]],
      [['dien_giai', 'Diễn giải'], ['ma_loi', 'Mã lỗi'], ['so_luong', 'Tổng SL', 1], ['so_luong_ok', 'SL OK', 1], ['so_luong_ng', 'SL NG', 1], ['so_luong_cl', 'SL còn lại', 1]],
      docRight,
    ],
  },
  QCC: {
    groups: [
      [['ma_gd', 'Giao dịch', 0, 'gd'], ['ma_kh', 'Khách hàng'], ['ma_vt', 'Mã vật tư', 1], ['ma_lo', 'Mã lô', 1]],
      [['ma_nvbh', 'NV phụ trách', 1], ['loai_claim', 'Loại Claim', 1], ['rank', 'Rank', 1], ['noi_ps', 'Nơi phát sinh', 1]],
      docRight,
    ],
  },
}
