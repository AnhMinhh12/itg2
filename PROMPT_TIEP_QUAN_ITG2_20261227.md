# Prompt tiếp quản ITG2 sau đợt 28 · 27/12/2026 giờ Việt Nam

Bạn tiếp quản dự án ERP/MES ITG2 tại /home/admin/itg2 trên Ubuntu 192.168.31.10. Giao tiếp, báo tiến độ, viết tài liệu bằng tiếng Việt. Hãy trực tiếp làm tiếp, kiểm tra bằng giao diện và SQL, sửa lỗi có bằng chứng rồi kiểm thử lại. Đừng chỉ lập kế hoạch. Chỉ hỏi khi thiếu quyết định nghiệp vụ, quyền hoặc truy cập thực sự cần thiết.

## Mục tiêu và giới hạn

Khôi phục ITG2 chạy độc lập để thay thế hoàn toàn 3SERP/3SMES gốc http://10.0.6.2:1002. Tuyệt đối tránh hệ thống cũ cổng 1004. Giữ React + Vite, Node.js tự chủ, PostgreSQL 15 container itg2-full-db, DB erp_full, role itg2_app, schema ứng dụng itg2_app. Tận dụng hàm PL/pgSQL, trigger và cấu hình sys_* gốc. Không dùng itg2-postgres cổng 5439 hoặc SQLite làm nguồn nghiệp vụ. Không dữ liệu mẫu trên UAT, không chấp nhận thành công giả, không ép số liệu cho khớp.

- Chỉ đọc 1002 qua Edge CDP. Không thêm, sửa, xóa, lưu, duyệt, hủy hoặc in vật lý. Mở tab mới và chỉ đóng tab do mình tạo. Không ghi token, mật khẩu, cookie, số phiếu hay dữ liệu cá nhân vào tài liệu, Git hoặc log.
- Không chạy post_*, không bật ITG_VOUCHER_LAB trên 4173 hoặc DB chính. Không cấp quyền PostgreSQL vĩnh viễn, không áp dụng scripts/voucherPostingGrants.sql, không đồng bộ snapshot cuối, không setval(), không dùng superuser chạy nghiệp vụ. Mọi thử ghi chỉ qua Lab cách ly bằng scripts/runVoucherLab.sh, đủ hai chốt ITG_VOUCHER_LAB=1 và current_setting('itg2.lab')='itg2_voucher_lab'. Lab cũng đặt tên DB erp_full nên phải kiểm tra container và socket.
- Không tự commit, push, reset, clean, stash, xóa hoặc ghi đè phần việc của người khác. Không tự cutover. Giữ nguyên 4173 trong quá trình đối chiếu. Trước khi triển khai bản sửa lên UAT phải báo rõ phạm vi, thay đổi schema, kiểm tra rollback và có sự đồng ý của người dùng.

## Bắt đầu ngay

1. Chạy pwd, git status --short, git log -1 --oneline, git diff --stat, git diff --check và kiểm tra cả file chưa theo dõi. HEAD lúc bàn giao là 4afce11. **Working tree có nhiều thay đổi chưa commit từ đợt 25–28, chưa push, chưa triển khai lên 4173.** Đọc nội dung thực tế trên ổ đĩa, không checkout lại HEAD.
2. Đọc DOI_CHIEU_ITG2_20261227.md trước, rồi các đợt 25–28 trong KIEM_TOAN_TOAN_BO_ITG2.md, DANH_SACH_LOI_VA_THIEU_SOT.md, TIEN_DO_KHOI_PHUC_ITG2.md, OPEN_QUESTIONS_20261225.md, QUAN_TRI_TAI_KHOAN_20261226.md và DOI_CHIEU_SO_LIEU_20261226.md. Đối chiếu MA_TRAN_200_MAN_HINH.xlsx với docs/evidence/20261226/audit_state_200.json. Đợt 5–6 ghi chung một mục, không đánh số đợt bằng độ dài mảng.
3. Kiểm tra trực tiếp các dịch vụ bằng các lệnh sau. Nếu sandbox chặn Docker hoặc loopback, dùng cơ chế xin quyền chạy ngoài sandbox cho lệnh cụ thể. Không kết luận mất kết nối từ lỗi sandbox.

```bash
cd /home/admin/itg2
curl -fsS --max-time 4 http://127.0.0.1:19344/json/version
curl -fsS --max-time 10 http://192.168.31.10:4173/api/health
docker ps --format '{{.Names}}'
docker inspect itg2full-snapshot-1 --format '{{range .Config.Env}}{{println .}}{{end}}' | grep -E '^ITG_(ENABLE_RBAC|VOUCHER_LAB)='
docker exec itg2-full-db psql -X -U itg2_app -d erp_full -Atc "SELECT current_database(),current_user,current_setting('itg2.lab',true)"
```

