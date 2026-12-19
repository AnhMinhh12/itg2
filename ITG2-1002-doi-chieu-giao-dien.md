# Kiểm tra giao diện ITG2 với cổng 1002

Metadata lấy từ SQLite cục bộ. Bảng ghi rõ từng mục đã quan sát trực tiếp trên cổng 1002.

## ERP

Có metadata SQLite cho 110/122 mục.

| Trang | Tuyến | SQLite | Đối chiếu trực tiếp |
|---|---|---|---|
| Dự báo tiêu thụ | `/MF/Lists/MfDmFc` | Có metadata | Đã đọc bảng chính trên 1002 · 15 cột cấu hình cục bộ |
| Phiếu báo giá | `/SO/SQ1` | Có metadata | Đã so thứ tự 13 cột nghiệp vụ trên bảng chính |
| Đơn hàng (Hợp đồng) | `/SO/SO1` | Có metadata | Đã so thứ tự 20 cột nghiệp vụ trên bảng chính |
| Lệnh giao hàng | `/SO/TO2` | Có metadata | Đã so thứ tự 16 cột nghiệp vụ trên bảng chính |
| Chỉ thị lô xuất hàng | `/SO/ChiThiLoXuat` | Có metadata | Đã đọc tiêu đề 2 bảng lệnh giao và lô xuất |
| Phiếu xuất kho bán hàng | `/SO/HDA` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Phiếu yêu cầu đổi, trả hàng bán | `/SO/RQ1` | Có metadata | Đã so thứ tự 14 cột nghiệp vụ trên bảng chính |
| Phiếu nhận hàng bán bị trả lại | `/SO/HDF` | Có metadata | Đã đọc bảng chính trên 1002 · 18 cột cấu hình cục bộ |
| Phiếu xuất kho giao hàng | `/SO/DX2` | Có metadata | Đã so thứ tự 19 cột nghiệp vụ trên bảng chính |
| Danh mục nhóm khách hàng | `/SO/List/DMNhomKH` | Có metadata | Đã đọc bảng chính trên 1002 · 11 cột cấu hình cục bộ |
| Danh mục khách hàng | `/SO/List/DMKhachHang` | Có metadata | Đã so thứ tự 38 cột nghiệp vụ trên bảng chính |
| Danh mục nhân viên | `/SO/List/DMNhanVien` | Có metadata | Đã đọc bảng chính trên 1002 · 8 cột cấu hình cục bộ |
| Danh mục thuế GTGT | `/SO/List/DMThueGTGT` | Có metadata | Đã đọc bảng chính trên 1002 · 9 cột cấu hình cục bộ |
| Danh mục thanh toán | `/SO/List/DMThanhToan` | Có metadata | Đã đọc bảng chính trên 1002 · 11 cột cấu hình cục bộ |
| Danh mục hình thức thanh toán | `/SO/List/DMHTTT` | Có metadata | Đã đọc bảng chính trên 1002 · 11 cột cấu hình cục bộ |
| Danh mục bảng giá | `/SO/List/DMBangGia` | Có metadata | Đã đọc bảng chính trên 1002 · 6 cột cấu hình cục bộ |
| Lịch sử thay đổi giá | `/SO/Report/SOBCLSGia` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Bảng kê phiếu xuất kho bán hàng | `/SO/Report/SOBKHoaDonBH` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Bảng kê giấy báo giá | `/SO/Report/SOBKBaoGia` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Bảng kê đơn hàng bán | `/SO/Report/SOBKDonHang` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Bảng kê lệnh giao hàng | `/SO/Report/SOBKLenhGiaoHang` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Bảng kê phiếu yêu cầu đổi trả hàng bán | `/SO/Report/SOBKYCDoiTra` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Bảng kê chi tiết hàng bán trả lại | `/SO/Report/SOBKCTHangTraLai` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Bảng kê dự báo tiêu thụ | `/SO/Report/SOBKDuBaoTieuThu` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Bảng kê import giá bán | `/SO/Report/SOBKImportGia` | Chưa có kết quả ánh xạ | 1002 trả về sys_404_request |
| Tổng hợp bán hàng | `/SO/Report/SOTH1` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Báo cáo bán hàng theo 2 chỉ tiêu | `/SO/Report/SOBC2ChiTieu` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Doanh số bán hàng theo khách hàng | `/SO/Report/SOBCDSTheoKH` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Báo cáo doanh số bán hàng theo nhóm hàng | `/SO/Report/SOBCDSTheoNhomVT` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Báo cáo quy trình bán hàng | `/SO/Report/SOBCQuyTrinhBH` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Báo cáo tổng hợp hàng bán bị trả lại | `/SO/Report/SOTongHopHangTraLai` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Báo cáo bán hàng CostDown | `/SO/Report/SOBCBHCostDown` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Báo cáo tiến độ giao hàng | `/SO/Report/SOBCTienDoGH` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Báo cáo phân tích theo thời gian | `/SO/Report/SOBCPTThoiGian` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Báo cáo tình trạng đổi trả hàng bán | `/SO/Report/SOBCTinhTrangDoiHang` | Có metadata | Đã mở trang lọc · cần kiểm tra bảng kết quả |
| Cập nhật báo giá NCC | `/PO/BG0` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Phiếu yêu cầu mua hàng | `/PO/PR0` | Có metadata | Đã đọc bảng chính trên 1002 · 10 cột cấu hình cục bộ |
| Đơn hàng mua | `/PO/PO1` | Có metadata | Đã đọc bảng chính trên 1002 · 19 cột cấu hình cục bộ |
| Phiếu yêu cầu nhập hàng | `/PO/YCN` | Có metadata | Đã đọc bảng chính trên 1002 · 13 cột cấu hình cục bộ |
| Phiếu nhập hàng | `/PO/PR1` | Có metadata | Đã đọc bảng chính trên 1002 · 17 cột cấu hình cục bộ |
| Phiếu yêu cầu xuất đổi, trả lại NCC | `/PO/RQ2` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Phiếu xuất trả lại NCC | `/PO/PXC` | Có metadata | Đã đọc bảng chính trên 1002 · 16 cột cấu hình cục bộ |
| Danh mục nhóm nhà cung cấp | `/PO/List/DMNhomNCC` | Có metadata | Đã đọc bảng chính trên 1002 · 11 cột cấu hình cục bộ |
| Danh mục nhà cung cấp | `/PO/List/DMNCC` | Có metadata | Đã đọc bảng chính trên 1002 · 42 cột cấu hình cục bộ |
| Danh mục chi phí | `/PO/List/DMCP` | Có metadata | Đã đọc bảng chính trên 1002 · 9 cột cấu hình cục bộ |
| Danh mục thuế nhập khẩu | `/PO/List/DMThueNK` | Có metadata | Đã đọc bảng chính trên 1002 · 6 cột cấu hình cục bộ |
| Danh mục xuất xứ | `/PO/List/DMQuocTich` | Có metadata | Đã đọc bảng chính trên 1002 · 10 cột cấu hình cục bộ |
| Danh mục loại chiết khấu | `/PO/List/DMLoaiCK` | Có metadata | Đã đọc bảng chính trên 1002 · 9 cột cấu hình cục bộ |
| Danh mục giá mua nhà cung cấp | `/PO/List/DMGiaMuaKH` | Có metadata | Đã đọc bảng chính trên 1002 · 12 cột cấu hình cục bộ |
| Danh mục điều kiện thương mại | `/PO/List/DMDKThuongMai` | Có metadata | Đã đọc bảng chính trên 1002 · 10 cột cấu hình cục bộ |
| Bảng kê phiếu yêu cầu mua hàng | `/PO/Report/POBKYCMua` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Bảng kê đơn hàng mua | `/PO/Report/POBKDonHang` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Bảng kê phiếu yêu cầu nhập hàng | `/PO/Report/POBkYcnhap` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Bảng kê phiếu nhập hàng | `/PO/Report/POBknhap` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Bảng kê hóa đơn mua hàng | `/PO/Report/POBKHoaDon` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Bảng kê phiếu yêu cầu đổi trả NCC | `/PO/Report/POBKYCDoiTra` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Bảng kê phiếu xuất trả lại NCC | `/PO/Report/POBKXuatTra` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Tổng hợp hàng nhập mua | `/PO/Report/POThNhap` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Báo cáo tình trạng đơn hàng mua | `/PO/Report/POStatus` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Tổng hợp hàng xuất trả lại NCC | `/PO/Report/POTHXuatTra` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Báo cáo lịch sử thay đổi giá NCC | `/PO/Report/POBCLSGia` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Doanh số mua hàng theo NCC | `/PO/Report/POBCDSMuaHangNCC` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Tồn kho và truy xuất lô MES | `/IN/MesInventory` | Chưa có kết quả ánh xạ | Mục vận hành cục bộ |
| Phiếu yêu cầu xuất kho | `/IN/DXV` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Phiếu xuất kho | `/IN/PXA` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Phiếu nhập kho | `/IN/PND` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Phiếu yêu cầu nhập kho | `/IN/DNV` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Phiếu xuất điều chuyển kho | `/IN/PXB` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Phiếu kiểm kê hàng hóa | `/IN/KK0` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Danh mục sản phẩm, vật tư | `/IN/List/DMVatTu` | Có metadata | Đã đọc bảng chính trên 1002 · 35 cột cấu hình cục bộ |
| Danh mục nhóm hàng vật tư | `/IN/List/DMNhomVT` | Có metadata | Đã đọc bảng chính trên 1002 · 10 cột cấu hình cục bộ |
| Danh mục kho hàng | `/IN/List/DMKhoHang` | Có metadata | Đã đọc bảng chính trên 1002 · 12 cột cấu hình cục bộ |
| Danh mục đơn vị tính | `/IN/List/DMDVT` | Có metadata | Đã đọc bảng chính trên 1002 · 10 cột cấu hình cục bộ |
| Danh mục quy đổi ĐVT | `/IN/List/DMQdDVT` | Có metadata | Đã đọc bảng chính trên 1002 · 6 cột cấu hình cục bộ |
| Danh mục vị trí kho hàng | `/IN/List/DMViTri` | Có metadata | Đã đọc bảng chính trên 1002 · 11 cột cấu hình cục bộ |
| Danh mục lô | `/IN/List/DMLo` | Có metadata | Đã đọc bảng chính trên 1002 · 7 cột cấu hình cục bộ |
| Bảng kê phiếu nhập kho | `/IN/Report/InBKNhap` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Bảng kê phiếu xuất kho | `/IN/Report/InBKXuat` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Bảng kê phiếu nhập, xuất điều chuyển | `/IN/Report/InBKNhapXuatDC` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Bảng kê nhập xuất theo lô | `/IN/Report/INBKNhapXuatTheoLo` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Bảng kê phiếu kiểm kê | `/IN/Report/INBKKiemKe` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Tổng hợp hàng nhập kho | `/IN/Report/InTHNhap` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Tổng hợp hàng xuất kho | `/IN/Report/InTHXuat` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Thẻ kho/Sổ chi tiết vật tư | `/IN/Report/InSO1` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Báo cáo tồn kho | `/IN/Report/InBCTonKho` | Có metadata | Đã ghi nhận bộ lọc và 7 cột mẫu in chỉ số lượng |
| Báo cáo tồn theo kho | `/IN/Report/InBCTonTheoKho` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Tổng hợp nhập xuất tồn | `/IN/Report/InBCTHNXT` | Có metadata | Đã đối chiếu bộ lọc, mẫu mặc định Tách số lượng kiểm kê và thứ tự 17 cột kể cả STT |
| Tổng hợp nhập xuất tồn theo lô | `/IN/Report/InBCTonTheoLo` | Có metadata | Đã đối chiếu bộ lọc và thứ tự 10 cột kể cả STT |
| Tổng hợp nhập xuất tồn theo vị trí | `/IN/Report/InBCTonTheoVitri` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Báo cáo tuổi hàng theo lô | `/IN/Report/INBCTuoiThoTheoLo` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Gợi ý lấy hàng theo lệnh giao(chưa chỉ thị) | `/IN/Report/INBCGoiYLayHang` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Gợi ý lấy hàng theo lệnh(đã chỉ thị) | `/IN/Report/INBCHangDaChiThi` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Báo cáo tồn lô theo vị trí tất các kho | `/IN/Report/INBCTonLoTheoViTriDemo` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Báo cáo cảnh báo hạn sử dụng | `/IN/Report/BCCanhBaoHSD` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Báo cáo tồn kho theo số khuôn | `/IN/Report/INBCTonKhoTheoSoKhuon` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Báo cáo so sánh tồn kho với trạng thái tem | `/IN/Report/INBCChenhLechKhoTem` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Báo cáo nhập xuất tồn theo mã chuẩn | `/IN/Report/InBCTonTheoMaChuan` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Báo cáo vị trí kho chưa có hàng | `/IN/Report/INBCViTriKhoTrong` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Trạng thái kho | `/IN/Report/INBCTrangThaiKho` | Chưa có kết quả ánh xạ | Đã mở trang trạng thái kho |
| In tem NVL | `/Handy/PrintQRCode/Materials` | Chưa có kết quả ánh xạ | Đã đọc tiêu đề bảng tem · chưa kiểm tra thao tác |
| In tem TP/BTP | `/Handy/PrintQRCode/Products` | Chưa có kết quả ánh xạ | Đã đọc tiêu đề bảng tem · chưa kiểm tra thao tác |
| In tem túi | `/Handy/PrintQRCode/Productss` | Chưa có kết quả ánh xạ | Đã đọc tiêu đề bảng tem · chưa kiểm tra thao tác |
| Tách thùng | `/Handy/PrintQRCode/SplitCarton` | Chưa có kết quả ánh xạ | Đã đọc tiêu đề bảng tem · chưa kiểm tra thao tác |
| Gộp thùng | `/Handy/PrintQRCode/MergeCartons` | Chưa có kết quả ánh xạ | Đã đọc tiêu đề bảng tem · chưa kiểm tra thao tác |
| Đóng pallet | `/Handy/PrintQRCode/Pallets` | Chưa có kết quả ánh xạ | Đã đọc tiêu đề bảng tem · chưa kiểm tra thao tác |
| Cập nhật thông tin tem thùng | `/Handy/PrintQRCode/UpdateTemLog` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Truy xuất Tách/Gộp thùng | `/Handy/PrintQRCode/CartonInfo` | Chưa có kết quả ánh xạ | Đã đọc tiêu đề bảng tem · chưa kiểm tra thao tác |
| Báo cáo tổng hợp nhập xuất theo serial tem thùng | `/Handy/PrintQRCode/BCNXTheoSerial` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Danh sách tem đang quét | `/Handy/PrintQRCode/ActivityStamp` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Cập nhật tem Pallet | `/Handy/PrintQRCode/UpdatePallet` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Danh sách lệnh đang quét | `/Handy/PrintQRCode/ActivityStampTO2` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Báo cáo tồn kho theo trạng thái tem | `/IN/Report/INBCTKTheoTTTem` | Có metadata | Đã đọc bộ lọc và nhãn mẫu in · cần kiểm tra bảng kết quả |
| Tính tồn kho tức thời | `/IN/List/INTonKhoTucThoi` | Chưa có kết quả ánh xạ | Đã xem biểu mẫu 3 trường và nút Thực hiện · chưa chạy trên nguồn |
| Báo cáo lịch sử thay đổi bom list | `/MF/Reports/MfBKHistoryBomChange` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo cấu trúc sản phẩm | `/MF/Reports/MfBcCauTrucSP` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Danh mục công đoạn sản xuất | `/MF/Lists/MfDmCongDoan` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Danh mục quy trình sản xuất | `/MF/Lists/MfListRouting` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Danh mục cấu trúc sản phẩm | `/MF/Lists/MfBOM` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Danh mục nhóm quy trình sản xuất | `/MES/Lists/MfListProcessGroup` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Khai báo quy trình sản xuất sản phẩm | `/MES/Lists/MfBomBop` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Danh mục quản lý tài liệu PPAP | `/QC/DMTaiLieuPPAP` | Có metadata | Đã đọc thứ tự cột bảng chính |
| Danh sách tài liệu | `/Document` | Chưa có kết quả ánh xạ | Đã mở trang tài liệu · chưa so chi tiết |

