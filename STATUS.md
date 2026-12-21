# Bản chạy cục bộ ngày 19/12/2026

Mở http://127.0.0.1:4173/ và tải lại trang nếu đang mở bản cũ. Khi cổng đã có ứng dụng chạy thì không cần khởi động lại. Để chạy lại từ thư mục ITG2 sau khi tắt ứng dụng, dùng Node 24 và các lệnh PowerShell sau.

    npm.cmd test
    npm.cmd run build
    npm.cmd start

Lệnh start phục vụ cả giao diện đã build và API tại cùng một cổng. Có thể đặt $env:ITG_LOCAL_PORT='4174' trước khi chạy nếu 4173 đang bận. Kiểm tra /api/health để xác nhận dbReady. API ghi vào backend/data/3serp_local.db khi người dùng lưu. Bộ kiểm thử nghiệp vụ ghi trên bản sao tạm. Không cần đồng bộ thêm dữ liệu.

## Phạm vi đối chiếu

- Đã kiểm tra tự động tuyến ERP/MES, thao tác chứng từ, danh mục con, lô và vị trí kho, ghi sổ, tách gộp thùng, pallet, QC và nhập bảng giá. Xem verify1002.mjs và verifyWorkflows.mjs.
- Đã xem trực tiếp một số màn hình ở cổng 1002 và bản cục bộ. Kiểm tra tuyến và cấu trúc dữ liệu chưa chứng minh mọi thao tác và bố cục đều giống bản gốc.
- Nhập bảng giá bán là chức năng triển khai cục bộ do trang đối chiếu trả 404. Ngưỡng cảnh báo ép ±10% là tham khảo. Cần xác nhận theo tiêu chuẩn nhà máy trước khi dùng để quyết định chất lượng.
- Tồn kho chỉ phản ánh dữ liệu mẫu và phát sinh đã ghi sổ cục bộ. Chưa có sức chứa thì không tính phần trăm. Mã máy thiếu thì hiển thị mã thiết bị. Bản in chưa được thử trên máy in thật.

---

## Ghi chú lịch sử

# ITG 3SERP / 3SMES UI Clone — Trạng thái & Bàn giao (17/12/2026)

## 1. Mục tiêu
Clone giao diện hệ thống **ITG 3SERP** và **3SMES** (kèm màn hình chuyển ứng dụng `CHỌN ỨNG DỤNG` sang **3S IOTHUB**) từ máy chủ nội bộ sang ứng dụng web độc lập (**React + Vite + Tailwind CSS + ECharts**) chạy bằng **dữ liệu mẫu (mock data)** để xem, kiểm thử và mở rộng.

> **Lưu ý:** Toàn bộ quá trình soi giao diện được thực hiện bằng **Chrome DevTools MCP** có sẵn (không cài đặt hay sử dụng repo `morluto/rea`).

---

## 2. Bối cảnh môi trường & Cách chạy lại ngày mai

| Hạng mục | Chi tiết |
| --- | --- |
| Thư mục project | `c:\Users\it07\Downloads\ITG2` |
| Tech stack | React 18, Vite 6, Tailwind CSS 4 (`@tailwindcss/vite`), ECharts 5, `lucide-react` |
| Runtime | Node `v24.18.0`, npm `11.16.0` |
| Chạy dev server | `npm run dev -- --port 5173 --host 127.0.0.1` → mở `http://127.0.0.1:5173/` |
| Build production | `npm run build` *(trên Windows cần chạy ngoài sandbox nếu gặp lỗi `EPERM: realpath`)* |
| Hệ thống gốc (LAN) | ERP: `http://10.0.6.2:1004/Solution/ERP/#/Main/Dashboards`<br>MES: `http://10.0.6.2:1004/Solution/MES/#/QC/PSR`<br>Grafana (3SiReport): `http://10.0.6.2:1006/d/...` |
| Tài khoản test | `IT.ERP` · Đơn vị cơ sở: `001 - HTMP QM` · User ID: `78` |

### Kết nối lại Chrome để soi thêm trang gốc
1. Mở **Google Chrome bình thường** (profile mặc định `C:\Users\it07\AppData\Local\Google\Chrome\User Data`).
2. Vào `chrome://inspect/#remote-debugging` → bật **Allow remote debugging for this browser instance** (chấp nhận hộp thoại `Allow` khi agent kết nối).
3. Đăng nhập sẵn `http://10.0.6.2:1004/Solution/ERP/`.
4. *(Không cần SSH tunnel; nếu còn cửa sổ chạy `ssh -R 127.0.0.1:19224:127.0.0.1:9222 admin@192.168.31.10` thì tắt bằng `Ctrl+C`.)*

### Ràng buộc kỹ thuật đã ghi nhận
* `evaluate_script` trên Chrome DevTools MCP đang bị **chặn bởi chính sách deny rule** của người dùng → chỉ đọc được qua `take_snapshot`, `take_screenshot`, `get_css_styles`, `list_network_requests`.
* Vì không chạy được script trực tiếp, mỗi trang con nếu click tay + snapshot mất ~10–15 giây (nên 279 trang sẽ mất ~50–70 phút nếu quét tuần tự).

---

## 3. Kiến trúc & Design Tokens của hệ thống gốc
* **Vỏ ngoài (ERP & MES):** AngularJS 1.x + Bootstrap 3 + Ace Admin + OneUI/SB Admin + ASP.NET MVC Web Optimization. Routing client-side bằng hash (`#/SO/List/DMKhachHang`, `#/SO/SO1`, `#/IN/Report/InBCTonKho`, `#/MES/QC/PSR`...).
* **15 Dashboard:** Grafana 6.x/7.x (rebrand **3SiReport**), theme sáng, vẽ chart bằng Flot.js + plugin `corpglory-multibar-graph-panel`, nhúng qua `<iframe>`, xếp dọc (~11.222px) và **lazy-load khi cuộn**.
* **Màu sắc & kích thước chính:**
  * Navbar: `#005E9C`, cao `45px` (hover `#004c7e`, nút `IT.ERP` khi mở `#2a7fb2`).
  * Sub-header / Breadcrumb: `#e6e8eb`, cao `43px`, chữ hoa `#005e9c` `16px`.
  * Tab bar scrollspy: `#f6f7f9`, cao `47px`, cố định ở `top: 88px`, active nền trắng + gạch chân `2px solid #005E9C`.
  * Search drawer header: `#00a2e8`, nút tìm kiếm `#005E9C`.
  * Nhãn biến Grafana / header bảng HSD: `#33a2e5`.
  * Nút xóa / mục `Thiết lập` (Hệ thống ERP): đỏ `#e24d42` / `#d9534f`.
  * Font gốc: `"Helvetica Neue", Helvetica, Arial, sans-serif`, `14px`, chữ `#393939`.

