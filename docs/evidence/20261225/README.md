# Đối chiếu HTTP ITG2 ngày 25/12/2026

[Excel](ITG2_HTTP.xlsx) tổng hợp theo màn hình, đường dẫn, thao tác ghi và loại chứng từ. [JSON](ITG2_HTTP.json) lưu phương thức, đường dẫn, trạng thái và mã lỗi trong lab. Tệp không chứa header, token, nội dung phiếu hay chuỗi truy vấn. Cột route trong test chứng từ lấy từ trường route của yêu cầu nếu có. Trạng thái đích 0 là bỏ duyệt, 1 là chờ, 2 là duyệt, 15 là hủy thử từ nháp. Các phản hồi từ chối được kiểm tra theo kỳ vọng của từng ca.

## Cách đọc

- Lượt Chromium mở riêng từng đường dẫn ITG2 trong scripts/screens.json, chờ mạng ổn định và bấm Xem báo cáo nếu có. Không tự nhập bộ lọc, không thử mọi tab, nút hay quyền. Hash khớp chỉ xác nhận địa chỉ. Mười màn chỉ gọi xác thực khi mở cần tương tác thêm hoặc dùng bộ nhớ trình duyệt.
- Kịch bản scripts/voucherTrial.mjs chạy trên PostgreSQL riêng với dữ liệu giả. Bảng Test chứng từ chỉ tính lời gọi từ helper api, không tính SQL, phép kiểm tra sức khỏe hoặc lần bấm Tính thử riêng của voucherStockUI.py. Tên hàm và bảng trong Excel lấy từ BUSINESS_MAPPING.md và VOUCHER_INVENTORY.md. Chưa xác nhận thực thi từng hàm bằng truy vết SQL.
- Tiêu đề nguồn lấy từ SAU_SUA_ERP_MES_20261224.md. Không có log HTTP 1002 trong đợt này. Không dùng số lượng handler, bảng, nút, màn hình hoặc hàm PostgreSQL để suy ra tổng API gốc. Để đối chiếu cần nhật ký thao tác xem đã bỏ dữ liệu nhạy cảm, kèm tên màn hình, thao tác, phương thức, đường dẫn mẫu và mã phản hồi. Đếm riêng từng phương thức và mẫu đường dẫn, sau đó phân loại hành vi theo nghiệp vụ.
- Nhóm 422 cần kiểm tra trên cùng dữ liệu và bộ lọc. InSO1 gặp 42703 (cột không xác định), InBCTonKho gặp 42601 (cú pháp). BCNXTheoSerial và MESBCSoShotBatThuong gặp 3F000 (schema không tồn tại), trùng hai hàm có phụ thuộc dblink. Không kết luận lỗi hiện hành trên 4173 hoặc 1002 từ dữ liệu lab.

## Tái hiện

Chạy tại thư mục dự án, với cổng 14825 trống, các phụ thuộc của VOUCHER_TRIAL.md, Python Playwright, Chromium và openpyxl. Lệnh thứ ba tạo mới lab, chạy chuỗi chứng từ rồi quan sát 200 màn hình. Dùng bản build riêng. Chỉ sử dụng JSON sau khi test báo PASS.

    node scripts/inventory.mjs --api-only
    npm run build -- --outDir /tmp/itg2-api-25
    PYTHONPATH=/tmp/htmp-playwright-python ITG_CHROMIUM=/tmp/htmp-playwright-browser/chrome-linux/headless_shell ITG_LAB_BUILD=/tmp/itg2-api-25 ITG_SCREEN_AUDIT=1 bash scripts/runVoucherLab.sh
    python3 scripts/screenApiWorkbook.py /tmp/itg2-api-25/ITG2_HTTP.json

Lệnh cuối tạo Excel cạnh tệp JSON. Có thể dựng lại Excel từ bằng chứng đã lưu bằng cách truyền docs/evidence/20261225/ITG2_HTTP.json.
