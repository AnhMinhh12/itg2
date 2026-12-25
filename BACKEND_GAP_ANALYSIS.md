# Khoảng trống backend ITG2 · 2026-12-24

Phạm vi gồm menu ITG2 và catalog erp_full. Có bảng × 80, API riêng × 10, Hàm dự kiến × 84, Chứng từ × 14, Giá khách hàng × 1, SQL riêng × 1, Đã thử UI đóng gói × 6, Có dblink × 2, Tính thử chỉ đọc × 1, Trình duyệt × 1. Chưa nghiệm thu số liệu hoặc đối chiếu hợp đồng 1002. Số mục dưới đây là đầu mối kiểm tra, không phải số lỗi.

## Ưu tiên kiểm chứng

1. Kiểm tra InSO1 theo từng dòng và tổng tiền. STATUS.md ghi nhận editem và ins_where thay cột thiếu bằng 0 hoặc chuỗi rỗng. So sánh cả trường ngoại tệ và liên kết phiếu nhập trước khi chấp nhận.
2. Kiểm tra bộ lọc bị bỏ qua trong documentList và mốc 06:00 trong stock. Dùng cùng ngày dữ liệu, đơn vị, quyền và mẫu báo cáo. Đối chiếu JSON, tổng, phân trang và file xuất.
3. Với dblink, xác định bảng nguồn cần đồng bộ để chạy độc lập. Kiểm tra riêng SOBKImportGia và DMChiPhi từng trả 404 trên 1002, INBCTrangThaiKho cần kiểm tra dạng thẻ theo STATUS.md.
4. Đã thử sáu màn đóng gói trên bản sao, xem PACKAGING.md. Cần đối chiếu với 1002 và thiết bị in. Nhập giá khách hàng và lịch sử ITG2 được mô tả trong PRICE_IMPORT_MES.md. Kiểm tra giới hạn 200 dòng của BOM và firstTablePage. Xác minh từng hàm client thiếu route có được UI gọi hay không trước khi bổ sung. Đối chiếu quyền theo đơn vị và chứng từ với giới hạn ADMIN của snapshot. Kiểm thử lưu, duyệt, hủy, rollback và audit trên bản thử nghiệm tách biệt.
5. Thu dấu vết 1002 cho từng thao tác còn thiếu, gồm phản hồi lỗi, tab con, xuất file. Kiểm kê tác vụ nền và tích hợp ngoài DB riêng.

## 2 mục cần làm rõ nhánh xử lý hoặc bảng

| Route | Loại | Lý do | Hàm hoặc nguồn |
| --- | --- | --- | --- |
| /Handy/PrintQRCode/BCNXTheoSerial | report | Có dblink | bcnxtserialcarton |
| /MES/Report/MESBCSoShotBatThuong | report | Có dblink | bcsoshotbatthuong |

## Truy xuất ERP và MES

Đã kiểm tra tra cứu theo đơn bán, lệnh sản xuất và phiếu lịch máy tại /SO/SO1 và /MES/Production, xem MES_TRACE.md. Chưa có khóa nối trực tiếp nhu cầu đơn bán với lệnh sản xuất. Không đồng nhất mã QC trên tem với kết luận nghiệm thu.

## Tồn kho và phạm vi API

Màn tính tồn hỗ trợ tính thử chỉ đọc, xem INSTANT_STOCK.md. Chưa ghi lại cdvt13. API này chỉ nhận kho, vật tư và trang trên snapshot.

Rà soát ngày 24/12/2026 cho thấy App.jsx chuyển hai workspace sản xuất và tồn kho sang ErpSubpage trong chế độ snapshot. Chín lời gọi production còn lại thuộc luồng cục bộ. Hai API import/prices đã được triển khai. Hai hàm fetchQualityDecisions và evaluateLocalQc chưa thấy nơi gọi ở UI. QualityWorkspace dùng /quality. Xem PRICE_IMPORT_MES.md để biết phạm vi giá loại 3 và kết quả đối chiếu khóa MES.

## 11 lời gọi client chưa khớp snapshot

| HTTP | Client | Nguồn |
| --- | --- | --- |
| GET /api/production/:id/history | fetchProductionHistory | api.js#L23 |
| POST /api/production | saveProduction | api.js#L24 |
| GET /api/production/inventory | fetchMesInventory | api.js#L25 |
| GET /api/production/trace | fetchLotTrace | api.js#L26 |
| GET /api/production/machine-report | fetchMachineReport | api.js#L27 |
| GET /api/production/demand | fetchSalesDemand | api.js#L29 |
| GET /api/production/material-plan | fetchMaterialPlan | api.js#L30 |
| GET /api/production/:id/operations | fetchTaskOperations | api.js#L31 |
| POST /api/production/operations | saveTaskOperations | api.js#L32 |
| GET /api/quality/oqc | fetchQualityDecisions | api.js#L102 |
| POST /api/qc/evaluate | evaluateLocalQc | api.js#L118 |

## Tạo lại bốn tài liệu từ thư mục gốc

    docker exec -i itg2full-snapshot-1 node --input-type=module < scripts/catalog.mjs | node scripts/inventory.mjs

Cần container snapshot có mã trùng workspace và node_modules cục bộ. Kiểm tra lại quy tắc chọn hàm và ánh xạ component khi backend hoặc UI thay đổi. Các ưu tiên nghiệp vụ ở trên dựa trên rà soát ngày 24/12/2026.