---

## 4. Những gì ĐÃ HOÀN THÀNH

### A. Vỏ 3SERP / 3SMES & Điều hướng (`src/components/Shell.jsx`, `src/components/AppSwitcher.jsx`)
* [x] Topbar xanh `#005E9C`, logo `3SERP` SVG, menu đổ ngang **2 cấp khi hover** (góc vuông, nền trắng, hover `#edf5fc`, tràn chữ có `...`, riêng `Thiết lập` màu đỏ).
* [x] Dropdown `IT.ERP ▾` (bấm mới mở) đủ **6 mục chia 3 ngăn** với icon xanh navy: `CHỌN ỨNG DỤNG`, `Chọn đơn vị cơ sở`, `Menu left` / `Menu top`, `Cài đặt`, `Tùy chọn`, `Đăng xuất`.
* [x] Chế độ **Menu left** (sidebar dọc 260px) hoạt động đồng bộ cho cả ERP và MES.
* [x] Khung **Tìm kiếm trượt bên phải** (`Ctrl+K`, `Esc` đóng) lọc trực tiếp trên **toàn bộ trang của app hiện tại + 15 Dashboard**.
* [x] Màn hình **Đăng nhập** 3SERP khi bấm `Đăng xuất` (bấm `Đăng nhập` vào lại `IT.ERP`).
* [x] Các modal tiện ích (`Chọn đơn vị cơ sở`, `Cài đặt`, `Tùy chọn`).
* [x] Bên MES có thêm 2 icon góc phải: **Quả cầu** (`Thông báo từ công việc`) và **Chuông** (`Cảnh báo duyệt`) kèm popover.
* [x] Màn hình **`CHỌN ỨNG DỤNG` toàn màn hình** (nền `#f3f5f7`, họa tiết blueprint, nút `×` đỏ, 3 ô `ERP` / `MES` / `3S IOTHUB`, sao vàng đánh dấu app hiện tại) + hộp thoại **`XÁC NHẬN`** (`Có` / `Không`).
* [x] Trang giao diện mẫu cho **3S IOTHUB** (3 KPI + bảng trạng thái thiết bị/PLC/Gateway).
* [x] Đã thêm inline SVG favicon (hết lỗi `favicon.ico` 404), thêm `id`/`name` cho 2 ô ngày ở dashboard #6, bỏ highlight tab `Dashboard OEE` khi ở `scrollTop = 0`.

### B. 15 Dashboard Grafana (số liệu trích từ trang gốc, ECharts tương tác)
1. `#GDB_OEE` — Dashboard OEE (4 chart A/P/Q/OEE, đổi `Mã dây chuyền` để đổi data)
2. `#GDB_BCTKHSX` — Dashboard báo cáo tổng kết hàng sản xuất (bar + line 2 trục, đổi `Nhóm KH2`)
3. `#GDB_BCTKHSX2` — Dashboard tổng kết hàng sản xuất theo nhóm KH2 (stacked bar 4 nhóm + line)
4. `#GDB_THSLTK` — Dashboard tổng hợp số lần thay khuôn (2 chart dọc: số khuôn & thời gian)
5. `#GDB_TLLKTK` — Dashboard tỷ lệ lỗi khi thay khuôn (pie gradient 17 mã lỗi + legend)
6. `#GDB_TopLoiDCTheoNNNDC1` — Top lỗi dừng chuyền theo nhóm nguyên nhân dừng chuyền 1 (lọc ngày/giờ inline)
7. `#GDB_THLDC` — Tổng hợp lỗi dừng chuyền (đổi `Theo tuần` / `Theo tháng` + bar theo máy)
8. `#GDB_TopLoiDCTheoNDC1` — Top lỗi dừng chuyền theo dây chuyền (máy) (trống `-1,0..1,0` giống gốc; chọn bộ lọc sẽ hiện data mẫu)
9. `#GDB_TLNGTHEOLSX` — Tổng hợp top 10 mã hàng lỗi NG cao (bar + line)
10. `#GDB_TopLoiSX` — Top 10 lỗi trong SX theo nhóm VT6 (Pareto)
11. `#GDB_TYLEKHO33` — Tồn và tỷ lệ NG kho 33 (1 chart trên + 2 chart dưới)
12. `#GDB_ERP` — Cảnh báo hạn sử dụng (3 KPI `230`/`83`/`313` + bảng cuộn sort được, tô nền đỏ/vàng trạng thái)
13. `#GDB_NHA_MAY` — Chung toàn nhà máy cho sản xuất (3 KPI + bar máy/CN + pie + 4 gauge + 2 card `No data` có tam giác `!`)
14. `#GDB_NHA_MAY_QC` — Chung toàn nhà máy cho QC (lưới 2×2: NG theo lỗi, pie khoanh vùng, IQC NG, IPQC NG)
15. `#GDB_QLTD` — SX – Quản lý trọng điểm (lưới 2×2, legend compact)

### C. Hệ thống trang con ERP (197) + MES (82 + 1)
* **ERP (`src/data/erpMenu.js` — 197 trang / 35 nhóm):** `Bán hàng` (52), `Mua hàng` (33), `Kho vận` (78), `Sản xuất` (15), `New model` (11), `Hệ thống` (8).
  * Phân loại template: `list` (68), `voucher` (29), `report` (73), `qr` (14), `process` (9), `settings` (4).
* **MES (`src/data/mesMenu.js` — 82 trang + `Hệ thống`):** `Kỹ thuật` (18), `Điều hành SX` (38), `Trực quan hóa` (1), `Chất lượng` (25), `Hệ thống` (1 link trực tiếp).
  * Phân loại template: `list` (25), `voucher` (8), `report` (46), `process` (4).
* **6 khuôn giao diện chuẩn (`src/components/erp/ErpSubpage.jsx`):** `list` (lưới dày + lọc từng cột + Thêm/Sửa modal + Xóa), `voucher` (thêm nút lọc nâng cao `⌄` + nút Duyệt), `report` (tab `Điều kiện lọc` 4 cột + chip `HTMP QM ×` + `Xem báo cáo`), `qr` (preview tem QR SVG), `process` (form tham số + nút chạy + lịch sử), `settings` (bảng tham số phân nhóm).
* **5 trang đã cấu hình cột/dữ liệu khớp ảnh chụp thật:**
  1. `#/SO/List/DMKhachHang` — `Danh mục khách hàng (116)` *(email/SĐT/tên liên hệ dùng dữ liệu mẫu tổng hợp, không lưu thông tin cá nhân thật)*
  2. `#/SO/SO1` — `Đơn hàng (Hợp đồng) (579 110)`
  3. `#/IN/Report/InBCTonKho` — `Báo cáo tồn kho`
  4. `#/MES/QC/PSR` — `Phiếu tuyển chọn hàng hóa (19)` *(màn hình mặc định khi vào MES)*
  5. `Danh sách tình trạng vận hành máy` / `Danh mục máy` (MES)

