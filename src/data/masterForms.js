const customers = {
  'Thông tin chính': {
    ma_kh: 'Mã khách hàng', ten_kh: 'Tên khách hàng', ten_kh2: 'Tên khách hàng 2', ten_viet_tat: 'Tên viết tắt',
    ma_htmp: 'Mã HTMP tại khách hàng', ong_ba: 'Người liên hệ', dien_thoai: 'Điện thoại', e_mail: 'Email',
    dia_chi: 'Địa chỉ', ma_tinh: 'Tỉnh/Thành phố', ma_huyen: 'Huyện/Quận', ma_nvpt: 'Nhân viên phụ trách',
    nh_kh1: 'Nhóm KH 1', nh_kh2: 'Nhóm KH 2', nh_kh3: 'Nhóm KH 3', nh_kh4: 'Nhóm KH 4', nh_kh5: 'Nhóm KH 5',
    cc_yn: 'Nhà cung cấp', kh_yn: 'Khách hàng', nv_yn: 'Nhân viên', ds_ma_dvcs: 'Danh sách ĐVCS áp dụng', status: 'Trạng thái',
  },
  'Thông tin thanh toán & Thuế': {
    ma_nt: 'Mã ngoại tệ', tk: 'Tài khoản công nợ', ma_tt: 'Mã thanh toán', ma_httt: 'Loại thanh toán',
    ma_dkthuongmai: 'Điều kiện thương mại', ma_vc: 'Hình thức vận chuyển',
    ten_cty_vat: 'Tên công ty (HĐ)', dia_chi_vat: 'Địa chỉ xuất HĐ', ma_so_thue: 'Mã số thuế',
    ong_ba_vat: 'Người đại diện', tk_nh: 'Tài khoản ngân hàng', ten_tk: 'Tên tài khoản',
    ma_ngan_hang: 'Mã ngân hàng', ds_tk_cn: 'Danh sách TK công nợ', cn_max: 'Hạn mức công nợ cho phép',
  },
}

const packing = {}
for (let i = 1; i <= 3; i++) {
  packing['ma_vt_c' + i] = 'Mã vật tư ' + i
  packing['sl_sp_ma_vt_c' + i] = 'SL Sản phẩm/Vật tư ' + i
  packing['sl_ma_vt_c' + i + '_thung'] = 'SL Vật tư ' + i + '/Thùng'
  packing['sl_ma_vt_c' + i] = 'SL vật tư phụ (protect) ' + i
}

const materials = {
  'Thông tin chính': {
    ma_vt: 'Mã vật tư', ten_vt: 'Tên vật tư', ma_vt2: 'Mã vật tư phụ(KH/NCC)', ten_vt2: 'Tên vật tư 2',
    ma_vach: 'Mã vạch', model: 'Model', ds_ma_dvcs: 'Danh sách ĐVCS áp dụng', goc_nhua: 'Gốc nhựa',
    dvt: 'ĐVT', ma_loai_vt: 'Loại vật tư', baobi_yn: 'Vật tư đóng gói', khuon_yn: 'Khuôn',
    seri_yn: 'Sản phẩm có seri', nhua_yn: 'Nhựa',
    ...Object.fromEntries(Array.from({ length: 7 }, (_, i) => ['nh_vt' + (i + 1), 'Nhóm vật tư ' + (i + 1)])),
    vt_ton_kho: 'Vật tư tồn kho', status: 'Trạng thái',
  },
  'Kích cỡ/Màu sắc': {
    ma_nvl: 'NVL tạo thành phẩm', xstyle: 'Kiểu', length: 'Dài(mm)', width: 'Rộng(mm)', height: 'Cao(mm)',
    volume: 'Thể tích(mm3)', weight: 'KL (Net weight/pcs) (g)', weight_runner: 'KL runner(Net weight/pcs) (g)',
    moq: 'MOQ (KG)', chong_chay_yn: 'Nhựa chống cháy', loai_nhua: 'Loại nhựa chống cháy',
    brom_yn: 'Nhựa brome', rohs_yn: 'RoHS label', xcolor: 'Mã màu HTMP', xcolor_kh: 'Mã màu KH',
    xcolor_name: 'Tên màu', nhiet_do_nc: 'Nhiệt độ nóng chảy', nhiet_do_say: 'Nhiệt độ sấy',
    grade: 'Grade', cavity: 'Số cavity từ', cavity_to: 'Số cavity đến', die_no: 'Die No.',
    rev_his: 'Rev/His', ul_code: 'UL code', mau_tem: 'Màu tem',
  },
  'Quy cách đóng gói': {
    ma_thung: 'Mã thùng', packs: 'SL vật tư/thùng', length0: 'Dài(mm)', width0: 'Rộng(mm)', height0: 'Cao(mm)',
    volume0: 'Thể tích(mm3)', weight0: 'KL (Net weight/pcs) (g)', max_stock: 'SL Tồn kho Max',
    min_stock: 'SL Tồn kho Min', ds_rep_id: 'Mẫu in tem', ...packing,
  },
  'Kế hoạch': {
    kieu_kh: 'Kiểu kế hoạch', ma_vv: 'Mã vụ việc', ma_ncc: 'Mã NCC chính', ma_kh: 'Mã khách hàng',
    leadtime: 'Leadtime đặt hàng tham chiếu(ngày)', leadtime_sx: 'Leadtime sản xuất (ngày)',
    leadtime_kfc: 'Leadtime đặt hàng không có FC (ngày)',
  },
  'Tài khoản kế toán': {
    tk_vt: 'Tài khoản vật tư', tk_cl_vt: 'TK chênh lệch vật tư', tk_gv: 'Tài khoản giá vốn',
    tk_gvnb: 'TK giá vốn NB', tk_dt: 'Tài khoản doanh thu', tk_dtnb: 'TK doanh thu NB',
    tk_tl: 'TK trả lại', ma_cd_gt: 'Công đoạn tính giá', ma_cp: 'Mã chi phí',
  },
  'Khác': {
    nuoc_sx: 'Xuất xứ', maker: 'Maker', so_ngay_bh: 'Số ngày bảo hành',
    ql_han_su_dung: 'Quản lý hạn sử dụng?', han_su_dung: 'Hạn sử dụng(ngày)', cb_han_su_dung: 'Cảnh báo hạn sử dụng(ngày)',
  },
}

