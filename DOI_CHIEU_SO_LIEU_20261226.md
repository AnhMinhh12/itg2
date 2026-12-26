# Phạm vi nghiệm thu theo snapshot ITG2 · 26/12/2026

[Bảng theo mốc ITG2](docs/evidence/20261226/20261226T123036275335Z/snapshot.xlsx) dùng kết quả gốc bên dưới, đã lọc lại theo yêu cầu.

Mốc captured từ itg2_app.snapshot_meta trùng /api/health, 2026-12-23T08:02:37.554Z, tương ứng 15:02:37.554 ngày 23/12/2026 giờ Việt Nam. Không lấy updated_at của metadata làm ngày dữ liệu.

- Loại ba phạm vi vượt mốc. SOBKLenhGiaoHang và POStatus có ngày phụ tới 26/12. POBCDSMuaHangNCC lọc cả năm 2026.
- Trong 22 phạm vi còn lại, 12 khớp số dòng và tổng, 2 chỉ khớp số dòng, 3 thiếu đối chứng. 5 chênh lệch chưa xác định thời điểm tạo hoặc sửa gồm SOBKDonHang, SOBCTienDoGH, SOBCDSTheoKH, SOBCQuyTrinhBH và POBKDonHang.
- Không tính thay đổi sau snapshot là lỗi. Ngày chứng từ trước snapshot vẫn có thể được sửa sau đó. Bằng chứng hiện là các tổng trên 1002 đang chạy, không có phiên bản lịch sử từng dòng tại mốc chụp. Không dùng các chênh lệch này để thay đổi function nghiệp vụ.
- Công cụ so sánh kiểm tra syncedAt, từ chối kỳ chính vượt mốc, loại bộ lọc phụ hoặc năm vượt mốc và ghi mốc UTC trong Excel. Phần sau giữ nguyên làm bằng chứng trước khi giới hạn mốc.

# Đối chiếu thực tế 1002 và ITG2 ngày 26/12/2026

[Excel rà soát và lượt chính](docs/evidence/20261226/20261226T123036275335Z/review.xlsx) · [Bảng tự động ban đầu](docs/evidence/20261226/20261226T123036275335Z/comparison.md)

Đã mở 25 báo cáo trên Edge qua CDP 19344. ITG2 trả HTTP 200 cho 25/25. Kỳ chính 01–20/12/2026, snapshot 23/12. Đơn vị 001 khi có trường cma_dvcs. Các màn hình có mốc giờ, khoảng ngày phụ hoặc năm riêng được ghi trong Excel. Chỉ so số dòng và chỉ tiêu tổng được nêu, chưa so từng bản ghi.

| Kết quả sau rà soát | Số báo cáo |
|---|---:|
| Khớp số dòng và tổng | 13 |
| Chỉ khớp số dòng | 3 |
| Lệch số dòng | 6 |
| Chưa có số đối chứng | 3 |

## Sáu chênh lệch quan sát trước khi giới hạn mốc

| Báo cáo | 1002 | ITG2 | ITG2 trừ 1002 |
|---|---:|---:|---:|
| SOBKDonHang | 28862 | 28847 | -15 |
| SOBCTienDoGH | 28860 | 28845 | -15 |
| SOBCDSTheoKH | 1291 | 1243 | -48 |
| SOBCQuyTrinhBH | 11915 | 11914 | -1 |
| POBKDonHang | 1488 | 1489 | +1 |
| POBCDSMuaHangNCC (năm 2026) | 535 | 532 | -3 |

SOBKDonHang trên 1002 tăng từ 28850 lên 28862 so với bằng chứng 25/12. Kiểm tra tiếp bằng khóa chứng từ và khóa dòng của hai báo cáo lệch 15 dòng. Chưa xác định ảnh hưởng của cập nhật sau snapshot.

## Thay đổi so với lượt chính và giới hạn

- Lượt chính tự nhận diện 12 báo cáo khớp số dòng và tổng. Bổ sung InBCTonKho vì sys_reportparams chỉ có dto và cma_dvcs trong nhóm ngày và đơn vị. Mốc 20/12 khớp 16649 dòng và 14787066.47. POBCDSMuaHangNCC dùng cnam=2026 và cma_dvcs=001.
- InBKNhap, InBKXuat và POStatus thực sự gửi time_to=00:00:00. Hai bên khớp theo giờ đó, không đại diện cho toàn bộ ngày 20/12. POStatus dùng ngay_kh_to=26/12.
- SOBKLenhGiaoHang có 44094 dòng với dto_gh=26/12. Có bốn dòng sysorder=1 và systotal=1 nên chưa chốt tổng. MESBCKQVHPLV khớp 5382 dòng. MESBCOEE đo lại có 216 dòng mỗi bên, chưa so OEE từng máy.
- InBKNhapXuatDC timeout, thử chia kỳ vẫn thiếu kết quả. MfBCNVL đo lại trả HTTP 500 từ 1002, ITG2 trả 85994 dòng với time_to=00:00:00. MESBCSoShotBatThuong timeout, ITG2 trả 0 dòng, chưa kết luận về dữ liệu PLC.
- Script đã cập nhật xử lý số dòng dạng thập phân nguyên, tổng nhóm, bộ lọc riêng và đọc số tổng tại Edge. 7 kiểm thử Python, npm test, npm run build và lab T288658648 đạt. Quy tắc bộ lọc riêng được bổ sung sau khi bắt đầu lượt chính và áp dụng khi rà soát bảng kết quả.
- Không chỉnh backend nghiệp vụ, không ghi dữ liệu nghiệp vụ, không thay đổi chốt ghi sổ.

