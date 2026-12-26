# Tiến độ khôi phục hệ thống ERP/MES ITG2 · 26/12/2026

- **Cập nhật:** `2026-12-27 02:03:38`
- **Runtime UAT:** `http://127.0.0.1:4173` (`erp_full`, PostgreSQL 15 native, `ITG_ENABLE_RBAC=1`, chốt ghi sổ `ITG_VOUCHER_LAB` tắt)
- **Mốc snapshot:** `2026-12-23T08:02:37.554Z`

## Tổng quan kiểm toán 200 màn hình
- `PASS`: **1** | `PARTIAL`: **193** | `FAIL`: **0** | `MISSING`: **0** | `UNVERIFIED`: **0** | `BLOCKED`: **2** | `EXTERNAL`: **1** | `OUT_OF_SNAPSHOT`: **3**
- Đã kiểm tra UI: **200/200** | Đã kiểm tra chức năng: **200/200** | Đã kiểm tra nghiệp vụ: **22/200** (+16 lab) | Đã kiểm tra dữ liệu: **49/200** | Nghiệm thu hoàn chỉnh: **1/200**

## Các hạng mục mở song song (ngoài kiểm toán từng màn hình)
1. Nguồn dữ liệu PLC/IoT thời gian thực (`iot_data_production` chỉ tới 17/07/2023; 3S tách sang `HTMP_3SIOTHUB_DATA`).
2. Nghiệm thu máy in tem QR, Carton, Pallet vật lý.
3. Chốt nghiệp vụ `HDA` (`_post_ledger_yn := false` từ 04/10/2024; hủy `HDA` có xóa `stt_rec_so1` hay không).
4. Kiểm thử nhiều người dùng đồng thời, phân quyền chi tiết nhiều đơn vị, backup/restore độc lập.