## MES

Có metadata SQLite cho 75/79 mục.

| Trang | Tuyến | SQLite | Đối chiếu trực tiếp |
|---|---|---|---|
| Danh mục máy | `/MES/Lists/MfListMachine` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Danh mục trạm | `/MES/Lists/MfListStation` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Danh mục nhóm dây chuyền sản xuất | `/MES/Lists/MfListLineGr` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Danh mục dây chuyền sản xuất | `/MES/Lists/MfListLine` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Danh mục khuôn | `/MES/Lists/ListDMKhuon` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Điều kiện ép | `/MES/Lists/DMDieuKienEp` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Danh mục nguyên nhân dừng máy | `/MES/Lists/MfListNNDungMay` | Có metadata | Đã đọc 9 cột nghiệp vụ |
| Danh mục nhóm nguyên nhân dừng máy | `/MES/Lists/DMNhomNNDungMay` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Chức năng lên khuôn | `/MES/Vouchers/CNKhuon` | Có metadata | Đã dựng màn hình vận hành lên khuôn (`MoldSetupWorkspace`) đọc/ghi `mes_oi_van_hanh_khuon` và lịch sử tạm dừng `mes_oi_van_hanh_khuon_pause` |
| Hồ sơ máy đúc | `/MES/Lists/DMMayDuc` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Hồ sơ khuôn | `/MES/Lists/DMHoSoKhuon` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Chức năng Setup, vận hành máy | `/MES/Vouchers/CNSetupMay` | Có metadata | Đã dựng màn hình Setup máy (`MoldSetupWorkspace`) gồm 9 cột NVL (`CNSetupMay`), 10 nhóm thông số điều kiện ép (`mes_oi_setup_may_ct`) và lịch sử tạm dừng (`mes_oi_setup_may_pause`) |
| Báo cáo thử khuôn | `/MES/Report/MESBCThuKhuon` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo thông tin sản phẩm theo hồ sơ khuôn | `/MES/Report/MESBCTTSPTHSK` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê lên khuôn | `/MES/Report/MESBKThayKhuon` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê setup, vận hành máy | `/MES/Report/MESBKSetup` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê phát sinh trong sản xuất | `/MES/Report/MESBKPhatSinh` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê điều kiện ép | `/MES/Report/MESBKDKep` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê các lần thay khuôn | `/MES/MF/Reports/BKCLTK` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Điều hành sản xuất | `/MES/Production` | Chưa có kết quả ánh xạ | Mục vận hành cục bộ |
| Lệnh sản xuất | `/MES/MF/PD1` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Lịch sản xuất (Import) | `/MES/WO2` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Quản lý trộn | `/MES/QLT` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Lệnh sản xuất (công đoạn trộn) | `/MES/MF/PD2` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Phân bổ thời gian dừng máy giữa 2 phiên làm việc | `/MES/PhanBoTGDung` | Có metadata | Đã hoàn thiện giao diện 2 bảng (`PhanBoTGDung` 12 cột + `PhanBoTGDungct` 8 cột) với tìm kiếm, tra cứu mã lỗi và lưu SQLite cục bộ |
| Báo cáo thu hồi NVL | `/MES/Report/MESBCThuHoiNVL` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo kết quả vận hành theo phiên làm việc | `/MES/Report/MESBCKQVHPLV` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo nhân sự vận hành theo phiên làm việc | `/MES/Report/MESBCNSVH` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo Tổng hợp hàng NG theo phiên làm việc | `/MES/Report/MESBCDangKyNGByIdOI` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo thời gian dừng chuyền theo từng phiên làm việc | `/MES/Report/MfBCTGDC` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo NVL sử dụng theo từng phiên làm việc | `/MES/Report/MfBCNVL` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo số shot bất thường | `/MES/Report/MESBCSoShotBatThuong` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo NVL sử dụng theo từng phiên làm việc (theo mã lô KH) | `/MES/Report/MfBCNVLByMaLoKH` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo version OI theo mã dây chuyền | `/MES/Report/MESBCVersionOI` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo OEE | `/MES/Report/MESBCOEE` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo tổng hợp lỗi dừng chuyền | `/MES/Reports/BCTHLDC` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo tổng kết hàng sản xuất | `/MES/Reports/BCTKHSX` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng thống kê chuẩn bị sản xuất | `/MES/Report/MESBKCBSX` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng thống kê cấp nguyên vật liệu | `/MES/Report/MESBKCapNVL` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê phân bổ thời gian dừng chuyền giữa các phiên làm việc | `/MES/Report/MESBKPhanBoTGDung` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê NG linh kiện | `/MES/Report/MESBKNGLinhKien` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng thống kê đăng ký NG trong sản xuất | `/MES/Report/MESBKDangKyNG` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê danh sách nhân viên đứng máy | `/MES/Report/BKDSNVDM` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê đóng thùng, đóng gói theo serial sản phẩm | `/MES/Report/MESBKDTDG` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê đóng gói, đóng thùng | `/MES/Report/BKDGDT` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê gộp, tách thùng | `/MES/Report/MESBKGopTachThung` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê Work Order | `/MES/Report/MESBKWO` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê đóng thùng theo nhân viên đứng máy | `/MES/Report/MESBKDongThung` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê bổ sung shot | `/MES/Report/MESBKBoSungShot` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê chi tiết bỏ shot | `/MES/Report/MESBKCTBoShot` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê thay đổi cavity | `/MES/Report/MESBKTDCavity` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Danh sách tình trạng vận hành máy | `/MES/ITG/DSTinhTrangMay` | Chưa có kết quả ánh xạ | Đã mở trang · bản cục bộ có mô phỏng |
| Báo cáo lỗi phát sinh từ phiếu yêu cầu | `/MES/QC/Reports/QCBCLPSTPYC` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo tỷ lệ lỗi nguyên vật liệu | `/MES/QC/Report/QcBcTLLoiNVL` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo tồn kho chưa được xử lý | `/MES/QC/Reports/QCBCTKCDXL` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo tuyển chọn hàng hóa | `/MES/QC/Reports/QCBCTCHH` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo tỷ lệ lỗi sản phẩm sản xuất | `/MES/QC/Report/QcBcTLLoiTP` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo tổng hợp số lượng mã lỗi sản phẩm theo tháng | `/MES/QC/Reports/QCBCTHSLMLSPTT` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo tổng hợp lỗi sản phẩm sản xuất | `/MES/QC/Report/QcBcTHLoiTP` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Báo cáo tổng hợp lỗi nguyên vật liệu | `/MES/QC/Report/QcBcTHLoiNVL` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê phiếu IQC, IPQC | `/MES/QC/Report/QcBkIQCIPQC` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê chi tiết lỗi của phiếu IQC, IPQC | `/MES/QC/Report/QcBkctloi` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê tem theo tình trạng phiếu tuyển chọn hàng hóa | `/MES/QC/Report/QCBKTemTheoPhieuTCHH` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Bảng kê chi tiết bài kiểm tra theo mã hàng | `/MES/QC/Report/BKCTQCDmvt` | Có metadata | Đã xem trang lọc · chưa so bảng kết quả |
| Danh mục đơn vị đo lường | `/MES/SO/List/QcDmDVDL` | Có metadata | Đã đọc 10 cột nghiệp vụ |
| Danh mục chỉ tiêu kiểm tra | `/MES/SO/List/QcDmChiTieu` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Danh mục bài kiểm tra | `/MES/QC/QcDmNhChiTieu` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Khai báo bài kiểm tra theo mã hàng | `/MES/QC/List/QcDmVt` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Danh mục lỗi | `/MES/QC/QcDmLoi` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Danh mục quản lý tài liệu APQP | `/MES/QC/DMTaiLieuAPQP` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Danh mục nhóm lỗi | `/MES/QC/QcDmNhLoi` | Có metadata | Đã đọc 10 cột nghiệp vụ |
| Danh mục khai báo chi phí | `/MES/QC/DMChiPhi` | Có metadata | 1002 trả về sys_404_request · ITG2 dùng danh mục cục bộ |
| Danh mục dụng cụ đo | `/MES/QC/DMDungCuDo` | Có metadata | Đã đọc 11 cột nghiệp vụ |
| Phiếu kiểm tra chất lượng IQC | `/MES/QC/IQC` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Phiếu tuyển chọn hàng hóa | `/MES/QC/PSR` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Phiếu theo dõi thông tin phản hồi chất lượng khách hàng | `/MES/QC/QCC` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| Phiếu kiểm tra chất lượng IPQC | `/MES/QC/PQC` | Có metadata | Đã đọc tiêu đề bảng chính · chưa so biểu mẫu phụ |
| OQC xác nhận chất lượng | `/MES/QC/OQC` | Chưa có kết quả ánh xạ | Đã đọc 12 trường và 15 cột |
| Gia hạn hạn sử dụng | `/MES/QC/GiaHanHSD` | Chưa có kết quả ánh xạ | Đã đọc 8 trường và 8 cột |

