# Bản đồ nghiệp vụ ITG2 · 2026-12-24

ERP × 122, MES × 78. list × 55, voucher × 29, report × 104, qr × 7, process × 4, document × 1. Phân loại theo mã nguồn và metadata hiện tại.

Có bảng × 80, API riêng × 10, Hàm dự kiến × 84, Chứng từ × 14, Giá khách hàng × 1, SQL riêng × 1, Đã thử UI đóng gói × 6, Có dblink × 2, Tính thử chỉ đọc × 1, Trình duyệt × 1

Tra cứu GET /api/mes/trace tại /SO/SO1 và /MES/Production được mô tả trong MES_TRACE.md.

API có tiền tố /api. Đây là luồng chính dự kiến, chưa xác minh từng thao tác UI. Route gốc MES chỉ ghi khi khác route ITG2. Các màn đặc thù theo App.jsx và ErpSubpage.jsx được ưu tiên, chỉ liệt kê bảng chính. Với báo cáo thông thường, ưu tiên documentList, stock rồi đến tryRunPgReport theo template đầu tiên và alias trong pgLocal.js. Bảng của nhánh hàm là ứng viên trực tiếp từ phân tích SQL. Với chứng từ chỉ ghi bảng chính. Xem DATABASE_INVENTORY.md để truy tiếp lời gọi và trigger.