const warehouse = {
  'Thông tin kho': {
    ma_kho: 'Mã kho', ten_kho: 'Tên kho', ten_kho2: 'Tên kho 2', ma_dvcs: 'Mã ĐVCS',
    ds_ma_dvcs: 'DS ĐVCS áp dụng', ong_ba: 'Người phụ trách', dia_chi: 'Địa chỉ',
    dien_thoai: 'Điện thoại', ghi_chu: 'Ghi chú', status: 'Trạng thái',
  },
  'Tùy chọn nghiệp vụ': {
    ql_vi_tri_yn: 'Quản lý vị trí', tinh_gia_yn: 'Tính giá tồn kho', ng_yn: 'Kho hàng NG',
    qc_yn: 'Kho kiểm QC', xuat_am_yn: 'Cho phép xuất âm', tp_not_qc_yn: 'TP không qua QC',
    dai_ly_yn: 'Kho đại lý', tk_dai_ly: 'TK đại lý',
  },
}

const lotForm = {
  'Thông tin lô': {
    ma_vt: 'Mã vật tư', ma_lo: 'Mã lô', ten_lo: 'Tên lô', ma_lo_ncc: 'Mã lô NCC',
    ma_kho: 'Mã kho', ma_vi_tri: 'Vị trí', ma_kh: 'Khách hàng/NCC',
    ngay_nhap: 'Ngày nhập', ngay_sx: 'Ngày SX', ngay_bdsd: 'Ngày BĐ sử dụng',
    ngay_hhsd: 'Ngày hết HSD', ngay_kt: 'Ngày kết thúc', ghi_chu: 'Ghi chú', status: 'Trạng thái',
  },
  'Số lượng & Giá trị': {
    so_ct: 'Số chứng từ', ngay_ct: 'Ngày chứng từ', sl_nhap: 'SL nhập', sl_xuat: 'SL xuất',
    ton13: 'Tồn hiện tại', ma_nt: 'Ngoại tệ', ty_gia: 'Tỷ giá', gia: 'Đơn giá',
    tien: 'Thành tiền', du13: 'Dư giá trị', ma_version: 'Phiên bản',
  },
}

const moldProfile = {
  'Thông tin chung': {
    ma_khuon: 'Mã khuôn', ten_khuon: 'Tên khuôn', ma_hi: 'Mã HI', die_no: 'Die No.',
    phan_loai: 'Phân loại', loai_khuon: 'Loại khuôn', kt_khuon: 'Kích thước khuôn',
    vi_tri_khuon: 'Vị trí khuôn', vi_tri_hsk: 'Vị trí HSK', ngay_nhan_khuon: 'Ngày nhận khuôn',
    tinh_trang_khuon: 'Tình trạng khuôn', branch_code: 'Đơn vị cơ sở', ghi_chu: 'Ghi chú', status: 'Trạng thái',
  },
  'Thông số kỹ thuật': {
    so_cavity: 'Số Cavity', loai_gate: 'Loại Gate', so_cong_hot: 'Số cổng Hot',
    so_cong_van_dau: 'Số cổng van dầu', sl_kim_gate: 'SL kim gate', sl_slider: 'SL Slider',
    sl_lifter: 'SL Lifter', sl_chot_date: 'SL chốt date', sl_oc_nuoc: 'SL ốc nước',
    so_bo_insert: 'Số bộ Insert', loai_be_mat: 'Loại bề mặt', mau_nhua: 'Màu nhựa',
    al_phun_max: 'Áp lực phun max', al_nen_max: 'Áp lực nén max',
  },
  'Thiết bị & Gia nhiệt': {
    say_nhua_yn: 'Sấy nhựa?', nhiet_do_say: 'Nhiệt độ sấy', nd_khuon: 'Nhiệt độ khuôn',
    loai_may_say: 'Loại máy sấy', loai_may_odn: 'Loại máy ODN', sl_mb_chiller: 'SL MB Chiller',
    sl_mb_nn: 'SL MB nước nóng', sl_mb_dau: 'SL MB dầu', sl_timer: 'SL Timer',
    loai_timer: 'Loại Timer', tg_timer: 'Thời gian Timer', min_time: 'Chu kỳ min',
  },
  'Bảo trì & Shot': {
    ngay: 'Ngày lập', ngay_bh: 'Ngày bảo hành', so_shot_bh: 'Số shot bảo hành',
    so_shot_baotri: 'Số shot bảo trì', tg_baotri_max: 'TG bảo trì max',
    tong_so_shot: 'Tổng số shot', ngay_bd_gan_nhat: 'Ngày BD gần nhất',
    so_shot_bd_gan_nhat: 'Shot BD gần nhất', so_shot_sau_bd: 'Shot sau BD',
    ngay_sx_cuoi_cung: 'Ngày SX cuối',
  },
}