4173 dùng itg2full-snapshot-1 và compose.snapshot.yml. Mốc đã thấy là ok=true, dbReady=true, mode=erp_full, engine=postgresql-native, sqliteUsed=false, 600 bảng, 328 truy cập được, ITG_ENABLE_RBAC=1 và chốt ghi sổ tắt. Snapshot 2026-12-23T08:02:37.554Z, tức 15:02:37 ngày 23/12 giờ Việt Nam. Không quy dữ liệu phát sinh sau đó cho lỗi ITG2. Tài khoản kiểm thử IT.ERP, SX.USER, QC.USER, đơn vị 001. Không đưa thông tin xác thực vào Git.

## Những thay đổi cần giữ và kiểm chứng

- FIFO TO2 dùng ct96lo.ln_ct96 để liên kết ct96.ln. Hàm lấy dữ liệu trả ln_ct96 AS ln_item. Đợt 26 đã đính chính giả định sai ở đợt 25. Kiểm tra hai dòng cùng vật tư, đọc lại khóa lịch sử, vượt số lượng và rollback đạt Lab. Chưa xác nhận quy tắc sinh ln_item độc lập cho mọi dữ liệu lịch sử.
- Đã thử khóa nháp SQ1 → SO1 → TO2 → HDA và PR0 → PO1 → YCN → PR1, cả PO1 → PR1. PR1 có thêm nút lấy từ YCN, giữ khóa PO1 nếu có. Còn 578 dòng lịch sử có liên kết PO1 không khớp YCN, cần phân tích. Không suy rộng kiểm thử nháp thành duyệt, ghi sổ và hủy toàn chuỗi.
- DX2 gốc GET /SOAPI/api/Vouchers/HDAAPI/GetData. Đã so 15/15 khóa với ph81 có ma_ct HDA và ma_gd 4. API 4173 cũ trả cả 169.118 HDA. Workspace đã xử lý danh sách, đọc chi tiết, sửa và duyệt. Chưa suy ra quy tắc lập mới từ dữ liệu lịch sử.
- Đã có cây thư mục /Document theo đơn vị, tạo bảng itg2_app.document_folders khi khởi tạo chức năng, cột Nội dung update lấy ghi_chu của MfBOM, phân tách đơn vị cho /api/data, kiểm tra khóa duy nhất WO2 và trùng mã HTTP 409. ISS-013 còn chặn xóa qua trigger trên UAT do 13 bảng con thiếu DELETE. Quyền thử chỉ ở Lab.
- Đã bổ sung xuất XLSX bằng fflate cho danh sách, báo cáo và tab chi tiết. Đã thử 209 vật tư qua nhiều trang. Chưa xác nhận xuất nguyên báo cáo trên 50.000 dòng. 26 PDF A4 và 26 Excel đã thử trên frontend mới đọc API 4173 cũ, một chứng từ mỗi mẫu. DX2 phải truyền filter_ma_gd=4 trong lượt này. Cả 26 khớp số dòng API, 229 dòng chi tiết, 30 trang A4. 23 tổng so_luong khớp, IQC, PQC và QCC chưa có căn cứ cộng. Đây chưa phải nghiệm thu tương đương 1002.
- Đã xử lý bảng xoay và dòng phân cấp trước phân trang trong backend/src/pgReportPivot.js và pgLocal.js. Cấu hình gốc sys_gridconfig, sys_reportparams, sys_listoptions. Báo cáo SOBCTinhTrangDoiHang dùng bản sửa bí danh trong pg_temp vì ma_dvcs ở ph66 b, không nằm trên ct66 a. Kiểm tra lại trên tài khoản giới hạn đơn vị. Không ghi đè hàm public. Kiểm tra thêm việc payload báo cáo còn dùng user_id cố định, đối chiếu ánh xạ userinfo và quyền thực tế trước khi nghiệm thu RBAC.

Bằng chứng nằm ở docs/evidence/20261226/ gồm master_crud27.json, reports27.json, pivots28.jsonl, prints28.json, dx2_28.json và lab28.json. Phân biệt số API cũ trong reports27.json với số chạy mã mới trong pivots28.jsonl. Không dùng phản hồi nhầm màn hình ở extra_reports_batch24.json. Mốc 1002 cũ của BCTKHSX và POBCLSGia nằm trong extra_reports_batch23.json và extra_reports_compare.json.

## Thứ tự làm tiếp