| App | Màn hình | Route | Gốc MES | Loại | API dự kiến | Nhánh | Hàm, chứng từ hoặc component | Bảng |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ERP | Dự báo tiêu thụ | /MF/Lists/MfDmFc | — | list | GET /page | Có bảng | — | mfdmfc |
| ERP | Phiếu báo giá | /SO/SQ1 | — | voucher | GET /page · GET /voucher | Có bảng | — | ph61 |
| ERP | Đơn hàng (Hợp đồng) | /SO/SO1 | — | voucher | GET /page · GET /voucher | Có bảng | — | ph64 |
| ERP | Lệnh giao hàng | /SO/TO2 | — | voucher | GET /page · GET /voucher | Có bảng | — | ph96 |
| ERP | Chỉ thị lô xuất hàng | /SO/ChiThiLoXuat | — | voucher | GET /data/:table | API riêng | ProductionForm | ct96, ct96lo, ph96, dmvt |
| ERP | Phiếu xuất kho bán hàng | /SO/HDA | — | voucher | GET /page · GET /voucher | Có bảng | — | ph81 |
| ERP | Phiếu yêu cầu đổi, trả hàng bán | /SO/RQ1 | — | voucher | GET /page · GET /voucher | Có bảng | — | ph66 |
| ERP | Phiếu nhận hàng bán bị trả lại | /SO/HDF | — | voucher | GET /page · GET /voucher | Có bảng | — | ph76 |
| ERP | Phiếu xuất kho giao hàng | /SO/DX2 | — | voucher | GET /page · GET /voucher | Có bảng | — | ph81 |
| ERP | Danh mục nhóm khách hàng | /SO/List/DMNhomKH | — | list | GET /page | Có bảng | — | dmnhkh |
| ERP | Danh mục khách hàng | /SO/List/DMKhachHang | — | list | GET /page | Có bảng | — | dmkh |
| ERP | Danh mục nhân viên | /SO/List/DMNhanVien | — | list | GET /page | Có bảng | — | dmkh |
| ERP | Danh mục thuế GTGT | /SO/List/DMThueGTGT | — | list | GET /page | Có bảng | — | dmthue |
| ERP | Danh mục thanh toán | /SO/List/DMThanhToan | — | list | GET /page | Có bảng | — | dmtt |
| ERP | Danh mục hình thức thanh toán | /SO/List/DMHTTT | — | list | GET /page | Có bảng | — | dmhttt |
| ERP | Danh mục bảng giá | /SO/List/DMBangGia | — | list | GET /page | Có bảng | — | dmbanggia |
| ERP | Lịch sử thay đổi giá | /SO/Report/SOBCLSGia | — | report | POST /reports/documents | Hàm dự kiến | sobclsgia | dmbanggia, dmbanggiact, dmvt |
| ERP | Bảng kê phiếu xuất kho bán hàng | /SO/Report/SOBKHoaDonBH | — | report | POST /reports/documents | Hàm dự kiến | sobkhda | ct81, ctkhgh, ctlo, dmbanggiact, dmkh, dmvitrigiaohangkh, dmvt, intem_log, ph81, sys_dmmagd, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options, tmp_saveparam, userinfo |
| ERP | Bảng kê giấy báo giá | /SO/Report/SOBKBaoGia | — | report | POST /reports/documents | Chứng từ | /SO/SQ1 | ph61 |
| ERP | Bảng kê đơn hàng bán | /SO/Report/SOBKDonHang | — | report | POST /reports/documents | Chứng từ | /SO/SO1 | ph64 |
| ERP | Bảng kê lệnh giao hàng | /SO/Report/SOBKLenhGiaoHang | — | report | POST /reports/documents | Chứng từ | /SO/TO2 | ph96 |
| ERP | Bảng kê phiếu yêu cầu đổi trả hàng bán | /SO/Report/SOBKYCDoiTra | — | report | POST /reports/documents | Chứng từ | /SO/RQ1 | ph66 |
| ERP | Bảng kê chi tiết hàng bán trả lại | /SO/Report/SOBKCTHangTraLai | — | report | POST /reports/documents | Chứng từ | /SO/HDF | ph76 |
| ERP | Bảng kê dự báo tiêu thụ | /SO/Report/SOBKDuBaoTieuThu | — | report | POST /reports/documents | Hàm dự kiến | sobkdubaotieuthu | mfdmfc, mfdmfc1, sys_languages_data, sys_listoptions, userinfo |
| ERP | Bảng kê import giá bán | /SO/Report/SOBKImportGia | — | report | GET, POST /import/prices | Giá khách hàng | PriceImportReport | dmbanggia, dmbanggiact, itg2_app.audit_log |
| ERP | Tổng hợp bán hàng | /SO/Report/SOTH1 | — | report | POST /reports/documents | Hàm dự kiến | sothban | ct81, dmnhvt, dmvt, ph81, sys_dmtt, sys_languages_data, sys_listoptions, sys_options |
| ERP | Báo cáo bán hàng theo 2 chỉ tiêu | /SO/Report/SOBC2ChiTieu | — | report | POST /reports/documents | Hàm dự kiến | sobc2chitieu | ct76, ct81, dmkh, dmvt, ph76, ph81, sys_dmtt, sys_languages_data, sys_listoptions |
| ERP | Doanh số bán hàng theo khách hàng | /SO/Report/SOBCDSTheoKH | — | report | POST /reports/documents | Hàm dự kiến | sobcdskh | ct81, dmkh, dmvt, ph76, ph81, start_date, sys_dmtt |
| ERP | Báo cáo doanh số bán hàng theo nhóm hàng | /SO/Report/SOBCDSTheoNhomVT | — | report | POST /reports/documents | Hàm dự kiến | sobcdsnhvt | ct81, dmnhvt, dmvt, ph81, start_date, sys_dmtt, sys_languages_data |
| ERP | Báo cáo quy trình bán hàng | /SO/Report/SOBCQuyTrinhBH | — | report | POST /reports/documents | Hàm dự kiến | sobcquytrinhbh | ct64, ct81, ct96, dmvt, ph64, ph81, ph96, sys_dmmagd, sys_dmtt, sys_languages_data |
| ERP | Báo cáo tổng hợp hàng bán bị trả lại | /SO/Report/SOTongHopHangTraLai | — | report | POST /reports/documents | Hàm dự kiến | sothtralai | ct76, dmnhvt, dmvt, ph76, sys_dmtt, sys_languages_data, sys_listoptions, sys_options |
| ERP | Báo cáo bán hàng CostDown | /SO/Report/SOBCBHCostDown | — | report | POST /reports/documents | Hàm dự kiến | sobccostdown | ct76, ct81, dmnhvt, dmvt, ph76, ph81, sys_languages_data, sys_listoptions |
| ERP | Báo cáo tiến độ giao hàng | /SO/Report/SOBCTienDoGH | — | report | POST /reports/documents | Hàm dự kiến | sobctiendogh | ct64, ct81, ctkhgh, dmkh, dmvt, ph64, ph81, ph96, sys_dmtt, sys_languages_data, sys_options, userinfo |
| ERP | Báo cáo phân tích theo thời gian | /SO/Report/SOBCPTThoiGian | — | report | POST /reports/documents | Hàm dự kiến | sobcptthoigian | ct81, dmvt, ph81, sys_dmtt, sys_languages_data, sys_listoptions |
| ERP | Báo cáo tình trạng đổi trả hàng bán | /SO/Report/SOBCTinhTrangDoiHang | — | report | POST /reports/documents | Hàm dự kiến | sobctinhtrangdoihang | ct66, ct76, ct81, ct96, ctkhgh, dmvt, ph66, sys_dmmagd, sys_languages_data |
| ERP | Cập nhật báo giá NCC | /PO/BG0 | — | voucher | GET /page · GET /voucher | Có bảng | — | phbgncc |
| ERP | Phiếu yêu cầu mua hàng | /PO/PR0 | — | voucher | GET /page · GET /voucher | Có bảng | — | ph91 |
| ERP | Đơn hàng mua | /PO/PO1 | — | voucher | GET /page · GET /voucher | Có bảng | — | ph94 |
| ERP | Phiếu yêu cầu nhập hàng | /PO/YCN | — | voucher | GET /page · GET /voucher | Có bảng | — | phycn |
| ERP | Phiếu nhập hàng | /PO/PR1 | — | voucher | GET /page · GET /voucher | Có bảng | — | ph77 |
| ERP | Phiếu yêu cầu xuất đổi, trả lại NCC | /PO/RQ2 | — | voucher | GET /page · GET /voucher | Có bảng | — | ph67 |
| ERP | Phiếu xuất trả lại NCC | /PO/PXC | — | voucher | GET /page · GET /voucher | Có bảng | — | ph86 |
| ERP | Danh mục nhóm nhà cung cấp | /PO/List/DMNhomNCC | — | list | GET /page | Có bảng | — | dmnhkh |
| ERP | Danh mục nhà cung cấp | /PO/List/DMNCC | — | list | GET /page | Có bảng | — | dmkh |
| ERP | Danh mục chi phí | /PO/List/DMCP | — | list | GET /page | Có bảng | — | dmcp |
| ERP | Danh mục thuế nhập khẩu | /PO/List/DMThueNK | — | list | GET /page | Có bảng | — | dmthuenk |
| ERP | Danh mục xuất xứ | /PO/List/DMQuocTich | — | list | GET /page | Có bảng | — | dmquoctich |
| ERP | Danh mục loại chiết khấu | /PO/List/DMLoaiCK | — | list | GET /page | Có bảng | — | dmloaick |
| ERP | Danh mục giá mua nhà cung cấp | /PO/List/DMGiaMuaKH | — | list | GET /page | Có bảng | — | dmgiamua |
| ERP | Danh mục điều kiện thương mại | /PO/List/DMDKThuongMai | — | list | GET /page | Có bảng | — | dmdkthuongmai |
| ERP | Bảng kê phiếu yêu cầu mua hàng | /PO/Report/POBKYCMua | — | report | POST /reports/documents | Chứng từ | /PO/PR0 | ph91 |
| ERP | Bảng kê đơn hàng mua | /PO/Report/POBKDonHang | — | report | POST /reports/documents | Chứng từ | /PO/PO1 | ph94 |
| ERP | Bảng kê phiếu yêu cầu nhập hàng | /PO/Report/POBkYcnhap | — | report | POST /reports/documents | Chứng từ | /PO/YCN | phycn |
| ERP | Bảng kê phiếu nhập hàng | /PO/Report/POBknhap | — | report | POST /reports/documents | Chứng từ | /PO/PR1 | ph77 |
| ERP | Bảng kê hóa đơn mua hàng | /PO/Report/POBKHoaDon | — | report | POST /reports/documents | Hàm dự kiến | pobkhoadon | ct71, ctck30, ctgt30, dmkh, dmvt, ph71, sys_dmtt, sys_gridconfig, sys_languages_data |
| ERP | Bảng kê phiếu yêu cầu đổi trả NCC | /PO/Report/POBKYCDoiTra | — | report | POST /reports/documents | Chứng từ | /PO/RQ2 | ph67 |
| ERP | Bảng kê phiếu xuất trả lại NCC | /PO/Report/POBKXuatTra | — | report | POST /reports/documents | Chứng từ | /PO/PXC | ph86 |
| ERP | Tổng hợp hàng nhập mua | /PO/Report/POThNhap | — | report | POST /reports/documents | Hàm dự kiến | pothnhap | ct71, ct77, dmnhvt, dmvt, ph71, ph77, sys_dmtt, sys_languages_data, sys_options |
| ERP | Báo cáo tình trạng đơn hàng mua | /PO/Report/POStatus | — | report | POST /reports/documents | Hàm dự kiến | postatus | ct71, ct77, ct94, ctkhnh, dmvt, ph71, ph77, ph94, sys_languages_data, sys_listoptions, userinfo |
| ERP | Tổng hợp hàng xuất trả lại NCC | /PO/Report/POTHXuatTra | — | report | POST /reports/documents | Hàm dự kiến | pothxuattra | ct86, dmvt, ph86, sys_dmtt, sys_languages_data, sys_listoptions, sys_options |
| ERP | Báo cáo lịch sử thay đổi giá NCC | /PO/Report/POBCLSGia | — | report | POST /reports/documents | Hàm dự kiến | pobclsgia | date, dmgiamua, dmgiamuact, dmkh, dmvt |
| ERP | Doanh số mua hàng theo NCC | /PO/Report/POBCDSMuaHangNCC | — | report | POST /reports/documents | Hàm dự kiến | pobcdsmh | ct71, ct77, dmkh, dmvt, ph71, ph77 |
| ERP | Phiếu yêu cầu xuất kho | /IN/DXV | — | voucher | GET /page · GET /voucher | Có bảng | — | phdxnvl |
| ERP | Phiếu xuất kho | /IN/PXA | — | voucher | GET /page · GET /voucher | Có bảng | — | ph84 |
| ERP | Phiếu nhập kho | /IN/PND | — | voucher | GET /page · GET /voucher | Có bảng | — | ph74 |
| ERP | Phiếu yêu cầu nhập kho | /IN/DNV | — | voucher | GET /page · GET /voucher | Có bảng | — | phdnv |
| ERP | Phiếu xuất điều chuyển kho | /IN/PXB | — | voucher | GET /page · GET /voucher | Có bảng | — | ph85 |
| ERP | Phiếu kiểm kê hàng hóa | /IN/KK0 | — | voucher | GET /page · GET /voucher | Có bảng | — | phkk |
| ERP | Danh mục sản phẩm, vật tư | /IN/List/DMVatTu | — | list | GET /page | Có bảng | — | dmvt |
| ERP | Danh mục nhóm hàng vật tư | /IN/List/DMNhomVT | — | list | GET /page | Có bảng | — | dmnhvt |
| ERP | Danh mục kho hàng | /IN/List/DMKhoHang | — | list | GET /page | Có bảng | — | dmkho |
| ERP | Danh mục đơn vị tính | /IN/List/DMDVT | — | list | GET /page | Có bảng | — | dmdvt |
| ERP | Danh mục quy đổi ĐVT | /IN/List/DMQdDVT | — | list | GET /page | Có bảng | — | dmqddvt |
| ERP | Danh mục vị trí kho hàng | /IN/List/DMViTri | — | list | GET /page | Có bảng | — | dmvitri |
| ERP | Danh mục lô | /IN/List/DMLo | — | list | GET /page | Có bảng | — | dmlo |
| ERP | Bảng kê phiếu nhập kho | /IN/Report/InBKNhap | — | report | POST /reports/documents | Chứng từ | /IN/PND | ph74 |
| ERP | Bảng kê phiếu xuất kho | /IN/Report/InBKXuat | — | report | POST /reports/documents | Chứng từ | /IN/PXA | ph84 |
| ERP | Bảng kê phiếu nhập, xuất điều chuyển | /IN/Report/InBKNhapXuatDC | — | report | POST /reports/documents | Hàm dự kiến | inbknhap_xuatdc | ct70, ct70bsp, ct85, ctlo, dmkh, dmvt, ph85, sys_dmmagd, sys_gridconfig, sys_languages_data, sys_options, userinfo |
| ERP | Bảng kê nhập xuất theo lô | /IN/Report/INBKNhapXuatTheoLo | — | report | POST /reports/documents | Hàm dự kiến | inbknhapxuattheolo | ct70, ct70bsp, ct74, ct77, ct84, ct85, ctdnv, ctdxnvl, dmbp, dmkh, dmloainx, dmvt, ph74, ph84, ph85, ph88, sys_dmct, sys_dmmagd, sys_gridconfig, sys_languages_data, tmp_saveparam, userinfo |
| ERP | Bảng kê phiếu kiểm kê | /IN/Report/INBKKiemKe | — | report | POST /reports/documents | Chứng từ | /IN/KK0 | phkk |
| ERP | Tổng hợp hàng nhập kho | /IN/Report/InTHNhap | — | report | POST /reports/documents | Hàm dự kiến | inthnhap | ct70, dmkho, dmvt, sys_languages_data |
| ERP | Tổng hợp hàng xuất kho | /IN/Report/InTHXuat | — | report | POST /reports/documents | Hàm dự kiến | inthxuat | ct70, dmkho, dmvt, sys_languages_data, tmp_saveparam |
| ERP | Thẻ kho/Sổ chi tiết vật tư | /IN/Report/InSO1 | — | report | POST /reports/documents | Hàm dự kiến | inso1 | dmkho, dmvt, sys_languages_data |
| ERP | Báo cáo tồn kho theo thời gian | /IN/Report/INBCTonTheoThoiGian | — | report | POST /reports/documents | Hàm dự kiến | inbctontheothoigian | cdvt, ct70, dmvt, start_date, sys_languages_data, sys_listoptions |
| ERP | Báo cáo tồn kho | /IN/Report/InBCTonKho | — | report | POST /reports/documents | Hàm dự kiến | inbctonkho | cdvt, ct70, dmkho, dmnhvt, dmvt, start_date, sys_languages_data, sys_listoptions |
| ERP | Báo cáo tồn theo kho | /IN/Report/InBCTonTheoKho | — | report | POST /reports/documents | SQL riêng | stock → sys_getstartdate | cdvt, ct70, dmkho, dmvt |
| ERP | Tổng hợp nhập xuất tồn | /IN/Report/InBCTHNXT | — | report | POST /reports/documents | Hàm dự kiến | inbcthnxt | cdvt, ct70, ct84, dmkho, dmvt, ph85, start_date, sys_languages_data, sys_listoptions |
| ERP | Tổng hợp nhập xuất tồn theo lô | /IN/Report/InBCTonTheoLo | — | report | POST /reports/documents | Hàm dự kiến | inbctontheolo | cdbsp, ct70, ct70bsp, dmlo, dmvt, ph85, start_date, sys_dmtt, sys_languages_data |
| ERP | Tổng hợp nhập xuất tồn theo vị trí | /IN/Report/InBCTonTheoVitri | — | report | POST /reports/documents | Hàm dự kiến | inbctontheovitri | cdbsp, ct70, ct70bsp, dmkho, dmvitri, dmvt, start_date, sys_languages_data |
| ERP | Báo cáo tuổi hàng theo lô | /IN/Report/INBCTuoiThoTheoLo | — | report | POST /reports/documents | Hàm dự kiến | inbctuoithotheolo | cdbsp, ct70bsp, dmlo, dmvt, start_date |
| ERP | Gợi ý lấy hàng theo lệnh giao(chưa chỉ thị) | /IN/Report/INBCGoiYLayHang | — | report | POST /reports/documents | Hàm dự kiến | inbcgoiylayhang | cdbsp, cdvt, ct70, ct70bsp, ct96, ct96lo, dmkho, dmlo, dmvt, ph96, start_date |
| ERP | Gợi ý lấy hàng theo lệnh(đã chỉ thị) | /IN/Report/INBCHangDaChiThi | — | report | POST /reports/documents | Hàm dự kiến | inbchangdachithi | cdbsp, cdvt, ct70, ct70bsp, ct96, ct96lo, dmkho, dmlo, dmvt, ph96, start_date |
| ERP | Báo cáo tồn lô theo vị trí tất các kho | /IN/Report/INBCTonLoTheoViTriDemo | — | report | POST /reports/documents | Hàm dự kiến | inbctonlotheovitridemo | cdbsp, cdvt, ct70, ct70bsp, dmkh, dmlo, dmnhvt, dmvitri, dmvt, start_date, sys_dmtt |
| ERP | Báo cáo cảnh báo hạn sử dụng | /IN/Report/BCCanhBaoHSD | — | report | POST /reports/documents | Hàm dự kiến | bccanhbaohsd | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmlo, dmloupdatehsd, dmvt, start_date |
| ERP | Báo cáo tồn kho theo số khuôn | /IN/Report/INBCTonKhoTheoSoKhuon | — | report | POST /reports/documents | Hàm dự kiến | inbctonkhotheosokhuon | dmkho, dmlo, dmvitri, dmvt, intem_log, start_date |
| ERP | Báo cáo so sánh tồn kho với trạng thái tem | /IN/Report/INBCChenhLechKhoTem | — | report | POST /reports/documents | Hàm dự kiến | inbcchenhlechkho_tem | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmlo, dmnhvt, dmvt, intem_log, start_date |
| ERP | Báo cáo nhập xuất tồn theo mã chuẩn | /IN/Report/InBCTonTheoMaChuan | — | report | POST /reports/documents | Hàm dự kiến | inbctontheomachuan | cdbsp, ct70, ct70bsp, dmvt, start_date, sys_languages_data |
| ERP | Báo cáo vị trí kho chưa có hàng | /IN/Report/INBCViTriKhoTrong | — | report | POST /reports/documents | Hàm dự kiến | inbcvitrikhotrong | cdbsp, ct70bsp, dmvitri, start_date |
| ERP | Trạng thái kho | /IN/Report/INBCTrangThaiKho | — | report | GET /data/:table, /warehouse/balances, /warehouse/catalog | API riêng | WarehouseStatus | dmkho, dmday, dmvitri, cdvt13, dmlo, dmvt |
| ERP | In tem NVL | /Handy/PrintQRCode/Materials | — | qr | POST /qr/generate | Đã thử UI đóng gói | ProductionForm | dmvt_intem, intem_log, data_intem |
| ERP | In tem TP/BTP | /Handy/PrintQRCode/Products | — | qr | POST /qr/generate | Đã thử UI đóng gói | ProductionForm | dmvt_intem, intem_log, data_intem |
| ERP | In tem túi | /Handy/PrintQRCode/Productss | — | qr | POST /qr/generate | Đã thử UI đóng gói | ProductionForm | dmvt_intem, intem_log, data_intem |
| ERP | Tách thùng | /Handy/PrintQRCode/SplitCarton | — | qr | POST /carton/split | Đã thử UI đóng gói | ProductionForm | intem_log, data_intem, dmvt_intem, intem_carton_log |
| ERP | Gộp thùng | /Handy/PrintQRCode/MergeCartons | — | qr | POST /carton/merge | Đã thử UI đóng gói | ProductionForm | intem_log, data_intem, dmvt_intem, intem_carton_log |
| ERP | Đóng pallet | /Handy/PrintQRCode/Pallets | — | qr | POST /pallet/pack | Đã thử UI đóng gói | ProductionForm | intem_log, pallet, palletct |
| ERP | Cập nhật thông tin tem thùng | /Handy/PrintQRCode/UpdateTemLog | — | list | GET /page | Có bảng | — | intem_log |
| ERP | Truy xuất Tách/Gộp thùng | /Handy/PrintQRCode/CartonInfo | — | qr | GET /carton | API riêng | ProductionForm | intem_log, pallet, palletct, intem_carton_log |
| ERP | Báo cáo tổng hợp nhập xuất theo serial tem thùng | /Handy/PrintQRCode/BCNXTheoSerial | — | report | POST /reports/documents | Có dblink | bcnxtserialcarton | ct70, ct74, ctlo, ctqltdgct, ctqltnvlct, ph74, ph77, ph81, ph84, ph85, ph86, phqlt, sys_dmct |
| ERP | Danh sách tem đang quét | /Handy/PrintQRCode/ActivityStamp | — | list | GET /page | Có bảng | — | activity_stamps |
| ERP | Cập nhật tem Pallet | /Handy/PrintQRCode/UpdatePallet | — | list | GET /page | Có bảng | — | pallet |
| ERP | Danh sách lệnh đang quét | /Handy/PrintQRCode/ActivityStampTO2 | — | list | GET /page | Có bảng | — | activity_stamps_to2 |
| ERP | Báo cáo tồn kho theo trạng thái tem | /IN/Report/INBCTKTheoTTTem | — | report | POST /reports/documents | Hàm dự kiến | inbctktheotttem | dmvt, intem_log, sys_gridconfig, sys_listoptions |
| ERP | Tính tồn kho tức thời | /IN/List/INTonKhoTucThoi | — | process | GET /production/stock-report | Tính thử chỉ đọc | InstantStock | cdvt, cdbsp, ct70, ct70bsp, cdvt13, dmvt, dmkho |
| ERP | Báo cáo lịch sử thay đổi bom list | /MF/Reports/MfBKHistoryBomChange | — | report | POST /reports/documents | Hàm dự kiến | mfbkhistorybomchange | history_bom_change, sys_command, sys_gridconfig, sys_languages_data, sys_listoptions, sys_menuinfo_custom, sys_reportparams, sys_reports, tmp_saveparam |
| ERP | Báo cáo cấu trúc sản phẩm | /MF/Reports/MfBcCauTrucSP | — | report | GET /reports/bom-components | API riêng | BomComponentsReport | mfbom, mfbom_material |
| ERP | Danh mục công đoạn sản xuất | /MF/Lists/MfDmCongDoan | — | list | GET /page | Có bảng | — | mflist_operation |
| ERP | Danh mục quy trình sản xuất | /MF/Lists/MfListRouting | — | list | GET /page | Có bảng | — | mflist_routing |
| ERP | Danh mục cấu trúc sản phẩm | /MF/Lists/MfBOM | — | list | GET /page | Có bảng | — | mfbom |
| ERP | Danh mục nhóm quy trình sản xuất | /MES/Lists/MfListProcessGroup | — | list | GET /page | Có bảng | — | mflist_process_group |
| ERP | Khai báo quy trình sản xuất sản phẩm | /MES/Lists/MfBomBop | — | list | GET /page | Có bảng | — | mfbom |
| ERP | Danh mục quản lý tài liệu PPAP | /QC/DMTaiLieuPPAP | — | list | GET /page | Có bảng | — | dmtailieuppap |
| ERP | Danh sách tài liệu | /Document | — | document | IndexedDB | Trình duyệt | Documents | — |
| MES | Danh mục máy | /MES/Lists/MfListMachine | — | list | GET /page | Có bảng | — | mflist_machine |
| MES | Danh mục trạm | /MES/Lists/MfListStation | — | list | GET /page | Có bảng | — | mflist_station |
| MES | Danh mục nhóm dây chuyền sản xuất | /MES/Lists/MfListLineGr | — | list | GET /page | Có bảng | — | mflist_line_group |
| MES | Danh mục dây chuyền sản xuất | /MES/Lists/MfListLine | — | list | GET /page | Có bảng | — | mflist_line |
| MES | Danh mục khuôn | /MES/Lists/ListDMKhuon | — | list | GET /page | Có bảng | — | mfdmkhuon |
| MES | Điều kiện ép | /MES/Lists/DMDieuKienEp | — | list | GET /page | Có bảng | — | dmdieukienep |
| MES | Danh mục nguyên nhân dừng máy | /MES/Lists/MfListNNDungMay | — | list | GET /page | Có bảng | — | dmnndungmay |
| MES | Danh mục nhóm nguyên nhân dừng máy | /MES/Lists/DMNhomNNDungMay | — | list | GET /page | Có bảng | — | dmnhnndungmay |
| MES | Chức năng lên khuôn | /MES/Vouchers/CNKhuon | — | voucher | GET /data/:table | API riêng | MoldSetupWorkspace | dmhosokhuon, mes_oi_van_hanh_khuon, mes_oi_van_hanh_khuon_pause |
| MES | Hồ sơ máy đúc | /MES/Lists/DMMayDuc | — | list | GET /page | Có bảng | — | dmmayduc |
| MES | Hồ sơ khuôn | /MES/Lists/DMHoSoKhuon | — | list | GET /page | Có bảng | — | dmhosokhuon |
| MES | Chức năng Setup, vận hành máy | /MES/Vouchers/CNSetupMay | — | voucher | GET /data/:table | API riêng | MoldSetupWorkspace | dmhosokhuon, mes_oi_setup_may, mes_oi_setup_may_pause, mes_oi_setup_may_nvl, mes_oi_setup_may_ct |
| MES | Báo cáo thử khuôn | /MES/Report/MESBCThuKhuon | — | report | POST /reports/documents | Hàm dự kiến | mesbcthukhuon | mes_oi_confirm, mes_scheduling_output, mfdmkhuon, mflist_line_station_machine, mflist_machine, phlsx |
| MES | Báo cáo thông tin sản phẩm theo hồ sơ khuôn | /MES/Report/MESBCTTSPTHSK | — | report | POST /reports/documents | Hàm dự kiến | mesbcttspthsk | dmhosokhuon, dmhosokhuonsp, dmvt, sys_gridconfig, tmp_saveparam |
| MES | Bảng kê lên khuôn | /MES/Report/MESBKThayKhuon | — | report | POST /reports/documents | Hàm dự kiến | mesbkthaykhuon | dmkh, dmloi, dmnndungmay, dmvt, mes_oi_van_hanh_khuon, mes_oi_van_hanh_khuon_pause, mes_scheduling_output, mflist_product_line_ct2, sys_gridconfig |
| MES | Bảng kê setup, vận hành máy | /MES/Report/MESBKSetup | — | report | POST /reports/documents | Hàm dự kiến | mesbksetup | dmdieukienep, dmkh, dmnndungmay, dmvt, mes_oi_setup_may, mes_oi_setup_may_pause, sys_gridconfig |
| MES | Bảng kê phát sinh trong sản xuất | /MES/Report/MESBKPhatSinh | — | report | POST /reports/documents | Hàm dự kiến | mesbkphatsinh | dmkh, dmloi, dmnndungmay, dmvt, mes_oi_confirm, mes_oi_stop_line, mes_scheduling, mes_scheduling_output, sys_gridconfig |
| MES | Bảng kê điều kiện ép | /MES/Report/MESBKDKep | — | report | POST /reports/documents | Hàm dự kiến | mesbkdkep | _stt, dmvt, mes_oi_setup_may, mes_oi_setup_may_ct, sys_gridconfig |
| MES | Bảng kê các lần thay khuôn | /MES/MF/Reports/BKCLTK | /MF/Reports/BKCLTK | report | POST /reports/documents | Hàm dự kiến | bkcltk | dmvt, mes_oi_van_hanh_khuon, mes_scheduling_output, new_oi_cbsx, sys_languages_data, sys_listoptions |
| MES | Lệnh sản xuất | /MES/MF/PD1 | /MF/PD1 | voucher | GET /page · GET /voucher | Có bảng | — | phlsx |
| MES | Lịch sản xuất (Import) | /MES/WO2 | — | list | GET /page | Có bảng | — | mes_scheduling |
| MES | Quản lý trộn | /MES/QLT | — | list | GET /page | Có bảng | — | phqlt |
| MES | Lệnh sản xuất (công đoạn trộn) | /MES/MF/PD2 | /MF/PD2 | voucher | GET /page · GET /voucher | Có bảng | — | phlsxtron |
| MES | Phân bổ thời gian dừng máy giữa 2 phiên làm việc | /MES/PhanBoTGDung | — | process | GET /data/:table | API riêng | StopLineAllocation | mes_oi_allocation_stop_line, dmnndungmay |
| MES | Báo cáo thu hồi NVL | /MES/Report/MESBCThuHoiNVL | — | report | POST /reports/documents | Hàm dự kiến | mesbcthuhoinvl | mes_oi_confirm, mes_oi_material_history, mes_scheduling_output, mflist_line_station_machine, mflist_machine, new_oi_cbsx, sys_gridconfig |
| MES | Báo cáo kết quả vận hành theo phiên làm việc | /MES/Report/MESBCKQVHPLV | — | report | POST /reports/documents | Hàm dự kiến | mesbckqvhplv | ctlsx, dmhosokhuon, dmhosokhuonsp, dmvt, mes_oi_add_quantity, mes_oi_confirm, mes_oi_ng_materrial, mes_oi_note, mes_oi_setup_may, mes_oi_stop_line, mes_scheduling_output, mflist_line, ph74, phlsx, sys_gridconfig |
| MES | Báo cáo nhân sự vận hành theo phiên làm việc | /MES/Report/MESBCNSVH | — | report | POST /reports/documents | Hàm dự kiến | mesbcnsvh | dmkh, mes_oi_confirm, mes_oi_nv_dung_may, mflist_line, new_oi_cbsx, sys_gridconfig, userinfo |
| MES | Báo cáo Tổng hợp hàng NG theo phiên làm việc | /MES/Report/MESBCDangKyNGByIdOI | — | report | POST /reports/documents | Hàm dự kiến | mesbcdangkyngbyidoi | ctlsx, dmkh, dmloi, dmvt, mes_oi_confirm, mes_oi_ng_confirm, mflist_step, sys_gridconfig |
| MES | Báo cáo thời gian dừng chuyền theo từng phiên làm việc | /MES/Report/MfBCTGDC | — | report | POST /reports/documents | Hàm dự kiến | mfbctgdc | ctlsxvt, dmkh, dmnndungmay, dmvt, mes_oi_confirm, mes_oi_stop_line, sys_gridconfig |
| MES | Báo cáo NVL sử dụng theo từng phiên làm việc | /MES/Report/MfBCNVL | — | report | POST /reports/documents | Hàm dự kiến | mfbcnvl | ctlsx, ctlsxvt, dmlo, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_material_history, mes_oi_ng_materrial, mes_oi_setup_may, mfbom, mfbom_material, sys_gridconfig, tmp_saveparam |
| MES | Báo cáo số shot bất thường | /MES/Report/MESBCSoShotBatThuong | — | report | POST /reports/documents | Có dblink | bcsoshotbatthuong | dmhosokhuonsp, mes_oi_confirm, mes_scheduling_output |
| MES | Báo cáo NVL sử dụng theo từng phiên làm việc (theo mã lô KH) | /MES/Report/MfBCNVLByMaLoKH | — | report | POST /reports/documents | Hàm dự kiến | mfbcnvlbymalokh | ctlsx, ctlsxvt, dmlo, dmvt, mes_oi_confirm, mes_oi_material, sys_gridconfig |
| MES | Báo cáo version OI theo mã dây chuyền | /MES/Report/MESBCVersionOI | — | report | POST /reports/documents | Hàm dự kiến | mesbcversionoi | mes_oi_version, mflist_line, mflist_line_station, sys_reports |
| MES | Báo cáo OEE | /MES/Report/MESBCOEE | — | report | POST /reports/documents | Hàm dự kiến | mesbcoee | dmhosokhuonsp, mes_oi_allocation_stop_line, mes_oi_bo_shot, mes_oi_confirm, mes_oi_dong_thung, mes_oi_ng_confirm, mes_oi_stop_line, mes_scheduling_output, mflist_line, new_oi_cbsx, new_oi_cbsxct, sys_options |
| MES | Báo cáo tổng hợp lỗi dừng chuyền | /MES/Reports/BCTHLDC | — | report | POST /reports/documents | Hàm dự kiến | mesbcthldc | dmkpisxct, dmnndungmay, mes_oi_confirm, mes_oi_stop_line, mflist_line, sys_gridconfig |
| MES | Báo cáo tổng kết hàng sản xuất | /MES/Reports/BCTKHSX | — | report | POST /reports/documents | Hàm dự kiến | mesbctkhsx | ct84, dmkh, dmvt, mes_oi_confirm, mflist_line, ph84, sys_languages_data |
| MES | Bảng thống kê chuẩn bị sản xuất | /MES/Report/MESBKCBSX | — | report | POST /reports/documents | Hàm dự kiến | mesbkcbsx | dmdvcs, dmvt, mes_scheduling_output, new_oi_cbsx, new_oi_cbsxct, sys_gridconfig |
| MES | Bảng thống kê cấp nguyên vật liệu | /MES/Report/MESBKCapNVL | — | report | POST /reports/documents | Hàm dự kiến | mesbkcapnvl | dmdvcs, dmvt, mes_oi_material, mes_oi_material_prepare, mes_scheduling_output, ph84, sys_gridconfig |
| MES | Bảng kê phân bổ thời gian dừng chuyền giữa các phiên làm việc | /MES/Report/MESBKPhanBoTGDung | — | report | POST /reports/documents | Hàm dự kiến | mesbkphanbotgdung | dmnndungmay, mes_oi_allocation_stop_line, mes_oi_confirm, new_oi_cbsx, sys_options, tmp_saveparam |
| MES | Bảng kê NG linh kiện | /MES/Report/MESBKNGLinhKien | — | report | POST /reports/documents | Hàm dự kiến | mesbknglinhkien | dmkh, dmloi, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_ng_materrial, sys_gridconfig, sys_listoptions |
| MES | Bảng thống kê đăng ký NG trong sản xuất | /MES/Report/MESBKDangKyNG | — | report | POST /reports/documents | Hàm dự kiến | mesbkdangkyng | ctlsx, dmkh, dmloi, dmvt, mes_oi_confirm, mes_oi_ng_confirm, mflist_step, sys_gridconfig |
| MES | Bảng kê danh sách nhân viên đứng máy | /MES/Report/BKDSNVDM | — | report | POST /reports/documents | Hàm dự kiến | bkdsnvdm | dmkh, dmvt, mes_oi_confirm, mes_oi_nv_dung_may, new_oi_cbsx, sys_languages_data |
| MES | Bảng kê đóng thùng, đóng gói theo serial sản phẩm | /MES/Report/MESBKDTDG | — | report | POST /reports/documents | Hàm dự kiến | mesbkdtdg | mes_oi_dong_thung_eero |
| MES | Bảng kê đóng gói, đóng thùng | /MES/Report/BKDGDT | — | report | POST /reports/documents | Hàm dự kiến | bkdgdt | dmvt, mes_oi_confirm, mes_oi_dong_thung, mes_scheduling, mes_scheduling_output, sys_listoptions |
| MES | Bảng kê gộp, tách thùng | /MES/Report/MESBKGopTachThung | — | report | POST /reports/documents | Hàm dự kiến | mesbkgoptachthung | dmdvcs, dmvt, intem_carton_log, intem_log, mes_oi_dong_thung, phlsx, sys_gridconfig, userinfo |
| MES | Bảng kê Work Order | /MES/Report/MESBKWO | — | report | POST /reports/documents | Hàm dự kiến | mesbkwo | dmvt, mes_oi_confirm, mes_scheduling, mes_scheduling_output |
| MES | Bảng kê đóng thùng theo nhân viên đứng máy | /MES/Report/MESBKDongThung | — | report | POST /reports/documents | Hàm dự kiến | mesbkdongthung | intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_nv_dung_may, sys_gridconfig, sys_listoptions |
| MES | Bảng kê bổ sung shot | /MES/Report/MESBKBoSungShot | — | report | POST /reports/documents | Hàm dự kiến | mesbkbosungshot | dmkh, dmvt, mes_oi_add_quantity |
| MES | Bảng kê chi tiết bỏ shot | /MES/Report/MESBKCTBoShot | — | report | POST /reports/documents | Hàm dự kiến | mesbkctboshot | dmkh, dmvt, mes_oi_bo_shot, mes_oi_material_history, sys_gridconfig |
| MES | Bảng kê thay đổi cavity | /MES/Report/MESBKTDCavity | — | report | POST /reports/documents | Hàm dự kiến | mesbktdcavity | dmvt, mes_oi_change_cativity, mes_oi_confirm, sys_gridconfig |
| MES | Danh sách tình trạng vận hành máy | /MES/ITG/DSTinhTrangMay | /ITG/DSTinhTrangMay | list | GET /machines/latest | API riêng | MachineStatus | mes_scheduling_output, mes_oi_confirm |
| MES | Báo cáo lỗi phát sinh từ phiếu yêu cầu | /MES/QC/Reports/QCBCLPSTPYC | /QC/Reports/QCBCLPSTPYC | report | POST /reports/documents | Hàm dự kiến | qcbclpstpyc | cttchhng, dmbp, dmkh, dmloi, phtchh, sys_dmmagd |
| MES | Báo cáo tỷ lệ lỗi nguyên vật liệu | /MES/QC/Report/QcBcTLLoiNVL | /QC/Report/QcBcTLLoiNVL | report | POST /reports/documents | Hàm dự kiến | qcbctlloinvl | ctiqc, dmvt, phiqc, qcdmchitieu |
| MES | Báo cáo tồn kho chưa được xử lý | /MES/QC/Reports/QCBCTKCDXL | /QC/Reports/QCBCTKCDXL | report | POST /reports/documents | Hàm dự kiến | qcbctkcdxl | cttchh, cttchhng, cttchhok, dmloi, phtchh, sys_dmmagd |
| MES | Báo cáo tuyển chọn hàng hóa | /MES/QC/Reports/QCBCTCHH | /QC/Reports/QCBCTCHH | report | POST /reports/documents | Hàm dự kiến | qcbctchh | cttchh, cttchhng, cttchhok, dmbp, dmkh, dmloi, phtchh, sys_dmmagd, sys_dmtt, sys_gridconfig |
| MES | Báo cáo tỷ lệ lỗi sản phẩm sản xuất | /MES/QC/Report/QcBcTLLoiTP | /QC/Report/QcBcTLLoiTP | report | POST /reports/documents | Hàm dự kiến | qcbctlloitp | ctpqc, dmvt, mflist_step, phpqc, qcdmchitieu |
| MES | Báo cáo tổng hợp số lượng mã lỗi sản phẩm theo tháng | /MES/QC/Reports/QCBCTHSLMLSPTT | /QC/Reports/QCBCTHSLMLSPTT | report | POST /reports/documents | Hàm dự kiến | qcbcthslmlsptt | cttchhng, dmloi, phtchh, sys_gridconfig |
| MES | Báo cáo tổng hợp lỗi sản phẩm sản xuất | /MES/QC/Report/QcBcTHLoiTP | /QC/Report/QcBcTHLoiTP | report | POST /reports/documents | Hàm dự kiến | qcbcthloitp | ctpqc, dmvt, mflist_step, phpqc, qcdmchitieu |
| MES | Báo cáo tổng hợp lỗi nguyên vật liệu | /MES/QC/Report/QcBcTHLoiNVL | /QC/Report/QcBcTHLoiNVL | report | POST /reports/documents | Hàm dự kiến | qcbcthloinvl | ctiqc, dmvt, phiqc, qcdmchitieu |
| MES | Bảng kê phiếu IQC, IPQC | /MES/QC/Report/QcBkIQCIPQC | /QC/Report/QcBkIQCIPQC | report | POST /reports/documents | Hàm dự kiến | qcbkiqcipqc | ctiqc, ctiqcloi, ctpqc, ctpqcloi, dmkh, dmloi, dmvt, intem_log, ph74, phiqc, phpqc, qcdmchitieu, qcdmvtct, sys_dmmagd, sys_dmtt, sys_gridconfig, sys_listoptions, sys_options, tmp_saveparam |
| MES | Bảng kê chi tiết lỗi của phiếu IQC, IPQC | /MES/QC/Report/QcBkctloi | /QC/Report/QcBkctloi | report | POST /reports/documents | Hàm dự kiến | qcbkctloi | ctiqc, ctiqcloi, ctpqc, ctpqcloi, dmkh, dmloi, dmvt, phiqc, phpqc, qcdmchitieu |
| MES | Bảng kê tem theo tình trạng phiếu tuyển chọn hàng hóa | /MES/QC/Report/QCBKTemTheoPhieuTCHH | /QC/Report/QCBKTemTheoPhieuTCHH | report | POST /reports/documents | Hàm dự kiến | qcbktemtheophieutchh | ct70, cttchh, cttchhct, cttchhng, cttchhok, cttchhsering, dmkh, dmvt, phtchh, sys_dmmagd, sys_dmtt, sys_gridconfig |
| MES | Bảng kê chi tiết bài kiểm tra theo mã hàng | /MES/QC/Report/BKCTQCDmvt | /QC/Report/BKCTQCDmvt | report | POST /reports/documents | Hàm dự kiến | bkctqcdmvt | dmvt, palletct, qcdmchitieu, qcdmvt, qcdmvtct, sys_listoptions |
| MES | Danh mục đơn vị đo lường | /MES/SO/List/QcDmDVDL | /SO/List/QcDmDVDL | list | GET /page | Có bảng | — | qcdmdvdl |
| MES | Danh mục chỉ tiêu kiểm tra | /MES/SO/List/QcDmChiTieu | /SO/List/QcDmChiTieu | list | GET /page | Có bảng | — | qcdmchitieu |
| MES | Danh mục bài kiểm tra | /MES/QC/QcDmNhChiTieu | /QC/QcDmNhChiTieu | list | GET /page | Có bảng | — | qcdmnhchitieu |
| MES | Khai báo bài kiểm tra theo mã hàng | /MES/QC/List/QcDmVt | /QC/List/QcDmVt | list | GET /page | Có bảng | — | qcdmvt |
| MES | Danh mục lỗi | /MES/QC/QcDmLoi | /QC/QcDmLoi | list | GET /page | Có bảng | — | dmloi |
| MES | Danh mục quản lý tài liệu APQP | /MES/QC/DMTaiLieuAPQP | /QC/DMTaiLieuAPQP | list | GET /page | Có bảng | — | dmtailieuapqp |
| MES | Danh mục nhóm lỗi | /MES/QC/QcDmNhLoi | /QC/QcDmNhLoi | list | GET /page | Có bảng | — | dmnhloi |
| MES | Danh mục khai báo chi phí | /MES/QC/DMChiPhi | /QC/DMChiPhi | list | GET /page | Có bảng | — | dmcp |
| MES | Danh mục dụng cụ đo | /MES/QC/DMDungCuDo | /QC/DMDungCuDo | list | GET /page | Có bảng | — | dmdungcudo |
| MES | Phiếu kiểm tra chất lượng IQC | /MES/QC/IQC | /QC/IQC | voucher | GET /page · GET /voucher | Có bảng | — | phiqc |
| MES | Phiếu tuyển chọn hàng hóa | /MES/QC/PSR | /QC/PSR | voucher | GET /page · GET /voucher | Có bảng | — | phtchh |
| MES | Phiếu theo dõi thông tin phản hồi chất lượng khách hàng | /MES/QC/QCC | /QC/QCC | voucher | GET /page · GET /voucher | Có bảng | — | phqcc |
| MES | Phiếu kiểm tra chất lượng IPQC | /MES/QC/PQC | /QC/PQC | voucher | GET /page · GET /voucher | Có bảng | — | phpqc |
| MES | OQC xác nhận chất lượng | /MES/QC/OQC | /QC/OQC | process | GET, POST /quality | API riêng | QualityWorkspace | intem_log |
| MES | Gia hạn hạn sử dụng | /MES/QC/GiaHanHSD | /QC/GiaHanHSD | process | GET, POST /quality | API riêng | QualityWorkspace | dmlo |
