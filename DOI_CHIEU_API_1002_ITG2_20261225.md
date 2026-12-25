# Đối chiếu API thực tế `10.0.6.2:1002` ↔ `ITG2` · 25/12/2026

> **Phạm vi bằng chứng:** Thu thập **chỉ đọc** trực tiếp qua Edge CDP (`127.0.0.1:19344`) trên đủ **200/200 màn hình** được cấp quyền (`122` ERP + `78` MES), gồm mở màn hình và bấm `Xem báo cáo` (riêng báo cáo chỉ đọc). Không bấm bất kỳ thao tác ghi (`Save/Update/Delete/Approve/Import/Print`) trên `1002` gốc. Không lưu token, cookie, header hay dữ liệu nghiệp vụ nhạy cảm.

- Excel lọc theo phân hệ/service/trạng thái: [DOI_CHIEU_API_1002_ITG2_20261225.xlsx](docs/evidence/20261225/DOI_CHIEU_API_1002_ITG2_20261225.xlsx)
- JSON cấu trúc sạch: [1002_API_MAP.json](docs/evidence/20261225/1002_API_MAP.json)

## 1. Số liệu endpoint thực tế đã xác minh (luồng xem & xem báo cáo)

| Chỉ tiêu | Số lượng | Ghi chú |
| --- | ---: | --- |
| Màn hình đã quét | 200 | 122 ERP + 78 MES |
| Màn có API nghiệp vụ quan sát được | 185 | 15 màn chưa gọi API nghiệp vụ (xem mục 3) |
| **Tổng endpoint `1002` quan sát được** | **197** | Đếm duy nhất `(method, path)`, chưa gồm action ghi |
| — Endpoint nghiệp vụ | 185 | Theo từng phân hệ `SOAPI/POAPI/INAPI/MFAPI/MESAPI/QCAPI/HandyAPI` |
| — Endpoint dùng chung / hạ tầng | 12 | `ConfigAPI`, `SysAPI`, `ExtenAPI`, `signalr` |

## 2. Phân bổ theo Service gốc trên `1002`

| Service | Số endpoint | Loại |
| --- | ---: | --- |
| `MESAPI` | 42 | Nghiệp vụ |
| `INAPI` | 39 | Nghiệp vụ |
| `SOAPI` | 31 | Nghiệp vụ |
| `POAPI` | 28 | Nghiệp vụ |
| `QCAPI` | 23 | Nghiệp vụ |
| `HandyAPI` | 10 | Nghiệp vụ |
| `MFAPI` | 9 | Nghiệp vụ |
| `ConfigAPI` | 8 | Hạ tầng / dùng chung |
| `VSAPI` | 2 | Nghiệp vụ |
| `signalr` | 2 | Hạ tầng / dùng chung |
| `CONFIG` | 1 | Nghiệp vụ |
| `ExtenAPI` | 1 | Hạ tầng / dùng chung |
| `SysAPI` | 1 | Hạ tầng / dùng chung |

## 3. Các màn chưa gọi API nghiệp vụ khi mở / xem mặc định (15 màn)

| Phân hệ | Route gốc `1002` | Loại | Lỗi / ghi chú |
| --- | --- | --- | --- |
| ERP | `/Handy/PrintQRCode/BCNXTheoSerial` | report | Bấm xem mặc định chưa gọi API (cần lọc hoặc 404) |
| ERP | `/Handy/PrintQRCode/CartonInfo` | qr | Chưa phát sinh XHR nghiệp vụ khi mở |
| ERP | `/IN/List/INTonKhoTucThoi` | process | Chưa phát sinh XHR nghiệp vụ khi mở |
| ERP | `/IN/Report/INBCGoiYLayHang` | report | Bấm xem mặc định chưa gọi API (cần lọc hoặc 404) |
| ERP | `/IN/Report/INBCHangDaChiThi` | report | Bấm xem mặc định chưa gọi API (cần lọc hoặc 404) |
| ERP | `/IN/Report/InSO1` | report | Bấm xem mặc định chưa gọi API (cần lọc hoặc 404) |
| ERP | `/SO/Report/SOBKImportGia` | report | Bấm xem mặc định chưa gọi API (cần lọc hoặc 404) |
| MES | `/QC/DMChiPhi` | list | Chưa phát sinh XHR nghiệp vụ khi mở |
| MES | `/QC/GiaHanHSD` | process | Chưa phát sinh XHR nghiệp vụ khi mở |
| MES | `/QC/OQC` | process | Chưa phát sinh XHR nghiệp vụ khi mở |
| MES | `/QC/PQC` | voucher | Chưa phát sinh XHR nghiệp vụ khi mở |
| MES | `/QC/QcDmLoi` | list | Chưa phát sinh XHR nghiệp vụ khi mở |
| MES | `/MES/Report/MESBCSoShotBatThuong` | report | Bấm xem mặc định chưa gọi API (cần lọc hoặc 404) |
| MES | `/MES/Report/MESBKDKep` | report | Bấm xem mặc định chưa gọi API (cần lọc hoặc 404) |
| MES | `/MES/Vouchers/CNSetupMay` | voucher | Chưa phát sinh XHR nghiệp vụ khi mở |

## 4. Ý nghĩa khi so với kiến trúc ITG2

- **Hệ thống gốc `1002`** tách riêng controller/endpoint cho từng danh mục, chứng từ và báo cáo (`/<Module>API/api/<Group>/<Name>API/<Action>`). Vì vậy chỉ riêng luồng **đọc/xem báo cáo** đã có **197** endpoint phân tán trên 13 service.
- **ITG2 hiện tại** dùng kiến trúc hợp nhất (42 đăng ký trong `snapshot.js`), gộp hầu hết đọc danh mục vào `GET /api/page`, `GET /api/data/:table`, gộp đọc/ghi chứng từ vào `/api/voucher`, và gộp toàn bộ báo cáo vào `POST /api/reports/documents`.
- **Không lấy số lượng API làm thước đo tiến độ hoàn thành:** ITG2 không cần nhân bản 1-1 hàng trăm endpoint giống `1002`, mà cần đảm bảo **đủ quy tắc nghiệp vụ, khóa tham chiếu, ghi sổ, phân quyền và khớp số liệu** cho từng luồng.
- **Phần chưa đo được từ `1002`:** các endpoint **ghi nghiệp vụ** (`Save`, `Update`, `Delete`, `Approve`, `Unapprove`, `Cancel`, `Import`, `Print`, `Lookup` động khi gõ phím trong form). Không thực hiện các thao tác này trên `1002` để bảo vệ dữ liệu gốc.

## 5. Lệnh tái tạo

```bash
python3 scripts/build1002Mapping.py
```
