# Truy xuất ERP và MES · 24/12/2026

ITG2 cổng 4173, mở /#/SO/SO1 hoặc /#/MES/Production. Chọn số chứng từ trên lưới hoặc bấm Truy xuất ERP/MES và nhập số đơn bán hoặc lệnh sản xuất. Có thể đổi loại ngay trong cửa sổ. Xuất CSV lấy đủ các dòng của từng bảng kể cả khi chia trang. API GET /api/mes/trace nhận kind=sales, production hoặc schedule và number. Cần phiên ADMIN của đơn vị tương ứng. Toàn bộ truy vấn trong giao dịch REPEATABLE READ READ ONLY.

## Các liên kết đã đo trên bản sao

- Đơn bán dùng ph64 và ct64 theo stt_rec. Lệnh giao TO2 cần đúng stt_rec_so1, ln_so1, vật tư, khách hàng và đơn vị. Nhu cầu mfkhsx_po_fc chỉ lấy nguồn SO khớp số đơn, khách hàng và vật tư. Có 60.735/60.825 dòng nguồn SO khớp, 34.979 khớp thêm ngày giao. Không phân bổ một dòng nhu cầu vào nhiều dòng bán cùng vật tư. Không cộng các lần tính.
- Lệnh sản xuất dùng phlsx và ctlsx. Lấy lịch theo số lệnh, xác nhận theo số lệnh và đơn vị. Đánh dấu khớp lịch khi cùng mã lịch, máy, lệnh và sản phẩm. Không gán mã lệnh cho sản phẩm khác chỉ vì trùng id_oi. Lỗi mes_oi_ng_confirm cần cùng id_oi, sản phẩm, lệnh và máy. Tem mes_oi_dong_thung cần cùng id_oi, sản phẩm và lệnh. Đọc status_qc qua serial_tem_thung = intem_log.id_tem. Mã QC chưa được diễn giải thành đạt hoặc không đạt.
- Phiếu nhập ph74 phải là PND, khớp stt_rec_pnd, id_oi và đơn vị. Dòng ct74 phải khớp cả sản phẩm và stt_rec_pd1 của lệnh. Đối chiếu ct70 và ct70bsp riêng theo khóa phiếu, dòng, vật tư và kho. Trên 259.851 xác nhận của đơn vị 001, có 238.153 khớp phiếu, 213.581 khớp sổ kho và 106.008 khớp sổ chi tiết. Đếm theo cặp id_oi và product_code. Không phải mọi xác nhận đều phải có phiếu hoặc sổ lô. Các số này phản ánh liên kết dữ liệu, chưa phải số phiếu hợp lệ hay số hàng thực nhập.
- Chưa có khóa chắc chắn từ nhu cầu SO tới lệnh sản xuất. mf_khsx và mes_scheduling_input trống. Các trường tham chiếu đơn bán đã khảo sát trong ctlsx và mes_scheduling_output không có dữ liệu. Không suy ra quan hệ trực tiếp từ mã hàng hoặc ngày. Không thay đổi luồng ghi nghiệp vụ.

## Kiểm chứng

- Đơn 001-2608-009325 có 8 dòng bán, 8 lịch giao, 20 dòng nhu cầu qua 10 lần chạy và 6 dòng lệnh giao 001-2608-002598.
- Lệnh 001-2609-002701 có máy DUC-0071, hoàn thành 4.817, lỗi A18 và A2 tổng 15. Có 43 tem QC mã 3, xuất đủ 43 dòng CSV. Phiếu 001-2609-004624, sổ kho và sổ lô 150926 cùng 4.816 PCS. Chưa xác định nguyên nhân chênh 1 so với hoàn thành.
- Lệnh 001-2307-01247 có hai sản phẩm VGR1A647 và VGR1A650 cùng A1000000002878512OIC. Mỗi sản phẩm khớp đúng một dòng nhập 960 cho mã xác nhận này.
- Chromium kiểm tra nút và mở qua dòng ở cả hai màn hình, tra cứu chéo, 404 khi không có chứng từ. Kiểm thử backend thêm giới hạn đơn vị và tham số sai. Không đối chiếu trực tiếp 1002.

Chạy lại trên bản sao cùng bộ dữ liệu bằng hai lệnh sau.

    docker exec -i itg2full-snapshot-1 node --input-type=module < scripts/checkMesTrace.mjs
    docker exec -i itg2-full-db psql -X -U postgres -d erp_full -v ON_ERROR_STOP=1 < scripts/mesTraceCoverage.sql