### D. Xác minh đã chạy
* [x] Script Node kiểm tra `getPageConfig()` cho đủ **197 ERP + 83 MES**: **pass (0 lỗi)**.
* [x] `npm run build`: **pass (0 lỗi)** (`dist/assets/index-*.js` ~1.36 MB).
* [x] Browser QA tự động đã chạy cho bản vỏ + 15 Dashboard (0 lỗi JS/React/ECharts).

---

## 5. Những gì CÒN THIẾU / CHƯA LÀM
* [ ] **Cột & bộ lọc thật cho ~274/279 trang con còn lại** (hiện đang dùng cột/dữ liệu mẫu suy luận theo nhóm nghiệp vụ).
* [ ] **Form Master-Detail (đầu phiếu + lưới dòng hàng chi tiết)** khi bấm Thêm/Sửa các chứng từ (ví dụ `Đơn hàng (Hợp đồng)`, `Phiếu xuất kho`, `Phiếu tuyển chọn hàng hóa`). Hiện mới có modal nhập các trường header.
* [ ] **Soi & clone giao diện thật của `3S IOTHUB`** (hiện đang là trang giám sát PLC/Gateway mẫu tự dựng).
* [ ] **Soi & clone giao diện thật của màn hình `/Login`** và trang `Hệ thống` bên MES.
* [ ] **Kiểm tra trực quan (visual QA) trên trình duyệt** cho đợt cập nhật mới (197 trang ERP + 82 trang MES + `CHỌN ỨNG DỤNG` + `Menu left` + `SearchDrawer`).
* [x] **Đã đồng bộ sang DB riêng cục bộ (`backend/data/3serp_local.db` — SQLite, 15.18 MB, gitignored):**
  * Dùng `node:sqlite` tích hợp sẵn của Node 24 (không cần Docker/PostgreSQL local).
  * Kéo an toàn từ PostgreSQL `3SERP_HTMP_DATA` bằng user chỉ đọc `read_htmp` (`default_transaction_read_only=on`), loại bỏ hoàn toàn các bảng nhạy cảm (`userinfo`, `sys_tokens`, `sys_mailprovider_setup`, `sys_role*`...).
  * Đã đồng bộ **328 bảng**: đủ 100% metadata (`sys_gridconfig` 13.803 dòng, `sys_languages_data` tiếng Việt 22.999 dòng, `sys_command` 744, `sys_listinfo` 178, `sys_dmct` 55, `sys_reports` 432, `sys_reportparams` 1.852...) + **310 bảng dữ liệu nghiệp vụ** (tối đa 200 dòng/bảng = **30.067 dòng**, chỉ 1 bảng `mf_demand_ct` timeout).
  * Chạy lại bất cứ lúc nào: `npm run sync --prefix backend`.
* [x] **Backend API Full-CRUD trên Local DB (`backend/src/server.js`, port `4000`):** `GET/POST/PUT/DELETE /api/data/:table`, `GET /api/page`, `GET /api/meta/page`, `GET /api/health` — **Thêm / Sửa / Xóa trên giao diện lưu vĩnh viễn vào `3serp_local.db`** (F5 không mất, không bao giờ đụng vào DB 247 GB gốc).
* [x] **Frontend đã nối trực tiếp Local DB (`src/components/erp/ErpSubpage.jsx`):** Tự động khớp **213+/279 trang** (cột thật từ `sys_gridconfig` + dữ liệu thật + bộ lọc báo cáo thật từ `sys_reportparams`), hiển thị badge xanh `DB: <tên_bảng>` và thanh phân trang dưới lưới; các trang chưa khớp tự fallback mock data.
* [ ] **Tối ưu bundle (tùy chọn):** Tách chunk ECharts qua `build.rollupOptions.output.manualChunks` để bỏ cảnh báo chunk > 500 kB khi build.

---

## 6. Cấu trúc file hiện tại (`src/`)
```text
src/
├── App.jsx                         # Hash router (ERP/MES/IOTHUB), scrollspy, state chung
├── index.css                       # Tailwind v4 + CSS tokens 3SERP/Grafana
├── main.jsx                        # Entry point React
├── components/
│   ├── AppSwitcher.jsx             # Màn hình CHỌN ỨNG DỤNG + XÁC NHẬN + IoTHubView
│   ├── EChart.jsx                  # Wrapper ECharts responsive (ResizeObserver)
│   ├── GrafanaControls.jsx         # TimeRangePicker, VariableDropdown, Gauge, Card, Section
│   ├── Shell.jsx                   # TopNavbar, LeftSidebar, Breadcrumb, TabBar, SearchDrawer, LoginScreen
│   ├── dashboards/
│   │   ├── DashboardsPart1.jsx     # Dashboard #1 – #5
│   │   ├── DashboardsPart2.jsx     # Dashboard #6 – #10
│   │   └── DashboardsPart3.jsx     # Dashboard #11 – #15
│   └── erp/
│       └── ErpSubpage.jsx          # 6 template chuẩn (list/voucher/report/qr/process/settings)
└── data/
    ├── dashboardData.js            # Dữ liệu 15 dashboard + bảng màu Grafana
    ├── erpMenu.js                  # Cây 197 trang ERP
    ├── erpPageConfigs.js           # Metadata & hàm sinh cột/dữ liệu mẫu cho 279+ trang
    └── mesMenu.js                  # Cây 82 trang MES + Hệ thống + IOTHUB_MODULES
```

---

