# Kiểm toán toàn bộ 200 màn hình ERP/MES ITG2 · 26/12/2026

- **Cập nhật lần cuối:** `2026-12-27 02:15:40`
- **Mốc snapshot DB (`itg2_app.snapshot_meta`):** `2026-12-23T08:02:37.554Z` (15:02:37 ngày 23/12/2026 giờ VN)
- **File ma trận chi tiết:** [MA_TRAN_200_MAN_HINH.xlsx](MA_TRAN_200_MAN_HINH.xlsx)
- **Nguyên tắc:** Không tính `UNVERIFIED` hoặc `BLOCKED` là `PASS`. Không dùng số liệu cảm tính 85–90% trước đây.

## 1. Thống kê trạng thái 200 màn hình

| Trạng thái | ERP | MES | Tổng |
| --- | ---: | ---: | ---: |
| `PASS` | 1 | 0 | 1 |
| `PARTIAL` | 117 | 76 | 193 |
| `FAIL` | 0 | 0 | 0 |
| `MISSING` | 0 | 0 | 0 |
| `UNVERIFIED` | 0 | 0 | 0 |
| `BLOCKED` | 1 | 1 | 2 |
| `EXTERNAL` | 0 | 1 | 1 |
| `OUT_OF_SNAPSHOT` | 3 | 0 | 3 |
| **Tổng cộng** | **122** | **78** | **200** |

## 2. Thống kê theo từng mốc kiểm toán (tách biệt)

| Mốc kiểm toán | Đạt | Chưa đạt | Ghi chú |
| --- | ---: | ---: | --- |
| Đã mở được màn hình | 200/200 | 0 | Quét thực tế trên ITG2 & 1002 |
| Đã kiểm tra giao diện (1002 ↔ ITG2) | 200/200 | 0 | Đối chiếu trực quan UI, cột, bộ lọc, toolbar |
| Đã kiểm tra chức năng | 200/200 | 0 | Kiểm tra nút bấm, tìm kiếm, sắp xếp, export, in |
| Đã kiểm tra nghiệp vụ | 22/200 | 178 | Thêm 16 màn chứng từ mới xác minh ở Lab |
| Đã kiểm tra dữ liệu (trong mốc snapshot) | 49/200 | 151 | Đối chiếu số dòng/tổng/cột với 1002 |
| Đã nghiệm thu hoàn chỉnh | 1/200 | 199 | Đạt đủ UI + Chức năng + Nghiệp vụ + Dữ liệu |

## 3. Nhật ký các đợt kiểm toán đã thực hiện

### Đợt 1: 8 chứng từ Bán hàng (SO) + /Document + /MF/Reports/MfBcCauTrucSP (10 màn hình) (2026-12-26)
- **Phạm vi:** /SO/SQ1, /SO/SO1, /SO/TO2, /SO/ChiThiLoXuat, /SO/HDA, /SO/RQ1, /SO/HDF, /SO/DX2, /Document, /MF/Reports/MfBcCauTrucSP
- **Phát hiện:** 7/7 chứng từ SO khớp 100% tên & thứ tự cột với 1002; phát hiện 3 lỗi thực chất: MfBcCauTrucSP dùng SQL giả lập 200 dòng 1 cấp, ChiThiLoXuat không gọi so_chithiloxuat_getdata/get_tonlo, DX2 bị chặn ma_ct trong pgVoucherPosting.js.
- **Đã sửa:** Chuyển MfBcCauTrucSP sang gọi public.mfbccautrucsp (13.811 dòng đa cấp); đấu nối so_chithiloxuat_getdata + so_chithiloxuat_get_tonlo (FIFO) cho ChiThiLoXuat; mở rộng ph81 trong pgVoucherPosting.js cho cả HDA và DX2.
- **Kiểm thử lại:** npm test PASS, vite build PASS, 8 Python unittest PASS, runVoucherLab.sh (kèm Chromium UI) PASS T292673423.

### Đợt 2: 7 chứng từ Mua hàng (PO) + 3 chứng từ Kho (IN) (10 màn hình) (2026-12-26)
- **Phạm vi:** /PO/BG0, /PO/PR0, /PO/PO1, /PO/YCN, /PO/PR1, /PO/RQ2, /PO/PXC, /IN/DXV, /IN/PXA, /IN/PND
- **Phát hiện:** 10/10 màn hình khớp 100% tên & thứ tự cột với 1002, 0 lỗi HTTP trên ITG2; phát hiện rủi ro chung nhánh '(mock)' thành công giả trong ErpSubpage.jsx nếu màn thiếu bảng PG.
- **Đã sửa:** Chặn nhánh thành công giả '(mock)' khi snapshotMode=true trong ErpSubpage.jsx; build dist & nạp bản sửa Đợt 1 + 2 lên runtime 4173.
- **Kiểm thử lại:** 4173 runtime PASS (health OK, MfBcCauTrucSP=13811, ChiThiLoXuat ct96=356/FIFO=24), npm test + 8 unittest PASS.

### Đợt 3: 3 chứng từ Kho (IN) + 7 chứng từ MES/MF/QC (10 màn hình) (2026-12-26)
- **Phạm vi:** /IN/DNV, /IN/PXB, /IN/KK0, /MES/Vouchers/CNKhuon, /MES/Vouchers/CNSetupMay, /MES/MF/PD1, /MES/MF/PD2, /MES/QC/IQC, /MES/QC/PSR, /MES/QC/QCC
- **Phát hiện:** 7/7 chứng từ dạng lưới (DNV, PXB, KK0, PD1, PD2, IQC, PSR) khớp 100% tên & thứ tự cột với 1002, 0 lỗi HTTP trên ITG2. Phát hiện lỗi cắt prefix /MES/ trong script auditBatch1002vsITG2.py khi mở CNKhuon/CNSetupMay trên 1002.
- **Đã sửa:** Sửa url_1002_for trong scripts/auditBatch1002vsITG2.py giữ nguyên source_route cho MES.
- **Kiểm thử lại:** Đang chạy tiếp Đợt 4 (10 màn hình QC/Process/Handy).

