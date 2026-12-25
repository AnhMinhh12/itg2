# Kiểm thử ghi chứng từ ERP/MES · 25/12/2026

**Kết quả chỉ áp dụng cho môi trường thử.** Đã dừng backend 14825 và PostgreSQL tạm. Không cấp thêm quyền, không ghi dữ liệu thử, không khởi động lại hay cập nhật dist cổng 4173. Mã trong workspace đã thay đổi. Backend 4173 có bind mount mã nguồn nên lần nạp lại tiếp theo sẽ đọc thay đổi. Ghi sổ thử cần cả ITG_VOUCHER_LAB=1 và dấu itg2.lab=itg2_voucher_lab trên DB. Không bật thử nghiệm này cho bản vận hành.

## Tái hiện

Chạy từ gốc repo với Docker, Node 24, curl, gói backend đã cài, image postgres:15-alpine và bản sao itg2-full-db. Cổng 14825 cần trống.

    bash scripts/runVoucherLab.sh

Script dùng schema public, itg2_app và các bảng cấu hình chỉ định của bản sao. Không tải giao dịch, tài khoản hay phiên làm việc của người dùng. PostgreSQL tạm có mạng tắt, dữ liệu trong RAM, socket dưới thư mục tạm riêng. Tạo tài khoản và dữ liệu giả, đặt số dòng thống kê ban đầu về 0. Backend thử chỉ nghe trên 127.0.0.1. Script dừng backend và container thử khi thoát. Xem [kiểm kê 29 màn hình](VOUCHER_INVENTORY.md).

## Kết quả đối chiếu

Lượt T160131687 được kiểm tra bằng API, SQL và Chromium. Lượt T160232557 chạy lại bằng script từ database mới. Dòng sổ kiểm tra theo kho riêng của từng lượt.

| Bước | Tồn nguyên liệu | Tồn thành phẩm | Kiểm tra |
| --- | ---: | ---: | --- |
| Đầu kỳ | 100 | 0 | Tạo danh mục, cdvt và cdvt13 thử |
| SO1 | 100 | 0 | Tạo 9, sửa thành 10, duyệt, hủy duyệt, duyệt lại. Sửa sai lưới bị từ chối và hoàn tác cả đầu phiếu lẫn audit |
| PD1 | 100 | 0 | Tạo lệnh 10, tham chiếu đơn bán, lịch máy khớp lệnh |
| PXA | 80 | 0 | Xuất 20, ct70 ghi đúng kho. ct00 Nợ/Có cùng 200 |
| Xác nhận, tem và OQC | 80 | 0 | Hoàn thành 10, tạo tem, chuyển chờ QC, xác nhận đạt mã 3, xác nhận lặp trả 409 |
| PND | 80 | 10 | Nhập 10, ct00 Nợ/Có cùng 100 |
| HDA | 80 | 4 | Xuất 6. Hủy duyệt đưa tồn về 10, duyệt lại còn 4. Không nhân đôi sổ |
| Phiếu nhập rỗng | 80 | 4 | Duyệt trả 409, trạng thái vẫn nháp, xóa nháp thử thành công |

Các API ghi đi qua middleware đăng nhập trên backend thử. Chromium đã mở lại đơn bán, lệnh, tra cứu QC và đối chiếu tồn. Thử riêng nút Không đạt trên OQC với tem chờ giả, HTTP 200 và SQL lưu mã 5. Ánh xạ lấy từ sys_listoptions OQC/TYPE_ST. Chưa thử nhập toàn bộ chuỗi bằng thao tác bấm từng form.

## Vấn đề phát hiện và phạm vi sửa

