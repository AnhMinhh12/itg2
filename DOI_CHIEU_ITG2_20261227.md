# Đối chiếu ITG2 ngày 27/12/2026 giờ Việt Nam

Mốc dữ liệu là 15:02:37 ngày 23/12/2026 giờ Việt Nam. Bản sửa đang ở workspace. Dịch vụ 4173 chưa được cập nhật. Không thay đổi quyền, hàm hay dữ liệu nghiệp vụ trên erp_full. Chỉ thử ghi và duyệt trong Lab.

## Phạm vi bằng chứng

- [55 ca danh mục](docs/evidence/20261226/master_crud27.json) kiểm tra thêm, trùng khóa HTTP 409, sửa, xóa và đọc lại qua API cùng SQL. Mỗi mục thử một bộ khóa và một trường sửa. Nhiều mục dùng chung bảng. Trạng thái máy chỉ thử dữ liệu nguồn mes_scheduling_output và máy gần nhất, không xác nhận PLC. Không có khóa ngoại khai báo giữa các bảng nghiệp vụ public. Chưa thể suy ra toàn bộ quy tắc xóa từ CRUD.
- [26 mẫu in](docs/evidence/20261226/prints28.json) chạy frontend đã build bằng Chromium, đọc API 4173. Mỗi mẫu thử một phiếu, mở sửa không lưu, tạo PDF A4 trong bộ nhớ và đọc lại tệp Excel của tab đầu bằng openpyxl. Tổng cộng 229 dòng trên 30 trang, số phiếu và số dòng khớp API. Có 23 tổng số lượng khớp trường so_luong. IQC, PQC, QCC chưa có phép cộng xác nhận. Chưa đối chiếu từng ô, mẫu in gốc, chữ ký vật lý hoặc các tab còn lại.
- [DX2](docs/evidence/20261226/dx2_28.json) đã so tập khóa bằng Edge CDP của 1002 và truy vấn ph81. Trên UAT cũ, lượt in DX2 truyền thêm bộ lọc ma_gd=4. Bản sửa tự lọc đã kiểm tra riêng trong Lab. Chưa chốt mã giao dịch khi lập mới.
- [Bảng xoay](docs/evidence/20261226/pivots28.jsonl) được chạy bằng tiến trình Node riêng dùng mã nguồn mới và cấu hình PostgreSQL của container snapshot với role itg2_app. Đã so trang 2 gồm ba dòng hoặc ba nhóm với phần tương ứng trong kết quả lấy toàn bộ. Đây là kiểm thử hàm, chưa xác nhận giao diện báo cáo mới trên 4173.
- [Phản hồi 1002](docs/evidence/20261226/reports27.json) chỉ nhận đúng đường dẫn GetData trong ma trận. totalItg2 trong tệp này là API 4173 cũ. Dùng số sau sửa trong bảng dưới. Mốc BCTKHSX và POBCLSGia lấy từ bằng chứng đợt trước vì lần chạy lại không nhận được phản hồi đúng thời hạn.
- [Chromium Lab](docs/evidence/20261226/lab28.json) chỉ ghi đường dẫn, trạng thái HTTP và số lượt bấm. Hai màn SOBKImportGia và INBCTrangThaiKho tự gọi API riêng. 102 báo cáo khác dùng nút Xem báo cáo. Kiểm tra HTTP không thay thế nghiệm thu dữ liệu.

## Số dòng và nhóm (cập nhật đợt 29)