## 7. Kế hoạch gợi ý cho ngày mai
1. **Cách nhanh nhất để lấy chuẩn 100% cột/bộ lọc cả 279 trang:**
   * Mở Chrome DevTools → tab **Network**, bấm mở 2–3 trang bất kỳ rồi **Save all as HAR** vào `c:\Users\it07\Downloads\ITG2\` để agent xem cấu trúc API `ConfigAPI`/controller, sau đó trích xuất metadata JSON cho toàn bộ trang.
   * Hoặc bật tạm quyền `evaluate_script` để agent đọc cấu hình AngularJS/API trực tiếp.
2. **Cách quét theo từng phân hệ (nếu không xuất HAR):**
   * Chạy từng đợt nhỏ từ ít đến nhiều: `Hệ thống (8)` → `New model (11)` → `Sản xuất (15)` → `Mua hàng (33)` → `Bán hàng (52)` → `Kho vận (78)` → `MES (82)`.
   * Có thể dùng `/goal` (chạy bền bỉ tới khi xong) hoặc `/teamwork` (chia nhiều agent làm song song).
3. **Bổ sung phần còn lại:** Soi `3S IOTHUB` thật, soi trang `Login` thật, dựng form Master-Detail cho chứng từ quan trọng, và nối dữ liệu thật từ Grafana/API (nếu cần).

### Prompt mẫu để copy dán lại khi mở chat mới
> Đọc file `c:\Users\it07\Downloads\ITG2\STATUS.md` để nắm toàn bộ hiện trạng clone 3SERP/3SMES. Hôm nay mình muốn làm tiếp phần: **[ghi mục tiêu, ví dụ: lấy cột thật cho phân hệ Sản xuất & New model / đọc file HAR / làm form Master-Detail cho Đơn hàng / soi 3S IOTHUB]**.

## Cập nhật ERP 1002 ngày 17/12/2026
Chuẩn giao diện hiện tại là cổng 1002, tài khoản IT.ERP. Cổng 1004 là bản test cũ. Xem [bảng đối chiếu 121 mục ERP](ERP-1002.md). Menu đang dùng ERP_NAV và ERP_SEARCH. Các đường dẫn của biểu mẫu mới nằm trong src/data/overview.js. Phần chi tiết mới do người dùng nhập lưu tại _local_forms của SQLite. Chạy node verify1002.mjs để kiểm tra trên bản sao. Khi cập nhật mã cần khởi động lại API local để nhận /api/voucher. Build trong sandbox bằng node node_modules/vite/bin/vite.js build --configLoader runner.

## Tiếp tục đối chiếu ERP và MES trên cổng 1002

- ERP có 121 mục trong menu và tìm kiếm local. Đã đọc bộ lọc của 56 báo cáo trên Chrome. API lấy thứ tự trường và mẫu in từ SQLite, xử lý biến ngày mặc định và tránh gộp cấu hình có mã khác nhau về chữ hoa, chữ thường. Kết quả phần lớn báo cáo vẫn là mẫu.
- Đã bổ sung bảng chọn nhiều dòng và bộ lọc theo cột. Danh mục kho chỉ hiện kho có trạng thái hoạt động. Trạng thái kho có màn hình riêng. Bảng kê import giá bán trả 404 trên hệ thống gốc.
- Biểu mẫu ERP đọc cấu hình lưới theo mã chứng từ. Với phiếu có dữ liệu chi tiết đã đồng bộ, API tìm dòng theo stt_rec. Các chỉnh sửa chi tiết mới vẫn lưu riêng trong _local_forms. Đã kiểm chứng thêm, đọc, sửa và xóa 19 loại phiếu trên bản sao SQLite.
- MES có 78 mục đã mở trực tiếp trên 1002. Cây menu theo thứ tự Kỹ thuật, Điều hành SX, Trực quan hóa và Chất lượng. Bộ chuyển ứng dụng local mặc định mở Dashboards của MES. Trạng thái máy dùng dữ liệu mẫu và có nhãn mô phỏng.
- OQC và Gia hạn hạn sử dụng có màn hình local riêng. OQC lưu quyết định vào _local_oqc. Gia hạn cập nhật dmlo và thêm lịch sử dmloupdatehsd trong một giao dịch. Bộ lọc chạy trên toàn bộ dữ liệu SQLite đã đồng bộ và trả 50 dòng mỗi trang. Khi đổi trang hoặc chạy tìm kiếm mới, giao diện bỏ chọn các dòng trước đó. Đã thử thao tác và hoàn tác khi có lô lỗi trên bản sao DB.
- Chạy node verify1002.mjs để kiểm tra. Bản dựng cuối qua node node_modules/vite/bin/vite.js build --configLoader runner. Vite còn cảnh báo kích thước bundle.
- Chưa kiểm tra trực quan hết màn hình phụ MES. OQC và Gia hạn mới qua build và kiểm thử SQLite. Chưa đối chiếu lại toàn bộ IOTHUB, Login, import Excel, in tem và logic báo cáo trên dữ liệu production.

## Xuất dữ liệu cục bộ
Lưới ERP/MES xuất CSV theo cột đang hiển thị. Nếu có chọn dòng, tệp gồm các dòng đã chọn trên trang hiện tại. Nếu không chọn, tệp gồm các dòng đã lọc trên trang hiện tại. Tệp kết quả báo cáo dùng dữ liệu mẫu và có ghi rõ trong tên. Kiểm tra mã hóa tiếng Việt, dấu phẩy, dấu ngoặc kép và ô bắt đầu bằng ký tự công thức đã qua.

## Đối chiếu OQC và Gia hạn hạn sử dụng
Đã đối chiếu trực tiếp trên 1002 và sửa bố cục thanh tiêu đề, bộ lọc, nút thao tác và thứ tự cột. Bộ lọc thiếu trường trong SQLite hiển thị trạng thái vô hiệu hóa. Xác nhận OQC và gia hạn vẫn dùng giao dịch local. Báo cáo cấu trúc sản phẩm đọc BOM cấp trực tiếp từ SQLite, tối đa 200 dòng đã nối theo mã BOM, phiên bản và mã sản phẩm. Đã kiểm tra tìm kiếm OQC, hộp chọn vật tư Gia hạn và kết quả BOM trên Chrome local. Không có thay đổi dữ liệu production trong lượt đối chiếu này.

## ERP và MES ngày 18/12/2026

- Phạm vi hiện tại gồm ERP và MES. IOTHUB chưa triển khai phần sau đăng nhập.
- Login ERP/MES có bố cục đối chiếu từ cổng 1002. Màn hình local dùng để vào bản sao, không xác thực hay thu mật khẩu thật.
- Nhập .xlsx và CSV có mẫu cột, kiểm tra, xem trước và xác nhận. Nhập lưới theo giao dịch SQLite, tối đa 500 dòng. Nhập tab chứng từ chỉ thêm vào bản nháp cho đến khi lưu. Trình đọc XLSX lấy trang tính đầu tiên. Đã thử đọc tệp .xlsx thật và thử hoàn tác khi có dòng lỗi.
- Tem local sinh QR PNG, có xem trước và cửa sổ in riêng. Mã tem thử có tiền tố LOCAL. Tra cứu tem và pallet đọc bản sao SQLite. Chưa kiểm tra in trên máy in vật lý, chưa tái tạo định dạng tem nghiệp vụ, tách/gộp thùng và đóng pallet production.
- 14 bảng kê ERP có truy vấn đầu chứng từ, mẫu kết quả phân trang và xuất CSV trang hiện tại. Bảng kê ghi rõ điều kiện chưa áp dụng. Kết quả không thay thế báo cáo nghiệp vụ gốc. Các báo cáo chưa có truy vấn vẫn đánh dấu dữ liệu mẫu.
- Sáu chứng từ MES có trang đầu phiếu và lưới chi tiết dựa trên metadata. Đã thử lưu, mở lại, sửa và xóa trên bản sao DB. Tổng số luồng chứng từ qua kiểm thử là 25. Nhãn tab và route biểu mẫu MES cần đối chiếu thêm với màn hình thật.
- Tài liệu ERP lưu trong IndexedDB của trình duyệt. Đã thử nạp tệp, tải lại trang, chuyển vào thùng rác và khôi phục trên localhost.
- Các Dashboard tải thư viện ECharts theo nhóm. Gói chính khoảng 390 kB sau build. Đã xem lại OEE trên Chrome. Dữ liệu Dashboard vẫn là mẫu. Gói biểu đồ còn cảnh báo kích thước trên 500 kB.

## Điều hành sản xuất cục bộ

- MES tại `#/MES/Production` có tiến độ, kế hoạch vật tư, kho theo lô và báo cáo OEE. ERP mở cùng sổ kho từ **Kho vận → Tồn kho và truy xuất lô MES**.
- Sổ kho bắt đầu từ số dư kiểm kê nhập theo kho, vật tư, lô và đơn vị. Xuất/trả vật tư theo công việc để nối các lô đầu vào với lô thành phẩm. Thành phẩm nhập một lần sau QC cuối. Kết quả IQC hoặc IPQC giữ lô phải được xử lý trước khi nhập.
- Lệnh lập từ đơn bán trừ số lượng đã có lệnh. Nhu cầu vật tư tính theo phiên bản BOM cấp trực tiếp, ngày hiệu lực và đơn vị tính trùng khớp. Tồn so sánh lấy từ sổ kho cục bộ. Lịch chặn các khoảng giao nhau trên cùng dây chuyền, ngày và ca 480 phút.
- OEE theo công việc dùng các khoảng chạy và dừng đã ghi, chu kỳ chuẩn và số lượng đạt/NG. Khi tất cả khoảng chạy/dừng có số đếm, báo cáo dùng số đếm đó. Các khoảng ngoài kế hoạch được loại khỏi thời gian dùng để tính khả dụng.
- Gateway cục bộ có thể gửi `POST /api/production/:id/telemetry` với thân JSON dạng `{"events":[...]}`. Mỗi sự kiện gồm `eventId`, `startAt`, `endAt`, `state` và `source`. Thời điểm dùng ISO 8601 có múi giờ, trạng thái nhận `run`, `stop` hoặc `excluded`. Hai số đếm chênh lệch `goodCount` và `rejectedCount` phải đi cùng nhau nếu gửi. Có thể gửi lại sự kiện giữ nguyên mã và nội dung.
- Việc tính nhu cầu phụ thuộc vào độ phủ của bản sao đơn bán và BOM. Kết nối PLC vật lý cần gateway gửi dữ liệu thật. Sổ MES lưu trong SQLite cục bộ. Lệnh đồng bộ DB gốc thay tệp SQLite, nên cần sao lưu tệp đang vận hành trước khi đồng bộ.