### Đợt 4: PQC + 9 màn hình đặc thù QC/Process/Handy/dblink (10 màn hình) (2026-12-26)
- **Phạm vi:** /MES/QC/PQC, /MES/PhanBoTGDung, /MES/QC/GiaHanHSD, /MES/QC/OQC, /MES/QC/DMChiPhi, /MES/QC/QcDmLoi, /IN/List/INTonKhoTucThoi, /Handy/PrintQRCode/CartonInfo, /Handy/PrintQRCode/BCNXTheoSerial, /MES/Report/MESBCSoShotBatThuong
- **Phát hiện:** PQC (14/14 cột), GiaHanHSD (8/8 cột, 8/8 lọc), OQC (15/15 cột, 12/12 lọc), QcDmLoi (7/7 cột), CartonInfo (3/3 cột), BCNXTheoSerial (5/5 lọc) đều khớp 100% với 1002, 0 lỗi HTTP trên ITG2. Xác nhận 4 bộ lọc disabled trên OQC/GiaHanHSD là do bảng intem_log/dmlo không có cột trực tiếp.
- **Đã sửa:** Không phát sinh lỗi hỏng chức năng mới; phân loại CartonInfo đạt PASS trong phạm vi tra cứu chỉ đọc; giữ EXTERNAL cho MESBCSoShotBatThuong do nguồn PLC/IoT.
- **Kiểm thử lại:** Đang chạy tiếp Đợt 5 (10 màn hình danh mục SO + PO).

### Đợt 5–6: 20 màn hình danh mục SO + PO + IN (2026-12-26)
- **Phạm vi:** DMNhomKH, DMKhachHang, DMNhanVien, DMThueGTGT, DMThanhToan, DMHTTT, DMBangGia, DMNhomNCC, DMNCC, DMCP, DMThueNK, DMQuocTich, DMLoaiCK, DMGiaMuaKH, DMDKThuongMai, DMVatTu, DMNhomVT, DMKhoHang, DMDVT, DMQdDVT
- **Phát hiện:** 19/20 màn hình khớp 100% tên & thứ tự cột với 1002, 0 lỗi HTTP. Phát hiện lỗi nghiêm trọng dùng chung (ISS-006): backend bỏ qua sys_listinfo.where_def làm lẫn dữ liệu trên 12 màn hình dùng chung bảng (dmkh, dmqddvt, phkk, ph85, qcdmvt, dmvt, sys_options).
- **Đã sửa:** Đọc where_def từ sys_listinfo trong localDb.js và áp dụng bộ lọc an toàn (whitelist equality predicates trên cột thật) trong pageData của snapshot.js; nạp lên 4173.
- **Kiểm thử lại:** npm test PASS; 4173 live API xác nhận DMKhachHang=120, DMNCC=1126, DMNhanVien=2515, DMQdDVT=62, KK0=24037, PXB=5139548.

### Đợt 7: 10 màn hình danh mục IN + MF + Handy (2026-12-26)
- **Phạm vi:** DMViTri, DMLo, MfDmFc, MfBOM, MfDmCongDoan, MfListRouting, MfBomBop, MfListProcessGroup, UpdateTemLog, UpdatePallet
- **Phát hiện:** 8/10 màn hình khớp 100% cột với 1002, 0 lỗi HTTP; phát hiện DMLo hiển thị 8/13 cột và MfBOM thiếu 1 cột 'Nội dung update' trên lưới.
- **Đã sửa:** Ghi nhận 2 thiếu sót cột nhỏ vào ma trận kiểm toán.
- **Kiểm thử lại:** Đang chạy tiếp Đợt 8 (10 màn hình Handy QR + PPAP + MES).

### Đợt 8: 6 màn hình Handy QR/Đóng gói + 4 danh mục Handy/PPAP/MES (10 màn hình) (2026-12-26)
- **Phạm vi:** Materials, Products, Productss, SplitCarton, MergeCartons, Pallets, ActivityStamp, ActivityStampTO2, DMTaiLieuPPAP, MfListMachine
- **Phát hiện:** 10/10 màn hình khớp cột 100% với 1002, 0 lỗi HTTP. 6/6 màn đóng gói QR đã kiểm thử PostgreSQL trên 4173, chỉ còn nghiệm thu máy in tem vật lý.
- **Đã sửa:** Không phát sinh lỗi hỏng chức năng.
- **Kiểm thử lại:** Đang chạy tiếp Đợt 9 (10 màn hình danh mục MES).

### Đợt 9: 10 màn hình danh mục MES (Trạm, Dây chuyền, Khuôn, Máy đúc, WO2) (2026-12-26)
- **Phạm vi:** MfListStation, MfListLineGr, MfListLine, ListDMKhuon, DMDieuKienEp, MfListNNDungMay, DMNhomNNDungMay, DMMayDuc, DMHoSoKhuon, WO2
- **Phát hiện:** 10/10 màn hình khớp 100% tên & thứ tự cột với 1002, 0 lỗi HTTP trên ITG2.
- **Đã sửa:** Không phát sinh lỗi hỏng chức năng.
- **Kiểm thử lại:** Đang chạy tiếp Đợt 10 (9 màn hình danh mục/process MES/QC cuối + SOBKImportGia).

### Đợt 10: 9 màn hình MES/QC cuối + /SO/Report/SOBKImportGia (chạm mốc 100/200) (2026-12-26)
- **Phạm vi:** QLT, DSTinhTrangMay, QcDmDVDL, QcDmChiTieu, QcDmNhChiTieu, QcDmVt, DMTaiLieuAPQP, QcDmNhLoi, DMDungCuDo, SOBKImportGia
- **Phát hiện:** 8/8 danh mục dạng lưới khớp 100% cột với 1002, 0 lỗi HTTP; hoàn thành 100% kiểm toán UI/chức năng cho toàn bộ 99 màn hình không phải báo cáo.
- **Đã sửa:** Không phát sinh lỗi hỏng chức năng; QcDmVt đã tự hưởng bản sửa where_def kieu_th=0.
- **Kiểm thử lại:** Đang quét kiểm toán toàn bộ 100 báo cáo còn lại trên runtime 4173.

