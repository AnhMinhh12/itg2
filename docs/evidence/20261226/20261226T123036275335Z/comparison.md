# Đối chiếu số liệu `1002` ↔ `ITG2` · 20261226T123036275335Z

- **Kỳ đối chiếu:** `01/12/2026` – `20/12/2026` (trước thời điểm chụp snapshot `23/12/2026`), đơn vị `001`.
- **Chế độ chạy:** Đối chiếu song song `1002` ↔ `ITG2` qua Edge CDP `19344`.
- **Bản Excel có bộ lọc:** [comparison.xlsx](comparison.xlsx)
- **Kết quả nhanh:** ITG2 đạt HTTP 200 `25/25` báo cáo; khớp số dòng và tổng với 1002: `12/25`.

| Báo cáo | Route | Total 1002 | Total ITG2 | Tổng SL 1002 | Tổng SL ITG2 | Nguồn ITG2 | Kết luận | Ghi chú |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| Tổng hợp bán hàng | `/SO/Report/SOTH1` | 1213 | 1213 | 14967879 | 14967879.00000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Bảng kê đơn hàng bán | `/SO/Report/SOBKDonHang` | 28862 | 28847 | 2033858005 | 2032633859.00000000000000000000 | `postgresql` | **CHÊNH LỆCH** | total 1002=28862 vs ITG2=28847 |
| Bảng kê phiếu xuất kho bán hàng | `/SO/Report/SOBKHoaDonBH` | 45035 | 45035 | 15006279 | 15006279.00000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Báo cáo tiến độ giao hàng | `/SO/Report/SOBCTienDoGH` | 28860 | 28845 | None | 101893155.00000000000000000000 | `postgresql` | **CHÊNH LỆCH** | total 1002=28860 vs ITG2=28845 |
| Bảng kê lệnh giao hàng | `/SO/Report/SOBKLenhGiaoHang` | 44094 | 44094 | None | 10560.00000000000000000000 | `postgresql` | **CHƯA XÁC MINH BỘ LỌC** | Thiếu cma_dvcs |
| Doanh số bán hàng theo khách hàng | `/SO/Report/SOBCDSTheoKH` | 1291 | 1243 | None | 960.00000000000000000000 | `postgresql` | **CHÊNH LỆCH** | total 1002=1291 vs ITG2=1243 |
| Báo cáo quy trình bán hàng | `/SO/Report/SOBCQuyTrinhBH` | 11915 | 11914 | 102014157 | 101899215.00000000000000000000 | `postgresql` | **CHÊNH LỆCH** | total 1002=11915 vs ITG2=11914 |
| Tổng hợp hàng nhập mua | `/PO/Report/POThNhap` | 919 | 919 | 4182534.78 | 4182534.78000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Báo cáo tình trạng đơn hàng mua | `/PO/Report/POStatus` | 1206 | 1206 | 1272939.6 | 1272939.60000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Bảng kê đơn hàng mua | `/PO/Report/POBKDonHang` | 1488 | 1489 | 2564708.6 | 2565208.60000000000000000000 | `postgresql` | **CHÊNH LỆCH** | total 1002=1488 vs ITG2=1489 |
| Bảng kê phiếu nhập hàng | `/PO/Report/POBknhap` | 1798 | 1798 | 4182534.78 | 4182534.78000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Bảng kê phiếu yêu cầu mua hàng | `/PO/Report/POBKYCMua` | 1649 | 1649 | 2036032.005 | 2036032.00500000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Doanh số mua hàng theo NCC | `/PO/Report/POBCDSMuaHangNCC` | 535 | 532 | 69455519.28 | 68088857.78000000000000000000 | `postgresql` | **CHƯA XÁC MINH BỘ LỌC** | Thiếu dfrom, dto |
| Bảng kê phiếu nhập kho | `/IN/Report/InBKNhap` | 110205 | 110205 | 105312627.29 | 105312627.29000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Bảng kê phiếu xuất kho | `/IN/Report/InBKXuat` | 155189 | 155189 | 105719099.75 | 105719099.75000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Báo cáo tồn kho (tại 20/12) | `/IN/Report/InBCTonKho` | 16649 | 16649 | 14787066.47 | 14787066.47000000000000000000 | `postgresql` | **CHƯA XÁC MINH BỘ LỌC** | Thiếu dfrom |
| Tổng hợp nhập xuất tồn | `/IN/Report/InBCTHNXT` | 15798 | 15798 | 14787066.47 | 14787066.47000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Tổng hợp hàng nhập kho | `/IN/Report/InTHNhap` | 4002 | 4002 | 109765131.79 | 109765131.79000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Tổng hợp hàng xuất kho | `/IN/Report/InTHXuat` | 4022 | 4022 | 109865564.65 | 109865564.65000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Bảng kê nhập xuất điều chuyển | `/IN/Report/InBKNhapXuatDC` | None | 119896 | None | 78200250.58000000000000000000 | `postgresql` | **1002 CHƯA THU ĐƯỢC** | ReportResponseTimeout |
| Bảng kê nhập xuất theo lô | `/IN/Report/INBKNhapXuatTheoLo` | 319568 | 319568 | 219423213.71 | 219423213.71000000000000000000 | `postgresql` | **KHỚP SỐ DÒNG VÀ TỔNG** |  |
| Báo cáo OEE | `/MES/Report/MESBCOEE` | None | 216 | None | None | `postgresql` | **1002 CHƯA THU ĐƯỢC** | TimeoutError |
| Báo cáo kết quả vận hành | `/MES/Report/MESBCKQVHPLV` | 5382 | 5382 | None | None | `postgresql` | **CHƯA XÁC MINH BỘ LỌC** | Thiếu cma_dvcs |
| Báo cáo tiêu hao NVL | `/MES/Report/MfBCNVL` | None | 90520 | None | None | `postgresql` | **1002 CHƯA THU ĐƯỢC** | TimeoutError |
| Báo cáo số shot bất thường | `/MES/Report/MESBCSoShotBatThuong` | None | 0 | None | None | `bcsoshotbatthuong_local` | **1002 CHƯA THU ĐƯỢC** | TimeoutError |