## Động cơ PostgreSQL Local & Hàm PL/pgSQL gốc (19/12/2026)

- **Xuất đầy đủ Schema & Domain (`backend/src/export-pg-schema.js`, `backend/data/schema_1002.sql`):** Bổ sung xuất đầy đủ **31 sequences** (từ `pg_class`), **28 custom domains** (`ud_ma`, `ud_ten`, `ud_float`, `ud_ngay`, `ud_rowid`, v.v.), **231 composite types**, **600 bảng**, **2 views** và **1.197 hàm PL/pgSQL** (tổng 1.277 hàm trong schema `public` kể cả extension).
- **Nạp dữ liệu tự động sang PostgreSQL Local (`docker-compose.yml`, `backend/src/init-local-pg.js`):** Container `itg2-postgres` chạy tại `127.0.0.1:5439/3serp_local`, nạp sạch toàn bộ schema + hàm PL/pgSQL, tự chuyển đổi kiểu dữ liệu (`boolean`, `array`, chuỗi rỗng), khởi tạo tài khoản tổng hợp cục bộ trong `userinfo` (`user_id` `1` & `78` — không chứa dữ liệu cá nhân thật) và đổ **68.868 dòng** vào **233 bảng**.
- **Nối API báo cáo Hybrid PL/pgSQL + SQLite (`backend/src/pgLocal.js`, `backend/src/server.js`, `src/components/erp/ErpSubpage.jsx`):** `POST /api/reports/documents` ưu tiên gọi trực tiếp hàm PL/pgSQL gốc theo mẫu báo cáo đã chọn (`rep_id`, `gridid`, chuẩn hóa ngày `dd/MM/yyyy → yyyy-MM-dd`) và hiển thị nhãn xanh `PostgreSQL PL/pgSQL: <tên_hàm>()`, đồng thời tự động fallback về bộ truy vấn/sổ kho SQLite cục bộ khi bảng sổ cái phụ (`ct70`/`cdlo`) chưa có dữ liệu mẫu hoặc khi Docker tắt.
- **Tách chunk bundle (`vite.config.js`):** Cấu hình `manualChunks` tách riêng `echarts`, `zrender`, `react-vendor`, `icons` và `office-qr`.


## Hoàn thiện toàn bộ 6 hạng mục Chi tiết Giao diện & Sổ cái (19/12/2026)

1. **Đồng bộ Sổ cái & Ghép chi tiết chứng từ theo `stt_rec` (`backend/src/sync-ledger.js`):**
   - Bổ sung không phá hủy 4 bảng sổ cái (`cdvt13`, `ct70`, `ct70bsp`, `ct00` — 1.600 dòng) và **8.485 dòng chi tiết (`ct*`) khớp `stt_rec` cho 27 cặp chứng từ (`ph* → ct*`)** vào cả SQLite (`3serp_local.db`) và PostgreSQL local (`3serp_local`). Các hàm PL/pgSQL chứng từ như `sobkdonhang()` trả về đủ dữ liệu thật.
