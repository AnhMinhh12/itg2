# Kiểm tra giao diện sau sửa ngày 24/12/2026

Đối chiếu tiêu đề hiển thị của mẫu mặc định trên Edge, IT.ERP, cổng 1002 và 14173. Đã kiểm tra các bản build trong quá trình sửa, chạy lại những màn thay đổi và thử chuyển tab dữ liệu trên bản cuối. Không đối chiếu số liệu, nội dung phiếu, quyền, cột ẩn, mọi bộ lọc hoặc kích thước.

Trong 200 mục có 106 màn khớp tiêu đề trên lưới ứng dụng, 76 màn khớp ở chế độ chỉ xem cấu trúc và 18 mục thiếu tiêu đề nguồn để kết luận. Mẫu chỉ mô tả giao diện. Lỗi truy vấn HTTP 422 vẫn có thể xảy ra. Khi nguồn dữ liệu có cấu trúc khác, nút Xem dữ liệu chi tiết mở bảng gốc của bản nội bộ. Báo cáo BOM chỉ có dữ liệu cấp trực tiếp. Cột chưa có trường tương ứng để trống.

Đã bỏ qua phần lặp của vùng cố định trong Danh mục nhà cung cấp và Danh mục lô, dòng bộ lọc All True False trong Danh mục vật tư. Hai lối tắt nội bộ /IN/MesInventory và /MES/Production vẫn truy cập qua địa chỉ trực tiếp.