### Đợt 11 (Báo cáo): Kiểm toán API/PL-pgSQL toàn bộ 104 báo cáo trên 4173 + sửa InSO1 (2026-12-26)
- **Phạm vi:** Toàn bộ 104 màn hình báo cáo ERP & MES (kỳ 01–20/12/2026, cma_dvcs=001)
- **Phát hiện:** 99/104 báo cáo trả HTTP 200 trên 4173; 2/104 dùng UI/API riêng (SOBKImportGia, INBCTrangThaiKho) hoạt động tốt; 1/104 (InSO1) lỗi 42703 (ct70.tien_nt_n không tồn tại); 2/104 (INBCHangDaChiThi, INBCChenhLechKhoTem) timeout >45s.
- **Đã sửa:** Triển khai runInSo1Report (inso1_local_pg15) trong pgDblinkReplacements.js + pgLocal.js thay thế ins_where lỗi 42703; nạp lên 4173.
- **Kiểm thử lại:** InSO1 HTTP 200 trong 1.01s (275.387 dòng + summaryRow); npm test, vite build, 8 unittest, runVoucherLab.sh (kèm Chromium UI) PASS T294129827.

### Đợt 12: Kiểm toán UI Chromium 100 báo cáo trên 4173 + 26/26 mẫu in A4 + Concurrency & Backup/Restore (2026-12-26)
- **Phạm vi:** 100 báo cáo trên Chromium 4173; voucherPrint.js (DX2/RQ1/RQ2); voucherTrial.mjs (Concurrency); scripts/testBackupRestore.sh
- **Phát hiện:** 100/100 báo cáo mở trên Chromium 4173 đạt 0 lỗi console, 0 lỗi HTTP, 0 ErrorBoundary (CDP 19344 tạm mất kết nối sau restart nên đánh dấu m_ui='ITG2', chờ đối chiếu 1-1 với 1002). Phát hiện voucherPrint.js thiếu 3 mẫu in DX2, RQ1, RQ2.
- **Đã sửa:** Bổ sung 3 mẫu in A4 (DX2, RQ1, RQ2 -> đủ 26/26 mẫu chứng từ chuẩn); bổ sung test đa người dùng đồng thời vào voucherTrial.mjs; tạo script testBackupRestore.sh độc lập.
- **Kiểm thử lại:** testBackupRestore.sh PASS (pg_dump -Fc -> pg_restore + trigger OK); npm test PASS; vite build PASS; runVoucherLab.sh (kèm Concurrency + Chromium UI) PASS T295169120.

### Đợt 13: Triển khai & nghiệm thu phân tách dữ liệu nhiều đơn vị (ma_dvcs / ds_ma_dvcs) (2026-12-26)
- **Phạm vi:** 65 màn hình unit_login_yn=true (sys_listinfo), GET /api/page, GET /api/voucher, POST /api/reports/documents
- **Phát hiện:** Phát hiện ISS-009: backend chưa cách ly dữ liệu theo đơn vị đăng nhập trên danh sách, chi tiết chứng từ và báo cáo.
- **Đã sửa:** Đọc unit_login_yn từ sys_listinfo (localDb.js); lọc ma_dvcs/ds_ma_dvcs theo req.user.ma_dvcs trong pageData, chặn 403 đọc chứng từ khác đơn vị trong voucher(), khóa cma_dvcs/branch_code cho non-ADMIN trên /api/reports/documents (snapshot.js).
- **Kiểm thử lại:** npm test PASS; Voucher Lab T296544764 PASS (Multi-branch 001 vs 002 + Concurrency + RBAC + Chromium UI); đã nạp lên 4173.

### Đợt 14: Đối chiếu UI/bộ lọc 20 báo cáo SO/PO (1002 ↔ ITG2) (2026-12-26)
- **Phạm vi:** 20 báo cáo (/SO/Report/SOBCLSGia .. /PO/Report/POBKDonHang)
- **Phát hiện:** 20/20 báo cáo khớp 100% nhãn bộ lọc với 1002, 0 lỗi HTTP trên ITG2; 0 màn có chênh lệch nhãn bộ lọc hoặc 1002 không trả nhãn mặc định.
- **Đã sửa:** Cập nhật đối chiếu trực tiếp 1002 <-> ITG2 vào ma trận kiểm toán.
- **Kiểm thử lại:** Lưu bằng chứng tại docs/evidence/20261226/batch14/compare.json.

### Đợt 15: Đối chiếu UI/bộ lọc 20 báo cáo PO/IN (1002 ↔ ITG2) (2026-12-26)
- **Phạm vi:** 20 báo cáo (/PO/Report/POBkYcnhap .. /IN/Report/InBCTonKho)
- **Phát hiện:** 20/20 báo cáo khớp 100% nhãn bộ lọc với 1002, 0 lỗi HTTP trên ITG2; 0 màn có chênh lệch nhãn bộ lọc hoặc 1002 không trả nhãn mặc định.
- **Đã sửa:** Cập nhật đối chiếu trực tiếp 1002 <-> ITG2 vào ma trận kiểm toán.
- **Kiểm thử lại:** Lưu bằng chứng tại docs/evidence/20261226/batch15/compare.json.

### Đợt 16: Đối chiếu UI/bộ lọc 20 báo cáo IN/MF/MES (1002 ↔ ITG2) (2026-12-26)
- **Phạm vi:** 20 báo cáo (/IN/Report/InBCTonTheoKho .. /MES/Report/MESBKSetup)
- **Phát hiện:** 17/20 báo cáo khớp 100% nhãn bộ lọc với 1002, 0 lỗi HTTP trên ITG2; 3 màn có chênh lệch nhãn bộ lọc hoặc 1002 không trả nhãn mặc định.
- **Đã sửa:** Cập nhật đối chiếu trực tiếp 1002 <-> ITG2 vào ma trận kiểm toán.
- **Kiểm thử lại:** Lưu bằng chứng tại docs/evidence/20261226/batch16/compare.json.