2. **Mẫu in chứng từ chuẩn A4, Kéo dòng chi tiết tham chiếu & Quy trình nghiệp vụ (`src/components/erp/voucherPrint.js`, `VoucherOverview.jsx`, `backend/src/localDb.js`):**
   - Dựng bản in A4 chuẩn kế toán/nhà máy HTMP có đổi số tiền thành chữ tiếng Việt và 4 ô chữ ký theo từng loại phiếu (`PND`, `PXA`, `PXB`, `HDA`, `SO1`, `SQ1`, `PO1`, `PD1`, `IQC`, `PQC`).
   - Nút **Lấy dữ liệu tham chiếu** kéo đồng thời cả **đầu phiếu và toàn bộ dòng vật tư `ct*`** sang chứng từ đích; chọn `Mã vật tư` tự điền `Tên VT`, `ĐVT`, `Kho`, `Tồn kho` và tự tính `Thành tiền`; tab **Quy trình nghiệp vụ** vẽ chuỗi bước chứng từ và danh sách phiếu liên kết bấm mở trực tiếp.
3. **Lưới con Master–Detail & 100% Biểu mẫu Danh mục (`src/components/erp/MasterDetailGrid.jsx`, `src/data/masterForms.js`, `ErpSubpage.jsx`):**
   - Nhúng lưới con thêm/sửa/xóa trực tiếp cho **11 danh mục & lịch tổng hợp** (`MfBOM → mfbom_material`, `MfListRouting → mflist_routing_detail`, `MfListProcessGroup → mflist_process_group_detail`, `DMBangGia → dmbanggiact`, `DMGiaMuaKH → dmgiamuact`, `QcDmVt → qcdmvtct`, `QcDmNhChiTieu → qcdmnhchitieuct`, `DMHoSoKhuon → dmhosokhuonsp`, `DMDieuKienEp → dmdieukienep_nvl`, `WO2 → mes_scheduling_output`, `QLT → ctqltnvl`).
   - Chuẩn hóa bố cục phân nhóm cho toàn bộ **54/54 danh mục** ERP & MES.
4. **Mẫu Tem QR công nghiệp HTMP & Sơ đồ Trạng thái kho tương tác (`src/components/erp/LocalQr.jsx`, `ProductionForm.jsx`, `SpecialReports.jsx`):**
   - Dựng khung tem bảng kẻ ô công nghiệp chuẩn HTMP cho **Tem NVL**, **Tem TP/BTP** (`Part No`, `Cav No`, `Die No`, `Rev/His`, `4M Change`, `RoHS PASS`) và **Tem Pallet** cho cả màn hình xem trước và cửa sổ in `100×65mm`.
   - Nâng cấp **Trạng thái kho (`/IN/Report/INBCTrangThaiKho`)** đọc dữ liệu tồn vị trí thật từ `cdvt13` + `dmvitri` + `dmlo`, lọc theo kho/dãy kệ/mã VT, tô màu mức lấp đầy và mở bảng chi tiết các lô hàng trong từng ô kệ khi bấm chọn.
5. **Màn hình kỹ thuật MES & Popup Tra cứu đa cột (`src/components/erp/Lookup.jsx`, `MoldSetupWorkspace.jsx`):**
   - Mở rộng `Lookup.jsx` lên **30+ danh mục** hiển thị 3–4 cột kèm lọc nhanh từng cột.
   - `CNKhuon` & `CNSetupMay`: chọn Số W/O tự điền máy/khuôn/sản phẩm, nạp thông số chuẩn từ `dmhosokhuon` & `dmdieukienepct`, checklist kiểm tra an toàn khuôn và tự cảnh báo đỏ khi thông số cài đặt lệch quá ±10% so với chuẩn.
6. **Tham số `sys_options` thật & Trung tâm `3S IOTHUB` (`src/components/Shell.jsx`, `ErpSubpage.jsx`, `AppSwitcher.jsx`):**
   - Nối đọc/ghi trực tiếp bảng `sys_options` (87 dòng), `sys_optionsdvcs` (339 dòng), `dmdvcs` và đổi mật khẩu cục bộ.
   - Nâng cấp `3S IOTHUB` đọc trực tiếp **106 máy & thiết bị thực** từ `iot_device`, `iot_machine`, `iot_data_state_machine_realtime_v2`, `iot_data_production_realtime` kèm biểu đồ ECharts Top 15 máy có sản lượng đếm PLC cao nhất và thanh chi tiết thiết bị.

## Chuẩn hóa ERP theo `10.0.6.2:1002` — Chế độ Xem, Báo cáo PL/pgSQL & Đối chiếu 26 màn hình (19/12/2026)

1. **Chế độ Xem (View read-only) & Chế độ Sửa cho chứng từ (`src/data/overview.js`, `src/App.jsx`, `src/components/erp/ErpSubpage.jsx`, `src/components/erp/VoucherOverview.jsx`, `src/data/voucherHeaders.js`):**
   - Nhấp đúp dòng trên lưới mở chứng từ ở chế độ **Xem (`?row=<id>&mode=view`)**: khóa xám toàn bộ ô nhập/checkbox/lưới, ẩn nút Thêm/Xóa dòng & Lưu, hiển thị tiêu đề `<TÊN CHỨNG TỪ> (TRẠNG THÁI : <Trạng thái>)`.
   - Bấm **Sửa** trên toolbar (hoặc trên lưới danh sách `?row=<id>&mode=edit`) mới mở khóa chỉnh sửa.
   - Tinh chỉnh `SO1Overview` & `PO1Overview` khớp ảnh chụp thật `10.0.6.2:1002`: chip tên đối tượng trong ô `Khách hàng`/`Nhà cung cấp` (`CÔNG TY ... ×`), cụm `[VND ▾ | 1.00000]` cạnh `Trạng thái` (trả về `1` khi chuyển sang Sửa với `VND`), đưa checkbox `Đơn hàng SX` lên cột phải dưới `Tỷ giá | Trạng thái`, định dạng `Hệ số` 2 số lẻ (`1.00`), bỏ hộp tổng tiền lặp ở footer khi tiền tệ là `VND`.
   - `readVoucher()` trong `backend/src/localDb.js` chép đầy đủ toàn bộ trường thực tế từ bảng `ph*` (trước chỉ chép cột có trong `sys_gridconfig`), giúp `status`, `statusname`, `ma_dvcs`, `ngay_lct`, `so_ct_so1_goc`, `sx_yn`, `mau_yn`, `phan_loai` hiển thị chính xác trên cả **20/20 chứng từ ERP**.
   - Bổ sung ánh xạ mã trạng thái `11` (`Chờ duyệt`), `12`/`13` (`Duyệt`), `14`/`15` (`Hoàn thành`), `5` (`Đóng`).