## Đối chiếu chi tiết chứng từ

Đã mở 25 biểu mẫu thêm mới và xem một phiếu kiểm kê có sẵn trên cổng 1002. Trong 63 tab đã mở, 59 bảng có tiêu đề đọc được, tổng cộng 700 cột nghiệp vụ tính theo từng bảng. Số cột loại trừ ô chọn, số dòng tự động và nút xóa. Các trường ẩn vẫn được giữ trong dữ liệu phiếu.

| Phiếu | Tab trên 1002 | Mã bảng | Số cột | Cột bắt buộc trên giao diện |
|---|---|---|---:|---|
| SQ1 | Tổng hợp | SQ1ct61 | 11 | Mã vật tư, ĐVT, Ngày BĐ |
| SQ1 | File báo giá | SQ1ct61file | 2 | — |
| SQ1 | BG chi tiết | SQ1ct61tg | 29 | Ngày BĐ, Ngày KT, Lý do thay đổi, SL SP/ tháng, LOT SX(PCS), Part no, Cavity, Giá part không KH khuôn(USD), Giá part KH khuôn(USD), Đơn vị tiền tệ, Giá đối chiếu KH |
| SQ1 | BG tổng quát | SQ1ct61tg_tq | 109 | Theo cấu hình `sys_gridconfig` (đã đưa vào kiểm thử) |
| SQ1 | BG chung | SQ1ct61tg_chung | 42 | Theo cấu hình `sys_gridconfig`, chuẩn hóa nhãn `Tổng giá thành` |
| SO1 | Tổng hợp | SO1ct64 | 24 | Mã vật tư, ĐVT, Số lượng |
| SO1 | Chi tiết lịch giao hàng | SO1ctkhgh | 13 | — |
| SO1 | Chiết khấu | SO1ctck20 | 6 | Mã loại Ck |
| TO2 | Tổng hợp | TO2ct96 | 16 | Mã vật tư, Mã kho q |
| TO2 | Chi tiết lịch giao hàng | TO2ctkhgh | 10 | Số lượng |
| TO2 | Chỉ thị lô xuất | TO2ct96lo | 7 | Mã vật tư, Mã lô, Số lượng |
| HDA | Chi tiết | HDAct81 | 29 | Mã vật tư, ĐVT, Mã kho, Số lượng |
| HDA | Tổng hợp | HDAct81th | 6 | — |
| HDA | Chiết khấu | HDActck20 | 5 | Mã loại CK |
| HDA | Vật tư đóng gói | HDAct81ccdc | 6 | Mã vật tư, Số lượng |
| DX2 | Chi tiết | HDAct81 | 29 | Mã vật tư, ĐVT, Mã kho, Số lượng |
| DX2 | Tổng hợp | HDAct81th | 6 | — |
| DX2 | Chiết khấu | HDActck20 | 5 | Mã loại CK |
| DX2 | Vật tư đóng gói | HDAct81ccdc | 6 | Mã vật tư, Số lượng |
| RQ1 | Chi tiết | RQ1ct66 | 18 | Mã vật tư, ĐVT, Số lượng |
| HDF | Chi tiết | HDFct76 | 26 | Mã vật tư, ĐVT, Mã kho, Số lượng |
| BG0 | Chi tiết | BG0ctbgncc | 14 | Mã VT, ĐVT, Số lượng, Giá mua, Ngày BĐ, Ngày KT |
| PR0 | Chi tiết | PR0ct91 | 16 | Mã VT, Ngày nhận hàng |
| PR0 | File đính kèm | PR0ct91file | 2 | — |
| PO1 | Tổng hợp | PO1ct94 | 24 | Mã VT, ĐVT (quy đổi), Số lượng (quy đổi) |
| PO1 | Lịch nhận hàng YC | PO1ctkhnh_po1 | 10 | Số lượng (quy đổi) |
| PO1 | Lịch nhận hàng TT | PO1ctkhnh | 8 | — |
| PO1 | Chi phí | PO1ctcp30 | 3 | Mã chi phí |
| PO1 | Chiết khấu | PO1ctck30 | 4 | Mã loại Ck |
| YCN | Chi tiết | YCNctycn | 15 | Mã hàng, ĐVT, Số lượng |
| PR1 | Chi tiết | PR1ct77 | 27 | Mã hàng, ĐVT, Mã kho, Số lượng |
| PR1 | Chi phí | PR1ctcp30 | 3 | Mã chi phí |
| PR1 | Chiết khấu | PR1ctck30 | 6 | Mã loại Ck |
| RQ2 | Chi tiết | RQ2ct67 | 23 | Mã Vt, ĐVT, Mã kho, Số lượng |
| PXC | Chi tiết | PXCct86 | 22 | Mã vật tư, ĐVT, Mã kho, Số lượng |
| PXC | Chiết khấu | PXCctck30 | 4 | Mã CK |
| DXV | Chi tiết | DXVctdxnvl | 10 | Mã VT, ĐVT, Mã kho q, Số lượng q |
| PXA | Chi tiết | PXAct84 | 16 | Mã VT, ĐVT, Mã kho, Số lượng |
| PND | Chi tiết | PNDct74 | 16 | Mã VT, ĐVT, Mã kho, Số lượng |
| DNV | Chi tiết | DNVctdnv | 10 | Mã VT, ĐVT, Số lượng |
| PXB | Chi tiết | PXBct85 | 12 | Mã VT, ĐVT, Số lượng |
| KK0 | Chi tiết | KK0ctkk | 7 | Mã VT |
| KK0 | Chi tiết thùng | KK0ctkkcarton | 6 | Mã VT, Mã VT (quy đổi), Mã VT (quy đổi) 2 |
| PD1 | Sản phẩm | PD1ctlsx | 10 | Mã sản phẩm, Số lượng |
| PD1 | Vật tư | PD1ctlsxvt | 10 | — |
| PD1 | Quy trình | PD1ctlsxqt | 7 | Mã sản phẩm, Mã công đoạn |
| PD2 | Sản phẩm | PD2ctlsxtron | 8 | Mã sản phẩm, Số lượng |
| IQC | Chi tiết | IQCctiqc | 37 | Kết quả |
| IQC | Danh sách lỗi | IQCctiqcloi | 4 | Mã lỗi, Mã chi tiêu |
| IQC | Tài liệu | Chưa đọc được tiêu đề lưới | — | — |
| PSR | Tổng hợp sản lượng | PSRcttchh | 6 | Mã vật tư |
| PSR | Chi tiết tuyển chọn | PSRcttchhct | 9 | — |
| PSR | Chi tiết tuyển chọn OK | PSRcttchhok | 10 | — |
| PSR | Tổng hợp tuyển chọn NG | PSRcttchhsering | 4 | — |
| PSR | Chi tiết tuyển chọn NG | PSRcttchhng | 7 | — |
| QCC | Chi tiết | QCCctqcc | 14 | Chuẩn hóa nhãn `Tên lỗi` và `Tổng NG` từ `sys_gridconfig` (đã đưa vào kiểm thử) |
| QCC | Xử lý tại khách hàng | QCCctqcckh | 8 | Phương án xử lý |
| QCC | Xử lý tại HTMP | QCCctqcchtmp | 9 | Phương án xử lý |
| QCC | Nguyên nhân, Đối sách | QCCctqccngds | 8 | — |
| QCC | Theo dõi 5 lot | QCCctqcctd | 5 | — |
| QCC | Tài liệu | Chưa đọc được tiêu đề lưới | — | — |
| PQC | Chi tiết | PQCctpqc | 38 | Kết quả |
| PQC | Danh sách lỗi | PQCctpqcloi | 4 | Mã lỗi, Mã chi tiêu |
| PQC | Danh sách lô SX | PQCctpqclo | 4 | — |
| PQC | Tài liệu | Chưa đọc được tiêu đề lưới | — | — |