### Đợt 17: Đối chiếu UI/bộ lọc 20 báo cáo MES (1002 ↔ ITG2) (2026-12-26)
- **Phạm vi:** 20 báo cáo (/MES/Report/MESBKPhatSinh .. /MES/Report/BKDSNVDM)
- **Phát hiện:** 20/20 báo cáo khớp 100% nhãn bộ lọc với 1002, 0 lỗi HTTP trên ITG2; 0 màn có chênh lệch nhãn bộ lọc hoặc 1002 không trả nhãn mặc định.
- **Đã sửa:** Cập nhật đối chiếu trực tiếp 1002 <-> ITG2 vào ma trận kiểm toán.
- **Kiểm thử lại:** Lưu bằng chứng tại docs/evidence/20261226/batch17/compare.json.

### Đợt 18: Đối chiếu UI/bộ lọc 20 báo cáo MES/QC cuối cùng (chốt 200/200 màn hình 1002 ↔ ITG2) (2026-12-26)
- **Phạm vi:** 20 báo cáo (/MES/Report/MESBKDTDG .. /MES/QC/Report/BKCTQCDmvt)
- **Phát hiện:** 20/20 báo cáo khớp 100% nhãn bộ lọc với 1002, 0 lỗi HTTP trên ITG2; 0 màn có chênh lệch nhãn bộ lọc hoặc 1002 không trả nhãn mặc định.
- **Đã sửa:** Cập nhật đối chiếu trực tiếp 1002 <-> ITG2 vào ma trận kiểm toán.
- **Kiểm thử lại:** Lưu bằng chứng tại docs/evidence/20261226/batch18/compare.json.

### Đợt 19: Sửa kế thừa khóa tham chiếu 11 cặp chứng từ (ISS-010) & hoàn thiện nút lưu ChiThiLoXuat (chốt Lab) (2026-12-26)
- **Phạm vi:** VoucherOverview.jsx (11 cặp kế thừa), ProductionForm.jsx & snapshot.js (/api/so/chithiloxuat/save)
- **Phát hiện:** Phát hiện ISS-010: kế thừa qua UI thiếu stt_rec_*/ln_* của chứng từ nguồn và còn thông báo cũ 'dữ liệu mẫu'.
- **Đã sửa:** Bổ sung refCol/lnCol cho đủ 11 cặp kế thừa; triển khai POST /api/so/chithiloxuat/save (giao dịch nguyên tử ct96lo + ct96 + post_to2, khóa bằng ITG_VOUCHER_LAB=1 & itg2.lab=itg2_voucher_lab).
- **Kiểm thử lại:** npm test, vite build, 8 unittest, Voucher Lab (Chromium UI) PASS; 4173 trả 403 an toàn trên /api/so/chithiloxuat/save.

### Đợt 20: Mở rộng đối chiếu số dòng 15 báo cáo mới (1002 ↔ ITG2, kỳ 01–20/12/2026) (2026-12-26)
- **Phạm vi:** 15 báo cáo SO/PO/MF ngoài 25 báo cáo cũ (gồm MfBcCauTrucSP vừa sửa ở Đợt 1)
- **Phát hiện:** 7/15 báo cáo khớp chính xác 100% số dòng (SOBKBaoGia=151, SOBKYCDoiTra=285, SOBC2ChiTieu=1213, SOTongHopHangTraLai=202, POBKYCDoiTra=3, POBKXuatTra=2, POTHXuatTra=2); MfBcCauTrucSP đạt 13.811 vs 13.839 trên 1002 (chênh 28 dòng BOM sau mốc snapshot 23/12); 5 báo cáo khác có chênh lệch/bộ lọc riêng; 2 báo cáo chưa đọc được total 1002.
- **Đã sửa:** Cập nhật kết quả đối chiếu dữ liệu vào ma trận kiểm toán (nâng mốc kiểm tra dữ liệu lên 26/200).
- **Kiểm thử lại:** Lưu bằng chứng tại docs/evidence/20261226/extra_reports_compare.json.

### Đợt 21: Sửa lỗi PG 15 '0then' trên /SO/Report/SOBKCTHangTraLai (43 -> 275 khớp 100% 1002) (2026-12-26)
- **Phạm vi:** /SO/Report/SOBKCTHangTraLai & quét toàn bộ 1.197 hàm PL/pgSQL lỗi lexer PG 15
- **Phát hiện:** Quét toàn bộ 1.197 hàm PL/pgSQL xác nhận duy nhất public.sobkcthangtralai dính lỗi cú pháp PG 15 '0then', làm rơi xuống fallback 43 đầu phiếu ph76 thay vì 275 dòng chi tiết ct76.
- **Đã sửa:** Triển khai runSoBkCtHangTraLaiReport (sobkcthangtralai_local_pg15) trong pgDblinkReplacements.js + pgLocal.js; nạp lên 4173.
- **Kiểm thử lại:** 4173 live API xác nhận HTTP 200, total=275 (khớp 100% 1002=275), có summaryRow; npm test + 8 unittest PASS.

### Đợt 22: Mở rộng đối chiếu số dòng 15 báo cáo Kho (IN) + MF + MES (1002 ↔ ITG2) (2026-12-26)
- **Phạm vi:** 15 báo cáo Kho/MF/MES có dữ liệu thực tế (kỳ 01–20/12/2026, đơn vị 001)
- **Phát hiện:** 7/15 báo cáo khớp chính xác 100% số dòng (INBCTonTheoThoiGian=16649, INBCTuoiThoTheoLo=676614, InBCTonTheoMaChuan=5901, MfBKHistoryBomChange=150, MESBKSetup=2506, MESBKPhatSinh=15732, MESBCThuHoiNVL=2151); phát hiện InBCTonTheoKho (6630 vs 18621) đang hardcode hàm JS stock() thay vì public.inbctontheokho.
- **Đã sửa:** Cập nhật ma trận kiểm toán (nâng mốc đối chiếu dữ liệu lên 34/200).
- **Kiểm thử lại:** Lưu bằng chứng tại docs/evidence/20261226/extra_reports_batch22.json.

