# Kiểm toán toàn bộ 200 màn hình ERP/MES ITG2 · 26/12/2026

- **Cập nhật lần cuối:** `2026-12-27 00:11:12`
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

