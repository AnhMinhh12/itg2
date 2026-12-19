// The section names are also keys in saved local forms. Keep them stable when
// the source UI displays a different caption or moves a tab.
const tabOrder = {
  PO1: [0, 3, 1, 4, 2],
  PR0: [0, 2],
}

const tabCaptions = {
  KK0: ['Chi tiết', 'Chi tiết thùng'],
  PD1: ['Sản phẩm', 'Vật tư', 'Quy trình'],
  PD2: ['Sản phẩm'],
  IQC: ['Chi tiết', 'Danh sách lỗi'],
  PQC: ['Chi tiết', 'Danh sách lỗi', 'Danh sách lô SX'],
  PSR: ['Tổng hợp sản lượng', 'Chi tiết tuyển chọn', 'Chi tiết tuyển chọn OK',
    'Chi tiết tuyển chọn NG', 'Tổng hợp tuyển chọn NG'],
  QCC: ['Chi tiết', 'Theo dõi 5 lot', 'Xử lý tại khách hàng', 'Xử lý tại HTMP', 'Nguyên nhân, Đối sách'],
}

export function voucherTabs(view) {
  const entries = view.details.map((section, position) => ({
    section,
    label: tabCaptions[view.code]?.[position] ?? section,
    gridIndex: tabOrder[view.code]?.[position] ?? position,
    required: position === 0 || view.code === 'PD1',
  }))
  const order = {PSR: [0, 1, 2, 4, 3], QCC: [0, 2, 3, 4, 1]}[view.code]
  const tabs = order ? order.map(index => entries[index]) : entries
  if (['IQC', 'PQC', 'QCC'].includes(view.code)) {
    tabs.push({section: 'Tài liệu', label: 'Tài liệu', attachment: true})
  }
  return tabs
}

const hiddenKeys = {
  BG0ctbgncc: 'gia0 gia',
  RQ1ct66: 'gia2 tien2 ck thue',
  HDAct81: 'gia2 tien2 ck thue gia tien',
  HDFct76: 'gia2 tien2 ck thue gia tien',
  HDActck20: 'tien_ck',
  PO1ct94: 'gia_mua tien_mua ck thue ma_thue_nk thue_suat_nk nk_nt nk',
  PO1ctcp30: 'tien_cp',
  PO1ctck30: 'tien_ck',
  PR1ct77: 'gia_mua tien_mua ck thue cp ma_thue_nk thue_suat_nk nk_nt nk gia tien tk_thue_nk',
  PR1ctcp30: 'tien_cp',
  PR1ctck30: 'tien_ck',
  RQ2ct67: 'gia0 tien0 ck thue',
  PXCct86: 'gia tien ck thue',
  PXCctck30: 'tien_ck',
  PXAct84: 'gia tien_nt',
  PNDct74: 'so_ct_tk1 so_ct_kk1 so_ct_pd1 so_ct_pxa so_ct_dnv gia tien',
  PXBct85: 'gia tien',
}

const optionalKeys = {
  SQ1ct61tg: ['ma_kh'],
  SO1ctck20: ['tien_ck_nt'],
  TO2ct96: ['so_luong'],
  HDAct81ccdc: ['dvt'],
  PR0ct91: ['dvt'],
  PO1ct94: ['dvt_yc', 'so_luong_yc'],
  PO1ctkhnh_po1: ['dvt_yc', 'so_luong_yc', 'so_luong_qd'],
  PO1ctkhnh: ['so_luong'],
  PO1ctck30: ['tien_ck_nt'],
  IQCctiqc: ['ma_chi_tieu'],
}

export function voucherColumns(schema) {
  const hidden = new Set(hiddenKeys[schema.grid]?.split(' '))
  const columns = schema.cols.filter(column => !hidden.has(column.key))
  if (schema.grid === 'PSRcttchhct') {
    const warehouse = columns.findIndex(column => column.key === 'ma_kho')
    const slot = columns.findIndex(column => column.key === 'ma_vi_tri')
    if (warehouse >= 0 && slot > warehouse) {
      const [column] = columns.splice(slot, 1)
      columns.splice(warehouse, 0, column)
    }
  }
  if (schema.grid === 'KK0ctkkcarton') {
    return columns.map(column => ({
      ...column,
      caption: column.key === 'id_tem' ? 'ID Thùng' : column.label,
      required: ['ma_vt', 'ma_lo', 'ma_vi_tri'].includes(column.key),
    }))
  }
  const captionOverrides = {
    PO1ct94: { ma_vt:'Mã vật tư', ten_vt:'Tên vật tư', dvt_yc:'ĐVT YC', so_luong_yc:'Số lượng YC', dvt:'ĐVT đặt hàng', so_luong:'Số lượng đặt hàng' },
    KK0ctkk: { so_luong: 'SL kiểm kê' },
    QCCctqcc: { ten_loi: 'Tên lỗi', tong_ng: 'Tổng NG' },
    SQ1ct61tg_chung: { total_cost: 'Tổng giá thành' },
  }[schema.grid]
  return columns.map(column => {
    const caption = captionOverrides?.[column.key]
    const optional = optionalKeys[schema.grid]?.includes(column.key)
    if (!caption && !optional) return column
    return {
      ...column,
      ...(caption ? { caption } : {}),
      ...(optional ? { required: false } : {}),
    }
  })
}