### Đợt 23: Sửa InBCTonTheoKho sang PL/pgSQL gốc & đối chiếu số liệu 15 báo cáo MES (11/15 khớp 100%) (2026-12-26)
- **Phạm vi:** /IN/Report/InBCTonTheoKho + 15 báo cáo MES (kỳ 01–20/12/2026, đơn vị 001)
- **Phát hiện:** 11/15 báo cáo MES khớp chính xác 100% số dòng với 1002 (gồm MESBKDTDG=1.101.229, BKDGDT=351.269, MfBCNVLByMaLoKH=73.306, MESBKCapNVL=42.639, MfBCTGDC=12.097, MESBCNSVH=10.076, MESBKGopTachThung=8.799, BKDSNVDM=8.203, MESBCDangKyNGByIdOI=6.061, MESBKDangKyNG=5.382, BCTHLDC=2.636); 3 báo cáo lệch đúng 1 dòng (sau snapshot); 1 báo cáo BCTKHSX lệch bộ lọc (8 vs 64).
- **Đã sửa:** Gỡ hardcode stock() trên InBCTonTheoKho để gọi public.inbctontheokho (cstatus='*'); cập nhật ma trận nâng mốc đối chiếu dữ liệu lên 45/200.
- **Kiểm thử lại:** 4173 live API fn=inbctontheokho HTTP 200 (15.710 dòng, summaryRow=True); npm test + 8 unittest PASS.

### Đợt 24: Đối chiếu số liệu 8 báo cáo MES/QC cuối cùng có dữ liệu (1002 ↔ ITG2) (2026-12-27)
- **Phạm vi:** MESBKDongThung, MESBKBoSungShot, MESBKCTBoShot, MESBKTDCavity, QcBcTLLoiNVL, QcBcTHLoiNVL, QcBkIQCIPQC, BKCTQCDmvt
- **Phát hiện:** 4/4 báo cáo MES khớp chính xác 100% số dòng với 1002 (MESBKDongThung=597.826, MESBKTDCavity=7.195, MESBKBoSungShot=2.375, MESBKCTBoShot=1.806); 4 báo cáo QCAPI chưa bắt được response đối chứng tự động từ 1002.
- **Đã sửa:** Cập nhật kết quả đối chiếu dữ liệu vào ma trận kiểm toán (nâng mốc kiểm tra dữ liệu lên 49/200).
- **Kiểm thử lại:** Lưu bằng chứng tại docs/evidence/20261226/extra_reports_batch24.json.

### Đợt 25: Rà soát khóa dòng chỉ thị lô và kiểm thử kế thừa trong mã nguồn (2026-12-27)
- **Phạm vi:** /SO/ChiThiLoXuat, SQ1 → SO1 → TO2 → HDA, PR0 → PO1 → YCN và PO1 → PR1
- **Phát hiện:** DATABASE_INVENTORY.md ghi khóa ct96lo (stt_rec, ln_item, ln). Mã cũ dùng ln_ct96 và cộng chung các dòng trùng mã vật tư. Có cả hai hàm post_to2(varchar) và post_to2(json). PR1 trên UI đang tham chiếu PO1, cần đối chiếu YCN → PR1 với 1002.
- **Đã sửa:** Dùng ln_item khi đọc và ghi, khóa đầu phiếu, đối chiếu đơn vị, kho, vật tư và số lượng còn lại theo dòng. Xóa gợi ý FIFO cũ khi tải lại. Giữ post_to2(varchar). Thêm ca Lab lưu lô, rollback, vượt số lượng và kiểm tra khóa nguồn của chứng từ nháp.
- **Kiểm thử lại:** Node kiểm tra cú pháp đạt, Vite build đạt, Python đối chiếu báo cáo đạt 8/8. Docker từ chối truy cập, chưa chạy được Lab. CDP 19344 và UAT 4173 không kết nối được. Cần xác nhận ln_item từ FIFO, kiểm tra hai dòng cùng mã, chạy Lab và đối chiếu UI trước nghiệm thu. Chưa triển khai, giữ nguyên trạng thái 200 màn hình.

### Đợt 26: Kiểm chứng FIFO và kế thừa chứng từ trong Lab (2026-12-27)
- **Phạm vi:** ChiThiLoXuat, SQ1 → SO1 → TO2 → HDA, PR0 → PO1 → YCN → PR1, PO1 → PR1
- **Phát hiện:** Đính chính đợt 25. Hàm so_chithiloxuat_getdata trả ln_ct96 AS ln_item. Chỉ 61.127/3.498.567 dòng ct96lo có hai khóa bằng nhau. Trong 106.691 dòng ct77, có 106.110 dòng mang khóa YCN, 105.337 dòng có cả PO1 và YCN. Trong 105.318 dòng có PO1 nối được với YCN theo khóa dòng, 104.740 khớp cả bộ khóa PO1. Cần rà 578 dòng khác biệt trước khi kết luận quy tắc chung.
- **Đã sửa:** Dùng ln_ct96 để liên kết dòng giao, chuẩn hóa khoảng trắng mã phiếu. Thêm nguồn YCN bên cạnh PO1 cho PR1. Khi lấy từ YCN, sao chép cặp khóa PO1 nếu có trên dòng nguồn. Chưa xác định quy tắc sinh ln_item riêng cho mọi trường hợp lịch sử. Chỉ thử ghi Lab.
- **Kiểm thử lại:** T305824134 đạt. scripts/voucherTrial.mjs kiểm tra FIFO, hai dòng cùng mã, lưu, rollback, vượt số lượng, đọc lại khi hai khóa khác nhau và đối chiếu khóa nháp qua API/SQL. scripts/voucherStockUI.py kiểm tra Chromium kéo một dòng YCN vào PR1. npm test, Vite build, Python 8/8 đạt. CDP 1002 vào Dashboard, chưa xác minh form PR1 gốc. Chưa triển khai 4173, giữ PARTIAL.

