# Các vấn đề nghiệp vụ mở cần xác minh với 1002 · 25/12/2026

> **Lưu ý:** Không tự sửa logic gốc hay ép sinh bút toán khi chưa có bằng chứng nghiệp vụ từ kế toán / người vận hành hệ thống `10.0.6.2:1002`.

## 1. Hạch toán sổ cái (`ct00`) của phiếu xuất bán `HDA` (`ph81`)
- **Hiện trạng đã xác minh bằng SQL (`scripts/checkHda.sql`):**
  - `sys_dmtt` trạng thái `2` của `HDA` bật cả `post_inventory_yn = true` và `post_ledger_yn = true`.
  - Hàm gốc `public.post_hda(json)` xóa `ct00` theo `stt_rec` rồi chủ động gán `_post_ledger_yn := false;` trước nhánh ghi sổ cái.
  - Dữ liệu lịch sử: `169.093` HDA trạng thái `2`; `94.148` khớp `ct00`; `95.744` khớp `ct70`; ngày cuối của `ct00` HDA là **`04/10/2024`**, trong khi `ct70` HDA vẫn phát sinh tới **`23/12/2026`**.
- **Câu hỏi cần chốt:** Từ tháng `10/2024`, doanh thu/giá vốn bán hàng được hạch toán ở chứng từ/phần mềm kế toán khác hay chủ ý tắt ghi `ct00` trên 3SERP?
- **Chốt an toàn hiện tại:** Không ép `HDA` sinh `ct00`; không chạy lại `post_hda` trên phiếu lịch sử.

## 2. Xử lý liên kết `stt_rec_so1` khi hủy phiếu `HDA` (ảnh hưởng MRP `mfkhsx_po_fc()`)
- **Hiện trạng đã xác minh trong lab:**
  - Hàm gốc `public.mfkhsx_po_fc()` vẫn trừ số lượng của `HDA` nháp (`status='0'`) hoặc đã hủy (`status='15'`) nếu dòng chi tiết `ct81` còn giữ `stt_rec_so1`.
  - Ví dụ trong lab: `SO1` = `10`, `HDA` duyệt = `6` → nhu cầu `4`; thêm `HDA` hủy = `1` còn liên kết → hàm gốc trả `3` dù tồn thành phẩm vẫn là `4`.
- **Câu hỏi cần chốt:** Trên `1002`, khi hủy `HDA` hệ thống có xóa dòng/xóa liên kết `stt_rec_so1` hay sửa logic `mfkhsx_po_fc()`?
- **Chốt an toàn hiện tại:** API lab `POST /api/mes/demand` chặn bằng **`409`** khi phát hiện `HDA` chưa ở trạng thái `2` còn liên kết `SO1`.
