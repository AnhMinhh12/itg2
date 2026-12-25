# Tính thử tồn kho · 24/12/2026

Đã triển khai tại /#/IN/List/INTonKhoTucThoi trên ITG2 cổng 4173. Chọn kho thuộc đơn vị 001, tùy chọn mã vật tư, bấm Tính thử. Mỗi trang có tối đa 100 dòng, ưu tiên các dòng chênh lệch. API GET /api/production/stock-report nhận warehouse, product và page. Chỉ hỗ trợ tính đến ngày hiện tại trên dữ liệu bản sao. Không hỗ trợ báo cáo phát sinh theo khoảng ngày của SQLite.

Hàm public.intonkhotucthoi xóa và ghi lại cdvt13. Phiên bản này chỉ tính trong giao dịch READ ONLY rồi so sánh theo vật tư, lô, serial và vị trí. Không thay đổi cdvt13. Công thức lấy đầu kỳ theo năm từ cdvt và cdbsp, cộng nhập trừ xuất từ ct70 hoặc ct70bsp theo cách quản lý của kho và vật tư. Các dòng có cả hai số lượng bằng 0 được ẩn. Không cộng gộp số lượng khác đơn vị.

## Đối chiếu

Kỳ do sys_getstartdate xác định là 01/05/2026 đến 24/12/2026. Bản sao gốc được ghi nhận ngày 23/12/2026. Dữ liệu có thể khác hệ thống nguồn. So sánh toàn bộ khóa và số lượng khác 0 với phần SELECT tách từ hàm gốc, không thực hiện phần ghi.

| Kho | Dòng tính khác 0 khớp SELECT gốc | Dòng hiển thị | Dòng chênh lệch với cdvt13 |
| --- | ---: | ---: | ---: |
| MOLD01 | 1798 | 1798 | 0 |
| KHO-IN | 84 | 87 | 3 |
| KHO-GCN | 307 | 308 | 1 |

| Kho | Vật tư | Lô | Vị trí | Đang lưu | Tính lại |
| --- | --- | --- | --- | ---: | ---: |
| KHO-IN | 2210-01614 | 270325 | — | 200 | 0 |
| KHO-IN | QC7-9256-000 | 220325 | — | 10 | 0 |
| KHO-IN | QC7-9256-000 | 300325 | — | 700 | 0 |
| KHO-GCN | VGY1A053B | — | NCC0670 | 12 | 0 |

Chưa xác định nguyên nhân nghiệp vụ của bốn dòng. Riêng VGY1A053B còn có 12 tại lô 150526 cùng vị trí. Dòng chênh lệch thuộc lô trống. Chưa đối chiếu số tồn vật lý.

Chromium đăng nhập ITG2 đã kiểm tra ba kho, lọc mã 2210-01614, mã không có tồn, kho không tồn tại và chuyển trang 1 → 2 → 1. Test backend kiểm tra thêm giới hạn đơn vị, tham số ngày ngoài phạm vi và trang không hợp lệ.

Chạy lại từ thư mục gốc với cùng phiên bản hàm trên bản sao.

    docker exec -i itg2full-snapshot-1 node --input-type=module < scripts/checkInstantStock.mjs