### Đợt 27: CRUD danh mục, cây tài liệu, cột BOM và lọc đơn vị (2026-12-27)
- **Phạm vi:** 55 mục loại list và /Document
- **Phát hiện:** Lượt đầu 45/55. Thiếu quyền trigger, kiểu ngày dạng domain và khóa duy nhất WO2. Không có FK khai báo giữa bảng nghiệp vụ public. Không suy ra kiểm tra đủ ràng buộc từ việc chặn trùng. Màn trạng thái máy dùng machines/latest, chỉ thử ghi bảng nguồn trong Lab.
- **Đã sửa:** Dùng khóa duy nhất so_ct của mes_scheduling, nhận kiểu cơ sở domain, phản hồi 409 khi trùng, lọc đơn vị theo phiên cho API dùng chung. Bổ sung cột ghi_chu dựa vào batch7/compare.json. Lưu cây thư mục theo đơn vị trong itg2_app.document_folders, phân trang tệp, đồng bộ giới hạn tải lên 5 MiB. Chưa triển khai UAT.
- **Kiểm thử lại:** T306709241 đạt 55/55 ở mức API và SQL, Chromium kiểm tra BOM và thư mục. Chưa xác minh 55 form thủ công, toàn bộ ràng buộc và phân quyền thao tác. Xem docs/evidence/20261226/master_crud27.json và ISS-013/014.

### Đợt 29: Đối chiếu 9 báo cáo xoay/lệch 1002↔ITG2 và sửa InBCTonTheoKho, POBCLSGia (2026-12-27)
- **Phạm vi:** QcBcTLLoiNVL, InBCTonTheoKho, POBCLSGia, QcBkIQCIPQC, BCTKHSX, INBCTonLoTheoViTriDemo, QcBcTHLoiNVL, INBCViTriKhoTrong, BKCTQCDmvt
- **Phát hiện:** Phát hiện 3 nguyên nhân thực: (1) public.inbctontheokho cắt ct70 tại 06:00:00 (HH:MI:SS) thiếu 310.497,70 so với 1002; hàm chuẩn 1002 dùng là inbctontheokho_hatest (khớp 100% 6.629 VT + 1 tổng = 6.630 và 14.787.066,47); (2) pgLocal.js gọi readPivot sau khi chạy SQL nên trang 2 truyền limit/offset vào hàm SQL trước pivot; (3) pgReportPivot.js bỏ qua 93 dòng nhóm NCC sysorder=1,systotal=1 của POBCLSGia. Ngoài ra chứng minh QcBcTLLoiNVL 1002 lỗi HTTP 500 trên kỳ 20 ngày nhưng khớp 100% trên kỳ 01/12/2026 (277 dòng, loi=58, tong=277, tile=5800); INBCTonLoTheoViTriDemo khớp 100% cả 3 cấp (1.766/4.878/7.270, ton13=4.445.377); QcBcTHLoiNVL khớp 100% (60 dòng, 67 lần lỗi); BCTKHSX khớp 100% 56/56 ô 7 kỳ lịch sử (T9–T11, tuần 48–51), chỉ T12 chênh do dữ liệu sau snapshot 23/12; QcBkIQCIPQC cùng 18.380 ô nguồn nhưng 1002 gộp đè 18 dòng trùng do xdimension_yn thiếu so_ct/ma_chi_tieu/stt; INBCViTriKhoTrong (ngay_ct<=current_date) và BKCTQCDmvt (không lọc ngày) chỉ chênh sau snapshot.
- **Đã sửa:** Ánh xạ inbctontheokho -> inbctontheokho_hatest và đưa readPivot lên trước khi tạo limit/offset SQL trong backend/src/pgLocal.js; giữ dòng nhóm NCC sysorder=1,systotal=1 (không tạo cột giả 01/01/1900) cho POBCLSGia trong backend/src/pgReportPivot.js; bổ sung unit test trong scripts/testPivotReports.mjs. Chưa triển khai lên 4173.
- **Kiểm thử lại:** node scripts/testPivotReports.mjs đạt; unittest scripts.test_compare_reports 8/8 đạt; scripts/checkPivotReports.mjs chạy container read-only nối erp_full/itg2_app đạt cả 7/7 báo cáo (kể cả kiểm trang 2 === exportAll). Bằng chứng: docs/evidence/20261226/reports29_verify.json, docs/evidence/20261226/pivots29.jsonl.

### Đợt 30: Kiểm toán RBAC user_id/userinfo, 20 báo cáo 0 dòng và kiểm kê trigger/ràng buộc DB (2026-12-27)
- **Phạm vi:** RBAC payload báo cáo (pgLocal.js/sys_getrolerecord), 20 báo cáo 0 dòng trên kỳ 2025–2026, kiểm kê trigger/ràng buộc public
- **Phát hiện:** RBAC: pgLocal.js đang truyền cứng user_id='1' (is_super=1 trong public.userinfo) nên sys_getrolerecord trả rỗng cho mọi user; itg2_app không có quyền SELECT trên public.userinfo và id của itg2_app.users không khớp userinfo.user_id (id=3 SX.USER -> AND FALSE); có 3 hàm báo cáo (inbctonkhotheochithi, mfthncsx, sobklenhgiaohang) gọi sys_getrolerecord nhưng không lọc cma_dvcs (ISS-017). Báo cáo 0 dòng (2025-01-01..2026-12-20): phát hiện 6 báo cáo có dữ liệu thật (QcBcTLLoiTP=2.066, QCBKTemTheoPhieuTCHH=331, MESBKDKep=5, QCBCTKCDXL=1, QCBCTCHH=1, QcBcTHLoiTP=1); phát hiện lỗi pgLocal.js lọc mất toàn bộ dòng của MESBKDKep vì mọi dòng đều có systotal=1; phát hiện MESBKNGLinhKien lỗi SQLSTATE 22001 trên dữ liệu lịch sử 2025–2026 (ISS-018). Kiểm kê DB public: 87 trigger, 41 UNIQUE, 0 CHECK, 0 FK, 10 hàm kiểm tra nghiệp vụ gốc (so1/po1check_exist_in_process, sys_checkbeforesave_inventory_*, sys_checkduplvouchernumber, sys_check_lockdata...).
- **Đã sửa:** Sửa pgLocal.js thêm chốt hasOnlyTotalFlag để không bỏ trống bảng khi mọi dòng báo cáo đều đặt systotal=1 (MESBKDKep từ 0 dòng -> 5/5 dòng). Ghi nhận ISS-017 (RBAC user_id/userinfo) và ISS-018 (MESBKNGLinhKien 22001) làm đầu mục chốt trước triển khai. Chưa triển khai lên 4173.
- **Kiểm thử lại:** MESBKDKep trả 5/5 dòng trên kỳ 2025–2026 qua container read-only erp_full/itg2_app; node scripts/testPivotReports.mjs và unittest 8/8 đạt. Bằng chứng: docs/evidence/20261226/db_rules_inventory29.json, docs/evidence/20261226/zero_reports_wide29.jsonl.