Còn cần đối chiếu trực tiếp trên cổng 1002 (khi Chrome bật remote debugging) nội dung các tab Tài liệu (IQC/PQC/QCC), bố cục chi tiết bên trong hai biểu mẫu kỹ thuật CNKhuon và CNSetupMay, popup tra cứu, và bảng kết quả từng mẫu in của các báo cáo còn lại.

### Cập nhật giao diện lưới & biểu mẫu (18/12/2026)

- **Metadata lưới đầy đủ từ `sys_gridconfig` (`backend/src/localDb.js`):** Bổ sung `format`, `align` theo kiểu dữ liệu (`FORMAT_SL`, `FORMAT_TIEN`, `FORMAT_GIA`, `FORMAT_DATE_GRID`, `FORMAT_TIME`, `CHECKBOX`), `editable`, `frozen`, `footerTotal` và nhóm tiêu đề nhiều cấp (`groupHeader`). Bổ sung tự động ghép `ten_kh`, `ten_vt`, `ten_kho`, `ten_loi` từ các bảng danh mục SQLite cục bộ.
- **Chuẩn hóa hiển thị bảng (`src/components/erp/gridFormat.js`, `ErpSubpage.jsx`):** Định dạng ngày `DD/MM/YYYY` (ẩn ngày mặc định `1899-12-31` / `0000-12-31`), định dạng số kiểu Việt Nam, hiển thị checkbox thật cho cột `_yn`/`CHECKBOX`, cố định cột `frozen_yn = 1` khi cuộn ngang, dựng tiêu đề 2 tầng (`MESBKDKep` 6 nhóm tiêu đề, v.v.), và dòng tổng cộng (`<tfoot>`) cho lưới và báo cáo.
- **Biểu mẫu chứng từ & danh mục (`VoucherOverview.jsx`, `voucherLayouts.js`, `ErpSubpage.jsx`):** Hoàn thiện 3 bảng chi tiết `SQ1ct61tg_tq` (109 cột), `SQ1ct61tg_chung` (42 cột) và `QCCctqcc` (14 cột) — nâng tổng kiểm thử lên **62 bảng chi tiết (865 cột nghiệp vụ)**; hỗ trợ cột chỉ đọc, checkbox, date picker, tra cứu trực tiếp trong dòng chi tiết, cố định cột, tab Hóa đơn / Điều khoản thanh toán dùng đúng mã trường, tab Tài liệu có dung lượng/ngày/xóa dòng, và popup Thêm/Sửa danh mục có tra cứu, checkbox, ngày và dấu bắt buộc `*`.
- **Phân bổ thời gian dừng máy (`src/components/erp/StopLineAllocation.jsx`):** Dựng màn hình 2 lưới đúng cấu trúc `PhanBoTGDung` (12 cột) và `PhanBoTGDungct` (8 cột) kèm tự tính thời gian dừng, tra cứu nguyên nhân dừng máy (`dmnndungmay`) và lưu vào `mes_oi_allocation_stop_line`.
- **Biểu mẫu danh mục nhiều tab (`src/data/masterForms.js`):** Bổ sung form cấu trúc chuẩn cho tổng cộng **20 danh mục trọng điểm** (`DMVatTu`, `DMKhachHang`, `DMNCC`, `DMNhanVien`, `DMBangGia`, `DMGiaMuaKH`, `DMKhoHang`, `DMViTri`, `DMLo`, `MfBOM`, `MfListRouting`, `DMHoSoKhuon`, `DMDieuKienEp`, `MfListMachine`, `DMMayDuc`, `MfListLine`, `ListDMKhuon`, `QcDmChiTieu`, `DMDungCuDo`, `QcDmVt`).
- **Control ngày & Thanh công cụ chuẩn 3SERP (`DateInput.jsx`, `VoucherOverview.jsx`, `ErpSubpage.jsx`):**
  - Đồng bộ ô chọn ngày chuẩn 3SERP/Ace (`dd/MM/yyyy` + nút xóa `×` + nút lịch xám `#eee`) trên toàn bộ chứng từ, danh mục, báo cáo và các màn hình MES (`StopLineAllocation`, `MoldSetupWorkspace`).
  - Bổ sung thanh công cụ đầy đủ: **Sao chép phiếu/dòng** (`Copy`), **Duyệt / Hủy duyệt** (`CheckCircle2`) trên cả lưới và biểu mẫu chứng từ, và **Lấy dữ liệu tham chiếu** (`FileDown` — kéo dữ liệu từ `SQ1 → SO1 → TO2 → HDA/DX2 → HDF`, `PR0 → PO1 → PR1`, `DNV → PND`, `DXV → PXA`) đọc trực tiếp từ SQLite local.