const moldingCondition = {
  'Điều kiện ép': {
    ma_sp: 'Mã sản phẩm', ma_may: 'Mã máy', ma_khuon: 'Mã khuôn', ty_le_nhua: 'Tỷ lệ nhựa',
    ma_cau_truc: 'Mã cấu trúc', nguoi_tao: 'Người tạo', ngay_tao: 'Ngày tạo',
    branch_code: 'Đơn vị cơ sở', ghi_chu: 'Ghi chú', status: 'Trạng thái',
  },
}

const machineForm = {
  'Thông tin chung': {
    machine_code: 'Mã máy', machine_name: 'Tên máy', machine_name2: 'Tên máy 2',
    serial: 'Số Serial', branch_code: 'Đơn vị cơ sở', year_of_manufacture: 'Năm sản xuất',
    country_of_manufacture: 'Nước sản xuất', date_of_entry: 'Ngày nhập máy',
    may_duc_yn: 'Máy đúc?', status: 'Trạng thái',
  },
  'Kỹ thuật & Kết nối IoT': {
    capacity: 'Công suất', efficiency: 'Hiệu suất (%)', number_of_workers: 'Số công nhân',
    length: 'Dài (mm)', width: 'Rộng (mm)', height: 'Cao (mm)', weight: 'Trọng lượng (kg)',
    ip_address: 'Địa chỉ IP', port: 'Cổng kết nối (Port)', technical_description: 'Mô tả kỹ thuật',
  },
}

const lineForm = {
  'Thông tin dây chuyền': {
    line_code: 'Mã dây chuyền', line_name: 'Tên dây chuyền', line_name2: 'Tên dây chuyền 2',
    factory_code: 'Phân xưởng', resource_code: 'Nguồn lực', branch_code: 'Đơn vị cơ sở',
    line_group_code: 'Nhóm DC', line_group_code1: 'Nhóm DC 1', line_group_code2: 'Nhóm DC 2',
    line_group_code3: 'Nhóm DC 3', allow_retrieve_yn: 'Cho phép thu hồi', status: 'Trạng thái',
  },
}

const moldListForm = {
  'Thông tin khuôn': {
    mold_code: 'Mã khuôn', mold_name: 'Tên khuôn', mold_name2: 'Tên khuôn 2',
    cavity: 'Số Cavity', setting_time: 'Thời gian cài đặt', status: 'Trạng thái',
  },
}

const bomForm = {
  'Thông tin BOM': {
    bom_code: 'Mã BOM', product_code: 'Mã sản phẩm', bom_version: 'Phiên bản',
    uom: 'ĐVT', product_quantity: 'SL định mức', routing_code: 'Mã quy trình',
    process_group_code: 'Nhóm quy trình', valid_from: 'Hiệu lực từ', valid_to: 'Hiệu lực đến',
    ma_ecn: 'Mã ECN', branch_list: 'DS ĐVCS', ghi_chu: 'Ghi chú', status: 'Trạng thái',
  },
}

const routingForm = {
  'Thông tin quy trình': {
    routing_code: 'Mã quy trình', routing_name: 'Tên quy trình', routing_name2: 'Tên quy trình 2',
    branch_list: 'DS ĐVCS áp dụng', status: 'Trạng thái',
  },
}

const qcCriteriaForm = {
  'Thông tin chỉ tiêu': {
    ma_chi_tieu: 'Mã chỉ tiêu', ten_chi_tieu: 'Tên chỉ tiêu', ten_chi_tieu2: 'Tên chỉ tiêu 2',
    ma_dvdl: 'Đơn vị đo lường', ma_ccdc: 'Dụng cụ đo', kieu_gia_tri: 'Kiểu giá trị',
    gia_tri_mac_dinh: 'Giá trị chuẩn', min: 'Giá trị Min', max: 'Giá trị Max',
    khoang_fa: 'Khoảng FA', kieu_so_sanh: 'Kiểu so sánh', tan_suat_do: 'Tần suất đo',
    ky_hieu_ban_ve: 'Ký hiệu bản vẽ', ds_ma_dvcs: 'DS ĐVCS', status: 'Trạng thái',
  },
}

const qcToolForm = {
  'Thông tin dụng cụ đo': {
    ma_dung_cu: 'Mã dụng cụ', ten_dung_cu: 'Tên dụng cụ', mo_ta: 'Mô tả',
    ghi_chu: 'Ghi chú', status: 'Trạng thái',
  },
}