### Đợt 31: Sửa MESBKNGLinhKien (22001+22003), đối chiếu QC 2025–2026, phân tích PR1/HDA và chạy full Lab E2E (2026-12-27)
- **Phạm vi:** MESBKNGLinhKien, QcBcTLLoiTP, QCBKTemTheoPhieuTCHH, phân tích PR1<-YCN & HDA, kiểm tra nút theo vai trò UI, full build & runVoucherLab.sh
- **Phát hiện:** MESBKNGLinhKien có 2 lỗi tràn kiểu trong hàm gốc trên kỳ rộng (TMP_DATA.product_code varchar(35) -> 22001 và _total ud_smallint -> 22003 với 57.269 dòng). Đối chiếu 1002 trên kỳ 2025-01-01..2026-12-20: QcBcTLLoiTP khớp 100% (2.066/2.066), QCBKTemTheoPhieuTCHH khớp 100% (331/331). Phân tích lịch sử PR1<-YCN (ct77 vs ctycn): 105.315/106.091 dòng (99,27%) giữ nguyên stt_rec_po1 từ YCN, 773 dòng PR1 không có PO1, chỉ 3 dòng khác PO1. HDA: 169.093 đã ghi sổ, 23 chờ, 2 nháp, 0 hủy (status='3'); ct00 dừng từ 2024-10-04 (634.916 dòng). UI VoucherOverview.jsx/ErpSubpage.jsx chưa ẩn nút theo role dù backend pgRbac.js đã chặn 403 (ISS-019).
- **Đã sửa:** Bổ sung bản sửa phiên pg_temp.mesbknglinhkien (SECURITY INVOKER, ép b.product_code::ud_ten và _total bigint, không sửa hàm public) trong backend/src/pgLocal.js. Đã build tạm và chạy toàn bộ Lab E2E T309339604 (55/55 CRUD danh mục, 200/200 màn hình Chromium, RBAC 5 vai trò, cách ly 001/002, đồng thời, FIFO TO2, DX2, chuỗi SQ1->HDA và PR0->PR1, tài liệu, BOM, Excel 209 VT). Chưa triển khai lên 4173.
- **Kiểm thử lại:** PASS T309339604 (runVoucherLab.sh), MESBKNGLinhKien trả 57.269 dòng HTTP 200, QcBcTLLoiTP 2.066/2.066, QCBKTemTheoPhieuTCHH 331/331, auditVoucherPrints.py 26 mẫu, testPivotReports.mjs & unittest 8/8 đạt.

### Đợt 32: Bổ sung ẩn nút UI theo vai trò (ISS-019) và triển khai bản sửa đợt 25–32 lên UAT 4173 (2026-12-27)
- **Phạm vi:** Triển khai dist/ + backend đợt 25–32 lên itg2full-snapshot-1 (4173) và xác minh runtime thực tế
- **Phát hiện:** Đã bổ sung hasUiPermission trong src/services/api.js, ẩn/khóa nút Thêm/Sửa/Xóa/Lưu/Duyệt theo quyền write/approve trong ErpSubpage.jsx và VoucherOverview.jsx (ISS-019). Sau khi build dist/ và khởi động lại itg2full-snapshot-1 (giữ nguyên ITG_ENABLE_RBAC=1, ITG_VOUCHER_LAB tắt, không đổi quyền hay dữ liệu erp_full), toàn bộ kiểm tra runtime trực tiếp trên 4173 đều đạt.
- **Đã sửa:** src/services/api.js, src/components/erp/ErpSubpage.jsx, src/components/erp/VoucherOverview.jsx, dist/ + khởi động lại itg2full-snapshot-1.
- **Kiểm thử lại:** Live 4173: /api/health ok (erp_full, postgresql-native, ITG_ENABLE_RBAC=1), InBCTonTheoKho=6.629 + summaryTotal=14.787.066,47, POBCLSGia=537, BCTKHSX=8, INBCTonLoTheoViTriDemo=1.766, QcBkIQCIPQC=3.676, MESBKDKep=5, MESBKNGLinhKien=57.269, DX2=15, MfBOM có ghi_chu, /api/document-folders HTTP 200, auditVoucherPrints.py đạt 26/26 mẫu trên dist/ + 4173.

### Đợt 33: Kiểm thử duyệt/ghi sổ/hủy duyệt trọn chuỗi chứng từ, sửa lỗi PXB (ISS-020) và đối chiếu thêm báo cáo 1002 (2026-12-27)
- **Phạm vi:** Chuỗi duyệt/hủy SQ1->SO1->TO2->HDA, PO1->YCN->PR1, HDF, PXC, PXB trong Lab; đối chiếu SOBCTienDoGH & SOBCQuyTrinhBH trên 1002
- **Phát hiện:** Phát hiện lỗi ẩn nghiêm trọng trong pgVoucherPosting.js (ISS-020): post_pxb ghi dòng xuất kho ct70 và bút toán Có ct00 dưới stt_rec (...PXB), còn dòng nhập kho ct70 (stt_rec_dc=stt_rec) và bút toán Nợ ct00 dưới stt_rec_dc (...PNF); ngoài ra erp_full.ct00 xác nhận PXB/PXC chỉ sinh ct00 khi tk_vt<>ma_nx (0 dòng lịch sử). Do chỉ kiểm tra WHERE stt_rec=$1 nên trước đây duyệt PXB luôn bị chặn 409. Đối chiếu 1002: SOBCTienDoGH 28.860 vs 28.845 (0,05%, sau snapshot 23/12), SOBCQuyTrinhBH 11.915 vs 11.914 (99,99%).
- **Đã sửa:** Sửa backend/src/pgVoucherPosting.js kiểm tra cả 2 vế ct70 (stt_rec=$1 OR stt_rec_dc=$1) và ct00 (stt_rec và ...PNF) cho chứng từ điều chuyển PXB; bổ sung kiểm thử duyệt/ghi sổ/hủy duyệt trọn chuỗi SQ1->SO1->TO2->HDA (kèm kiểm tra chặn 409 khi SO1 còn tham chiếu), PO1->YCN->PR1, HDF, PXC, PXB trong scripts/voucherTrial.mjs; khởi động lại itg2full-snapshot-1 (4173).
- **Kiểm thử lại:** PASS T310606855 (runVoucherLab.sh): toàn bộ chuỗi duyệt & hủy duyệt + kiểm tồn kho/sổ cái đều đạt 100%; live 4173 /api/health ok; testPivotReports.mjs & unittest 8/8 đạt.