2. **Navbar ERP (`src/components/Shell.jsx`):**
   - Ẩn nút phụ `Điều hành SX` khỏi thanh topbar khi ở chế độ **ERP** (giữ hiển thị ở **MES**), khớp gốc `10.0.6.2:1002`.
3. **Mở rộng Báo cáo ERP PL/pgSQL (`backend/src/pgLocal.js`):**
   - Bổ sung 8 bí danh hàm gốc (`SOBKHoaDonBH → sobkhda`, `SOTH1 → sothban`, `SOBCDSTheoKH → sobcdskh`, `SOBCDSTheoNhomVT → sobcdsnhvt`, `SOTongHopHangTraLai → sothtralai`, `POBCDSMuaHangNCC → pobcdsmh`, `INBCChenhLechKhoTem → inbcchenhlechkho_tem`, `INBCNXTheoSerial → bcnxtserialcarton`) và các tham số mặc định (`cloai_chithi`, `ckieu_fc`, `status_fc`, `cempty_yn`, `cnam`, `cthang1`, `cthang2`, `index`).
   - Toàn bộ **55/55 báo cáo ERP** qua `POST /api/reports/documents`: **0 rỗng, 0 lỗi**; số báo cáo trả dữ liệu trực tiếp từ hàm PL/pgSQL trên PostgreSQL local tăng từ **17 → 24** (`SOTH1` trả `100/273` dòng từ `sothban()` khi lọc `01/01/2020–31/12/2026`).
4. **Định dạng số & Đối chiếu live read-only 26 màn hình `10.0.6.2:1002` (`src/components/erp/gridFormat.js`, `backend/src/localDb.js`):**
   - Chuyển `formatCellValue()` sang `formatSpacedNumber()` (**dấu cách ngăn nghìn, dấu chấm thập phân**: `3 106.0000`, `7 422 182`, `1.00000`) đồng nhất trên toàn bộ lưới ERP, lưới chi tiết chứng từ và footer.
   - Đã soi read-only **26 màn hình ERP** trực tiếp trên `10.0.6.2:1002` (Bán hàng: `SQ1`, `SO1`, `SO1Overview`, `TO2`, `HDA`, `RQ1`, `HDF`, `DX2`, `DMKhachHang`; Mua hàng: `BG0`, `PR0`, `PO1`, `PO1Overview`, `YCN`, `PR1`, `PXC`, `DMNCC`; Kho vận: `DXV`, `PXA`, `PND`, `PXB`, `DMVatTu`, `DMKhoHang`, `InBCTonKho`, `InBCTHNXT`; New model: `MfBOM`, `MfListRouting`): thứ tự cột khớp gốc 100%.
   - Sửa `translateCaption()` ưu tiên `${form}::${key}` → `${form}ct::${key}` → `FIELD_CAPTIONS` → `sys_gridconfig.fieldcaption` → fallback toàn cục `*::${key}`; khắc phục nhãn lệch trên `BG0`, `YCN`, `PR1`, `DMKhoHang`, `DMNCC`, `PO1`, `SO1`, `TO2`, `DMKhachHang`, `nh_vt1..7`, `nh_kh1..5`, `gia_von_t1..12`, `gia_von_cd_t1..12`. Giảm nhãn cột trùng trên lưới chính ERP từ **279 → 205**.
5. **Kiểm thử & Bối cảnh chạy hiện tại:**
   - `node verify1002.mjs`: **pass 100%** (CRUD 28 chứng từ, giá SO1/PO1, luồng MES).
   - `node verifyWorkflows.mjs`: **exit code 0**.
   - Build production (`node node_modules/vite/bin/vite.js build --configLoader runner`): **thành công** (`dist/assets/index-*.js` ~`400 kB`).
   - Browser QA (`SO1`, `SO1Overview`, `PO1Overview`, `SOTH1`, Navbar ERP): **0 lỗi console, 0 lỗi HTTP**.
   - Server đang chạy: Frontend `http://127.0.0.1:5173/`, Backend API `http://127.0.0.1:4000`, PostgreSQL local `127.0.0.1:5439/3serp_local`.
6. **Việc còn lại (tiếp theo):**
   - Sửa 2 cột nhãn thô nhỏ còn sót trên `DMNhomKH` (`user_name0`/`date0`/`time0`).
   - Soi read-only các bảng kết quả của ~50 báo cáo ERP còn lại và các màn hình MES (`IQC`/`PQC`/`QCC`, `CNKhuon`, `CNSetupMay`, `3S IOTHUB`) trên `10.0.6.2:1002`.
   - Mở rộng thêm hàm PL/pgSQL cho nhóm báo cáo tồn kho/MES đang trả 0 dòng hoặc còn lỗi nhỏ (và giữ SQLite fallback cho các hàm phụ thuộc `lib.dblink`).

