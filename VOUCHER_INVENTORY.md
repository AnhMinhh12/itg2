# Kiểm kê ghi chứng từ · 25/12/2026

29 mục menu. I/U/D là quyền PostgreSQL thêm, sửa, xóa. Dấu * chỉ bảng ngoài thống kê ứng dụng. Dấu ? chỉ tên suy từ cấu hình chưa tìm thấy bảng. Trigger là trigger đầu phiếu đang bật. Hàm post là ứng viên theo tên. Quyền và tên hàm chưa chứng minh ghi được qua API. Xem VOUCHER_TRIAL.md.

| Đường dẫn | Chứng từ | Đầu phiếu | Chi tiết | Trigger | Hàm post | Trạng thái |
|---|---|---|---|---|---|---|
| /SO/SQ1 | Phiếu báo giá | ph61 IUD | ct61 IUD, ct61file ––– *, ct61tg IUD, ct61tg_tq ?, ct61tg_chung ? | tg_ph61_ad | post_sq1 | 0=Nháp, 13=Đóng, 14=Từ chối, 15=Hủy phiếu, 1=Chờ duyệt, 2=Trưởng BP duyệt, 3=Trưởng phòng duyệt, 4=GĐ duyệt |
| /SO/SO1 | Đơn hàng (Hợp đồng) | ph64 IUD | ct64 IUD, ctkhgh IUD, ctck20 IUD * | tg_ph64_ad | post_so1 | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 13=Đóng, 14=Từ chối, 15=Hủy phiếu, 1=Chờ duyệt, 2=Duyệt |
| /SO/TO2 | Lệnh giao hàng | ph96 IUD | ct96 IUD, ctkhgh IUD, ct96lo IUD | tg_ph96_ad | post_to2 | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 13=Đóng, 15=Hủy phiếu, 1=Chờ chỉ thị lô |
| /SO/ChiThiLoXuat | Chỉ thị lô xuất hàng | ProductionForm | — | — | — | — |
| /SO/HDA | Phiếu xuất kho bán hàng | ph81 IUD | ct81 IUD, ct81th ––– *, ctck20 IUD *, ct81ccdc ––– * | tg_ph81_ad | post_hda | 0=Nháp, 15=Hủy phiếu, 1=Chờ xác nhận, 2=Xuất kho |
| /SO/RQ1 | Phiếu yêu cầu đổi, trả hàng bán | ph66 IUD | ct66 IUD | tg_ph66_ad | — | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 13=Đóng, 14=Từ chối, 15=Hủy phiếu, 1=Chờ duyệt, 2=Duyệt |
| /SO/HDF | Phiếu nhận hàng bán bị trả lại | ph76 IUD | ct76 IUD, ctck20 IUD * | tg_ph76_ad | post_hdf | 0=Nháp, 15=Hủy phiếu, 1=Chờ xác nhận, 2=Chuyển sổ cái |
| /SO/DX2 | Phiếu xuất kho giao hàng | ph81 IUD | ct81 IUD, ct81th ––– *, ctck20 IUD *, ct81ccdc ––– * | tg_ph81_ad | post_hda | 0=Nháp, 15=Hủy phiếu, 1=Chờ xác nhận, 2=Xuất kho |
| /PO/BG0 | Cập nhật báo giá NCC | phbgncc IUD | ctbgncc IUD | tg_phbgncc_ad | post_bg0 | 0=Nháp, 15=Hủy phiếu, 1=Chờ duyệt, 2=Duyệt |
| /PO/PR0 | Phiếu yêu cầu mua hàng | ph91 IUD | ct91 IUD, ctkhnh ––– *, ct91file ––– * | tg_ph91_ad | — | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 13=Đóng, 14=Từ chối, 15=Hủy phiếu, 1=Chờ duyệt, 2=Trưởng BP duyệt, 3=Trưởng phòng duyệt, 4=GĐ duyệt, 5=Xác nhận mua hàng |
| /PO/PO1 | Đơn hàng mua | ph94 IUD | ct94 IUD, ctkhnh ––– *, ctck30 ––– *, ctkhnh_po1 ––– *, ctcp30 ––– * | tg_ph94_ad | post_po1 | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 13=Đóng, 14=Từ chối, 15=Hủy phiếu, 1=Chờ duyệt, 2=Trưởng BP duyệt, 3=Trưởng phòng duyệt, 4=GĐ duyệt |
| /PO/YCN | Phiếu yêu cầu nhập hàng | phycn IUD | ctycn IUD | tg_phycn_ad | post_ycn | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 15=Hủy phiếu, 1=Chờ nhận hàng |
| /PO/PR1 | Phiếu nhập hàng | ph77 IUD | ct77 IUD, ctcp30 ––– *, ctck30 ––– * | tg_ph77_ad | post_pr1 | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 15=Hủy phiếu, 1=Nhận hàng |
| /PO/RQ2 | Phiếu yêu cầu xuất đổi, trả lại NCC | ph67 IUD | ct67 IUD | — | — | 0=Nháp, 11=Đã xuất trả, 12=Hoàn thành, 13=Đóng, 14=Từ chối, 15=Hủy phiếu, 1=Chờ duyệt, 2=Duyệt |
| /PO/PXC | Phiếu xuất trả lại NCC | ph86 IUD | ct86 IUD, ctck30 ––– * | tg_ph86_ad | post_pxc | 0=Nháp, 15=Hủy phiếu, 1=Xuất kho, 2=Chuyển vào sổ cái |
| /IN/DXV | Phiếu yêu cầu xuất kho | phdxnvl IUD | ctdxnvl IUD | tg_phdxnvl_ad | — | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 13=Đóng, 14=Từ chối, 15=Hủy phiếu, 1=Chờ duyệt, 2=Duyệt |
| /IN/PXA | Phiếu xuất kho | ph84 IUD | ct84 IUD | tg_ph84_ad | post_pxa | 0=Nháp, 15=Hủy phiếu, 1=Chờ Kế toán xác nhận, 2=Chuyển sổ cái |
| /IN/PND | Phiếu nhập kho | ph74 IUD | ct74 IUD | tg_ph74_ad | post_pnd | 0=Nháp, 15=Hủy phiếu, 1=Chờ Kế toán xác nhận, 2=Chuyển sổ cái |
| /IN/DNV | Phiếu yêu cầu nhập kho | phdnv IUD | ctdnv IUD | tg_phdnv | — | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 13=Đóng, 14=Từ chối, 15=Hủy phiếu, 1=Chờ duyệt, 2=Duyệt |
| /IN/PXB | Phiếu xuất điều chuyển kho | ph85 IUD | ct85 IUD | tg_ph85_ad | post_pxb | 0=Nháp, 15=Hủy phiếu, 1=Điều chuyển, 2=Chuyển SC |
| /IN/KK0 | Phiếu kiểm kê hàng hóa | phkk IUD | ctkk IUD, ctkkcarton ––– * | tg_phkk_ad | — | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 15=Hủy phiếu |
| /MES/Vouchers/CNKhuon | Chức năng lên khuôn | mes_oi_van_hanh_khuon IUD | mes_oi_van_hanh_khuon_pause IUD | — | MoldSetupWorkspace | — |
| /MES/Vouchers/CNSetupMay | Chức năng Setup, vận hành máy | mes_oi_setup_may IUD | mes_oi_setup_may_pause IUD, mes_oi_setup_may_nvl IUD, mes_oi_setup_may_ct IUD | — | MoldSetupWorkspace | — |
| /MES/MF/PD1 | Lệnh sản xuất | phlsx IUD | ctlsx IUD, ctlsxvt ––– *, ctlsxqt ––– * | tg_phlsx_ab | — | 0=Nháp, 10=Tạm dừng, 11=Thực hiện, 12=Hoàn thành, 13=Đóng, 14=Từ chối, 15=Hủy phiếu, 1=Chờ duyệt, 2=Duyệt |
| /MES/MF/PD2 | Lệnh sản xuất (công đoạn trộn) | phlsxtron IUD | ctlsxtron IUD | tg_phlsxtron_ab | — | 0=Nháp, 10=Tạm dừng, 11=Thực hiện, 12=Hoàn thành, 13=Đóng, 14=Từ chối, 15=Hủy phiếu, 1=Chờ duyệt, 2=Duyệt |
| /MES/QC/IQC | Phiếu kiểm tra chất lượng IQC | phiqc IUD | ctiqc IUD, ctiqcloi ––– * | tg_phiqc | post_iqc | 0=Nháp, 15=Hủy phiếu, 1=Chưa thực hiện, 3=Thực hiện |
| /MES/QC/PSR | Phiếu tuyển chọn hàng hóa | phtchh IUD | cttchh IUD, cttchhct ––– *, cttchhok ––– *, cttchhng ––– *, cttchhsering ––– * | tg_phtchh | — | 0=Nháp, 11=Thực hiện, 12=Hoàn thành, 13=Đóng, 1=Lập phiếu, 2=Điều chuyển 1 phần, 3=Đã điều chuyển kho |
| /MES/QC/QCC | Phiếu theo dõi thông tin phản hồi chất lượng khách hàng | phqcc IUD | ctqcc IUD, ctqcctd ––– *, ctqcckh ––– *, ctqcchtmp ––– *, ctqccngds ––– * | tg_phqcc | post_qcc | 0=Nháp, 15=Hủy phiếu, 2=Chưa thực hiện, 3=Thực hiện, 4=Hoàn thành |
| /MES/QC/PQC | Phiếu kiểm tra chất lượng IPQC | phpqc IUD | ctpqc IUD, ctpqcloi ––– *, ctpqclo ––– * | tg_phpqc | post_pqc | 0=Nháp, 15=Hủy phiếu, 1=Thực hiện, 2=Chưa thực hiện, 3=stt_complete |