| Báo cáo | 1002 | ITG2 sau sửa (đợt 29) | Kết luận |
|---|---:|---:|---|
| `InBCTonTheoKho` | 6.630 (6.629 VT + 1 tổng; SL `14.787.066,47`) | **6.629 VT + 1 summaryRow** (SL `14.787.066,47`) | **Khớp 100%** sau khi chuyển alias sang `inbctontheokho_hatest` (hàm cũ cắt `06:00:00` theo `HH:MI:SS` thiếu `310.497,70`) và sửa lỗi phân trang trước pivot trong `pgLocal.js` |
| `INBCTonLoTheoViTriDemo` | 1.766 VT / 4.878 lô / 7.270 CT (`13.914` dòng; `ton13 = 4.445.377`) | **1.766 / 4.878 / 7.270 (`13.914` dòng; `ton13 = 4.445.377`)** | **Khớp 100%** cả 3 cấp và tổng `ton13` (kho `KHOTP00`, 20/12 lúc 23:59) |
| `QcBcTHLoiNVL` | 60 dòng (`sum(so_lan_loi) = 67`) | **60 dòng (`sum(so_lan_loi) = 67`)** | **Khớp 100%** số dòng và tổng số lần lỗi |
| `QcBcTLLoiNVL` | Kỳ 01–20/12: **1002 lỗi HTTP 500**; kỳ `01/12/2026`: 277 dòng (`loi=58, tong=277, tile=5800`) | Kỳ 01–20/12: HTTP 200 (2.547 dòng); kỳ `01/12/2026`: **277 dòng (`loi=58, tong=277, tile=5800`)** | **Khớp 100%** trên kỳ `01/12/2026`; kỳ 20 ngày bị 500 phía 1002 |
| `BCTKHSX` | 8 chỉ tiêu, 64 ô | **8 chỉ tiêu, 64 ô** | **Khớp 100% 56/56 ô** của 7 kỳ lịch sử (`T9–T11, tuần 48–51`); chỉ `2026 - T12` chênh (`21.449.172` vs `18.554.045`) do sản xuất sau mốc snapshot 23/12 |
| `POBCLSGia` | 592 (`95` nhóm NCC + `497` cặp) | **537 (`93` nhóm NCC + `444` cặp; `8.880` ô giá)** | Đã sửa `pgReportPivot.js` giữ dòng nhóm NCC `sysorder=1,systotal=1` không sinh cột giả `01/01/1900`. Chênh `55` dòng do `dmgiamuact` nhập lùi ngày sau mốc snapshot 23/12 |
| `QcBkIQCIPQC` | 3.658 (`18.380` ô gốc) | **3.676 (`18.380` ô gốc)** | Cùng `18.380` ô nguồn. SQL xác minh `COUNT(DISTINCT xdimension_yn) = 3.658`; 1002 gộp đè 18 dòng trùng (`9` nhóm) do không có `so_ct/ma_chi_tieu/stt` trong `xdimension_yn`. ITG2 giữ đủ 3.676 dòng đo |
| `INBCViTriKhoTrong` | 3.347 (`KHOTP00`) | 3.356 (`KHOTP00`) | Hàm gốc lọc `ct70bsp.ngay_ct <= current_date` (không có tham số ngày); chênh 9 vị trí sau mốc snapshot 23/12 |
| `BKCTQCDmvt` | 37.668 (`cphan_loai=1`) | 37.641 (`cphan_loai=1`) | Hàm gốc không lọc ngày; chênh 27 dòng danh mục thêm sau mốc snapshot 23/12 |

Bằng chứng đợt 29: [reports29_verify.json](docs/evidence/20261226/reports29_verify.json) và [pivots29.jsonl](docs/evidence/20261226/pivots29.jsonl).

## Điều kiện trước triển khai

1. Chốt quyền DELETE của trigger ở 13 bảng chi tiết theo ISS-013. Không áp dụng quyền Lab cho UAT. Thử lại với tài khoản nghiệp vụ thật. Danh sách tài liệu dùng thêm bảng itg2_app.document_folders được tạo khi mở lần đầu.
2. Hàm SOBCTinhTrangDoiHang gốc tham chiếu bí danh a của ct66 khi lọc đơn vị. Bản sửa thay bí danh bằng b của ph66 trong hàm tạm pg_temp với quyền người gọi, không ghi đè public. Kiểm tra lại sau mỗi lần thay đổi mã PL/pgSQL nguồn. Lab có định danh userinfo chỉ thuộc 001, không có quyền siêu quản trị.
3. Bản xuất danh sách Excel giới hạn 50.000 dòng, có thông báo khi vượt mức. Xuất báo cáo dừng nếu số dòng hoặc nhóm trả về nhỏ hơn tổng. Chưa xác nhận xuất toàn bộ báo cáo cỡ triệu dòng.
4. Còn thiếu đối chiếu các kỳ có dữ liệu cho báo cáo trống, quyền từng nút, nghiệp vụ HDA, nguồn PLC, máy in tem, kiểm tra form thêm và quy trình duyệt/hủy đầy đủ. Xem [câu hỏi HDA](OPEN_QUESTIONS_20261225.md).