|Ứng dụng|Mục|Đường dẫn|Kết quả|Tiêu đề chính / nội bộ|
|---|---|---|---|---|
|ERP|Dự báo tiêu thụ|`/MF/Lists/MfDmFc`|Khớp trên lưới|17 / 17|
| | | | |# · □ · Mã ĐVCS · Mã khách hàng · Tên khách hàng · Loại dự báo · Kỳ dự báo · Ngày bắt đầu · Ngày kết thúc · Tổng số lượng · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Phiếu báo giá|`/SO/SQ1`|Khớp trên lưới|15 / 15|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Mã khách hàng · Tên giao dịch · Tên khách hàng · Địa chỉ · Người liên lạc · Điện thoại · Diễn giải · Mã NT · Tỷ giá|
|ERP|Đơn hàng (Hợp đồng)|`/SO/SO1`|Khớp trên lưới|22 / 22|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Số PO KH · Mã khách hàng · Tên khách hàng · Địa chỉ · Người liên lạc · Điện thoại · Nhân viên · Diễn giải · Mã NT · Tỷ giá · Tổng số lượng · Tổng tiền · Thuế · Chiết khấu · Thanh toán|
|ERP|Lệnh giao hàng|`/SO/TO2`|Khớp trên lưới|18 / 18|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Ngày GH · Giờ GH · Tên giao dịch · Mã khách hàng · Tên khách hàng · Địa chỉ · Người liên lạc · Điện thoại · Diễn giải · Mã NT · Tỷ giá · Tổng số lượng|
|ERP|Chỉ thị lô xuất hàng|`/SO/ChiThiLoXuat`|Khớp trên lưới|12 / 12|
| | | | |□ · STT · Ngày CT · Mã vật tư · Tên vật tư · ĐVT · Mã kho · Số lượng · SL đã chỉ thị lô · SL còn lại · Ngày GH · Giờ GH<br># · □ · Mã vật tư · Mã lô * · Tồn · Số lượng * · Ngày nhập|
|ERP|Phiếu xuất kho bán hàng|`/SO/HDA`|Khớp trên lưới|22 / 22|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Mã khách hàng · Tên khách hàng · Địa chỉ · Người liên lạc · Điện thoại · Nhân viên · Số lệnh giao hàng · Diễn giải · Mã NT · Tỷ giá · Tổng số lượng · Tổng tiền · Chiết khấu · Thuế · Thanh toán|
|ERP|Phiếu yêu cầu đổi, trả hàng bán|`/SO/RQ1`|Khớp trên lưới|16 / 16|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Mã khách hàng · Tên khách hàng · Người liên lạc · Mã NT · Tỷ giá · Tổng số lượng · Tổng tiền · Chiết khấu · Thanh toán|
|ERP|Phiếu nhận hàng bán bị trả lại|`/SO/HDF`|Khớp trên lưới|20 / 20|
| | | | |# · □ · Trạng thái · Số CT · Ngày CT · Mã giao dịch · Tên giao dịch · Mã khách hàng · Tên khách hàng · Địa chỉ · Người liên lạc · Điện thoại · Diễn giải · Mã NT · Tỷ giá · Tổng số lượng · Tổng tiền · Chiết khấu · Thuế · Tổng thanh toán|
|ERP|Phiếu xuất kho giao hàng|`/SO/DX2`|Khớp trên lưới|21 / 21|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Mã khách hàng · Tên khách hàng · Địa chỉ · Người liên lạc · Điện thoại · Nhân viên · Diễn giải · Mã NT · Tỷ giá · Tổng số lượng · Tổng tiền · Chiết khấu · Thuế · Thanh toán|
|ERP|Danh mục nhóm khách hàng|`/SO/List/DMNhomKH`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Cấp nhóm · Mã nhóm · Tên nhóm · Tên nhóm 2 · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Danh mục khách hàng|`/SO/List/DMKhachHang`|Khớp trên lưới|40 / 40|
| | | | |# · □ · Mã khách hàng · Tên khách hàng · Tên khách hàng 2 · Tên viết tắt · Mã HTMP · Người liên hệ · Điện thoại · Email · Địa chỉ · Tỉnh · Huyện · Nhân viên phụ trách · Nhóm KH 1 · Nhóm KH 2 · Nhóm KH 3 · Nhóm KH 4 · Nhóm KH 5 · Danh sách ĐVCS áp dụng · Danh sách tài khoản công nợ · Mã ngoại tệ · Tài khoản mặc định · Hạn mức công nợ cho phép · Tên công ty · Địa chỉ · Người đại diện · Mã số thuế · Khách hàng · Nhà cung cấp · Mã thanh toán · Loại thanh toán · Mã điều kiện thương mại · Nhân viên quản lý · Hình thức vận chuyển · Cách lấy giá · Tài khoản ngân hàng · Tên tài khoản · Mã ngân hàng · Trạng thái|
|ERP|Danh mục nhân viên|`/SO/List/DMNhanVien`|Khớp trên lưới|10 / 10|
| | | | |# · □ · Mã nhân viên · Tên nhân viên · Điện thoại · Địa chỉ · Mã số thuế · Khách hàng · Nhân viên · Trạng thái|
|ERP|Danh mục thuế GTGT|`/SO/List/DMThueGTGT`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Mã thuế · Tên thuế · Tên thuế 2 · Thuế suất · TK thuế đầu ra · TK thuế đầu ra được giảm trừ · TK thuế đầu vào được giảm trừ · TK thuế đầu vào · Trạng thái|
|ERP|Danh mục thanh toán|`/SO/List/DMThanhToan`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Mã thanh toán · Tên thanh toán · Tên thanh toán 2 · Hạn TT · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Danh mục hình thức thanh toán|`/SO/List/DMHTTT`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Mã hình thức TT · Tên hình thức TT · Tên hình thức TT 2 · Ghi chú · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Danh mục bảng giá|`/SO/List/DMBangGia`|Khớp trên lưới|8 / 8|
| | | | |# · □ · Mã ĐVCS · Mã bảng giá · Tên bảng giá · Loại bán · Loại bảng giá · Trạng thái|
|ERP|Lịch sử thay đổi giá|`/SO/Report/SOBCLSGia`|Khớp trên lưới|13 / 13|
| | | | |# · STT · Mã vật tư · Tên VT · ĐVT · Mã NT · Số lượng tối thiếu · Mã KH · Nhóm KH 1 · Nhóm KH 2 · Nhóm KH 3 · Nhóm KH 4 · Nhóm KH 5|
|ERP|Bảng kê phiếu xuất kho bán hàng|`/SO/Report/SOBKHoaDonBH`|Khớp mẫu xem trước|24 / 24|
| | | | |STT · Ngày hạch toán · Ngày · Số chứng từ · Tên giao dịch · Số PO · Mã NT · Mã KH · Tên KH · Mã hàng · Tên hàng · ĐVT · Số lượng · Kho hàng · Diễn giải · Ghi chú · Nguồn gốc tạo phiếu(0-Web, 1-Handy, 2-OI) · Trạng thái · Ngày tạo · Giờ tạo · Người tạo · Người sửa · Giờ sửa · Người sửa|
|ERP|Bảng kê giấy báo giá|`/SO/Report/SOBKBaoGia`|Khớp mẫu xem trước|24 / 24|
| | | | |STT · Ngày · Mã ĐVCS · Số CT · Mã vật tư · Tên vật tư · ĐVT · Mã NT · Hàng KM · Số lượng · MOQ tháng · Cavity · Weight · Material cost · Processing cost · Packing · Transport · O/H · Secondary material · Secondary processing · Adjust price · Mold unit price · Giá báo KH · Trạng thái|
|ERP|Bảng kê đơn hàng bán|`/SO/Report/SOBKDonHang`|Khớp mẫu xem trước|24 / 24|
| | | | |STT · Ngày · Mã ĐVCS · Số CT · Số PO KH · Mã vật tư · Tên vật tư · ĐVT · Mã kho · Hàng KM · Ngày YC giao hàng · Ngày giao hàng · Số lượng revise · Số lượng giao hàng · Số lượng giao hàng chi tiết · Giá chuẩn · Giá bán · Giá chênh lệch · Tiền bán · Tiền CK · Thuế · Tổng thanh toán · Diễn giải · Trạng thái|
|ERP|Bảng kê lệnh giao hàng|`/SO/Report/SOBKLenhGiaoHang`|Khớp mẫu xem trước|25 / 25|
| | | | |STT · Số CT · Ngày CT · Mã khách hàng · Tên khách hàng · Ngày GH · Giờ giao · Ngày giao thực tế · Mã vật tư · Tên vật tư · ĐVT · Mã kho · Số lượng · Mã lô · SL đã chỉ thị lô · Số lượng còn lại · Diễn giải · Ghi chú · Trạng thái · Ngày tạo · Giờ tạo · Người tạo · Ngày sửa · Giờ sửa · Người sửa|
|ERP|Bảng kê phiếu yêu cầu đổi trả hàng bán|`/SO/Report/SOBKYCDoiTra`|Khớp mẫu xem trước|21 / 21|
| | | | |STT · Ngày hạch toán · Ngày CT · Số CT · Mã KH · Tên khách hàng · Mã vật tư · Tên vật tư · ĐVT · Mã kho · Số lượng · Ngày nhận hàng · Diễn giải · Ghi chú · Trạng thái · Ngày tạo · Giờ tạo · Người tạo · Ngày sửa · Giờ sửa · Người sửa|
|ERP|Bảng kê chi tiết hàng bán trả lại|`/SO/Report/SOBKCTHangTraLai`|Khớp mẫu xem trước|20 / 20|
| | | | |STT · Mã ĐVCS · Ngày CT · Số CT · Mã KH · Tên khách hàng · Mã vật tư · Tên vật tư · ĐVT · Mã kho · Số lượng · Giá · Tiền · Thuế · Chiết khấu · Phải thu · Giá vốn · Tiền vốn · Mã NVBH · Trạng thái|
|ERP|Bảng kê dự báo tiêu thụ|`/SO/Report/SOBKDuBaoTieuThu`|Khớp mẫu xem trước|14 / 14|
| | | | |STT · Ngày chứng từ · Mã FC · Mã khách hàng · Mã sản phẩm · Ngày nhu cầu · Số lượng · Loại dự báo · Ngày BĐ · Ngày KT · Ngày tạo · Người tạo · Ngày sửa · Người sửa|
|ERP|Bảng kê import giá bán|`/SO/Report/SOBKImportGia`|Thiếu tiêu đề nguồn|— / —|
|ERP|Tổng hợp bán hàng|`/SO/Report/SOTH1`|Khớp mẫu xem trước|10 / 10|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Số lượng · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5|
|ERP|Báo cáo bán hàng theo 2 chỉ tiêu|`/SO/Report/SOBC2ChiTieu`|Khớp mẫu xem trước|12 / 12|
| | | | |STT · Mã · Tên · Số lượng · Giá bán · Tiền · Thuế · Chiết khấu · Tiền phải thu · Giá vốn · Tiền vốn · Tiền lãi|
|ERP|Doanh số bán hàng theo khách hàng|`/SO/Report/SOBCDSTheoKH`|Khớp mẫu xem trước|4 / 4|
| | | | |# · Mã vật tư · Tên VT · 12/2026<br>Số lượng · Doanh số|
|ERP|Báo cáo doanh số bán hàng theo nhóm hàng|`/SO/Report/SOBCDSTheoNhomVT`|Khớp mẫu xem trước|4 / 4|
| | | | |# · Mã vật tư · Tên VT · 12/2026<br>Số lượng · Doanh số|
|ERP|Báo cáo quy trình bán hàng|`/SO/Report/SOBCQuyTrinhBH`|Khớp mẫu xem trước|4 / 4|
| | | | |STT · Đơn hàng · Lệnh giao hàng · Phiếu xuất kho bán hàng<br>Ngày CT · Số CT · Loại ĐH · Trạng thái · Mã KH · Tên khách hàng · Mã vật tư · Tên VT · Số lượng · Ngày lập phiếu · Số phiếu · SL đã làm lệnh · SL còn lại · Ngày xuất · Số phiếu · SL đã xuất · SL còn lại|
|ERP|Báo cáo tổng hợp hàng bán bị trả lại|`/SO/Report/SOTongHopHangTraLai`|Khớp mẫu xem trước|5 / 5|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Số lượng|
|ERP|Báo cáo bán hàng CostDown|`/SO/Report/SOBCBHCostDown`|Khớp mẫu xem trước|105 / 105|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Doanh thu T12/2025 · Số lượng T12/2025 · Giá bán T12/2025 · Giá vốn T12/2025 · Doanh thu T1 · Số lượng T1 · Đơn giá T1 · Giá vốn T1 · Doanh thu T2 · Số lượng T2 · Đơn giá T2 · Giá vốn T2 · Doanh thu T3 · Số lượng T3 · Đơn giá T3 · Giá vốn T3 · Doanh thu T4 · Số lượng T4 · Đơn giá T4 · Giá vốn T4 · Doanh thu T5 · Số lượng T5 · Đơn giá T5 · Giá vốn T5 · Doanh thu T6 · Số lượng T6 · Đơn giá T6 · Giá vốn T6 · Doanh thu T7 · Đơn giá T7 · Số lượng T7 · Giá vốn T7 · Doanh thu T8 · Số lượng T8 · Đơn giá T8 · Giá vốn T8 · Doanh thu T9 · Số lượng T9 · Đơn giá T9 · Giá vốn T9 · Doanh thu T10 · Số lượng T10 · Đơn giá T10 · Giá vốn T10 · Doanh thu T11 · Số lượng T11 · Đơn giá T11 · Giá vốn T11 · Doanh thu T12 · Số lượng T12 · Đơn giá T12 · Giá vốn T12 · Giá trị costdown T1 · Đơn giá costdown T1 · Tỷ lệ costdown T1 · Giá vốn costdown T1 · Giá trị costdown T2 · Đơn giá costdown T2 · Tỷ lệ costdown T2 · Giá vốn costdown T2 · Giá trị costdown T3 · Đơn giá costdown T3 · Tỷ lệ costdown T3 · Giá vốn costdown T3 · Giá trị costdown T4 · Đơn giá costdown T4 · Tỷ lệ costdown T4 · Giá vốn costdown T4 · Giá trị costdown T5 · Đơn giá costdown T5 · Tỷ lệ costdown T5 · Giá vốn costdown T5 · Giá trị costdown T6 · Đơn giá costdown T6 · Tỷ lệ costdown T6 · Giá vốn costdown T6 · Giá trị costdown T7 · Đơn giá costdown T7 · Tỷ lệ costdown T7 · Giá vốn costdown T7 · Giá trị costdown T8 · Đơn giá costdown T8 · Tỷ lệ costdown T8 · Giá vốn costdown T8 · Giá trị costdown T9 · Đơn giá costdown T9 · Tỷ lệ costdown T9 · Giá vốn costdown T9 · Giá trị costdown T10 · Đơn giá costdown T10 · Tỷ lệ costdown T10 · Giá vốn costdown T10 · Giá trị costdown T11 · Đơn giá costdown T11 · Tỷ lệ costdown T11 · Giá vốn costdown T11 · Giá trị costdown T12 · Đơn giá costdown T12 · Tỷ lệ costdown T12 · Giá vốn costdown T12 · Giá trị costdown tổng|
|ERP|Báo cáo tiến độ giao hàng|`/SO/Report/SOBCTienDoGH`|Khớp mẫu xem trước|22 / 22|
| | | | |STT · Ngày CT · Số CT · Trạng thái · Số PO KH · Ngày HĐ · Số HĐ · Số PO GH · Mã vật tư · Tên VT · Số lượng revise · Số lượng đơn hàng · Số lượng lên lệnh · Số lượng chưa lệnh · Số lượng đã giao · SL đóng · Số lượng còn lại · Giá bán · Tiền bán · Ngày GH kế hoạch · Ngày GH thực tế · Tình trạng đơn hàng|
|ERP|Báo cáo phân tích theo thời gian|`/SO/Report/SOBCPTThoiGian`|Khớp mẫu xem trước|5 / 5|
| | | | |# · Mã vật tư · Tên VT · ĐVT · Kỳ 1<br>Số lượng · Doanh thu|
|ERP|Báo cáo tình trạng đổi trả hàng bán|`/SO/Report/SOBCTinhTrangDoiHang`|Khớp mẫu xem trước|14 / 14|
| | | | |STT · Số CT · Ngày CT · Loại yêu cầu · Mã khách hàng · Tên khách hàng · Mã vật tư · Tên vật tư · ĐVT · SL yêu cầu · Số PO · Số phiếu xuất kho bán hàng · SL đã nhận trả · SL đã xuất bù|
|ERP|Cập nhật báo giá NCC|`/PO/BG0`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Mã nhà cung cấp · Tên nhà cung cấp · Liên hệ · Điện thoại · Địa chỉ · Diễn giải|
|ERP|Phiếu yêu cầu mua hàng|`/PO/PR0`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Giao dịch · Mã Nhân viên · Tên nhân viên · Tên bộ phận · Mức độ · Diễn giải · Tổng số lượng|
|ERP|Đơn hàng mua|`/PO/PO1`|Khớp trên lưới|21 / 21|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Mã NCC · Tên NCC · Người liên lạc · Điện thoại · Địa chỉ · Bộ phận · Người phụ trách · Diễn giải · Mã NT · Tỷ giá · Tổng số lượng · Tổng tiền · Thuế · Thanh toán|
|ERP|Phiếu yêu cầu nhập hàng|`/PO/YCN`|Khớp trên lưới|15 / 15|
| | | | |# · □ · Trạng thái · Ngày CT · Ngày nhận hàng · Số CT · Mã giao dịch · Tên giao dịch · Tên NCC · Người giao hàng · Địa chỉ · Diễn giải · Mã NT · Tỷ giá · Tổng số lượng|
|ERP|Phiếu nhập hàng|`/PO/PR1`|Khớp trên lưới|19 / 19|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Ngày HĐ · Số HĐ · Mã giao dịch · Tên giao dịch · Tên NCC · Người giao hàng · Địa chỉ · Diễn giải · Mã NT · Tỷ giá · Tổng số lượng · Tổng tiền · Thuế · Thanh toán|
|ERP|Phiếu yêu cầu xuất đổi, trả lại NCC|`/PO/RQ2`|Khớp trên lưới|22 / 22|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Mã NCC · Tên NCC · Người liên lạc · Điện thoại · Địa chỉ · Mã NVYC · Tên NVYC · Diễn giải · Mã NT · Tỷ giá · Tổng số lượng · Tổng tiền · Thuế · Chiết khấu · Thanh toán|
|ERP|Phiếu xuất trả lại NCC|`/PO/PXC`|Khớp trên lưới|18 / 18|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Mã NCC · Tên NCC · Người liên lạc · Điện thoại · Địa chỉ · Diễn giải · Mã NT · Tỷ giá · Tổng số lượng · Thuế · Thanh toán|
|ERP|Danh mục nhóm nhà cung cấp|`/PO/List/DMNhomNCC`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Cấp nhóm · Mã nhóm · Tên nhóm · Tên nhóm 2 · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Danh mục nhà cung cấp|`/PO/List/DMNCC`|Khớp trên lưới|44 / 44|
| | | | |# · □ · Mã nhà cung cấp · Tên nhà cung cấp · Tên khách hàng 2 · Tên viết tắt · Người liên hệ · Điện thoại · Email · Địa chỉ · Tỉnh · Huyện · Nhân viên phụ trách · Nhóm KH 1 · Nhóm KH 2 · Nhóm KH 3 · Nhóm KH 4 · Nhóm KH 5 · ĐVCS áp dụng · Mã ngoại tệ · Tài khoản mặc định · Tài khoản ngân hàng · Chủ tài khoản · Ngân hàng - chi nhánh · Swift code · Mã thanh toán · Loại thanh toán · Mã ĐK thương mại · Nhân viên quản lý · Hình thức vận chuyển · Tên công ty · Địa chỉ · Mã số thuế · Người đại diện · Danh sách tài khoản công nợ · Hạn mức công nợ cho phép · dc_ngan_hang · fax · website · ghi_chu · Ngân hàng · ma_bp · ma_htmp · Trạng thái|
|ERP|Danh mục chi phí|`/PO/List/DMCP`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Mã chi phí · Tên chi phí · Tên chi phí 2 · Loại chi phí · Loại phân bổ · Nhóm chi phí 1 · Nhóm chi phí 2 · Nhóm chi phí 3 · Trạng thái|
|ERP|Danh mục thuế nhập khẩu|`/PO/List/DMThueNK`|Khớp trên lưới|8 / 8|
| | | | |# · □ · Mã thuế NK · Tên thuế nhập khẩu · Tên thuế nhập khẩu 2 · % Thuế NK · Tài khoản thuế NK · Trạng thái|
|ERP|Danh mục xuất xứ|`/PO/List/DMQuocTich`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Mã xuất xứ · Tên xuất xứ · Tên xuất xứ 2 · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Danh mục loại chiết khấu|`/PO/List/DMLoaiCK`|Thiếu tiêu đề nguồn|— / —|
|ERP|Danh mục giá mua nhà cung cấp|`/PO/List/DMGiaMuaKH`|Khớp trên lưới|14 / 14|
| | | | |# · □ · Mã nhà cung cấp · Tên nhà cung cấp · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa · Người duyệt · Ngày duyệt · Giờ duyệt|
|ERP|Danh mục điều kiện thương mại|`/PO/List/DMDKThuongMai`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Mã ĐK thương mại · Tên ĐK thương mại · Tên ĐK thương mại 2 · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Bảng kê phiếu yêu cầu mua hàng|`/PO/Report/POBKYCMua`|Khớp mẫu xem trước|31 / 31|
| | | | |STT · Ngày CT · Số CT · Mã bộ phận · Tên bộ phận · Mã vật tư · Tên vật tư · ĐVT đặt hàng · Số lượng YC đặt hàng · Số lượng đã đặt · Số lượng nhập · Số lượng đóng · Số lượng còn lại · Ngày nhận hàng · Ngày về tiêu chuẩn · Số ngày chênh lệch · Tên NCC · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7 · Mô tả/Quy cách · Mục đích sử dụng · Mã kho nhập · Loại hình · Diễn giải · Người tạo · Trạng thái|
|ERP|Bảng kê đơn hàng mua|`/PO/Report/POBKDonHang`|Khớp mẫu xem trước|19 / 19|
| | | | |STT · Ngày CT · Số CT · Mã vật tư · Tên vật tư · ĐVT · Mã kho nhập · Số lượng · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7 · Loại hình · Diễn giải · Người tạo · Trạng thái|
|ERP|Bảng kê phiếu yêu cầu nhập hàng|`/PO/Report/POBkYcnhap`|Khớp mẫu xem trước|23 / 23|
| | | | |STT · Ngày CT · Ngày nhận hàng · Số CT · Số đơn hàng · Số phiếu yêu cầu mua · Mã vật tư · Tên vật tư · ĐVT · Mã kho nhập · Số lượng · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7 · Diễn giải · Mã bộ phận · Tên bộ phận · User tạo PO · Trạng thái|
|ERP|Bảng kê phiếu nhập hàng|`/PO/Report/POBknhap`|Khớp mẫu xem trước|33 / 33|
| | | | |STT · Ngày CT · Số CT · Số đơn hàng · Số phiếu yêu cầu · Mã vật tư · Tên vật tư · ĐVT · Mã kho nhập · Số lượng · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7 · Dạng NX · Mã vụ việc · Tên vụ việc · Diễn giải · Mã phí · Tên phí · Mã bộ phận · Tên BP · User tạo PO · Trạng thái · Tên người tạo · Ngày tạo · Giờ tạo · Tên người sửa · Ngày sửa · Giờ sửa|
|ERP|Bảng kê hóa đơn mua hàng|`/PO/Report/POBKHoaDon`|Khớp mẫu xem trước|26 / 26|
| | | | |STT · Ngày CT · Số CT · Số HĐ VAT · Ngày HĐ VAT · Tình trạng HĐ · Mã hàng · Tên hàng · ĐVT · Kho hàng · Hàng KM · Số lượng · Giá mua · Tiền mua · Chiết khấu · Thuế · Thuế NK · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7 · Tổng thanh toán · Trạng thái|
|ERP|Bảng kê phiếu yêu cầu đổi trả NCC|`/PO/Report/POBKYCDoiTra`|Khớp mẫu xem trước|18 / 18|
| | | | |STT · Ngày CT · Số CT · Mã vật tư · Tên vật tư · ĐVT · Số lượng · Mã kho nhập · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7 · Diễn giải · Người tạo · Trạng thái|
|ERP|Bảng kê phiếu xuất trả lại NCC|`/PO/Report/POBKXuatTra`|Khớp mẫu xem trước|22 / 22|
| | | | |STT · Ngày CT · Số CT · Mã vật tư · Tên vật tư · ĐVT · Số lượng xuất · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7 · Dạng NX · Mã kho · Mã vụ việc · Số phiếu YC · Số ĐH · TK tạo ĐH · Mã CT · Trạng thái|
|ERP|Tổng hợp hàng nhập mua|`/PO/Report/POThNhap`|Khớp mẫu xem trước|12 / 12|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Số lượng · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7|
|ERP|Báo cáo tình trạng đơn hàng mua|`/PO/Report/POStatus`|Khớp mẫu xem trước|33 / 33|
| | | | |STT · Ngày CT · Số CT · Trạng thái · Tình trạng · Số chứng từ gốc · Số phiếu YC · Mã NCC · Tên NCC · Mã vật tư · Tên vật tư · Loại hình · ĐVT · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7 · Số lượng · Ngày nhận hàng KH · Ngày nhận hàng thực · Nhanh(chậm) · Tình trạng đơn hàng · Số CT nhập · SL nhập · SL đóng · Còn lại · Ngày CT HĐ · Số CT HĐ · SL hóa đơn · Còn lại|
|ERP|Tổng hợp hàng xuất trả lại NCC|`/PO/Report/POTHXuatTra`|Khớp mẫu xem trước|12 / 12|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Số lượng · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7|
|ERP|Báo cáo lịch sử thay đổi giá NCC|`/PO/Report/POBCLSGia`|Khớp mẫu xem trước|17 / 17|
| | | | |Mã vật tư · Tên vật tư · Grade · Gốc nhựa · Tên màu · Maker · Xuất xứ · Chống cháy · Brom · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7 · ĐVT|
|ERP|Doanh số mua hàng theo NCC|`/PO/Report/POBCDSMuaHangNCC`|Khớp trên lưới|65 / 65|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Nhóm VT 1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5 · Nhóm VT 6(NCC/KH) · Nhóm VT 7 · Số lượng nhập năm 2025 · Đơn giá BQ năm 2025 · Giá trị mua hàng năm 2025 (Chưa VAT) · SL mua hàng quý I - 2026 · Đơn giá BQ quý I - 2026 · Giá trị mua hàng quý I - 2026 (Chưa VAT) · SL mua hàng quý II · Đơn giá BQ quý II - 2026 · Giá trị mua hàng quý II - 2026 (Chưa VAT) · SL mua hàng quý III - 2026 · Đơn giá BQ quý III - 2026 · Giá trị mua hàng quý III - 2026 (Chưa VAT) · SL mua hàng quý IV - 2026 · Đơn giá BQ quý IV - 2026 · Giá trị mua hàng quý IV - 2026 (Chưa VAT) · SL mua hàng tháng 1 - 2026 · Đơn giá BQ tháng 1 - 2026 · Giá trị mua hàng tháng 1 - 2026 (Chưa VAT) · SL mua hàng tháng 2 - 2026 · Đơn giá BQ tháng 2 - 2026 · Giá trị mua hàng tháng 2 - 2026 (Chưa VAT) · SL mua hàng tháng 3 - 2026 · Đơn giá BQ tháng 3 - 2026 · Giá trị mua hàng tháng 3 - 2026 (Chưa VAT) · SL mua hàng tháng 4 - 2026 · Đơn giá BQ tháng 4 - 2026 · Giá trị mua hàng tháng 4 - 2026 (Chưa VAT) · SL mua hàng tháng 5 - 2026 · Đơn giá BQ tháng 5 - 2026 · Giá trị mua hàng tháng 5 - 2026 (Chưa VAT) · SL mua hàng tháng 6 - 2026 · Đơn giá BQ tháng 6 - 2026 · Giá trị mua hàng tháng 6 - 2026 (Chưa VAT) · SL mua hàng tháng 7 - 2026 · Đơn giá BQ tháng 7 - 2026 · Giá trị mua hàng tháng 7 - 2026 (Chưa VAT) · SL mua hàng tháng 8 - 2026 · Đơn giá BQ tháng 8 - 2026 · Giá trị mua hàng tháng 8 - 2026 (Chưa VAT) · SL mua hàng tháng 9 - 2026 · Đơn giá BQ tháng 9 - 2026 · Giá trị mua hàng tháng 9 - 2026 (Chưa VAT) · SL mua hàng tháng 10 - 2026 · Đơn giá BQ tháng 10 - 2026 · Giá trị mua hàng tháng 10 - 2026 (Chưa VAT) · SL mua hàng tháng 11 - 2026 · Đơn giá BQ tháng 11 - 2026 · Giá trị mua hàng tháng 11 - 2026 (Chưa VAT) · SL mua hàng tháng 12 - 2026 · Đơn giá BQ tháng 12 - 2026 · Giá trị mua hàng tháng 12 - 2026 (Chưa VAT) · SL mua hàng năm 2026 · Đơn giá BQ năm - 2026 · Giá trị mua hàng năm 2026 (Chưa VAT)|
|ERP|Phiếu yêu cầu xuất kho|`/IN/DXV`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Mã bộ phận · Tên bộ phận · Mã nhân viên · Tổng số lượng|
|ERP|Phiếu xuất kho|`/IN/PXA`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Kho xuất · Mã KH · Tên khách hàng · Loại nhập xuất · Tổng số lượng · Tổng tiền|
|ERP|Phiếu nhập kho|`/IN/PND`|Khớp trên lưới|14 / 14|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Kho nhận · Mã KH · Tên khách hàng · Loại nhập xuất · Tên loại NX · Tổng số lượng · Tổng tiền|
|ERP|Phiếu yêu cầu nhập kho|`/IN/DNV`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Trạng thái · Mã ĐVCS · Ngày CT · Số CT · Tên giao dịch · Mã kho nhập · Mã bộ phận · Tên bộ phận · Mã nhân viên · Tổng số lượng|
|ERP|Phiếu xuất điều chuyển kho|`/IN/PXB`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Kho xuất · Kho nhập · Diễn giải · Tổng số lượng · Tổng tiền · Số phiếu tuyển chọn|
|ERP|Phiếu kiểm kê hàng hóa|`/IN/KK0`|Khớp trên lưới|14 / 14|
| | | | |# · □ · Trạng thái · Ngày CT · Số CT · Mã giao dịch · Tên giao dịch · Mã kỳ · Tên kỳ · Kho · Mã vị trí · Check OK · Ngày bắt đầu · Ngày kết thúc|
|ERP|Danh mục sản phẩm, vật tư|`/IN/List/DMVatTu`|Khớp trên lưới|37 / 37|
| | | | |# · □ · Mã hàng · Tên hàng · Tên vật tư 2 · Gốc nhựa · ĐVT · Loại hàng · Nhóm 1 · Nhóm 2 · Nhóm 3 · Nhóm 4 · Nhóm 5 · Nhóm 6(KH/NCC) · Nhóm 7 · Theo dõi tồn kho · Nhựa · Cách tính giá · Quản lý lô · Quản lý serial · Loại hình · Mã màu · Mã màu KH · Tên màu · Grade · Mã NCC chính · Tên NCC · Mã KH · Tên KH · TK vật tư · TK chênh lệch vật tư · TK giá vốn · TK doanh thu · Xuất xứ · Trạng thái · Quản lý hạn sử dụng? · Mẫu in tem|
|ERP|Danh mục nhóm hàng vật tư|`/IN/List/DMNhomVT`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Cấp nhóm · Mã nhóm · Tên nhóm · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Danh mục kho hàng|`/IN/List/DMKhoHang`|Khớp trên lưới|14 / 14|
| | | | |# · □ · Mã ĐVCS · Mã kho · Tên kho · Thủ kho · Địa chỉ · Kho đại lý · TK đại lý · Quản lý vị trí · Tính giá vốn · Kho hàng lỗi/Không tính KHSX · Kho chờ QC · Trạng thái|
|ERP|Danh mục đơn vị tính|`/IN/List/DMDVT`|Khớp trên lưới|12 / 12|
| | | | |# · □ · ĐVT · Tên ĐVT · Tên ĐVT 2 · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Danh mục quy đổi ĐVT|`/IN/List/DMQdDVT`|Khớp trên lưới|8 / 8|
| | | | |# · □ · Mã vật tư · Tên vật tư · ĐVT chuẩn · ĐVT · Hệ số · Trạng thái|
|ERP|Danh mục vị trí kho hàng|`/IN/List/DMViTri`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Mã kho · Mã vị trí · Tên vị trí · Sai QC · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Danh mục lô|`/IN/List/DMLo`|Khớp trên lưới|9 / 9|
| | | | |# · □ · Mã vật tư · Tên vật tư · Mã lô · Tên lô · Ngày nhập · Hạn sử dụng · Trạng thái|
|ERP|Bảng kê phiếu nhập kho|`/IN/Report/InBKNhap`|Khớp mẫu xem trước|30 / 30|
| | | | |STT · Số CT · Ngày · Mã CT · Mã hàng · Tên hàng · Loại hình · ĐVT · Mã kho nhập · Số lượng · Dạng NX · Mã loại NX · Mã vụ việc · Tên vụ việc · Mã CP · Tên CP · Mã kho xuất · Mã BP · Tên BP · Mã CĐGT · Tên CĐGT · Mã GD · Tên GD · Diễn giải · Ngày tạo · Giờ tạo · Người tạo · Ngày sửa · Giờ sửa · Người sửa|
|ERP|Bảng kê phiếu xuất kho|`/IN/Report/InBKXuat`|Khớp mẫu xem trước|32 / 32|
| | | | |STT · Ngày CT · Số CT · Mã CT · Mã vật tư · Tên vật tư · Loại hình · ĐVT · Mã kho xuất · Số lượng · Mã dây chuyền · Mã NX · Mã vụ việc · Tên vụ việc · Mã GD · Tên GD · Mã chi phí · Tên chi phí · Mã bộ phận · Tên bộ phận · Mã CĐGT · Tên CĐGT · Diễn giải · Mã loại NX · Mã kho nhập · Mục đích sử dụng · Ngày tạo · Giờ tạo · Người tạo · Ngày sửa · Giờ sửa · Người sửa|
|ERP|Bảng kê phiếu nhập, xuất điều chuyển|`/IN/Report/InBKNhapXuatDC`|Khớp mẫu xem trước|25 / 25|
| | | | |STT · Mã ĐVCS · Ngày CT · Số lệnh ĐC · Số phiếu xuất ĐC · Số phiếu nhập ĐC · Mã khách hàng · Tên khách hàng · Kho xuất · Kho nhập · Mã vị trí xuất · Mã vị trí nhập · Mã hàng · Tên hàng · ĐVT · Số lượng · Mã GD · Tên GD · Diễn giải · Ngày tạo · Giờ tạo · Người tạo · Ngày sửa · Giờ sửa · Người sửa|
|ERP|Bảng kê nhập xuất theo lô|`/IN/Report/INBKNhapXuatTheoLo`|Khớp mẫu xem trước|26 / 26|
| | | | |Số CT · STT · Ngày CT · Mã CT · Mã Khách Hàng/NCC · Mã lô · Mã hàng · Mã chuẩn · Tên hàng · ĐVT · Mã kho xuất · Mã kho nhập · Số lượng · Mã dây chuyền · Mã GD · Tên GD · Loại nhập xuất · Ngày tạo · Giờ tạo · Người tạo · Giờ sửa · Ngày sửa · Người sửa · Mã bộ phận · Tên bộ phận · Mục đích sử dụng|
|ERP|Bảng kê phiếu kiểm kê|`/IN/Report/INBKKiemKe`|Khớp mẫu xem trước|11 / 11|
| | | | |STT · Ngày CT · Số CT · Mã kỳ · Tên kỳ · Mã sản phẩm · Kho · Mã lô · Mã vị trí · Số lượng · Trạng thái|
|ERP|Tổng hợp hàng nhập kho|`/IN/Report/InTHNhap`|Khớp mẫu xem trước|5 / 5|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Số lượng|
|ERP|Tổng hợp hàng xuất kho|`/IN/Report/InTHXuat`|Khớp mẫu xem trước|5 / 5|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Số lượng|
|ERP|Thẻ kho/Sổ chi tiết vật tư|`/IN/Report/InSO1`|Thiếu tiêu đề nguồn|— / —|
|ERP|Báo cáo tồn kho|`/IN/Report/InBCTonKho`|Khớp mẫu xem trước|7 / 7|
| | | | |STT · Mã vật tư · Tên vật tư · Tên vật tư 2 · ĐVT · Nhóm VT 6(KH/NCC) · Số lượng|
|ERP|Báo cáo tồn theo kho|`/IN/Report/InBCTonTheoKho`|Khớp mẫu xem trước|6 / 6|
| | | | |# · Mã vật tư · Tên vật tư · ĐVT · Nhóm VT 6(KH/NCC) · Tên nhóm|
|ERP|Tổng hợp nhập xuất tồn|`/IN/Report/InBCTHNXT`|Khớp mẫu xem trước|17 / 17|
| | | | |STT · Mã vật tư · Tên vật tư · Tên vật tư 2 · ĐVT · Tồn đầu · SL nhập · SL xuất · SL nhập kiểm kê · SL xuất kiểm kê · Tồn cuối · Chênh lệch kiểm kê trong kỳ · Nhóm VT1 · Nhóm VT 2 · Nhóm VT 3 · Nhóm VT 4 · Nhóm VT 5|
|ERP|Tổng hợp nhập xuất tồn theo lô|`/IN/Report/InBCTonTheoLo`|Khớp mẫu xem trước|10 / 10|
| | | | |STT · Mã lô · Mã vật tư · Mã chuẩn · Tên vật tư · Tồn đầu · Số lượng nhập · Số lượng xuất · Tồn cuối · Trạng thái lô|
|ERP|Tổng hợp nhập xuất tồn theo vị trí|`/IN/Report/InBCTonTheoVitri`|Thiếu tiêu đề nguồn|— / —|
|ERP|Báo cáo tuổi hàng theo lô|`/IN/Report/INBCTuoiThoTheoLo`|Khớp mẫu xem trước|12 / 12|
| | | | |STT · Mã vật tư · Tên vật tư · DVT · Tồn vị trí · Mã lô · Lot sản xuất · Mã kho · Mã vị trí · Số ngày lưu kho · Thời gian lưu kho · Khách hàng|
|ERP|Gợi ý lấy hàng theo lệnh giao(chưa chỉ thị)|`/IN/Report/INBCGoiYLayHang`|Thiếu tiêu đề nguồn|— / —|
|ERP|Gợi ý lấy hàng theo lệnh(đã chỉ thị)|`/IN/Report/INBCHangDaChiThi`|Thiếu tiêu đề nguồn|— / —|
|ERP|Báo cáo tồn lô theo vị trí tất các kho|`/IN/Report/INBCTonLoTheoViTriDemo`|Khớp mẫu xem trước|10 / 10|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Nhóm VT 6(NCC/KH) · Mã lô · Mã kho · Mã vị trí · Tồn vị trí · Trạng thái lô|
|ERP|Báo cáo cảnh báo hạn sử dụng|`/IN/Report/BCCanhBaoHSD`|Khớp trên lưới|13 / 13|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Mã khách hàng · Mã kho · Mã lô · Mã vị trí · Tồn vị trí · Hạn sử dụng · Số ngày còn HSD · Cảnh báo hạn sử dụng · Ngày gia hạn gần nhất|
|ERP|Báo cáo tồn kho theo số khuôn|`/IN/Report/INBCTonKhoTheoSoKhuon`|Khớp mẫu xem trước|11 / 11|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Nhóm VT6 · Mã lô · Die No · Mã kho · Mã vị trí · Mã khuôn · Tồn vị trí|
|ERP|Báo cáo so sánh tồn kho với trạng thái tem|`/IN/Report/INBCChenhLechKhoTem`|Khớp mẫu xem trước|11 / 11|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Nhóm vật tư 6 · Mã lô · Mã kho · Mã vị trí · Tồn vị trí · Tồn tem · Chênh lệch|
|ERP|Báo cáo nhập xuất tồn theo mã chuẩn|`/IN/Report/InBCTonTheoMaChuan`|Khớp mẫu xem trước|7 / 7|
| | | | |STT · Mã chuẩn · Tên vật tư · Tồn đầu · Số lượng nhập · Số lượng xuất · Tồn cuối|
|ERP|Báo cáo vị trí kho chưa có hàng|`/IN/Report/INBCViTriKhoTrong`|Khớp mẫu xem trước|4 / 4|
| | | | |STT · Mã kho · Mã vị trí · Tên vị trí|
|ERP|Trạng thái kho|`/IN/Report/INBCTrangThaiKho`|Thiếu tiêu đề nguồn|— / —|
|ERP|In tem NVL|`/Handy/PrintQRCode/Materials`|Khớp trên lưới|26 / 26|
| | | | |□ · □ · Mã vật tư * · Tên vật tư · ĐVT * · Hệ số · Số lượng * · Số lượng quy cách * · Mã lô · Mã lô NCC · Mã NCC · Ngày SX · HSD · Người thực hiện · Máy · Website · Ghi chú · Tỷ lệ trộn · Trộn NC + TS · Trộn NC + TH · Tái sinh GATE · Tái sinh HÀNG · Máy xay chậm · Xả máy NC · Xả máy TS · Xả máy TR|
|ERP|In tem TP/BTP|`/Handy/PrintQRCode/Products`|Khớp trên lưới|48 / 48|
| | | | |□ · □ · Mã vật tư * · Tên vật tư · Mã VT 2 · ĐVT * · Hệ số · Bắt đầu từ · Số lượng * · Mã thùng · Số lượng quy cách * · Mã lô · Màu tem · Die No. · Số cavity từ · Số cavity đến · Rev/His · Ghi chú · Mã khuôn · Mã KH · Tên KH · Mã khay · SL SP/Khay · SL khay/Thùng · Mã NVL · Trọng lượng thực · Trọng lượng tổng · Model · Ngày GH · Số PO · UL code · SL sheet · Cửa nhập · Ngày SX · HSD · SAI THÙNG · SAI SỐ LƯỢNG · SAI KHAY · Box No · Package Specification · RoHS label · Event · Sample · MP · Mold Change · Material Change · Process Change · Design Change|
|ERP|In tem túi|`/Handy/PrintQRCode/Productss`|Khớp trên lưới|37 / 37|
| | | | |□ · □ · Mã vật tư * · Tên vật tư · Mã VT 2 · ĐVT * · Hệ số · Bắt đầu từ · Số lượng * · Mã thùng · Số lượng quy cách / túi * · Mã KH · Tên KH · Mã lô · Mã khay · SL SP/Khay · SL khay/Thùng · Mã NVL · Trọng lượng thực · Trọng lượng tổng · Model · Ngày GH · Số PO · Số cavity từ · Số cavity đến · Die No. · Rev/His · UL code · SL sheet · Cửa nhập · Ngày SX · HSD · SAI THÙNG · SAI SỐ LƯỢNG · SAI KHAY · Màu tem · Ghi chú|
|ERP|Tách thùng|`/Handy/PrintQRCode/SplitCarton`|Khớp trên lưới|35 / 35|
| | | | |□ · □ · Mã vật tư · Tên vật tư · Mã VT 2 · ĐVT · Hệ số · Số lượng * · Mã thùng · Số lượng quy cách * · Mã KH · Tên KH · Mã lô · Mã khay · SL SP/Khay · SL khay/Thùng · Mã NVL · Trọng lượng thực · Trọng lượng tổng · Model · Ngày GH · Số PO · Cav No · Die No. · Rev/His · UL code · SL sheet · Cửa nhập · Ngày SX · HSD · SAI THÙNG · SAI SỐ LƯỢNG · SAI KHAY · Màu tem · Ghi chú|
|ERP|Gộp thùng|`/Handy/PrintQRCode/MergeCartons`|Khớp trên lưới|34 / 34|
| | | | |□ · Mã vật tư · Tên vật tư · Mã VT 2 · ĐVT · Hệ số · Số lượng · Mã thùng · Số lượng quy cách · Mã KH · Tên KH · Mã lô · Mã khay · SL SP/Khay · SL khay/Thùng · Mã NVL · Trọng lượng thực · Trọng lượng tổng · Model · Ngày GH · Số PO · Cav No · Die No. · Rev/His · UL code · SL sheet · Cửa nhập · Ngày SX · HSD · SAI THÙNG · SAI SỐ LƯỢNG · SAI KHAY · Màu tem · Ghi chú<br>□ · □ · Mã vật tư · Tên vật tư · Mã VT 2 · ĐVT · Hệ số · Số lượng · Mã thùng · Số lượng quy cách · Mã KH · Tên KH · Mã lô · Mã khay · SL SP/Khay · SL khay/Thùng · Mã NVL · Trọng lượng thực · Trọng lượng tổng · Model · Ngày GH · Số PO · Cav No · Die No. · Rev/His · UL code · SL sheet · Cửa nhập · Ngày SX · HSD · SAI THÙNG · SAI SỐ LƯỢNG · SAI KHAY · Màu tem · Ghi chú|
|ERP|Đóng pallet|`/Handy/PrintQRCode/Pallets`|Khớp trên lưới|8 / 8|
| | | | |# · □ · Mã VT · Tên VT · ĐVT · Hệ số · Số lượng · Mã lô<br>STT · ID Pallet · Ngày nhập · Mã vật tư · Tên vật tư · Số lượng · Mã lô · Trạng thái|
|ERP|Cập nhật thông tin tem thùng|`/Handy/PrintQRCode/UpdateTemLog`|Khớp trên lưới|24 / 24|
| | | | |# · □ · Serial Pallet · Serial tem · Mã vật tư · Loại nhập xuất · Mã kho · Mã vị trí · Mã lô · Mã khuôn · Die no · Số lượng · Số thùng ra · Mã khay · Mã thùng · Số lượng khay/thùng · Người in · Ngày in · Lot no KH · Tem cấp OI · Trạng thái QC · Số chứng từ · Mã chứng từ · Trạng thái|
|ERP|Truy xuất Tách/Gộp thùng|`/Handy/PrintQRCode/CartonInfo`|Khớp trên lưới|3 / 3|
| | | | |# · ID tem · ID tem mới|
|ERP|Báo cáo tổng hợp nhập xuất theo serial tem thùng|`/Handy/PrintQRCode/BCNXTheoSerial`|Thiếu tiêu đề nguồn|— / —|
|ERP|Danh sách tem đang quét|`/Handy/PrintQRCode/ActivityStamp`|Khớp trên lưới|11 / 11|
| | | | |# · □ · ID Tem · Mã chứng từ · Mã vật tư · ID Pallet · IP Handy · Trạng thái · Người tạo · Ngày tạo · Giờ tạo|
|ERP|Cập nhật tem Pallet|`/Handy/PrintQRCode/UpdatePallet`|Khớp trên lưới|9 / 9|
| | | | |# · □ · Serial Pallet · Mã lô · Số lượng · Số lượng thùng · Ngày SX · Người in · Trạng thái|
|ERP|Danh sách lệnh đang quét|`/Handy/PrintQRCode/ActivityStampTO2`|Khớp trên lưới|12 / 12|
| | | | |# · □ · IP Handy · Số CT · STT REC · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Báo cáo tồn kho theo trạng thái tem|`/IN/Report/INBCTKTheoTTTem`|Khớp mẫu xem trước|10 / 10|
| | | | |STT · Mã vật tư · Tên vật tư · ĐVT · Nhóm VT 6(NCC/KH) · Mã lô · Mã kho · Mã vị trí · Tồn vị trí · Trạng thái QC|
|ERP|Tính tồn kho tức thời|`/IN/List/INTonKhoTucThoi`|Thiếu tiêu đề nguồn|— / —|
|ERP|Báo cáo lịch sử thay đổi bom list|`/MF/Reports/MfBKHistoryBomChange`|Khớp mẫu xem trước|9 / 9|
| | | | |STT · Mã sản phẩm · Version · Mã cấu trúc · Ngày chỉnh sửa · Thời gian chỉnh sửa · Người chỉnh sửa · Loại chỉnh sửa · Nội dung chỉnh sửa|
|ERP|Báo cáo cấu trúc sản phẩm|`/MF/Reports/MfBcCauTrucSP`|Khớp trên lưới|26 / 26|
| | | | |STT · Mã SP mẹ · Tên SP mẹ · Model SP mẹ · Mã SP con · Tên SP con · ĐVT SP · Version · SL SP · Mã BTP/Vật tư · Tên BTP/Vật tư · ĐVT · Mã công đoạn · Model BTP · Cấp BOM · Ngày ban hành · Ngày kết thúc · SL định mức · SL sản phẩm nvl · SL gate và runner · Mã vật tư thay thế · Ngày ban hành · Ngày kết thúc · Mã vật tư phụ · Ngày ban hành · Ngày kết thúc|
|ERP|Danh mục công đoạn sản xuất|`/MF/Lists/MfDmCongDoan`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Mã công đoạn · Tên công đoạn · Tên công đoạn 2 · Mã tổ · Nhập xuất tự động · Mã kho nhập · Mã kho xuất · ĐVCS áp dụng · Trạng thái|
|ERP|Danh mục quy trình sản xuất|`/MF/Lists/MfListRouting`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Mã quy trình · Tên quy trình · Tên quy trình 2 · ĐVCS áp dụng · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Danh mục cấu trúc sản phẩm|`/MF/Lists/MfBOM`|Khớp trên lưới|15 / 15|
| | | | |# · □ · Mã sản phẩm · Tên sản phẩm · Version · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa · Người duyệt · Ngày duyệt · Giờ duyệt|
|ERP|Danh mục nhóm quy trình sản xuất|`/MES/Lists/MfListProcessGroup`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Mã nhóm quy trình · Tên nhóm quy trình · Tên nhóm quy trình 2 · ĐVCS áp dụng · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|ERP|Khai báo quy trình sản xuất sản phẩm|`/MES/Lists/MfBomBop`|Khớp trên lưới|9 / 9|
| | | | |# · □ · Mã cấu trúc · Mã sản phẩm · Tên sản phẩm · Version · Mã quy trình · Mã ĐVCS · Trạng thái|
|ERP|Danh mục quản lý tài liệu PPAP|`/QC/DMTaiLieuPPAP`|Khớp trên lưới|10 / 10|
| | | | |# · □ · Mã vật tư · Version · Số ECN · Ngày tạo · Người tạo · Ghi chú · Mã ĐVCS · Trạng thái|
|ERP|Danh sách tài liệu|`/Document`|Thiếu tiêu đề nguồn|— / —|
|MES|Danh mục máy|`/MES/Lists/MfListMachine`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Mã ĐVCS · Mã máy · Tên máy · Thông số kỹ thuật · Công suất · Hiệu suất · Số người vận hành · Máy đúc · Trạng thái|
|MES|Danh mục trạm|`/MES/Lists/MfListStation`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Mã trạm · Tên trạm · Màn OI · Mã ĐVCS · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Danh mục nhóm dây chuyền sản xuất|`/MES/Lists/MfListLineGr`|Khớp trên lưới|8 / 8|
| | | | |# · □ · Cấp nhóm · Mã nhóm · Tên nhóm · Tên nhóm 2 · Số giờ làm việc trung bình/ngày · Trạng thái|
|MES|Danh mục dây chuyền sản xuất|`/MES/Lists/MfListLine`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Mã dây chuyền · Tên dây chuyền · Tên dây chuyền 2 · IP · Mã nhóm dây chuyền 1 · Mã nhóm dây chuyền 2 · Mã nhóm dây chuyền 3 · TK đăng nhập · Mã ĐVCS · Trạng thái|
|MES|Danh mục khuôn|`/MES/Lists/ListDMKhuon`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Mã khuôn · Tên khuôn · Cavity · TG thay khuôn TB (phút) · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Điều kiện ép|`/MES/Lists/DMDieuKienEp`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Mã sản phẩm · Phiên bản · Mã dây chuyền · Người tạo · Mã cấu trúc · Mã khuôn · Ngày tạo · Đơn vị cơ sở · Trạng thái|
|MES|Danh mục nguyên nhân dừng máy|`/MES/Lists/MfListNNDungMay`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Mã lỗi · Tên lỗi · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Danh mục nhóm nguyên nhân dừng máy|`/MES/Lists/DMNhomNNDungMay`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Cấp nhóm · Mã nhóm · Tên nhóm · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Chức năng lên khuôn|`/MES/Vouchers/CNKhuon`|Thiếu tiêu đề nguồn|— / —|
|MES|Hồ sơ máy đúc|`/MES/Lists/DMMayDuc`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Mã máy · Tên máy · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Hồ sơ khuôn|`/MES/Lists/DMHoSoKhuon`|Khớp trên lưới|14 / 14|
| | | | |# · □ · Mã khuôn · Tên khuôn · Chiều dài đẩy thoát SP · Ngày bắt đầu làm khuôn · Ngày bảo hành gần nhất · Trọng lượng khuôn (Kg) · Số shot bảo hành khuôn · Đường kính bạc phun · Đường kính vòng định vị · Áp lực phun lớn nhất · Áp lực nén lớn nhất (MPA) · Trạng thái|
|MES|Chức năng Setup, vận hành máy|`/MES/Vouchers/CNSetupMay`|Thiếu tiêu đề nguồn|— / —|
|MES|Báo cáo thử khuôn|`/MES/Report/MESBCThuKhuon`|Thiếu tiêu đề nguồn|— / —|
|MES|Báo cáo thông tin sản phẩm theo hồ sơ khuôn|`/MES/Report/MESBCTTSPTHSK`|Khớp trên lưới|10 / 10|
| | | | |STT · Mã khuôn · Tên khuôn · Mã sản phẩm · Tên sản phẩm · ID cặp · Chu kỳ · Chính/ Phụ · Cavity sản phẩm · Trạng thái|
|MES|Bảng kê lên khuôn|`/MES/Report/MESBKThayKhuon`|Khớp mẫu xem trước|29 / 29|
| | | | |STT · Số CT · Ngày kế hoạch · Số W/O · Mã sản phẩm · Tên sản phẩm · Mã dây chuyền · Mã khuôn lên · Mã khuôn xuống · NV thực hiện · Tên NV thực hiện · Ngày BD lên khuôn · TG BD lên khuôn · Ngày KT lên khuôn · TG KT lên khuôn · TG lên khuôn · Tổng TG phát sinh · Mã lỗi · Tên lỗi · Ngày BD ghi lỗi · TG BD ghi lỗi · Ngày KT ghi lỗi · TG KT ghi lỗi · TG xử lý · NV xử lý · Tên NV xử lý · Phương án xử lý · Ghi chú · Trạng thái|
|MES|Bảng kê setup, vận hành máy|`/MES/Report/MESBKSetup`|Khớp mẫu xem trước|28 / 28|
| | | | |STT · Mã dây chuyền · Mã sản phẩm · Tên sản phẩm · Phiên bản · Chu kỳ thực tế · Số PCS bỏ setup · Mã NV thực hiện · Tên NV thực hiện · Ngày BD setup · TG BD setup · Ngày KT setup · TG KT setup · TG setup · Tổng TG phát sinh · Mã lỗi · Tên lỗi · Ngày BD ghi lỗi · TG BD ghi lỗi · Ngày KT ghi lỗi · TG KT ghi lỗi · TG xử lý · Mã nhân viên xử lý · Tên nhân viên xử lý · Phương án xử lý · Ghi chú · SL nhựa tẩy nòng · SL nhựa setup|
|MES|Bảng kê phát sinh trong sản xuất|`/MES/Report/MESBKPhatSinh`|Khớp trên lưới|23 / 23|
| | | | |STT · Số CT · Ngày kế hoạch · Số W/O · Mã sản phẩm · Tên sản phẩm · Mã dây chuyền · Mã khuôn · Ngày BD sản xuất · TG BD sản xuất · Ngày KT sản xuất · TG KT sản xuất · TG sản xuất · Tổng TG phát sinh · Mã nguyên nhân · Tên nguyên nhân · Ngày BD ghi lỗi · TG BD ghi lỗi · Ngày KT ghi lỗi · TG KT ghi lỗi · TG xử lý · Mã NV xử lý lỗi · Tên NV xử lý lỗi|
|MES|Bảng kê điều kiện ép|`/MES/Report/MESBKDKep`|Thiếu tiêu đề nguồn|— / —|
|MES|Bảng kê các lần thay khuôn|`/MES/MF/Reports/BKCLTK`|Khớp mẫu xem trước|13 / 13|
| | | | |STT · ID phiên thay khuôn · Ngày · Mã khuôn lên · Mã khuôn xuống · Thời gian thay từ · Thời gian thay đến · Tổng thời gian thay (phút) · Người thực hiện · Kết quả · Mã sản phẩm · Tên sản phẩm · WO dự kiến sản xuất|
|MES|Lệnh sản xuất|`/MES/MF/PD1`|Khớp trên lưới|17 / 17|
| | | | |# · □ · Trạng thái · Ngày LSX · Số LSX · Thử khuôn Y/N · Giao dịch · Mã phân xưởng · Mã sản phẩm · Tên sản phẩm · Version · ĐVT · Tổng số lượng · Số lượng HT · Số lượng CL · Số lượng OK · Số lượng NG|
|MES|Lịch sản xuất (Import)|`/MES/WO2`|Khớp trên lưới|10 / 10|
| | | | |# · □ · Trạng thái · Mã ĐVCS · Ngày kế hoạch · Số CT · Mã phân xưởng · Tên phân xưởng · Mã tổ · Tên tổ|
|MES|Quản lý trộn|`/MES/QLT`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Ngày kế hoạch · Lệnh trộn · Số CT · Mã nhựa trộn · Tên nhựa trộn · Nhân viên thực hiện · Mã kho · Mã vị trí · Số lượng trộn|
|MES|Lệnh sản xuất (công đoạn trộn)|`/MES/MF/PD2`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Trạng thái · Ngày LSX · Số LSX · Giao dịch · Mã phân xưởng · Mã sản phẩm · Tên sản phẩm · ĐVT · Số lượng · Tỳ lệ trộn|
|MES|Phân bổ thời gian dừng máy giữa 2 phiên làm việc|`/MES/PhanBoTGDung`|Khớp trên lưới|12 / 12|
| | | | |□ · STT · Mã dây chuyền · Phiên làm việc 1 · Ngày kết thúc · Giờ kết thúc · Phiên làm việc 2 · Ngày bắt đầu · Giờ bắt đầu · Thời gian dừng giữa 2 phiên(phút) · TG đã phân bổ · Trạng thái<br># · □ · Mã dây chuyền · Mã nguyên nhân · Tên nguyên nhân · Ngày bắt đầu * · Giờ bắt đầu * · Ngày kết thúc · Giờ kết thúc · Thời gian dừng giữa 2 phiên(phút)|
|MES|Báo cáo thu hồi NVL|`/MES/Report/MESBCThuHoiNVL`|Khớp mẫu xem trước|14 / 14|
| | | | |STT · Mã dây chuyền · Mã máy · Work Order gần nhất · Mã sản phẩm · Phiên làm việc gần nhất · Ngày thu hồi · Giờ thu hồi · Mã vật tư · Mã vật tư thay thế · Thu hồi (theo định mức) · Số lượng thu hồi thực tế · Số lượng thu hồi thực tế (theo vật tư thay thế) · Chênh lệch|
|MES|Báo cáo kết quả vận hành theo phiên làm việc|`/MES/Report/MESBCKQVHPLV`|Khớp mẫu xem trước|39 / 39|
| | | | |STT · Phiên làm việc · Số LSX · Mã Work Order · Mã sản phẩm · Tên sản phẩm · Mã công đoạn · Mã dây chuyền · Ngày BĐ · Giờ BĐ · Ngày KT · Giờ KT · Thời gian vận hành (Phút) · Thời gian dừng máy (Phút) · Thời gian SX thực tế (Phút) · Ngày SX kế hoạch · SL kế hoạch · SL thực hiện · SL đóng gói · SL thực tế OK · SL thực tế NG · Tổng NG linh kiện · SL bỏ shot · SL chênh lệch · SL bổ sung shot · % Hoàn thành · Tỷ lệ NG · Số phiếu nhập kho · Mã khuôn · Chu kỳ kế hoạch (s) · Chu kỳ set up máy (s) · Chu kỳ tính toán (s) · Số cavity (lòng khuôn) (PCS) · Cavity/shot · Nhóm dây chuyền 1 · Nhóm dây chuyền 2 · Nhóm dây chuyền 3 · Thử khuôn Y/N · Ghi chú|
|MES|Báo cáo nhân sự vận hành theo phiên làm việc|`/MES/Report/MESBCNSVH`|Khớp mẫu xem trước|19 / 19|
| | | | |STT · Phiên làm việc · User đăng nhập · Mã dây chuyền · Tên dây chuyền · Mã WO · Mã sản phẩm · Mã thao tác · Mã công đoạn · Ngày WO · Ngày bắt đầu · Giờ vào · Ngày kết thúc · Giờ ra · Mã nhân viên · Tên nhân viên · Thời gian làm việc (phút) · Mã NV kết thúc · Tên NV kết thúc|
|MES|Báo cáo Tổng hợp hàng NG theo phiên làm việc|`/MES/Report/MESBCDangKyNGByIdOI`|Khớp mẫu xem trước|19 / 19|
| | | | |STT · Ngày kế hoạch · Ngày sản xuất thực tế · Mã dây chuyền · Số LSX · Số W/O · Phiên làm việc · Ngày bắt đầu · Giờ bắt đầu · Ngày kết thúc · Giờ kết thúc · Mã sản phẩm · Tên sản phẩm · SL kế hoạch · SL sản xuất thực tế · SL NG · Nhóm vật tư 6 · Tên khách hàng · Nhóm khách hàng 1|
|MES|Báo cáo thời gian dừng chuyền theo từng phiên làm việc|`/MES/Report/MfBCTGDC`|Khớp mẫu xem trước|22 / 22|
| | | | |STT · Phiên làm việc · Mã Work Order · Mã sản phẩm · Mã công đoạn · Mã dây chuyền · Ngày BĐ · Giờ BĐ · Ngày KT · Giờ KT · Mã nguyên nhân · Nguyên nhân · Thời gian dừng từ · Thời gian đến · Mã NV xử lý · Tên NV xử lý · Phương án xử lý · Thời gian dừng (Phút) · Ghi chú · Nhóm lỗi 1 · Nhóm lỗi 2 · Nhóm lỗi 3|
|MES|Báo cáo NVL sử dụng theo từng phiên làm việc|`/MES/Report/MfBCNVL`|Khớp mẫu xem trước|25 / 25|
| | | | |STT · Phiên làm việc · Mã Work Order · Mã sản phẩm · Mã công đoạn · Mã dây chuyền · Ngày BĐ · Giờ BĐ · Ngày KT · Giờ KT · Mã vật tư · Tên vật tư · Mã vật tư thay thế · SL sử dụng theo định mức · Số lượng tồn giữ lại · Số lượng cấp · SL còn lại · ID Tem · Số lượng · SL theo vật tư thay thế · Mã lô · Mã lô NCC · SL sử dụng định mức theo SP OK · SL sử dụng định mức theo SP NG · Ngiền nhựa tại máy|
|MES|Báo cáo số shot bất thường|`/MES/Report/MESBCSoShotBatThuong`|Thiếu tiêu đề nguồn|— / —|
|MES|Báo cáo NVL sử dụng theo từng phiên làm việc (theo mã lô KH)|`/MES/Report/MfBCNVLByMaLoKH`|Khớp mẫu xem trước|22 / 22|
| | | | |STT · Phiên làm việc · Mã Work Order · Mã sản phẩm · Mã công đoạn · Mã dây chuyền · Ngày BĐ · Giờ BĐ · Ngày KT · Giờ KT · Mã vật tư · Tên vật tư · Mã vật tư thay thế · SL sử dụng theo định mức · Số lượng tồn giữ lại · Số lượng cấp · SL còn lại · seri · Số lượng · SL theo vật tư thay thế · Mã lô · Mã lô NCC|
|MES|Báo cáo version OI theo mã dây chuyền|`/MES/Report/MESBCVersionOI`|Khớp trên lưới|5 / 5|
| | | | |STT · IP · Mã dây chuyền · Version · Check version|
|MES|Báo cáo OEE|`/MES/Report/MESBCOEE`|Khớp mẫu xem trước|13 / 13|
| | | | |STT · Mã dây chuyền · Thời gian vận hành tiềm năng (phút) · Thời gian vận hành thực tế (phút) · A. Tỷ lệ vận hành (%) · Thời gian chuẩn bị (phút) · Thời gian lý thuyết cho hàng OK (phút) · Thời gian lý thuyết cho hàng NG (phút) · SL bỏ shot · P. Hiệu quả vận hành (%) · Q. Tỷ lệ sản phẩm OK (%) · D. Tỷ lệ vận hành OEE (%) · Số lượng đóng thùng OK|
|MES|Báo cáo tổng hợp lỗi dừng chuyền|`/MES/Reports/BCTHLDC`|Khớp trên lưới|11 / 11|
| | | | |STT · Mã dây chuyền · Mã nguyên nhân dừng máy · Thời gian dừng (phút) · Số lần · Nhóm nguyên nhân 1 · Nhóm nguyên nhân 2 · Nhóm nguyên nhân 3 · Thời gian vận hành (phút) · Tỷ lệ (%) · Mục tiêu (%)|
|MES|Báo cáo tổng kết hàng sản xuất|`/MES/Reports/BCTKHSX`|Thiếu tiêu đề nguồn|— / —|
|MES|Bảng thống kê chuẩn bị sản xuất|`/MES/Report/MESBKCBSX`|Khớp mẫu xem trước|22 / 22|
| | | | |STT · Ngày thực hiện · Mã ĐVCS · Phiên chuẩn bị sản xuất · Mã dây chuyền · Số W/O · Mã sản phẩm · Tên sản phẩm · Số TLSX cần xác nhận · Số TLSX xác nhận thực tế · Số CCDC cần xác nhận · Số CCDC xác nhận thực tế · Số NVL cần xác nhận · Số NVL xác nhận thực tế · Số nhân viên đứng máy · Tổng số lần chuẩn bị sản xuất · Trạng thái · Ngày bắt đầu · Giờ bắt đầu · Ngày kết thúc · Giờ kết thúc · Thời gian chuẩn bị (phút)|
|MES|Bảng thống kê cấp nguyên vật liệu|`/MES/Report/MESBKCapNVL`|Khớp trên lưới|18 / 18|
| | | | |STT · Ngày thực hiện · Mã ĐVCS · Phiên làm việc · Số W/O · Mã sản phẩm · Tên sản phẩm · Mã vật tư · Tên vật tư · Mã vật tư thay thế · ĐVT · SL yêu cầu · SL tồn · Tổng SL đã cấp · SL tồn ( theo vật tư thay thế) · Tổng SL đã cấp ( theo vật tư thay thế) · User cấp liệu · Số phiếu xuất kho|
|MES|Bảng kê phân bổ thời gian dừng chuyền giữa các phiên làm việc|`/MES/Report/MESBKPhanBoTGDung`|Khớp mẫu xem trước|17 / 17|
| | | | |Stt · Mã dây chuyền · Mã công đoạn · Phiên làm việc 1 · Ngày kết thúc · Giờ kết thúc · Phiên làm việc 2 · Ngày bắt đầu · Giờ bắt đầu · Thời gian dừng giữa 2 phiên(phút) · Mã nguyên nhân · Tên nguyên nhân · Ngày bắt đầu · Giờ bắt đầu · Ngày kết thúc · Giờ kết thúc · Thời gian dừng(phút)|
|MES|Bảng kê NG linh kiện|`/MES/Report/MESBKNGLinhKien`|Khớp mẫu xem trước|18 / 18|
| | | | |STT · Mã dây chuyền · WOrk Order · Mã sản phẩm · Phiên làm việc · Ngày bắt đầu · Giờ bắt đầu` · Ngày kết thúc · Giờ kết thúc · Mã vật tư · Tên vật tư · Số lượng · Mã thao tác · Mã lỗi · Tên lỗi · Phân loại · Ngày đăng ký · Giờ đăng ký|
|MES|Bảng thống kê đăng ký NG trong sản xuất|`/MES/Report/MESBKDangKyNG`|Khớp mẫu xem trước|19 / 19|
| | | | |STT · Ngày kế hoạch · Ngày sản xuất thực tế · Mã dây chuyền · Số LSX · Số W/O · Phiên làm việc · Ngày bắt đầu · Giờ bắt đầu · Ngày kết thúc · Giờ kết thúc · Mã sản phẩm · Tên sản phẩm · SL kế hoạch · SL sản xuất thực tế · SL NG · Nhóm vật tư 6 · Tên khách hàng · Nhóm khách hàng 1|
|MES|Bảng kê danh sách nhân viên đứng máy|`/MES/Report/BKDSNVDM`|Khớp mẫu xem trước|9 / 9|
| | | | |STT · Ngày · Mã ĐVCS · Dây chuyền · Mã sản phẩm · Tên sản phẩm · Mã nhân viên · Tên nhân viên · Số lần đứng máy|
|MES|Bảng kê đóng thùng, đóng gói theo serial sản phẩm|`/MES/Report/MESBKDTDG`|Khớp trên lưới|8 / 8|
| | | | |STT · Serial tem thùng · Serial tem sản phẩm · Mã sản phẩm · Cavity · Số lượng SP trong thùng · Ngày đóng gói tem SP · Giờ đóng gói tem SP|
|MES|Bảng kê đóng gói, đóng thùng|`/MES/Report/BKDGDT`|Khớp mẫu xem trước|17 / 17|
| | | | |STT · Phiên làm việc · Ngày kế hoạch · Ngày sản xuất thực tế · Mã dây chuyền · Số WO · Mã sản phẩm · Tên sản phẩm · SL kế hoạch · Số lượng thực tế · Số lượng theo thùng · OQM Thùng · Serial thùng TP · Thời gian đóng thùng · Phân loại · Mã thùng · Mã khay|
|MES|Bảng kê gộp, tách thùng|`/MES/Report/MESBKGopTachThung`|Khớp mẫu xem trước|16 / 16|
| | | | |# · Ngày ghi nhận · Mã sản phẩm · Tên sản phẩm · ĐVT · ID Tem cũ · Mã thùng · Tên thùng · Số lượng · ID Tem mới · Mã thùng · Tên thùng · Số lượng · Tổng thùng tách · Giờ tạo · User tạo|
|MES|Bảng kê Work Order|`/MES/Report/MESBKWO`|Khớp trên lưới|19 / 19|
| | | | |STT · Mã dây chuyền · Mã sản phẩm · Tên sản phẩm · Version BOM · Mã khuôn · ID cặp · Mã WO · Số lượng KH · Số lượng thực hiện · Số lượng đóng gói · Ngày bắt đầu · Giờ bắt đầu · Ngày kết thúc · Giờ kết thúc · Trạng thái · Số lệnh sản xuất · Số CT lịch sản xuất · Mã tổ|
|MES|Bảng kê đóng thùng theo nhân viên đứng máy|`/MES/Report/MESBKDongThung`|Khớp mẫu xem trước|19 / 19|
| | | | |STT · Mã WO · Phân loại · Số Seri thùng sản phẩm · Mã lô · Số thùng ra · Mã sản phẩm · Tên sản phẩm · Ngày đóng gói · Giờ đóng gói · Số lượng · Mã dây chuyền · Mã nhân viên đứng máy · Tên nhân viên · Ngày vào · Giờ vào · Ngày ra · Giờ ra · Phiên làm việc|
|MES|Bảng kê bổ sung shot|`/MES/Report/MESBKBoSungShot`|Khớp trên lưới|12 / 12|
| | | | |STT · Mã dây chuyền · Work order · Phiên làm việc · Ngày bổ sung shot · Giờ bổ sung shot · Mã sản phẩm chính · Tên sản phẩm · Số lượng · Mã NV bổ sung shot · Tên nhân viên · Ghi chú|
|MES|Bảng kê chi tiết bỏ shot|`/MES/Report/MESBKCTBoShot`|Khớp trên lưới|13 / 13|
| | | | |STT · Mã dây chuyền · Work Order · Phiên làm việc · Mã sản phẩm · Tên sản phẩm · Ngày bỏ shot · Giờ bỏ shot · Số shot bỏ · Số cavity · SL hàng bỏ · Mã NV bỏ shot · Tên nhân viên|
|MES|Bảng kê thay đổi cavity|`/MES/Report/MESBKTDCavity`|Khớp trên lưới|13 / 13|
| | | | |STT · Mã dây chuyền · Phiên làm việc · Work Order · Mã khuôn · Mã sản phẩm · Tên sản phẩm · Chính/Phụ · ID cặp · Cavity gốc · Cavity sau thay đổi · Ngày thay đổi cavity · Giờ thay đổi cavity|
|MES|Danh sách tình trạng vận hành máy|`/MES/ITG/DSTinhTrangMay`|Thiếu tiêu đề nguồn|— / —|
|MES|Báo cáo lỗi phát sinh từ phiếu yêu cầu|`/MES/QC/Reports/QCBCLPSTPYC`|Khớp mẫu xem trước|11 / 11|
| | | | |STT · Ngày tạo phiếu · Số chứng từ · Mã sản phẩm · Loại giao dịch · Ngày ghi nhận · Mã NV ghi nhận lỗi · Nhân viên ghi nhận · BP ghi nhận lỗi · Tên lỗi · Số lượng|
|MES|Báo cáo tỷ lệ lỗi nguyên vật liệu|`/MES/QC/Report/QcBcTLLoiNVL`|Khớp mẫu xem trước|8 / 8|
| | | | |STT · Mã vật tư · Tên vật tư · Mã chỉ tiêu · Tên chỉ tiêu · Số lần lỗi · Tổng số lần KT · Tỷ lệ(%)|
|MES|Báo cáo tồn kho chưa được xử lý|`/MES/QC/Reports/QCBCTKCDXL`|Khớp mẫu xem trước|9 / 9|
| | | | |STT · Mã vật tư · Mã nhân viên · Số phiếu · Loại giao dich · Lỗi phát sinh · Kho xuất · Kho nhập · Tồn kho chưa xử lý|
|MES|Báo cáo tuyển chọn hàng hóa|`/MES/QC/Reports/QCBCTCHH`|Khớp mẫu xem trước|20 / 20|
| | | | |STT · Ngày tạo phiếu · Số chứng từ · Mã sản phẩm · Loại giao dịch · Lỗi phát sinh · Phương án xử lý · Nhân viên ghi nhận · Tổng số lượng · Đã xử lý · Tuyển chọn OK · Tuyển chọn NG · SL còn lại · Mã NV tạo phiếu · Tên nhân viên tạo phiếu · Bộ phận NV tạo phiếu · Kho xuất · Kho nhập · Trạng thái phiếu · Mã bộ phận|
|MES|Báo cáo tỷ lệ lỗi sản phẩm sản xuất|`/MES/QC/Report/QcBcTLLoiTP`|Khớp trên lưới|10 / 10|
| | | | |STT · Mã vật tư · Tên vật tư · Mã công đoạn · Tên công đoạn · Mã chỉ tiêu · Tên chỉ tiêu · Số lần lỗi · Tổng số lần KT · Tỷ lệ(%)|
|MES|Báo cáo tổng hợp số lượng mã lỗi sản phẩm theo tháng|`/MES/QC/Reports/QCBCTHSLMLSPTT`|Khớp mẫu xem trước|2 / 2|
| | | | |Mã VT · Tên lỗi|
|MES|Báo cáo tổng hợp lỗi sản phẩm sản xuất|`/MES/QC/Report/QcBcTHLoiTP`|Khớp trên lưới|8 / 8|
| | | | |STT · Mã vật tư · Tên vật tư · Mã công đoạn · Tên công đoạn · Mã chỉ tiêu · Tên chỉ tiêu · Số lần lỗi|
|MES|Báo cáo tổng hợp lỗi nguyên vật liệu|`/MES/QC/Report/QcBcTHLoiNVL`|Khớp trên lưới|6 / 6|
| | | | |STT · Mã vật tư · Tên vật tư · Mã chỉ tiêu · Tên chỉ tiêu · Số lần lỗi|
|MES|Bảng kê phiếu IQC, IPQC|`/MES/QC/Report/QcBkIQCIPQC`|Khớp mẫu xem trước|24 / 24|
| | | | |STT · Loại phiếu · Mã vật tư · Nhà cung cấp · Ngày CT · Giờ lấy mẫu · Mã lô · Lot lo NCC · Số lượng nhập · Số lượng mẫu · Số lượng NG · Số lượng OK · ĐVT · Số lần kiểm tra · Item · Tên chỉ tiêu · Giá trị tiêu chuẩn · Min · Max · Khoảng FA min · Khoảng FA max · Vị trí đo · Dụng cụ đo · Số seri dụng cụ|
|MES|Bảng kê chi tiết lỗi của phiếu IQC, IPQC|`/MES/QC/Report/QcBkctloi`|Khớp mẫu xem trước|20 / 20|
| | | | |□ · Loại phiếu · Số CT · Ngày CT · Giờ lấy mẫu · Giao dịch · Mã vật tư · Tên vật tư · Nhân viên QC · Gia công · Lot IPQC · Mã dây chuyền · Mã công đoạn · Bài kiểm tra · ID tem lấy mẫu · ID tem túi · Mã chỉ tiêu · Tên chỉ tiêu · Mã lỗi · Tên lỗi|
|MES|Bảng kê tem theo tình trạng phiếu tuyển chọn hàng hóa|`/MES/QC/Report/QCBKTemTheoPhieuTCHH`|Khớp mẫu xem trước|19 / 19|
| | | | |STT · Mã CT · Ngày CT · Số CT · Loại giao dịch · Mã sản phẩm · Tên sản phẩm · Serial thùng · Mã lô · Số lượng · Số thùng · Mã kho · Mã vị trí · Lỗi phát sinh · Trạng thái tuyển chọn · Mã nv ghi nhận · Tên nv ghi nhận · Thời gian ghi nhận · Trạng thái|
|MES|Bảng kê chi tiết bài kiểm tra theo mã hàng|`/MES/QC/Report/BKCTQCDmvt`|Khớp mẫu xem trước|23 / 23|
| | | | |STT · Mã vật tư · Mã công đoạn · Mã bài kiểm tra · Xác nhận quy trình (Y/N) · Mã chỉ tiêu · Tên chỉ tiêu · Mã đơn vị đo lường · Kiểu giá trị · Kiểu so sánh · Item · Giá trị mặc định · Min · Max · Khoảng FA · Khoảng FA min · Khoảng FA max · Vị trí đo · Dụng cụ đo · Số seri dụng cụ · Tần xuất đo · Ghi chú · Lý do thay đổi|
|MES|Danh mục đơn vị đo lường|`/MES/SO/List/QcDmDVDL`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Mã ĐVĐL · Tên ĐVĐL · Tên ĐVĐL 2 · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Danh mục chỉ tiêu kiểm tra|`/MES/SO/List/QcDmChiTieu`|Khớp trên lưới|15 / 15|
| | | | |# · □ · Mã chỉ tiêu · Tên chỉ tiêu · Kiểu giá trị · Dụng cụ đo · Đơn vị đo lường · Giá trị mặc định · ĐVCS Áp dụng · Tần suất đo · Ký hiệu bản vẽ · Min · Max · Khoảng FA · Trạng thái|
|MES|Danh mục bài kiểm tra|`/MES/QC/QcDmNhChiTieu`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Mã bài kiểm tra · Tên bài kiểm tra · Danh sách ĐVCS · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Khai báo bài kiểm tra theo mã hàng|`/MES/QC/List/QcDmVt`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Mã vật tư · Tên vật tư · Mã bài kiểm tra · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Danh mục lỗi|`/MES/QC/QcDmLoi`|Khớp trên lưới|8 / 8|
| | | | |# · □ · Mã lỗi · Tên lỗi · Nhóm lỗi 1 · Nhóm lỗi 2 · Nhóm lỗi 3 · Trạng thái|
|MES|Danh mục quản lý tài liệu APQP|`/MES/QC/DMTaiLieuAPQP`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Mã vật tư · Version · Ngày tạo · Số ECN · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Danh mục nhóm lỗi|`/MES/QC/QcDmNhLoi`|Khớp trên lưới|12 / 12|
| | | | |# · □ · Cấp nhóm · Mã nhóm · Tên nhóm · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Danh mục khai báo chi phí|`/MES/QC/DMChiPhi`|Thiếu tiêu đề nguồn|— / —|
|MES|Danh mục dụng cụ đo|`/MES/QC/DMDungCuDo`|Khớp trên lưới|13 / 13|
| | | | |# · □ · Mã dụng cụ · Tên dụng cụ · Mô tả · Ghi chú · Trạng thái · Người tạo · Ngày tạo · Giờ tạo · Người sửa · Ngày sửa · Giờ sửa|
|MES|Phiếu kiểm tra chất lượng IQC|`/MES/QC/IQC`|Khớp trên lưới|14 / 14|
| | | | |# · □ · Trạng thái · Mã ĐVCS · Ngày CT · Số CT · Mã vật tư · Tên vật tư · Tên giao dịch · Số lượng mẫu · Kết quả · ID tem túi · Mã NCC · Số CT tham chiếu|
|MES|Phiếu tuyển chọn hàng hóa|`/MES/QC/PSR`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Trạng thái · Mã ĐVCS · Ngày lập / lấy mẫu · Số chứng từ · Diễn giải · Nhân viên phụ trách · Bộ phận · Số lượng tuyển chọn · Lỗi phát sinh|
|MES|Phiếu theo dõi thông tin phản hồi chất lượng khách hàng|`/MES/QC/QCC`|Khớp trên lưới|11 / 11|
| | | | |# · □ · Trạng thái · Mã ĐVCS · Ngày CT · Số CT · Mã khách hàng · Tên khách hàng · Nhân viên QA · Mã vật tư · Tên vật tư|
|MES|Phiếu kiểm tra chất lượng IPQC|`/MES/QC/PQC`|Khớp trên lưới|15 / 15|
| | | | |# · □ · Trạng thái · Mã ĐVCS · Ngày CT · Số CT · Mã sản phẩm · Tên sản phẩm · Tên giao dịch · Mã công đoạn · Tên công đoạn · SL kiểm tra · ID tem túi · Kết quả · Số lệnh SX|
|MES|OQC xác nhận chất lượng|`/MES/QC/OQC`|Khớp trên lưới|16 / 16|
| | | | |□ · Trạng thái · Seri tem · Mã vật tư · Tên vật tư · Mã lô · Số thùng · Mã kho · Mã vị trí · Die no · Số lượng · Mã Pallet · Số W/O · Phiên làm việc · Ngày sản xuất · Mã khuôn|
|MES|Gia hạn hạn sử dụng|`/MES/QC/GiaHanHSD`|Khớp trên lưới|9 / 9|
| | | | |□ · Mã vật tư · Tên vật tư · Mã lô · Số ngày lưu kho · Hạn sử dụng · Số ngày còn hạn · Cảnh báo hạn sử dụng · Ngày gia hạn gần nhất|
|ERP|Báo cáo tồn kho theo thời gian|`/IN/Report/INBCTonTheoThoiGian`|Khớp mẫu xem trước|17 / 17|
| | | | |STT · Mã VT · Tên VT · ĐVT · Số ngày tồn · Số lượng (<30 ngày) · Giá trị (<30 ngày) · Số lượng (30-60 ngày) · Giá trị (30-60 ngày) · Số lượng (60-90 ngày) · Giá trị (60-90 ngày) · Số lượng (90-120 ngày) · Giá trị (90-120 ngày) · Số lượng (>120 ngày) · Giá trị (>120 ngày) · Tổng SL · Tổng GT|