- **Tem QR, thùng, pallet & Chỉ thị lô xuất (`src/components/erp/ProductionForm.jsx`):** Nâng cấp lưới nhập liệu từng dòng (thêm/xóa/sửa dòng trực tiếp), bổ sung tra cứu `Lookup` cho Mã VT / Khách hàng, đổ dữ liệu thực từ `ct96` / `ct96lo` cho **Chỉ thị lô xuất hàng** và đổ dòng kết quả truy xuất tem/pallet từ SQLite.
- **Báo cáo ERP & MES (`backend/src/localDb.js`, `src/data/localDocumentReports.js`, `ErpSubpage.jsx`):**
  - Đủ cấu hình cột cho **172/172 mẫu in** (đã vá mẫu `Hóa đơn bán hàng closing` của `SOTH1`).
  - Nạp danh sách chọn thật từ SQLite (`sys_status`, `sys_dmmagd`, `dmnt`, `dmca`, nhóm tổng hợp) cho các bộ lọc `options`/`chosen` của báo cáo.
  - Mở rộng truy vấn SQLite thật lên **100/100 báo cáo ERP/MES có metadata** (cộng báo cáo cấu trúc SP BOM = **101 báo cáo**): toàn bộ **100/100 truy vấn đã kiểm thử trả về dữ liệu thật**, có lọc ngày/mã, tự ghép tên KH/VT/Kho/Lỗi, phân trang, dòng tổng cộng và xuất CSV.
