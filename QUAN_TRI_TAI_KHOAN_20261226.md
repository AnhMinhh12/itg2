# Quản trị tài khoản UAT · 26/12/2026

Tại http://192.168.31.10:4173, đăng nhập ADMIN rồi mở menu tên người dùng → Quản trị tài khoản. Tìm theo tên, vai trò hoặc đơn vị. Dùng Tạo tài khoản hoặc Sửa. Bỏ chọn Cho phép đăng nhập để khóa. Để trống mật khẩu khi sửa để giữ mật khẩu hiện có.

- PostgreSQL itg2_app.users, sessions và audit_log. GET /api/auth/users trả danh sách, vai trò và đơn vị đang hoạt động từ dmdvcs. POST tạo, PUT /api/auth/users/:id hoặc PUT /api/auth/users có id để sửa.
- Tài khoản mới mặc định VIEWER. Tên đăng nhập cố định. Không cho phép tự khóa, tự hạ quyền hoặc đổi đơn vị của chính ADMIN đang thao tác và IT.ERP. Đặt lại mật khẩu, khóa, đổi vai trò hoặc đơn vị thu hồi phiên cũ. Kiểm tra đơn vị khi đăng nhập. Chưa nghiệm thu phân tách dữ liệu nhiều đơn vị, UAT chỉ có 001.
- Lab T289695136 đạt API và Chromium, thử nghiệm thêm đơn vị 002 giả lập. Sửa số liệu mong đợi trong kiểm thử tồn kho sau phiếu nhập quy đổi 2 BOX × 12 PCS, từ 80 lên 104 PCS. npm test, npm run build, 8 kiểm thử Python đạt.
- Đã nạp lại itg2full-snapshot-1. Health OK, PostgreSQL native, RBAC=1, chốt voucher lab tắt. Chromium 4173 mở được danh sách 3 tài khoản HTTP 200, kiểm tra các trường bị khóa khi sửa IT.ERP, mở form tạo mặc định VIEWER và 001 rồi thoát không lưu. Thao tác ghi tài khoản chỉ thử trong lab.
- Không thay đổi quyền PostgreSQL, không chạy cutover. Các câu hỏi HDA, nguồn PLC và nghiệm thu máy in thực tế vẫn mở.
