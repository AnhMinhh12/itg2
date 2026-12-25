# Ma trận đối chiếu API & khoảng trống backend ITG2 · 25/12/2026

> **Nguyên tắc bằng chứng:** Hiện **chưa có log HTTP từ hệ thống gốc `10.0.6.2:1002`** trong phiên này (`127.0.0.1:19333` chưa mở, `127.0.0.1:19225` trả HTTP `404`). Do đó **chưa xác định tổng số API thực tế của backend 1002** và **không sử dụng** con số ước lượng `315–670` làm kết luận.

Tệp Excel có bộ lọc theo phân hệ, module và trạng thái: [ITG2_API_GAP_MATRIX.xlsx](docs/evidence/20261225/ITG2_API_GAP_MATRIX.xlsx).

## 1. Tổng hợp phân loại 200 màn hình ITG2

| Trạng thái | ERP | MES | Tổng | Tỷ lệ |
| --- | ---: | ---: | ---: | ---: |
| 1. Đã khôi phục và kiểm thử nghiệp vụ | 7 | 0 | 7 | 3.5% |
| 2. Đã triển khai nhưng chưa đối chiếu số liệu | 91 | 67 | 158 | 79.0% |
| 3. Đã có API nhưng thiếu nghiệp vụ | 21 | 8 | 29 | 14.5% |
| 4. Chỉ có giao diện | 1 | 0 | 1 | 0.5% |
| 5. Chưa triển khai | 0 | 0 | 0 | 0.0% |
| 6. Chưa đủ bằng chứng xác định | 1 | 2 | 3 | 1.5% |
| 7. Phụ thuộc hệ thống bên ngoài | 1 | 1 | 2 | 1.0% |

## 2. Phát hiện mới về 4 báo cáo HTTP 422 trong lab `T166218114`

Kiểm tra trực tiếp định nghĩa hàm trên `itg2-full-db` (chỉ đọc) và `scripts/runVoucherLab.sh`:

| Báo cáo | SQLSTATE (lab) | Nguyên nhân xác minh |
| --- | --- | --- |
| `/IN/Report/InBCTonKho` | `42601` | Hàm `public.inbctonkho` gọi `sys_getstartdate(dto)` (bảng `start_date`) và đọc `sys_listoptions`. `scripts/runVoucherLab.sh` **không copy `sys_listoptions` và `start_date`** vào database lab (trong khi `erp_full` có 851 dòng `sys_listoptions` và 1 dòng `start_date`, đã đạt HTTP 200 ngày 24/12). |
| `/IN/Report/InSO1` | `42703` | Lỗi trong lab cần tái kiểm sau khi bổ sung `start_date`/`sys_listoptions` và đối chiếu tham số mặc định; trên `erp_full` ngày 24/12 đã pass HTTP 200 sau khi vá `editem` và `ins_where`. |
| `/Handy/PrintQRCode/BCNXTheoSerial` | `3F000` | Hàm `bcnxtserialcarton` phụ thuộc schema `lib` (`lib.dblink`) ra server nguồn ngoài. |
| `/MES/Report/MESBCSoShotBatThuong` | `3F000` | Hàm `bcsoshotbatthuong` phụ thuộc schema `lib` (`lib.dblink`) ra server nguồn ngoài. |

## 3. Rà soát mã nguồn backend hiện tại (`backend/src/`)