- **Đầu phiếu 3 cụm chuẩn 3SERP/3SMES cho toàn bộ 26 chứng từ (`src/data/voucherHeaders.js`, `VoucherOverview.jsx`):** Áp dụng bố cục đầu phiếu 3 cụm cột (Trái: Đối tượng/Kho/Khuôn · Giữa: Diễn giải/Tham chiếu/Kỹ thuật · Phải: Số CT/ĐVCS/Ngày lập/Ngày HT/Tỷ giá/Trạng thái dropdown) kèm thanh checkbox đặc thù cho tất cả 26 chứng từ ERP & MES (`SQ1`, `SO1`, `TO2`, `HDA`, `DX2`, `RQ1`, `HDF`, `BG0`, `PR0`, `PO1`, `YCN`, `PR1`, `RQ2`, `PXC`, `DXV`, `PXA`, `PND`, `DNV`, `PXB`, `KK0`, `PD1`, `PD2`, `IQC`, `PQC`, `PSR`, `QCC`).
- **Tình trạng vận hành máy (`src/components/erp/MachineStatus.jsx`):** Nối trực tiếp bảng `iot_data_state_machine_realtime_v2` (trạng thái Đang chạy / Lỗi / Không có tín hiệu) và `iot_data_production_realtime` (sản lượng máy) từ SQLite local thay cho trạng thái mô phỏng.
- **Lõi xử lý Backend ERP & Báo cáo tổng hợp (`backend/src/erpCore.js`, `localDb.js`, `server.js`, `DashboardLiveBar.jsx`):**
  - Tự sinh số chứng từ (`001-YYMM-XXXXXX`) và `stt_rec` cục bộ (`L...`), ghi dòng chi tiết thật xuống các bảng `ct*` (`ct74`, `ct84`, `ct64`, `ct81`, `ct94`, `ct77`, v.v.) song song với `_local_forms`.
  - Hạch toán sổ kho tự động (`_local_stock_ledger` + cập nhật `dmlo`) khi duyệt chứng từ (`POST /api/voucher/approve` hoặc lưu trạng thái `2`), có chặn xuất âm theo cờ `xuat_am_yn` của kho, chặn xuất lô/tem bị OQC đánh dấu `Không đạt`, hoàn tác sổ kho khi hủy duyệt hoặc xóa phiếu, và ghi nhật ký nghiệp vụ `_local_audit_log` (`GET /api/audit-log`).
  - Động cơ báo cáo tổng hợp SQLite thật cho **Tồn kho**, **Tồn theo kho**, **Tổng hợp Nhập–Xuất–Tồn (tách kiểm kê)**, **Thẻ kho**, **Doanh số theo KH**, **Doanh số mua theo NCC**, **OEE theo máy/SP** và API tổng hợp KPI thực cho Dashboard (`GET /api/dashboards/summary`).