1. Đối chiếu lại 1002 và bản build mới trên các báo cáo còn lệch. Kỳ chuẩn 01–20/12/2026 khi có bộ lọc ngày. Dùng đúng source_route_1002 và api_orig từ state. Với QC, route 1002 là /QC/Report/... trong /Solution/MES/, còn ITG2 là /MES/QC/Report/.... Đợi ứng dụng khởi tạo, nếu bị chuyển về SO1 hoặc Dashboard hãy dùng page.goto lần nữa trong chính tab mới. Xác minh hash, endpoint GetData, mẫu in, gridid, kho, đơn vị, loại phiếu, nhóm và thời gian trước khi nhận kết quả. Nếu tự động timeout, kiểm tra UI và phản hồi thực trong tab mới. Không lấy số dòng của trang đầu làm tổng.
2. Ưu tiên QcBcTLLoiNVL chưa bắt được phản hồi đúng. Tiếp đến POBCLSGia 1002 có 592 dòng so với 444 cặp NCC/vật tư và 8.880 ô giá nội bộ. Kiểm tra nhóm NCC, giá theo ngày, dòng tổng và kiểu xoay gốc. InBCTonTheoKho 6.630 so với 6.635, QcBkIQCIPQC 3.658 so với 3.676, INBCViTriKhoTrong 3.347 so với 3.356, BKCTQCDmvt 37.668 so với 37.641. Hai báo cáo sau phụ thuộc thời điểm, chưa kết luận lỗi. Đối chiếu tập khóa chênh, tổng số lượng và tiền bằng SQL chỉ đọc độc lập. BCTKHSX 8/8, tồn lô 1.766/1.766 vật tư và QcBcTHLoiNVL 60/60 mới khớp số dòng. Cần kiểm từng ô, tổng, trang cuối, export, các kỳ có dữ liệu cho báo cáo từng trả 0.
3. Hoàn thiện 29 mục chứng từ và 55 mục loại list. Mở đối chiếu form thêm, sửa, tab, lookup, trường bắt buộc, quy trình, nút theo vai trò, in và Excel với 1002 chỉ đọc. Thử thao tác ghi trong Lab. 55/55 là kiểm thử API, SQL và đọc lại, chưa kiểm đủ form/ràng buộc. Bảng public không có FK nghiệp vụ khai báo, phải tìm bằng chứng từ trigger, hàm, cấu hình, không tự đặt luật. Không coi 200 đường dẫn mở được là 200 PASS.
4. Phân tích các câu hỏi HDA về ct00 và khóa SO1 sau hủy. Giữ chặn MRP 409 khi HDA chưa duyệt còn liên kết. Không ép sinh bút toán. Theo dõi PLC qua HTMP_3SIOTHUB_DATA, không dùng lịch sử iot_data_production kết thúc 17/07/2023 thay realtime. Máy in QR, Carton, Pallet phải nghiệm thu vật lý.
5. Sau mỗi đợt cập nhật JSON nguồn, lỗi, bằng chứng, ngày giờ Việt Nam và chạy scripts/buildAuditMatrix.py. Kiểm tra lại file Excel đủ 200 dòng dữ liệu, 33 cột và sheet lỗi. Chỉ nâng PASS khi đủ bằng chứng. Báo rõ phần đã kiểm tra, phần chưa đạt, phần đang chạy thực tế và phần mới có ở workspace.

## Lệnh kiểm tra tái lập

```bash
cd /home/admin/itg2
node scripts/testPivotReports.mjs
python3 -B -m unittest scripts.test_compare_reports
export PYTHONPATH=/tmp/htmp-playwright-python
export ITG_CHROMIUM=/tmp/htmp-playwright-browser/chrome-linux/headless_shell
export ITG_LAB_BUILD=$(mktemp -d /tmp/itg2-review.XXXXXXXX)
npm run build -- --outDir "$ITG_LAB_BUILD"
ITG_SCREEN_AUDIT=1 ITG_MASTER_AUDIT="$ITG_LAB_BUILD/masters.json" bash scripts/runVoucherLab.sh
python3 -B scripts/auditVoucherPrints.py
python3 -B scripts/compareQc27.py QcBcTLLoiNVL
TZ=Asia/Ho_Chi_Minh python3 scripts/buildAuditMatrix.py
git diff --check
```

Các script kiểm toán có thể ghi đè bằng chứng cùng tên. Lưu riêng mốc trước khi chạy lại. Đọc scripts/checkPivotReports.mjs trước khi chạy. Cần cấu hình PG xác nhận đúng itg2-full-db, erp_full, itg2_app, chốt Lab tắt. Tránh cấu hình mặc định 5439 của pgLocal.js. npm test là bộ cũ có phần SQLite tạm, không dùng làm bằng chứng nghiệm thu PostgreSQL. Không lưu thông tin đăng nhập hay chứng từ vào bằng chứng. Hãy bắt đầu bằng kiểm tra thực tế, tiếp tục chủ động và báo tiến độ ngắn gọn.