- Trước sửa, API duyệt đổi status thành 2 nhưng cả ba phiếu không phát sinh ct70. Bản thử gọi post_pxa(json), post_pnd(json), post_hda(json) trong cùng giao dịch với trạng thái, kiểm tra dòng sổ trước commit. Đã cấp DELETE trên ctlo và ctdsbh cho role thử duy nhất trong container tạm. Cần thiết kế quyền ghi sổ giới hạn trước khi triển khai.
- post_pnd lấy dữ liệu tính lại từ ctlo. Với hàng không quản lý lô, serial và vị trí, đã gặp ct70 nhập 10 nhưng tồn lưu vẫn bằng 0. Bản thử gọi thêm inrecalcurrstock_v2 cho các cặp vật tư và kho đó. Đã đối chiếu tồn lưu với công thức tính thử độc lập.
- Bản sửa nguồn kiểm soát mã OQC và trạng thái chờ, giữ audit trong giao dịch, cập nhật bộ đếm sau commit và báo lỗi khi không lưu được lưới có dữ liệu.
- Dữ liệu nhu cầu được tạo bằng SQL thử. Liên kết đơn bán và lệnh do kịch bản cung cấp. Lịch, xác nhận, liên kết phiếu nhập và tem dùng API batch. Chưa có quy trình MRP tự động, phân bổ công suất hoặc ràng buộc chặn nhập khi QC không đạt. Không suy ra liên kết cho các đơn lịch sử.
- HDA trong bộ thử không sinh ct00. Cần xác minh quy trình kế toán bán hàng. Chưa nghiệm thu sổ cái, lô, serial, vị trí, thuế, ngoại tệ, ghi đồng thời hoặc các nghiệp vụ hủy sau giao dịch phụ thuộc. SO1 và PD1 chỉ kiểm tra lưu và chuyển trạng thái, chưa phục dựng đầy đủ phê duyệt nhiều cấp hoặc quy trình tạo lịch giao.
- Chưa đối chiếu hành vi ghi trên 1002. Cần kiểm thử bổ sung từng loại chứng từ, nhất là trạng thái chờ có cờ post_inventory_yn và các thao tác sửa/xóa sau duyệt. Chưa đủ điều kiện thay thế hệ thống gốc.

## Tiếp quản ngày 25/12/2026 · lab T161007619

Mốc cũ T160777299 chạy lại thành công trước sửa. HEAD ffb0e24, 4173 PostgreSQL native syncedAt 2026-12-23T08:02:37.554Z. Không khởi động lại, đổi dist hay cấp quyền trên bản vận hành. Không kết nối được CDP 19225 để kiểm tra UI gốc. Các thay đổi dưới đây chỉ được nghiệm thu trong lab.

### HDA

Chạy `docker exec -i itg2-full-db psql -X -U postgres -d erp_full -v ON_ERROR_STOP=1 < scripts/checkHda.sql`. Đã đọc các truy vấn thành phần trên bản sao với default_transaction_read_only=on. Cả ba mã PXA, PND, HDA có cờ kho/cái 0 và 15 tắt cả hai, 1 bật kho, 2 bật cả hai. Tuy nhiên public.post_hda(json) xóa ct00 theo stt_rec trước rồi đặt _post_ledger_yn := false ngay trước nhánh ghi. Không gọi lại trên phiếu lịch sử vì có nguy cơ mất bút toán.

Trong 169.093 đầu HDA trạng thái 2 có 94.148 khớp ct00 và 95.744 khớp ct70 theo stt_rec và ma_ct, hai tập có thể giao nhau. 23 phiếu trạng thái 1 chỉ có 2 khớp kho. ct00 HDA có 634.916 dòng, ngày cuối 04/10/2024, ct70 HDA tới 23/12/2026. ct00 chỉ thấy PXA, PND, HDF, HDA. Không có kết quả nối ph81gt → ct81gt.stt_rec_hda → ph81 HDA. Chưa chứng minh hệ thống khác ghi thay, thời điểm đổi hàm hay quy tắc kế toán chính thức. Không tự tạo bút toán.

### Thay đổi và bằng chứng