## Bổ sung ngày 24/12/2026 · Lịch giao và phiếu lịch máy

Trong Truy xuất ERP/MES, chọn Phiếu lịch máy và nhập số phiếu. Bấm số lệnh để đi đến xác nhận sản xuất hoặc bấm số phiếu ở bảng Lịch máy của lệnh để xem các dòng cùng phiếu. Chỉ liên kết khi phiếu và lệnh cùng đơn vị, khớp số lệnh, mã lịch và vật tư chi tiết. Dòng không khớp vẫn hiển thị để kiểm tra. Từ mes_scheduling_output dùng stt_rec để tìm mes_scheduling, không dùng mes_scheduling_code làm số phiếu.

| Đối chiếu | Dòng lịch |
| --- | ---: |
| Toàn bản sao | 258.739 |
| Có đầu phiếu | 258.737 |
| Có lệnh cùng đơn vị với đầu phiếu | 258.684 |
| Khớp thêm mã lịch | 258.679 |
| Khớp thêm sản phẩm | 258.668 |

Còn 71 dòng chưa thỏa toàn bộ điều kiện. Không kết luận các dòng này sai. Đã kiểm thử Chromium mở từ 001-2609-002701 sang phiếu 001-2609-000216 có 44 dòng và quay lại đúng lệnh. Test tích hợp chặn đơn vị 002 tra phiếu của 001.

Lịch giao lấy ctkhgh.ma_ct = SO1 theo stt_rec của ph64. Đánh dấu khớp dòng bán theo ln_item và ma_vt của ct64. Phần nhu cầu dùng mfkhsx_po_fc.id để phân biệt lần chạy và hiển thị cả date0 lẫn ngay_tinh_toan. Hai ngày khác nhau trên 54.171/60.825 dòng SO. Mặc định chọn lần chạy gần nhất có đơn đang tra. Đây không nhất thiết là lần chạy mới nhất toàn hệ thống. CSV dùng đúng bộ lọc đang chọn. Đơn 001-2608-009325 có 2 dòng mỗi lần 20261222001 và 20261213001, tất cả 10 lần là 20 dòng. Chromium đã kiểm tra số dòng của cả ba tệp.

Hàm mfdemand đọc lịch giao và lệnh sản xuất ở các bước riêng. Cả so_ct_so1 và so_ct_so1_goc trong ctlsx đều trống. Không có số PO trong 60.000 tem lấy mẫu từ intem_log.data_tem. Kết quả lấy mẫu không chứng minh toàn bộ tem đều trống. Chưa có căn cứ phân bổ lệnh cho đơn bán. Không ghép bằng ngày, số lượng hoặc mã hàng đơn lẻ.

## 25/12/2026 · Lịch máy chưa khớp

Từ Truy xuất ERP và MES, chọn Lịch máy chưa khớp. GET /api/mes/trace?kind=exceptions chỉ trả các dòng có đầu phiếu thuộc đơn vị của phiên đăng nhập. Có thể lọc lý do, tìm theo nội dung, xuất CSV toàn bộ kết quả đã lọc và bấm số phiếu để kiểm tra. Không tự đổi số lệnh.

[Excel đối chiếu 71 dòng](./DOI_CHIEU_LICH_MAY_20261225.xlsx) gồm 46 trống số lệnh, 7 không tìm thấy lệnh, 2 lệnh thiếu mã lịch, 3 khác mã lịch, 11 khác sản phẩm và 2 thiếu đầu phiếu. Mỗi dòng được xếp vào lý do đầu tiên theo CASE trong scripts/scheduleExceptions.sql. Hai dòng MES_SCH_1 và MES_SCH_2 ngày 11/12/2020 không có đầu phiếu để xác định đơn vị nên không hiển thị trong API. Đây là chênh lệch khóa liên kết, chưa xác định nguyên nhân nghiệp vụ.

11 dòng khác sản phẩm đều có lệnh khác cùng đơn vị, mã lịch và sản phẩm. Mười dòng có một lệnh tham khảo, riêng số lệnh gốc 001-2309-00782 có ba. Chưa xác nhận các lệnh này thay thế số lệnh gốc.

Chromium trên ITG2 cổng 4173 đã kiểm tra trang đầu 50 dòng, trang sau 19, xuất CSV 69 dòng đúng khóa và thứ tự API, lọc 11 dòng khác sản phẩm, tìm 1 dòng, xuất CSV và mở phiếu 001-2309-00088. Test scripts/checkMesTrace.mjs kiểm tra cách ly đơn vị và các nhóm lý do. Đã chạy npm test và build.
