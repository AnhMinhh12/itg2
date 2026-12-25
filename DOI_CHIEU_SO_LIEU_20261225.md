# Đối chiếu số liệu Shadow Run `1002` ↔ `ITG2` · 25/12/2026

- **Kỳ đối chiếu:** `01/12/2026` – `20/12/2026` (trước thời điểm chụp snapshot `23/12/2026`), đơn vị `001`.
- **Chế độ chạy:** Đối chiếu song song `1002` ↔ `ITG2` qua Edge CDP `19344`.
- **Bản Excel có bộ lọc:** [DOI_CHIEU_SO_LIEU_20261225.xlsx](docs/evidence/20261225/DOI_CHIEU_SO_LIEU_20261225.xlsx)
- **Kết quả nhanh:** ITG2 đạt HTTP 200 `25/25` báo cáo; khớp 100% với 1002: `9/25`.

| Báo cáo | Route | Total 1002 | Total ITG2 | Tổng SL 1002 | Tổng SL ITG2 | Nguồn ITG2 | Kết luận | Ghi chú |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| Tổng hợp bán hàng | `/SO/Report/SOTH1` | 1213 | 1213 | 14967879.0 | 14967879.0 | `postgresql` | **KHỚP 100%** |  |
| Bảng kê đơn hàng bán | `/SO/Report/SOBKDonHang` | 28850 | 28847 | 2032645209.0 | 2032633859.0 | `postgresql` | **CHÊNH LỆCH** | total 1002=28850 vs ITG2=28847 |
| Bảng kê phiếu xuất kho bán hàng | `/SO/Report/SOBKHoaDonBH` | 45035 | 45035 | 15006279.0 | 15006279.0 | `postgresql` | **KHỚP 100%** |  |
| Báo cáo tiến độ giao hàng | `/SO/Report/SOBCTienDoGH` | None | 28845 | None | 101893155.0 | `postgresql` | **1002 CHƯA THU ĐƯỢC** | ReportResponseTimeout |
| Bảng kê lệnh giao hàng | `/SO/Report/SOBKLenhGiaoHang` | 44094 | 44096 | 10560.0 | 35012.0 | `postgresql` | **CHÊNH LỆCH** | total 1002=44094 vs ITG2=44096 |
| Doanh số bán hàng theo khách hàng | `/SO/Report/SOBCDSTheoKH` | 0 | 1243 | 0.0 | 960.0 | `postgresql` | **CHÊNH LỆCH** | total 1002=0 vs ITG2=1243 |
| Báo cáo quy trình bán hàng | `/SO/Report/SOBCQuyTrinhBH` | None | 11914 | None | 101899215.0 | `postgresql` | **1002 CHƯA THU ĐƯỢC** | ReportResponseTimeout |
| Tổng hợp hàng nhập mua | `/PO/Report/POThNhap` | 919 | 919 | 4182534.78 | 4182534.78 | `postgresql` | **KHỚP 100%** |  |
| Báo cáo tình trạng đơn hàng mua | `/PO/Report/POStatus` | 1204 | 1677 | 1272147.6 | 2461308.6 | `postgresql` | **CHÊNH LỆCH** | total 1002=1204 vs ITG2=1677 |
| Bảng kê đơn hàng mua | `/PO/Report/POBKDonHang` | 1488 | 1489 | 2564708.6 | 2565208.6 | `postgresql` | **CHÊNH LỆCH** | total 1002=1488 vs ITG2=1489 |
| Bảng kê phiếu nhập hàng | `/PO/Report/POBknhap` | 1798 | 1798 | 4182534.78 | 4182534.78 | `postgresql` | **KHỚP 100%** |  |
| Bảng kê phiếu yêu cầu mua hàng | `/PO/Report/POBKYCMua` | 1649 | 1649 | 2036032.005 | 2036032.005 | `postgresql` | **KHỚP 100%** |  |
| Doanh số mua hàng theo NCC | `/PO/Report/POBCDSMuaHangNCC` | 533 | 532 | 69228836.78 | 68088857.78 | `postgresql` | **CHÊNH LỆCH** | total 1002=533 vs ITG2=532 |
| Bảng kê phiếu nhập kho | `/IN/Report/InBKNhap` | 110205 | 114765 | 105312627.29 | 109765131.79 | `postgresql` | **CHÊNH LỆCH** | total 1002=110205 vs ITG2=114765 |
| Bảng kê phiếu xuất kho | `/IN/Report/InBKXuat` | 155189 | 160625 | 105719099.75 | 109903964.65 | `postgresql` | **CHÊNH LỆCH** | total 1002=155189 vs ITG2=160625 |
| Báo cáo tồn kho (tại 20/12) | `/IN/Report/InBCTonKho` | 16649 | 16649 | 14787066.47 | 14787066.47 | `postgresql` | **KHỚP 100%** |  |
| Tổng hợp nhập xuất tồn | `/IN/Report/InBCTHNXT` | None | 15798 | None | 14787066.47 | `postgresql` | **1002 CHƯA THU ĐƯỢC** | ReportResponseTimeout |
| Tổng hợp hàng nhập kho | `/IN/Report/InTHNhap` | 4002 | 4002 | 109765131.79 | 109765131.79 | `postgresql` | **KHỚP 100%** |  |
| Tổng hợp hàng xuất kho | `/IN/Report/InTHXuat` | 4022 | 4022 | 109865564.65 | 109865564.65 | `postgresql` | **KHỚP 100%** |  |
| Bảng kê nhập xuất điều chuyển | `/IN/Report/InBKNhapXuatDC` | None | 119896 | None | 78200250.58 | `postgresql` | **1002 CHƯA THU ĐƯỢC** | ReportResponseTimeout |
| Bảng kê nhập xuất theo lô | `/IN/Report/INBKNhapXuatTheoLo` | 319568 | 319568 | 219423213.71 | 219423213.71 | `postgresql` | **KHỚP 100%** |  |
| Báo cáo OEE | `/MES/Report/MESBCOEE` | 0 | 216 | 0.0 | 0.0 | `postgresql` | **CHÊNH LỆCH** | total 1002=0 vs ITG2=216 |
| Báo cáo kết quả vận hành | `/MES/Report/MESBCKQVHPLV` | None | 5669 | None | 0.0 | `postgresql` | **1002 CHƯA THU ĐƯỢC** | ReportResponseTimeout |
| Báo cáo tiêu hao NVL | `/MES/Report/MfBCNVL` | None | 90520 | None | 0.0 | `postgresql` | **1002 CHƯA THU ĐƯỢC** | ReportResponseTimeout |
| Báo cáo số shot bất thường | `/MES/Report/MESBCSoShotBatThuong` | None | 0 | None | 0.0 | `bcsoshotbatthuong_local` | **1002 CHƯA THU ĐƯỢC** | ReportResponseTimeout |