const qcItemForm = {
  'Khai báo bài kiểm tra': {
    ma_vt: 'Mã vật tư', step_code: 'Mã công đoạn', ma_nh_chi_tieu: 'Mã bài kiểm tra',
    kieu_th: 'Kiểu thực hiện', process_yn: 'Kiểm theo công đoạn?',
    ly_do_thay_doi: 'Lý do thay đổi', status: 'Trạng thái',
  },
}

const priceListForm = {
  'Thông tin bảng giá': {
    ma_bang_gia: 'Mã bảng giá', ten_bang_gia: 'Tên bảng giá', ten_bang_gia2: 'Tên bảng giá 2',
    ma_dvcs: 'Mã ĐVCS', ds_ma_dvcs: 'DS ĐVCS áp dụng', loai_ban: 'Loại bán',
    loai_bang_gia: 'Loại bảng giá', ngay_bd: 'Ngày bắt đầu', ngay_kt: 'Ngày kết thúc',
    gio_bd: 'Giờ bắt đầu', gio_kt: 'Giờ kết thúc', status: 'Trạng thái',
  },
}

const purchasePriceForm = {
  'Thông tin giá mua NCC': {
    ma_kh: 'Mã nhà cung cấp', ngay_bd: 'Ngày bắt đầu', ngay_kt: 'Ngày kết thúc', status: 'Trạng thái',
  },
}

const slotForm = {
  'Thông tin vị trí kho': {
    ma_kho: 'Mã kho', ma_day: 'Mã dãy', ma_vi_tri: 'Mã vị trí',
    ten_vi_tri: 'Tên vị trí', ten_vi_tri2: 'Tên vị trí 2',
    so_luong_max: 'SL tối đa', sai_qc_yn: 'Vị trí hàng lỗi QC?',
    ghi_chu: 'Ghi chú', status: 'Trạng thái',
  },
}