| File | Vai trò | Khoảng trống / rủi ro đã phát hiện |
| --- | --- | --- |
| `pgVoucherPosting.js` | Ghi sổ thử PXA, PND, HDA | Chỉ chạy khi `ITG_VOUCHER_LAB=1` và `itg2.lab=itg2_voucher_lab`. Chặn vật tư lô/serial/vị trí/ĐVT quy đổi. `post_hda` chủ động tắt `_post_ledger_yn := false` trước khi ghi `ct00`. |
| `pgWrite.js` | CRUD, batch, voucher, duyệt, QC | Ngoài lab chưa gọi `post_*` và chưa chặn sửa/xóa sau duyệt. Khi sửa chứng từ, `savePgVoucher` **xóa toàn bộ `ct*` rồi insert lại và đánh số lại `ln`/`stt_rec0`**, làm rủi ro mất khóa tham chiếu. `applyPgQualityAction` (gia hạn HSD) đang nuốt lỗi (`try/catch`) khi insert `dmloupdatehsd`. |
| `pgDemandLab.js` | Tính nhu cầu `mfkhsx_po_fc()` | Chỉ lab đơn vị `001`. Chặn bằng `409` nếu còn HDA nháp/hủy liên kết SO1. Chưa đồng bộ `table_stats`. |
| `pgMesTrace.js` | Truy xuất SO1 → TO2, PD1 → PND, lịch máy | Đã hoàn thiện chỉ đọc; chưa có khóa nối trực tiếp SO1 → PD1 cho dữ liệu lịch sử. |
| `pgInstantStock.js` | Tính thử tồn kho tức thời | Chỉ đọc, chưa ghi lại `cdvt13`; 4 dòng chênh lệch trên `KHO-IN`/`KHO-GCN` chưa xác định nguyên nhân nghiệp vụ. |
| `pgPackaging.js` | Sinh tem, tách/gộp thùng, đóng pallet | Đã chạy PostgreSQL thật trên 4173; chưa nghiệm thu máy in vật lý và quy ước mã tem 1002. |
| `pgPrices.js` | Import giá bán khách hàng loại 3 | Đã có khóa dòng `dmbanggia` và kiểm tra trùng khoảng ngày; chưa hỗ trợ giá chung/nhóm hoặc sửa/xóa giá. |
| `pgLocal.js` | Thực thi báo cáo PL/pgSQL | Có 15 alias hàm, chưa bao phủ hết các route lỗi/timeout; `InSO1`/`InBCTonKho` cần đủ bảng cấu hình. |
| `server.js` / `localDb.js` | Nhánh SQLite cũ | 9 lời gọi `/api/production/*` còn nằm ở đây, chưa chuyển sang PostgreSQL. |

## 4. Hạng mục backend còn thiếu (ưu tiên triển khai tiếp)

1. **Thu log HTTP gốc 1002** (khi SSH reverse tunnel `19333` sẵn sàng) để hoàn thiện ánh xạ endpoint gốc ↔ ITG2.
2. **Sửa `scripts/runVoucherLab.sh`** bổ sung `start_date` và `sys_listoptions` (chỉ đọc schema/config) để lab phản ánh đúng lỗi thật của `InSO1` / `InBCTonKho`.
3. **Hoàn thiện vòng đời chứng từ trong lab:** bảo toàn khóa dòng `ln`/`stt_rec0` khi sửa chi tiết nháp, kiểm soát sửa/xóa khi đã có chứng từ tham chiếu, duyệt nhiều cấp (`SQ1`, `PR0`, `PO1`), hủy sau phát sinh chứng từ sau, đổi kho, lô/serial/vị trí, ngoại tệ/thuế.
4. **Xác minh nghiệp vụ kế toán HDA** (vì sao `post_hda` tắt `_post_ledger_yn` từ 10/2024) và **nghiệp vụ liên kết SO1–HDA khi hủy** (ảnh hưởng `mfkhsx_po_fc()`).
5. **Sửa lỗi nuốt exception trong `applyPgQualityAction` (`expiry`)** để đảm bảo `dmlo` và `dmloupdatehsd` nguyên tử, bổ sung kiểm tra đơn vị cho `oqc`.
6. **BOM/MRP & điều hành MES:** thay dần dữ liệu dựng sẵn bằng luồng thật SO1 → nhu cầu → kế hoạch → PD1 → lịch máy → xuất NVL → xác nhận sản lượng → QC → nhập TP → HDA.
7. **Thay thế `lib.dblink`** cho `BCNXTheoSerial` và `MESBCSoShotBatThuong`.
8. **Phân quyền theo người dùng & đơn vị** thay cho giới hạn duy nhất `IT.ERP` (`ADMIN`).

## 5. Lệnh tái tạo

```bash
python3 scripts/buildGapMatrix.py
```