## Cập nhật đối chiếu trực tiếp `10.0.6.2:1002` (21/12/2026)
- **Nhãn cột toàn hệ thống (`backend/src/localDb.js`):** Mở rộng `FIELD_CAPTIONS` + `smartFieldCaption()` + `dedupeGridCaptions()`; sửa `DMNhomKH` (`user_name0`/`date0`/`time0`) và `CNSetupMay` (`ghi_chu_error`). Audit lại toàn bộ **197/197 màn hình (119 ERP + 78 MES)**: **0 nhãn thô**, **0 nhãn trùng** (giảm từ 8 màn hình nhãn thô và 66 màn hình / 348 cột trùng).
- **Báo cáo PL/pgSQL (`backend/src/pgLocal.js`, `backend/src/patch-local-pg.js`):** Bổ sung tham số mặc định cho `json_get`; sửa lỗi strict `GROUP BY` trong 2 hàm PL/pgSQL local (`sobctiendogh()` → 9 dòng, `mesbckqvhplv()` → 100 dòng) và xác nhận `qcbctlloitp()` trả 580 dòng; hiện **52/103 báo cáo** trả dữ liệu trực tiếp từ PL/pgSQL trên PostgreSQL local.
- **Đối chiếu live trên `10.0.6.2:1002`:**
  - ERP (**54/54 báo cáo** có trong menu `IT.ERP` cổng `1002` đã soi trực tiếp bảng kết quả & mẫu in mặc định):
    - Đợt đầu (14/14 khớp): `SOTH1` (10), `SOBCTienDoGH` (22), `SOBKDonHang` (24), `SOBKLenhGiaoHang` (25), `SOBCDSTheoKH` (nhóm tháng), `SOBCDSTheoNhomVT` (nhóm tháng), `POThNhap` (12), `POBCDSMuaHangNCC` (65), `POStatus` (33), `InBKNhap` (29), `InBKXuat` (31), `InBCTonKho` (7), `InBCTHNXT` (17), `InBCTonTheoKho` (6 cố định + 31 cột kho động).
    - Đợt 1 SO & PO (18/20 khớp chính xác số cột & mẫu in mặc định; 2 báo cáo còn lại khớp số cột cố định + cột động): `SOBCLSGia` (13 = `#`+`STT`+11), `SOBKBaoGia` (24), `SOBKYCDoiTra` (21), `SOBKCTHangTraLai` (20), `SOBKDuBaoTieuThu` (14), `SOBC2ChiTieu` (12), `SOBCQuyTrinhBH` (18), `SOTongHopHangTraLai` (5), `SOBCBHCostDown` (105), `SOBCPTThoiGian` (6 = `#`+3 cố định+`Kỳ 1`), `SOBCTinhTrangDoiHang` (14), `POBKYCMua` (31), `POBKDonHang` (19), `POBkYcnhap` (23), `POBknhap` (33), `POBKHoaDon` (26), `POBKYCDoiTra` (18), `POBKXuatTra` (22), `POTHXuatTra` (12), `POBCLSGia` (18 cố định + cột ngày động).
    - Đợt 2 IN & MF (**20/20 khớp**): `InBKNhapXuatDC` (25), `INBKNhapXuatTheoLo` (26), `INBKKiemKe` (11), `InTHNhap` (5), `InTHXuat` (5), `InSO1` (lọc bắt buộc), `InBCTonTheoLo` (10), `InBCTonTheoVitri` (8), `INBCTuoiThoTheoLo` (12), `INBCGoiYLayHang` (lọc bắt buộc), `INBCHangDaChiThi` (lọc bắt buộc), `INBCTonLoTheoViTriDemo` (10), `BCCanhBaoHSD` (13), `INBCTonKhoTheoSoKhuon` (11), `INBCChenhLechKhoTem` (11), `InBCTonTheoMaChuan` (7), `INBCViTriKhoTrong` (4), `BCNXTheoSerial` (lọc bắt buộc), `INBCTKTheoTTTem` (10), `MfBKHistoryBomChange` (9).
    - Lưu ý trên gốc `1002`: `SOBKHoaDonBH` & `MfBcCauTrucSP` không có/không cấp quyền trong menu `IT.ERP`; `InBCTonTheoLo` nằm dưới tên `Tổng hợp nhập xuất tồn theo lô`.
  - MES & QC (**45/45 báo cáo** đã soi trực tiếp bảng kết quả & mẫu in mặc định trên `10.0.6.2:1002/Solution/MES/`):
    - Đợt 1 ENG & OPS (**22/23 khớp chính xác**; `BCTKHSX` khớp cột cố định `Chỉ tiêu` + 8 cột pivot động): `MESBCThuKhuon` (lỗi thiếu mẫu trên gốc), `MESBCTTSPTHSK` (10), `MESBKThayKhuon` (29), `MESBKSetup` (28), `MESBKPhatSinh` (23), `MESBKDKep` (lỗi thiếu mẫu trên gốc), `BKCLTK` (timeout trên gốc), `MESBCThuHoiNVL` (14), `MESBCKQVHPLV` (39), `MESBCNSVH` (19), `MESBCDangKyNGByIdOI` (19), `MfBCTGDC` (22), `MfBCNVL` (25), `MESBCSoShotBatThuong` (lọc bắt buộc), `MfBCNVLByMaLoKH` (22), `MESBCVersionOI` (5), `MESBCOEE` (13), `BCTHLDC` (timeout trên gốc), `BCTKHSX` (1 cố định + 8 pivot), `MESBKCBSX` (22), `MESBKCapNVL` (18), `MESBKPhanBoTGDung` (17), `MESBKNGLinhKien` (18).
    - Đợt 2 OPS & QC (**21/22 khớp/động**; `QcBkctloi` 19 cột hiển thị trên gốc vs 20 local do cột icon trống): `MESBKDangKyNG` (19), `BKDSNVDM` (9), `MESBKDTDG` (8), `BKDGDT` (17), `MESBKGopTachThung` (16), `MESBKWO` (19), `MESBKDongThung` (19), `MESBKBoSungShot` (12), `MESBKCTBoShot` (13), `MESBKTDCavity` (13), `QCBCLPSTPYC` (11), `QcBcTLLoiNVL` (8), `QCBCTKCDXL` (9), `QCBCTCHH` (20), `QcBcTLLoiTP` (10), `QCBCTHSLMLSPTT` (2 cố định + cột tháng động), `QcBcTHLoiTP` (8), `QcBcTHLoiNVL` (6), `QcBkIQCIPQC` (lưới rộng Export), `QcBkctloi` (19/20), `QCBKTemTheoPhieuTCHH` (19), `BKCTQCDmvt` (23).
  - MES `IQC`, `PQC`, `QCC` tab **Tài liệu**: Không có lưới cột trên bản gốc, chỉ có nhãn `Chọn tài liệu` + input `Chọn tệp` (khóa khi ở chế độ Xem) — đã đồng bộ vào `VoucherOverview.jsx`.
  - MES `CNKhuon` & `CNSetupMay`: Đã đồng bộ 2 khối `Thông tin W/O` + `Sự cố phát sinh` (nút `Xác nhận`), các dropdown `Kết quả đánh giá` / `Đánh giá nhân viên kỹ thuật` / `Trạng thái setup, vận hành máy`, thanh **tab 2 tầng** (`Điều kiện ép 1`, `Điều kiện ép 2`, `Thông tin NVL` + **10 tab thông số con**) và **toàn bộ ma trận 4 dòng** (`Tiêu chuẩn`, `Sai số`, `Lịch sử`, `Thực tế`) khớp từng khối cột gốc của cả 10 tab (`Nhiệt độ nước`, `Nhiệt độ trục vít`, `Nhiệt độ runner`, `Phun và nén`, `Lấy nhựa`, `Đóng mở khuôn`, `Pin đẩy`, `Gate cut`, `Trình tự van gate`, `Core dầu`) trong `MoldSetupWorkspace.jsx`.
  - `3S IOTHUB`: Đã bỏ qua theo yêu cầu (nằm ở cổng riêng `10.0.6.2:1005`).
- **Kiểm thử:** `verify1002.mjs` Exit `0`, `verifyWorkflows.mjs` Exit `0`. `vite build` Exit `0`.