- **Nghiệp vụ Xưởng MES, Tem QR & Đóng gói (`backend/src/packagingQc.js`, `ProductionForm.jsx`):**
  - Sinh seri tem chuẩn vào `intem_log` + tăng bộ đếm `dmvt_intem` (`POST /api/qr/generate`).
  - Xử lý giao dịch thật cho **Tách thùng** (`POST /api/carton/split`), **Gộp thùng** (`POST /api/carton/merge`), **Đóng pallet** (`POST /api/pallet/pack`) kèm lưu lịch sử phả hệ `_local_carton_history` và truy xuất qua `GET /api/carton`.
  - Đánh giá tự động kết quả đo QC OK/NG theo ngưỡng `min`/`max` từ `qcdmvtct` (`POST /api/qc/evaluate`) và bóc tách **BOM nhiều cấp** (chống vòng lặp, tối đa 8 cấp, nhân hệ số quy đổi `dmqddvt`, `GET /api/reports/bom-explosion`).
- **Xác thực & Phân quyền cục bộ (`backend/src/auth.js`, `LoginScreen.jsx`):**
  - Đăng nhập thật với băm mật khẩu `scrypt` (`_local_users`, `_local_sessions`, Bearer token), 3 tài khoản mẫu cục bộ (`IT.ERP` ADMIN, `QC.USER` QC, `SX.USER` OPERATOR, mật khẩu mặc định `123456`), hỗ trợ đổi mật khẩu, đăng xuất và ghi nhận vào `_local_audit_log`.
