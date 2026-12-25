# Phân tích & phương án thay thế `lib.dblink` · 25/12/2026

Chỉ còn đúng **2 báo cáo** trong toàn bộ `104` báo cáo bị lỗi `3F000` (thiếu schema `lib`) do gọi `lib.dblink`:

## 1. `/Handy/PrintQRCode/BCNXTheoSerial` → `public.bcnxtserialcarton(text)`
- **Phụ thuộc ngoài:** Đọc bảng `apilogentry` qua `lib.dblink(sys_dblink_connect(''), ...)` để lấy `request_content_body` (JSON chứa `ctlo`, `ctdongthung`, `ph`).
- **Tài nguyên sẵn có trong `erp_full` (đã xác minh chỉ đọc):**
  - `public.ctlo`: `13.499.539` dòng
  - `public.mes_oi_dong_thung`: `15.469.387` dòng
  - `public.ph74`, `public.ct74`, `public.ct70`, `public.phqlt`, `public.ctqltdgct`, `public.ctqltnvlct` (đều đã có)
  - `apilogentry`: **không có** trong `erp_full`.
- **Phương án thay thế chạy độc lập:**
  1. Không gọi `lib.dblink` và không phụ thuộc log JSON API cũ.
  2. Xây truy vấn/hàm PostgreSQL nội bộ đọc trực tiếp theo `serial_tem` từ `public.ctlo` + `public.mes_oi_dong_thung` nối với `ph74`/`ct74`/`ct70` và `phqlt`/`ctqltdgct`/`ctqltnvlct`.
  3. Với thao tác mới phát sinh trên ITG2, ghi trực tiếp vào `itg2_app.audit_log` + `ctlo` nên không cần bảng `apilogentry`.

## 2. `/MES/Report/MESBCSoShotBatThuong` → `public.bcsoshotbatthuong(varchar)`
- **Phụ thuộc ngoài:** Gọi hàm `iothub_check_data_production(...)` trong database `HTMP_3SIOTHUB_DATA` (database riêng của 3S IOTHUB) qua `lib.dblink`. *(Lưu ý bảo mật: hàm gốc chứa thông tin kết nối cứng — không sao chép vào mã nguồn, tài liệu hay Git; khi vận hành độc lập cần đổi mật khẩu DB nguồn nếu còn sử dụng.)*
- **Tài nguyên sẵn có trong `erp_full`:**
  - `18` bảng `iot_*` (`iot_device`, `iot_machine`, `iot_data_production`, `iot_data_production_oi_log`, `iot_data_production_realtime` `106` dòng, `iot_data_check`, `iot_data_state_machine_v2`, ...).
- **Phương án thay thế chạy độc lập:**
  1. Xác định xem `iot_data_production` / `iot_data_production_oi_log` có đủ dữ liệu đếm shot tương đương `iothub_check_data_production(...)` hay cần đồng bộ định kỳ từ gateway `IOTHUB`.
  2. Thay `lib.dblink` bằng truy vấn nội bộ hoặc bảng cache cục bộ do gateway `IOTHUB` đẩy vào.

## Bước tiếp theo
- Đối chiếu kết quả mẫu của `BCNXTheoSerial` trên `1002` (nếu có quyền lọc theo 1 serial cụ thể) trước khi chốt truy vấn thay thế.
- Kiểm tra cấu trúc dữ liệu `iot_data_production` và `iot_data_production_oi_log` trên `erp_full` để xác nhận có thể tính trực tiếp số shot bất thường hay không.