// 34 Remaining ERP & MES List Forms (100% coverage of all list pages)
const groupCatalogForm = {
  'Thông tin phân nhóm': {
    loai_nh: 'Cấp nhóm (1-7)', ma_nh: 'Mã nhóm', ten_nh: 'Tên nhóm', ten_nh2: 'Tên nhóm tiếng Anh', status: 'Trạng thái',
  },
}
const vatTaxForm = {
  'Thông tin thuế GTGT': {
    ma_thue: 'Mã thuế', ten_thue: 'Tên thuế GTGT', ten_thue2: 'Tên thuế 2', thue_suat: 'Thuế suất (%)', status: 'Trạng thái',
  },
  'Tài khoản hạch toán': {
    tk_thue_co: 'TK thuế đầu ra', tk_thue_no: 'TK thuế đầu ra giảm trừ',
    tk_thue_no3: 'TK thuế đầu vào', tk_thue_co3: 'TK thuế đầu vào giảm trừ',
  },
}
const paymentTermForm = {
  'Điều khoản thanh toán': {
    ma_tt: 'Mã thanh toán', ten_tt: 'Tên điều khoản TT', ten_tt2: 'Tên tiếng Anh', han_tt: 'Hạn thanh toán (ngày)', status: 'Trạng thái',
  },
}
const paymentMethodForm = {
  'Hình thức thanh toán': {
    ma_httt: 'Mã hình thức TT', ten_httt: 'Tên hình thức TT', ten_httt2: 'Tên tiếng Anh', ghi_chu: 'Ghi chú', status: 'Trạng thái',
  },
}
const costCatalogForm = {
  'Danh mục chi phí': {
    ma_cp: 'Mã chi phí', ten_cp: 'Tên chi phí', ten_cp2: 'Tên chi phí 2',
    nh_cp1: 'Nhóm chi phí 1', nh_cp2: 'Nhóm chi phí 2', nh_cp3: 'Nhóm chi phí 3', status: 'Trạng thái',
  },
}
const importTaxForm = {
  'Thuế nhập khẩu': {
    ma_thue_nk: 'Mã thuế NK', ten_thue_nk: 'Tên thuế NK', ten_thue_nk2: 'Tên thuế NK 2',
    thue_suat_nk: 'Thuế suất NK (%)', tk_thue_nk: 'Tài khoản thuế NK', status: 'Trạng thái',
  },
}
const originForm = {
  'Danh mục xuất xứ': {
    ma_quoctich: 'Mã quốc gia / Xuất xứ', ten_quoctich: 'Tên xuất xứ', ten_quoctich2: 'Tên quốc tế', status: 'Trạng thái',
  },
}
const discountTypeForm = {
  'Loại chiết khấu': {
    ma_loai: 'Mã loại chiết khấu', ten_loai: 'Tên loại chiết khấu', ten_loai2: 'Tên tiếng Anh', status: 'Trạng thái',
  },
}
const incotermForm = {
  'Điều kiện thương mại': {
    ma_dkthuongmai: 'Mã Incoterms / ĐKTM', ten_dkthuongmai: 'Tên điều kiện thương mại', ten_dkthuongmai2: 'Mô tả quốc tế', status: 'Trạng thái',
  },
}
const uomForm = {
  'Đơn vị tính': {
    dvt: 'Mã ĐVT', ten_dvt: 'Tên đơn vị tính', ten_dvt2: 'Tên tiếng Anh', status: 'Trạng thái',
  },
}
const uomConvertForm = {
  'Quy đổi đơn vị tính': {
    ma_vt: 'Mã vật tư', dvt: 'ĐVT gốc', dvt1: 'ĐVT quy đổi', he_so: 'Hệ số quy đổi', status: 'Trạng thái',
  },
}
const forecastForm = {
  'Dự báo tiêu thụ (Forecast)': {
    ma_dvcs: 'Mã ĐVCS', ma_kh: 'Mã khách hàng', ngay_ct1: 'Từ ngày', ngay_ct2: 'Đến ngày',
    t_so_luong: 'Tổng số lượng dự báo', dien_giai: 'Diễn giải', status: 'Trạng thái',
  },
}
const operationForm = {
  'Thông tin công đoạn': {
    operation_code: 'Mã công đoạn', operation_name: 'Tên công đoạn', operation_name2: 'Tên công đoạn 2',
    work_center_code: 'Mã tổ / Trung tâm SX', input_output_yn: 'Nhập xuất tự động?',
    warehouse_receipt_code: 'Mã kho nhập mặc định', warehouse_issued_code: 'Mã kho xuất mặc định',
    branch_list: 'ĐVCS áp dụng', status: 'Trạng thái',
  },
}
const processGroupForm = {
  'Nhóm quy trình sản xuất': {
    process_group_code: 'Mã nhóm quy trình', process_group_name: 'Tên nhóm quy trình',
    process_group_name2: 'Tên nhóm quy trình 2', branch_list: 'ĐVCS áp dụng', status: 'Trạng thái',
  },
}
const bomBopForm = {
  'Khai báo quy trình SX sản phẩm (BOP)': {
    bom_code: 'Mã cấu trúc BOM', product_code: 'Mã sản phẩm', bom_version: 'Phiên bản BOM',
    routing_code: 'Mã quy trình SX', branch_list: 'ĐVCS áp dụng', status: 'Trạng thái',
  },
}
const ppapApqpForm = {
  'Hồ sơ tài liệu PPAP / APQP': {
    ma_vt: 'Mã vật tư / Sản phẩm', bom_version: 'Phiên bản (Ver)', so_ecn: 'Số thông báo ECN',
    ngay_tao: 'Ngày lập hồ sơ', ma_kh: 'Khách hàng / Người lập', ma_dvcs: 'Mã ĐVCS', ghi_chu: 'Ghi chú', status: 'Trạng thái',
  },
}
const stationForm = {
  'Danh mục trạm vận hành': {
    station_code: 'Mã trạm', station_name: 'Tên trạm vận hành', station_name2: 'Tên trạm 2',
    branch_code: 'Đơn vị cơ sở', status: 'Trạng thái',
  },
}
const lineGroupForm = {
  'Nhóm dây chuyền sản xuất': {
    group_level: 'Cấp nhóm', line_group_code: 'Mã nhóm dây chuyền', line_group_name: 'Tên nhóm dây chuyền',
    line_group_name2: 'Tên nhóm 2', gio_lviec_theo_ngay: 'Số giờ làm việc TB/ngày', status: 'Trạng thái',
  },
}
const stopReasonForm = {
  'Nguyên nhân dừng máy': {
    ma_loi: 'Mã nguyên nhân dừng', ten_loi: 'Tên nguyên nhân dừng máy', ten_loi2: 'Tên tiếng Anh',
    nh_loi1: 'Nhóm nguyên nhân 1', nh_loi2: 'Nhóm nguyên nhân 2', status: 'Trạng thái',
  },
}
const qcUnitForm = {
  'Đơn vị đo lường QC': {
    ma_dvdl: 'Mã ĐVĐL', ten_dvdl: 'Tên đơn vị đo lường', ten_dvdl2: 'Ký hiệu quốc tế', status: 'Trạng thái',
  },
}
const qcTestGroupForm = {
  'Danh mục bài kiểm tra QC': {
    ma_nh_chi_tieu: 'Mã bài kiểm tra', ten_nh_chi_tieu: 'Tên bài kiểm tra',
    ten_nh_chi_tieu2: 'Tên bài kiểm tra 2', ds_ma_dvcs: 'Danh sách ĐVCS', status: 'Trạng thái',
  },
}
const qcDefectForm = {
  'Danh mục lỗi chất lượng': {
    ma_loi: 'Mã lỗi QC', ten_loi: 'Tên lỗi chất lượng', ten_loi2: 'Tên tiếng Anh',
    nh_loi1: 'Nhóm lỗi 1', nh_loi2: 'Nhóm lỗi 2', nh_loi3: 'Nhóm lỗi 3', status: 'Trạng thái',
  },
}
const qcDefectGroupForm = {
  'Danh mục nhóm lỗi QC': {
    loai_nh: 'Cấp nhóm lỗi', ma_nh_loi: 'Mã nhóm lỗi', ten_nh_loi: 'Tên nhóm lỗi', ten_nh_loi2: 'Tên nhóm lỗi 2', status: 'Trạng thái',
  },
}
const woScheduleForm = {
  'Lịch sản xuất (WO2)': {
    so_ct: 'Số lịch sản xuất', ngay_ct: 'Ngày lập lịch', branch_code: 'Mã ĐVCS',
    factory_code: 'Mã phân xưởng', work_center_code: 'Mã tổ SX', dien_giai: 'Ghi chú', status: 'Trạng thái',
  },
}
const mixingManageForm = {
  'Quản lý trộn nhựa (QLT)': {
    so_ct: 'Số phiếu trộn', ngay_ct: 'Ngày trộn', so_ct_pd2: 'Số lệnh trộn (PD2)',
    ma_vt: 'Mã nhựa sau trộn', ma_kho: 'Mã kho trộn', ma_vi_tri: 'Vị trí',
    t_sl_nvl: 'Tổng khối lượng NVL cấp', status: 'Trạng thái',
  },
}
const temLogForm = {
  'Thông tin tem thùng': {
    id_tem: 'Serial tem thùng', id_pallet: 'Mã Pallet', ma_vt: 'Mã vật tư', ma_lo: 'Mã lô',
    ma_kho: 'Mã kho', ma_vi_tri: 'Mã vị trí', so_luong: 'Số lượng', nxt: 'Loại nhập/xuất', status: 'Trạng thái',
  },
}
const palletUpdateForm = {
  'Cập nhật tem Pallet': {
    id_pallet: 'Serial Pallet', ma_vt: 'Mã vật tư', ma_lo: 'Mã lô',
    so_luong: 'Tổng số lượng', ngay_sx: 'Ngày đóng Pallet', status: 'Trạng thái',
  },
}
const handyScanForm = {
  'Phiên quét Handy Terminal': {
    id_tem: 'Mã tem đang quét', id_pallet: 'Mã Pallet', so_ct: 'Số chứng từ',
    ma_ct_temp: 'Loại CT', ip_handy: 'Địa chỉ IP Handy', stt_rec: 'Mã định danh (stt_rec)',
  },
}

