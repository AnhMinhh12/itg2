# Đóng gói PostgreSQL · 24/12/2026

Đã cấp quyền theo phê duyệt, cập nhật dist và nạp lại itg2full-snapshot-1 trên cổng 4173. Bốn POST dùng middleware quản trị mặc định hiện có. GET /api/carton đọc lịch sử trực tiếp một cấp từ intem_carton_log, suy ra tách khi một nguồn có nhiều đích. Kiểm tra lại cách phân loại dữ liệu lịch sử trên 1002.

| API POST | Dữ liệu vào | Đầu ra chính |
| --- | --- | --- |
| /api/qr/generate | maVt, maKho, maLo, kind, ngayIn, copies 1–50, quantity | labels |
| /api/carton/split | serial, splitCount 2–20 hoặc quantities | parentSerial, children |
| /api/carton/merge | serials 2–100 | mergedSerial, totalQty |
| /api/pallet/pack | serials 1–100 | id_pallet, items, totalQty |

Quy ước ITG2 đang thử nghiệm gồm serial 20 chữ số (ngày và 12 chữ số ngẫu nhiên), tối đa 4 số lẻ, trạng thái 1 khi tạo và 0 khi thay thế, nxt bằng 1. Chỉ xử lý nguồn có itg2_pack=1. Không cộng trừ tồn kho. Cần xác nhận mã tem, quy tắc QC, lô, trạng thái, vị trí và mẫu in với hệ thống gốc. Phải kiểm tra tem có sẵn vẫn tra cứu được và không bị biến đổi.

## Kiểm thử

backend/testPackaging.mjs dùng PostgreSQL 15 riêng, schema tối giản, trigger mô phỏng và dữ liệu giả. Chạy từ thư mục gốc với database pack_test trống tại socket /tmp/itg2-pack-test. Test tạo role và bảng trong cụm dùng một lần. Không chạy trên cụm dùng chung.

Đã kiểm tra lỗi thiếu quyền, rollback bộ đếm, mã vật tư sai, tổng tách sai, tách 10 thành 3 phần, gộp, từ chối tái sử dụng nguồn, hai yêu cầu đóng pallet đồng thời, audit và số dòng lịch sử. Đã bổ sung domain cho id_pallet trong test hồi quy sau khi phát hiện lỗi suy luận kiểu tham số trên PostgreSQL thật.

## Kiểm tra trực tiếp ngày 24/12/2026

Đã áp dụng scripts/packagingGrants.sql trên erp_full và xác nhận quyền INSERT ba bảng cùng UPDATE bốn cột. Khi dựng lại DB, cần đánh giá quyền và áp dụng script riêng. Không tự cấp trong trình khởi tạo. pgWrite.js chặn ghi chung vào ba bảng bổ sung.

Chromium đăng nhập ITG2 cổng 4173. Ba màn in tem, tách, gộp và đóng pallet đều trả HTTP 200. API tạo pallet lần đầu lỗi 500 do id_pallet dùng domain ud_ma còn serial_tem dùng varchar. Đã ép kiểu rõ ràng, nạp lại và thử thành công từ thùng đã gộp. Đóng lại cùng thùng trả 409. Tra cứu CartonInfo trả đúng pallet và 3 liên kết gộp.

Dữ liệu kiểm thử giữ trên bản sao với mã ERP-TEST2A, lô ITG2-TEST-241226. Tách 10 thành 3,3333 + 3,3333 + 3,3334 rồi gộp thành 10. Đối chiếu SQL cho thấy 7 tem, 7 trạng thái khớp data_intem, 4 tem đã thay thế, 6 liên kết lịch sử và 6 dòng audit. Pallet 20261224428523131032 có 1 thùng 20261224086177550070, tổng và chi tiết đều bằng 10. Chưa nghiệm thu in vật lý, quét thiết bị hoặc tương đương 1002.
