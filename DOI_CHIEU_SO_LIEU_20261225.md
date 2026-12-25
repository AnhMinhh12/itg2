# Đối chiếu số liệu Shadow Run `1002` ↔ `ITG2` · 25/12/2026

- **Kỳ đối chiếu:** `01/12/2026` – `20/12/2026` (trước thời điểm chụp snapshot `23/12/2026`), đơn vị `001`.
- **Bản Excel có bộ lọc:** [DOI_CHIEU_SO_LIEU_20261225.xlsx](docs/evidence/20261225/DOI_CHIEU_SO_LIEU_20261225.xlsx)
- **Kết quả nhanh:** `0/10` khớp 100% cả tổng dòng lẫn tổng số lượng.

| Báo cáo | Route | Total 1002 | Total ITG2 | Tổng SL 1002 | Tổng SL ITG2 | Nguồn ITG2 | Kết luận | Ghi chú |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| Tổng hợp bán hàng | `/SO/Report/SOTH1` | 1293 | 1213 | 18680328.0 | 1786921.0 | `` | **CHÊNH LỆCH** | total 1002=1293 vs ITG2=1213 |
| Bảng kê đơn hàng bán | `/SO/Report/SOBKDonHang` | None | 7314 | None | 0.0 | `` | **1002 CHƯA THU ĐƯỢC** | TimeoutError |
| Bảng kê phiếu xuất kho bán hàng | `/SO/Report/SOBKHoaDonBH` | None | 45035 | None | 13763.0 | `` | **1002 CHƯA THU ĐƯỢC** | TimeoutError |
| Báo cáo tiến độ giao hàng | `/SO/Report/SOBCTienDoGH` | None | 28845 | None | 305987.0 | `` | **1002 CHƯA THU ĐƯỢC** | TimeoutError |
| Tổng hợp hàng nhập mua | `/PO/Report/POThNhap` | None | 919 | None | 900814.0 | `` | **1002 CHƯA THU ĐƯỢC** | TimeoutError |
| Báo cáo tình trạng đơn hàng mua | `/PO/Report/POStatus` | None | 1677 | None | 240124.0 | `` | **1002 CHƯA THU ĐƯỢC** | no-json-response |
| Bảng kê phiếu nhập kho | `/IN/Report/InBKNhap` | None | 9247 | None | 0.0 | `` | **1002 CHƯA THU ĐƯỢC** | no-json-response |
| Bảng kê phiếu xuất kho | `/IN/Report/InBKXuat` | None | 8257 | None | 0.0 | `` | **1002 CHƯA THU ĐƯỢC** | no-json-response |
| Báo cáo tồn kho (tại 20/12) | `/IN/Report/InBCTonKho` | None | 16649 | None | 1009692.0 | `` | **1002 CHƯA THU ĐƯỢC** | no-json-response |
| Tổng hợp nhập xuất tồn | `/IN/Report/InBCTHNXT` | None | 0 | None | 0.0 | `` | **1002 CHƯA THU ĐƯỢC** | no-json-response |
