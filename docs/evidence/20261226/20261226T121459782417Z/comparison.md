# Đối chiếu số liệu `1002` ↔ `ITG2` · 20261226T121459782417Z

- **Kỳ đối chiếu:** `01/12/2026` – `20/12/2026` (trước thời điểm chụp snapshot `23/12/2026`), đơn vị `001`.
- **Chế độ chạy:** Chỉ kiểm tra ITG2, chưa đối chiếu với 1002.
- **Bản Excel có bộ lọc:** [comparison.xlsx](comparison.xlsx)
- **Kết quả nhanh:** ITG2 đạt HTTP 200 `25/25` báo cáo; khớp số dòng và tổng với 1002: `0/25`.

| Báo cáo | Route | Total 1002 | Total ITG2 | Tổng SL 1002 | Tổng SL ITG2 | Nguồn ITG2 | Kết luận | Ghi chú |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| Tổng hợp bán hàng | `/SO/Report/SOTH1` | None | 1213 | None | 14967879.00000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Bảng kê đơn hàng bán | `/SO/Report/SOBKDonHang` | None | 28847 | None | 2032633859.00000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Bảng kê phiếu xuất kho bán hàng | `/SO/Report/SOBKHoaDonBH` | None | 45035 | None | 15006279.00000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Báo cáo tiến độ giao hàng | `/SO/Report/SOBCTienDoGH` | None | 28845 | None | 101893155.00000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Bảng kê lệnh giao hàng | `/SO/Report/SOBKLenhGiaoHang` | None | 44096 | None | None | `postgresql` | **CHỈ ĐO ITG2** | thiếu tổng so_luong |
| Doanh số bán hàng theo khách hàng | `/SO/Report/SOBCDSTheoKH` | None | 1243 | None | 960.00000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Báo cáo quy trình bán hàng | `/SO/Report/SOBCQuyTrinhBH` | None | 11914 | None | 101899215.00000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Tổng hợp hàng nhập mua | `/PO/Report/POThNhap` | None | 919 | None | 4182534.78000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Báo cáo tình trạng đơn hàng mua | `/PO/Report/POStatus` | None | 1677 | None | 2461308.60000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Bảng kê đơn hàng mua | `/PO/Report/POBKDonHang` | None | 1489 | None | 2565208.60000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Bảng kê phiếu nhập hàng | `/PO/Report/POBknhap` | None | 1798 | None | 4182534.78000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Bảng kê phiếu yêu cầu mua hàng | `/PO/Report/POBKYCMua` | None | 1649 | None | 2036032.00500000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Doanh số mua hàng theo NCC | `/PO/Report/POBCDSMuaHangNCC` | None | 532 | None | 68088857.78000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Bảng kê phiếu nhập kho | `/IN/Report/InBKNhap` | None | 114765 | None | 109765131.79000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Bảng kê phiếu xuất kho | `/IN/Report/InBKXuat` | None | 160625 | None | 109903964.65000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Báo cáo tồn kho (tại 20/12) | `/IN/Report/InBCTonKho` | None | 16649 | None | 14787066.47000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Tổng hợp nhập xuất tồn | `/IN/Report/InBCTHNXT` | None | 15798 | None | 14787066.47000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Tổng hợp hàng nhập kho | `/IN/Report/InTHNhap` | None | 4002 | None | 109765131.79000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Tổng hợp hàng xuất kho | `/IN/Report/InTHXuat` | None | 4022 | None | 109865564.65000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Bảng kê nhập xuất điều chuyển | `/IN/Report/InBKNhapXuatDC` | None | 119896 | None | 78200250.58000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Bảng kê nhập xuất theo lô | `/IN/Report/INBKNhapXuatTheoLo` | None | 319568 | None | 219423213.71000000000000000000 | `postgresql` | **CHỈ ĐO ITG2** | summaryRow |
| Báo cáo OEE | `/MES/Report/MESBCOEE` | None | 216 | None | None | `postgresql` | **CHỈ ĐO ITG2** | thiếu tổng so_luong |
| Báo cáo kết quả vận hành | `/MES/Report/MESBCKQVHPLV` | None | 5669 | None | None | `postgresql` | **CHỈ ĐO ITG2** | thiếu tổng so_luong |
| Báo cáo tiêu hao NVL | `/MES/Report/MfBCNVL` | None | 90520 | None | None | `postgresql` | **CHỈ ĐO ITG2** | thiếu tổng so_luong |
| Báo cáo số shot bất thường | `/MES/Report/MESBCSoShotBatThuong` | None | 0 | None | None | `bcsoshotbatthuong_local` | **CHỈ ĐO ITG2** | thiếu tổng diff_shot |