---

## Kiểm tra sơ bộ trước khi kết nối lại CDP ngày 26/12

Đơn vị 001, kỳ chứng từ 01–20/12/2026. API 4173 dùng snapshot ngày 23/12.
Mốc so sánh là [kết quả 1002 ngày 25/12](DOI_CHIEU_SO_LIEU_20261225.md).
Ở lượt sơ bộ, CDP 19344 trả phản hồi rỗng. Chưa có request 1002 mới để xác nhận bộ lọc hay đối chiếu chi tiết.

## Bốn trường hợp tái hiện được số dòng và tổng lượng cũ

Gọi POST /api/reports/documents với requestedPage=1, values gồm cma_dvcs=001,
dfrom=2026-12-01, dto=2026-12-20, time_from=00:00:00 và time_to=23:59:59 trừ khi ghi khác.

| Màn hình | Bộ lọc bổ sung hoặc thay thế | Số dòng | Tổng so_luong |
|---|---|---:|---:|
| InBKNhap | time_to=00:00:00 | 110205 | 105312627.29 |
| InBKXuat | time_to=00:00:00 | 155189 | 105719099.75 |
| POStatus | cgroup=1, ngay_kh_from=2026-12-01, ngay_kh_to=2026-12-25 | 1204 | 1272147.60 |
| SOBKLenhGiaoHang | cgroup_yn=1, dfrom_gh=2026-12-01, dto_gh=2026-12-25 | 44094 | 10560 |

sys_reportparams dùng CURRENT_TIME cho giờ cuối của hai bảng kê kho.
Không đổi mặc định thành 00:00:00 vì sẽ loại phần lớn ngày cuối.
Đối chiếu trực tiếp ct70 trong transaction chỉ đọc cho thấy riêng ngày 20/12 có
4560 dòng nhập với 4452504.50 và 5436 dòng xuất với 4184864.90, đúng bằng phần chênh.
Truy vấn kiểm chứng trên toàn bảng không phân tách đơn vị vì ct70 không có cột ma_dvcs.

```sql
BEGIN READ ONLY;
SELECT date0, nxt, count(*), sum(sl_nhap + sl_xuat)
FROM ct70 WHERE date0 BETWEEN '2026-12-01' AND '2026-12-20'
GROUP BY date0, nxt ORDER BY date0, nxt;
ROLLBACK;
```

Hai khoảng ngày phụ dùng START_MONTH và CURRENT_DATE theo sys_reportparams.
Khi đặt ngày cuối phụ về 20/12, POStatus còn 964 dòng và SOBKLenhGiaoHang còn 42191 dòng.
Chưa chứng minh 1002 thực sự gửi các giá trị trên. Cần đối chiếu request cùng kỳ trước khi nghiệm thu.

## Các trường hợp còn mở

- SOBKDonHang và POBKDonHang vẫn lần lượt thiếu 3 dòng và thừa 1 dòng so với mốc cũ khi bật cgroup_yn. Cần đối chiếu khóa từng dòng.
- POBCDSMuaHangNCC dùng cnam theo FORMAT_YEAR và sl_nhap. Cần đối chiếu cùng năm và cùng thời điểm dữ liệu.
- SOBCDSTheoKH có Result.Items và Result.TotalItems trong mẫu API. Số 0 cũ chưa đáng tin. MESBCOEE cũng cần lấy lại phản hồi và xác định chỉ tiêu OEE.
- Bảy màn hình chưa có đối chứng gồm SOBCTienDoGH, SOBCQuyTrinhBH, InBCTHNXT, InBKNhapXuatDC, MESBCKQVHPLV, MfBCNVL và MESBCSoShotBatThuong.

## Kiểm tra lại

Chạy python3 -B -m unittest scripts.test_compare_reports để kiểm tra bộ đọc.
Khi CDP hoạt động, chạy PYTHONPATH=/tmp/htmp-playwright-python python3 scripts/compareReports1002.py.
Kiểm tra bộ lọc trong Excel, nhất là ngày phụ, giờ và các báo cáo chỉ lọc theo năm.
Kết quả khớp tổng không chứng minh khớp từng dòng. Script không cộng trang đầu thay tổng và không thay số lượng bằng tiền.

[Lượt chạy riêng 4173](docs/evidence/20261226/20261226T121459782417Z/comparison.xlsx) đạt 25/25 HTTP 200. Có 20 báo cáo có tổng theo trường đã chọn. Lượt này chạy trước khi thêm cột bộ lọc 1002. Kiểm thử Python 5/5, npm test, npm run build và lab T287379685 đều đạt.
