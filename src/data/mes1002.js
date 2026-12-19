// IT.ERP · Solution/MES :1002. Hash paths are relative to the MES app.
export default [
  [
    "ENG",
    "Danh mục khai báo",
    [
      [
        "Danh mục máy",
        "/MES/Lists/MfListMachine",
        "list"
      ],
      [
        "Danh mục trạm",
        "/MES/Lists/MfListStation",
        "list"
      ],
      [
        "Danh mục nhóm dây chuyền sản xuất",
        "/MES/Lists/MfListLineGr",
        "list"
      ],
      [
        "Danh mục dây chuyền sản xuất",
        "/MES/Lists/MfListLine",
        "list"
      ],
      [
        "Danh mục khuôn",
        "/MES/Lists/ListDMKhuon",
        "list"
      ],
      [
        "Điều kiện ép",
        "/MES/Lists/DMDieuKienEp",
        "list"
      ],
      [
        "Danh mục nguyên nhân dừng máy",
        "/MES/Lists/MfListNNDungMay",
        "list"
      ],
      [
        "Danh mục nhóm nguyên nhân dừng máy",
        "/MES/Lists/DMNhomNNDungMay",
        "list"
      ]
    ]
  ],
  [
    "ENG",
    "Hồ sơ thiết bị",
    [
      [
        "Chức năng lên khuôn",
        "/MES/Vouchers/CNKhuon",
        "voucher"
      ],
      [
        "Hồ sơ máy đúc",
        "/MES/Lists/DMMayDuc",
        "list"
      ],
      [
        "Hồ sơ khuôn",
        "/MES/Lists/DMHoSoKhuon",
        "list"
      ],
      [
        "Chức năng Setup, vận hành máy",
        "/MES/Vouchers/CNSetupMay",
        "voucher"
      ]
    ]
  ],
  [
    "ENG",
    "Báo cáo",
    [
      [
        "Báo cáo thử khuôn",
        "/MES/Report/MESBCThuKhuon",
        "report"
      ],
      [
        "Báo cáo thông tin sản phẩm theo hồ sơ khuôn",
        "/MES/Report/MESBCTTSPTHSK",
        "report"
      ]
    ]
  ],
  [
    "ENG",
    "Bảng kê",
    [
      [
        "Bảng kê lên khuôn",
        "/MES/Report/MESBKThayKhuon",
        "report"
      ],
      [
        "Bảng kê setup, vận hành máy",
        "/MES/Report/MESBKSetup",
        "report"
      ],
      [
        "Bảng kê phát sinh trong sản xuất",
        "/MES/Report/MESBKPhatSinh",
        "report"
      ],
      [
        "Bảng kê điều kiện ép",
        "/MES/Report/MESBKDKep",
        "report"
      ],
      [
        "Bảng kê các lần thay khuôn",
        "/MF/Reports/BKCLTK",
        "report"
      ]
    ]
  ],
  [
    "OPS",
    "Kế hoạch",
    [
      [
        "Lệnh sản xuất",
        "/MF/PD1",
        "voucher"
      ],
      [
        "Lịch sản xuất (Import)",
        "/MES/WO2",
        "list"
      ],
      [
        "Quản lý trộn",
        "/MES/QLT",
        "list"
      ],
      [
        "Lệnh sản xuất (công đoạn trộn)",
        "/MF/PD2",
        "voucher"
      ],
      [
        "Phân bổ thời gian dừng máy giữa 2 phiên làm việc",
        "/MES/PhanBoTGDung",
        "process"
      ]
    ]
  ],
  [
    "OPS",
    "Báo cáo sản xuất",
    [
      [
        "Báo cáo thu hồi NVL",
        "/MES/Report/MESBCThuHoiNVL",
        "report"
      ],
      [
        "Báo cáo kết quả vận hành theo phiên làm việc",
        "/MES/Report/MESBCKQVHPLV",
        "report"
      ],
      [
        "Báo cáo nhân sự vận hành theo phiên làm việc",
        "/MES/Report/MESBCNSVH",
        "report"
      ],
      [
        "Báo cáo Tổng hợp hàng NG theo phiên làm việc",
        "/MES/Report/MESBCDangKyNGByIdOI",
        "report"
      ],
      [
        "Báo cáo thời gian dừng chuyền theo từng phiên làm việc",
        "/MES/Report/MfBCTGDC",
        "report"
      ],
      [
        "Báo cáo NVL sử dụng theo từng phiên làm việc",
        "/MES/Report/MfBCNVL",
        "report"
      ],
      [
        "Báo cáo số shot bất thường",
        "/MES/Report/MESBCSoShotBatThuong",
        "report"
      ],
      [
        "Báo cáo NVL sử dụng theo từng phiên làm việc (theo mã lô KH)",
        "/MES/Report/MfBCNVLByMaLoKH",
        "report"
      ],
      [
        "Báo cáo version OI theo mã dây chuyền",
        "/MES/Report/MESBCVersionOI",
        "report"
      ]
    ]
  ],
  [
    "OPS",
    "Báo cáo quản trị",
    [
      [
        "Báo cáo OEE",
        "/MES/Report/MESBCOEE",
        "report"
      ],
      [
        "Báo cáo tổng hợp lỗi dừng chuyền",
        "/MES/Reports/BCTHLDC",
        "report"
      ],
      [
        "Báo cáo tổng kết hàng sản xuất",
        "/MES/Reports/BCTKHSX",
        "report"
      ]
    ]
  ],
  [
    "OPS",
    "Bảng kê",
    [
      [
        "Bảng thống kê chuẩn bị sản xuất",
        "/MES/Report/MESBKCBSX",
        "report"
      ],
      [
        "Bảng thống kê cấp nguyên vật liệu",
        "/MES/Report/MESBKCapNVL",
        "report"
      ],
      [
        "Bảng kê phân bổ thời gian dừng chuyền giữa các phiên làm việc",
        "/MES/Report/MESBKPhanBoTGDung",
        "report"
      ],
      [
        "Bảng kê NG linh kiện",
        "/MES/Report/MESBKNGLinhKien",
        "report"
      ],
      [
        "Bảng thống kê đăng ký NG trong sản xuất",
        "/MES/Report/MESBKDangKyNG",
        "report"
      ],
      [
        "Bảng kê danh sách nhân viên đứng máy",
        "/MES/Report/BKDSNVDM",
        "report"
      ],
      [
        "Bảng kê đóng thùng, đóng gói theo serial sản phẩm",
        "/MES/Report/MESBKDTDG",
        "report"
      ],
      [
        "Bảng kê đóng gói, đóng thùng",
        "/MES/Report/BKDGDT",
        "report"
      ],
      [
        "Bảng kê gộp, tách thùng",
        "/MES/Report/MESBKGopTachThung",
        "report"
      ],
      [
        "Bảng kê Work Order",
        "/MES/Report/MESBKWO",
        "report"
      ],
      [
        "Bảng kê đóng thùng theo nhân viên đứng máy",
        "/MES/Report/MESBKDongThung",
        "report"
      ],
      [
        "Bảng kê bổ sung shot",
        "/MES/Report/MESBKBoSungShot",
        "report"
      ],
      [
        "Bảng kê chi tiết bỏ shot",
        "/MES/Report/MESBKCTBoShot",
        "report"
      ],
      [
        "Bảng kê thay đổi cavity",
        "/MES/Report/MESBKTDCavity",
        "report"
      ]
    ]
  ],
  [
    "VIS",
    null,
    [
      [
        "Danh sách tình trạng vận hành máy",
        "/ITG/DSTinhTrangMay",
        "list"
      ]
    ]
  ],
  [
    "QC",
    "Báo cáo",
    [
      [
        "Báo cáo lỗi phát sinh từ phiếu yêu cầu",
        "/QC/Reports/QCBCLPSTPYC",
        "report"
      ],
      [
        "Báo cáo tỷ lệ lỗi nguyên vật liệu",
        "/QC/Report/QcBcTLLoiNVL",
        "report"
      ],
      [
        "Báo cáo tồn kho chưa được xử lý",
        "/QC/Reports/QCBCTKCDXL",
        "report"
      ],
      [
        "Báo cáo tuyển chọn hàng hóa",
        "/QC/Reports/QCBCTCHH",
        "report"
      ],
      [
        "Báo cáo tỷ lệ lỗi sản phẩm sản xuất",
        "/QC/Report/QcBcTLLoiTP",
        "report"
      ],
      [
        "Báo cáo tổng hợp số lượng mã lỗi sản phẩm theo tháng",
        "/QC/Reports/QCBCTHSLMLSPTT",
        "report"
      ],
      [
        "Báo cáo tổng hợp lỗi sản phẩm sản xuất",
        "/QC/Report/QcBcTHLoiTP",
        "report"
      ],
      [
        "Báo cáo tổng hợp lỗi nguyên vật liệu",
        "/QC/Report/QcBcTHLoiNVL",
        "report"
      ],
      [
        "Bảng kê phiếu IQC, IPQC",
        "/QC/Report/QcBkIQCIPQC",
        "report"
      ],
      [
        "Bảng kê chi tiết lỗi của phiếu IQC, IPQC",
        "/QC/Report/QcBkctloi",
        "report"
      ],
      [
        "Bảng kê tem theo tình trạng phiếu tuyển chọn hàng hóa",
        "/QC/Report/QCBKTemTheoPhieuTCHH",
        "report"
      ],
      [
        "Bảng kê chi tiết bài kiểm tra theo mã hàng",
        "/QC/Report/BKCTQCDmvt",
        "report"
      ]
    ]
  ],
  [
    "QC",
    "Khai báo",
    [
      [
        "Danh mục đơn vị đo lường",
        "/SO/List/QcDmDVDL",
        "list"
      ],
      [
        "Danh mục chỉ tiêu kiểm tra",
        "/SO/List/QcDmChiTieu",
        "list"
      ],
      [
        "Danh mục bài kiểm tra",
        "/QC/QcDmNhChiTieu",
        "list"
      ],
      [
        "Khai báo bài kiểm tra theo mã hàng",
        "/QC/List/QcDmVt",
        "list"
      ],
      [
        "Danh mục lỗi",
        "/QC/QcDmLoi",
        "list"
      ],
      [
        "Danh mục quản lý tài liệu APQP",
        "/QC/DMTaiLieuAPQP",
        "list"
      ],
      [
        "Danh mục nhóm lỗi",
        "/QC/QcDmNhLoi",
        "list"
      ],
      [
        "Danh mục khai báo chi phí",
        "/QC/DMChiPhi",
        "list"
      ],
      [
        "Danh mục dụng cụ đo",
        "/QC/DMDungCuDo",
        "list"
      ]
    ]
  ],
  [
    "QC",
    "Cập nhật",
    [
      [
        "Phiếu kiểm tra chất lượng IQC",
        "/QC/IQC",
        "voucher"
      ],
      [
        "Phiếu tuyển chọn hàng hóa",
        "/QC/PSR",
        "voucher"
      ],
      [
        "Phiếu theo dõi thông tin phản hồi chất lượng khách hàng",
        "/QC/QCC",
        "voucher"
      ],
      [
        "Phiếu kiểm tra chất lượng IPQC",
        "/QC/PQC",
        "voucher"
      ],
      [
        "OQC xác nhận chất lượng",
        "/QC/OQC",
        "process"
      ],
      [
        "Gia hạn hạn sử dụng",
        "/QC/GiaHanHSD",
        "process"
      ]
    ]
  ]
]
