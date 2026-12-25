# Nhập giá và rà soát MES · 24/12/2026

## Giá bán trên ITG2

Mở /#/SO/Report/SOBKImportGia trên cổng 4173. Tải mẫu CSV hoặc dùng hàng tiêu đề tương ứng trong Excel .xlsx. Mỗi tệp tối đa 500 dòng, 2 MB. Chọn Kiểm tra để đọc tệp và xem trước tối đa 10 dòng. Nút Ghi vào bảng giá PostgreSQL gửi cả tệp để kiểm tra nghiệp vụ và ghi một giao dịch. Lỗi ở bất kỳ dòng nào hủy toàn bộ giao dịch. Lịch sử có thể tìm và xuất CSV.

GET /api/import/prices trả các bản ghi nhập bằng chức năng này theo đơn vị từ itg2_app.audit_log, gồm thời gian Việt Nam và người nhập. Không suy ngược lịch sử từ các giá có sẵn. POST cùng đường dẫn nhận mảng dòng, yêu cầu quản trị mặc định theo middleware snapshot. Không thay đổi quyền DB.

| Trường | Quy tắc |
| --- | --- |
| ma_bang_gia | Bảng hoạt động trong đơn vị hiện tại, ngày nằm trong khoảng hiệu lực nếu có. Quy ước ngày 0001-01-01 là không đặt giới hạn |
| ma_vt, dvt | Vật tư hoạt động và đơn vị gốc hoặc đơn vị quy đổi hoạt động |
| ma_kh | Bắt buộc, đang hoạt động |
| ma_nt, ty_gia | Mã tiền tệ hoạt động, tỷ giá dương do người nhập cung cấp. VND mặc định 1 |
| sl_min, gia_nt | Số lượng tối thiểu không âm, mặc định 0. Đơn giá dương. Dùng dấu chấm thập phân |
| ngay_bd, ngay_kt | YYYY-MM-DD, tính cả hai đầu. Chặn khoảng trùng khi cùng bảng giá, vật tư, khách hàng, ĐVT, tiền tệ và SL tối thiểu |

Phạm vi được chọn theo 11.769 dòng BGC của đơn vị 001 trên bản sao. Đây là giá khách hàng loại 3, không áp dụng nhóm, giờ bắt đầu và kết thúc 00:00. Ghi cùng đơn giá vào gia, gia_nt, gia0, gia_nt0 như dữ liệu BGC, lưu tỷ giá riêng. Chưa hỗ trợ giá chung hoặc theo nhóm. Chưa xác nhận hành vi nhập giá gốc của 1002. Khóa dòng đầu bảng giá theo thứ tự mã nhằm tuần tự hóa các lượt nhập đồng thời qua API này.

Kiểm tra trực tiếp scripts/checkPrices.mjs trong container snapshot ghi hai giá VND và USD rồi đọc lại giá và lịch sử trong cùng giao dịch, sau đó rollback. Đã thử ngày sai, giá âm, khách hàng trống, thiếu tỷ giá, ĐVT sai, bảng giá sai và trùng ngày biên. Chromium đăng nhập, tải mẫu và thử hai tệp CSV, XLSX có hai dòng trùng nhau. Cả hai báo HTTP 409 dòng 3. Sau thử, SQL xác nhận 0 dòng thử ERP-TEST2A tại BGC/KH0070 ngày 2098-01-01 và 0 sự kiện IMPORT_SELLING_PRICE. Chưa thử commit giá thật từ UI. Không chạy script thử trên hệ thống nguồn.

## Đối chiếu MES

Chromium mở trực tiếp hai đường dẫn, cùng HTTP 200 và hiển thị 50 dòng trang đầu. Tổng 259.851 tại /#/MES/Production khớp mes_oi_confirm. Tổng 698.912 tại /#/IN/MesInventory khớp cdvt13. Đây là số dòng chi tiết, không phải số đơn hoặc số vật tư. Dùng scripts/checkMesLinks.sql để kiểm tra lại trong giao dịch chỉ đọc.

| Luồng trong workspace SQLite | Đối chiếu PostgreSQL và giới hạn |
| --- | --- |
| GET production/:id/history, POST production | Có 253.129 id_oi khác nhau cho 259.851 xác nhận. Dùng khóa chính (id_oi, product_code). 259.850 dòng khớp số lệnh phlsx.so_ct, 259.833 khớp thêm sản phẩm ctlsx.ma_vt. Không sử dụng rowid SQLite |
| GET production/:id/operations, POST production/operations | Sổ vật tư, QC, telemetry, cycle và khóa chống ghi lặp của SQLite nằm trong các bảng _local_mes_*. Cần đối chiếu chứng từ xuất nhập và trạng thái từng công đoạn trước khi chuyển thao tác ghi |
| GET production/machine-report | 253.126 xác nhận có lịch cùng mã lịch, máy, sản phẩm và lệnh. 6.725 dòng chưa khớp tổ hợp này. Khóa lịch là (mes_scheduling_code, ln). Không suy diễn OEE từ số dòng khớp |
| GET production/inventory, GET production/trace | Đã có danh sách tồn cdvt13. Chưa xác minh đường nối giao dịch ct70bsp qua chứng từ đến từng lệnh. Không dùng riêng mã lô làm khóa |
| GET production/demand | 267.827 dòng ctlsx không có stt_rec_so1 hoặc stt_rec_so1_goc có nội dung. 258.739 dòng lịch không có sale_order có nội dung. Chưa thể trừ số đã lập kế hoạch theo đơn bán bằng các trường này |
| GET production/material-plan | Có mfbom, mfbom_material và API báo cáo cấu trúc. Cần kiểm tra phiên bản, ngày hiệu lực, quy đổi đơn vị và tồn khả dụng trước khi tính nhu cầu |

Chín lời gọi trên thuộc workspace SQLite. Chưa kích hoạt luồng ghi MES hay thay đổi dữ liệu MES. Các số chưa khớp chỉ phản ánh điều kiện đối chiếu đã dùng.
