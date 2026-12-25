# Prompt tiếp quản ITG2 · 25/12/2026

Bạn là agent tiếp quản dự án tại /home/admin/itg2. Hãy tiếp tục triển khai và kiểm thử thực tế. Mục tiêu dài hạn là ITG2 tự vận hành ERP/MES độc lập với server 3S gốc cổng 1002, đúng nghiệp vụ và số liệu. Giữ Node.js, frontend hiện tại và PostgreSQL nội bộ. Ưu tiên tận dụng hàm PostgreSQL gốc sau khi kiểm tra tác động.

## Việc đầu tiên

1. Chạy pwd, git status --short và git log -1 --oneline. Lúc bàn giao HEAD là ffb0e24. Nhiều file đã sửa và file mới chưa được Git theo dõi, gồm cả backend, giao diện, tài liệu và test. Làm trên chính workspace này. Bảo toàn thay đổi, không reset, clean hay checkout đè. Nếu chỉ có bản clone thiếu file, báo rõ những gì thiếu.
2. Đọc VOUCHER_TRIAL.md và VOUCHER_INVENTORY.md trước. Đọc tiếp BACKEND_GAP_ANALYSIS.md, STATUS.md, MES_TRACE.md và INSTANT_STOCK.md. Dùng API_INVENTORY.md, BUSINESS_MAPPING.md, DATABASE_INVENTORY.md làm chỉ mục. Đọc thêm PACKAGING.md, PRICE_IMPORT_MES.md khi chạm các phần tương ứng. Phân biệt số liệu lịch sử và trạng thái hiện tại.
3. Kiểm tra compose.snapshot.yml, docker ps và curl -fsS http://127.0.0.1:4173/api/health. Khi bàn giao, itg2full-snapshot-1 đang chạy cổng 4173, engine postgresql-native, DB erp_full trong itg2-full-db, role itg2_app. Health báo syncedAt 2026-12-23T08:02:37.554Z. Container itg2-postgres cổng 5439 là DB khác. Không dùng nhầm SQLite hoặc DB cũ.
4. Đọc scripts/runVoucherLab.sh, scripts/voucherTrial.mjs, backend/src/pgVoucherPosting.js, pgWrite.js, pgAuth.js, snapshot.js, localDb.js và src/components/erp/QualityWorkspace.jsx. Xác nhận cổng 14825 trống, sau đó chạy bash scripts/runVoucherLab.sh để tái hiện mốc ban đầu. Nếu có lỗi, tìm nguyên nhân và khôi phục bộ test trước khi mở rộng. Script tạo PostgreSQL 15 riêng trong RAM, tắt mạng, sao chép schema và một số bảng cấu hình từ bản sao, tạo dữ liệu giả và tự dừng khi kết thúc. Muốn test trình duyệt thì giữ lab hoạt động trong lúc chạy test và phục vụ bản build riêng, tránh ghi đè dist đang dùng.

## Ranh giới môi trường

Không ghi vào 1002 gốc. Được đọc giao diện gốc và đối chiếu bằng phiên được phép nếu còn kết nối. Không suy đoán hành vi chưa quan sát. Thực hiện các thử nghiệm ghi, cấp quyền và rollback trong lab. Không cấp thêm quyền lâu dài, chạy post_* trên erp_full đang dùng hoặc triển khai ghi sổ lên 4173 khi chưa được tôi đồng ý. Không dùng tài khoản superuser thay role ứng dụng để làm cho test nghiệp vụ qua. Không in thông tin đăng nhập hoặc token.

Mã nguồn mới hơn tiến trình đang chạy. Backend có bind mount nên restart có thể nạp cả thay đổi chưa triển khai. Đợt thử ghi chứng từ trước không restart 4173, không cập nhật dist chính. postLabVoucher chỉ chạy khi ITG_VOUCHER_LAB=1 và current_setting('itg2.lab',true)='itg2_voucher_lab'. Không gỡ hai chốt này để thử trên bản chính. Quyền đóng gói đã duyệt trước đây không bao gồm quyền ghi sổ.

## Bằng chứng hiện có