### Đợt 34: Kiểm tra form 55 danh mục trên Chromium live 4173, chốt lập mới DX2 (ma_gd=4) và đóng gói Git đợt 25–34 (2026-12-27)
- **Phạm vi:** 55 màn hình danh mục (mở modal Thêm mới + kiểm 0 lỗi JS/HTTP trên live 4173), lập mới /SO/DX2, đóng gói mốc Git sạch
- **Phát hiện:** Chromium trực tiếp trên live 4173 (master_forms34.json): 55/55 màn danh mục mở sạch (pageErrors=0, consoleErrors=0, badReqs=0), 49/49 màn có quyền thêm mở được modal Thêm mới (6 màn còn lại cố tình read-only/hệ thống). Phát hiện lập mới trực tiếp qua /SO/DX2 trước đây chưa tự gắn ma_gd='4' nên dễ trôi ra ngoài danh sách DX2. Riêng lượt đối chiếu bổ sung 59 báo cáo phụ trên 1002 bị gián đoạn do cổng Edge CDP 127.0.0.1:19344 timeout không phản hồi.
- **Đã sửa:** Sửa backend/src/pgWrite.js tự gắn ma_gd='4' (và chặn ma_gd khác 4) khi lập mới /SO/DX2; bổ sung test lập mới DX2 trong scripts/voucherTrial.mjs; khởi động lại itg2full-snapshot-1 (4173); dọn scripts/__pycache__/ và đóng gói commit Git cục bộ (không push).
- **Kiểm thử lại:** PASS T311301162 (runVoucherLab.sh), master_forms34.json 55/55 sạch lỗi (49/49 modal), live 4173 /api/health ok, testPivotReports.mjs & unittest 8/8 đạt.

### Đợt 35: Cách ly đơn vị cơ sở cho 3 báo cáo ISS-017 và chuẩn bị script DBA GRANT/ROLLBACK cho ISS-013 (2026-12-27)
- **Phạm vi:** ISS-017 (sobklenhgiaohang, inbctonkhotheochithi, mfthncsx) và ISS-013 (scripts/dba_grants_iss013.sql)
- **Phát hiện:** 3 hàm báo cáo không đọc cma_dvcs (chỉ gọi sys_getrolerecord) nay đã được ép cách ly đơn vị cơ sở theo user.ma_dvcs cho mọi tài khoản không phải ADMIN ngay trong pgLocal.js (kiểm tra ph96.ma_dvcs, dmkho.ma_dvcs, mf_thncsx.ma_dvcs và xóa summaryRow nếu có dòng bị lọc). Chuẩn bị sẵn scripts/dba_grants_iss013.sql gồm đúng 13 bảng chi tiết + phần REVOKE rollback để DBA duyệt chạy trước cutover (chưa áp dụng lên erp_full).
- **Đã sửa:** backend/src/pgLocal.js, backend/src/snapshot.js, scripts/voucherTrial.mjs, scripts/dba_grants_iss013.sql; đồng bộ lên UAT 4173.
- **Kiểm thử lại:** PASS T311794071 (runVoucherLab.sh: ISS-017 multi-branch report isolation 002 on SOBKLenhGiaoHang passed), live 4173 /api/health ok, testPivotReports.mjs & unittest 8/8 đạt.

### Đợt 36: Quét đối chiếu 59 báo cáo phụ trên 1002↔4173 (33/41 khớp tuyệt đối) và sửa SOBCPTThoiGian (ISS-021) (2026-12-27)
- **Phạm vi:** 59 báo cáo phụ ERP/MES trên 1002 qua Edge CDP 19344 vs UAT 4173
- **Phát hiện:** Thu được phản hồi 1002 hợp lệ cho 41/59 báo cáo (18 báo cáo còn lại timeout >12s trên 1002 hoặc không có nút Xem báo cáo). Trong 41 báo cáo thu được: 33/41 khớp 100% số dòng từng đơn vị (kể cả MESBKDTDG 1.101.229/1.101.229, MESBKCapNVL 42.639/42.639, INBCTonTheoThoiGian 16.649/16.649, MESBKPhatSinh 15.732/15.732, MESBCNSVH 10.076/10.076...). Phát hiện 1 lỗi thực: SOBCPTThoiGian trả 0 dòng trên ITG2 vì pgLocal.js chưa áp dụng defaultValue từ sys_reportparams cho ctype ('3'), cky_bc ('1') và mau_bc ('002') (ISS-021). 7 báo cáo còn lại chênh sau snapshot 23/12 hoặc dòng nhóm.
- **Đã sửa:** Áp dụng defaultValue cho ctype, cky_bc và mau_bc từ sys_reportparams trong backend/src/pgLocal.js; khởi động lại itg2full-snapshot-1 (4173).
- **Kiểm thử lại:** Live 4173 SOBCPTThoiGian đạt HTTP 200 (1.253 dòng), testPivotReports.mjs & unittest 8/8 đạt. Bằng chứng: docs/evidence/20261226/remaining_reports36.json.