export const masterForms = {
  '/IN/List/DMVatTu': materials,
  '/SO/List/DMKhachHang': customers,
  '/PO/List/DMNCC': customers,
  '/SO/List/DMNhanVien': customers,
  '/SO/List/DMBangGia': priceListForm,
  '/PO/List/DMGiaMuaKH': purchasePriceForm,
  '/IN/List/DMKhoHang': warehouse,
  '/IN/List/DMViTri': slotForm,
  '/IN/List/DMLo': lotForm,
  '/MF/Lists/MfBOM': bomForm,
  '/MF/Lists/MfListRouting': routingForm,
  '/MES/Lists/DMHoSoKhuon': moldProfile,
  '/MES/Lists/DMDieuKienEp': moldingCondition,
  '/MES/Lists/MfListMachine': machineForm,
  '/MES/Lists/DMMayDuc': machineForm,
  '/MES/Lists/MfListLine': lineForm,
  '/MES/Lists/ListDMKhuon': moldListForm,
  '/MES/SO/List/QcDmChiTieu': qcCriteriaForm,
  '/MES/QC/DMDungCuDo': qcToolForm,
  '/MES/QC/List/QcDmVt': qcItemForm,
  // 34 remaining list routes
  '/MF/Lists/MfDmFc': forecastForm,
  '/SO/List/DMNhomKH': groupCatalogForm,
  '/SO/List/DMThueGTGT': vatTaxForm,
  '/SO/List/DMThanhToan': paymentTermForm,
  '/SO/List/DMHTTT': paymentMethodForm,
  '/PO/List/DMNhomNCC': groupCatalogForm,
  '/PO/List/DMCP': costCatalogForm,
  '/PO/List/DMThueNK': importTaxForm,
  '/PO/List/DMQuocTich': originForm,
  '/PO/List/DMLoaiCK': discountTypeForm,
  '/PO/List/DMDKThuongMai': incotermForm,
  '/IN/List/DMNhomVT': groupCatalogForm,
  '/IN/List/DMDVT': uomForm,
  '/IN/List/DMQdDVT': uomConvertForm,
  '/Handy/PrintQRCode/UpdateTemLog': temLogForm,
  '/Handy/PrintQRCode/ActivityStamp': handyScanForm,
  '/Handy/PrintQRCode/UpdatePallet': palletUpdateForm,
  '/Handy/PrintQRCode/ActivityStampTO2': handyScanForm,
  '/MF/Lists/MfDmCongDoan': operationForm,
  '/MES/Lists/MfListProcessGroup': processGroupForm,
  '/MES/Lists/MfBomBop': bomBopForm,
  '/QC/DMTaiLieuPPAP': ppapApqpForm,
  '/MES/Lists/MfListStation': stationForm,
  '/MES/Lists/MfListLineGr': lineGroupForm,
  '/MES/Lists/MfListNNDungMay': stopReasonForm,
  '/MES/Lists/DMNhomNNDungMay': groupCatalogForm,
  '/MES/WO2': woScheduleForm,
  '/MES/QLT': mixingManageForm,
  '/MES/SO/List/QcDmDVDL': qcUnitForm,
  '/MES/QC/QcDmNhChiTieu': qcTestGroupForm,
  '/MES/QC/QcDmLoi': qcDefectForm,
  '/MES/QC/DMTaiLieuAPQP': ppapApqpForm,
  '/MES/QC/QcDmNhLoi': qcDefectGroupForm,
  '/MES/QC/DMChiPhi': costCatalogForm,
}