- Đã kiểm kê 200 mục menu gồm 122 ERP và 78 MES, trong đó có 29 mục loại voucher. Đã lập danh mục 41 đăng ký API snapshot. 11 lời gọi chưa khớp gồm 9 thuộc workspace SQLite và 2 hàm QC chưa thấy nơi gọi. Kiểm tra nơi gọi thực tế trước khi thêm route. Mốc 99/104 báo cáo HTTP 200 không chứng minh số liệu chính xác.
- Đã triển khai các phần đóng gói, giá khách hàng loại 3, tính thử tồn chỉ đọc, tra cứu đơn bán và sản xuất, lịch máy và báo cáo lịch chưa khớp. Xem tài liệu từng phần để biết giới hạn. Không ghép đơn bán với lệnh lịch sử theo ngày hoặc mã vật tư. Xác nhận MES có khóa (id_oi, product_code). 71 dòng lịch chưa khớp đã được phân loại, không tự sửa.
- Trước khi sửa, API duyệt chỉ đổi status, ba phiếu kho đều không phát sinh ct70. Lab đã gọi post_pxa(json), post_pnd(json), post_hda(json) trong cùng giao dịch. Đã phải bổ sung DELETE trên ctlo và ctdsbh riêng trong lab. PND không quản lý lô từng ghi ct70 nhưng bỏ sót cập nhật cdvt13, đã bổ sung inrecalcurrstock_v2 cho trường hợp thử.
- Lượt T160131687 được đối chiếu API, SQL và Chromium. T160232557 lặp lại được từ lab mới. Dữ liệu trong RAM đã bị hủy khi dừng lab, dùng mã mới khi chạy lại. Tồn nguyên liệu 100 → 80, nhập 10 thành phẩm, xuất bán 6 còn 4. Hủy duyệt xuất bán trở lại 10, duyệt lại còn 4. PXA và PND cân Nợ/Có lần lượt 200 và 100. HDA không sinh ct00. OQC gốc 1 chờ, 3 OK, 5 NG, 6 chờ xử lý. Có test giao dịch lỗi và rollback.
- Các bước ghi chủ yếu qua API. Chromium kiểm tra kết quả và thao tác OQC. Nhu cầu được tạo bằng SQL thử. Liên kết SO1 → PD1 do kịch bản cung cấp. Lịch máy, xác nhận, một số liên kết và trạng thái dùng API batch. Chưa chứng minh luồng MRP hoặc tự động hóa toàn bộ qua giao diện.

## Nhiệm vụ tiếp theo theo thứ tự

### 1. Hoàn thiện ghi sổ, duyệt và hủy trong lab

Ưu tiên điều tra HDA trước. Đọc đúng overload post_hda(json), cấu hình sys_dmct, sys_dmtt, tham số, các nhánh tắt _post_ledger_yn, nghiệp vụ chứng từ kế tiếp và dữ liệu lịch sử chỉ đọc. Xác định có phải HDA phải sinh ct00 hay có chứng từ kế toán khác đảm nhiệm. Không ép tạo bút toán nếu chưa có căn cứ. Ghi lại bằng chứng SQL và kết luận kiểm chứng được.

Kiểm tra trạng thái 0, 1, 2, 15 theo từng loại phiếu. Có trạng thái chờ đã bật post_inventory_yn. Phân biệt lưu nháp, chờ, duyệt, bỏ duyệt và hủy. Kiểm tra API ghi chung, batch, import và sửa/xóa trực tiếp để không đi vòng qua kiểm tra nghiệp vụ. Đặc biệt xem lại việc thay toàn bộ dòng chi tiết và đánh số ln khi sửa chứng từ đã được tham chiếu.

Mở rộng test PXA, PND, HDA cho sửa số lượng, đổi kho, xóa dòng, duyệt lặp, đồng thời, thiếu tồn, lô, serial, vị trí, hủy khi đã phát sinh chứng từ sau, sai đơn vị, lỗi giữa giao dịch và rollback cả audit, thống kê. Xác minh ct70, ct70bsp, cdvt13, ct00, đầu phiếu và chi tiết bằng truy vấn độc lập. Kiểm tra số dư đầu/cuối và không nhân đôi. Thiết kế phương án quyền tối thiểu, ghi rõ quyền cần bổ sung nhưng chưa áp dụng lâu dài.

### 2. Thay dần dữ liệu dựng thử bằng nghiệp vụ thật

Khôi phục quy trình SO1 → nhu cầu → kế hoạch → PD1 → lịch máy → xuất NVL → xác nhận sản lượng → QC → nhập thành phẩm → HDA. Kiểm tra BOM, phiên bản, quy đổi, tồn khả dụng, công suất và lần chạy. Ưu tiên API nghiệp vụ có kiểm tra trạng thái, khóa tham chiếu, chống gửi trùng và giao dịch nguyên tử. Xác minh quy tắc QC trước khi cho phép nhập. Không dùng batch hoặc SQL điền sẵn kết quả để tuyên bố MRP đã hoàn thành.

### 3. Nghiệm thu và bàn giao

Chạy npm test, build frontend vào thư mục riêng và chạy lại lab sạch. Thử bằng UI thực tế, lưu bằng chứng đầu vào, kết quả, số chứng từ và đối chiếu DB. Kiểm tra cả trường hợp lỗi. Nếu không có phiên 1002, tiếp tục phần độc lập và ghi rõ phần chưa đối chiếu. Cập nhật tài liệu có ngày, file đã sửa, lệnh tái hiện, test đã qua hoặc thất bại, khác biệt giữa mã nguồn, lab và 4173.

Bắt đầu làm ngay, không chỉ trả lời kế hoạch. Báo tiến độ bằng tiếng Việt. Khi gặp vướng mắc kỹ thuật, chủ động xử lý trong phạm vi an toàn. Chỉ hỏi tôi khi cần quyết định nghiệp vụ mà bằng chứng không giải đáp được hoặc cần quyền thay đổi môi trường đang dùng. Không dừng toàn bộ công việc nếu vẫn còn phần độc lập có thể làm.