- backend/src/pgWrite.js và pgVoucherPosting.js khóa giao dịch duyệt trong lab, khóa đầu phiếu, bỏ qua duyệt trùng, kiểm tra kho, đơn vị, ĐVT gốc, cờ trạng thái, tồn âm lưu và cân sổ. API voucher/approve thêm targetStatus chuỗi 1 hoặc 15 chỉ từ nháp trong lab. Bỏ duyệt về 0. Giới hạn sửa ở nháp và xóa ở nháp rỗng. Chặn đường ghi chung, batch và import trên nhóm bảng thử. Giới hạn này là biện pháp thử, chưa có bằng chứng cho toàn bộ chuyển trạng thái gốc.
- backend/src/snapshot.js và pgDemandLab.js thêm POST /api/mes/demand chỉ trong lab đơn vị 001. Hàm mfkhsx_po_fc() xóa lần tính trong ngày và ghi lại toàn bộ. Khóa bảng nguồn SO/HDA khi tính. scripts/runVoucherLab.sh cấp INSERT, DELETE trên mfkhsx_po_fc cho role lab, giữ DELETE ctlo và ctdsbh. Cần tách quyền qua hàm giới hạn và rà quyền thực tế trước triển khai. Chưa đồng bộ table_stats cho bảng do hàm gốc thay đổi.
- scripts/voucherTrial.mjs lưu lịch giao ctkhgh qua API SO1. Mã LAB-FG vì hàm loại mã chứa TEST. Tính hai lần được 10, xuất bán 6 rồi tính còn 4. Khi HDA nháp 6 vẫn liên kết, gọi trực tiếp hàm đã ra 4. Thêm HDA hủy 1 có liên kết, hàm ra 3. Hai phép thử trực tiếp dùng itg2_app và rollback. API chặn cả hai với 409, giữ lần tính trước. Chưa rõ 1002 có xóa liên kết hoặc dòng khi hủy. Chưa dùng kết quả này tự tạo PD1.
- T161007619, SO1F81AA04D → PD122650AC8 → PXADDCEC99C → PND9CFB3400 → HDA913E4649. SQL kiểm tra ct70, ct70bsp trống, ct00 PXA 200/200 và PND 100/100. Thử trạng thái 1 rồi 2 cả ba, hai yêu cầu duyệt HDA đồng thời chỉ một thay đổi. Chặn hủy duyệt PND gây âm, xuất vượt tồn, sửa/xóa sau duyệt, batch, PUT, import. Thử duyệt nhóm có ID sau bị thiếu, kiểm tra lại số dòng sổ, nháp, audit, tổng thống kê và tồn. [Chromium](docs/evidence/20261225/T161007619.png) xác nhận WH-T161007619 còn 80 và 4, cả hai chênh lệch 0.
- npm test và npm run build -- --outDir /tmp/itg2build-v25 đã qua. Chạy lại với Python Playwright và Chromium bằng lệnh dưới. scripts/voucherStockUI.py phục vụ build riêng qua intercept và bấm Tính thử, các bước ghi dùng API. Không chạy UI nếu bỏ biến ITG_LAB_BUILD.

    PYTHONPATH=/tmp/htmp-playwright-python ITG_CHROMIUM=/tmp/htmp-playwright-browser/chrome-linux/headless_shell ITG_LAB_BUILD=/tmp/itg2build-v25 bash scripts/runVoucherLab.sh

Còn thiếu BOM/phiên bản, MRP vật tư và công suất, sinh PD1, lịch máy và xác nhận qua nghiệp vụ riêng, điều kiện QC trước nhập, bảo vệ khóa dòng khi sửa nháp đã tham chiếu, đổi kho, lô/serial/vị trí, ngoại tệ và đầy đủ phụ thuộc sau duyệt. Lab từ chối vật tư quản lý chi tiết khi duyệt. Dữ liệu thử cố định kỳ 2026. Chưa đủ điều kiện vận hành thay 1002.