// Master-Detail child table definitions for composite catalogs & MES schedules
export const masterDetailSpecs = {
  '/MF/Lists/MfBOM': {
    title: 'Định mức nguyên vật liệu thành phần (mfbom_material)',
    childTable: 'mfbom_material',
    parentKey: 'bom_code',
    childKey: 'bom_code',
    extraCopyKeys: [['product_code', 'product_code'], ['bom_version', 'bom_version']],
    columns: [
      { key: 'material_code', label: 'Mã NVL *', lookup: true, width: 140 },
      { key: 'uom', label: 'ĐVT', lookup: true, width: 75 },
      { key: 'quantity', label: 'Định mức', align: 'right', width: 95 },
      { key: 'sl_sp', label: 'SL SP', align: 'right', width: 80 },
      { key: 'ty_le_tron', label: 'Tỷ lệ trộn (%)', align: 'right', width: 105 },
      { key: 'loss_ratio_allowed', label: '% Hao hụt', align: 'right', width: 90 },
      { key: 'operation_code', label: 'Công đoạn', lookup: true, width: 110 },
      { key: 'ghi_chu', label: 'Ghi chú', width: 160 },
    ],
  },
  '/MF/Lists/MfListRouting': {
    title: 'Danh sách công đoạn trong quy trình (mflist_routing_detail)',
    childTable: 'mflist_routing_detail',
    parentKey: 'routing_code',
    childKey: 'routing_code',
    columns: [
      { key: 'number_order', label: 'Thứ tự', align: 'center', width: 75 },
      { key: 'operation_code', label: 'Mã công đoạn *', lookup: true, width: 140 },
      { key: 'work_center_code', label: 'Mã tổ SX', width: 120 },
      { key: 'resource_list', label: 'Nguồn lực / Máy', width: 150 },
      { key: 'completion_rate', label: 'Tỷ lệ HT (%)', align: 'right', width: 110 },
    ],
  },
  '/MES/Lists/MfListProcessGroup': {
    title: 'Các bước công đoạn thuộc nhóm quy trình (mflist_process_group_detail)',
    childTable: 'mflist_process_group_detail',
    parentKey: 'process_group_code',
    childKey: 'process_group_code',
    columns: [
      { key: 'number_order', label: 'Thứ tự', align: 'center', width: 75 },
      { key: 'step_code', label: 'Mã bước / Công đoạn *', lookup: true, width: 150 },
      { key: 'work_center_code', label: 'Mã tổ SX', width: 120 },
      { key: 'line_list', label: 'Dây chuyền áp dụng', width: 160 },
      { key: 'completion_rate', label: 'Tỷ lệ (%)', align: 'right', width: 95 },
    ],
  },
  '/SO/List/DMBangGia': {
    title: 'Chi tiết đơn giá bán theo vật tư (dmbanggiact)',
    childTable: 'dmbanggiact',
    parentKey: 'ma_bang_gia',
    childKey: 'ma_bang_gia',
    columns: [
      { key: 'ma_vt', label: 'Mã vật tư *', lookup: true, width: 140 },
      { key: 'dvt', label: 'ĐVT', lookup: true, width: 75 },
      { key: 'ma_kh', label: 'Mã KH', lookup: true, width: 115 },
      { key: 'sl_min', label: 'SL tối thiểu', align: 'right', width: 95 },
      { key: 'ma_nt', label: 'Ngoại tệ', lookup: true, width: 80 },
      { key: 'gia0', label: 'Giá trước thuế', align: 'right', width: 115 },
      { key: 'thue_suat', label: '% Thuế', align: 'right', width: 75 },
      { key: 'gia', label: 'Giá sau thuế', align: 'right', width: 115 },
    ],
  },
  '/PO/List/DMGiaMuaKH': {
    title: 'Chi tiết bảng giá mua theo nhà cung cấp (dmgiamuact)',
    childTable: 'dmgiamuact',
    parentKey: 'ma_kh',
    childKey: 'ma_kh',
    extraCopyKeys: [['ngay_bd', 'ngay_bd'], ['ngay_kt', 'ngay_kt']],
    columns: [
      { key: 'ma_vt', label: 'Mã vật tư *', lookup: true, width: 150 },
      { key: 'gia0', label: 'Đơn giá chưa thuế', align: 'right', width: 130 },
      { key: 'ma_thue', label: 'Mã thuế', lookup: true, width: 90 },
      { key: 'thue_suat', label: '% Thuế', align: 'right', width: 80 },
      { key: 'gia', label: 'Đơn giá sau thuế', align: 'right', width: 130 },
    ],
  },
  '/MES/QC/List/QcDmVt': {
    title: 'Chi tiết chỉ tiêu & dung sai kiểm tra theo mã hàng (qcdmvtct)',
    childTable: 'qcdmvtct',
    parentKey: 'ma_vt',
    childKey: 'ma_vt',
    extraCopyKeys: [['step_code', 'step_code'], ['ma_nh_chi_tieu', 'ma_nh_chi_tieu']],
    columns: [
      { key: 'ma_chi_tieu', label: 'Mã chỉ tiêu *', lookup: true, width: 135 },
      { key: 'ma_dvdl', label: 'ĐV đo', lookup: true, width: 85 },
      { key: 'ma_ccdc', label: 'Dụng cụ đo', lookup: true, width: 110 },
      { key: 'gia_tri_mac_dinh', label: 'Chuẩn', width: 95 },
      { key: 'min', label: 'Min', align: 'right', width: 85 },
      { key: 'max', label: 'Max', align: 'right', width: 85 },
      { key: 'vi_tri_do', label: 'Vị trí đo', width: 110 },
      { key: 'tan_suat_do', label: 'Tần suất đo', width: 110 },
    ],
  },
  '/MES/QC/QcDmNhChiTieu': {
    title: 'Danh sách chỉ tiêu thuộc bài kiểm tra (qcdmnhchitieuct)',
    childTable: 'qcdmnhchitieuct',
    parentKey: 'ma_nh_chi_tieu',
    childKey: 'ma_nh_chi_tieu',
    columns: [
      { key: 'ma_chi_tieu', label: 'Mã chỉ tiêu *', lookup: true, width: 145 },
      { key: 'ma_dvdl', label: 'Đơn vị đo', lookup: true, width: 95 },
      { key: 'ma_ccdc', label: 'Dụng cụ đo', lookup: true, width: 125 },
      { key: 'kieu_gia_tri', label: 'Kiểu giá trị', width: 100 },
      { key: 'gia_tri_mac_dinh', label: 'Giá trị chuẩn', width: 130 },
    ],
  },
  '/MES/Lists/DMHoSoKhuon': {
    title: 'Danh sách sản phẩm gắn trên khuôn (dmhosokhuonsp)',
    childTable: 'dmhosokhuonsp',
    parentKey: 'ma_khuon',
    childKey: 'ma_khuon',
    columns: [
      { key: 'ln', label: 'STT', align: 'center', width: 65 },
      { key: 'ma_sp', label: 'Mã sản phẩm *', lookup: true, width: 165 },
      { key: 'cavity', label: 'Số Cavity', align: 'right', width: 95 },
      { key: 'chu_ki', label: 'Chu kỳ chuẩn (s)', align: 'right', width: 125 },
      { key: 'chinh_phu', label: 'Chính / Phụ', width: 110 },
    ],
  },
  '/MES/Lists/DMDieuKienEp': {
    title: 'Danh sách nhựa thành phần của điều kiện ép (dmdieukienep_nvl)',
    childTable: 'dmdieukienep_nvl',
    parentKey: 'ma_sp',
    childKey: 'ma_sp',
    extraCopyKeys: [['ma_may', 'ma_may'], ['ma_khuon', 'ma_khuon']],
    columns: [
      { key: 'ma_vt', label: 'Mã hạt nhựa / NVL *', lookup: true, width: 165 },
      { key: 'ma_khuon', label: 'Mã khuôn', lookup: true, width: 130 },
      { key: 'ty_le_nhua', label: 'Nhóm tỷ lệ', width: 115 },
      { key: 'ty_le_nhua2', label: 'Tỷ lệ pha trộn (%)', align: 'right', width: 130 },
    ],
  },
  '/MES/WO2': {
    title: 'Chi tiết lệnh Work Order trong lịch sản xuất (mes_scheduling_output)',
    childTable: 'mes_scheduling_output',
    parentKey: 'stt_rec',
    childKey: 'stt_rec',
    columns: [
      { key: 'mes_scheduling_code', label: 'Mã WO', width: 145 },
      { key: 'machine_code', label: 'Máy', lookup: true, width: 120 },
      { key: 'product_code', label: 'Mã sản phẩm', lookup: true, width: 140 },
      { key: 'mold_code', label: 'Mã khuôn', lookup: true, width: 120 },
      { key: 'quantity', label: 'SL kế hoạch', align: 'right', width: 105 },
      { key: 'start_date', label: 'Ngày BĐ', width: 105 },
    ],
  },
  '/MES/QLT': {
    title: 'Chi tiết nguyên vật liệu cấp trộn (ctqltnvl)',
    childTable: 'ctqltnvl',
    parentKey: 'stt_rec',
    childKey: 'stt_rec',
    columns: [
      { key: 'ma_vt', label: 'Mã NVL trộn *', lookup: true, width: 150 },
      { key: 'ma_lo', label: 'Mã lô', lookup: true, width: 125 },
      { key: 'so_luong', label: 'Khối lượng (KG)', align: 'right', width: 120 },
      { key: 'sl_da_dong_goi', label: 'Đã đóng gói', align: 'right', width: 105 },
      { key: 'sl_con_lai', label: 'Còn lại', align: 'right', width: 105 },
    ],
  },
}
