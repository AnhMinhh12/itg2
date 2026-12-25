# Catalog erp_full · 2026-12-24

Đọc pg_catalog trong một giao dịch REPEATABLE READ READ ONLY bằng itg2_app. Loại schema hệ thống. Không lưu bản ghi nghiệp vụ hay thân hàm. Tên bảng và lời gọi trong thân hàm chỉ là ứng viên theo từ khóa SQL và tên catalog. Có thể trùng tên, khớp chú thích hoặc bỏ sót SQL động. Dấu dblink chỉ phản ánh tham chiếu văn bản.

## Quan hệ (607)

r bảng, p bảng phân vùng, v view, m materialized view, f bảng ngoài. r × 605, v × 2

| Tên | Loại | Số cột |
| --- | --- | --- |
| itg2_app.audit_log | r | 7 |
| itg2_app.sessions | r | 4 |
| itg2_app.snapshot_meta | r | 3 |
| itg2_app.table_stats | r | 3 |
| itg2_app.users | r | 8 |
| public._bom_code | r | 1 |
| public._date_time | r | 1 |
| public._ds_vt | r | 1 |
| public._id_pallet | r | 1 |
| public._id_tem | r | 1 |
| public._list_id_tem | r | 1 |
| public._ma_nguyen_nhan | r | 1 |
| public._nxt | r | 1 |
| public._stt | r | 1 |
| public.abclog | r | 4 |
| public.activity_stamps | r | 12 |
| public.activity_stamps_to2 | r | 13 |
| public.cdbsp | r | 21 |
| public.cdbsp_20260430 | r | 21 |
| public.cdkh | r | 18 |
| public.cdtk | r | 17 |
| public.cdvt | r | 17 |
| public.cdvt13 | r | 16 |
| public.cdvt13_20260430 | r | 16 |
| public.cdvt_20260430 | r | 17 |
| public.check_dmvt | r | 1 |
| public.columns | r | 2 |
| public.ct00 | r | 40 |
| public.ct61 | r | 66 |
| public.ct61file | r | 10 |
| public.ct61tg | r | 433 |
| public.ct64 | r | 58 |
| public.ct64_import | r | 6 |
| public.ct66 | r | 56 |
| public.ct67 | r | 60 |
| public.ct70 | r | 51 |
| public.ct70bsp | r | 46 |
| public.ct71 | r | 81 |
| public.ct73 | r | 38 |
| public.ct74 | r | 38 |
| public.ct76 | r | 50 |
| public.ct77 | r | 92 |
| public.ct80 | r | 68 |
| public.ct81 | r | 88 |
| public.ct81bgt | r | 43 |
| public.ct81ccdc | r | 11 |
| public.ct81gt | r | 41 |
| public.ct81tem | r | 11 |
| public.ct81th | r | 88 |
| public.ct84 | r | 36 |
| public.ct85 | r | 43 |
| public.ct86 | r | 69 |
| public.ct88 | r | 24 |
| public.ct88n | r | 24 |
| public.ct91 | r | 22 |
| public.ct91file | r | 10 |
| public.ct94 | r | 57 |
| public.ct95 | r | 32 |
| public.ct96 | r | 72 |
| public.ct96lo | r | 22 |
| public.ctbgncc | r | 29 |
| public.ctck20 | r | 17 |
| public.ctck30 | r | 17 |
| public.ctcp20 | r | 18 |
| public.ctcp30 | r | 10 |
| public.ctdg | r | 9 |
| public.ctdnv | r | 21 |
| public.ctdsbh | r | 35 |
| public.ctdsmh | r | 50 |
| public.ctdxnvl | r | 17 |
| public.ctecn | r | 25 |
| public.ctecn_doc | r | 16 |
| public.ctecn_doc1 | r | 5 |
| public.ctgiaomaufa | r | 13 |
| public.ctgt20 | r | 48 |
| public.ctgt30 | r | 55 |
| public.ctinpack | r | 36 |
| public.ctinpackct | r | 31 |
| public.ctiqc | r | 20 |
| public.ctiqc_doc | r | 16 |
| public.ctiqcloi | r | 8 |
| public.ctkhgh | r | 30 |
| public.ctkhnh | r | 24 |
| public.ctkhnh_250312 | r | 4 |
| public.ctkhnh_po1 | r | 24 |
| public.ctkk | r | 50 |
| public.ctkkbatch | r | 35 |
| public.ctkkcarton | r | 7 |
| public.ctkkcarton_instant | r | 2 |
| public.ctkkseri | r | 35 |
| public.ctlo | r | 30 |
| public.ctlo_check_hil | r | 33 |
| public.ctlsx | r | 27 |
| public.ctlsxqt | r | 13 |
| public.ctlsxtron | r | 29 |
| public.ctlsxvt | r | 21 |
| public.ctpqc | r | 21 |
| public.ctpqc_doc | r | 6 |
| public.ctpqclo | r | 11 |
| public.ctpqcloi | r | 9 |
| public.ctqc | r | 59 |
| public.ctqcc | r | 21 |
| public.ctqcc_doc | r | 6 |
| public.ctqcchtmp | r | 14 |
| public.ctqcckh | r | 13 |
| public.ctqccngds | r | 13 |
| public.ctqcctd | r | 10 |
| public.ctqltdg | r | 8 |
| public.ctqltdgct | r | 9 |
| public.ctqltnvl | r | 10 |
| public.ctqltnvlct | r | 11 |
| public.ctrew | r | 13 |
| public.ctrewct | r | 14 |
| public.cttchh | r | 10 |
| public.cttchhct | r | 16 |
| public.cttchhng | r | 19 |
| public.cttchhok | r | 18 |
| public.cttchhsering | r | 15 |
| public.cttgbccdc | r | 13 |
| public.cttgbcdp | r | 15 |
| public.cttgbfile | r | 10 |
| public.cttgbkhuon | r | 7 |
| public.cttgbvc | r | 12 |
| public.cttgbvt | r | 24 |
| public.cttgbvtp | r | 16 |
| public.cttksx | r | 27 |
| public.cttksxloi | r | 10 |
| public.cttksxnvl | r | 18 |
| public.cttt20 | r | 61 |
| public.cttt30 | r | 71 |
| public.ctycn | r | 86 |
| public.custom_reports | r | 8 |
| public.data_intem | r | 9 |
| public.dataserial_tmp120720220500 | r | 30 |
| public.dataserial_tmp2 | r | 30 |
| public.dataserial_tmp_final | r | 30 |
| public.date | r | 13 |
| public.ddl_log | r | 4 |
| public.demo_mes_scheduling | r | 26 |
| public.dmbanggia | r | 21 |
| public.dmbanggiact | r | 28 |
| public.dmbanggiact_280126 | r | 28 |
| public.dmbomsale | r | 30 |
| public.dmbomsaleccdc | r | 6 |
| public.dmbomsalecdp | r | 4 |
| public.dmbomsalevt | r | 4 |
| public.dmbomsalevtp | r | 10 |
| public.dmbp | r | 23 |
| public.dmca | r | 22 |
| public.dmcc | r | 45 |
| public.dmcdgt | r | 12 |
| public.dmchitieuncc | r | 14 |
| public.dmckmua | r | 13 |
| public.dmckmuact | r | 17 |
| public.dmcp | r | 18 |
| public.dmcsd | r | 14 |
| public.dmct | r | 59 |
| public.dmday | r | 17 |
| public.dmdieukienep | r | 19 |
| public.dmdieukienep_nvl | r | 6 |
| public.dmdieukienepct | r | 17 |
| public.dmdkthuongmai | r | 13 |
| public.dmds | r | 13 |
| public.dmdsnvbh | r | 25 |
| public.dmdungcudo | r | 11 |
| public.dmdvcs | r | 21 |
| public.dmdvt | r | 13 |
| public.dmgiacdsale | r | 13 |
| public.dmgiacdsalect | r | 12 |
| public.dmgiamua | r | 13 |
| public.dmgiamuact | r | 23 |
| public.dmgianhmaysale | r | 15 |
| public.dmgianhmaysalect | r | 12 |
| public.dmgiavcsale | r | 15 |
| public.dmgiavcsalect | r | 8 |
| public.dmgiavtsale | r | 12 |
| public.dmgiavtsalect | r | 6 |
| public.dmhosokhuon | r | 63 |
| public.dmhosokhuonsc | r | 10 |
| public.dmhosokhuonsp | r | 7 |
| public.dmhosokhuontt | r | 5 |
| public.dmhttt | r | 14 |
| public.dmhuyen | r | 15 |
| public.dmkh | r | 55 |
| public.dmkhnvbh | r | 23 |
| public.dmkho | r | 27 |
| public.dmkpisx | r | 13 |
| public.dmkpisxct | r | 15 |
| public.dmkykk | r | 17 |
| public.dmlo | r | 58 |
| public.dmloaick | r | 21 |
| public.dmloainx | r | 16 |
| public.dmloaivt | r | 19 |
| public.dmloi | r | 19 |
| public.dmloupdatehsd | r | 11 |
| public.dmmack | r | 20 |
| public.dmmaubc | r | 12 |
| public.dmmauhd | r | 10 |
| public.dmmayduc | r | 27 |
| public.dmmd | r | 11 |
| public.dmnganhang | r | 16 |
| public.dmnhbp | r | 14 |
| public.dmnhcp | r | 14 |
| public.dmnhkh | r | 14 |
| public.dmnhloi | r | 16 |
| public.dmnhnndungmay | r | 14 |
| public.dmnhthuoctinhvt | r | 13 |
| public.dmnhthuoctinhvtct | r | 4 |
| public.dmnhvt | r | 14 |
| public.dmnndungmay | r | 17 |
| public.dmnt | r | 10 |
| public.dmnvbh | r | 19 |
| public.dmnvl_clear | r | 16 |
| public.dmqddvt | r | 16 |
| public.dmquoctich | r | 13 |
| public.dmsodh | r | 40 |
| public.dmsoseri | r | 24 |
| public.dmstt | r | 8 |
| public.dmtailieuapqp | r | 14 |
| public.dmtailieuapqp_doc | r | 7 |
| public.dmtailieuapqpct | r | 4 |
| public.dmtailieuppap | r | 17 |
| public.dmtailieuppap_doc | r | 6 |
| public.dmtailieuppapct | r | 5 |
| public.dmtgnt | r | 10 |
| public.dmthue | r | 18 |
| public.dmthuenk | r | 15 |
| public.dmthuoctinhvt | r | 15 |
| public.dmtinh | r | 11 |
| public.dmtk0 | r | 23 |
| public.dmtk2 | r | 15 |
| public.dmtknhkh | r | 16 |
| public.dmtlnhuatron | r | 15 |
| public.dmtontaimay | r | 14 |
| public.dmtontaimayct | r | 3 |
| public.dmtt | r | 17 |
| public.dmupdatedf2 | r | 6 |
| public.dmvanchuyen | r | 40 |
| public.dmvitri | r | 18 |
| public.dmvitrigiaohangkh | r | 15 |
| public.dmvt | r | 184 |
| public.dmvt_doc | r | 5 |
| public.dmvt_intem | r | 3 |
| public.dmvtqcdg | r | 5 |
| public.dmvtthuoctinh | r | 12 |
| public.dmvtthuoctinhct | r | 4 |
| public.dmvv | r | 23 |
| public.dmxa | r | 16 |
| public.history_bom_change | r | 15 |
| public.id_oi_sp | r | 1 |
| public.intem_ariston | r | 6 |
| public.intem_aristonlog | r | 13 |
| public.intem_carton_log | r | 4 |
| public.intem_carton_log20261026 | r | 4 |
| public.intem_carton_log_20261026 | r | 4 |
| public.intem_log | r | 25 |
| public.intem_log_20250110 | r | 25 |
| public.intem_log_20250113 | r | 25 |
| public.intem_log_20260817 | r | 25 |
| public.intem_log_20260906 | r | 25 |
| public.intem_log_20260914 | r | 25 |
| public.intem_log_backup | r | 13 |
| public.intem_mau | r | 11 |
| public.intem_serisp_log | r | 19 |
| public.intemeero | r | 10 |
| public.intemeerolog | r | 18 |
| public.intemlog_olđ | r | 2 |
| public.intemmatrix | r | 9 |
| public.intemmatrixlog | r | 18 |
| public.iot_data_check | r | 5 |
| public.iot_data_environment | r | 8 |
| public.iot_data_production | r | 7 |
| public.iot_data_production_oi_log | r | 7 |
| public.iot_data_production_realtime | r | 5 |
| public.iot_data_state_device | r | 5 |
| public.iot_data_state_machine_realtime_v2 | r | 5 |
| public.iot_data_state_machine_v2 | r | 7 |
| public.iot_device | r | 18 |
| public.iot_device_protocol | r | 2 |
| public.iot_device_protocol_param | r | 4 |
| public.iot_device_protocol_tag | r | 11 |
| public.iot_machine | r | 5 |
| public.iot_param | r | 15 |
| public.iot_protocol | r | 16 |
| public.kk1_temp | r | 16 |
| public.log_pxb_exception | r | 5 |
| public.mes_oi_add_quantity | r | 11 |
| public.mes_oi_allocation_stop_line | r | 10 |
| public.mes_oi_bo_shot | r | 19 |
| public.mes_oi_ccdc | r | 13 |
| public.mes_oi_change_cativity | r | 15 |
| public.mes_oi_cofirm_miss | r | 9 |
| public.mes_oi_confirm | r | 45 |
| public.mes_oi_dong_thung | r | 20 |
| public.mes_oi_dong_thung1 | r | 22 |
| public.mes_oi_dong_thung_eero | r | 9 |
| public.mes_oi_inbound | r | 11 |
| public.mes_oi_log_error_inprogessqty | r | 12 |
| public.mes_oi_machine | r | 18 |
| public.mes_oi_material | r | 34 |
| public.mes_oi_material_20260713 | r | 34 |
| public.mes_oi_material_20260901 | r | 34 |
| public.mes_oi_material_history | r | 25 |
| public.mes_oi_material_pending | r | 17 |
| public.mes_oi_material_prepare | r | 25 |
| public.mes_oi_material_prepare_20260901 | r | 25 |
| public.mes_oi_ng_confirm | r | 17 |
| public.mes_oi_ng_materrial | r | 21 |
| public.mes_oi_note | r | 8 |
| public.mes_oi_nv_dung_may | r | 27 |
| public.mes_oi_pending | r | 13 |
| public.mes_oi_prepare_note | r | 8 |
| public.mes_oi_rework | r | 9 |
| public.mes_oi_setup_may | r | 26 |
| public.mes_oi_setup_may_ct | r | 15 |
| public.mes_oi_setup_may_nvl | r | 4 |
| public.mes_oi_setup_may_pause | r | 24 |
| public.mes_oi_staff | r | 13 |
| public.mes_oi_stop_line | r | 31 |
| public.mes_oi_tai_lieu_sx | r | 15 |
| public.mes_oi_towerlightoff | r | 7 |
| public.mes_oi_van_hanh_khuon | r | 19 |
| public.mes_oi_van_hanh_khuon_pause | r | 20 |
| public.mes_oi_version | r | 8 |
| public.mes_scheduling | r | 28 |
| public.mes_scheduling_input | r | 15 |
| public.mes_scheduling_output | r | 40 |
| public.mf_bangtinhnlsx | r | 17 |
| public.mf_bangtinhnlsx_ccdc | r | 4 |
| public.mf_bangtinhnlsx_manpower | r | 4 |
| public.mf_bangtinhnlsx_may | r | 4 |
| public.mf_demand | r | 14 |
| public.mf_demand_ct | r | 6 |
| public.mf_khnvl | r | 20 |
| public.mf_khnvl_ct | r | 4 |
| public.mf_khsx | r | 19 |
| public.mf_khsx_ct | r | 4 |
| public.mf_thncsx | r | 19 |
| public.mf_thncsx_ct | r | 17 |
| public.mfbom | r | 22 |
| public.mfbom_material | r | 17 |
| public.mfbom_material_indirect | r | 16 |
| public.mfbom_material_replace | r | 26 |
| public.mfbom_operation | r | 7 |
| public.mfbom_step | r | 7 |
| public.mfbom_step_doc | r | 6 |
| public.mfbom_step_doc1 | r | 6 |
| public.mfbom_step_machine | r | 5 |
| public.mfbom_step_material | r | 7 |
| public.mfbom_step_tools | r | 7 |
| public.mfdmfc | r | 20 |
| public.mfdmfc1 | r | 12 |
| public.mfdmkh_clearnvl | r | 16 |
| public.mfdmkhuon | r | 15 |
| public.mfdmkykh | r | 19 |
| public.mfdmlinesp | r | 15 |
| public.mfdmlinesp1 | r | 4 |
| public.mfdmlinesp2 | r | 12 |
| public.mfdmloithaotac | r | 15 |
| public.mfdmnangluctc | r | 16 |
| public.mfdmnangluctcct | r | 7 |
| public.mfdmngaynghile | r | 16 |
| public.mfdmnguonluc | r | 19 |
| public.mfdmnhnguonluc | r | 14 |
| public.mfdmnlngay | r | 15 |
| public.mfdmnlngayct | r | 9 |
| public.mfdmppmps | r | 28 |
| public.mfdmppmrp | r | 32 |
| public.mfkhsx_bom | r | 23 |
| public.mfkhsx_bom_nhua_tron | r | 19 |
| public.mfkhsx_bom_vat_tu_phu | r | 13 |
| public.mfkhsx_dmkh | r | 36 |
| public.mfkhsx_job | r | 11 |
| public.mfkhsx_linh_kien | r | 11 |
| public.mfkhsx_ngay_thieu_hang | r | 7 |
| public.mfkhsx_ngay_thieu_tp_btp | r | 9 |
| public.mfkhsx_nhua | r | 17 |
| public.mfkhsx_nhua_thay_the | r | 10 |
| public.mfkhsx_po_fc | r | 15 |
| public.mfkhsx_po_fc_btp | r | 15 |
| public.mfkhsx_po_nhua_pending | r | 15 |
| public.mfkhsx_po_pending_linhkien | r | 15 |
| public.mfkhsx_thongtin_khuon | r | 24 |
| public.mfkhsx_ton_kho_ng | r | 10 |
| public.mfkhsx_ton_kho_ok | r | 10 |
| public.mfkhsx_ton_linhkien | r | 11 |
| public.mfkhsx_ton_linhkien_tai_may | r | 7 |
| public.mfkhsx_ton_linhkien_theokho | r | 9 |
| public.mfkhsx_ton_nhua | r | 13 |
| public.mfkhsx_ton_nhua_tai_may | r | 7 |
| public.mfkhsx_ton_nhua_theokho | r | 10 |
| public.mfkhsx_ton_nhua_yc | r | 15 |
| public.mfkhsx_ton_tai_may | r | 9 |
| public.mflist_capa_line_daily | r | 15 |
| public.mflist_capa_line_daily_detail | r | 9 |
| public.mflist_line | r | 21 |
| public.mflist_line_group | r | 16 |
| public.mflist_line_station | r | 7 |
| public.mflist_line_station_account | r | 4 |
| public.mflist_line_station_account_lqc | r | 4 |
| public.mflist_line_station_machine | r | 6 |
| public.mflist_line_station_manager | r | 3 |
| public.mflist_line_station_tools | r | 6 |
| public.mflist_machine | r | 29 |
| public.mflist_operation | r | 18 |
| public.mflist_process_group | r | 14 |
| public.mflist_process_group_detail | r | 7 |
| public.mflist_product_line | r | 15 |
| public.mflist_product_line_ct1 | r | 4 |
| public.mflist_product_line_ct2 | r | 19 |
| public.mflist_routing | r | 14 |
| public.mflist_routing_detail | r | 6 |
| public.mflist_shift | r | 12 |
| public.mflist_station | r | 15 |
| public.mflist_station_account | r | 3 |
| public.mflist_station_machine | r | 3 |
| public.mflist_station_tools | r | 5 |
| public.mflist_step | r | 22 |
| public.nchistory | r | 18 |
| public.new_oi_cbsx | r | 12 |
| public.new_oi_cbsxct | r | 10 |
| public.pallet | r | 17 |
| public.palletct | r | 8 |
| public.ph61 | r | 61 |
| public.ph64 | r | 79 |
| public.ph66 | r | 58 |
| public.ph67 | r | 50 |
| public.ph71 | r | 68 |
| public.ph73 | r | 51 |
| public.ph74 | r | 30 |
| public.ph76 | r | 83 |
| public.ph77 | r | 68 |
| public.ph80 | r | 95 |
| public.ph81 | r | 117 |
| public.ph81gt | r | 74 |
| public.ph84 | r | 30 |
| public.ph85 | r | 41 |
| public.ph86 | r | 68 |
| public.ph88 | r | 27 |
| public.ph91 | r | 22 |
| public.ph94 | r | 74 |
| public.ph94_25102024 | r | 74 |
| public.ph95 | r | 36 |
| public.ph96 | r | 52 |
| public.phbgncc | r | 31 |
| public.phdg | r | 24 |
| public.phdnv | r | 23 |
| public.phdxnvl | r | 23 |
| public.phecn | r | 19 |
| public.phgiaomaufa | r | 20 |
| public.phinpack | r | 61 |
| public.phiqc | r | 46 |
| public.phkk | r | 51 |
| public.phlsx | r | 29 |
| public.phlsxtron | r | 28 |
| public.phpqc | r | 49 |
| public.phqc | r | 26 |
| public.phqcc | r | 24 |
| public.phqlt | r | 30 |
| public.phrew | r | 20 |
| public.phtchh | r | 26 |
| public.phtgb | r | 67 |
| public.phtksx | r | 32 |
| public.phycn | r | 66 |
| public.qcdmchitieu | r | 24 |
| public.qcdmdvdl | r | 13 |
| public.qcdmnhchitieu | r | 14 |
| public.qcdmnhchitieuct | r | 6 |
| public.qcdmvt | r | 16 |
| public.qcdmvtct | r | 20 |
| public.record_format | r | 6 |
| public.reports | r | 3 |
| public.result_ctdnv | r | 1 |
| public.schema_columns | r | 44 |
| public.schema_key_column_usage | r | 9 |
| public.start_date | r | 1 |
| public.start_date1 | r | 1 |
| public.sys_actionrights | r | 5 |
| public.sys_advance_search_params | r | 27 |
| public.sys_application | r | 13 |
| public.sys_batchserial_config | r | 7 |
| public.sys_command | r | 24 |
| public.sys_config_notifications | r | 11 |
| public.sys_config_notifications_user | r | 5 |
| public.sys_config_router_busapi | r | 14 |
| public.sys_createidlist | r | 17 |
| public.sys_dashboard_group | r | 19 |
| public.sys_dashboard_params | r | 26 |
| public.sys_dashboard_view | r | 15 |
| public.sys_dashboard_widget | r | 25 |
| public.sys_db_config_params | r | 12 |
| public.sys_db_id | r | 2 |
| public.sys_db_list_time | r | 7 |
| public.sys_devicetokens | r | 3 |
| public.sys_dmct | r | 23 |
| public.sys_dmmagd | r | 11 |
| public.sys_dmnamtc | r | 3 |
| public.sys_dmsoct | r | 14 |
| public.sys_dmtt | r | 14 |
| public.sys_document | r | 26 |
| public.sys_excel_config | r | 12 |
| public.sys_formulaid | r | 24 |
| public.sys_gantt_action | r | 10 |
| public.sys_gantt_board | r | 12 |
| public.sys_gantt_card | r | 24 |
| public.sys_gantt_chart | r | 16 |
| public.sys_gantt_chartlabel | r | 9 |
| public.sys_gantt_checklist | r | 14 |
| public.sys_gantt_column | r | 13 |
| public.sys_gantt_comment | r | 16 |
| public.sys_gantt_document | r | 24 |
| public.sys_gantt_fileattach | r | 25 |
| public.sys_gantt_group | r | 14 |
| public.sys_gantt_groupdt | r | 5 |
| public.sys_gantt_label | r | 9 |
| public.sys_gantt_link | r | 5 |
| public.sys_gantt_notification | r | 19 |
| public.sys_gantt_project | r | 16 |
| public.sys_gantt_projectlabel | r | 9 |
| public.sys_gantt_promember | r | 7 |
| public.sys_gantt_task | r | 29 |
| public.sys_gridconfig | r | 49 |
| public.sys_invoice_config | r | 18 |
| public.sys_invoice_config_api | r | 9 |
| public.sys_invoice_config_dvcs | r | 3 |
| public.sys_job_schedule_config | r | 35 |
| public.sys_job_schedule_history | r | 8 |
| public.sys_khoaso | r | 2 |
| public.sys_languages | r | 4 |
| public.sys_languages_data | r | 4 |
| public.sys_listinfo | r | 20 |
| public.sys_listjoin | r | 8 |
| public.sys_listoptions | r | 12 |
| public.sys_lockdata | r | 12 |
| public.sys_lockdatauser | r | 14 |
| public.sys_log_busapi | r | 17 |
| public.sys_logprocess | r | 6 |
| public.sys_lookupconfig | r | 12 |
| public.sys_lot_numberformat | r | 8 |
| public.sys_mailprovider_setup | r | 8 |
| public.sys_menuinfo | r | 11 |
| public.sys_menuinfo_custom | r | 12 |
| public.sys_menusubinfo | r | 9 |
| public.sys_message | r | 6 |
| public.sys_notice | r | 15 |
| public.sys_options | r | 18 |
| public.sys_options_numeric | r | 3 |
| public.sys_optionsdvcs | r | 15 |
| public.sys_overview_menusetting | r | 13 |
| public.sys_overview_view | r | 13 |
| public.sys_overview_widget | r | 25 |
| public.sys_process | r | 9 |
| public.sys_reportoptconfig | r | 6 |
| public.sys_reportparams | r | 26 |
| public.sys_reportrights | r | 3 |
| public.sys_reports | r | 9 |
| public.sys_reports_widget | r | 30 |
| public.sys_role | r | 14 |
| public.sys_role_actionrights | r | 5 |
| public.sys_role_reportrights | r | 3 |
| public.sys_roledt | r | 12 |
| public.sys_roleuser | r | 2 |
| public.sys_signalr_group | r | 8 |
| public.sys_signalr_groupct | r | 4 |
| public.sys_signalr_online | r | 6 |
| public.sys_status | r | 4 |
| public.sys_task_hub | r | 18 |
| public.sys_tokens | r | 11 |
| public.sys_tokens_cusportal | r | 6 |
| public.sys_unreadnotify | r | 16 |
| public.sys_userrights | r | 12 |
| public.sys_vertdata | r | 31 |
| public.sys_vertdata_optconfig | r | 6 |
| public.sys_vertdata_params | r | 28 |
| public.sys_voucher_extmenu | r | 11 |
| public.sys_voucher_numberformat | r | 18 |
| public.sys_voucher_valdefault | r | 32 |
| public.sys_voucher_valdefault_handy | r | 19 |
| public.table_size_history | r | 4 |
| public.tem_mf_khnvl_ct | r | 3 |
| public.tem_mf_khsx_ct | r | 3 |
| public.temp1111111111112 | r | 1 |
| public.temp_08102024 | r | 9 |
| public.temp_bom_nvl | r | 15 |
| public.temp_demo_mes_scheduling | r | 25 |
| public.temp_getseriallog | r | 14 |
| public.temp_log_updatetem | r | 4 |
| public.template_ct61 | r | 52 |
| public.template_dmdongian | r | 13 |
| public.template_dmphuctap1bang | r | 21 |
| public.template_ph61 | r | 64 |
| public.test_export111 | r | 1 |
| public.tmp1111111111 | r | 1 |
| public.tmp_a | r | 1 |
| public.tmp_material_check_stock | r | 16 |
| public.tmp_old | r | 81 |
| public.tmp_params | r | 1 |
| public.tmp_saveparam | r | 4 |
| public.tmppaaaa | r | 1 |
| public.userinfo | r | 26 |
| public.userinfopic | r | 2 |
| public.view_sys_languages | v | 5 |
| public.view_sys_languages_data | v | 5 |
| public.voucher_test | r | 88 |
| public.voucher_test_ct | r | 57 |
| public.voucher_test_dmvt | r | 5 |
| public.z_sys_languages_data | r | 4 |

## Ràng buộc (581)

| Bảng | Tên | Loại | Định nghĩa |
| --- | --- | --- | --- |
| abclog | abclog_pkey | p | PRIMARY KEY (id) |
| activity_stamps | activity_stamps_pkey | p | PRIMARY KEY (id_tem) |
| activity_stamps_to2 | activity_stamps_to2_pkey | p | PRIMARY KEY (stt_rec) |
| audit_log | audit_log_pkey | p | PRIMARY KEY (id) |
| cdbsp | cdbsp_pkey | p | PRIMARY KEY (nam, ma_kho, ma_vt, tk_vt, ma_kh, ma_lo, so_seri_vt, ma_vi_tri) |
| cdkh | cdkh_pkey | p | PRIMARY KEY (ma_dvcs, nam, tk, ma_kh) |
| cdtk | cdtk_pkey | p | PRIMARY KEY (ma_dvcs, nam, tk) |
| cdvt | cdvt_pkey | p | PRIMARY KEY (nam, ma_kho, ma_vt, tk_vt) |
| check_dmvt | check_dmvt_pkey | p | PRIMARY KEY (ma_vt) |
| columns | columns_pkey | p | PRIMARY KEY (column_name) |
| ct00 | ct00_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct61 | ct61_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct61file | ct61file_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct61tg | ct61tg_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct64 | ct64_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct64_import | ct64_import_pkey | p | PRIMARY KEY (id_import) |
| ct66 | ct66_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct67 | ct67_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct70 | ct70_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct70bsp | ct70bsp_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct71 | ct71_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct73 | ct73_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct74 | ct74_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct76 | ct76_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct77 | ct77_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct80 | ct80_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct81 | ct81_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct81bgt | ct81bgt_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct81ccdc | ct81ccdc_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct81gt | ct81gt_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct81tem | ct81tem_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct81th | ct81th_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct84 | ct84_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct85 | ct85_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct86 | ct86_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct88 | ct88_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct88n | ct88n_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct91 | ct91_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct91file | ct91file_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct94 | ct94_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct95 | ct95_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct96 | ct96_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ct96lo | ct96lo_pkey | p | PRIMARY KEY (stt_rec, ln_item, ln) |
| ctbgncc | ctbgncc_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctck20 | ctck20_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctck30 | ctck30_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctcp20 | ctcp20_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctcp30 | ctcp30_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctdg | ctdg_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctdnv | ctdnv_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctdsbh | ctdsbh_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctdsmh | ctdsmh_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctdxnvl | ctdxnvl_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctecn | ctecn_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctecn_doc | ctecn_doc_pkey | p | PRIMARY KEY (stt_rec, id_doc) |
| ctecn_doc1 | ctecn_doc1_pkey | p | PRIMARY KEY (stt_rec, id_doc) |
| ctgiaomaufa | ctgiaomaufa_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctgt20 | ctgt20_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctgt30 | ctgt30_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctinpack | ctinpack_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctinpackct | ctinpackct_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctiqc | ctiqc_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctiqc_doc | ctiqc_doc_pkey | p | PRIMARY KEY (stt_rec, id_doc) |
| ctiqcloi | ctiqcloi_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctkhgh | ctkhgh_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctkhnh | ctkhnh_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctkhnh_po1 | ctkhnh_po1_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctkk | ctkk_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctkkbatch | ctkkbatch_pkey | p | PRIMARY KEY (stt_rec, ln_item, ln) |
| ctkkcarton | ctkkcarton_pkey | p | PRIMARY KEY (stt_rec, id_tem) |
| ctkkcarton_instant | ctkkcarton_instant_pkey | p | PRIMARY KEY (stt_rec, id_tem) |
| ctkkseri | ctkkseri_pkey | p | PRIMARY KEY (stt_rec, ln_item, ln) |
| ctlo | ctlovitri_pkey | p | PRIMARY KEY (stt_rec, ln_item, ln) |
| ctlsx | ctlsx_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctlsxqt | ctlsxqt_pkey | p | PRIMARY KEY (stt_rec, ma_cong_doan, ln) |
| ctlsxtron | ctlsxtron_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctlsxvt | ctlsxvt_pkey | p | PRIMARY KEY (stt_rec, ma_sp, ln) |
| ctpqc | ctpqc_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctpqc_doc | ctpqc_doc_pkey | p | PRIMARY KEY (stt_rec, id_doc) |
| ctpqclo | ctpqclo_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctpqcloi | ctpqcloi_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctqc | ctqc_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctqcc | ctqcc_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctqcc_doc | ctqcc_doc_pkey | p | PRIMARY KEY (stt_rec, id_doc) |
| ctqcchtmp | ctqcchtmp_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctqcckh | ctqcckh_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctqccngds | ctqccngds_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctqcctd | ctqcctd_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctqltdg | ctqltdg_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctqltdgct | ctqltdgct_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctqltnvl | ctqltnvl_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctqltnvlct | ctqltnvlct_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctrew | ctrew_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctrewct | ctrewct_pkey | p | PRIMARY KEY (stt_rec, ma_sp, ln) |
| cttchh | cttchh_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttchhct | cttchhct_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttchhng | cttchhng_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttchhok | cttchhok_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttchhsering | cttchhsering_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttgbccdc | cttgbccdc_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttgbcdp | cttgbcdp_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttgbfile | cttgbfile_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttgbkhuon | cttgbkhuon_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttgbvc | cttgbvc_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttgbvt | cttgbvt_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttgbvtp | cttgbvtp_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttksx | cttksx_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttksxloi | cttksxloi_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttksxnvl | cttksxnvl_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttt20 | cttt20_pkey | p | PRIMARY KEY (stt_rec, ln) |
| cttt30 | cttt30_pkey | p | PRIMARY KEY (stt_rec, ln) |
| ctycn | ctycn_pkey | p | PRIMARY KEY (stt_rec, ln) |
| custom_reports | custom_reports_pkey | p | PRIMARY KEY (state, rep_id) |
| data_intem | data_intem_pkey | p | PRIMARY KEY (id_tem) |
| date | date_pkey | p | PRIMARY KEY (period_type, period_start, period_end) |
| dmbanggia | dmbanggia_pkey | p | PRIMARY KEY (ma_bang_gia) |
| dmbanggiact | dmbanggiact_pkey | p | PRIMARY KEY (ma_bang_gia, ma_vt, dvt, loai_gia, nh_kh1, nh_kh2, nh_kh3, nh_kh4, nh_kh5, ma_kh, sl_min, ma_nt, ngay_bd, gio_bd) |
| dmbomsale | dmbomsale_pkey | p | PRIMARY KEY (ma_sp) |
| dmbomsaleccdc | dmbomsaleccdc_pkey | p | PRIMARY KEY (ma_sp, ma_ccdc) |
| dmbomsalecdp | dmbomsalecdp_pkey | p | PRIMARY KEY (ma_sp, ma_cong_doan) |
| dmbomsalevt | dmbomsalevt_pkey | p | PRIMARY KEY (ma_sp, ma_vt) |
| dmbomsalevtp | dmbomsalevtp_pkey | p | PRIMARY KEY (ma_sp, ma_vt) |
| dmbp | dmbp_pkey | p | PRIMARY KEY (ma_bp) |
| dmca | dmca_pkey | p | PRIMARY KEY (ma_ca) |
| dmcc | dmcc_pkey | p | PRIMARY KEY (ma_kh) |
| dmcdgt | dmcdgt_pkey | p | PRIMARY KEY (ma_cd_gt) |
| dmchitieuncc | dmchitieuncc_pkey | p | PRIMARY KEY (ma_chi_tieu) |
| dmckmua | dmckmua_pkey | p | PRIMARY KEY (ma_kh, ngay_bd) |
| dmckmuact | dmckmuact_pkey | p | PRIMARY KEY (ma_kh, ngay_bd, ma_vt) |
| dmcp | dmcp_pkey | p | PRIMARY KEY (ma_cp) |
| dmcsd | dmcsd_pkey | p | PRIMARY KEY (stt) |
| dmct | dmct_pkey | p | PRIMARY KEY (ma_ct) |
| dmday | dmday_pkey | p | PRIMARY KEY (ma_kho, ma_day) |
| dmdieukienep | dmdieukienep_pkey | p | PRIMARY KEY (ma_sp, ma_may, ty_le_nhua, ma_khuon) |
| dmdieukienep_nvl | dmdieukienep_nvl_pkey | p | PRIMARY KEY (ma_sp, ma_may, ty_le_nhua, ma_vt, ma_khuon) |
| dmdieukienepct | dmdieukienepct_pkey | p | PRIMARY KEY (ma_sp, ma_may, ty_le_nhua, type_dk, ma_khuon) |
| dmdkthuongmai | dmdkthuongmai_pkey | p | PRIMARY KEY (ma_dkthuongmai) |
| dmds | dmds_pkey | p | PRIMARY KEY (nam, ma_dvcs) |
| dmdsnvbh | dmdsnvbh_pkey | p | PRIMARY KEY (nam, ma_dvcs, ma_nvbh) |
| dmdungcudo | dmdungcudo_pkey | p | PRIMARY KEY (ma_dung_cu) |
| dmdvcs | dmdvcs_pkey | p | PRIMARY KEY (ma_dvcs) |
| dmdvt | dmdvt_pkey | p | PRIMARY KEY (dvt) |
| dmgiacdsale | dmgiacdsale_pkey | p | PRIMARY KEY (ma_cong_doan) |
| dmgiacdsalect | dmgiacdsalect_pkey | p | PRIMARY KEY (ma_cong_doan, loai_gia, nh_kh1, nh_kh2, nh_kh3, nh_kh4, nh_kh5, ma_kh, ma_nt, ngay_bd) |
| dmgiamua | dmgiamua_pkey | p | PRIMARY KEY (ma_kh) |
| dmgiamuact | dmgiamuact_pkey | p | PRIMARY KEY (ma_kh, ngay_bd, ma_vt, sl_min, ma_nt, ma_dkthuongmai) |
| dmgianhmaysale | dmgianhmaysale_pkey | p | PRIMARY KEY (ma_nh_may) |
| dmgianhmaysalect | dmgianhmaysalect_pkey | p | PRIMARY KEY (ma_nh_may, loai_gia, nh_kh1, nh_kh2, nh_kh3, nh_kh4, nh_kh5, ma_kh, ma_nt, ngay_bd) |
| dmgiavcsale | dmgiavcsale_pkey | p | PRIMARY KEY (ma_vc) |
| dmgiavcsalect | dmgiavcsalect_pkey | p | PRIMARY KEY (ma_vc, loai_xe, ma_nt) |
| dmgiavtsale | dmgiavtsale_pkey | p | PRIMARY KEY (ma_ncc) |
| dmgiavtsalect | dmgiavtsalect_pkey | p | PRIMARY KEY (ma_ncc, ngay_bd, ma_vt, ma_nt) |
| dmhosokhuon | dmhosokhuon_pkey | p | PRIMARY KEY (ma_khuon) |
| dmhosokhuonsc | dmhosokhuonsc_pkey | p | PRIMARY KEY (ma_khuon, ln) |
| dmhosokhuonsp | dmhosokhuonsp_pkey | p | PRIMARY KEY (ma_khuon, ln) |
| dmhosokhuontt | dmhosokhuontt_pkey | p | PRIMARY KEY (ma_khuon, ln) |
| dmhttt | dmhttt_pkey | p | PRIMARY KEY (ma_httt) |
| dmhuyen | dmhuyen_pkey | p | PRIMARY KEY (ma_tinh, ma_huyen) |
| dmkh | dmkh_pkey | p | PRIMARY KEY (ma_kh) |
| dmkhnvbh | dmkhnvbh_pkey | p | PRIMARY KEY (nam, ma_dvcs, ma_nvbh) |
| dmkho | dmkho_pkey | p | PRIMARY KEY (ma_kho) |
| dmkpisx | dmkpisx_pkey | p | PRIMARY KEY (year) |
| dmkpisxct | dmkpisxct_pkey | p | PRIMARY KEY (muc_tieu, year) |
| dmkykk | dmkykk_pkey | p | PRIMARY KEY (ma_ky) |
| dmlo | dmlo_pkey | p | PRIMARY KEY (ma_vt, ma_lo) |
| dmloaick | dmloaick_pkey | p | PRIMARY KEY (ma_loai) |
| dmloainx | dmloainx_pkey | p | PRIMARY KEY (ma_loainx) |
| dmloaivt | dmloaivt_pkey | p | PRIMARY KEY (ma_loai_vt) |
| dmloi | dmloi_pkey | p | PRIMARY KEY (ma_loi) |
| dmmack | dmmack_pkey | p | PRIMARY KEY (ma_ck) |
| dmmaubc | dmmaubc_pkey | p | PRIMARY KEY (ma_maubc, form) |
| dmmauhd | dmmauhd_pkey | p | PRIMARY KEY (mau_hd) |
| dmmayduc | dmmayduc_pkey | p | PRIMARY KEY (ma_may) |
| dmmd | dmmd_pkey | p | PRIMARY KEY (ma_ct, ma_md) |
| dmnganhang | dmnganhang_pkey | p | PRIMARY KEY (ma_ngan_hang) |
| dmnhbp | dmnhbp_pkey | p | PRIMARY KEY (ma_nh) |
| dmnhcp | dmnhcp_pkey | p | PRIMARY KEY (ma_nh_cp) |
| dmnhkh | dmnhkh_pkey | p | PRIMARY KEY (ma_nh) |
| dmnhloi | dmnhloi_pkey | p | PRIMARY KEY (loai_nh, ma_nh_loi) |
| dmnhnndungmay | dmnhnndungmay_pkey | p | PRIMARY KEY (ma_nh) |
| dmnhthuoctinhvt | dmnhthuoctinhvt_pkey | p | PRIMARY KEY (ma_nh_thuoc_tinh) |
| dmnhthuoctinhvtct | dmnhthuoctinhvtct_pkey | p | PRIMARY KEY (ma_nh_thuoc_tinh, ma_thuoc_tinh) |
| dmnhvt | dmnhvt_pkey | p | PRIMARY KEY (ma_nh) |
| dmnndungmay | dmnndungmay_pkey | p | PRIMARY KEY (ma_loi) |
| dmnt | dmnt_pkey | p | PRIMARY KEY (ma_nt) |
| dmnvbh | dmnvbh_pkey | p | PRIMARY KEY (ma_nvbh) |
| dmnvl_clear | dmnvl_clear_pkey | p | PRIMARY KEY (ma_sp, ma_nvl) |
| dmqddvt | dmqddvt_pkey | p | PRIMARY KEY (ma_vt, dvt) |
| dmquoctich | dmquoctich_pkey | p | PRIMARY KEY (ma_quoctich) |
| dmsodh | dmsodh_pkey | p | PRIMARY KEY (stt_rec_dh) |
| dmsoseri | dmsoseri_pkey | p | PRIMARY KEY (so_seri_vt) |
| dmstt | dmstt_pkey | p | PRIMARY KEY (nam_bd) |
| dmtailieuapqp | dmtailieuapqp_pkey | p | PRIMARY KEY (ma_vt, ngay_tao) |
| dmtailieuapqp_doc | dmtailieuapqp_doc_pkey | p | PRIMARY KEY (ma_vt, ngay_tao, ten_tai_lieu, id_doc) |
| dmtailieuapqpct | dmtailieuapqpct_pkey | p | PRIMARY KEY (ma_vt, ngay_tao, ten_tai_lieu) |
| dmtailieuppap | dmtailieuppap_pkey | p | PRIMARY KEY (ma_vt, ngay_tao) |
| dmtailieuppap_doc | dmtailieuppap_doc_pkey | p | PRIMARY KEY (ma_vt, ngay_tao, id_doc) |
| dmtailieuppapct | dmtailieuppapct_pkey | p | PRIMARY KEY (ma_vt, ngay_tao, ma_tai_lieu) |
| dmtgnt | dmtgnt_pkey | p | PRIMARY KEY (ma_nt, ngay_ct) |
| dmthue | dmthue_pkey | p | PRIMARY KEY (ma_thue) |
| dmthuenk | dmthuenk_pkey | p | PRIMARY KEY (ma_thue_nk) |
| dmthuoctinhvt | dmthuoctinhvt_pkey | p | PRIMARY KEY (ma_thuoc_tinh) |
| dmtinh | dmtinh_pkey | p | PRIMARY KEY (ma_tinh) |
| dmtk0 | dmtk0_pkey | p | PRIMARY KEY (tk) |
| dmtk2 | dmtk2_pkey | p | PRIMARY KEY (tk2, nh_tk2) |
| dmtknhkh | dmtknhkh_pkey | p | PRIMARY KEY (ma_kh, tk_nh) |
| dmtlnhuatron | dmtlnhuatron_pkey | p | PRIMARY KEY (ma_vt, ngay_bd, ngay_kt) |
| dmtontaimay | dmtontaimay_pkey | p | PRIMARY KEY (key_dm) |
| dmtontaimayct | dmtontaimayct_pkey | p | PRIMARY KEY (key_dm, ma_vt) |
| dmtt | dmtt_pkey | p | PRIMARY KEY (ma_tt) |
| dmvanchuyen | dmvanchuyen_pkey | p | PRIMARY KEY (ma_vc) |
| dmvitri | dmvitri_pkey | p | PRIMARY KEY (ma_kho, ma_vi_tri) |
| dmvitrigiaohangkh | dmvitrigiaohangkh_pkey | p | PRIMARY KEY (ma_vi_tri_kh, ma_kh) |
| dmvt | dmvt_pkey | p | PRIMARY KEY (ma_vt) |
| dmvt_doc | dmvt_doc_pkey | p | PRIMARY KEY (ma_vt, id_doc) |
| dmvt_intem | dmvt_intem_pkey | p | PRIMARY KEY (ma_vt, ngay_in) |
| dmvtqcdg | dmvtqcdg_pkey | p | PRIMARY KEY (ma_vt, ma_thung) |
| dmvtthuoctinh | dmvtthuoctinh_pkey | p | PRIMARY KEY (ma_vt) |
| dmvtthuoctinhct | dmvtthuoctinhct_pkey | p | PRIMARY KEY (ma_vt, ma_thuoc_tinh) |
| dmvv | dmvv_pkey | p | PRIMARY KEY (ma_vv) |
| dmxa | dmxa_pkey | p | PRIMARY KEY (ma_tinh, ma_huyen, ma_xa) |
| intem_aristonlog | intem_aristonlog_pkey | p | PRIMARY KEY (qrcode) |
| intem_carton_log | intem_carton_log_pkey | p | PRIMARY KEY (id_carton, id_carton_new) |
| intem_carton_log20261026 | intem_carton_log20261026_pkey | p | PRIMARY KEY (id_carton, id_carton_new) |
| intem_carton_log_20261026 | intem_carton_log_20261026_pkey | p | PRIMARY KEY (id_carton, id_carton_new) |
| intem_log | intem_log3_pkey | p | PRIMARY KEY (id_tem) |
| intem_mau | intem_mau_pkey | p | PRIMARY KEY (id_tem) |
| intem_serisp_log | intem_serisp_log_pkey | p | PRIMARY KEY (qrcode) |
| intemeerolog | intemeerolog_pkey | p | PRIMARY KEY (qrcode) |
| intemmatrixlog | intemmatrixlog_pkey | p | PRIMARY KEY (matrixcode) |
| iot_data_check | iot_data_check_pkey | p | PRIMARY KEY (id) |
| iot_data_environment | iot_data_environment_pkey | p | PRIMARY KEY (id) |
| iot_data_production | iot_data_production_pkey | p | PRIMARY KEY (id) |
| iot_data_production_oi_log | iot_data_production_oi_log_pkey | p | PRIMARY KEY (id) |
| iot_data_production_realtime | iot_data_production_realtime_pkey | p | PRIMARY KEY (line_code, machine_code, branch_code, device_code) |
| iot_data_state_device | iot_data_state_device_pkey | p | PRIMARY KEY (id) |
| iot_data_state_machine_realtime_v2 | iot_data_state_machine_realtime_v2_pkey | p | PRIMARY KEY (line_code, machine_code, branch_code, device_code) |
| iot_data_state_machine_v2 | iot_data_state_machine_v2_pkey | p | PRIMARY KEY (id) |
| iot_device | iot_device_pkey | p | PRIMARY KEY (device_code) |
| iot_device_protocol | iot_device_protocol_pkey | p | PRIMARY KEY (device_code, protocol_code) |
| iot_device_protocol_param | iot_device_protocol_param_pkey | p | PRIMARY KEY (device_code, protocol_code, param_code) |
| iot_device_protocol_tag | iot_device_protocol_tag_pkey | p | PRIMARY KEY (device_code, protocol_code, tag_code) |
| iot_machine | iot_machine_pkey | p | PRIMARY KEY (id) |
| iot_param | iot_params_pkey | p | PRIMARY KEY (param_code) |
| iot_protocol | iot_protocol_pkey | p | PRIMARY KEY (protocol_code) |
| kk1_temp | kk1_temp_pkey | p | PRIMARY KEY (stt_rec, ln) |
| mes_oi_add_quantity | mes_oi_add_quantity2_pkey | p | PRIMARY KEY (id_add) |
| mes_oi_allocation_stop_line | mes_oi_allocation_stop_line_pkey | p | PRIMARY KEY (oi_id1, start_date, start_time) |
| mes_oi_bo_shot | mes_oi_bo_shot_pkey | p | PRIMARY KEY (id_oi, date0, time0, product_code) |
| mes_oi_ccdc | mes_oi_ccdc_pkey | p | PRIMARY KEY (id_pending, ln) |
| mes_oi_change_cativity | mes_oi_change_cativity_pkey | p | PRIMARY KEY (id_oi, id_change_cavity, ma_khuon, ma_sp, date0, time0) |
| mes_oi_confirm | mes_oi_confirm_pkey | p | PRIMARY KEY (id_oi, product_code) |
| mes_oi_dong_thung | mes_oi_dong_thung_pkey | p | PRIMARY KEY (id_oi, serial_tem_thung, stt) |
| mes_oi_dong_thung1 | mes_oi_dong_thung1_pkey | p | PRIMARY KEY (id_oi, serial_tem_thung, operation_code, step_code) |
| mes_oi_dong_thung_eero | mes_oi_dong_thung_eero_pkey | p | PRIMARY KEY (serial_tem_thung, serial_tem_sp) |
| mes_oi_inbound | mes_oi_inbound_pkey | p | PRIMARY KEY (id_inbound) |
| mes_oi_log_error_inprogessqty | mes_oi_log_error_inprogessqty_pkey | p | PRIMARY KEY (id_oi, date0, time0) |
| mes_oi_machine | mes_oi_machine_pkey | p | PRIMARY KEY (id) |
| mes_oi_material | mes_oi_material_pkey | p | PRIMARY KEY (id_material) |
| mes_oi_material_history | mes_oi_material_history_pkey | p | PRIMARY KEY (id_oi, ma_vt, material_replace_code, date0, time0) |
| mes_oi_material_pending | mes_oi_material_pending_pkey | p | PRIMARY KEY (id_pending, ln) |
| mes_oi_material_prepare | mes_oi_material_prepare_pkey | p | PRIMARY KEY (id_material) |
| mes_oi_ng_confirm | mes_oi_ng_confirm_pkey | p | PRIMARY KEY (id_oi_ng) |
| mes_oi_ng_materrial | mes_oi_ng_materrial_pkey | p | PRIMARY KEY (id_oi_ng) |
| mes_oi_note | mes_oi_note_pkey | p | PRIMARY KEY (id) |
| mes_oi_nv_dung_may | mes_oi_nv_dung_may_pkey | p | PRIMARY KEY (id_oi, ln) |
| mes_oi_pending | mes_oi_pending_pkey | p | PRIMARY KEY (id_pending) |
| mes_oi_prepare_note | mes_oi_prepare_note_pkey | p | PRIMARY KEY (id) |
| mes_oi_rework | mes_oi_rework_pkey | p | PRIMARY KEY (id_oi, date0, time0) |
| mes_oi_setup_may | mes_oi_setup_may_pkey | p | PRIMARY KEY (id_setup) |
| mes_oi_setup_may_ct | mes_oi_setup_may_ct_pkey | p | PRIMARY KEY (id_setup, create_date, create_time, type_dk) |
| mes_oi_setup_may_nvl | mes_oi_setup_may_nvl_pkey | p | PRIMARY KEY (id_setup, ma_vt) |
| mes_oi_setup_may_pause | mes_oi_setup_may_pause_pkey | p | PRIMARY KEY (id_pause) |
| mes_oi_staff | mes_oi_staff_pkey | p | PRIMARY KEY (id_pending, ln) |
| mes_oi_stop_line | mes_oi_stop_line_pkey | p | PRIMARY KEY (id) |
| mes_oi_tai_lieu_sx | mes_oi_tai_lieu_sx_pkey | p | PRIMARY KEY (id_pending, ln) |
| mes_oi_towerlightoff | mes_oi_towerlightoff_pkey | p | PRIMARY KEY (id_oi, date0, time0) |
| mes_oi_van_hanh_khuon | mes_oi_van_hanh_khuon_pkey | p | PRIMARY KEY (id_vh) |
| mes_oi_van_hanh_khuon_pause | mes_oi_van_hanh_khuon_pause_pkey | p | PRIMARY KEY (id_pause) |
| mes_oi_version | mes_oi_version_pkey | p | PRIMARY KEY (ip) |
| mes_scheduling | mes_scheduling_unique | u | UNIQUE (so_ct) |
| mes_scheduling_input | mes_scheduling_input_pkey | p | PRIMARY KEY (mes_scheduling_code, ln) |
| mes_scheduling_output | mes_scheduling_output_pkey | p | PRIMARY KEY (mes_scheduling_code, ln) |
| mf_bangtinhnlsx | mf_bangtinhnlsx_pkey | p | PRIMARY KEY (ma_bangtinhnlsx) |
| mf_bangtinhnlsx_ccdc | mf_bangtinhnlsx_ccdc_pkey | p | PRIMARY KEY (ma_bangtinhnlsx) |
| mf_bangtinhnlsx_manpower | mf_bangtinhnlsx_manpower_pkey | p | PRIMARY KEY (ma_bangtinhnlsx) |
| mf_bangtinhnlsx_may | mf_bangtinhnlsx_may_pkey | p | PRIMARY KEY (ma_bangtinhnlsx) |
| mf_demand | mf_demand_pkey | p | PRIMARY KEY (demand_code) |
| mf_demand_ct | mf_demand_ct_pkey | p | PRIMARY KEY (demand_code) |
| mf_khnvl | mf_khnvl_pkey | p | PRIMARY KEY (ma_khnvl) |
| mf_khnvl_ct | mf_khnvl_ct_pkey | p | PRIMARY KEY (ma_khnvl) |
| mf_khsx | mf_khsx_pkey | p | PRIMARY KEY (ma_khsx) |
| mf_khsx_ct | mf_khsx_ct_pkey | p | PRIMARY KEY (ma_khsx) |
| mf_thncsx | mf_thncsx_pkey | p | PRIMARY KEY (ma_thncsx) |
| mf_thncsx_ct | mf_thncsx_ct_pkey | p | PRIMARY KEY (ma_thncsx, ln) |
| mfbom | mfbom_pkey | p | PRIMARY KEY (bom_code) |
| mfbom_material | mfbom_material_pkey | p | PRIMARY KEY (bom_code, material_code, ln) |
| mfbom_material_indirect | mfbom_material_indirect_pkey | p | PRIMARY KEY (bom_code, material_code, ln) |
| mfbom_material_replace | mfbom_material_replace_pkey | p | PRIMARY KEY (product_code, main_material_code, material_code, valid_from, bom_code) |
| mfbom_operation | mfbom_operation_pkey | p | PRIMARY KEY (bom_code, operation_code, ln) |
| mfbom_step | mfbom_step_pkey | p | PRIMARY KEY (bom_code, step_code, ln) |
| mfbom_step_doc | mfbom_step_doc_pkey | p | PRIMARY KEY (bom_code, step_code, ln) |
| mfbom_step_doc1 | mfbom_step_doc1_pkey | p | PRIMARY KEY (bom_code, step_code, id_doc) |
| mfbom_step_machine | mfbom_step_machine_pkey | p | PRIMARY KEY (bom_code, step_code, machine_code, ln) |
| mfbom_step_material | mfbom_step_material_pkey | p | PRIMARY KEY (bom_code, step_code, material_code, ln) |
| mfbom_step_tools | mfbom_step_tools_pkey | p | PRIMARY KEY (bom_code, step_code, tool_code, ln) |
| mfdmfc | mfdmfc_pkey | p | PRIMARY KEY (ma_fc) |
| mfdmfc1 | mfdmfc1_pkey | p | PRIMARY KEY (ma_fc, ma_kh, ma_vt, ngay_ct1) |
| mfdmkh_clearnvl | mfdmkh_clearnvl_pkey | p | PRIMARY KEY (ma_kh, loai) |
| mfdmkhuon | mfdmkhuon_pkey | p | PRIMARY KEY (mold_code) |
| mfdmkykh | mfdmkykh_pkey | p | PRIMARY KEY (ma_ky) |
| mfdmlinesp | mfdmlinesp_pkey | p | PRIMARY KEY (ma_dvcs, thang, nam) |
| mfdmlinesp1 | mfdmlinesp1_pkey | p | PRIMARY KEY (ma_dvcs, thang, nam, ma_vt) |
| mfdmlinesp2 | mfdmlinesp2_pkey | p | PRIMARY KEY (ma_dvcs, thang, nam, ma_vt, ma_nguon_luc) |
| mfdmloithaotac | mfdmloithaotac_pkey | p | PRIMARY KEY (ma_loi, ma_cong_doan, ma_thao_tac) |
| mfdmnangluctc | mfdmnangluctc_pkey | p | PRIMARY KEY (ma_dvcs, ma_ky) |
| mfdmnangluctcct | mfdmnangluctcct_pkey | p | PRIMARY KEY (ma_dvcs, ma_ky, ma_nguon_luc, ngay_ky) |
| mfdmngaynghile | mfdmngaynghile_pkey | p | PRIMARY KEY (id) |
| mfdmnguonluc | mfdmnguonluc_pkey | p | PRIMARY KEY (ma_nguon_luc) |
| mfdmnhnguonluc | mfdmnhnguonluc_pkey | p | PRIMARY KEY (ma_nhom) |
| mfdmnlngay | mfdmnlngay_pkey | p | PRIMARY KEY (ma_dvcs, thang, nam) |
| mfdmnlngayct | mfdmnlngayct_pkey | p | PRIMARY KEY (ma_dvcs, thang, nam, ma_nguon_luc, ngay_ct1) |
| mfdmppmps | mfdmppmps_pkey | p | PRIMARY KEY (ma_dvcs, ma_pp) |
| mfdmppmrp | mfdmppmrp_pkey | p | PRIMARY KEY (ma_pp) |
| mfkhsx_bom | mfkhsx_bom_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_bom_nhua_tron | mfkhsx_bom_nhua_tron_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_bom_vat_tu_phu | mfkhsx_bom_vat_tu_phu_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_dmkh | mfkhsx_dmkh_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_job | mfkhsx_job_pkey | p | PRIMARY KEY (id) |
| mfkhsx_linh_kien | mfkhsx_linh_kien_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ngay_thieu_hang | mfkhsx_ngay_thieu_hang_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ngay_thieu_tp_btp | mfkhsx_ngay_thieu_tp_btp_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_nhua | mfkhsx_nhua_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_nhua_thay_the | mfkhsx_nhua_thay_the_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_po_fc | mfkhsx_po_fc_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_po_fc_btp | mfkhsx_po_fc_btp_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_po_nhua_pending | mfkhsx_po_nhua_pending_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_po_pending_linhkien | mfkhsx_po_pending_linhkien_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_thongtin_khuon | mfkhsx_thongtin_khuon_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ton_kho_ng | mfkhsx_ton_kho_ng_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ton_kho_ok | mfkhsx_ton_kho_ok_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ton_linhkien | mfkhsx_ton_linhkien_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ton_linhkien_tai_may | mfkhsx_ton_linhkien_tai_may_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ton_linhkien_theokho | mfkhsx_ton_linhkien_theokho_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ton_nhua | mfkhsx_ton_nhua_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ton_nhua_tai_may | mfkhsx_ton_nhua_tai_may_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ton_nhua_theokho | mfkhsx_ton_nhua_theokho_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ton_nhua_yc | mfkhsx_ton_nhua_yc_pkey | p | PRIMARY KEY (id, stt) |
| mfkhsx_ton_tai_may | mfkhsx_ton_tai_may_pkey | p | PRIMARY KEY (id, stt) |
| mflist_capa_line_daily | mflist_capa_line_daily_pkey | p | PRIMARY KEY (branch_code, month, year) |
| mflist_capa_line_daily_detail | mflist_capa_line_daily_detail_pkey | p | PRIMARY KEY (branch_code, month, year, line_code, days) |
| mflist_line | mflist_line_pkey | p | PRIMARY KEY (line_code) |
| mflist_line_group | mflist_line_group_pkey | p | PRIMARY KEY (line_group_code) |
| mflist_line_station | mflist_line_station_pkey | p | PRIMARY KEY (line_code, station_code) |
| mflist_line_station_account | mflist_line_station_account_pkey | p | PRIMARY KEY (line_code, station_code, user_name) |
| mflist_line_station_account_lqc | mflist_line_station_account_lqc_pkey | p | PRIMARY KEY (line_code, station_code, user_name) |
| mflist_line_station_machine | mflist_line_station_machine_pkey | p | PRIMARY KEY (line_code, station_code, machine_code) |
| mflist_line_station_manager | mflist_line_station_manager_pkey | p | PRIMARY KEY (line_code, station_code, user_name) |
| mflist_line_station_tools | mflist_line_station_tools_pkey | p | PRIMARY KEY (line_code, station_code, tool_code) |
| mflist_machine | mflist_machine_pkey | p | PRIMARY KEY (machine_code) |
| mflist_operation | mflist_operation_pkey | p | PRIMARY KEY (operation_code) |
| mflist_process_group | mflist_process_group_pkey | p | PRIMARY KEY (process_group_code) |
| mflist_process_group_detail | mflist_process_group_detail_pkey | p | PRIMARY KEY (process_group_code, step_code) |
| mflist_product_line | mflist_product_line_pkey | p | PRIMARY KEY (branch_code, month, year) |
| mflist_product_line_ct1 | mflist_product_line_ct1_pkey | p | PRIMARY KEY (branch_code, month, year, product_code) |
| mflist_product_line_ct2 | mflist_product_line_ct2_pkey | p | PRIMARY KEY (branch_code, month, year, product_code, line_code, mold_code) |
| mflist_routing | mflist_routing_pkey | p | PRIMARY KEY (routing_code) |
| mflist_routing_detail | mflist_routing_detail_pkey | p | PRIMARY KEY (routing_code, operation_code) |
| mflist_shift | dmcasx_pkey | p | PRIMARY KEY (shift_code) |
| mflist_station | mflist_station_pkey | p | PRIMARY KEY (station_code) |
| mflist_station_account | mflist_station_account_pkey | p | PRIMARY KEY (station_code, user_name) |
| mflist_station_machine | mflist_station_machine_pkey | p | PRIMARY KEY (station_code, machine_code) |
| mflist_station_tools | mflist_station_tools_pkey | p | PRIMARY KEY (station_code, tool_code) |
| mflist_step | mflist_step_pkey | p | PRIMARY KEY (step_code) |
| nchistory | nchistory_pkey | p | PRIMARY KEY (menuid0, stt_rec, status, user_id, command) |
| new_oi_cbsx | new_oi_cbsx_pkey | p | PRIMARY KEY (id_cbsx) |
| new_oi_cbsxct | new_oi_cbsxct_pkey | p | PRIMARY KEY (id_cbsx, ver) |
| pallet | pallet_pkey | p | PRIMARY KEY (id_pallet) |
| palletct | palletct_pkey | p | PRIMARY KEY (id_pallet, id_carton) |
| ph61 | ph61_pkey | p | PRIMARY KEY (stt_rec) |
| ph61 | ph61_unique | u | UNIQUE (so_ct) |
| ph64 | ph64_pkey | p | PRIMARY KEY (stt_rec) |
| ph64 | ph64_unique | u | UNIQUE (so_ct) |
| ph66 | ph66_pkey | p | PRIMARY KEY (stt_rec) |
| ph66 | ph66_unique | u | UNIQUE (so_ct) |
| ph67 | ph67_pkey | p | PRIMARY KEY (stt_rec) |
| ph67 | ph67_unique | u | UNIQUE (so_ct) |
| ph71 | ph71_pkey | p | PRIMARY KEY (stt_rec) |
| ph71 | ph71_unique | u | UNIQUE (so_ct) |
| ph73 | ph73_pkey | p | PRIMARY KEY (stt_rec) |
| ph73 | ph73_unique | u | UNIQUE (so_ct) |
| ph74 | ph74_pkey | p | PRIMARY KEY (stt_rec) |
| ph74 | ph74_unique | u | UNIQUE (so_ct) |
| ph76 | ph76_pkey | p | PRIMARY KEY (stt_rec) |
| ph76 | ph76_unique | u | UNIQUE (so_ct) |
| ph77 | ph77_pkey | p | PRIMARY KEY (stt_rec) |
| ph77 | ph77_unique | u | UNIQUE (so_ct) |
| ph80 | ph80_pkey | p | PRIMARY KEY (stt_rec) |
| ph81 | ph81_pkey | p | PRIMARY KEY (stt_rec) |
| ph81 | ph81_unique | u | UNIQUE (so_ct) |
| ph81gt | ph81gt_pkey | p | PRIMARY KEY (stt_rec) |
| ph81gt | ph81gt_unique | u | UNIQUE (so_ct) |
| ph84 | ph84_pkey | p | PRIMARY KEY (stt_rec) |
| ph84 | ph84_unique | u | UNIQUE (so_ct, ma_ct) |
| ph85 | ph85_pkey | p | PRIMARY KEY (stt_rec) |
| ph85 | ph85_unique | u | UNIQUE (so_ct, ma_ct) |
| ph86 | ph86_pkey | p | PRIMARY KEY (stt_rec) |
| ph86 | ph86_unique | u | UNIQUE (so_ct) |
| ph88 | ph88_pkey | p | PRIMARY KEY (stt_rec) |
| ph88 | ph88_unique | u | UNIQUE (so_ct) |
| ph91 | ph91_pkey | p | PRIMARY KEY (stt_rec) |
| ph91 | ph91_unique | u | UNIQUE (so_ct) |
| ph94 | ph94_pkey | p | PRIMARY KEY (stt_rec) |
| ph94 | ph94_unique | u | UNIQUE (so_ct) |
| ph95 | ph95_pkey | p | PRIMARY KEY (stt_rec) |
| ph95 | ph95_unique | u | UNIQUE (so_ct) |
| ph96 | ph96_pkey | p | PRIMARY KEY (stt_rec) |
| ph96 | ph96_unique | u | UNIQUE (so_ct) |
| phbgncc | phbgncc_pkey | p | PRIMARY KEY (stt_rec) |
| phbgncc | phbgncc_unique | u | UNIQUE (so_ct) |
| phdg | phdg_pkey | p | PRIMARY KEY (stt_rec) |
| phdg | phdg_unique | u | UNIQUE (so_ct) |
| phdnv | phdnv_pkey | p | PRIMARY KEY (stt_rec) |
| phdnv | phdnv_unique | u | UNIQUE (so_ct) |
| phdxnvl | phdxnvl_pkey | p | PRIMARY KEY (stt_rec) |
| phdxnvl | phdxnvl_unique | u | UNIQUE (so_ct) |
| phecn | phecn_pkey | p | PRIMARY KEY (stt_rec) |
| phecn | phecn_unique | u | UNIQUE (so_ct) |
| phgiaomaufa | phgiaomaufa_pkey | p | PRIMARY KEY (stt_rec) |
| phgiaomaufa | phgiaomaufa_unique | u | UNIQUE (so_ct) |
| phinpack | phinpack_pkey | p | PRIMARY KEY (stt_rec) |
| phinpack | phinpack_unique | u | UNIQUE (so_ct) |
| phiqc | phiqc_pkey | p | PRIMARY KEY (stt_rec) |
| phiqc | phiqc_unique | u | UNIQUE (so_ct) |
| phkk | phkk_pkey | p | PRIMARY KEY (stt_rec) |
| phkk | phkk_unique | u | UNIQUE (so_ct, ma_ct) |
| phlsx | phlsx_pkey | p | PRIMARY KEY (stt_rec) |
| phlsx | phlsx_unique | u | UNIQUE (so_ct) |
| phlsxtron | phlsxtron_pkey | p | PRIMARY KEY (stt_rec) |
| phlsxtron | phlsxtron_unique | u | UNIQUE (so_ct) |
| phpqc | phpqc_pkey | p | PRIMARY KEY (stt_rec) |
| phpqc | phpqc_unique | u | UNIQUE (so_ct) |
| phqc | phqc_pkey | p | PRIMARY KEY (stt_rec) |
| phqc | phqc_unique | u | UNIQUE (so_ct) |
| phqcc | phqcc_pkey | p | PRIMARY KEY (stt_rec) |
| phqcc | phqcc_unique | u | UNIQUE (so_ct) |
| phqlt | phqlt_pkey | p | PRIMARY KEY (stt_rec) |
| phqlt | phqlt_unique | u | UNIQUE (so_ct) |
| phrew | phrew_pkey | p | PRIMARY KEY (stt_rec) |
| phrew | phrew_unique | u | UNIQUE (so_ct) |
| phtchh | phtchh_pkey | p | PRIMARY KEY (stt_rec) |
| phtchh | phtchh_unique | u | UNIQUE (so_ct) |
| phtgb | phtgb_pkey | p | PRIMARY KEY (stt_rec) |
| phtgb | phtgb_unique | u | UNIQUE (so_ct) |
| phtksx | phtksx_pkey | p | PRIMARY KEY (stt_rec) |
| phtksx | phtksx_unique | u | UNIQUE (so_ct) |
| phycn | phycn_pkey | p | PRIMARY KEY (stt_rec) |
| phycn | phycn_unique | u | UNIQUE (so_ct) |
| qcdmchitieu | qcdmchitieu_pkey | p | PRIMARY KEY (ma_chi_tieu) |
| qcdmdvdl | qcdmdvdl_pkey | p | PRIMARY KEY (ma_dvdl) |
| qcdmnhchitieu | qcdmnhchitieu_pkey | p | PRIMARY KEY (ma_nh_chi_tieu) |
| qcdmnhchitieuct | qcdmnhchitieuct_pkey | p | PRIMARY KEY (ma_nh_chi_tieu, ma_chi_tieu) |
| qcdmvt | qcdmvt_pkey | p | PRIMARY KEY (ma_vt, step_code, ma_nh_chi_tieu) |
| qcdmvtct | qcdmvtct_pkey | p | PRIMARY KEY (ma_vt, step_code, ma_nh_chi_tieu, ma_chi_tieu) |
| reports | reports_pkey | p | PRIMARY KEY (ccode) |
| sessions | sessions_pkey | p | PRIMARY KEY (token) |
| sessions | sessions_user_id_fkey | f | FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE |
| snapshot_meta | snapshot_meta_pkey | p | PRIMARY KEY (key) |
| sys_actionrights | sys_actionrights_pkey | p | PRIMARY KEY (user_id, state, action_id) |
| sys_advance_search_params | sys_voucherparams_pkey | p | PRIMARY KEY (stateid, module, column_name) |
| sys_application | sys_module_pkey | p | PRIMARY KEY (row_id) |
| sys_batchserial_config | sys_batchserial_config_pkey | p | PRIMARY KEY (ma_ct, ma_gd) |
| sys_command | sys_command_pkey | p | PRIMARY KEY (menuid0) |
| sys_config_notifications | sys_config_notifications_pkey | p | PRIMARY KEY (state, app) |
| sys_config_notifications_user | sys_config_notifications_user_pkey | p | PRIMARY KEY (state, status, app) |
| sys_config_router_busapi | sys_config_router_busapi_pkey | p | PRIMARY KEY (app_from, state_from, app_to, state_to) |
| sys_createidlist | sys_createidlist_pkey | p | PRIMARY KEY (ma_dvcs, state, ma_congthuc) |
| sys_dashboard_group | dashboard_group_pkey | p | PRIMARY KEY (user_id, ma_group) |
| sys_dashboard_params | sys_dashboard_params_pkey | p | PRIMARY KEY (ma_widget, module, params_name) |
| sys_dashboard_view | dashboard_view_pkey | p | PRIMARY KEY (ma_widget, user_id, ma_group) |
| sys_dashboard_widget | dashboard_widget_pkey | p | PRIMARY KEY (ma_widget) |
| sys_db_config_params | sys_db_config_params_pkey | p | PRIMARY KEY (stateid, id_panel, column_name) |
| sys_db_id | sys_db_id_id_key | u | UNIQUE (id) |
| sys_db_id | sys_db_id_pkey | p | PRIMARY KEY (stateid) |
| sys_db_list_time | sys_db_list_time_pkey | p | PRIMARY KEY (stateid, timeid) |
| sys_devicetokens | sys_devicetokens_pkey | p | PRIMARY KEY (device_token) |
| sys_dmct | sys_dmct_pkey | p | PRIMARY KEY (ma_ct) |
| sys_dmmagd | sys_dmmagd_pkey | p | PRIMARY KEY (ma_ct, ma_gd) |
| sys_dmnamtc | sys_dmnamtc_pkey | p | PRIMARY KEY (nam_bd) |
| sys_dmsoct | sys_dmsoct_pkey | p | PRIMARY KEY (ma_dvcs, ma_ct) |
| sys_dmtt | sys_dmtt_pkey | p | PRIMARY KEY (ma_ct, loai_gd, status) |
| sys_document | sys_documentid_doc | p | PRIMARY KEY (id_doc, module, user_id0) |
| sys_excel_config | sys_excel_config_pkey | p | PRIMARY KEY (table_name, field_name) |
| sys_formulaid | sys_formulaid_pkey | p | PRIMARY KEY (stateid, type_formula, column_name) |
| sys_gantt_action | ganttactions_id_action | p | PRIMARY KEY (id_action, id_task, user_id, id_card, date0, time0) |
| sys_gantt_board | gantt_board_pkey | p | PRIMARY KEY (id_board, id_project) |
| sys_gantt_card | ganttcard_id_card | p | PRIMARY KEY (id_card, id_project) |
| sys_gantt_chart | gantt_chart_id_project | p | PRIMARY KEY (id_project) |
| sys_gantt_chartlabel | gantt_chartlabel_pkey | p | PRIMARY KEY (id_project, id_label) |
| sys_gantt_checklist | ganttchecklist_id_item | p | PRIMARY KEY (id_item, id_task, id_card, id_board, id_project) |
| sys_gantt_column | ganttcolumn_ma_column | p | PRIMARY KEY (id_column, id_board, id_project) |
| sys_gantt_comment | gantt_comment_id_comment | p | PRIMARY KEY (id_comment, id_task, id_board, id_card, id_conver, id_column, id_project, id_doc) |
| sys_gantt_document | gantt_document_id_doc | p | PRIMARY KEY (id_doc, id_project) |
| sys_gantt_fileattach | ganttfileattach_key | p | PRIMARY KEY (id_file, id_comment, id_board, id_card, id_conver, id_project) |
| sys_gantt_group | myprimary_gantt_group | p | PRIMARY KEY (id_project, id_group) |
| sys_gantt_groupdt | myprimary_gantt_groupdt | p | PRIMARY KEY (id_project, id_group, user_id) |
| sys_gantt_label | myprimary_idlabel | p | PRIMARY KEY (id_label) |
| sys_gantt_link | ganttlink_id_link | p | PRIMARY KEY (id, source, target, id_project, type) |
| sys_gantt_notification | gantt_notification_id_notice | p | PRIMARY KEY (id_notice, id_project) |
| sys_gantt_project | sys_gantt_project_id_project | p | PRIMARY KEY (id_project) |
| sys_gantt_projectlabel | sys_gantt_projectlabel_pkey | p | PRIMARY KEY (id_project, id_label) |
| sys_gantt_promember | sys_gantt_promember_pkey | p | PRIMARY KEY (id_project, user_id) |
| sys_gantt_task | gantttask_id | p | PRIMARY KEY (id0, id_project) |
| sys_gridconfig | sys_gridconfig_pkey | p | PRIMARY KEY (gridid, fieldname) |
| sys_invoice_config | sys_invoice_config_pkey | p | PRIMARY KEY (ma_ncc) |
| sys_invoice_config_api | sys_invoice_config_api_pkey | p | PRIMARY KEY (ma_ncc, api_name) |
| sys_invoice_config_dvcs | sys_invoice_config_dvcs_pkey | p | PRIMARY KEY (ma_ncc, ma_dvcs) |
| sys_job_schedule_config | sys_job_schedule_config_pkey | p | PRIMARY KEY (config_id) |
| sys_khoaso | sys_khoaso_pkey | p | PRIMARY KEY (ma_dvcs) |
| sys_languages | sys_languages_pkey | p | PRIMARY KEY (form, culture, name) |
| sys_languages_data | sys_languages_data_pkey | p | PRIMARY KEY (form, culture, name) |
| sys_listinfo | sys_listinfo_new_pkey | p | PRIMARY KEY (state) |
| sys_listjoin | sys_listjoin_pkey | p | PRIMARY KEY (gridid, alias_left) |
| sys_listoptions | sys_listoptions_pkey | p | PRIMARY KEY (form, form_type, form_value) |
| sys_lockdata | sys_lockdata_pkey | p | PRIMARY KEY (ma_dvcs) |
| sys_logprocess | sys_logprocess_pkey | p | PRIMARY KEY (id) |
| sys_lookupconfig | sys_lookupconfig_pkey | p | PRIMARY KEY (gridid) |
| sys_lot_numberformat | sys_lot_numberformat_pkey | p | PRIMARY KEY (state) |
| sys_mailprovider_setup | mailprovider_setup_pkey | p | PRIMARY KEY (id_provider) |
| sys_menuinfo | sys_menuinfo_pkey | p | PRIMARY KEY (formid, menuid) |
| sys_menuinfo_custom | sys_menuinfo_custom_pkey | p | PRIMARY KEY (formid, menuid) |
| sys_menusubinfo | sys_menusubinfo_pkey | p | PRIMARY KEY (formid, menuid) |
| sys_message | sys_message_pkey | p | PRIMARY KEY (form, mess_id) |
| sys_notice | notice_hub_id_notice | p | PRIMARY KEY (id_notice) |
| sys_options | sys_options_pkey | p | PRIMARY KEY (option_name) |
| sys_options_numeric | sys_options_numeric_pkey | p | PRIMARY KEY (type_name) |
| sys_optionsdvcs | sys_optionsdvcs_pkey | p | PRIMARY KEY (ma_dvcs, option_name) |
| sys_overview_menusetting | overview_menusetting_pkey | p | PRIMARY KEY (ma_widget, menuid) |
| sys_overview_view | overview_view_pkey | p | PRIMARY KEY (ma_widget, user_id) |
| sys_overview_widget | overview_widget_pkey | p | PRIMARY KEY (ma_widget) |
| sys_process | sys_process_pkey | p | PRIMARY KEY (process_id, ma_ct, ma_gd) |
| sys_reportoptconfig | sys_reportoptconfig_pkey | p | PRIMARY KEY (gridid) |
| sys_reportparams | sys_reportparams_pkey | p | PRIMARY KEY (stateid, module, column_name) |
| sys_reportrights | sys_reportrights_pkey | p | PRIMARY KEY (user_id, state, rep_id) |
| sys_reports | sys_reports_pkey | p | PRIMARY KEY (state, rep_id) |
| sys_reports_widget | sys_reports_widget_pkey | p | PRIMARY KEY (stateid, ma_widget) |
| sys_role | sys_role_pkey | p | PRIMARY KEY (role_id) |
| sys_role_actionrights | sys_role_actionrights_pkey | p | PRIMARY KEY (role_id, state, action_id) |
| sys_role_reportrights | sys_role_reportrights_pkey | p | PRIMARY KEY (role_id, state, rep_id) |
| sys_roledt | sys_roledt_pkey | p | PRIMARY KEY (role_id, state) |
| sys_roleuser | sys_roleuser_pkey | p | PRIMARY KEY (user_id, role_id) |
| sys_signalr_group | sys_signalr_group_pkey | p | PRIMARY KEY (group_id) |
| sys_signalr_groupct | sys_signalr_groupct_pkey | p | PRIMARY KEY (group_id, user_id) |
| sys_signalr_online | sys_signalr_online_pkey | p | PRIMARY KEY (user_id) |
| sys_status | sys_status_pkey | p | PRIMARY KEY (state, status) |
| sys_task_hub | task_hub_id_task | p | PRIMARY KEY (id_task) |
| sys_tokens | sys_tokens_pkey | p | PRIMARY KEY (row_id) |
| sys_tokens_cusportal | sys_tokens_cusportal_pkey | p | PRIMARY KEY (row_id) |
| sys_userrights | sys_userrights_pkey | p | PRIMARY KEY (user_id, state) |
| sys_vertdata | sys_sys_vertdata_pkey | p | PRIMARY KEY (ma_ct, ma_gd, ma_ct_vert) |
| sys_vertdata_optconfig | sys_vertdata_optconfig_pkey | p | PRIMARY KEY (gridid) |
| sys_vertdata_params | sys_vertdata_params_pkey | p | PRIMARY KEY (stateid, column_name) |
| sys_voucher_extmenu | sys_voucher_extmenu_pkey | p | PRIMARY KEY (ma_ct, menuid) |
| sys_voucher_numberformat | sys_voucher_numberformat_pkey | p | PRIMARY KEY (format_id) |
| sys_voucher_valdefault | sys_voucher_valdefault_pkey | p | PRIMARY KEY (ma_dvcs, ma_ct, column_name, table_ct) |
| sys_voucher_valdefault_handy | sys_voucher_valdefault_handy_pkey | p | PRIMARY KEY (ma_dvcs, ma_ct, ma_gd, column_name) |
| table_stats | table_stats_pkey | p | PRIMARY KEY (table_name) |
| tem_mf_khnvl_ct | tem_mf_khnvl_ct_pkey | p | PRIMARY KEY (ma_khnvl) |
| tem_mf_khsx_ct | tem_mf_khsx_ct_pkey | p | PRIMARY KEY (ma_khsx) |
| template_ct61 | template_ct61_pkey | p | PRIMARY KEY (stt_rec, ln) |
| template_dmdongian | template_dmdongian_pkey | p | PRIMARY KEY (ma_danhmuc) |
| template_dmphuctap1bang | template_dmphuctap1bang_pkey | p | PRIMARY KEY (ma_dm1bang) |
| template_ph61 | template_ph61_pkey | p | PRIMARY KEY (stt_rec) |
| userinfo | userinfo_pkey | p | PRIMARY KEY (user_id) |
| userinfopic | userinfopic_pkey | p | PRIMARY KEY (user_id) |
| users | users_pkey | p | PRIMARY KEY (id) |
| users | users_username_key | u | UNIQUE (username) |
| voucher_test | voucher_test_pkey | p | PRIMARY KEY (stt_rec) |
| voucher_test_ct | voucher_test_ct_pkey | p | PRIMARY KEY (stt_rec, ln) |
| voucher_test_dmvt | voucher_test_dmvt_pkey | p | PRIMARY KEY (ma_vt) |
| z_sys_languages_data | z_sys_languages_data_pkey | p | PRIMARY KEY (form, culture, name) |

## Trigger do người dùng định nghĩa (97)

| Bảng | Trigger | Hàm | tgenabled |
| --- | --- | --- | --- |
| cdvt | tg_cdvt_ad | tg_cdvt() | O |
| cdvt13 | triggername | change_trigger() | D |
| ctlo | tg_ctlo_ad | tg_ctlo() | O |
| ctrew | tg_ctrew | tg_ctrew() | O |
| cttt20 | tg_cttt20 | tg_cttt20() | O |
| cttt30 | tg_cttt30 | tg_cttt30() | O |
| dmbanggia | tg_dmbanggia_delete | tg_dmbanggia() | O |
| dmbomsale | tg_dmbomsale_delete | tg_dmbomsale() | O |
| dmcdgt | rr1_dmcdgt | rr1_dmcdgt() | O |
| dmdieukienep | tg_dmdieukienep | tg_dmdieukienep() | O |
| dmds | tg_dmds_delete | tg_dmds() | O |
| dmgiacdsale | tg_dmgiacdsale | tg_dmgiacdsale() | O |
| dmgiamua | tg_dmgiamua_delete | tg_dmgiamua() | O |
| dmgianhmaysale | tg_dmgianguonluc | tg_dmgianguonluc() | O |
| dmgiavcsale | tg_dmgiavcsale | tg_dmgiavcsale() | O |
| dmhosokhuon | tg_dmhosokhuon_delete | tg_dmhosokhuon() | O |
| dmkpisx | tg_dmkpisx | tg_dmkpisx() | O |
| dmlo | tg_dmlo_insert | tg_dmlo() | O |
| dmnhthuoctinhvt | tg_dmnhthuoctinhvt_ad | tg_dmnhthuoctinhvt() | O |
| dmtailieuapqp | tg_dmtailieuapqp_ad | tg_dmtailieuapqp() | O |
| dmtailieuapqpct | tg_dmtailieuapqpct_ad | tg_dmtailieuapqpct() | O |
| dmtailieuppap | tg_dmtailieuppap_ad | tg_dmtailieuppap() | O |
| dmtailieuppapct | tg_dmtailieuppapct_ad | tg_dmtailieuppapct() | O |
| dmtontaimay | tg_dmtontaimay_de | tg_dmtontaimay() | O |
| dmvt | tg_dmvt | tg_dmvt() | O |
| dmvt | tg_dmvt_after_import | tg_dmvt_after_import() | O |
| dmvtthuoctinh | tg_dmvtthuoctinh_ad | tg_dmvtthuoctinh() | O |
| intem_log | tg_intemlog3 | tg_intemlog() | O |
| iot_device | tg_iot_device | tg_iot_device() | O |
| mes_scheduling | tg_mes_scheduling | tg_mes_scheduling() | O |
| mes_scheduling_output | tg_wo_add | tg_wo_add() | O |
| mf_bangtinhnlsx | tg_mf_bangtinhnlsx | tg_mf_bangtinhnlsx() | O |
| mf_demand | tg_mf_demand_delete | tg_mf_demand() | O |
| mf_khnvl | tg_mf_khnvl_ad | tg_mf_khnvl() | O |
| mf_thncsx | tg_mf_thncsx_ad | tg_mf_thncsx() | O |
| mfbom | tg_mfbom_ad | tg_mfbom() | O |
| mfbom_step | tg_mfbom_step_ad | tg_mfbom_step() | O |
| mfdmfc | tg_mfdmfc | tg_mfdmfc() | O |
| mfdmfc1 | tg_mfdmfc1 | tg_mfdmfc1() | O |
| mfdmlinesp | tg_mfdmlinesp | tg_mfdmlinesp() | O |
| mfdmlinesp1 | tg_mfdmlinesp1 | tg_mfdmlinesp1() | O |
| mfdmnangluctc | tg_mfdmnangluctc | tg_mfdmnangluctc() | O |
| mfdmnlngay | tg_mfdmnlngay | tg_mfdmnlngay() | O |
| mflist_capa_line_daily | tg_mflist_capa_line_daily | tg_mflist_capa_line_daily() | O |
| mflist_line | tg_mflist_line | tg_mflist_line() | O |
| mflist_line_station | tg_mflist_line_station | tg_mflist_line_station() | O |
| mflist_process_group | tg_mflist_process_group | tg_mflist_process_group() | O |
| mflist_product_line | tg_mflist_product_line | tg_mflist_product_line() | O |
| mflist_product_line_ct1 | tg_mflist_product_line_ct1 | tg_mflist_product_line_ct1() | O |
| mflist_routing | tg_mflist_routing | tg_mflist_routing() | O |
| mflist_station | tg_mflist_station | tg_mflist_station() | O |
| pallet | tg_pallet | tg_pallet() | O |
| ph61 | tg_ph61_ad | tg_ph61() | O |
| ph64 | tg_ph64_ad | tg_ph64() | O |
| ph66 | tg_ph66_ad | tg_ph66() | O |
| ph67 | tg_ph67_ad | tg_ph_delete() | D |
| ph71 | tg_ph71_ad | tg_ph71() | O |
| ph73 | tg_ph73_ad | tg_ph73() | O |
| ph74 | tg_ph74_ad | tg_ph74() | O |
| ph76 | tg_ph76_ad | tg_ph76() | O |
| ph77 | tg_ph77_ad | tg_ph77() | O |
| ph81 | tg_ph81_ad | tg_ph81() | O |
| ph81gt | tg_ph81gt_ad | tg_ph81gt() | O |
| ph84 | tg_ph84_ad | tg_ph84() | O |
| ph85 | tg_ph85_ad | tg_ph85() | O |
| ph86 | tg_ph86_ad | tg_ph86() | O |
| ph88 | tg_ph88_ad | tg_ph88() | O |
| ph91 | tg_ph91_ad | tg_ph91() | O |
| ph94 | tg_ph94_ad | tg_ph94() | O |
| ph95 | tg_ph95_ad | tg_ph_delete() | O |
| ph96 | tg_ph96_ad | tg_ph96() | O |
| phbgncc | tg_phbgncc_ad | tg_phbgncc() | O |
| phdnv | tg_phdnv | tg_phdnv() | O |
| phdxnvl | tg_phdxnvl_ad | tg_phdxnvl() | O |
| phecn | tg_ecn_add | tg_ecn() | O |
| phinpack | tg_phinpack_ad | tg_phinpack() | O |
| phiqc | tg_phiqc | tg_phiqc() | O |
| phkk | tg_phkk_ad | tg_phkk() | O |
| phlsx | tg_phlsx_ab | tg_phlsx() | O |
| phlsx | tg_phlsx_ad | tg_ph_delete() | D |
| phlsxtron | tg_phlsxtron_ab | tg_phlsxtron() | O |
| phpqc | tg_phpqc | tg_phpqc() | O |
| phqc | tg_phqc_ad | tg_phqc() | O |
| phqcc | tg_phqcc | tg_phqcc() | O |
| phqlt | tg_phqlt_ad | tg_phqlt() | O |
| phtchh | tg_phtchh | tg_phtchh() | O |
| phtgb | tg_phtgb_ad | tg_phtgb() | O |
| phtksx | tg_phtksx_ab | tg_phtksx() | O |
| phtksx | tg_phtksx_ad | tg_ph_delete() | D |
| phycn | tg_phycn_ad | tg_phycn() | O |
| qcdmnhchitieu | tg_qcdmnhchitieu | tg_qcdmnhchitieu() | O |
| qcdmvt | tg_qcdmvt | tg_qcdmvt() | O |
| sys_dashboard_group | tg_sys_dashboardgroup | tg_sys_dashboard_group_delete() | O |
| sys_db_id | tg_sys_db_id_ad | tg_sys_db_id() | O |
| sys_role | tg_sys_role | tg_sys_role() | O |
| sys_userrights | tg_userrights | tg_userrights() | O |
| userinfo | tg_userinfo | tg_userinfo() | O |

## Routine (1278)

f hàm, p thủ tục, a aggregate, w window. f × 1277, a × 1

| Chữ ký | Loại | Bảng ứng viên | Hàm ứng viên | Ngoài |
| --- | --- | --- | --- | --- |
| public.act_stamp_data(text) | f | activity_stamps, dmvt, intem_log, intem_serisp_log, mflist_line_station, mflist_line_station_account, sys_dmtt, sys_listinfo, userinfo | json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.act_stamp_data_test(text) | f | activity_stamps, dmvt, intem_log, intemeerolog, sys_dmtt, sys_listinfo, userinfo | json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.arcd1(character varying) | f | cdkh, ct00, dmkh, dmtk0, start_date | convert_json, getinsertgroup, getupdateordere, getupdateordergroup, json_get, sys_getstartdate | — |
| public.array_accum(anycompatible) | a | — | — | — |
| public.arso1(character varying) | f | cdkh, ct00, ct70, ct71, ctdsbh, ctgt20, ctgt30, cttt30, dmkh, dmtk0, dmvt, ph71, reports, start_date, sys_dmct | convert_json, json_get, sys_getstartdate | — |
| public.arso2(character varying) | f | cdkh, ct00, ct77, ctdsmh, ctgt20, ctgt30, cttt30, dmkh, dmtk0, dmvt, ph71, reports, start_date, sys_dmct | arso1, convert_json, json_get, sys_getstartdate | — |
| public.auto_insert_dashboard_group(json) | f | sys_command, sys_dashboard_group, sys_languages_data, sys_roledt, sys_roleuser, sys_userrights, userinfo | json_get | — |
| public.batdau_khuon(character varying) | f | mes_oi_van_hanh_khuon | sys_convert_json, xacnhan_khuon | — |
| public.bccanhbaohsd(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmlo, dmloupdatehsd, dmvt, start_date | convert_json, formatnum, json_get, sys_getstartdate | — |
| public.bcnxtserialcarton(text) | f | ct70, ct74, ctlo, ctqltdgct, ctqltnvlct, ph74, ph77, ph81, ph84, ph85, ph86, phqlt, sys_dmct | dblink, json_get, sys_convert_json, sys_dblink_connect, sys_json_get | dblink |
| public.bcnxtserialcarton_test2(text) | f | ct74, ctlo, ph74, ph77, ph81, ph84, ph85, ph86, sys_dmct | dblink, sys_convert_json, sys_dblink_connect, sys_json_get | dblink |
| public.bcnxtserialcartontest(text) | f | ctlo, ph74, ph77, ph81, ph84, ph85, ph86, sys_dmct | dblink, sys_convert_json, sys_dblink_connect, sys_json_get | dblink |
| public.bcsoshotbatthuong(character varying) | f | dmhosokhuonsp, mes_oi_confirm, mes_scheduling_output | convert_json, dblink, formatnum, iothub_check_data_production, json_get | dblink |
| public.bctdecn(character varying) | f | ct00, ctecn, dmkh, dmvt, phecn, sys_dmtt, sys_gridconfig, sys_languages_data | json_get, sys_convert_json, sys_json_get, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.bctdnmd(character varying) | f | ct00, ctgiaomaufa, dmkh, dmvt, phgiaomaufa, sys_dmtt, sys_gridconfig, sys_languages_data, sys_listoptions | json_get, sys_convert_json, sys_json_get, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.bgitem(character varying, character varying, date) | f | dmkho, dmvt | bgitems | — |
| public.bgitems(character varying, date) | f | cdvt, ct70, dmvt, start_date | sys_getstartdate | — |
| public.bkcltk(character varying) | f | dmvt, mes_oi_van_hanh_khuon, mes_scheduling_output, new_oi_cbsx, sys_languages_data, sys_listoptions | convert_json, formatnum, json_get, sys_json_get, sys_search_dynamic_cols | — |
| public.bkctqcdmvt(character varying) | f | dmvt, palletct, qcdmchitieu, qcdmvt, qcdmvtct, sys_listoptions | convert_json, formatnum, json_get, sys_json_get | — |
| public.bkdgdt(character varying) | f | dmvt, mes_oi_confirm, mes_oi_dong_thung, mes_scheduling, mes_scheduling_output, sys_listoptions | convert_json, formatnum, json_get | — |
| public.bkdsnvdm(character varying) | f | dmkh, dmvt, mes_oi_confirm, mes_oi_nv_dung_may, new_oi_cbsx, sys_languages_data | convert_json, json_get | — |
| public.bkdsnvdm_ct(character varying) | f | dmdvcs, dmkh, dmvt, mes_oi_confirm, mes_oi_nv_dung_may | convert_json, json_get | — |
| public.cancel_po1(character varying, character varying, integer) | f | ph94 | post_po1 | — |
| public.cancel_so1(character varying, character varying, integer) | f | ph64 | post_so1 | — |
| public.change_trigger() | f | — | — | — |
| public.charindex(text, text, integer) | f | — | — | — |
| public.check_exists_activity_stamps(character varying) | f | activity_stamps | — | — |
| public.check_id_cap(character varying) | f | dmhosokhuonsp, mfbom, mflist_line_station_machine, mflist_machine | — | — |
| public.check_id_tem_web(json) | f | activity_stamps, dmvt, intem_carton_log, intem_log, pallet, palletct, sys_languages_data | json_get | — |
| public.check_ma_khuon(character varying, character varying, character varying, character varying) | f | dmmayduc, dmvt | — | — |
| public.check_material(character varying) | f | mes_oi_material, mes_oi_material_prepare | json_get | — |
| public.check_ps_lsx(character varying) | f | ct74, ct84, mes_scheduling_output | — | — |
| public.check_seri(character varying) | f | mes_oi_material, mes_oi_material_prepare | — | — |
| public.check_seri(character varying, character varying) | f | mes_oi_material, mes_oi_material_prepare, mflist_line | — | — |
| public.check_status_pallet(character varying) | f | pallet, palletct | — | — |
| public.check_tem_qc(character varying, character varying) | f | _id_pallet, intem_log, pallet, palletct | — | — |
| public.check_tem_qc_fifo2(character varying, character varying) | f | _id_pallet, intem_log, pallet, palletct | — | — |
| public.check_tem_qlt_activity_stamps(character varying) | f | _nxt, activity_stamps, cdbsp, cdvt, cdvt13, ct70, ct70bsp, ctqltdgct, ctqltnvlct, dmlo, intem_log, start_date, sys_languages_data | json_get, sys_getstartdate | — |
| public.checkactivitystamp(character varying) | f | activity_stamps, mes_oi_dong_thung | — | — |
| public.checkcartonieinventory(integer, character varying, character varying) | f | intem_log, palletct | — | — |
| public.checkcartoninvalid(json) | f | activity_stamps, intem_carton_log, intem_log | — | — |
| public.checkcartoninvalid_check(json) | f | activity_stamps, intem_carton_log, intem_log | — | — |
| public.checkexiststo2(character varying, character varying, character varying) | f | activity_stamps_to2, ct81, ph96, userinfo | — | — |
| public.checkexistsvh(character varying) | f | mes_oi_van_hanh_khuon | — | — |
| public.checkhandyclosepallet(character varying) | f | activity_stamps, intem_log, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandyclosepallet_v2(character varying) | f | activity_stamps, intem_log, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandyhda(character varying) | f | _id_pallet, activity_stamps, ct96, dmhosokhuon, dmlo, dmvt, intem_log, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandyhda2(character varying) | f | activity_stamps, dmlo, dmvt, intem_log, pallet, palletct | inlist, json_get | — |
| public.checkhandyhda_old_20250725(character varying) | f | _id_pallet, activity_stamps, dmlo, dmvt, intem_log, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandyhda_v2(character varying) | f | _id_pallet, activity_stamps, ct96, dmhosokhuon, dmlo, dmvt, intem_log, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandyhdf(character varying) | f | _id_pallet, _nxt, dmvt, intem_log, pallet, palletct | insert_activity_stamps, json_get | — |
| public.checkhandykk0(character varying) | f | activity_stamps, ctkkcarton, dmvt, intem_log, pallet, palletct, phkk | checkhandykk0_test, insert_activity_stamps, json_get | — |
| public.checkhandykk0_test(character varying) | f | activity_stamps, ctkkcarton, dmvt, intem_log, pallet, palletct, phkk | insert_activity_stamps, json_get | — |
| public.checkhandymergebox(character varying) | f | _nxt, dmvt, intem_log, pallet, palletct | insert_activity_stamps, json_get | — |
| public.checkhandypnd(character varying) | f | _id_pallet, _nxt, dmkho, dmvitri, dmvt, intem_log, pallet, palletct | insert_activity_stamps, json_get | — |
| public.checkhandypnd_dnv(character varying) | f | _id_pallet, _nxt, activity_stamps, dmkho, dmvitri, dmvt, intem_log, mfbom, pallet, palletct | insert_activity_stamps, json_get | — |
| public.checkhandypnd_nlgc(character varying) | f | _id_pallet, _nxt, activity_stamps, dmkho, dmvitri, dmvt, intem_log, pallet, palletct | checkhandypnd_dnv, insert_activity_stamps, json_get | — |
| public.checkhandypr1(character varying) | f | _id_pallet, dmvt, intem_log, pallet, palletct | insert_activity_stamps, json_get | — |
| public.checkhandypsr(character varying) | f | _id_pallet, _nxt, cttchhct, dmvt, intem_log, pallet, palletct | insert_activity_stamps, json_get | — |
| public.checkhandypsr_okng(character varying) | f | _nxt, cttchhct, cttchhok, cttchhsering, dmvt, intem_carton_log, intem_log, phtchh | insert_activity_stamps, json_get | — |
| public.checkhandypxa(character varying) | f | _id_pallet, dmlo, dmvt, intem_log, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandypxa_v2(character varying) | f | _id_pallet, dmlo, dmvt, intem_log, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandypxagc(character varying) | f | _id_pallet, _nxt, dmlo, dmvt, intem_log, mfbom, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandypxb(character varying) | f | _id_pallet, _nxt, dmvitri, dmvt, intem_log, log_pxb_exception, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandypxb_v2(character varying) | f | _id_pallet, _nxt, dmvitri, dmvt, intem_log, log_pxb_exception, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandypxbfifo2(character varying) | f | _id_pallet, _nxt, cdvt13, dmlo, dmvitri, dmvt, intem_log, pallet, palletct, sys_dmtt, tmp_saveparam | insert_activity_stamps, json_get | — |
| public.checkhandypxbnvl(character varying) | f | _id_pallet, _nxt, activity_stamps, dmvt, intem_log, mes_oi_confirm, mes_oi_material, mes_oi_material_prepare, mflist_line, new_oi_cbsx, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandypxbxb(character varying) | f | _id_pallet, _nxt, cttchhct, cttchhok, cttchhsering, dmvt, intem_log, pallet, palletct, sys_options | insert_activity_stamps, json_get | — |
| public.checkhandypxc(character varying) | f | _id_pallet, _nxt, dmvt, intem_log, pallet, palletct | insert_activity_stamps, json_get | — |
| public.checkhandyqlt(character varying) | f | _id_pallet, _nxt, dmlo, dmvt, intem_log, pallet, palletct | inlist, insert_activity_stamps, json_get | — |
| public.checkhandysplitbox(character varying) | f | _nxt, dmvt, intem_carton_log, intem_log, pallet, palletct | insert_activity_stamps, json_get | — |
| public.checkinvalidbatch(json) | f | dmlo, dmvt | — | — |
| public.checklenkhuon(character varying) | f | mes_oi_van_hanh_khuon, mes_oi_van_hanh_khuon_pause | — | — |
| public.checklotcodeinvalid(character varying) | f | dmlo, dmvt, intem_log | — | — |
| public.checkmaterial(character varying) | f | intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_dong_thung_eero, mes_oi_material, mes_scheduling_output, mfbom, mfbom_material | sys_json_get | — |
| public.checkmaterial(character varying, character varying, ud_float) | f | mes_oi_confirm, mes_oi_material, mes_scheduling_output, mfbom, mfbom_material | — | — |
| public.checkmaterial_old(character varying) | f | intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_dong_thung_eero, mes_oi_material, mes_scheduling_output, mfbom, mfbom_material | sys_json_get | — |
| public.checkmaterial_old(character varying, character varying, ud_float) | f | mes_oi_confirm, mes_oi_material, mes_scheduling_output, mfbom, mfbom_material | — | — |
| public.checkmaterial_test(character varying) | f | intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_dong_thung_eero, mes_oi_material, mes_scheduling_output, mfbom, mfbom_material | sys_json_get | — |
| public.checkmaterialhil(character varying) | f | cdvt13, dmkho, dmvt, intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_dong_thung_eero, mfbom, mfbom_material, mflist_line_station | sys_json_get | — |
| public.checkmaterialhil(character varying, character varying, ud_float) | f | cdvt13, dmkho, dmvt, mes_oi_confirm, mes_scheduling_output, mfbom, mfbom_material, mflist_line_station | — | — |
| public.checkmaterialhil_v2(character varying) | f | cdvt13, dmkho, dmvt, intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_dong_thung_eero, mfbom, mfbom_material, mfbom_material_replace, mflist_line_station, tmp_material_check_stock | sys_json_get | — |
| public.checkmaterialhil_v2(character varying, character varying, ud_float) | f | cdvt13, dmkho, dmvt, mes_oi_confirm, mes_scheduling_output, mfbom, mfbom_material, mfbom_material_replace, mflist_line_station | — | — |
| public.checkmateriallk_hil(character varying) | f | cdvt13, dmkho, dmvt, mes_oi_confirm, mflist_line_station, tmp_saveparam | — | — |
| public.checkpalletkk(character varying, character varying) | f | ctkkcarton, pallet, palletct, phkk | — | — |
| public.checkps_iotparam(json) | f | iot_protocol | json_get | — |
| public.checksetup(character varying) | f | mes_oi_setup_may | — | — |
| public.checkskipstart(character varying, character varying, character varying) | f | mes_oi_confirm, mes_oi_setup_may, mes_scheduling_output | — | — |
| public.checkskipstart_new(character varying, character varying, character varying, character varying) | f | mes_oi_confirm, mes_oi_setup_may, mes_scheduling_output | — | — |
| public.checkskipstart_new_test(character varying, character varying, character varying, character varying) | f | mes_oi_confirm, mes_oi_setup_may, mes_scheduling_output, tmp_saveparam | — | — |
| public.checkstatusintemlog(character varying) | f | intem_log | — | — |
| public.checkstatustempxb(character varying) | f | intem_log | inlist | — |
| public.checkstockgc(json) | f | cdvt13, dmkho, dmvt, start_date, sys_options | sys_getstartdate | — |
| public.checktempsr(character varying, character varying) | f | cttchhct, intem_log, phtchh | — | — |
| public.checktemsp(character varying, character varying) | f | intem_log, intem_serisp_log, intemmatrixlog, mes_oi_dong_thung_eero | — | — |
| public.checktemthung(character varying, integer) | f | activity_stamps, intem_log, mes_oi_dong_thung_eero | — | — |
| public.checktonnvl(json) | f | cdvt13, dmkho, dmvt, mfbom, mfbom_material, phdnv, start_date, sys_options | sys_getstartdate | — |
| public.checktotalmaterial(character varying) | f | mes_oi_material, mes_oi_ng_materrial, mes_scheduling_output, mfbom, mfbom_material | — | — |
| public.convert_json(text) | f | — | — | — |
| public.copydata_where(integer, character varying, character varying, character varying, character varying, character varying, character varying) | f | schema_columns | dblink, getlistfromcolumn, getlistfromcolumnandtype, getlistkeyfromtable | dblink |
| public.core_hub_oee_get_top_10_reason_code(text) | f | dmnndungmay, mes_oi_stop_line | json_get, sys_convert_json | — |
| public.core_hub_oee_get_top_10_reason_code_test(text) | f | dmnndungmay, mes_oi_stop_line | json_get, sys_convert_json | — |
| public.create_mes_oi_cofirm_miss(character varying) | f | ct74, mes_oi_add_quantity, mes_oi_bo_shot, mes_oi_change_cativity, mes_oi_cofirm_miss, mes_oi_confirm, mes_oi_dong_thung, mes_oi_material, mes_oi_material_history, mes_oi_ng_confirm, mes_oi_nv_dung_may, ph74 | — | — |
| public.create_mes_oi_pxa(character varying, ud_smallint, ud_ma) | f | ct84, ctlo, dmvt, mes_oi_confirm, mes_oi_material, mfbom, mfbom_material, mflist_line_station, ph84 | post_pxa, sys_getnewvoucher, sys_getstock | — |
| public.create_schema_info() | f | columns, schema_columns, schema_key_column_usage | — | — |
| public.create_schema_info(character varying) | f | columns, schema_columns, schema_key_column_usage | — | — |
| public.createdbcolumns() | f | columns | — | — |
| public.createfolderupdate_gen(character varying, character varying) | f | columns | — | — |
| public.createfolderupdate_sql(character varying, character varying, character varying, character varying, character varying, character varying) | f | sys_batchserial_config, sys_command, sys_dmct, sys_dmmagd, sys_dmsoct, sys_dmtt, sys_excel_config, sys_gridconfig, sys_languages_data, sys_listinfo, sys_menuinfo_custom, sys_process, sys_reportparams, sys_reports, sys_vertdata, sys_vertdata_params, sys_voucher_extmenu, sys_voucher_numberformat, sys_voucher_valdefault, sys_voucher_valdefault_handy | — | — |
| public.createmeasurepnd(character varying, ud_smallint, ud_ma) | f | ct74, ctlo, dmloainx, dmvt, mflist_line_station, ph74 | post_pnd, sys_getnewvoucher, sys_getstock | — |
| public.createmeasurepxa(character varying, ud_smallint, ud_ma) | f | ct84, ctlo, dmloainx, dmvt, mflist_line_station, ph84 | post_pxa, sys_getnewvoucher, sys_getstock | — |
| public.dashboard_hsdlo() | f | cdbsp, ct70bsp, dmlo, dmvt, start_date | sys_getstartdate | — |
| public.db_chung_toan_nn(character varying) | f | date, mes_oi_confirm, mes_oi_nv_dung_may, mes_oi_stop_line, phqcc, sys_options | db_toploidungchuyen, json_get, mesbckqvhplv, mesbcoee, sys_convert_json | — |
| public.db_chung_toan_qc(character varying) | f | date, phiqc, phpqc, phtchh | json_get, sys_convert_json | — |
| public.db_cttonkho33(character varying, character varying) | f | cdvt, ct70, date, dmkho | sys_getstartdate | — |
| public.db_cttonkho33_theo_tuan(character varying, character varying) | f | cdvt, ct70, date, dmkho, ph74, ph84 | sys_getstartdate | — |
| public.db_mesbcoee(character varying, character varying, character varying, character varying, character varying, character varying) | f | date, dmhosokhuon, dmkpisxct, mes_oi_allocation_stop_line, mes_oi_bo_shot, mes_oi_confirm, mes_oi_dong_thung, mes_oi_ng_confirm, mes_oi_stop_line, mes_scheduling_output, mflist_line, new_oi_cbsx, new_oi_cbsxct, sys_languages, sys_options | — | — |
| public.db_mesbcoee_new(character varying, character varying, character varying, character varying, character varying, character varying) | f | date, dmhosokhuon, dmkpisxct, mes_oi_allocation_stop_line, mes_oi_bo_shot, mes_oi_confirm, mes_oi_dong_thung, mes_oi_ng_confirm, mes_scheduling_output, mflist_line, new_oi_cbsx, new_oi_cbsxct, sys_languages, sys_options | — | — |
| public.db_mesbcoee_old(character varying, character varying, character varying, character varying, character varying, character varying) | f | date, dmhosokhuon, dmkpisxct, mes_oi_allocation_stop_line, mes_oi_bo_shot, mes_oi_confirm, mes_oi_dong_thung, mes_oi_ng_confirm, mes_scheduling_output, mflist_line, new_oi_cbsx, new_oi_cbsxct, sys_languages, sys_options | — | — |
| public.db_mesbctkhsx(character varying) | f | dmkh, dmkpisxct, dmvt, mes_oi_confirm, mflist_line | json_get, sys_convert_json | — |
| public.db_mesbctkhsx_bykh2(character varying) | f | dmkh, dmkpisxct, dmnhkh, dmvt, mes_oi_confirm, mflist_line | json_get, sys_convert_json | — |
| public.db_mesbctllktk(character varying, character varying) | f | dmnndungmay, mes_oi_van_hanh_khuon_pause | — | — |
| public.db_mesbctylengtheomahang(character varying, character varying, character varying) | f | — | mesbctylengtheomahang | — |
| public.db_quan_ly_trong_diem(character varying) | f | cttchhct, cttchhok, cttchhsering | json_get, sys_convert_json | — |
| public.db_thldc(character varying, character varying, character varying) | f | date, dmkpisxct, mes_oi_confirm, mes_oi_stop_line, sys_languages | — | — |
| public.db_thldc_theo_machine_code(character varying, character varying) | f | mes_oi_confirm, mes_oi_stop_line | — | — |
| public.db_thsltk_so_khuon(character varying) | f | _ma_nguyen_nhan, date, dmnndungmay, mes_oi_confirm, mes_oi_stop_line, mes_oi_van_hanh_khuon, sys_options | — | — |
| public.db_thsltk_tgian(character varying) | f | _ma_nguyen_nhan, date, dmnndungmay, mes_oi_confirm, mes_oi_stop_line, mes_oi_van_hanh_khuon, sys_options | — | — |
| public.db_toploidungchuyen(character varying) | f | dmnndungmay, mes_oi_confirm, mes_oi_stop_line, mflist_line | convert_json, json_get | — |
| public.db_toploisx(character varying, character varying, character varying, character varying) | f | — | mesbctylengtheoloisx | — |
| public.db_tylengkho33(character varying, character varying) | f | cdvt, ct70, dmkho, dmkpisxct, mes_oi_confirm | sys_getstartdate | — |
| public.dblink(text) | f | — | — | dblink |
| public.dblink(text, boolean) | f | — | — | dblink |
| public.dblink(text, text) | f | — | — | dblink |
| public.dblink(text, text, boolean) | f | — | — | dblink |
| public.dblink_build_sql_delete(text, int2vector, integer, text[]) | f | — | — | dblink |
| public.dblink_build_sql_insert(text, int2vector, integer, text[], text[]) | f | — | — | dblink |
| public.dblink_build_sql_update(text, int2vector, integer, text[], text[]) | f | — | — | dblink |
| public.dblink_cancel_query(text) | f | — | — | dblink |
| public.dblink_close(text) | f | — | — | dblink |
| public.dblink_close(text, boolean) | f | — | — | dblink |
| public.dblink_close(text, text) | f | — | — | dblink |
| public.dblink_close(text, text, boolean) | f | — | — | dblink |
| public.dblink_connect(text) | f | — | — | dblink |
| public.dblink_connect(text, text) | f | — | — | dblink |
| public.dblink_connect_u(text) | f | — | — | dblink |
| public.dblink_connect_u(text, text) | f | — | — | dblink |
| public.dblink_current_query() | f | — | — | dblink |
| public.dblink_disconnect() | f | — | — | dblink |
| public.dblink_disconnect(text) | f | — | — | dblink |
| public.dblink_error_message(text) | f | — | — | dblink |
| public.dblink_exec(text) | f | — | — | dblink |
| public.dblink_exec(text, boolean) | f | — | — | dblink |
| public.dblink_exec(text, text) | f | — | — | dblink |
| public.dblink_exec(text, text, boolean) | f | — | — | dblink |
| public.dblink_fdw_validator(text[], oid) | f | — | — | dblink |
| public.dblink_fetch(text, integer) | f | — | — | dblink |
| public.dblink_fetch(text, integer, boolean) | f | — | — | dblink |
| public.dblink_fetch(text, text, integer) | f | — | — | dblink |
| public.dblink_fetch(text, text, integer, boolean) | f | — | — | dblink |
| public.dblink_get_connections() | f | — | — | dblink |
| public.dblink_get_notify() | f | — | — | dblink |
| public.dblink_get_notify(text) | f | — | — | dblink |
| public.dblink_get_pkey(text) | f | — | — | dblink |
| public.dblink_get_result(text) | f | — | — | dblink |
| public.dblink_get_result(text, boolean) | f | — | — | dblink |
| public.dblink_is_busy(text) | f | — | — | dblink |
| public.dblink_open(text, text) | f | — | — | dblink |
| public.dblink_open(text, text, boolean) | f | — | — | dblink |
| public.dblink_open(text, text, text) | f | — | — | dblink |
| public.dblink_open(text, text, text, boolean) | f | — | — | dblink |
| public.dblink_send_query(text, text) | f | — | — | dblink |
| public.deletedstemmaterialprepare(character varying, character varying) | f | mes_oi_material_prepare | inlist | — |
| public.deletedstemtrungsp2(character varying, ud_smallint, ud_ma, integer) | f | mes_oi_dong_thung | — | — |
| public.deletedstemtrungsp2_test(character varying, ud_smallint, ud_ma, integer) | f | mes_oi_dong_thung | — | — |
| public.demo_db_tiendolsx(text) | f | demo_mes_scheduling | convert_json, inlist, json_get | — |
| public.demo_khotrucquan(character varying, character varying) | f | dmday, dmvitri | — | — |
| public.demo_widget01(text) | f | — | convert_json, json_get | — |
| public.demo_widget02(text) | f | — | convert_json, json_get | — |
| public.demo_widget03(text) | f | — | convert_json, json_get | — |
| public.demo_widget04(text) | f | — | convert_json, json_get | — |
| public.demo_widget05(text) | f | — | convert_json, json_get | — |
| public.demo_widget06(text) | f | — | convert_json, json_get | — |
| public.demo_widget07(text) | f | — | convert_json, json_get | — |
| public.demo_widget08(text) | f | — | convert_json, json_get | — |
| public.demo_widget09(text) | f | — | convert_json, json_get | — |
| public.demo_widget10(text) | f | — | convert_json, json_get | — |
| public.demo_widget11(text) | f | — | convert_json, json_get | — |
| public.demo_widget12(text) | f | — | convert_json, json_get | — |
| public.demo_widget13(text) | f | — | convert_json, demo_widget03, json_get | — |
| public.demo_widget_03_001(text) | f | — | convert_json, json_get | — |
| public.demo_widget_03_002(text) | f | — | convert_json, json_get | — |
| public.dmbom_check_phien(text, text, text) | f | mes_oi_confirm, mes_scheduling_output | — | — |
| public.dmhosokhuon_export_all_tab(text) | f | columns, mfdmkhuon, schema_columns, sys_dmtt, sys_gridconfig, sys_languages_data, sys_listoptions | json_get, sys_convert_json, sys_json_get | — |
| public.dmkehoachdsnvbh(text) | f | dmds, dmdsnvbh, sys_dmtt, sys_listinfo, userinfo | sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.dmkehoachdsnvbhct_export(text) | f | dmdsnvbh, dmkh | sys_convert_json, sys_json_get | — |
| public.dmkehoachdsnvbhct_export_json(text) | f | dmdsnvbh, dmkh | sys_convert_json, sys_json_get | — |
| public.dmtk() | f | dmtk0, dmtk2 | — | — |
| public.editem(character varying, character varying, date) | f | cdvt, ct70, dmkho, dmvt, start_date | sys_getstartdate | — |
| public.export_dmfc(character varying) | f | — | sys_convert_json | — |
| public.export_dmlo(character varying) | f | dmlo, sys_gridconfig | sys_convert_json | — |
| public.export_inbctontheomachuan_ct(text) | f | cdbsp, ct70, ct70bsp, dmkh, dmloainx, dmvt, ph74, ph84, start_date, sys_dmmagd, sys_languages_data, sys_options, tmp_saveparam | convert_json, formatnum, inbctontheolo_ct, json_get, sys_getrolerecord, sys_getstartdate, sys_search_dynamic_cols | — |
| public.export_iqc(character varying) | f | — | sys_convert_json | — |
| public.export_mesbctruyxuat_sx(character varying) | f | — | sys_convert_json | — |
| public.export_pqc(character varying) | f | sys_listoptions | sys_convert_json | — |
| public.export_sq1(character varying) | f | — | sys_convert_json | — |
| public.export_tontaimayct(character varying) | f | — | sys_convert_json | — |
| public.f111() | f | — | — | — |
| public.f112() | f | — | — | — |
| public.f121() | f | — | — | — |
| public.formatbool(character varying) | f | — | — | — |
| public.formatdate(character varying) | f | — | — | — |
| public.formatnum(character varying) | f | — | — | — |
| public.generate_tem_pallet(character varying) | f | ctkk, dmkh, dmvt, sys_options | intemnvl | — |
| public.generatescripts(character varying, character varying) | f | columns | — | — |
| public.get_bom_version_from_material_code(text) | f | mfbom, mfbom_material, schema_columns, sys_command, sys_gridconfig, sys_lookupconfig, sys_reportparams | inlist2, sys_convert_json, sys_getrolerecord, sys_json_get, sys_json_to_updatequery, sys_json_to_wherequery, sys_lookup_return, sys_search_dynamic_cols, sys_where_search_advance | — |
| public.get_department_confirm(character varying, character varying) | f | sys_dmct, userinfopic | — | — |
| public.get_dmdieukienep_so_ct(character varying) | f | dmdieukienep | — | — |
| public.get_ds_column(character varying) | f | — | sys_convert_json | — |
| public.get_ds_column_iqc(character varying) | f | — | sys_convert_json | — |
| public.get_ds_may(text) | f | dmkh, mes_oi_confirm, mes_oi_dong_thung, mes_oi_ng_confirm, mes_oi_nv_dung_may, mes_oi_stop_line, mes_scheduling, mes_scheduling_output, mflist_line, mflist_line_station | get_ds_may_tuantest, json_get, sys_convert_json | — |
| public.get_ds_may_old(text) | f | dmkh, mes_oi_confirm, mes_oi_dong_thung, mes_oi_ng_confirm, mes_oi_nv_dung_may, mes_oi_stop_line, mes_scheduling, mes_scheduling_output, mflist_line, mflist_line_station | json_get, sys_convert_json | — |
| public.get_ds_may_thanhtest(text) | f | dmkh, mes_oi_confirm, mes_oi_dong_thung, mes_oi_ng_confirm, mes_oi_nv_dung_may, mes_oi_stop_line, mes_scheduling, mes_scheduling_output, mflist_line, mflist_line_station | json_get, sys_convert_json | — |
| public.get_ds_may_tuantest(text) | f | dmkh, mes_oi_confirm, mes_oi_dong_thung, mes_oi_ng_confirm, mes_oi_nv_dung_may, mes_oi_stop_line, mes_scheduling, mes_scheduling_output, mflist_line, mflist_line_station | get_ds_may, json_get, sys_convert_json | — |
| public.get_info_carton(character varying) | f | intem_carton_log | — | — |
| public.get_info_intem_ariston(text) | f | intem_aristonlog, userinfo | sys_convert_json, sys_json_get | — |
| public.get_info_intem_eero(text) | f | intemeerolog, userinfo | sys_convert_json, sys_json_get | — |
| public.get_info_intem_khuon(text) | f | userinfo | sys_convert_json, sys_json_get | — |
| public.get_info_intem_matrix(text) | f | intemmatrixlog, userinfo | get_info_intem_eero, sys_convert_json, sys_json_get | — |
| public.get_info_pallet(character varying, character varying) | f | _id_tem, dmvt, intem_log, pallet, palletct | — | — |
| public.get_info_save_iqc(character varying) | f | ctlo, intem_log, ph74, ph77, qcdmvt, qcdmvtct, tmp_saveparam | sys_json_get | — |
| public.get_list_mother(character varying) | f | — | — | — |
| public.get_list_vattu(character varying, character varying, character varying) | f | ctlsx, dmhosokhuonsp, dmvt, mes_oi_confirm, mes_scheduling_output, mfbom, mfdmkhuon, mflist_station | — | — |
| public.get_manager_confirm(character varying, character varying) | f | sys_dmct, userinfopic | get_userinfopic | — |
| public.get_nvl_cbsx(character varying, character varying, character varying) | f | dmvt, mfbom, mfbom_material, mfbom_material_replace, mflist_station | get_list_vattu | — |
| public.get_nvl_replace(character varying) | f | ctlsxvt, mes_scheduling_output, mfbom_material, mfbom_material_replace, sys_listoptions | — | — |
| public.get_nvl_thu_hoi(character varying, character varying, character varying, character varying) | f | mes_oi_confirm, mes_oi_material, mes_oi_material_prepare, new_oi_cbsx | get_nvl_cbsx | — |
| public.get_operation_code(character varying) | f | mes_scheduling_output, mfbom, mfbom_operation | — | — |
| public.get_options(character varying) | f | sys_options | — | — |
| public.get_other_infotem(text) | f | dmkh, dmvt, intem_log | — | — |
| public.get_stock_by_batch(character varying, character varying, character varying, character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ctkk, dmkho, dmkykk, dmqddvt, dmvitri, dmvt, phkk, start_date | get_stock_from_kk0, inbcchenhlechkiemke, sys_getstartdate | — |
| public.get_stock_from_kk0(json) | f | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmkykk, dmlo, dmqddvt, dmvt, start_date | sys_getstartdate | — |
| public.get_tem_ipqc(character varying) | f | dmhosokhuonsp, mes_oi_dong_thung, mes_scheduling_output | — | — |
| public.get_userinfopic(character varying, character varying) | f | sys_dmct, userinfopic | — | — |
| public.getdata_dmvt(text) | f | dmkh, dmvt, sys_dmtt, sys_listinfo, sys_listoptions, userinfo | sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.getdata_from_pr0(text) | f | dmbp, dmkh, dmmd, ph91, sys_dmmagd, sys_dmtt, sys_listinfo, userinfo | sys_convert_json, sys_getlistrole, sys_json_get, sys_search_dynamic_cols, sys_voucher_where_ct | — |
| public.getdata_from_ycn(text) | f | ctycn, phycn, sys_dmmagd, sys_dmtt, sys_listinfo, userinfo | sys_convert_json, sys_json_get, sys_search_dynamic_cols, sys_voucher_where_ct | — |
| public.getexistsseriintem(character varying) | f | intem_log | — | — |
| public.getexistsseriintemeero(character varying) | f | dmvt, intem_log | — | — |
| public.getexistsseriintemserisp(character varying) | f | intem_serisp_log | — | — |
| public.getexistsseriintemsl(character varying, ud_float, character varying, character varying) | f | intem_log | — | — |
| public.getexistsserirecall(character varying) | f | _nxt, intem_log | — | — |
| public.getinfopallet(character varying) | f | dmvt, intem_log, pallet, palletct | — | — |
| public.getinsertgroup(character varying, character varying, character varying, character varying) | f | reports | charindex | — |
| public.getinsertgroup2(character varying, character varying, character varying, character varying, character varying, character varying, character varying, character varying, character varying) | f | reports | getwordcount, getwordnum | — |
| public.getinsertitemgroup(character varying, character varying, character varying, character varying, character varying, character varying, character varying) | f | reports | — | — |
| public.getitemprice_custom(json) | f | dmbanggia, dmbanggiact, dmkh | sys_getitemprice, sys_getoptions, sys_json_get | — |
| public.getitempricebyngayct(text) | f | dmbanggia, dmbanggiact, dmkh | sys_getoptions, sys_json_get | — |
| public.getlistfromcolumn(character varying) | f | ph64 | — | — |
| public.getlistfromcolumnandtype(character varying) | f | — | — | — |
| public.getlistkeyfromtable(character varying, character varying) | f | — | — | — |
| public.getlistmaterialbom(character varying, character varying, character varying) | f | dmvt, mfbom, mfbom_material | get_list_vattu | — |
| public.getlistmaterialbom_hil(character varying, character varying, character varying) | f | dmvt, mfbom, mfbom_material, mfbom_material_replace | get_list_vattu | — |
| public.getlistmaterialboshot(character varying) | f | dmvt, mes_scheduling_output, mfbom_material | — | — |
| public.getlistmaterialhistory(json) | f | dmvt, mes_oi_bo_shot, mes_oi_confirm, mes_oi_ng_materrial, mes_oi_setup_may, mfbom_material | sys_json_get | — |
| public.getlistmateriallk_v2(character varying) | f | dmloi, dmnndungmay, dmvt, mes_oi_bo_shot, mes_oi_ng_materrial, mes_scheduling_output, mfbom_material | — | — |
| public.getmoldline(character varying) | f | mes_oi_confirm, mes_scheduling_output | — | — |
| public.getng(character varying, character varying, character varying) | f | mes_oi_ng_confirm | — | — |
| public.getnumbershot(character varying) | f | dmhosokhuon, mes_oi_confirm, mes_scheduling_output | — | — |
| public.getpalletctpxa(character varying) | f | palletct | — | — |
| public.getpickinglistdnv(character varying) | f | ct74, ctdnv, phdnv, result_ctdnv | — | — |
| public.getpickinglistdnv(character varying, integer) | f | ct74, ctdnv, phdnv, result_ctdnv | — | — |
| public.getpickinglistpsr_pxb(character varying) | f | cttchh, cttchhct, dmvt, phtchh | — | — |
| public.getpickinglistrq1(character varying) | f | ct66, ct81, ph66 | — | — |
| public.getpickinglistto1(character varying, character varying, character varying) | f | activity_stamps, ct85, ct95, dmvt, ph95, userinfo | — | — |
| public.getpickinglistto2(character varying) | f | ct64, ct66, ct81, ct96, ct96lo, ctkhgh, dmkh, dmvt, ph64, ph66, ph96 | — | — |
| public.getpickinglistto2(character varying, character varying, character varying) | f | activity_stamps_to2, ct64, ct66, ct81, ct96, ct96lo, ctkhgh, dmkh, dmvt, ph64, ph66, ph96, userinfo | — | — |
| public.getpickinglistto2_old(character varying) | f | ct64, ct81, ct96, ct96lo, ctkhgh, ph64, ph96 | getpickinglistto2 | — |
| public.getpickinglistycbtl(character varying, smallint) | f | ct66, ct76, dmvt, ph66 | — | — |
| public.getpickinglistycdt(character varying) | f | ct67, ct77, ctycn, dmvt, ph67, ph77 | — | — |
| public.getpickinglistyckk(character varying) | f | ctkk, dmvt, phkk | — | — |
| public.getpickinglistycn(character varying) | f | ct77, ctycn, dmvt, ph94, phycn | — | — |
| public.getpickinglistycntl(character varying, smallint) | f | ct67, ct77, ct86, dmvt, ph67, ph77 | — | — |
| public.getpickinglistycsx(character varying) | f | ct84, ctdxnvl, dmvt, phdxnvl, sys_dmtt | — | — |
| public.getpickinglistypsr(character varying) | f | cttchh, cttchhct, dmloi, phtchh, sys_dmmagd | — | — |
| public.getslhda(text) | f | ct81, ph81 | sys_json_get | — |
| public.gettenvt(character varying) | f | dmvt | — | — |
| public.gettimefromnumber(ud_float) | f | — | — | — |
| public.getunitsbyuser(character varying) | f | dmdvcs, userinfo | inlist2 | — |
| public.getupdateordere(character varying, character varying, character varying, character varying) | f | — | charindex | — |
| public.getupdateordergroup(character varying, character varying, character varying, character varying, character varying) | f | — | charindex | — |
| public.getvtton(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmlo, dmvt, start_date | sys_getstartdate | — |
| public.getwordcount(character varying) | f | — | charindex | — |
| public.getwordcount(character varying, character varying) | f | — | charindex | — |
| public.getwordnum(character varying, character varying, smallint) | f | — | charindex | — |
| public.getwordnum(character varying, smallint) | f | — | charindex | — |
| public.giahanhsd_get_data(text) | f | cdvt13, dmlo, dmloupdatehsd, dmvt, sys_listoptions | json_get | — |
| public.gin_extract_query_trgm(text, internal, smallint, internal, internal, internal, internal) | f | — | — | — |
| public.gin_extract_value_trgm(text, internal) | f | — | — | — |
| public.gin_trgm_consistent(internal, smallint, text, integer, internal, internal, internal, internal) | f | — | — | — |
| public.gin_trgm_triconsistent(internal, smallint, text, integer, internal, internal, internal) | f | — | — | — |
| public.gl_chuyensodukheuoc(character varying) | f | ct00, dmtk0 | formatnum, inlist, sys_convert_json, sys_getstartdate, sys_json_get | — |
| public.gl_chuyensodutk(character varying) | f | cdkh, cdtk, ct00, dmtk0 | formatnum, inlist, sys_convert_json, sys_getstartdate, sys_json_get | — |
| public.gl_chuyensodutonkho(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmtk0 | formatnum, inlist, inrecalcurrstock, sys_convert_json, sys_getstartdate, sys_json_get | — |
| public.gl_chuyensodutonkho(character varying, character varying, character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmtk0 | formatnum, inlist, inrecalcurrstock, sys_convert_json, sys_getstartdate, sys_json_get | — |
| public.gl_chuyensodutonkho_chuyennamtc() | f | cdbsp, cdbsp_20260430, cdvt, cdvt_20260430, ct70, ct70bsp, dmkho, dmtk0 | inlist, inrecalcurrstock | — |
| public.gl_chuyensoduvuviec(character varying) | f | ct00, dmtk0, dmvv | formatnum, inlist, sys_convert_json, sys_getstartdate, sys_json_get | — |
| public.glcsd_filter(character varying) | f | — | json_get, sys_convert_json | — |
| public.glcsd_func(character varying) | f | — | json_get, sys_convert_json | — |
| public.glcsd_update(character varying) | f | dmcsd | sys_convert_json, sys_json_get | — |
| public.glexecute_run(character varying) | f | — | sys_convert_json, sys_json_get | — |
| public.gtrgm_compress(internal) | f | — | — | — |
| public.gtrgm_consistent(internal, text, smallint, oid, internal) | f | — | — | — |
| public.gtrgm_decompress(internal) | f | — | — | — |
| public.gtrgm_distance(internal, text, smallint, oid, internal) | f | — | — | — |
| public.gtrgm_in(cstring) | f | — | — | — |
| public.gtrgm_options(internal) | f | — | — | — |
| public.gtrgm_out(gtrgm) | f | — | — | — |
| public.gtrgm_penalty(internal, internal, internal) | f | — | — | — |
| public.gtrgm_picksplit(internal, internal) | f | — | — | — |
| public.gtrgm_same(gtrgm, gtrgm, internal) | f | — | — | — |
| public.gtrgm_union(internal, internal) | f | — | — | — |
| public.hda_before_post(character varying) | f | ct81, ctkhgh, ph64, ph81, schema_columns, sys_dmtt, sys_vertdata | — | — |
| public.hda_get_tonlovitri(json) | f | cdvt13, ct70, ct70bsp, ct81, ct96lo, dmkho, ph81 | — | — |
| public.import_cdvt() | f | cdbsp, cdvt, cdvt13, ct70, ct70bsp, dmkho, dmvt | — | — |
| public.import_cdvt(character varying) | f | cdbsp, cdvt, cdvt13, ct70, ct70bsp, dmkho, dmvt | — | — |
| public.import_dmfc(json) | f | dmvt, sys_listoptions, tmp_saveparam | my_to_timestamp, pivotquery, sys_json_get, translate_error | — |
| public.import_dmhosokhuon(json) | f | dmhosokhuon, dmhosokhuonsp, dmvt, mfdmkhuon, schema_columns, sys_excel_config, tmp_saveparam | json_get | — |
| public.import_dmlo(json) | f | dmlo, dmvt | json_get | — |
| public.import_iqc(json) | f | qcdmdvdl, sys_listoptions | json_get | — |
| public.import_mfbombop(json) | f | dmhosokhuon, dmvt, mfbom, mfbom_material, mfbom_operation, mfbom_step, mfbom_step_material, mflist_operation, mflist_step, schema_columns, sys_excel_config, sys_languages, tmp_saveparam | json_get | — |
| public.import_pqc(json) | f | qcdmdvdl, sys_listoptions | json_get | — |
| public.import_productlinecapa(json) | f | dmhosokhuon, dmhosokhuonsp, dmvt, mfdmkhuon, mflist_line, mflist_line_station_machine, sys_excel_config | json_get | — |
| public.import_psr(json) | f | cttchhct, dmkho, dmlo, dmvt, intem_log, phtchh | json_get | — |
| public.importlistso1(json) | f | cdvt13, ct64, ctkhgh, ctlo, dmkh, dmtt, ph64, record_format, sys_dmsoct, sys_dmtt, sys_languages_data, sys_voucher_numberformat | json_get, post_so1, sys_convert_json, sys_get_so_ct, sys_get_stt_rec, sys_getitemprice | — |
| public.importlistso1_test(json) | f | cdvt13, ct64, ctkhgh, ctlo, dmkh, dmtt, ph64, record_format, sys_dmsoct, sys_dmtt, sys_languages_data, sys_voucher_numberformat | json_get, sys_convert_json, sys_get_so_ct, sys_get_stt_rec | — |
| public.importlistsq1(character varying) | f | cdvt13, ct61, ct61tg, ct96, ctkhgh, ctlo, dmbanggiact, dmkh, dmnt, dmqddvt, dmvt, ph61, ph96, record_format, sys_dmsoct, sys_dmtt, sys_voucher_numberformat | json_get, sys_convert_json, sys_get_so_ct, sys_get_stt_rec, test_importlistto | — |
| public.importlistsq1_old(character varying) | f | cdvt13, ct61, ct61tg, ct96, ctkhgh, ctlo, dmbanggiact, dmkh, dmqddvt, ph61, ph96, record_format, sys_dmsoct, sys_dmtt, sys_voucher_numberformat | json_get, sys_convert_json, sys_get_so_ct, sys_get_stt_rec, test_importlistto | — |
| public.importlistto2(character varying) | f | cdvt13, ct64, ct96, ctkhgh, ctlo, dmkh, dmqddvt, dmvt, ph64, ph96, record_format, sys_dmsoct, sys_dmtt, sys_languages_data, sys_voucher_numberformat, tmp_saveparam | json_get, sys_convert_json, sys_get_so_ct, sys_get_stt_rec, test_importlistto | — |
| public.inbcchenhlechkho_tem(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmlo, dmnhvt, dmvt, intem_log, start_date | convert_json, inbctontheokho, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbcchenhlechkiemke(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ctkk, dmkho, dmkykk, dmvt, phkk, start_date, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbcchenhlechkiemke2(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ctkk, dmkho, dmkykk, dmvitri, dmvt, phkk, start_date, start_date1, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbcchenhlechkiemke_test(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ctkk, dmkho, dmkykk, dmvitri, dmvt, phkk, start_date, sys_languages_data | convert_json, inbcchenhlechkiemke, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbcgoiylayhang(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ct96, ct96lo, dmkho, dmlo, dmvt, ph96, start_date | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbchangdachithi(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ct96, ct96lo, dmkho, dmlo, dmvt, ph96, start_date | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbckstonkholo(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmlo, dmvt, start_date, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbcnknxt(character varying) | f | cdvt, ct70, dmkh, dmvt, ph74, ph84, start_date, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_getstartdate, sys_json_to_wherequery, sys_where_search | — |
| public.inbcserialkiemke(character varying) | f | ct70bsp, ctkkcarton, dmvt, phkk, sys_languages_data | convert_json, json_get, sys_getrolerecord | — |
| public.inbcthnxt(character varying) | f | cdvt, ct70, ct84, dmkho, dmvt, ph85, start_date, sys_languages_data, sys_listoptions | convert_json, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord, sys_getstartdate | — |
| public.inbcthnxt_ct(character varying) | f | cdvt, ct70, dmct, dmkh, dmkho, dmloainx, dmtk0, dmvt, ph74, ph84, ph85, start_date, sys_dmmagd, sys_languages_data, sys_options | convert_json, formatnum, json_get, sys_getrolerecord, sys_getstartdate, sys_search_dynamic_cols | — |
| public.inbcthnxt_kk(character varying) | f | cdvt, ct70, ct74, dmkho, dmvt, ph85, start_date, sys_languages_data, sys_listoptions | convert_json, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord, sys_getstartdate | — |
| public.inbcthuvienvt(character varying) | f | dmnhthuoctinhvt, dmthuoctinhvt, dmvt, dmvtthuoctinh, dmvtthuoctinhct | convert_json, json_get | — |
| public.inbctinhtrangkhovitri(character varying) | f | dmday, dmvitri | convert_json, json_get | — |
| public.inbctktheotttem(character varying) | f | dmvt, intem_log, sys_gridconfig, sys_listoptions | convert_json, formatnum, json_get | — |
| public.inbctonkho(character varying) | f | cdvt, ct70, dmkho, dmnhvt, dmvt, start_date, sys_languages_data, sys_listoptions | convert_json, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord, sys_getstartdate | — |
| public.inbctonkhotheochithi(character varying) | f | cdvt, ct70, ct96, dmkho, dmvt, ph96, start_date, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate, sys_pivot_return_json | — |
| public.inbctonkhotheosokhuon(character varying) | f | dmkho, dmlo, dmvitri, dmvt, intem_log, start_date | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctonlotheokho(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ct96, ct96lo, ctlo, dmkho, dmlo, dmvt, ph96, start_date, sys_dmct | convert_json, json_get, sys_getrolerecord, sys_getstartdate, test_inbctonlotheokho | — |
| public.inbctonlotheovitri(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ctkk, dmkh, dmkho, dmlo, dmnhvt, dmvitri, dmvt, start_date, sys_dmtt | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctonlotheovitri_tem(character varying) | f | data_intem, dmkh, dmlo, dmnhvt, dmvitri, dmvt, start_date, sys_dmtt | convert_json, inbctonlotheovitri, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctonlotheovitridemo(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmkh, dmlo, dmnhvt, dmvitri, dmvt, start_date, sys_dmtt | convert_json, inbctonlotheovitri, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctonlotheovitridemo_notlo(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmkh, dmkho, dmlo, dmnhvt, dmvitri, dmvt, start_date, sys_dmtt | convert_json, inbctonlotheovitri, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctonlotheovitridemo_test(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmkh, dmkho, dmlo, dmnhvt, dmvitri, dmvt, start_date, sys_dmtt | convert_json, inbctonlotheovitri, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctonlotheovtkho(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ct96, ct96lo, ctlo, dmkh, dmkho, dmlo, dmvitri, dmvt, ph96, start_date, sys_dmct | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctontheokho(character varying) | f | cdvt, ct70, dmkho, dmnhvt, dmvt, start_date, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctontheokho_hatest(character varying) | f | cdvt, ct70, dmkho, dmnhvt, dmvt, start_date, sys_languages_data | convert_json, formatnum, inbctontheokho, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctontheokho_tem(character varying) | f | data_intem, dmkho, dmnhvt, dmvt, start_date, sys_languages_data | convert_json, inbctontheokho, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctontheolo(character varying) | f | cdbsp, ct70, ct70bsp, dmlo, dmvt, ph85, start_date, sys_dmtt, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctontheolo_ct(character varying) | f | cdbsp, ct70, ct70bsp, dmkh, dmvt, ph85, start_date, sys_languages_data, sys_options | convert_json, formatnum, json_get, sys_getrolerecord, sys_getstartdate, sys_search_dynamic_cols | — |
| public.inbctontheolo_test(character varying) | f | cdbsp, ct70, ct70bsp, dmlo, dmvt, start_date, sys_dmtt, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctontheomachuan(character varying) | f | cdbsp, ct70, ct70bsp, dmvt, start_date, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctontheomachuan_ct(character varying) | f | cdbsp, ct70, ct70bsp, dmkh, dmloainx, dmvt, ph74, ph84, start_date, sys_dmmagd, sys_languages_data, sys_options, tmp_saveparam | convert_json, formatnum, inbctontheolo_ct, json_get, sys_getrolerecord, sys_getstartdate, sys_search_dynamic_cols | — |
| public.inbctontheoseri(character varying) | f | cdbsp, ct70, ct70bsp, dmkho, dmsoseri, dmvt, start_date, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctontheoserial_ct(character varying) | f | cdbsp, ct70, ct70bsp, dmkh, dmkho, dmsoseri, dmvt, start_date, sys_languages_data, sys_options | convert_json, formatnum, json_get, sys_getrolerecord, sys_getstartdate, sys_search_dynamic_cols | — |
| public.inbctontheothoigian(character varying) | f | cdvt, ct70, dmvt, start_date, sys_languages_data, sys_listoptions | convert_json, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord, sys_getstartdate | — |
| public.inbctontheovitri(character varying) | f | cdbsp, ct70, ct70bsp, dmkho, dmvitri, dmvt, start_date, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbctontheovitri_ct(character varying) | f | cdbsp, ct70, ct70bsp, dmkh, dmvt, start_date, sys_languages_data, sys_options | convert_json, formatnum, json_get, sys_getrolerecord, sys_getstartdate, sys_search_dynamic_cols | — |
| public.inbctonvitri_ct(character varying) | f | cdbsp, ct70, ct70bsp, dmkh, dmvt, start_date, sys_languages_data, sys_options | convert_json, formatnum, inbctontheovitri_ct, json_get, sys_getrolerecord, sys_getstartdate, sys_search_dynamic_cols | — |
| public.inbctuoihangtonkho(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmvt, start_date, sys_languages_data, sys_listoptions | convert_json, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord, sys_getstartdate | — |
| public.inbctuoithotheolo(character varying) | f | cdbsp, ct70bsp, dmlo, dmvt, start_date | convert_json, is_date, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbcvitrikhotrong(character varying) | f | cdbsp, ct70bsp, dmvitri, start_date | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inbkkiemke(character varying) | f | ctkk, dmkykk, dmvt, phkk, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.inbknhap_xuatdc(character varying) | f | ct70, ct70bsp, ct85, ctlo, dmkh, dmvt, ph85, sys_dmmagd, sys_gridconfig, sys_languages_data, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.inbknhap_xuatkho(character varying) | f | ct70, ct74, ct84, ct85, ctdnv, ctdxnvl, dmbp, dmcdgt, dmcp, dmkh, dmvt, dmvv, ph74, ph84, ph85, phdnv, sys_dmct, sys_dmmagd, sys_gridconfig, sys_languages_data, sys_listoptions, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.inbknhap_xuatkho_old(character varying) | f | ct70, dmbp, dmcp, dmkh, dmkho, dmvt, dmvv, sys_dmct, sys_gridconfig, sys_languages_data | convert_json, formatnum, inbknhap_xuatkho, json_get, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.inbknhapxuattheolo(character varying) | f | ct70, ct70bsp, ct74, ct77, ct84, ct85, ctdnv, ctdxnvl, dmbp, dmkh, dmloainx, dmvt, ph74, ph84, ph85, ph88, sys_dmct, sys_dmmagd, sys_gridconfig, sys_languages_data, tmp_saveparam, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.inbknknxt(character varying) | f | cdvt, ct70, dmkh, dmkho, dmvt, ph74, ph84, start_date, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_getstartdate, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.inbktttemthung(character varying) | f | intem_log, mes_oi_material, palletct, sys_dmtt, sys_listoptions, userinfo | formatnum, intval, json_get, sys_convert_json, sys_json_get | — |
| public.ingetlist_vattutonkho(character varying) | f | cdvt, ct70, dmkho, dmkykk, dmvt | convert_json, inlist2, json_get | — |
| public.ingetlist_vattutonlo(character varying) | f | dmkho, dmkykk, dmvt | convert_json, inlist2, json_get | — |
| public.ingetlist_vattutonseri(character varying) | f | cdbsp, ct70bsp, dmkho, dmkykk, dmvt | convert_json, inlist2, json_get | — |
| public.inlist(character varying, character varying) | f | — | — | — |
| public.inlist(character varying, character varying, integer) | f | — | — | — |
| public.inlist2(character varying, character varying) | f | — | — | — |
| public.inlist3(character varying, character varying) | f | — | — | — |
| public.inrecalcurrstock(character varying) | f | cdbsp, cdvt, cdvt13, ct70, ct70bsp, dmkho, dmvt, start_date | post_pnd | — |
| public.inrecalcurrstock(json) | f | cdbsp, cdvt, cdvt13, ct70, ct70bsp, dmkho, dmvt, start_date | json_get, sys_getstartdate | — |
| public.inrecalcurrstock_all() | f | cdvt | inrecalcurrstock | — |
| public.inrecalcurrstock_old(json) | f | cdbsp, cdvt, cdvt13, ct70, ct70bsp, dmkho, dmvt, start_date | json_get, sys_getstartdate | — |
| public.inrecalcurrstock_pnd(json) | f | cdbsp, cdvt, cdvt13, ct70, ct70bsp, dmkho, dmvt, start_date | json_get, post_pnd, sys_getstartdate | — |
| public.inrecalcurrstock_v2(json) | f | cdbsp, cdvt, cdvt13, ct70, ct70bsp, dmkho, dmvt, start_date | json_get, post_pnd, sys_getstartdate | — |
| public.ins_where(character varying) | f | ct70, dmkh, dmkho, dmtk0, dmvt, dmvv, sys_dmct | — | — |
| public.insert_activity_stamps(character varying) | f | activity_stamps, palletct, sys_dmct, sys_dmmagd | — | — |
| public.insert_activity_stamps2(character varying) | f | activity_stamps, palletct, sys_dmct, sys_dmmagd | — | — |
| public.insert_history_bom_change(text, smallint) | f | history_bom_change, userinfo | — | — |
| public.insert_into_lockdatauser(character varying, character varying) | f | sys_lockdatauser | inlist2 | — |
| public.insertactivitystamps(character varying) | f | — | insert_activity_stamps, json_get | — |
| public.inserteditwo2(json, ud_smallint, ud_ma) | f | phlsx | json_get | — |
| public.inserttemnotexists(character varying, smallint) | f | _id_tem, intem_log, sys_options | — | — |
| public.insertwo2(json, ud_smallint, ud_ma) | f | cdvt13, ctlsx, ctlsxqt, ctlsxvt, dmhosokhuonsp, dmvt, mes_scheduling, mes_scheduling_output, mfbom, mfbom_material, mfbom_operation, phlsx, start_date, sys_listoptions, temp_bom_nvl | json_get, sys_getnewvoucher, sys_getstartdate | — |
| public.insertwo2_check_khuon(json) | f | dmhosokhuonsp, dmvt, mfbom, mfbom_material, mflist_line_station_machine, mflist_machine, start_date, sys_listoptions | json_get, sys_getstartdate | — |
| public.inso1(character varying) | f | dmkho, dmvt, sys_languages_data | bgitem, convert_json, editem, ins_where, json_get | — |
| public.intem_log_update_status(json) | f | intem_log | — | — |
| public.intemariston_create(date, character varying, integer, integer) | f | _stt, dmkh, dmvt, intem_ariston, intem_aristonlog, intem_serisp_log, intemeero | — | — |
| public.intemeero_create(date, character varying, character varying, character varying, character varying, integer, integer) | f | _stt, dmvt, intem_serisp_log, intemeero, intemeerolog | — | — |
| public.intemeero_create(date, character varying, character varying, character varying, character varying, integer, integer, integer) | f | _stt, dmvt, intem_serisp_log, intemeero, intemeerolog | — | — |
| public.intemeero_create(date, character varying, character varying, character varying, character varying, integer, integer, ud_smallint) | f | _stt, dmvt, intem_serisp_log, intemeero, intemeerolog | — | — |
| public.intemeero_create_test(date, character varying, character varying, character varying, character varying, integer, integer, ud_smallint) | f | _stt, dmvt, intem_serisp_log, intemeero, intemeerolog | — | — |
| public.intemeero_data(text) | f | intem_log, mes_oi_dong_thung1, palletct, sys_dmtt, sys_listinfo, userinfo | json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.intemkhuon(character varying) | f | dmvt, intem_log, intemeero, sys_options | json_get | — |
| public.intemlaymau(character varying) | f | ctkk, dmvt, dmvt_intem, intem_mau, sys_options | json_get | — |
| public.intemlog_data(text) | f | ct70, intem_log, mes_oi_material, palletct, sys_dmtt, sys_listinfo, sys_listoptions, tmp_saveparam, userinfo | intval, json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.intemlog_update(character varying) | f | intem_log | check_status_pallet | — |
| public.intemlog_update(character varying, ud_smallint) | f | intem_log | — | — |
| public.intemmatrix_create(date, character varying, character varying, character varying, character varying, integer, integer, integer) | f | dmvt, intem_serisp_log, intemeero, intemeerolog, intemmatrix, intemmatrixlog, tmp_saveparam | — | — |
| public.intemnvl(character varying) | f | ctkk, dmkh, dmvt, dmvt_intem, intem_log, sys_options | json_get | — |
| public.intemnvl(character varying, boolean) | f | ctkk, dmkh, dmvt, dmvt_intem, sys_options | — | — |
| public.intemnvl_old(character varying) | f | ctkk, dmkh, dmvt, dmvt_intem, intem_log, sys_options | intemnvl, json_get | — |
| public.intemnvl_pnd(character varying) | f | ctkk, dmkh, dmqddvt, dmvt, dmvt_intem, intem_log, sys_options, tmp_saveparam | json_get | — |
| public.intempallet(character varying) | f | ctkk, dmvt, pallet, palletct | — | — |
| public.intemqrcode(character varying) | f | ctkk, dmkh, dmvt, sys_options | — | — |
| public.intemqrcode2(character varying) | f | dmkh | intemqrcode | — |
| public.intemqrcode_pallet(character varying) | f | ctkk, dmkh, dmqddvt, dmvt, pallet, sys_options | — | — |
| public.intemtk(character varying) | f | ctkk, dmkh, dmvt, dmvt_intem, intem_log, sys_options, sys_reports | json_get, vn_unaccent | — |
| public.intemtp(character varying) | f | ctkk, dmkh, dmvt, dmvt_intem, intem_log, sys_options, sys_reports | json_get, vn_unaccent | — |
| public.intemtron(character varying) | f | ctkk, ctqltdgct, ctqltnvl, dmkh, dmlo, dmvt, intem_log, phqlt, sys_options | — | — |
| public.intemtron_test(character varying) | f | ctkk, ctqltdgct, ctqltnvl, dmkh, dmlo, dmvt, intem_log, phqlt, sys_options | — | — |
| public.inthekho_soctvattu(character varying) | f | cdvt, ct70, dmct, dmkh, dmkho, dmloainx, dmtk0, dmvt, dmvv, ph74, ph81, ph84, ph85, start_date, sys_dmmagd, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.inthnhap(character varying) | f | ct70, dmkho, dmvt, sys_languages_data | convert_json, json_get, sys_getrolerecord | — |
| public.inthxuat(character varying) | f | ct70, dmkho, dmvt, sys_languages_data, tmp_saveparam | convert_json, json_get, sys_getrolerecord | — |
| public.intonkhotucthoi(character varying) | f | cdbsp, cdvt, cdvt13, ct70, ct70bsp, dmkho, dmvt | sys_convert_json, sys_getstartdate, sys_json_get | — |
| public.intval(character varying) | f | — | — | — |
| public.iot_convert_json(character varying, text) | f | — | — | — |
| public.iot_convert_json2(character varying, character varying, text) | f | — | — | — |
| public.iot_hub_getconfig_rd_nonbranch(text) | f | iot_device, iot_device_protocol_param, iot_device_protocol_tag, sys_devicetokens, userinfo | sys_convert_json | — |
| public.iot_save_data_rd(character varying, character varying, text) | f | iot_data_check, iot_data_environment, iot_data_production, iot_data_production_realtime, iot_data_state_device, iot_data_state_machine_realtime_v2, iot_data_state_machine_v2, iot_device, mflist_line, mflist_line_station_machine | iot_convert_json2 | — |
| public.iothub_check_data_diff_logtime(ud_ma, timestamp without time zone, timestamp without time zone) | f | iot_data_production | — | — |
| public.iothub_check_data_production(ud_ma, timestamp without time zone, timestamp without time zone) | f | iot_data_production | — | — |
| public.is_date(character varying) | f | — | — | — |
| public.job_schedule_delete_khsx(json) | f | mfkhsx_bom, mfkhsx_bom_nhua_tron, mfkhsx_bom_vat_tu_phu, mfkhsx_linh_kien, mfkhsx_ngay_thieu_hang, mfkhsx_ngay_thieu_tp_btp, mfkhsx_nhua, mfkhsx_nhua_thay_the, mfkhsx_po_fc, mfkhsx_po_fc_btp, mfkhsx_po_nhua_pending, mfkhsx_po_pending_linhkien, mfkhsx_thongtin_khuon, mfkhsx_ton_kho_ng, mfkhsx_ton_kho_ok, mfkhsx_ton_linhkien, mfkhsx_ton_linhkien_tai_may, mfkhsx_ton_linhkien_theokho, mfkhsx_ton_nhua, mfkhsx_ton_nhua_tai_may, mfkhsx_ton_nhua_theokho, mfkhsx_ton_nhua_yc | — | — |
| public.job_schedule_fixpost(json) | f | ct00, ct70, ct71, ph71, sys_dmct, sys_dmtt | post_pna, sys_json_get | — |
| public.job_schedule_log_change_storage(json) | f | table_size_history | dblink | dblink |
| public.job_schedule_transfer_stock(json) | f | — | glcsd_update, glexecute_run, sys_json_get | — |
| public.json_get(json, character varying) | f | — | — | — |
| public.json_object_delete_keys(json, text[]) | f | — | — | — |
| public.ketthuc_khuon(character varying) | f | mes_oi_van_hanh_khuon, new_oi_cbsx | sys_convert_json | — |
| public.kk0_getvattu_tonkho(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmkykk, dmvt, start_date | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.kk1_getvattu_tonkho(text) | f | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmkykk, dmqddvt, dmvt, start_date | convert_json, sys_formatnum, sys_getstartdate, sys_json_get, sys_search_dynamic_cols | — |
| public.listpxberror(date, date) | f | intem_log, ph85 | dblink, sys_dblink_connect | dblink |
| public.lk_dmchitieu_function(text) | f | dmdungcudo, qcdmchitieu, qcdmdvdl, sys_listoptions, userinfo | json_get, sys_convert_json, sys_formatnum, sys_json_get | — |
| public.log_ddl() | f | ddl_log | — | — |
| public.lookup_batch_chithilo(text) | f | cdvt13, ct70bsp, ct81, ct96lo, dmkho, dmlo, dmvt, ph81, sys_batchserial_config, sys_dmct | inlist2, sys_convert_json, sys_formatnum, sys_json_get, sys_lookup_batch | — |
| public.lookup_bom_material(text) | f | dmvt | sys_convert_json, sys_json_get, sys_search_dynamic_cols, sys_where_search_advance | — |
| public.lookup_dmkho_report(text) | f | dmkho, userinfo | sys_convert_json, sys_json_get, sys_search_dynamic_cols, sys_where_search_advance | — |
| public.lookup_dmkhuon_cavity(text) | f | dmhosokhuon, dmhosokhuonsp, dmmayduc, mfdmkhuon, mflist_operation | sys_convert_json, sys_json_get | — |
| public.lookup_dmkhuon_dk(text) | f | dmhosokhuon, dmhosokhuonsp, dmmayduc, dmvt, mfdmkhuon, mflist_operation | sys_convert_json, sys_json_get | — |
| public.lookup_dmlo_report(text) | f | dmlo | sys_convert_json, sys_json_get, sys_search_dynamic_cols, sys_where_search_advance | — |
| public.lookup_dmloi_qcc(text) | f | ctqcc, dmloi, phqcc | json_get, sys_convert_json, sys_json_get | — |
| public.lookup_dmthung(text) | f | dmkh, dmkho, dmqddvt, dmvt, dmvt_intem, dmvtqcdg, tmp_params, userinfo | sys_convert_json, sys_json_get, sys_search_dynamic_cols, sys_where_search_advance | — |
| public.lookup_lo_distinct(text) | f | dmlo, userinfo | sys_convert_json, sys_json_get, sys_search_dynamic_cols, sys_where_search_advance | — |
| public.lookup_mflist_line_machine(text) | f | mflist_line, mflist_line_station_machine, mflist_operation | json_get, sys_convert_json, sys_json_get | — |
| public.lookup_phien_ban(text) | f | dmdieukienep, dmhosokhuonsp | sys_convert_json, sys_json_get | — |
| public.lookup_phieu_xuat_hang(text) | f | ct81, ph81 | sys_convert_json, sys_json_get | — |
| public.lookup_soct_bg0(text) | f | dmkh, phbgncc | formatnum, json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.lookup_soct_oi_confirm(text) | f | mes_oi_confirm | formatnum, inlist, json_get, lookup_soct_to2, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.lookup_soct_report(text) | f | dmkh | formatnum, json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols, sys_where_search_advance | — |
| public.lookup_soct_to2(text) | f | dmkh, ph96 | formatnum, json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.lookup_sowo(text) | f | mes_scheduling_output, userinfo | json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols, sys_where_search_advance | — |
| public.mergeboxdeleteactivitystamps(json) | f | activity_stamps | — | — |
| public.mes_bctruyxuat(text) | f | ct81tem, dmvt, intem_carton_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_dong_thung_eero, mes_oi_material | sys_convert_json, sys_json_get | — |
| public.mes_getscheduling_ouput(text) | f | dmvt, mes_scheduling, mes_scheduling_output, mfdmkhuon, mflist_line, mflist_product_line_ct2 | — | — |
| public.mes_getsparamscheduling(text) | f | dmca, mflist_capa_line_daily_detail, mflist_line, mflist_line_station, mflist_product_line_ct2, phlsx | sys_convert_json, sys_json_get | — |
| public.mes_insert_dt1(character varying, ud_smallint, ud_ma) | f | intem_log, mes_oi_confirm, mes_oi_dong_thung1, mes_scheduling_output, mfbom, mfbom_operation, mfbom_step, userinfo | — | — |
| public.mes_insert_nv_dung_may(character varying, ud_ma) | f | mes_oi_confirm, mes_oi_nv_dung_may, new_oi_cbsx | — | — |
| public.mes_insert_pnd(character varying, ud_smallint, ud_ma) | f | activity_stamps, ct74, ctlo, dmvt, intem_log, mes_oi_confirm, mflist_line_station, ph74 | post_pnd, sys_getnewvoucher, sys_getstockautovoucher | — |
| public.mes_insert_pnd_no_seri(character varying, ud_smallint, ud_ma) | f | activity_stamps, ct74, ctlo, ctlsx, dmvt, intem_log, mes_oi_confirm, mes_oi_material, mflist_line_station, ph74 | post_pnd, sys_getnewvoucher, sys_getstockautovoucher, sys_try_solve_duplicate_vouchers_number | — |
| public.mes_insert_pnd_no_seri_hil(character varying, ud_smallint, ud_ma) | f | activity_stamps, cdbsp, ct70bsp, ct74, ct84, ctlo, ctlo_check_hil, ctlsx, dmkho, dmlo, dmvt, intem_log, mes_oi_confirm, mes_oi_material, mfbom, mfbom_material, mflist_line_station, ph74, ph84, start_date | post_pnd, post_pxa, saveaddpxa_nvl, sys_get_stt_rec, sys_getnewvoucher, sys_getstartdate, sys_getstockautovoucher, sys_try_solve_duplicate_vouchers_number | — |
| public.mes_insert_pnd_no_seri_hil_v2(character varying, ud_smallint, ud_ma) | f | activity_stamps, cdbsp, cdvt13, ct70bsp, ct74, ct84, ctlo, ctlo_check_hil, ctlsx, dmkho, dmlo, dmvt, intem_log, mes_oi_confirm, mes_oi_material, mes_scheduling_output, mfbom, mfbom_material, mfbom_material_replace, mflist_line_station, ph74, ph84, start_date, tmp_saveparam | post_pnd, post_pxa, saveaddpxa_nvl, sys_get_stt_rec, sys_getnewvoucher, sys_getstartdate, sys_getstockautovoucher, sys_try_solve_duplicate_vouchers_number | — |
| public.mes_insert_pnd_no_seri_hil_v2_check(character varying, ud_smallint, ud_ma) | f | activity_stamps, cdbsp, cdvt13, ct70bsp, ct74, ct84, ctlo, ctlo_check_hil, ctlsx, dmkho, dmlo, dmvt, intem_log, mes_oi_confirm, mes_oi_material, mes_scheduling_output, mfbom, mfbom_material, mfbom_material_replace, mflist_line_station, ph74, ph84, start_date, tmp_saveparam | post_pnd, post_pxa, saveaddpxa_nvl, sys_get_stt_rec, sys_getnewvoucher, sys_getstartdate, sys_getstockautovoucher, sys_try_solve_duplicate_vouchers_number | — |
| public.mes_insert_pnd_no_seri_test(character varying, ud_smallint, ud_ma) | f | ct74, ctlo, dmvt, intem_log, mes_oi_confirm, mflist_line_station, ph74 | post_pnd, sys_getnewvoucher, sys_getstockautovoucher | — |
| public.mes_insert_pnd_test(character varying, ud_smallint, ud_ma) | f | ct74, dmvt, mes_oi_confirm, mflist_line_station, ph74 | sys_getnewvoucher, sys_getstockautovoucher | — |
| public.mes_keep_material(character varying) | f | mes_oi_material | — | — |
| public.mes_list_work_order(character varying) | f | dmvt, mes_oi_confirm, mes_scheduling, mes_scheduling_output, sys_dmtt | formatnum, json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.mes_ng_insert(character varying) | f | mes_oi_ng_confirm | — | — |
| public.mes_ng_insert_hil(character varying) | f | cdbsp, ct70bsp, ct84, ctlo, dmkho, dmlo, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_ng_confirm, mfbom, mfbom_material, mflist_line_station, ph84, start_date | post_pxa, saveaddpxa_nvl, sys_get_stt_rec, sys_getstartdate | — |
| public.mes_ng_insert_hil(character varying, ud_smallint) | f | cdbsp, ct70bsp, ct84, ctlo, dmkho, dmlo, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_ng_confirm, mfbom, mfbom_material, mflist_line_station, ph84, start_date | post_pxa, saveaddpxa_nvl, sys_get_stt_rec, sys_getstartdate | — |
| public.mes_ng_insert_hil_v2(character varying, ud_smallint) | f | cdbsp, cdvt13, ct70bsp, ct84, ctlo, dmkho, dmlo, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_ng_confirm, mes_scheduling_output, mfbom, mfbom_material, mfbom_material_replace, mflist_line_station, ph84, start_date, tmp_saveparam | post_pxa, saveaddpxa_nvl, sys_get_stt_rec, sys_getstartdate | — |
| public.mes_oi_check_transfer_material() | f | mes_oi_confirm, mes_oi_material_prepare | — | — |
| public.mes_oi_check_transfer_material(character varying, character varying) | f | _bom_code, mes_oi_confirm, mes_oi_material, mes_oi_material_prepare, mes_scheduling_output, mfbom_material_replace | get_nvl_replace | — |
| public.mes_oi_current(text) | f | dmvt, mes_oi_confirm, mes_oi_inbound, mes_scheduling_output | json_get, sys_convert_json, sys_get_stt_rec | — |
| public.mes_oi_get_actual_material(character varying) | f | mes_oi_material | — | — |
| public.mes_oi_get_actual_material(character varying, character varying) | f | — | — | — |
| public.mes_oi_get_all_material(character varying) | f | dmvt, mes_oi_confirm, mes_oi_material, mes_oi_material_prepare, mes_scheduling_output, mfbom_material, mfbom_material_replace | — | — |
| public.mes_oi_get_all_material2(character varying) | f | mes_oi_material, mes_oi_material_prepare | — | — |
| public.mes_oi_get_remain(character varying) | f | dmvt, mes_oi_material | — | — |
| public.mes_oi_get_remain2(character varying) | f | dmvt, mes_oi_material | — | — |
| public.mes_oi_get_station_info(text) | f | mes_oi_version, mflist_line, mflist_line_station, mflist_line_station_account, mflist_line_station_machine, mflist_station, mflist_step, userinfo | json_get, sys_convert_json | — |
| public.mes_oi_save_end_new(json) | f | dmhosokhuon, dmvt, intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_machine, mes_oi_material, mes_oi_ng_materrial, mes_oi_nv_dung_may, mes_scheduling_output, mfbom, mfbom_material, mflist_line_station, ph74 | getlistmaterialbom, json_get, mes_oi_get_all_material2, sys_get_stt_rec, sys_json_get | — |
| public.mes_oi_save_end_new_hil(json) | f | dmhosokhuon, dmvt, intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_machine, mes_oi_material, mes_oi_ng_materrial, mes_oi_nv_dung_may, mes_scheduling_output, mfbom_material, mflist_line_station, ph74 | getlistmaterialbom, json_get, mes_oi_get_all_material2, sys_get_stt_rec, sys_json_get | — |
| public.mes_oi_save_end_new_hil_v2(json) | f | ctlo, dmhosokhuon, dmvt, intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_machine, mes_oi_material, mes_oi_ng_materrial, mes_oi_nv_dung_may, mes_scheduling_output, mfbom_material, mflist_line_station, ph74, ph84 | getlistmaterialbom, json_get, mes_oi_get_all_material2, sys_get_stt_rec, sys_json_get | — |
| public.mes_oi_setup_may(text) | f | mes_oi_setup_may, mes_oi_setup_may_pause | sys_get_stt_rec | — |
| public.mes_oi_setup_may_v2(text) | f | mes_oi_setup_may, mes_oi_setup_may_pause | sys_get_stt_rec | — |
| public.mes_oi_transfer_material(character varying, character varying) | f | mes_oi_confirm, mes_oi_material, mes_oi_material_prepare, mes_oi_note, mes_oi_prepare_note, mfbom, mfbom_material | get_nvl_cbsx, get_nvl_replace, sys_get_stt_rec | — |
| public.mes_oi_transfer_material_check(character varying, character varying) | f | mes_oi_confirm, mes_oi_material, mes_oi_material_prepare, mes_oi_note, mes_oi_prepare_note, mfbom, mfbom_material | get_nvl_cbsx, get_nvl_replace, sys_get_stt_rec | — |
| public.mes_oi_update(character varying, character varying) | f | dmvt, mes_oi_confirm, mes_oi_material, mes_oi_ng_materrial, mfbom, mfbom_material | sys_get_stt_rec | — |
| public.mes_oi_workorder(text) | f | ctlsx, dmvt, mes_oi_confirm, mes_scheduling_output, mfbom, mfbom_operation, mfbom_step, mfdmkhuon, mflist_line_station_account_lqc, mflist_step, new_oi_cbsx, phlsx, sys_dmtt, sys_languages | json_get, mes_oi_get_station_info, sys_convert_json, sys_get_stt_rec | — |
| public.mes_retrieve_material(character varying) | f | intem_log, mflist_line_station | — | — |
| public.mes_retrieve_material_update(character varying) | f | mes_oi_material | — | — |
| public.mes_save_material(character varying, ud_smallint, ud_ma, ud_smallint) | f | intem_log, mes_oi_confirm | — | — |
| public.mesbcdangkyngbyidoi(character varying) | f | ctlsx, dmkh, dmloi, dmvt, mes_oi_confirm, mes_oi_ng_confirm, mflist_step, sys_gridconfig | formatnum, json_get, sys_convert_json, sys_getrolerecord, sys_json_get, sys_json_to_wherequery, sys_where_search | — |
| public.mesbcdangkyngbyidoict(character varying) | f | dmkh, dmloi, dmnhloi, dmvt, mes_oi_ng_confirm, mflist_operation, mflist_step | convert_json, json_get, mesbkdangkyngct, sys_search_dynamic_cols | — |
| public.mesbckqvhplv(character varying) | f | ctlsx, dmhosokhuon, dmhosokhuonsp, dmvt, mes_oi_add_quantity, mes_oi_confirm, mes_oi_ng_materrial, mes_oi_note, mes_oi_setup_may, mes_oi_stop_line, mes_scheduling_output, mflist_line, ph74, phlsx, sys_gridconfig | json_get, sys_convert_json, sys_json_to_wherequery, sys_search_dynamic_cols | — |
| public.mesbcnsvh(character varying) | f | dmkh, mes_oi_confirm, mes_oi_nv_dung_may, mflist_line, new_oi_cbsx, sys_gridconfig, userinfo | formatnum, get_operation_code, json_get, sys_convert_json, sys_json_to_wherequery | — |
| public.mesbcoee(character varying) | f | dmhosokhuonsp, mes_oi_allocation_stop_line, mes_oi_bo_shot, mes_oi_confirm, mes_oi_dong_thung, mes_oi_ng_confirm, mes_oi_stop_line, mes_scheduling_output, mflist_line, new_oi_cbsx, new_oi_cbsxct, sys_options | json_get, sys_convert_json | — |
| public.mesbcoee_old(character varying) | f | dmhosokhuon, mes_oi_allocation_stop_line, mes_oi_bo_shot, mes_oi_confirm, mes_oi_dong_thung, mes_oi_ng_confirm, mes_scheduling_output, mflist_line, new_oi_cbsx, new_oi_cbsxct, sys_options | json_get, sys_convert_json | — |
| public.mesbcthldc(character varying) | f | dmkpisxct, dmnndungmay, mes_oi_confirm, mes_oi_stop_line, mflist_line, sys_gridconfig | convert_json, json_get, sys_json_get, sys_search_dynamic_cols, sys_where_search | — |
| public.mesbcthsltk(character varying) | f | dmnndungmay, mes_oi_confirm, mes_oi_stop_line, mes_oi_van_hanh_khuon, mflist_line, sys_gridconfig, sys_options | convert_json, json_get, sys_json_get | — |
| public.mesbcthuhoinvl(character varying) | f | mes_oi_confirm, mes_oi_material_history, mes_scheduling_output, mflist_line_station_machine, mflist_machine, new_oi_cbsx, sys_gridconfig | convert_json, formatnum, json_get, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.mesbcthukhuon(character varying) | f | mes_oi_confirm, mes_scheduling_output, mfdmkhuon, mflist_line_station_machine, mflist_machine, phlsx | json_get, sys_convert_json, sys_getoptions | — |
| public.mesbctkhsx(character varying) | f | ct84, dmkh, dmvt, mes_oi_confirm, mflist_line, ph84, sys_languages_data | json_get, sys_convert_json | — |
| public.mesbctllktk(character varying) | f | dmnndungmay, mes_oi_van_hanh_khuon_pause | convert_json, json_get | — |
| public.mesbcttspthsk(character varying) | f | dmhosokhuon, dmhosokhuonsp, dmvt, sys_gridconfig, tmp_saveparam | formatnum, json_get, sys_convert_json, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.mesbctylengtheoloisx(character varying) | f | dmloi, dmvt, mes_oi_confirm, mes_oi_ng_confirm | convert_json, json_get, sys_getoptions | — |
| public.mesbctylengtheomahang(character varying) | f | dmloi, dmvt, mes_oi_confirm, mes_oi_ng_confirm | convert_json, json_get, sys_getoptions | — |
| public.mesbcversionoi(character varying) | f | mes_oi_version, mflist_line, mflist_line_station, sys_reports | formatnum, json_get, sys_convert_json, sys_search_dynamic_cols | — |
| public.mesbkbosungshot(character varying) | f | dmkh, dmvt, mes_oi_add_quantity | convert_json, json_get | — |
| public.mesbkcapnvl(character varying) | f | dmdvcs, dmvt, mes_oi_material, mes_oi_material_prepare, mes_scheduling_output, ph84, sys_gridconfig | formatnum, json_get, sys_convert_json, sys_json_get, sys_json_to_wherequery, sys_where_search | — |
| public.mesbkcapnvlct(character varying) | f | dmvt, mes_oi_material | convert_json, json_get | — |
| public.mesbkcbsx(character varying) | f | dmdvcs, dmvt, mes_scheduling_output, new_oi_cbsx, new_oi_cbsxct, sys_gridconfig | formatnum, json_get, sys_convert_json, sys_json_get, sys_json_to_wherequery, sys_where_search | — |
| public.mesbkcbsxdo(character varying) | f | mes_oi_material, new_oi_cbsxct | formatnum, json_get, sys_convert_json, sys_json_get | — |
| public.mesbkcbsxma(character varying) | f | mes_oi_material, new_oi_cbsxct | formatnum, json_get, sys_convert_json, sys_json_get | — |
| public.mesbkcbsxst(character varying) | f | mes_oi_material, new_oi_cbsxct | formatnum, json_get, sys_convert_json, sys_json_get | — |
| public.mesbkcbsxto(character varying) | f | mes_oi_material, new_oi_cbsxct | formatnum, json_get, sys_convert_json, sys_json_get | — |
| public.mesbkctboshot(character varying) | f | dmkh, dmvt, mes_oi_bo_shot, mes_oi_material_history, sys_gridconfig | convert_json, formatnum, json_get, sys_json_to_wherequery, sys_search_dynamic_cols | — |
| public.mesbkdangkyng(character varying) | f | ctlsx, dmkh, dmloi, dmvt, mes_oi_confirm, mes_oi_ng_confirm, mflist_step, sys_gridconfig | formatnum, json_get, sys_convert_json, sys_getrolerecord, sys_json_get, sys_json_to_wherequery, sys_where_search | — |
| public.mesbkdangkyngct(character varying) | f | dmkh, dmloi, dmnhloi, dmvt, mes_oi_ng_confirm, mflist_operation, mflist_step | convert_json, json_get, sys_search_dynamic_cols | — |
| public.mesbkdkep(character varying) | f | _stt, dmvt, mes_oi_setup_may, mes_oi_setup_may_ct, sys_gridconfig | convert_json, formatnum, inlist, json_get, sys_json_to_wherequery | — |
| public.mesbkdongthung(character varying) | f | intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_oi_nv_dung_may, sys_gridconfig, sys_listoptions | convert_json, formatnum, json_get, mesbkthaykhuon, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.mesbkdtdg(character varying) | f | mes_oi_dong_thung_eero | convert_json, formatnum, json_get | — |
| public.mesbkgoptachthung(character varying) | f | dmdvcs, dmvt, intem_carton_log, intem_log, mes_oi_dong_thung, phlsx, sys_gridconfig, userinfo | formatnum, json_get, sys_convert_json, sys_json_get | — |
| public.mesbknglinhkien(character varying) | f | dmkh, dmloi, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_ng_materrial, sys_gridconfig, sys_listoptions | json_get, sys_convert_json, sys_json_to_wherequery, sys_search_dynamic_cols | — |
| public.mesbkphanbotgdung(character varying) | f | dmnndungmay, mes_oi_allocation_stop_line, mes_oi_confirm, new_oi_cbsx, sys_options, tmp_saveparam | json_get, sys_convert_json | — |
| public.mesbkphanbotgdung_btest(character varying) | f | dmnndungmay, mes_oi_allocation_stop_line, mes_oi_confirm, new_oi_cbsx, sys_options, tmp_saveparam | json_get, mesbkphanbotgdung, sys_convert_json | — |
| public.mesbkphatsinh(character varying) | f | dmkh, dmloi, dmnndungmay, dmvt, mes_oi_confirm, mes_oi_stop_line, mes_scheduling, mes_scheduling_output, sys_gridconfig | json_get, sys_convert_json, sys_json_to_wherequery, sys_search_dynamic_cols | — |
| public.mesbksetup(character varying) | f | dmdieukienep, dmkh, dmnndungmay, dmvt, mes_oi_setup_may, mes_oi_setup_may_pause, sys_gridconfig | convert_json, formatnum, json_get, sys_json_to_wherequery | — |
| public.mesbktdcavity(character varying) | f | dmvt, mes_oi_change_cativity, mes_oi_confirm, sys_gridconfig | convert_json, formatnum, json_get, sys_json_to_wherequery, sys_search_dynamic_cols | — |
| public.mesbkthaykhuon(character varying) | f | dmkh, dmloi, dmnndungmay, dmvt, mes_oi_van_hanh_khuon, mes_oi_van_hanh_khuon_pause, mes_scheduling_output, mflist_product_line_ct2, sys_gridconfig | convert_json, formatnum, gettimefromnumber, json_get, sys_json_to_wherequery | — |
| public.mesbkwo(character varying) | f | dmvt, mes_oi_confirm, mes_scheduling, mes_scheduling_output | convert_json, json_get | — |
| public.mf_bom_gettree(text) | f | mfbom_material | — | — |
| public.mf_bom_gettree(text, text, text) | f | dmvt, dmvt_doc, mfbom, mfbom_material, sys_languages_data | — | — |
| public.mfbccautrucsp(character varying) | f | dmvt, mfbom, mfbom_material, mfbom_material_indirect, mfbom_material_replace, sys_gridconfig, sys_listinfo, tmp_saveparam | json_get, sys_convert_json | — |
| public.mfbcnvl(character varying) | f | ctlsx, ctlsxvt, dmlo, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_material_history, mes_oi_ng_materrial, mes_oi_setup_may, mfbom, mfbom_material, sys_gridconfig, tmp_saveparam | json_get, sys_convert_json, sys_json_to_wherequery, sys_search_dynamic_cols | — |
| public.mfbcnvl_v2(character varying) | f | ctlo, ctlsx, ctlsxvt, dmloaivt, dmnndungmay, dmvt, mes_oi_bo_shot, mes_oi_confirm, mes_oi_material, mes_oi_ng_confirm, mes_oi_ng_materrial, mes_oi_setup_may, mfbom, mfbom_material, ph74, sys_gridconfig, tmp_saveparam | json_get, sys_convert_json, sys_json_to_wherequery | — |
| public.mfbcnvlbymalokh(character varying) | f | ctlsx, ctlsxvt, dmlo, dmvt, mes_oi_confirm, mes_oi_material, sys_gridconfig | json_get, sys_convert_json, sys_json_to_wherequery, sys_search_dynamic_cols | — |
| public.mfbcpullinpushout(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ct77, ct91, ct94, ctkhnh, date, dmkho, dmtlnhuatron, dmtontaimayct, dmvt, mf_demand, mf_demand_ct, mfdmngaynghile, ph77, ph91, ph94 | get_options, sys_convert_json, sys_get_bom_all, sys_getstartdate, sys_json_get | — |
| public.mfbctgdc(character varying) | f | ctlsxvt, dmkh, dmnndungmay, dmvt, mes_oi_confirm, mes_oi_stop_line, sys_gridconfig | json_get, sys_convert_json, sys_json_to_wherequery | — |
| public.mfbcthnxtcd(character varying) | f | ct74, ctlsx, cttksx, dmvt, ph74, phlsx, phtksx, sys_languages_data | convert_json, json_get | — |
| public.mfbctieuhaonvltheolsx(character varying) | f | ct74, ct84, ctdxnvl, ctlsx, cttksx, dmbp, dmkh, dmvt, ph74, ph84, phdxnvl, phlsx, sys_dmtt, sys_languages_data | convert_json, json_get, sys_search_dynamic_cols | — |
| public.mfbkhistorybomchange(character varying) | f | history_bom_change, sys_command, sys_gridconfig, sys_languages_data, sys_listoptions, sys_menuinfo_custom, sys_reportparams, sys_reports, tmp_saveparam | convert_json, formatnum, json_get, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.mfbklsx(character varying) | f | ctlsx, dmbp, dmkh, dmvt, dmvv, phlsx, sys_gridconfig, sys_languages_data | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.mfbkthongke(character varying) | f | cttksx, dmbp, dmvt, dmvv, mflist_operation, phtksx, sys_gridconfig, sys_languages_data | convert_json, formatnum, json_get, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.mfbom_check_tram(json) | f | mflist_step | — | — |
| public.mfbom_check_tram(text) | f | mflist_step | — | — |
| public.mfdata_getdetail(json) | f | sys_listinfo | formatnum, json_get, sys_json_to_tablequery | — |
| public.mfdemand(character varying) | f | _ds_vt, cdvt, ct64, ct70, ct81, ctkhgh, date, dmkho, dmvt, mf_demand, mf_demand_ct, mfdmfc, mfdmfc1, mfdmkh_clearnvl, mflist_shift, ph64, sys_listoptions | inlist, sys_get_bom_all, sys_getstartdate, sys_json_from_pivottable | — |
| public.mfdemand(json) | f | _ds_vt, cdvt, ct70, ct74, ctkhgh, ctlsx, date, dmkho, dmvt, mfdmfc, mfdmfc1, mfdmkh_clearnvl, mflist_shift, ph64, ph74, phlsx | inlist, json_get, sys_get_bom_all, sys_getstartdate, sys_json_from_pivottable | — |
| public.mfdemand_15042024(json) | f | cdvt, ct70, ct74, ctkhgh, ctlsx, date, dmkho, dmvt, mfdmfc, mfdmfc1, mfdmkh_clearnvl, mflist_shift, ph64, ph74, phlsx | inlist, json_get, sys_get_bom_all, sys_getstartdate, sys_json_from_pivottable | — |
| public.mfdemand_16042024(json) | f | cdvt, ct70, ct74, ctkhgh, ctlsx, date, dmkho, dmvt, mfdmfc, mfdmfc1, mfdmkh_clearnvl, mflist_shift, ph64, ph74, phlsx | inlist, json_get, sys_get_bom_all, sys_getstartdate, sys_json_from_pivottable | — |
| public.mfdemand_20042024(json) | f | _ds_vt, cdvt, ct70, ct74, ctkhgh, ctlsx, date, dmkho, dmvt, mfdmfc, mfdmfc1, mfdmkh_clearnvl, mflist_shift, ph64, ph74, phlsx | inlist, json_get, sys_get_bom_all, sys_getstartdate, sys_json_from_pivottable | — |
| public.mfdemand_compare(json) | f | date, mf_demand, mf_demand_ct, mflist_shift | json_get, sys_json_from_pivottable | — |
| public.mfdemand_old(json) | f | cdvt, ct70, ct74, ctkhgh, ctlsx, date, dmkho, dmvt, mfdmfc, mfdmfc1, mfdmkh_clearnvl, mflist_shift, ph64, ph74, phlsx | inlist, json_get, sys_get_bom_all, sys_getstartdate, sys_json_from_pivottable | — |
| public.mfdemand_test(character varying) | f | _ds_vt, cdvt, ct70, ct74, ctkhgh, ctlsx, date, dmkho, dmvt, mf_demand, mf_demand_ct, mfdmfc, mfdmfc1, mfdmkh_clearnvl, mflist_shift, ph64, ph74, phlsx | inlist, sys_get_bom_all, sys_getstartdate, sys_json_from_pivottable | — |
| public.mfkhsx_bom() | f | _date_time, dmvt, mfbom, mfbom_material, mfbom_operation, mfkhsx_bom | sys_getoptions | — |
| public.mfkhsx_bom_nhua_tron() | f | _date_time, dmvt, mfbom, mfbom_material, mfbom_operation, mfkhsx_bom_nhua_tron | — | — |
| public.mfkhsx_bom_old() | f | _date_time, dmvt, mfbom, mfbom_material, mfbom_operation, mfkhsx_bom | mfkhsx_bom, sys_getoptions | — |
| public.mfkhsx_bom_vat_tu_phu() | f | _date_time, dmvt, mfbom, mfbom_material, mfbom_material_indirect, mfkhsx_bom_vat_tu_phu | — | — |
| public.mfkhsx_dmkh() | f | _date_time, dmkh, mfkhsx_dmkh, sys_listoptions | — | — |
| public.mfkhsx_linh_kien() | f | _date_time, dmkh, dmvt, mfkhsx_linh_kien | — | — |
| public.mfkhsx_ngay_thieu_hang() | f | _date_time, ct77, ct91, ct94, ctkhnh, date, dmvt, mf_demand, mf_demand_ct, mfdmngaynghile, mfkhsx_ngay_thieu_hang, ph77, ph91, ph94 | get_options, sys_get_bom_all | — |
| public.mfkhsx_ngay_thieu_tp_btp() | f | _date_time, cdbsp, ct70bsp, ct81, ctkhgh, date, dmkho, dmvt, mfbom, mfbom_material, mfbom_operation, mfdmfc, mfdmfc1, mfkhsx_job, mfkhsx_ngay_thieu_tp_btp, mfkhsx_po_fc, mfkhsx_ton_kho_ok, ph64, sys_dmtt, sys_listoptions | get_options, mfkhsx_ton_kho_ok, sys_getstartdate | — |
| public.mfkhsx_ngay_thieu_tp_btp_old() | f | _date_time, cdbsp, ct70bsp, ct81, ctkhgh, date, dmkho, dmvt, mfbom_material, mfdmfc, mfdmfc1, mfkhsx_job, mfkhsx_po_fc, ph64, sys_dmtt, sys_listoptions | get_options, sys_getstartdate | — |
| public.mfkhsx_ngay_thieu_tp_btp_test() | f | _date_time, cdbsp, ct70bsp, ct81, ctkhgh, date, dmkho, dmvt, mfbom, mfbom_material, mfbom_operation, mfdmfc, mfdmfc1, mfkhsx_job, mfkhsx_po_fc, mfkhsx_ton_kho_ok, ph64, sys_dmtt, sys_listoptions | get_options, mfkhsx_ton_kho_ok, sys_getstartdate | — |
| public.mfkhsx_nhu_cau(character varying, character varying, character varying, date, date, character varying) | f | ctkhgh, date, dmvt, mfbom_material, mfdmfc, mfdmfc1, mfdmppmps, ph64, schema_columns | get_options, inlist | — |
| public.mfkhsx_nhua() | f | _date_time, dmkh, dmtlnhuatron, dmvt, mfkhsx_nhua | — | — |
| public.mfkhsx_nhua_thay_the() | f | _date_time, mfbom, mfbom_material_replace, mfkhsx_nhua_thay_the | — | — |
| public.mfkhsx_po_fc() | f | _date_time, ct81, ctkhgh, date, dmvt, mfbom, mfbom_material, mfbom_operation, mfdmfc, mfdmfc1, mfkhsx_po_fc, mfkhsx_ton_kho_ok, ph64, sys_dmtt, sys_listoptions | sys_getoptions, sys_getstartdate | — |
| public.mfkhsx_po_fc_btp() | f | _date_time, ct81, ctkhgh, date, dmvt, mfbom, mfbom_material, mfbom_operation, mfdmfc, mfdmfc1, mfkhsx_po_fc_btp, mfkhsx_ton_kho_ok, ph64, sys_dmtt, sys_listoptions | sys_getoptions, sys_getstartdate | — |
| public.mfkhsx_po_fc_check() | f | ct81, ctkhgh, date, dmvt, mfbom, mfbom_material, mfbom_operation, mfdmfc, mfdmfc1, mfkhsx_po_fc, mfkhsx_ton_kho_ok, ph64, sys_dmtt, sys_listoptions | sys_getoptions, sys_getstartdate | — |
| public.mfkhsx_po_nhua_pending() | f | _date_time, ct77, ct91, ct94, ctkhnh, ctkhnh_po1, dmkh, dmvt, mfkhsx_po_nhua_pending, ph91, ph94, sys_dmtt | — | — |
| public.mfkhsx_po_pending_linhkien() | f | _date_time, ct77, ct91, ct94, ctkhnh, dmkh, dmvt, mfkhsx_po_pending_linhkien, ph91, ph94, sys_dmtt | — | — |
| public.mfkhsx_thongtin_khuon() | f | _date_time, cdbsp, ct70, ct70bsp, dmhosokhuon, dmhosokhuonsc, dmkh, dmkho, dmvitri, dmvt, mfkhsx_thongtin_khuon, start_date, sys_dmtt, sys_listoptions | sys_getstartdate | — |
| public.mfkhsx_ton_kho_ng() | f | _date_time, cdbsp, ct70bsp, dmkho, dmvt, mfkhsx_job, mfkhsx_ton_kho_ng, start_date | sys_getstartdate | — |
| public.mfkhsx_ton_kho_ok() | f | _date_time, cdbsp, ct70bsp, dmkho, dmvt, mfkhsx_job, mfkhsx_ton_kho_ok, start_date | sys_getstartdate | — |
| public.mfkhsx_ton_linhkien() | f | _date_time, cdvt, ct70, dmkh, dmkho, dmvt, mfkhsx_ton_linhkien, start_date | sys_getstartdate | — |
| public.mfkhsx_ton_linhkien_tai_may() | f | _date_time, dmvt, mes_oi_confirm, mes_oi_dong_thung, mes_oi_material, mes_oi_material_prepare, mes_oi_ng_confirm, mes_scheduling_output, mfbom, mfbom_material, mfkhsx_ton_linhkien_tai_may, start_date | sys_getstartdate, tinhtontaimay | — |
| public.mfkhsx_ton_linhkien_theokho() | f | _date_time, cdvt, ct70, dmkho, dmvt, mfkhsx_ton_linhkien_theokho, start_date | sys_getstartdate | — |
| public.mfkhsx_ton_nhua() | f | _date_time, cdbsp, cdvt, ct70, ct70bsp, dmkh, dmkho, dmlo, dmvt, mfkhsx_ton_nhua, start_date | sys_getstartdate | — |
| public.mfkhsx_ton_nhua_tai_may() | f | _date_time, dmvt, mfkhsx_ton_nhua_tai_may, start_date | sys_getstartdate, tinhtontaimay | — |
| public.mfkhsx_ton_nhua_theokho() | f | _date_time, cdbsp, cdvt, ct70, ct70bsp, dmkho, dmlo, dmvt, mfkhsx_ton_nhua_theokho, start_date | sys_getstartdate | — |
| public.mfkhsx_ton_nhua_yc() | f | _date_time, cdbsp, cdvt, ct70, ct70bsp, dmkho, dmlo, dmtlnhuatron, dmvt, mfkhsx_ton_nhua_yc, start_date | sys_getstartdate | — |
| public.mfkhsx_ton_tai_may() | f | _date_time, dmvt, mfkhsx_ton_nhua_tai_may, mfkhsx_ton_tai_may, start_date | mfkhsx_ton_nhua_tai_may, sys_getstartdate, tinhtontaimay_new | — |
| public.mflookup_bom_version_from_material_code(text) | f | mfbom, mfbom_material | sys_convert_json, sys_json_get | — |
| public.mflookup_material_code_have_father(text) | f | dmvt, mfbom, mfbom_material | json_get, sys_convert_json, sys_json_get | — |
| public.mflookup_mflist_operation_from_routing_code(text) | f | mfbom, mfbom_material, mflist_operation, mflist_routing_detail | sys_convert_json, sys_json_get | — |
| public.mflsx(text) | f | ctlsx, dmvt, mes_oi_confirm, phlsx, sys_dmmagd, sys_dmtt, sys_languages_data, sys_listinfo, userinfo | json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols, sys_voucher_where_ct | — |
| public.mflsxtron(text) | f | ctlsxtron, dmvt, mes_oi_confirm, phlsxtron, sys_dmmagd, sys_dmtt, sys_languages_data, sys_listinfo, userinfo | json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols, sys_voucher_where_ct | — |
| public.mfprint_ctrew(character varying) | f | ctrew, dmvt | — | — |
| public.mfprint_ctrewct(character varying) | f | ctrew, ctrewct, dmvt | — | — |
| public.mfthncsx(character varying) | f | cdvt, ct64, ct70, ct81, ctkhgh, date, dmkho, dmvt, mfbom, mfbom_material, mfdmfc, mfdmfc1, mflist_capa_line_daily_detail, mflist_line, mflist_line_group, mflist_product_line_ct2, ph64, ph81, start_date, sys_gridconfig | json_get, sys_convert_json, sys_getrolerecord, sys_getstartdate, sys_json_to_wherequery, sys_where_search | — |
| public.mfthncsx_compare(character varying) | f | dmvt, mf_thncsx, mf_thncsx_ct | json_get, sys_convert_json | — |
| public.mftinhkhnvl(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ct77, ct91, ct94, ctkhnh, date, dmkho, dmnvl_clear, dmtlnhuatron, dmtontaimay, dmtontaimayct, dmvt, mf_khnvl, mf_khnvl_ct, mf_khsx_ct, mfdmngaynghile, mfdmppmrp, ph77, ph91, ph94 | inlist, mftinhkhsx_nhu_cau, sys_convert_json, sys_get_bom_all, sys_getstartdate, sys_json_from_pivottable, sys_json_get, sys_json_to_tablequery | — |
| public.mftinhkhnvl_old(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ct77, ct91, ct94, ctkhnh, date, dmkho, dmnvl_clear, dmtlnhuatron, dmtontaimay, dmtontaimayct, dmvt, mf_khnvl, mf_khnvl_ct, mf_khsx_ct, mfdmngaynghile, mfdmppmrp, ph77, ph91, ph94 | inlist, mftinhkhsx_nhu_cau, sys_convert_json, sys_get_bom_all, sys_getstartdate, sys_json_from_pivottable, sys_json_get, sys_json_to_tablequery | — |
| public.mftinhkhnvl_test(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ct77, ct91, ct94, ctkhnh, date, dmkho, dmnvl_clear, dmtlnhuatron, dmtontaimay, dmtontaimayct, dmvt, mf_khnvl, mf_khnvl_ct, mf_khsx_ct, mfdmngaynghile, mfdmppmrp, ph77, ph91, ph94 | inlist, mftinhkhsx_nhu_cau, sys_convert_json, sys_get_bom_all, sys_getstartdate, sys_json_from_pivottable, sys_json_get, sys_json_to_tablequery | — |
| public.mftinhkhsx(character varying) | f | date, mf_khsx_ct, tem_mf_khsx_ct | convert_json, json_get | — |
| public.mftinhkhsx_nhu_cau(character varying, character varying, character varying, date, date, character varying) | f | date, dmvt, mf_demand, mf_demand_ct, mfbom_material, mfdmppmps, schema_columns | get_options | — |
| public.mftinhnlsx(character varying) | f | mf_bangtinhnlsx_ccdc, mf_bangtinhnlsx_manpower, mf_bangtinhnlsx_may, mf_thncsx_ct, mfdmnguonluc, mflist_capa_line_daily_detail, mflist_line, mflist_line_group, mflist_product_line_ct2 | json_get, sys_convert_json, sys_json_from_pivottable, sys_json_to_tablequery | — |
| public.mftinhnlsx_cc_return(text) | f | dmvt, mf_bangtinhnlsx_ccdc, mfdmkhuon, mflist_line | json_get, sys_convert_json, sys_json_to_tablequery | — |
| public.mftinhnlsx_pow_return(text) | f | dmvt, mf_bangtinhnlsx_manpower | json_get, sys_convert_json, sys_json_to_tablequery | — |
| public.mftinhnlsx_return(text) | f | dmvt, mf_bangtinhnlsx_may, mflist_line, mflist_line_group | json_get, sys_convert_json, sys_json_to_tablequery | — |
| public.mftksx(text) | f | cttksx, dmvt, mflist_operation, phtksx, sys_dmmagd, sys_dmtt, userinfo | json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.mfupdate_bom_ver_after_add(character varying) | f | mfbom, mfbom_material | — | — |
| public.mfupdate_bom_ver_after_approve(text) | f | mfbom, mfbom_material | json_get | — |
| public.mfupdate_bom_ver_after_del(text) | f | mfbom, mfbom_material | — | — |
| public.my_to_timestamp(text) | f | — | — | — |
| public.oee_get_performance_by_machine_per_day(character varying) | f | ctlsx, mes_scheduling_output, phlsx | — | — |
| public.oee_get_time(character varying) | f | iot_machine | — | — |
| public.oee_get_time_machines(timestamp without time zone, timestamp without time zone) | f | iot_machine | oee_get_time | — |
| public.oqc_get_data(text) | f | dmvt, intem_log, mes_oi_dong_thung, palletct, sys_listoptions, tmp_saveparam | json_get | — |
| public.oqc_get_data_thanhtest(text) | f | _list_id_tem, dmvt, intem_log, mes_oi_dong_thung, palletct, sys_listoptions | json_get | — |
| public.pallet_data(text) | f | intem_log, pallet, palletct, sys_dmtt, sys_languages_data, sys_listinfo, userinfo | json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.pallet_getctpallet(character varying) | f | dmvt, palletct | — | — |
| public.pallet_getsearch(text) | f | dmkh, pallet, palletct | convert_json, json_get, sys_formatnum, sys_json_get, sys_search_dynamic_cols | — |
| public.pg_relpages(regclass) | f | — | — | — |
| public.pg_relpages(text) | f | — | — | — |
| public.pgstatginindex(regclass) | f | — | — | — |
| public.pgstathashindex(regclass) | f | — | — | — |
| public.pgstatindex(regclass) | f | — | — | — |
| public.pgstatindex(text) | f | — | — | — |
| public.pgstattuple(regclass) | f | — | — | — |
| public.pgstattuple(text) | f | — | — | — |
| public.pgstattuple_approx(regclass) | f | — | — | — |
| public.phanbotgdung_getdata(character varying) | f | ctkhgh, dmnndungmay, dmvt, mes_oi_allocation_stop_line, mes_oi_confirm, sys_listoptions, sys_options | json_get, sys_json_get | — |
| public.pivotquery(character varying, character varying, character varying, character varying, character varying, character varying, integer) | f | — | — | — |
| public.pnd_before_post(character varying) | f | ct74, ctycn, dmkho, ph74, phycn, schema_columns, sys_dmtt, sys_vertdata | pr1_before_post | — |
| public.pndnvlhandy_get_line_code(character varying) | f | ctlsx, dmlo, dmvt, mes_oi_confirm, mes_oi_material, mflist_line, mflist_line_station, phlsx, sys_listoptions | get_options, sys_getnewvoucher | — |
| public.pndnvlhandy_insert_pnd(character varying) | f | ct74, ctlo, dmvt, ph74, tmp_saveparam | post_pnd, sys_getnewvoucher, sys_getstockautovoucher, sys_json_get, sys_try_solve_duplicate_vouchers_number | — |
| public.po1_updatestatus(json) | f | ct76, ct77, ctkhnh, ph76, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, post_hdf, post_po1, sys_convert_json, sys_updatestatus | — |
| public.po1check_exist_in_process(character varying) | f | ct77, ctkhnh, ctycn, ph94 | — | — |
| public.po1check_exist_process(character varying) | f | ct77, ct94, ctkhnh, ctkhnh_po1, ctycn, ph94, phycn | — | — |
| public.po1check_exist_process_old(character varying) | f | ct77, ct94, ctkhnh, ctycn, ph94 | po1check_exist_process | — |
| public.po_checkbeforesave_phbgncc(json) | f | ctbgncc, dmgiamua, dmgiamuact, phbgncc | json_get | — |
| public.po_getchietkhau_ncc(text) | f | dmckmuact | json_get, sys_json_get | — |
| public.po_getds_duyetbgncc(character varying) | f | ctbgncc, dmkh, dmvt, phbgncc, sys_options | convert_json, json_get, sys_getrolerecord | — |
| public.po_getgiamua_ncc(text) | f | ct77, dmgiamuact, ph77 | json_get, sys_json_get | — |
| public.pobangcdpscongno(character varying) | f | cdkh, ct00, dmkh, dmtk0, start_date | convert_json, getinsertgroup, getupdateordere, getupdateordergroup, json_get, sys_getstartdate | — |
| public.pobccostdown(character varying) | f | ct77, dmkh, dmnhvt, dmvt, ph77, sys_languages_data | convert_json, json_get | — |
| public.pobcdgncc(character varying) | f | ctdg, dmchitieuncc, dmkh, phdg | convert_json, json_get | — |
| public.pobcdsmh(character varying) | f | ct71, ct77, dmkh, dmvt, ph71, ph77 | convert_json, json_get | — |
| public.pobckiemtraclhangmua(character varying) | f | ct77, ctqc, dmkh, dmvt, ph77, phqc, sys_languages_data, sys_options | convert_json, json_get, sys_getrolerecord | — |
| public.pobcktclhangmua_ct(character varying) | f | ct77, ctqc, dmkh, dmvt, phqc | convert_json, inlist, json_get | — |
| public.pobclsgia(character varying) | f | date, dmgiamua, dmgiamuact, dmkh, dmvt | convert_json, json_get | — |
| public.pobclsgia1(character varying) | f | dmgiamua, dmgiamuact, dmkh, dmvt | convert_json, json_get, pobclsgia | — |
| public.pobclsgia_test(text) | f | cdvt, ct70, dmkho, dmnhvt, dmvt, start_date, sys_languages_data | convert_json, formatnum, inbctontheokho, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.pobcnhap2ct(character varying) | f | ct71, ct77, ct86, dmbp, dmkh, dmnhkh, dmnhvt, dmtk0, dmvt, dmvv, ph71, ph77, ph86, sys_dmtt, sys_languages_data, sys_listoptions | convert_json, getwordcount, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord | — |
| public.pobk1f(character varying) | f | ct67, ct70, ct77, ct86, dmkh, dmkho, dmvt, ph94, userinfo | — | — |
| public.pobkdonhang(character varying) | f | ct94, dmbp, dmkh, dmvt, dmvv, ph94, sys_dmtt, sys_gridconfig, sys_languages_data, sys_listoptions, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.pobkhdtheohantt(character varying) | f | ctgt30, cttt30, dmkh, sys_dmct, sys_options | convert_json, formatnum, json_get | — |
| public.pobkhoadon(character varying) | f | ct71, ctck30, ctgt30, dmkh, dmvt, ph71, sys_dmtt, sys_gridconfig, sys_languages_data | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.pobkktcl(character varying) | f | ctqc, dmbp, dmkh, dmvt, dmvv, phqc, sys_dmtt, sys_gridconfig, sys_languages_data, sys_listoptions, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.pobknhap(character varying) | f | ct71, ct77, ct91, ct94, ctcp30, ctgt30, ctkhnh, ctycn, dmbp, dmcp, dmkh, dmvt, dmvv, ph77, ph85, ph94, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options, tmp_saveparam, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.pobkxuattra(character varying) | f | ct67, ct77, ct86, dmkh, dmvt, ph86, ph94, sys_dmtt, sys_gridconfig, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.pobkycdoitra(character varying) | f | ct67, dmkh, dmvt, ph67, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.pobkycmua(character varying) | f | ct77, ct91, ctkhnh, ctkhnh_po1, dmbp, dmkh, dmnhvt, dmvt, dmvv, ph91, ph94, sys_dmtt, sys_gridconfig, sys_languages_data, sys_listoptions, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.pobkycnhap(character varying) | f | ct71, ct91, ct94, ctcp30, ctgt30, ctkhnh, ctycn, dmbp, dmcp, dmkh, dmvt, dmvv, ph85, ph94, phycn, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.poreceivesummary(date, date, character varying, character varying, character varying, character varying, character varying, character varying, character varying, character varying, character varying, smallint, character varying, character varying) | f | ct70, dmkho, dmvt | get_options, getinsertitemgroup, getupdateordere, getupdateordergroup, inlist | — |
| public.posoctcongno1ncc(character varying) | f | cdkh, ct00, ct77, ctdsmh, ctgt20, ctgt30, cttt30, dmkh, dmtk0, dmvt, ph71, start_date, sys_dmct, sys_languages_data | convert_json, json_get, post_pna, sys_getstartdate | — |
| public.post_all_pnd() | f | ph74, ph86 | post_pnd, post_pxc | — |
| public.post_all_pr1() | f | dmvt, ph86 | gl_chuyensodutonkho, post_pxc | — |
| public.post_all_pxa() | f | ph84, ph86 | post_pxa, post_pxc | — |
| public.post_all_so1() | f | ph85, ph86 | post_pxb, post_pxc | — |
| public.post_bg0(character varying) | f | ctbgncc, ctkhnh, phbgncc, sys_dmtt | poupdate_dmgiamuact_after_save_baogia | — |
| public.post_bg0(json) | f | ctbgncc, ctkhnh, phbgncc, sys_dmtt | json_get, poupdate_dmgiamuact_after_save_baogia | — |
| public.post_bsp2inventory(character varying, character varying) | f | ct70bsp, ctlo, dmkho, dmvt, sys_dmct | post_hda, sys_getoptions | — |
| public.post_bsp2inventory_pne(character varying, character varying) | f | ct70bsp, ctlo, dmkho, dmvt, sys_dmct | sys_getoptions | — |
| public.post_hda(character varying) | f | _nxt, ct00, ct70, ct70bsp, ct81, ctck20, ctcp20, ctdsbh, ctlo, dmvt, ph81, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock_v2, post_bsp2inventory, soupdatestatus_hda, sys_getoptions | — |
| public.post_hda(json) | f | _nxt, activity_stamps_to2, ct00, ct70, ct70bsp, ct81, ctck20, ctcp20, ctdsbh, ctlo, dmvt, ph81, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock_v2, json_get, post_bsp2inventory, soupdatestatus_hda, sys_getoptions | — |
| public.post_hda_tlv(json) | f | _nxt, ct00, ct70, ct70bsp, ct81, ctck20, ctcp20, ctdsbh, ctlo, dmvt, ph81, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, json_get, post_bsp2inventory, sys_getoptions | — |
| public.post_hdf(character varying) | f | _nxt, ct00, ct70, ct70bsp, ct76, ctdsbh, ctlo, dmvt, ph76, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, post_bsp2inventory, post_lo2dmlo, sys_getoptions, sys_updatestatus | — |
| public.post_hdf(json) | f | _nxt, ct00, ct70, ct70bsp, ct76, ctdsbh, ctlo, dmvt, ph76, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, json_get, post_bsp2inventory, post_lo2dmlo, sys_getoptions, sys_updatestatus | — |
| public.post_hdg(character varying) | f | ct81gt, ctgt20, cttt20, ph81gt | sys_getoptions | — |
| public.post_hdg(json) | f | ct81gt, ctgt20, cttt20, ph81gt | json_get, sys_getoptions | — |
| public.post_iqc(character varying) | f | intem_log, phiqc, qcdmvt | — | — |
| public.post_kk1(character varying) | f | ctkk, phkk, schema_columns | sys_updatestatus | — |
| public.post_kk1(json) | f | ctkk, phkk, schema_columns | json_get, sys_updatestatus | — |
| public.post_lo2dmlo(json) | f | ct77, ctlo, dmlo, dmvt, ph94 | sys_json_get | — |
| public.post_pna(character varying) | f | _nxt, ct00, ct70, ct70bsp, ct71, ctck30, ctdsmh, ctgt30, ctlo, cttt30, dmsoseri, ph71, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, post_bsp2inventory, post_lo2dmlo, post_serial2dmsoseri, poupdatestatus_pna, sys_getoptions | — |
| public.post_pna(json) | f | _nxt, ct00, ct70, ct70bsp, ct71, ctck30, ctdsmh, ctgt30, ctlo, cttt30, dmsoseri, ph71, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, json_get, post_bsp2inventory, post_lo2dmlo, post_serial2dmsoseri, poupdatestatus_pna, sys_getoptions | — |
| public.post_pnc(character varying) | f | _nxt, ct00, ct70, ct73, ctgt30, cttt30, ph73, schema_columns, sys_dmct, sys_dmtt | sys_getoptions, sys_updatestatus | — |
| public.post_pnc(json) | f | _nxt, ct00, ct70, ct73, ctgt30, ctlo, cttt30, ph73, schema_columns, sys_dmct, sys_dmtt | json_get, sys_getoptions, sys_updatestatus | — |
| public.post_pnd(character varying) | f | _nxt, cdvt13, ct00, ct70, ct70bsp, ct74, ctlo, dmsoseri, dmvt, ph74, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock_pnd, post_bsp2inventory, post_lo2dmlo, post_serial2dmsoseri, sys_getoptions, sys_updatestatus | — |
| public.post_pnd(json) | f | _nxt, cdvt13, ct00, ct70, ct70bsp, ct74, ctlo, dmsoseri, dmvt, ph74, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock_pnd, json_get, post_bsp2inventory, post_lo2dmlo, post_serial2dmsoseri, sys_getoptions, sys_updatestatus | — |
| public.post_pnf(character varying) | f | _nxt, ct00, ct70, ct70bsp, ct85, ctlo, dmkho, dmvt, ph85, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, post_bsp2inventory, sys_getoptions, sys_updatestatus | — |
| public.post_pnf(json) | f | _nxt, ct00, ct70, ct70bsp, ct85, ctlo, dmkho, dmvt, ph85, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, json_get, post_bsp2inventory, sys_getoptions, sys_updatestatus | — |
| public.post_po1(character varying) | f | ctkhnh, ctkhnh_po1, ph94, schema_columns | po1_updatestatus | — |
| public.post_po1(json) | f | ct77, ctkhnh, ctkhnh_po1, ph94, schema_columns | json_get, po1_updatestatus, post_pr1 | — |
| public.post_position2inventory(character varying, character varying) | f | sys_dmct | sys_getoptions | — |
| public.post_pqc(json) | f | ctpqc, ctpqclo, intem_log, phpqc, qcdmvt | json_get | — |
| public.post_pr1(character varying) | f | _nxt, ct70, ct70bsp, ct77, ctdsmh, ctlo, dmsoseri, dmvt, ph77, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock_v2, post_bsp2inventory, post_lo2dmlo, post_serial2dmsoseri, poupdatestatus_pr1, sys_getoptions | — |
| public.post_pr1(json) | f | _nxt, ct70, ct70bsp, ct77, ctdsmh, ctlo, dmsoseri, dmvt, ph77, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock_v2, json_get, post_bsp2inventory, post_lo2dmlo, post_serial2dmsoseri, poupdatestatus_pr1, sys_getoptions | — |
| public.post_pxa(character varying) | f | _nxt, ct00, ct70, ct70bsp, ct84, ctlo, dmvt, ph84, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock_v2, post_bsp2inventory, sys_getoptions, sys_updatestatus | — |
| public.post_pxa(json) | f | _nxt, ct00, ct70, ct70bsp, ct84, ctlo, dmvt, ph84, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock_v2, json_get, post_bsp2inventory, sys_getoptions, sys_updatestatus | — |
| public.post_pxa_test(character varying) | f | ct84, ph84, schema_columns | sys_getoptions | — |
| public.post_pxb(json) | f | _nxt, ct00, ct70, ct70bsp, ct85, ctlo, dmkho, dmvt, ph85, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock_v2, json_get, post_bsp2inventory, sys_getoptions, sys_updatestatus | — |
| public.post_pxc(character varying) | f | _nxt, ct00, ct70, ct70bsp, ct86, ctdsmh, ctlo, dmvt, ph86, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, post_bsp2inventory, sys_getoptions, sys_updatestatus | — |
| public.post_pxc(json) | f | _nxt, ct00, ct70, ct70bsp, ct86, ctdsmh, ctlo, dmvt, ph86, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, json_get, post_bsp2inventory, sys_getoptions, sys_updatestatus | — |
| public.post_pxe(character varying) | f | _nxt, ct00, ct70, ct70bsp, ct88, ct88n, ctlo, dmvt, ph88, schema_columns, sys_dmct, sys_dmmagd, sys_dmtt | inrecalcurrstock, post_bsp2inventory, post_bsp2inventory_pne, sys_getoptions, sys_updatestatus | — |
| public.post_pxe(json) | f | _nxt, ct00, ct70, ct70bsp, ct88, ct88n, ctlo, dmvt, ph88, schema_columns, sys_dmct, sys_dmmagd, sys_dmtt | inrecalcurrstock, json_get, post_bsp2inventory, post_bsp2inventory_pne, sys_getoptions, sys_updatestatus | — |
| public.post_qcc(json) | f | — | json_get, post_pqc | — |
| public.post_qcc(text) | f | — | json_get, post_pqc | — |
| public.post_qlt(character varying) | f | activity_stamps, ct74, ct84, ctlo, ctqltdg, ctqltdgct, ctqltnvl, ctqltnvlct, dmloainx, dmvt, intem_log, ph74, ph84, phqlt | post_pnd, post_pxa, sys_getnewvoucher, sys_getstockautovoucher | — |
| public.post_qlt(json) | f | activity_stamps, ct74, ct84, ctlo, ctqltdg, ctqltdgct, ctqltnvl, ctqltnvlct, dmloainx, dmvt, intem_log, ph74, ph84, phqlt | json_get, post_pnd, post_pxa, sys_getnewvoucher, sys_getstockautovoucher | — |
| public.post_serial2dmsoseri(character varying, character varying) | f | ctlo, dmsoseri, sys_dmct | — | — |
| public.post_so1(character varying) | f | ct64, ctkhgh, ph64, schema_columns | sys_updatestatus | — |
| public.post_so1(json) | f | ct64, ct81, ctkhgh, ph64, schema_columns | json_get, post_hda, sys_updatestatus | — |
| public.post_so1_old(json) | f | ct64, ctkhgh, ph64, schema_columns | json_get, sys_updatestatus | — |
| public.post_sq1(character varying) | f | ph61 | soupdate_dmbanggiact_after_save_baogia | — |
| public.post_sq1(json) | f | ph61 | json_get, soupdate_dmbanggiact_after_save_baogia | — |
| public.post_to2(character varying) | f | ct96, ct96lo, dmvt, ph96, schema_columns | sys_updatestatus | — |
| public.post_to2(json) | f | activity_stamps_to2, ct96, ct96lo, dmvt, ph96, schema_columns | json_get, sys_updatestatus | — |
| public.post_ycn(character varying) | f | _nxt, ct70, ct70bsp, ctdsmh, ctlo, ctycn, dmsoseri, dmvt, phycn, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, post_bsp2inventory, post_lo2dmlo, post_serial2dmsoseri, poupdatestatus_pr1, sys_getoptions | — |
| public.post_ycn(json) | f | _nxt, ct70, ct70bsp, ctdsmh, ctlo, ctycn, dmsoseri, dmvt, phycn, schema_columns, sys_dmct, sys_dmtt | inrecalcurrstock, json_get, post_bsp2inventory, post_lo2dmlo, post_serial2dmsoseri, poupdatestatus_pr1, sys_getoptions | — |
| public.postatus(character varying) | f | ct71, ct77, ct94, ctkhnh, dmvt, ph71, ph77, ph94, sys_languages_data, sys_listoptions, userinfo | convert_json, json_get, sys_getrolerecord | — |
| public.postatusdetail(character varying) | f | ct71, ct77, ct94, dmkh, dmvt, ph71, ph77 | convert_json, json_get | — |
| public.pothnhap(character varying) | f | ct71, ct77, dmnhvt, dmvt, ph71, ph77, sys_dmtt, sys_languages_data, sys_options | convert_json, getinsertitemgroup, getupdateordere, getupdateordergroup, json_get, sys_getrolerecord | — |
| public.pothnhapct(character varying) | f | ct71, ct77, ct86, ct91, ct94, ctcp30, ctgt30, dmbp, dmcp, dmkh, dmvt, dmvv, ph71, ph77, ph85, ph86, sys_dmtt, sys_languages_data, sys_options | convert_json, formatnum, json_get, sys_getrolerecord, sys_search_dynamic_cols | — |
| public.pothxuattra(character varying) | f | ct86, dmvt, ph86, sys_dmtt, sys_languages_data, sys_listoptions, sys_options | convert_json, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord | — |
| public.poupdate_dmgiamuact_after_save_baogia(character varying, character varying) | f | ct61, ctbgncc, dmbanggia, dmbanggiact, dmgiamua, dmgiamuact, ph61, phbgncc | post_bg0 | — |
| public.poupdate_dmgiamuact_after_save_baogia_test(character varying, character varying) | f | ct61, ctbgncc, dmbanggia, dmbanggiact, dmgiamua, dmgiamuact, ph61, phbgncc | post_bg0 | — |
| public.poupdatestatus_pna(json) | f | ctkk, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, post_pna, sys_convert_json | — |
| public.poupdatestatus_pr1(json) | f | ct67, ct77, ct94, ctkhnh, ctkk, ph67, ph77, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, post_pr1, sys_convert_json | — |
| public.poupdatestatus_pr1_old(json) | f | ct67, ct77, ct94, ctkhnh, ctkk, ph67, ph77, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, sys_convert_json | — |
| public.pr1_before_post(character varying) | f | ct77, ctycn, ph77, phycn, schema_columns, sys_dmtt, sys_vertdata | — | — |
| public.psrhandy_okng_save(json) | f | cttchhct, cttchhng, cttchhok, cttchhsering, intem_carton_log, intem_log, phtchh | sys_json_get | — |
| public.pxagc_create_pnd(text) | f | cdvt13, ct70, ct74, ctlo, dmkho, dmvt, mfbom, mfbom_material, ph74, sys_dmsoct | post_pnd, sys_get_so_ct, sys_get_stt_rec, sys_getoptions | — |
| public.pxe_print(character varying, character varying) | f | ct88, ct88n, dmvt | — | — |
| public.qcbclpstpyc(character varying) | f | cttchhng, dmbp, dmkh, dmloi, phtchh, sys_dmmagd | formatnum, json_get, sys_convert_json | — |
| public.qcbctchh(character varying) | f | cttchh, cttchhng, cttchhok, dmbp, dmkh, dmloi, phtchh, sys_dmmagd, sys_dmtt, sys_gridconfig | json_get, sys_convert_json, sys_json_to_wherequery | — |
| public.qcbcthloinvl(character varying) | f | ctiqc, dmvt, phiqc, qcdmchitieu | json_get, sys_convert_json | — |
| public.qcbcthloitp(character varying) | f | ctpqc, dmvt, mflist_step, phpqc, qcdmchitieu | json_get, sys_convert_json | — |
| public.qcbcthslmlsptt(character varying) | f | cttchhng, dmloi, phtchh, sys_gridconfig | json_get, sys_convert_json, sys_json_to_wherequery | — |
| public.qcbctkcdxl(character varying) | f | cttchh, cttchhng, cttchhok, dmloi, phtchh, sys_dmmagd | formatnum, json_get, sys_convert_json | — |
| public.qcbctlloinvl(character varying) | f | ctiqc, dmvt, phiqc, qcdmchitieu | json_get, sys_convert_json | — |
| public.qcbctlloitp(character varying) | f | ctpqc, dmvt, mflist_step, phpqc, qcdmchitieu | json_get, sys_convert_json | — |
| public.qcbkctloi(character varying) | f | ctiqc, ctiqcloi, ctpqc, ctpqcloi, dmkh, dmloi, dmvt, phiqc, phpqc, qcdmchitieu | formatnum, json_get, sys_convert_json, sys_json_get | — |
| public.qcbkiqcipqc(character varying) | f | ctiqc, ctiqcloi, ctpqc, ctpqcloi, dmkh, dmloi, dmvt, intem_log, ph74, phiqc, phpqc, qcdmchitieu, qcdmvtct, sys_dmmagd, sys_dmtt, sys_gridconfig, sys_listoptions, sys_options, tmp_saveparam | formatnum, json_get, sys_convert_json | — |
| public.qcbkiqcipqc_test(character varying) | f | ctiqc, ctiqcloi, ctpqc, ctpqcloi, dmkh, dmloi, dmvt, ph74, phiqc, phpqc, qcdmchitieu, qcdmvtct, sys_dmmagd, sys_dmtt, sys_gridconfig, sys_listoptions, sys_options | formatnum, json_get, sys_convert_json | — |
| public.qcbktemtheophieutchh(character varying) | f | ct70, cttchh, cttchhct, cttchhng, cttchhok, cttchhsering, dmkh, dmvt, phtchh, sys_dmmagd, sys_dmtt, sys_gridconfig | convert_json, formatnum, json_get, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.re_insert_mes_oi_confirm(character varying) | f | _bom_code, mes_oi_confirm, mes_scheduling_output, new_oi_cbsx | — | — |
| public.re_intemkhuon(character varying, integer) | f | dmvt, intem_log, intemeero, sys_options | — | — |
| public.re_intemnvl(character varying) | f | ctkk, ctqltdgct, intem_log, phqlt, sys_options | — | — |
| public.re_intemnvl(character varying, integer) | f | ctkk, ctqltdgct, dmvt, intem_log, phqlt, sys_options | — | — |
| public.re_intemtp(character varying, integer) | f | ctkk, intem_log, sys_options, sys_reports | — | — |
| public.rr1_dmcdgt() | f | — | — | — |
| public.rs232insertmaterial(character varying, character varying, character varying, ud_smallint, ud_smallint, character varying) | f | _nxt, intem_log, mes_oi_confirm, mes_oi_material, mes_oi_material_prepare, mes_scheduling_output, mfbom_material, mflist_line_station, new_oi_cbsx, userinfo | sys_get_stt_rec | — |
| public.rs232insertmaterial2(character varying, character varying, character varying, ud_smallint, ud_smallint, character varying, character varying) | f | _nxt, intem_log, mes_oi_confirm, mes_oi_material, mes_oi_material_prepare, mes_scheduling_output, mfbom_material, mflist_line_station, new_oi_cbsx, ph84, userinfo | rs232insertmaterialsavepxa, sys_get_stt_rec, sys_getstock | — |
| public.rs232insertmaterialsavepxa(character varying, ud_smallint, ud_ma, character varying) | f | ct84, ctlo, dmvt, intem_log, mes_oi_confirm, mflist_line_station, ph84 | post_pxa, sys_getnewvoucher, sys_getstockautovoucher, sys_try_solve_duplicate_vouchers_number | — |
| public.rs232insertmaterialsavepxatest(character varying, ud_smallint, ud_ma, character varying) | f | ct84, ctlo, dmvt, intem_log, mes_oi_confirm, mflist_line_station, ph84 | post_pxa, sys_getnewvoucher, sys_getstockautovoucher, sys_try_solve_duplicate_vouchers_number | — |
| public.saveaddctkkcartoninstant(character varying) | f | activity_stamps, palletct | — | — |
| public.saveaddmateriallk_hil(character varying) | f | cdbsp, ct70bsp, ct84, ctlo, dmkho, dmlo, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_ng_confirm, mflist_line_station, ph84, start_date | post_pxa, saveaddpxa_nvl, sys_get_stt_rec, sys_getstartdate | — |
| public.saveaddmateriallk_hil(character varying, ud_smallint) | f | cdbsp, ct70bsp, ct84, ctlo, dmkho, dmlo, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_ng_confirm, mflist_line_station, ph84, start_date | post_pxa, saveaddpxa_nvl, sys_get_stt_rec, sys_getstartdate | — |
| public.saveaddmateriallk_hil(json) | f | cdbsp, ct70bsp, ct84, ctlo, dmkho, dmlo, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_ng_confirm, mflist_line_station, ph84, start_date | post_pxa, saveaddpxa_nvl, sys_get_stt_rec, sys_getstartdate | — |
| public.saveaddmateriallk_hil(json, ud_smallint) | f | cdbsp, ct70bsp, ct84, ctlo, dmkho, dmlo, dmvt, mes_oi_confirm, mes_oi_material, mes_oi_ng_confirm, mflist_line_station, ph84, start_date | post_pxa, saveaddpxa_nvl, sys_get_stt_rec, sys_getstartdate | — |
| public.saveaddpxa(character varying, ud_smallint, character varying) | f | cdbsp, ct70bsp, ct84, ctlo, dmkho, dmlo, mes_oi_confirm, ph84, start_date | post_pxa, sys_getnewvoucher, sys_getstartdate, sys_getstockautovoucher, sys_try_solve_duplicate_vouchers_number | — |
| public.saveaddpxa_demo(character varying, ud_smallint, character varying) | f | cdbsp, ct70bsp, ct84, ctlo, dmkho, dmlo, mes_oi_confirm, ph84, start_date | sys_getnewvoucher, sys_getstartdate, sys_getstockautovoucher, sys_try_solve_duplicate_vouchers_number | — |
| public.saveaddpxa_nvl(character varying, ud_smallint, character varying, character varying) | f | cdbsp, ct70bsp, ct84, ctlo, ctlo_check_hil, dmkho, dmlo, mes_oi_confirm, ph84, start_date | post_pxa, sys_getnewvoucher, sys_getstartdate, sys_getstockautovoucher, sys_try_solve_duplicate_vouchers_number | — |
| public.saveendduc(character varying) | f | dmhosokhuon, intem_log, mes_oi_confirm, mes_oi_dong_thung, mes_scheduling_output, mflist_line_station, ph74 | — | — |
| public.savepacking(character varying, ud_smallint, ud_ma, integer) | f | — | create_mes_oi_pxa, mes_insert_dt1, mes_insert_pnd, mes_insert_pnd_no_seri | — |
| public.savepacking_hil(character varying, ud_smallint, ud_ma, integer) | f | — | create_mes_oi_pxa, mes_insert_dt1, mes_insert_pnd, mes_insert_pnd_no_seri_hil, savepacking | — |
| public.savepacking_hil_v2(character varying, ud_smallint, ud_ma, integer) | f | — | create_mes_oi_pxa, mes_insert_dt1, mes_insert_pnd, mes_insert_pnd_no_seri_hil_v2, savepacking | — |
| public.savepacking_test(character varying, ud_smallint, ud_ma, integer) | f | — | create_mes_oi_pxa, mes_insert_dt1, mes_insert_pnd, mes_insert_pnd_no_seri | — |
| public.set_limit(real) | f | — | — | — |
| public.setlotnoempty(character varying) | f | dmvt | — | — |
| public.setup_confirm(character varying) | f | mes_oi_setup_may_pause, mes_oi_van_hanh_khuon | sys_convert_json | — |
| public.setup_end(character varying) | f | mes_oi_setup_may, mes_oi_setup_may_ct, mes_oi_setup_may_nvl, new_oi_cbsx | — | — |
| public.setup_get_history(character varying, character varying, integer, ud_smallint, ud_ma) | f | dmdieukienepct, mes_oi_setup_may, mes_oi_setup_may_ct | — | — |
| public.setup_get_history(character varying, character varying, integer, ud_smallint, ud_ma, character varying) | f | dmdieukienepct, mes_oi_setup_may, mes_oi_setup_may_ct | — | — |
| public.setup_start(character varying) | f | mes_oi_setup_may | mes_oi_setup_may, sys_convert_json | — |
| public.setup_stop(character varying) | f | mes_oi_setup_may_pause, mes_oi_van_hanh_khuon | sys_convert_json, sys_get_stt_rec, xacnhan_khuon | — |
| public.show_limit() | f | — | — | — |
| public.show_trgm(text) | f | — | — | — |
| public.similarity(text, text) | f | — | — | — |
| public.similarity_dist(text, text) | f | — | — | — |
| public.similarity_op(text, text) | f | — | — | — |
| public.so1_check_price(json) | f | dmbanggia, dmbanggiact, tmp_saveparam | sys_getoptions | — |
| public.so1_get_ct64_edit(character varying) | f | ct64 | sys_convert_json | — |
| public.so1_get_ctkhgh_edit(character varying) | f | ctkhgh | sys_convert_json | — |
| public.so1check_exist_in_process(character varying) | f | ct81, ctkhgh, ph64 | — | — |
| public.so1check_exist_process(character varying) | f | ct81, ctkhgh, ph64 | — | — |
| public.so1check_exist_process_old(character varying) | f | ct81, ctkhgh, ph64 | — | — |
| public.so_chithiloxuat_capnhatlo(character varying) | f | cdvt13, ct81, ct96, ct96lo, ctkhgh, dmgiamuact, dmlo, dmvt, ph81, ph96, sys_languages_data | json_get, post_to2, sys_convert_json | — |
| public.so_chithiloxuat_checkphatsinh(json) | f | ct81 | json_get, sys_convert_json | — |
| public.so_chithiloxuat_get_tonlo(character varying) | f | cdvt13, ct81, ct96, ct96lo, dmgiamuact, dmlo, dmvt, ph81, ph96, sys_languages_data | json_get, sys_convert_json | — |
| public.so_chithiloxuat_getdata(character varying) | f | ct81, ct96, ct96lo, ctkhgh, dmvt, ph96 | json_get, sys_json_get | — |
| public.so_chithiloxuat_phanbolo(character varying) | f | ct96lo, ctkhgh, dmvt | json_get, sys_convert_json | — |
| public.so_getgiacd(text) | f | dmgiacdsale, dmgiacdsalect, dmkh | sys_json_get | — |
| public.so_getgianhmay(text) | f | dmgianhmaysale, dmgianhmaysalect, dmkh | sys_json_get | — |
| public.so_getgiavc(text) | f | dmgiavcsale, dmgiavcsalect | sys_json_get | — |
| public.so_getgiavt(text) | f | dmgiavtsale, dmgiavtsalect | sys_json_get | — |
| public.so_to2_delete_old_ct96lo(json) | f | ct96lo | — | — |
| public.so_to2_get_tonlo(text) | f | cdvt13, ct81, ct96, ct96lo, ctkhgh, dmlo, dmvt, ph81, ph96, sys_languages_data | json_get, sys_convert_json | — |
| public.so_to2_updatect96(character varying) | f | ct96, ct96lo, ctkhgh, dmvt, ph96 | — | — |
| public.sobc2chitieu(character varying) | f | ct76, ct81, dmkh, dmvt, ph76, ph81, sys_dmtt, sys_languages_data, sys_listoptions | convert_json, getwordcount, getwordnum, json_get, sys_getinsertgroup, sys_getoptions, sys_getrolerecord | — |
| public.sobccostdown(character varying) | f | ct76, ct81, dmnhvt, dmvt, ph76, ph81, sys_languages_data, sys_listoptions | convert_json, getwordnum, json_get, pobccostdown, sys_getinsertgroup | — |
| public.sobcdskh(character varying) | f | ct81, dmkh, dmvt, ph76, ph81, start_date, sys_dmtt | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.sobcdsnhvt(character varying) | f | ct81, dmnhvt, dmvt, ph81, start_date, sys_dmtt, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.sobclsdonhang(character varying) | f | ct64_import, ctkhgh, dmvt, ph64, sys_languages | convert_json, json_get | — |
| public.sobclsgia(character varying) | f | dmbanggia, dmbanggiact, dmvt | convert_json, json_get | — |
| public.sobcptthoigian(character varying) | f | ct81, dmvt, ph81, sys_dmtt, sys_languages_data, sys_listoptions | convert_json, formatnum, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord | — |
| public.sobcquytrinhbh(character varying) | f | ct64, ct81, ct96, dmvt, ph64, ph81, ph96, sys_dmmagd, sys_dmtt, sys_languages_data | convert_json, json_get, sys_getrolerecord | — |
| public.sobcquytrinhdoitra(character varying) | f | ct66, ct76, ct81, dmvt, ph66, ph76, ph81, sys_dmmagd, sys_dmtt, sys_languages_data | convert_json, json_get, sys_getrolerecord | — |
| public.sobcthdskh(character varying) | f | ct70, dmkh, dmnhvt, dmvt, start_date, sys_languages_data | convert_json, inlist, json_get, sys_getstartdate | — |
| public.sobcthkehoachbh(character varying) | f | ct66, ct76, ct81, dmds, dmdsnvbh, dmkh, ph76, ph81, start_date, sys_dmtt, sys_languages_data, sys_options | convert_json, json_get, sys_getendmonth, sys_getrolerecord, sys_getstartdate, sys_getstartmonth | — |
| public.sobctiendogh(character varying) | f | ct64, ct81, ctkhgh, dmkh, dmvt, ph64, ph81, ph96, sys_dmtt, sys_languages_data, sys_options, userinfo | convert_json, json_get, sys_getrolerecord | — |
| public.sobctinhtrangdoihang(character varying) | f | ct66, ct76, ct81, ct96, ctkhgh, dmvt, ph66, sys_dmmagd, sys_languages_data | convert_json, json_get, sys_getrolerecord | — |
| public.sobctonghopbh(character varying) | f | dmkh, ph81, sys_dmtt, sys_languages_data, sys_listoptions, sys_options | convert_json, formatnum, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord | — |
| public.sobkbaogia(character varying) | f | ct61, ct61tg, dmkh, dmvt, ph61, sys_dmtt, sys_gridconfig, sys_languages_data | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.sobkcthangtralai(character varying) | f | ct76, dmkh, dmvt, ph61, ph76, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.sobkdonhang(character varying) | f | ct64, ctkhgh, dmkh, dmvt, ph64, sys_dmtt, sys_gridconfig, sys_languages_data, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.sobkdonhang_old(character varying) | f | ct64, ctkhgh, dmkh, dmvt, ph64, sys_dmtt, sys_gridconfig, sys_languages_data, userinfo | convert_json, formatnum, json_get, sobkdonhang, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.sobkdubaotieuthu(character varying) | f | mfdmfc, mfdmfc1, sys_languages_data, sys_listoptions, userinfo | convert_json, formatnum, json_get | — |
| public.sobkhda(character varying) | f | ct81, ctkhgh, ctlo, dmbanggiact, dmkh, dmvitrigiaohangkh, dmvt, intem_log, ph81, sys_dmmagd, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options, tmp_saveparam, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.sobkhdvat(character varying) | f | ct81bgt, ct81gt, dmkh, dmvt, ph81, ph81gt, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.sobkinvoice(character varying) | f | ctinpackct, ctkhgh, dmdkthuongmai, dmkh, dmvt, ph64, phinpack, sys_dmtt, sys_gridconfig, sys_languages_data, sys_listoptions, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.sobklenhgiaohang(character varying) | f | ct81, ct96, ct96lo, ctkhgh, dmkh, dmvt, ph96, sys_dmtt, sys_gridconfig, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.sobkycdoitra(character varying) | f | ct66, dmkh, dmvt, dmvv, ph66, sys_dmtt, sys_gridconfig, sys_languages_data, sys_options, userinfo | convert_json, formatnum, json_get, sys_getrolerecord, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search | — |
| public.socheck_duplicate_ds_ma_dvcs(character varying, character varying, character varying, integer, integer, character varying) | f | dmbanggia, dmdvcs | — | — |
| public.songaytrong_moithang(character varying, character varying) | f | date | songaytrongthang | — |
| public.songaytrongthang(double precision, double precision) | f | date, mfdmngaynghile | — | — |
| public.sosoctcongno1kh(character varying) | f | cdkh, ct00, ct77, ct81gt, ctdsbh, ctgt30, dmkh, dmtk0, dmvt, ph71, ph81gt, start_date, sys_dmct, sys_languages_data | convert_json, json_get, post_pna, sys_getstartdate | — |
| public.sothban(character varying) | f | ct81, dmnhvt, dmvt, ph81, sys_dmtt, sys_languages_data, sys_listoptions, sys_options | convert_json, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord | — |
| public.sothbanct(character varying) | f | ct76, ct81, dmkh, dmvt, ph76, ph81, sys_dmtt, sys_languages_data, sys_options | convert_json, json_get, sys_getrolerecord, sys_search_dynamic_cols | — |
| public.sothtralai(character varying) | f | ct76, dmnhvt, dmvt, ph76, sys_dmtt, sys_languages_data, sys_listoptions, sys_options | convert_json, getwordnum, json_get, sys_getinsertgroup, sys_getrolerecord | — |
| public.sotranstatus(date, date, character varying, character varying, character varying, character varying, character varying, character varying) | f | ct64, ct81, ph64 | — | — |
| public.soupdate_dmbanggiact_after_save_baogia(character varying) | f | ct61, ct61tg, dmbanggia, dmbanggiact, ph61 | — | — |
| public.soupdate_dmbanggiact_after_save_baogia_old(character varying) | f | ct61, dmbanggia, dmbanggiact, ph61 | — | — |
| public.soupdatestatus_hda(json) | f | ct81, ctkhgh, ph64, ph81, ph96, schema_columns, sys_dmct, sys_dmtt, sys_vertdata, tmp_params | json_get, post_hda, sys_convert_json | — |
| public.soupdatestatus_hda_old(json) | f | ct81, ctkhgh, ph64, ph81, ph96, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, post_hda, sys_convert_json | — |
| public.soupdatestatus_hda_thanhtest(json) | f | ct81, ctkhgh, ph64, ph81, ph96, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get | — |
| public.splitboxdeleteactivitystamps(json) | f | activity_stamps | — | — |
| public.strict_word_similarity(text, text) | f | — | — | — |
| public.strict_word_similarity_commutator_op(text, text) | f | — | — | — |
| public.strict_word_similarity_dist_commutator_op(text, text) | f | — | — | — |
| public.strict_word_similarity_dist_op(text, text) | f | — | — | — |
| public.strict_word_similarity_op(text, text) | f | — | — | — |
| public.sys_advancesearch_paramconfig(text, text) | f | sys_advance_search_params, sys_lookupconfig, sys_reportoptconfig, sys_reportparams | — | — |
| public.sys_approve_info(character varying, character varying) | f | sys_dmtt, userinfo, voucher_test | — | — |
| public.sys_approve_info(character varying, character varying, character varying) | f | sys_dmtt, sys_languages, userinfo | — | — |
| public.sys_approvedm(ud_smallint, character varying, character varying, json) | f | schema_columns | inlist2 | — |
| public.sys_arrjson_to_textwhere(character varying) | f | — | json_get, sys_json_get | — |
| public.sys_auto_instrument(text) | f | cdbsp, cdvt, ct70, ct70bsp, ctkk, dmkho, dmkykk, dmqddvt, dmvitri, dmvt, phkk, record_format, start_date, sys_dmsoct, sys_options, sys_voucher_numberformat | get_stock_by_batch, sys_convert_json, sys_get_so_ct, sys_get_stt_rec, sys_getstartdate, sys_json_get | — |
| public.sys_avoid_injection_dashboard(text) | f | sys_dashboard_params, sys_dashboard_widget, sys_overview_widget | sys_json_get | — |
| public.sys_category_export_return_json(text) | f | schema_columns, sys_command, sys_dmmagd, sys_dmtt, sys_gridconfig, sys_languages, sys_languages_data, sys_listinfo, sys_listjoin, sys_options, userinfo | inlist2, sys_convert_json, sys_getlistrole, sys_getrolerecord, sys_json_get, sys_json_to_updatequery, sys_json_to_wherequery, sys_search_dynamic_cols, sys_voucher_where_ct | — |
| public.sys_category_export_return_json_test(text) | f | schema_columns, sys_command, sys_dmmagd, sys_dmtt, sys_gridconfig, sys_languages, sys_languages_data, sys_listinfo, sys_listjoin, sys_options, userinfo | inlist2, json_object_delete_keys, sys_convert_json, sys_getlistrole, sys_getrolerecord, sys_json_get, sys_json_to_updatequery, sys_json_to_wherequery, sys_search_dynamic_cols, sys_voucher_where_ct | — |
| public.sys_category_return(text) | f | schema_columns, sys_command, sys_dmtt, sys_gridconfig, sys_listinfo, sys_listjoin, userinfo | create_schema_info, inlist2, json_get, sys_convert_json, sys_gethistory_modified, sys_getleftjoin_df, sys_getlistrole, sys_getrolerecord, sys_json_get, sys_json_to_updatequery, sys_json_to_wherequery, sys_lookup_return, sys_search_dynamic_cols, test_category_return, test_voucher_where_ct | — |
| public.sys_category_return_test(text) | f | schema_columns, sys_command, sys_dmtt, sys_gridconfig, sys_languages_data, sys_listinfo, sys_listjoin, userinfo | create_schema_info, inlist2, sys_category_return, sys_convert_json, sys_gethistory_modified, sys_getleftjoin_df, sys_getlistrole, sys_getrolerecord, sys_json_get, sys_json_to_updatequery, sys_json_to_wherequery, sys_lookup_return, sys_search_dynamic_cols, test_voucher_where_ct | — |
| public.sys_check_data_in(date, date, character varying, integer) | f | cdbsp, cdvt, cdvt13, ct70, ct70bsp, ct74, ct77, ct81, ct84, ct85, dmcdgt, dmdvt, dmkh, dmkho, dmlo, dmtk0, dmvitri, dmvt, dmvv, ph74, ph76, ph77, ph81, ph84, ph85, ph86 | sys_getoptions, sys_getstartdate | — |
| public.sys_check_inventory_input(json) | f | cdvt13, ct77, ctlo, dmkho, dmvt, sys_dmtt | json_get, sys_convert_json | — |
| public.sys_check_lockdata(character varying, character varying, character varying, date, integer) | f | ph96, sys_lockdata, sys_lockdatauser | — | — |
| public.sys_check_nested_day(character varying, character varying, character varying, character varying) | f | — | — | — |
| public.sys_checkbeforesave_inventory_in(json) | f | cdvt13, ct76, ctlo, dmkho, dmvt, sys_dmtt | json_get, sys_convert_json | — |
| public.sys_checkbeforesave_inventory_in2(json) | f | cdvt13, ct77, ctlo, dmkho, dmvt, sys_dmtt | json_get, sys_checkbeforesave_inventory_in, sys_convert_json | — |
| public.sys_checkbeforesave_inventory_out(json) | f | cdvt13, ctlo, dmkho, dmvt, sys_dmtt, tmp_params | json_get | — |
| public.sys_checkbeforesave_inventory_out2(json) | f | cdvt13, ct77, ctlo, dmkho, dmvt, sys_dmtt | json_get, sys_checkbeforesave_inventory_out, sys_convert_json | — |
| public.sys_checkbeforesave_lockdata(character varying, character varying, character varying) | f | sys_lockdatauser, userinfo | inlist2 | — |
| public.sys_checkduplvouchernumber(ud_ma, ud_ma, ud_stt_rec, ud_so_ct, ud_ngay) | f | sys_dmct, sys_dmsoct, sys_voucher_numberformat | sys_get_so_ct | — |
| public.sys_checklogin(text, text) | f | dmnvbh, mflist_line_station_account, userinfo | — | — |
| public.sys_checkserial_duplicate(text) | f | dmsoseri | — | — |
| public.sys_checkuserlicence(json) | f | dmdvcs, sys_application, userinfo | sys_json_get | — |
| public.sys_ckeckfunexits(character varying) | f | — | — | — |
| public.sys_comboboxdata_advancesearch(text) | f | — | sys_advancesearch_paramconfig, sys_comboboxdata_multi, sys_comboboxdata_single, sys_convert_json, sys_formatbool, sys_getunitsbyuser, sys_json_get, sys_reportparamconfig | — |
| public.sys_comboboxdata_multi(text) | f | sys_gridconfig, sys_listjoin, sys_reportoptconfig, sys_reportparams | inlist2, sys_convert_json, sys_json_get | — |
| public.sys_comboboxdata_report(text) | f | — | sys_comboboxdata_multi, sys_comboboxdata_single, sys_convert_json, sys_formatbool, sys_getunitsbyuser, sys_json_get, sys_reportparamconfig | — |
| public.sys_comboboxdata_single(text) | f | sys_reportparams | inlist, inlist2, sys_convert_json, sys_json_get | — |
| public.sys_comboboxdata_single_db(text) | f | sys_languages_data, sys_reportparams | inlist, inlist2, sys_convert_json, sys_json_get | — |
| public.sys_comboboxdata_voucherdf(text) | f | — | sys_comboboxdata_multi, sys_comboboxdata_single, sys_convert_json, sys_formatbool, sys_getrolerecord, sys_json_get, sys_voucherdf_paramconfig | — |
| public.sys_comboboxdata_widget(text) | f | — | sys_comboboxdata_multi, sys_comboboxdata_single, sys_convert_json, sys_formatbool, sys_json_get, sys_widgetparamconfig | — |
| public.sys_convert_json(text) | f | — | — | — |
| public.sys_convert_paramsdefault_dashboard(text, text) | f | date | sys_week_to_date | — |
| public.sys_convert_paramsdefault_dashboard(text, text, text) | f | date, sys_dashboard_params | sys_week_to_date | — |
| public.sys_dashboard_app(bigint, text, text, integer, integer, text) | f | sys_dashboard_params, sys_dashboard_view, sys_dashboard_widget, sys_languages_data | inlist2 | — |
| public.sys_dashboard_group(text) | f | sys_dashboard_group | sys_convert_json, sys_json_get | — |
| public.sys_dashboard_module(bigint, text, text, integer, integer) | f | sys_dashboard_params, sys_dashboard_view, sys_dashboard_widget | inlist2, sys_convert_paramsdefault_dashboard, sys_date_convert_dashboard | — |
| public.sys_date_convert_dashboard(text, text) | f | — | — | — |
| public.sys_dblink_connect(character varying) | f | — | — | — |
| public.sys_delete_dasboard_role(json) | f | sys_dashboard_group, sys_dashboard_view, sys_roleuser | sys_getlistrole, sys_json_get | — |
| public.sys_document_filename(text) | f | sys_document | sys_formatnum, sys_json_get | — |
| public.sys_document_getlist(text, text, ud_smallint, text) | f | dmnvbh, sys_document, userinfo | inlist2 | — |
| public.sys_document_insidefolder(text, integer, text, text, ud_smallint, text) | f | dmnvbh, sys_document, userinfo | sys_document_getlist | — |
| public.sys_document_role(integer, integer, text, text) | f | dmbp, dmnvbh, sys_document, sys_languages, userinfo | — | — |
| public.sys_document_update(integer, integer, integer) | f | sys_document | — | — |
| public.sys_dynamic_unpivot(json, json) | f | — | inlist2 | — |
| public.sys_editcodeid(character varying, character varying, character varying) | f | schema_columns, sys_listinfo | sys_getwordcount, sys_getwordnum | — |
| public.sys_excel_import_insertconfig(character varying, character varying) | f | schema_columns, sys_dmct, sys_excel_config, sys_gridconfig, sys_listinfo, sys_options | sys_excel_importconfig | — |
| public.sys_excel_importcheck(json, text, json) | f | columns, dmkho, dmqddvt, dmvt, schema_columns, schema_key_column_usage, sys_dmct, sys_dmnamtc, sys_dmtt, sys_gridconfig, sys_languages, sys_listinfo, sys_listoptions | kk1_getvattu_tonkho, sys_excel_importconfig, sys_getrolerecord, sys_json_get | — |
| public.sys_excel_importconfig(text, text) | f | dmbanggiact, schema_columns, sys_excel_config, sys_gridconfig, sys_languages_data, sys_listinfo, sys_lookupconfig, sys_options, sys_options_numeric | sys_gettablefrom | — |
| public.sys_exists_process(character varying, integer, character varying) | f | sys_vertdata | — | — |
| public.sys_existsid(character varying) | f | — | — | — |
| public.sys_existsprocess(character varying, character varying, character varying) | f | sys_languages_data, sys_vertdata | — | — |
| public.sys_formatbool(character varying) | f | — | — | — |
| public.sys_formatdate(character varying) | f | — | — | — |
| public.sys_formatnum(character varying) | f | — | — | — |
| public.sys_generate_create_table_statement(character varying) | f | — | — | — |
| public.sys_generate_create_type_statement(character varying) | f | — | — | — |
| public.sys_get_bom_all(json) | f | dmvt, mfbom, mfbom_material | sys_getoptions, sys_json_get | — |
| public.sys_get_format_id(character varying, character varying, character varying, character varying, boolean, integer, character varying) | f | mf_bangtinhnlsx | — | — |
| public.sys_get_list_dashboard_ct(json) | f | sys_command, sys_dashboard_view | sys_json_get | — |
| public.sys_get_listmodule(ud_smallint) | f | sys_application, userinfo | inlist2 | — |
| public.sys_get_lot_number(ud_ma, ud_ma) | f | record_format, sys_lot_numberformat | — | — |
| public.sys_get_lot_number(ud_ma, ud_ma, character varying) | f | record_format, sys_lot_numberformat | — | — |
| public.sys_get_lot_number(ud_ma, ud_ma, date) | f | record_format, sys_lot_numberformat | — | — |
| public.sys_get_quantity_process(json) | f | ct74, ph64, schema_columns, sys_dmct, sys_vertdata | json_get | — |
| public.sys_get_search_dashboard(json) | f | sys_db_config_params, sys_db_id, sys_db_list_time, sys_languages_data | sys_comboboxdata_single_db, sys_json_get | — |
| public.sys_get_so_ct(ud_ma, ud_ma, ud_ma, character varying) | f | record_format, sys_voucher_numberformat | — | — |
| public.sys_get_so_ct_old(ud_ma, ud_ma, ud_ma, character varying) | f | record_format, sys_voucher_numberformat | — | — |
| public.sys_get_status_report_by_user(ud_int) | f | sys_actionrights, sys_command, sys_dmtt, sys_reportrights, sys_reports, sys_role_actionrights, sys_role_reportrights, sys_roleuser, userinfo | sys_getlistrole, sys_getmaxstatus | — |
| public.sys_get_stt_rec(character) | f | sys_options | — | — |
| public.sys_get_vitri_df(json) | f | dmkho, dmvitri, sys_voucher_valdefault | sys_json_get | — |
| public.sys_getcolumn_bytable(text) | f | schema_columns, sys_gridconfig | — | — |
| public.sys_getdashboard_byrole(bigint, text) | f | sys_command, sys_dashboard_widget | inlist2, sys_getlistrole | — |
| public.sys_getdata_app() | f | sys_application | — | — |
| public.sys_getdata_send_notifications(character varying) | f | sys_config_notifications, sys_config_notifications_user, sys_devicetokens, sys_dmtt, sys_languages_data, sys_listinfo, sys_tokens, sys_unreadnotify | sys_json_get | — |
| public.sys_getdatafromprevious(text) | f | ct61, ct64, ct91, ct94, ct96, ctkhgh, ctkhnh, ctkk, ctlsx, ctqc, ctycn, dmlo, dmmack, dmthue, dmthuenk, dmvitrigiaohangkh, dmvt, ph61, ph64, ph94, ph96, phqc, phtgb, schema_columns, sys_dmct, sys_dmtt, sys_vertdata, tmp_saveparam | convert_json, json_get, sys_arrjson_to_textwhere, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct, test_getdatafromprevious | — |
| public.sys_getendmonth(integer, integer) | f | — | — | — |
| public.sys_getexcelconfig(json) | f | schema_columns, schema_key_column_usage, sys_dmct, sys_excel_config, sys_gridconfig, sys_languages_data, sys_listinfo, sys_options | sys_json_get | — |
| public.sys_gethistory_modified(character varying) | f | — | — | — |
| public.sys_getinsertgroup(json) | f | sys_languages_data | getwordcount, getwordnum, json_get | — |
| public.sys_getinsertgroup_pivot(json) | f | dmnhvt, sys_languages_data | getwordcount, getwordnum, json_get | — |
| public.sys_getitemprice(json) | f | dmbanggia, dmbanggiact, dmkh | sys_getoptions, sys_json_get | — |
| public.sys_getleftjoin_df(character varying, character varying) | f | sys_listinfo | — | — |
| public.sys_getlistdatabyid(text) | f | schema_columns, sys_listinfo | sys_convert_json, sys_isexistlistid, sys_json_get | — |
| public.sys_getlistoptions(character varying, character varying, character varying) | f | sys_languages_data, sys_listoptions | — | — |
| public.sys_getlistrole(ud_int, ud_char50) | f | sys_actionrights, sys_command, sys_dmtt, sys_role_actionrights, sys_roledt, sys_roleuser, sys_userrights, userinfo | — | — |
| public.sys_getmaubc_byuser(text) | f | sys_languages_data, sys_reportrights, sys_reports, sys_role_reportrights, sys_roleuser, userinfo | inlist, sys_convert_json, sys_getunitsbyuser, sys_json_get | — |
| public.sys_getmaubc_byuser(ud_smallint, character varying) | f | sys_reportrights, sys_reports, sys_role_reportrights, sys_roleuser, userinfo | — | — |
| public.sys_getmaxcodedashboard(integer) | f | sys_dashboard_group | — | — |
| public.sys_getmaxstatus(ud_int, character varying) | f | sys_actionrights, sys_command, sys_dmtt, sys_role_actionrights, sys_roleuser, userinfo | — | — |
| public.sys_getmaxstatus(ud_int, character varying, ud_boolean) | f | sys_actionrights, sys_command, sys_dmtt, sys_role_actionrights, sys_roleuser, userinfo | inlist2 | — |
| public.sys_getmenulist(ud_int, character varying) | f | sys_command, sys_dmct, sys_dmtt, sys_listinfo, sys_menuinfo, sys_menuinfo_custom, sys_vertdata, userinfo | inlist2, sys_getlistrole, sys_getmaxstatus | — |
| public.sys_getnewvoucher(text) | f | dmdvcs, dmnt, dmtgnt, schema_columns, sys_dmsoct, sys_options, sys_voucher_valdefault, sys_voucher_valdefault_handy | inlist2, sys_convert_json, sys_get_so_ct, sys_get_stt_rec, sys_json_get | — |
| public.sys_getoptions(character varying) | f | sys_options | — | — |
| public.sys_getoptions(character varying, character varying) | f | sys_listoptions | — | — |
| public.sys_getprocess(text) | f | ctinpackct, ph96, sys_dmct, sys_dmmagd, sys_languages_data, sys_process | sys_convert_json, sys_json_get | — |
| public.sys_getprocess2(text) | f | ctinpackct, ph96, sys_dmct, sys_dmmagd, sys_languages_data, sys_process | sys_convert_json, sys_getprocess, sys_json_get | — |
| public.sys_getprocess_temp(text) | f | ctinpackct, ph96, sys_dmct, sys_dmmagd, sys_languages_data, sys_process | sys_convert_json, sys_json_get | — |
| public.sys_getroledt(json) | f | sys_command, sys_dmtt, sys_languages_data, sys_reports, sys_role, sys_role_actionrights, sys_role_reportrights, sys_roledt, tmp_saveparam, userinfo | sys_dynamic_unpivot, sys_get_status_report_by_user, sys_getlistrole, sys_json_get | — |
| public.sys_getrolerecord(text) | f | dmkho, schema_columns, userinfo | sys_convert_json, sys_json_get | — |
| public.sys_getstartdate(date) | f | sys_dmnamtc | — | — |
| public.sys_getstartmonth(integer, integer) | f | — | — | — |
| public.sys_getstatusbymact(character varying) | f | sys_command, sys_dmtt, sys_listinfo | — | — |
| public.sys_getstatusbymact_report(text) | f | sys_dmtt | sys_convert_json, sys_json_get | — |
| public.sys_getstatusidtem(text) | f | ctlo, ph74, ph77, ph81, ph84, ph85, ph86, sys_dmct | dblink, sys_convert_json, sys_dblink_connect, sys_json_get | dblink |
| public.sys_getstock(json) | f | cdvt13, ct70, ct81, ct96lo, dmkho, ph81, ph96, sys_dmct | — | — |
| public.sys_getstock_old(json) | f | cdvt13 | sys_getstock | — |
| public.sys_getstockautovoucher(json) | f | cdvt, ct70, start_date | sys_getstartdate, sys_getstock | — |
| public.sys_getstocksbyuser(text) | f | dmkho, userinfo | inlist2, sys_convert_json, sys_getunitsbyuser, sys_json_get | — |
| public.sys_gettablefrom(text, text) | f | sys_dmtt, sys_lookupconfig | — | — |
| public.sys_gettygiant(ud_ngay) | f | dmnt, dmtgnt | — | — |
| public.sys_getunitsbyuser(text) | f | dmdvcs, userinfo | inlist2, sys_convert_json, sys_formatnum, sys_json_get | — |
| public.sys_getunitsbyuser_login(character varying) | f | dmdvcs, userinfo | inlist2 | — |
| public.sys_getvoucherct(json) | f | ct88n, sys_dmct | json_get | — |
| public.sys_getwordcount(character varying) | f | — | charindex | — |
| public.sys_getwordcount(character varying, character varying) | f | — | charindex | — |
| public.sys_getwordnum(character varying, character varying, smallint) | f | — | charindex | — |
| public.sys_getwordnum(character varying, smallint) | f | — | charindex | — |
| public.sys_gridinfo_fromwin(character varying) | f | — | dblink, sys_convert_json, sys_json_get | dblink |
| public.sys_gridmenu_json(text) | f | sys_command, sys_dmct, sys_dmtt, sys_gridconfig, sys_languages, sys_languages_data, sys_lookupconfig, sys_options, sys_reports | inlist2, sys_convert_json, sys_json_get | — |
| public.sys_historyaction_list(text) | f | sys_languages, sys_languages_data, sys_listoptions | dblink, inlist2, sys_convert_json, sys_dblink_connect, sys_json_get | dblink |
| public.sys_isexistid(character varying, character varying) | f | — | sys_getwordcount, sys_getwordnum | — |
| public.sys_isexistlistid(character varying, character varying) | f | sys_listinfo | sys_getwordcount, sys_getwordnum, sys_isexistid | — |
| public.sys_json_from_pivottable(character varying, character varying, character varying, character varying, character varying, integer) | f | schema_columns, sys_gridconfig | — | — |
| public.sys_json_get(json, character varying) | f | — | — | — |
| public.sys_json_object_delete_keys(json, text[]) | f | — | — | — |
| public.sys_json_to_tablequery(character varying, json, json) | f | — | — | — |
| public.sys_json_to_updatequery(text) | f | — | json_get | — |
| public.sys_json_to_updatequery_vertdata(text) | f | — | inlist2, sys_json_get | — |
| public.sys_json_to_wherequery(text, text) | f | sys_gridconfig | sys_json_get, sys_json_to_wherequery_new, sys_json_to_wherequery_new2, sys_where_search | — |
| public.sys_json_to_wherequery_new(text, text) | f | — | sys_json_get, sys_json_to_wherequery_new2, sys_where_search | — |
| public.sys_json_to_wherequery_new2(text, text) | f | — | sys_json_get, sys_json_to_wherequery_new, sys_where_search | — |
| public.sys_lang_insert(text, text) | f | — | sys_convert_json, sys_json_get | — |
| public.sys_lang_insert_advance(text, text, text, text, text, integer) | f | sys_advance_search_params, sys_command, sys_dashboard_params, sys_dmct, sys_gridconfig, sys_languages_data, sys_lookupconfig, sys_reportparams, sys_reports, sys_vertdata_params, sys_voucher_valdefault | — | — |
| public.sys_lang_update(text, text) | f | — | sys_convert_json, sys_json_get | — |
| public.sys_listconfig_tg() | f | sys_gridconfig, sys_listjoin | — | — |
| public.sys_lookup_batch(text) | f | cdvt13, ct70bsp, ct81, ct96lo, dmkho, dmlo, dmvt, ph81, ph96, sys_batchserial_config, sys_dmct | inlist2, sys_convert_json, sys_formatnum, sys_json_get | — |
| public.sys_lookup_dmtt(text) | f | sys_dmct, sys_dmtt | sys_convert_json, sys_json_get | — |
| public.sys_lookup_func_mau(text) | f | dmvt | convert_json, json_get, sys_excel_importcheck | — |
| public.sys_lookup_getunitsbyuser(text) | f | dmdvcs, userinfo | inlist2, sys_convert_json, sys_formatnum, sys_getunitsbyuser, sys_json_get | — |
| public.sys_lookup_lo_ql(text) | f | dmlo | json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.sys_lookup_mfdmbom1(text) | f | dmvt, mfbom, mfbom_material | sys_convert_json, sys_formatnum, sys_json_get | — |
| public.sys_lookup_mfdmbom_step(text) | f | mfbom, mfbom_step | json_get, sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.sys_lookup_pos(text) | f | cdvt13, dmvitri, dmvt, sys_dmct | sys_convert_json, sys_formatnum, sys_json_get | — |
| public.sys_lookup_return(text) | f | mflist_step, schema_columns, sys_command, sys_gridconfig, sys_listinfo, sys_lookupconfig, sys_reportparams | inlist2, sys_convert_json, sys_getrolerecord, sys_json_get, sys_json_to_updatequery, sys_json_to_wherequery, sys_search_dynamic_cols, sys_where_search_advance | — |
| public.sys_lookup_widget(text) | f | sys_command, sys_dashboard_widget | convert_json, sys_formatnum, sys_getlistrole, sys_json_get, sys_search_dynamic_cols | — |
| public.sys_menu_main(ud_int) | f | sys_command, sys_dmct, sys_dmtt, userinfo | sys_getlistrole | — |
| public.sys_menu_main2(ud_int) | f | sys_command, userinfo | sys_getlistrole | — |
| public.sys_notify(ud_smallint, character varying, character varying) | f | dmct, nchistory, userinfo | inlist2 | — |
| public.sys_notify_approval(ud_smallint, character varying, character varying) | f | dmct, nchistory, userinfo | inlist2 | — |
| public.sys_notify_task(ud_smallint, character varying, character varying) | f | nchistory, sys_notice, sys_task_hub, userinfo | — | — |
| public.sys_overview_allwidget(bigint, text) | f | sys_overview_view, sys_overview_widget | inlist2 | — |
| public.sys_overview_statetrue(bigint, text, integer, integer) | f | sys_overview_view, sys_overview_widget | inlist2, sys_convert_paramsdefault_dashboard | — |
| public.sys_pivot_return_json(text) | f | sys_gridconfig, sys_languages_data, sys_options | sys_convert_json, sys_json_get | — |
| public.sys_pivot_return_json_hatest(text) | f | sys_gridconfig, sys_languages_data, sys_options | pobclsgia_test, sys_convert_json, sys_json_get | — |
| public.sys_report_export_return_json(text) | f | sys_gridconfig, sys_languages, sys_languages_data, sys_listoptions, sys_options, sys_reportparams, tmp_saveparam | sys_convert_json, sys_json_get, sys_pivot_return_json | — |
| public.sys_report_export_return_json_old(text) | f | sys_gridconfig, sys_languages, sys_languages_data, sys_options, sys_reportparams | sys_convert_json, sys_json_get, sys_report_export_return_json | — |
| public.sys_reportparamconfig(text, text) | f | sys_lookupconfig, sys_reportoptconfig, sys_reportparams | — | — |
| public.sys_role(text) | f | sys_dmtt, sys_languages_data, sys_role, sys_roleuser, userinfo | sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.sys_roledt(character varying, ud_smallint) | f | sys_command, sys_dmtt, sys_languages_data, sys_reports, sys_role, sys_role_actionrights, sys_role_reportrights, sys_roledt, sys_tokens, userinfo | sys_dynamic_unpivot, sys_get_status_report_by_user, sys_getlistrole, test_roledt | — |
| public.sys_search_dynamic_cols(text) | f | schema_columns, sys_command, sys_gridconfig | sys_convert_json, sys_json_get, sys_where_search | — |
| public.sys_search_menu_main(text) | f | sys_command, sys_languages_data | inlist, sys_convert_json, sys_json_get, sys_menu_main | — |
| public.sys_test(text) | f | sys_dmtt, userinfo | sys_convert_json, sys_getlistrole, sys_json_get, sys_search_dynamic_cols | — |
| public.sys_testgetprice(integer, character varying, character varying) | f | cdvt, ct70 | inlist | — |
| public.sys_try_solve_duplicate_vouchers_number(json) | f | sys_dmsoct | sys_get_so_ct, sys_json_get | — |
| public.sys_try_solve_duplicate_vouchers_number_check(json) | f | sys_dmsoct | sys_get_so_ct, sys_json_get | — |
| public.sys_updatestatus(json) | f | ct74, ct76, ct84, ct96, ctdnv, ctkk, ph74, ph76, ph84, ph94, ph96, phdnv, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, post_hdf, post_po1, post_to2, sys_convert_json | — |
| public.sys_updatestatus_backup(json) | f | ct76, ct84, ct96, ctkk, ph76, ph94, ph96, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, post_hdf, post_po1, post_to2, sys_updatestatus | — |
| public.sys_updatestatus_test(json) | f | ct76, ct96, ctkk, ph76, ph96, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, post_hdf, post_to2 | — |
| public.sys_userinfodata(text) | f | dmbp, sys_dmtt, sys_languages_data, userinfo | sys_convert_json, sys_json_get, sys_search_dynamic_cols | — |
| public.sys_userrights(json) | f | sys_actionrights, sys_command, sys_dmtt, sys_languages_data, sys_reportrights, sys_reports, sys_userrights, userinfo | sys_dynamic_unpivot, sys_get_status_report_by_user, sys_getlistrole, sys_json_get, test_roledt, test_userrights | — |
| public.sys_userrights(ud_smallint, ud_smallint) | f | sys_actionrights, sys_command, sys_dmtt, sys_languages_data, sys_reportrights, sys_reports, sys_tokens, sys_userrights, userinfo | sys_dynamic_unpivot, sys_get_status_report_by_user, sys_getlistrole, test_roledt | — |
| public.sys_vertdata_columnsct(character varying, character varying) | f | ct81, schema_columns | — | — |
| public.sys_vertdata_combo_multi(text) | f | sys_gridconfig, sys_listjoin, sys_reportparams, sys_vertdata_optconfig | inlist2, sys_convert_json, sys_formatnum, sys_json_get | — |
| public.sys_vertdata_combo_single(text) | f | sys_vertdata_params | inlist, inlist2, sys_convert_json, sys_json_get | — |
| public.sys_vertdata_combobox(text) | f | — | sys_convert_json, sys_formatbool, sys_json_get, sys_reportparamconfig, sys_vertdata_combo_multi, sys_vertdata_combo_single, sys_vertdata_paramconfig | — |
| public.sys_vertdata_paramconfig(text, text) | f | sys_lookupconfig, sys_reportoptconfig, sys_reportparams, sys_vertdata_params | — | — |
| public.sys_voucher_before_post(character varying) | f | ct81, ct81gt, ph64, ph81gt, ph85, schema_columns, sys_dmct, sys_dmtt, sys_vertdata, sys_voucher_valdefault | — | — |
| public.sys_voucher_where_ct(text) | f | sys_advance_search_params, sys_listinfo | sys_category_return, sys_convert_json, sys_json_get | — |
| public.sys_voucher_where_ct_impro(text) | f | sys_advance_search_params, sys_listinfo | sys_convert_json, sys_json_get | — |
| public.sys_voucher_where_ct_test(text) | f | sys_advance_search_params, sys_listinfo | inlist, inlist2, sys_convert_json, sys_json_get, sys_voucher_where_ct | — |
| public.sys_voucherdf_paramconfig(text, text, text) | f | sys_languages_data, sys_lookupconfig, sys_reportoptconfig, sys_voucher_valdefault | — | — |
| public.sys_voucherdf_update(text) | f | sys_voucher_valdefault | sys_convert_json | — |
| public.sys_vouchervaldefault(text) | f | sys_voucher_valdefault | sys_convert_json, sys_json_get, sys_vouchervaldefault_test | — |
| public.sys_vouchervaldefault_test(text) | f | sys_voucher_valdefault | sys_convert_json, sys_json_get, sys_vouchervaldefault | — |
| public.sys_week_to_date(integer, integer, integer) | f | — | — | — |
| public.sys_where_search(text, text, text) | f | schema_columns | formatbool, formatdate, formatnum | — |
| public.sys_where_search_advance(text, text, text, text) | f | — | inlist2 | — |
| public.sys_widgetparamconfig(text, text) | f | sys_dashboard_params, sys_lookupconfig, sys_reportoptconfig | — | — |
| public.syscheckdmvt(integer) | f | dmdvt, dmloaivt, dmnhvt, dmqddvt, dmtk0, dmvt, dmvv | — | — |
| public.tamdung_khuon(character varying) | f | mes_oi_van_hanh_khuon, mes_oi_van_hanh_khuon_pause | sys_convert_json, sys_get_stt_rec, xacnhan_khuon | — |
| public.temp_bcnxtserialcarton(text) | f | ctlo, ph74, ph77, ph81, ph84, ph85, ph86, sys_dmct | dblink, sys_convert_json, sys_dblink_connect, sys_json_get | dblink |
| public.temp_get_bom_version_from_material_code(character varying) | f | mfbom, mfbom_material | get_bom_version_from_material_code | — |
| public.temp_getseriallog(character varying) | f | intem_log, temp_getseriallog | temp_bcnxtserialcarton | — |
| public.temp_inbcnxserial(date) | f | dataserial_tmp2, ph74, ph85 | dblink, sys_dblink_connect | dblink |
| public.temp_sys_getlisttemlog(date) | f | intem_log, ph85, temp_log_updatetem | dblink, sys_json_get | dblink |
| public.temp_sys_getrolerecord(ud_int, ud_char50, ud_char10, ud_char10) | f | dmkho, schema_columns, userinfo | sys_getrolerecord | — |
| public.templateglth1(text) | f | cdtk, ct00, reports, start_date | convert_json, inlist, json_get, sys_getstartdate | — |
| public.templateglth1ct(character varying, character varying, date, date, character varying, integer) | f | cdtk, ct00, dmct, dmkh, reports, start_date | sys_getstartdate | — |
| public.templateglth1ct(text) | f | cdtk, ct00, dmct, dmkh, reports, start_date | convert_json, json_get, sys_getstartdate | — |
| public.test_auto_instrument(text) | f | cdbsp, cdvt, ct70, ct70bsp, ctkk, dmkho, dmkykk, dmqddvt, dmvitri, dmvt, phkk, record_format, start_date, sys_dmsoct, sys_options, sys_voucher_numberformat | sys_convert_json, sys_get_so_ct, sys_get_stt_rec, sys_getstartdate, sys_json_get | — |
| public.test_bsp2inventory(character varying, character varying) | f | ct70bsp, ctlo, dmkho, dmvt, sys_dmct | post_pxb, sys_getoptions | — |
| public.test_category_export_return_json(text) | f | schema_columns, sys_command, sys_dmtt, sys_gridconfig, sys_languages, sys_languages_data, sys_listinfo, sys_listjoin, sys_options, userinfo | inlist2, json_object_delete_keys, sys_category_export_return_json, sys_convert_json, sys_getlistrole, sys_getrolerecord, sys_json_get, sys_json_to_updatequery, sys_json_to_wherequery, sys_report_export_return_json, sys_search_dynamic_cols, sys_voucher_where_ct | — |
| public.test_category_return(text) | f | schema_columns, sys_command, sys_dmtt, sys_gridconfig, sys_listinfo, sys_listjoin, userinfo | create_schema_info, inlist2, sys_category_return, sys_convert_json, sys_gethistory_modified, sys_getleftjoin_df, sys_getlistrole, sys_getrolerecord, sys_json_get, sys_json_to_updatequery, sys_json_to_wherequery, sys_lookup_return, sys_search_dynamic_cols, sys_voucher_where_ct | — |
| public.test_category_return111(text) | f | — | — | — |
| public.test_checkbeforesave_inventory_out(json) | f | cdvt13, ct77, ctlo, dmkho, dmvt, sys_dmtt | json_get, sys_checkbeforesave_inventory_out, sys_convert_json | — |
| public.test_comboboxdata_report(text) | f | — | sys_comboboxdata_multi, sys_comboboxdata_single, sys_convert_json, sys_formatbool, sys_getunitsbyuser, sys_json_get, sys_reportparamconfig | — |
| public.test_create_schema_info() | f | columns, schema_columns, schema_key_column_usage, sys_listinfo | — | — |
| public.test_danhmuc_test(text) | f | dmkh, ph84 | convert_json, formatdate, json_get | — |
| public.test_db1(text) | f | dmkh | — | — |
| public.test_db2(text) | f | dmkh | convert_json, json_get | — |
| public.test_db3(text) | f | dmkh | convert_json | — |
| public.test_db4(text) | f | dmkh, sys_command, sys_menuinfo_custom | convert_json | — |
| public.test_excel_importcheck(json, text, json) | f | dmkho, dmqddvt, dmvt, schema_columns, schema_key_column_usage, sys_dmct, sys_dmtt, sys_excel_config, sys_gridconfig, sys_languages, sys_listinfo | kk1_getvattu_tonkho, sys_excel_importcheck, sys_excel_importconfig, sys_getrolerecord, sys_json_get | — |
| public.test_funtion_return(text) | f | ct74 | — | — |
| public.test_get_info_carton(character varying) | f | intem_carton_log | get_info_carton | — |
| public.test_get_kk0(character varying, character varying, character varying, character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ctkk, dmkho, dmkykk, dmqddvt, dmvitri, dmvt, phkk, start_date | get_stock_by_batch, get_stock_from_kk0, sys_getstartdate | — |
| public.test_get_so_ct(ud_ma, ud_ma, ud_ma, character varying) | f | record_format, sys_voucher_numberformat | — | — |
| public.test_get_so_ct(ud_ma, ud_ma, ud_ma, character varying, date) | f | record_format, sys_voucher_numberformat | — | — |
| public.test_getdashboard_byrole(bigint, text) | f | sys_command, sys_dashboard_widget | inlist2, sys_getlistrole | — |
| public.test_getdatafromprevious(text) | f | ct61, ct64, ct91, ct94, ct96, ctkhgh, ctkhnh, ctkk, ctlsx, ctqc, ctycn, dmlo, dmmack, dmthue, dmthuenk, dmvitrigiaohangkh, dmvt, ph61, ph64, ph94, ph96, phqc, phtgb, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.test_getpickinglistto2(character varying) | f | ct64, ct96, ct96lo, ctkhgh, ph64, ph96, sys_dmtt | — | — |
| public.test_getpickinglistto2(character varying, character varying) | f | ct64, ct81, ct96, ct96lo, ctkhgh, ph64, ph96 | — | — |
| public.test_getprocess(text) | f | sys_dmct, sys_dmmagd, sys_languages_data, sys_process | sys_convert_json, sys_json_get | — |
| public.test_getton13(json) | f | cdvt13, ct70 | — | — |
| public.test_importlistto(character varying) | f | cdvt13, ct64, ct96, ctkhgh, ctlo, dmkh, dmqddvt, dmvt, ph64, ph96, record_format, sys_dmsoct, sys_dmtt, sys_languages_data, sys_voucher_numberformat | json_get, sys_convert_json, sys_get_so_ct, sys_get_stt_rec, test_importlistto2 | — |
| public.test_importlistto2(character varying) | f | cdvt13, ct64, ct96, ctkhgh, ctlo, dmkh, dmqddvt, dmvt, ph64, ph96, record_format, sys_dmsoct, sys_dmtt, sys_languages_data, sys_voucher_numberformat | json_get, sys_convert_json, sys_get_so_ct, sys_get_stt_rec, test_importlistto | — |
| public.test_inbctonlotheokho(character varying) | f | cdbsp, cdvt, ct70, ct70bsp, ct96, ct96lo, ctlo, dmkho, dmlo, dmvt, ph96, start_date, sys_dmct | convert_json, inbctonlotheokho, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.test_inbctontheolo(character varying) | f | cdbsp, ct70, ct70bsp, dmkho, dmlo, dmvt, start_date, sys_dmtt, sys_languages_data | convert_json, json_get, sys_getrolerecord, sys_getstartdate | — |
| public.test_kk1_getvattu_tonkho(text) | f | cdbsp, cdvt, ct70, ct70bsp, dmkho, dmkykk, dmqddvt, dmvt, start_date | convert_json, kk0_getvattu_tonkho, kk1_getvattu_tonkho, sys_formatnum, sys_getstartdate, sys_json_get, sys_search_dynamic_cols | — |
| public.test_lookup_return(text) | f | schema_columns, sys_command, sys_gridconfig, sys_listinfo, sys_lookupconfig, sys_reportparams | inlist2, sys_convert_json, sys_getrolerecord, sys_json_get, sys_json_to_updatequery, sys_json_to_wherequery, sys_lookup_return, sys_search_dynamic_cols, sys_where_search_advance | — |
| public.test_pivotquery(character varying, character varying, character varying, character varying, character varying, character varying, integer) | f | — | pobclsgia | — |
| public.test_report_export_return_json(text) | f | sys_gridconfig, sys_languages, sys_languages_data, sys_listoptions, sys_options, sys_reportparams | sys_convert_json, sys_json_get, sys_pivot_return_json, sys_report_export_return_json | — |
| public.test_roledt(character varying, ud_smallint) | f | sys_command, sys_dmtt, sys_languages_data, sys_reports, sys_role, sys_role_actionrights, sys_role_reportrights, sys_roledt, sys_tokens, userinfo | sys_dynamic_unpivot, sys_get_status_report_by_user, sys_getlistrole, sys_roledt | — |
| public.test_sobctiendogh(character varying) | f | ct64, ct81, ctkhgh, dmkh, dmvt, ph64, ph81, ph96, sys_languages_data, sys_options, userinfo | convert_json, json_get, sobctiendogh, sys_getrolerecord | — |
| public.test_sobctiendogh2(character varying) | f | ct64, ct81, ctkhgh, dmkh, dmvt, ph64, ph81, ph96, sys_languages_data, sys_options, userinfo | convert_json, json_get, sobctiendogh, sys_getrolerecord | — |
| public.test_soupdatestatus_hda(json) | f | ct81, ctkhgh, ph64, ph81, ph96, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, post_hda, sys_convert_json | — |
| public.test_to2(character varying) | f | ct96, ctkhgh, dmvt, ph96, schema_columns | post_to2, sys_updatestatus | — |
| public.test_updatestatus(json) | f | ct76, ct96, ctkk, ph76, ph96, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, post_hdf, post_po1, post_to2, sys_convert_json, sys_updatestatus, test_to2 | — |
| public.test_userrights(ud_smallint, ud_smallint) | f | sys_actionrights, sys_command, sys_dmtt, sys_languages_data, sys_reportrights, sys_reports, sys_tokens, sys_userrights, userinfo | sys_dynamic_unpivot, sys_get_status_report_by_user, sys_getlistrole, sys_userrights, test_roledt | — |
| public.test_voucher_where_ct(text) | f | sys_advance_search_params, sys_listinfo | sys_convert_json, sys_json_get, sys_voucher_where_ct | — |
| public.tg_cdlo() | f | cdvt | — | — |
| public.tg_cdvt() | f | cdbsp | — | — |
| public.tg_ctlo() | f | ctlo, dmlo, dmsoseri | — | — |
| public.tg_ctrew() | f | ctrewct | — | — |
| public.tg_cttt20() | f | cttt20 | — | — |
| public.tg_cttt30() | f | cttt30 | — | — |
| public.tg_dmbanggia() | f | dmbanggiact | — | — |
| public.tg_dmbomsale() | f | dmbomsaleccdc, dmbomsalecdp, dmbomsalevt, dmbomsalevtp | — | — |
| public.tg_dmdieukienep() | f | dmdieukienep_nvl, dmdieukienepct | — | — |
| public.tg_dmds() | f | dmdsnvbh | — | — |
| public.tg_dmgiacdsale() | f | dmgiacdsalect | — | — |
| public.tg_dmgiamua() | f | dmgiamuact | — | — |
| public.tg_dmgianguonluc() | f | dmgianhmaysalect | — | — |
| public.tg_dmgiavcsale() | f | dmgiavcsalect | — | — |
| public.tg_dmhosokhuon() | f | dmhosokhuonsc, dmhosokhuonsp, dmhosokhuontt | — | — |
| public.tg_dmkpisx() | f | dmkpisxct | — | — |
| public.tg_dmlo() | f | dmlo | is_date | — |
| public.tg_dmnhthuoctinhvt() | f | dmnhthuoctinhvtct | — | — |
| public.tg_dmnvbh() | f | dmkh | — | — |
| public.tg_dmtailieuapqp() | f | dmtailieuapqp_doc, dmtailieuapqpct | — | — |
| public.tg_dmtailieuapqpct() | f | dmtailieuapqp_doc | — | — |
| public.tg_dmtailieuppap() | f | dmtailieuppap_doc, dmtailieuppapct | — | — |
| public.tg_dmtailieuppapct() | f | dmtailieuppap_doc | — | — |
| public.tg_dmtontaimay() | f | dmtontaimayct | — | — |
| public.tg_dmvt() | f | dmhosokhuon, dmqddvt, dmvt, dmvtqcdg, mfdmkhuon, schema_columns | — | — |
| public.tg_dmvt_after_import() | f | dmvt, dmvv | — | — |
| public.tg_dmvtthuoctinh() | f | dmvtthuoctinhct | — | — |
| public.tg_ecn() | f | ctecn, ctecn_doc | — | — |
| public.tg_intem_log() | f | intem_log, pallet, palletct | — | — |
| public.tg_intemlog() | f | data_intem, intem_log | — | — |
| public.tg_iot_device() | f | iot_device_protocol, iot_device_protocol_param, iot_device_protocol_tag | — | — |
| public.tg_mes_scheduling() | f | mes_scheduling_input, mes_scheduling_output | — | — |
| public.tg_mf_bangtinhnlsx() | f | mf_bangtinhnlsx_ccdc, mf_bangtinhnlsx_manpower, mf_bangtinhnlsx_may | — | — |
| public.tg_mf_demand() | f | mf_demand_ct | — | — |
| public.tg_mf_khnvl() | f | mf_khnvl_ct | — | — |
| public.tg_mf_thncsx() | f | mf_thncsx_ct | — | — |
| public.tg_mfbom() | f | mfbom_material, mfbom_operation, mfbom_step | — | — |
| public.tg_mfbom_step() | f | mfbom_step_doc1, mfbom_step_machine, mfbom_step_material, mfbom_step_tools | — | — |
| public.tg_mfdmbom() | f | — | — | — |
| public.tg_mfdmfc() | f | mfdmfc1 | — | — |
| public.tg_mfdmfc1() | f | mfdmfc1 | — | — |
| public.tg_mfdmlinesp() | f | mfdmlinesp1, mfdmlinesp2 | — | — |
| public.tg_mfdmlinesp1() | f | mfdmlinesp2 | — | — |
| public.tg_mfdmnangluctc() | f | mfdmnangluctcct | — | — |
| public.tg_mfdmnlngay() | f | mfdmnlngayct | — | — |
| public.tg_mfdmqtsx() | f | — | — | — |
| public.tg_mflist_capa_line_daily() | f | mflist_capa_line_daily_detail | — | — |
| public.tg_mflist_line() | f | mflist_line_station, mflist_line_station_account, mflist_line_station_machine, mflist_line_station_manager, mflist_line_station_tools | — | — |
| public.tg_mflist_line_station() | f | — | — | — |
| public.tg_mflist_operation_process() | f | — | — | — |
| public.tg_mflist_process_group() | f | mflist_process_group_detail | — | — |
| public.tg_mflist_product_line() | f | mflist_product_line_ct1, mflist_product_line_ct2 | — | — |
| public.tg_mflist_product_line_ct1() | f | mflist_product_line_ct2 | — | — |
| public.tg_mflist_routing() | f | mflist_routing_detail | — | — |
| public.tg_mflist_station() | f | mflist_station_account, mflist_station_machine, mflist_station_tools | — | — |
| public.tg_mflist_step_process() | f | — | — | — |
| public.tg_pallet() | f | palletct | — | — |
| public.tg_ph61() | f | ct61, ct61file, ct61tg | — | — |
| public.tg_ph64() | f | ct64, ctck20, ctkhgh, schema_columns | sys_updatestatus | — |
| public.tg_ph66() | f | ct66 | — | — |
| public.tg_ph71() | f | ct00, ct70, ct70bsp, ct71, ctck30, ctcp30, ctgt30, schema_columns | poupdatestatus_pna | — |
| public.tg_ph73() | f | ct00, ct70, ct70bsp, ct73, ctcp30, ctgt30, schema_columns | inrecalcurrstock, sys_updatestatus | — |
| public.tg_ph74() | f | ct00, ct70, ct70bsp, ct74, ctlo, schema_columns | inrecalcurrstock, sys_updatestatus | — |
| public.tg_ph76() | f | ct00, ct70, ct70bsp, ct76, ctdsbh, ctlo, schema_columns | inrecalcurrstock, sys_updatestatus | — |
| public.tg_ph77() | f | ct70, ct70bsp, ct77, ctck30, ctcp30, ctlo, ph77, schema_columns | inrecalcurrstock, poupdatestatus_pr1 | — |
| public.tg_ph81() | f | ct00, ct70, ct70bsp, ct81, ct81ccdc, ct81tem, ct81th, ctck20, ctcp20, ctdsbh, ctlo, schema_columns | inrecalcurrstock, soupdatestatus_hda | — |
| public.tg_ph81gt() | f | ct81bgt, ct81gt | — | — |
| public.tg_ph84() | f | ct00, ct70, ct70bsp, ct84, ctlo, ph84, schema_columns | inrecalcurrstock, sys_updatestatus | — |
| public.tg_ph85() | f | ct00, ct70, ct70bsp, ct85, ctlo, schema_columns | inrecalcurrstock, sys_updatestatus | — |
| public.tg_ph86() | f | ct00, ct70, ct70bsp, ct86, ctlo, schema_columns | inrecalcurrstock, sys_updatestatus | — |
| public.tg_ph88() | f | ct00, ct70, ct70bsp, ct88, ct88n, ctlo, schema_columns | sys_updatestatus | — |
| public.tg_ph91() | f | ct91, ct91file, ctkhnh | — | — |
| public.tg_ph94() | f | ct94, ctck30, ctcp30, ctkhnh, ctkhnh_po1, schema_columns | sys_updatestatus | — |
| public.tg_ph96() | f | ct96, ct96lo, ctkhgh | — | — |
| public.tg_ph_delete() | f | ct00, ct70, ctkk | — | — |
| public.tg_phbgncc() | f | ctbgncc | poupdate_dmgiamuact_after_save_baogia | — |
| public.tg_phdnv() | f | ctdnv, ctlo | — | — |
| public.tg_phdxnvl() | f | ctdxnvl | — | — |
| public.tg_phinpack() | f | ctinpack, ctinpackct | — | — |
| public.tg_phiqc() | f | ctiqc, ctiqcloi | — | — |
| public.tg_phkk() | f | ctkk, ctkkcarton, schema_columns | sys_updatestatus | — |
| public.tg_phkk_delete() | f | ct00, ct70, ctkk | — | — |
| public.tg_phlsx() | f | ctlsx, ctlsxqt, ctlsxvt | — | — |
| public.tg_phlsxtron() | f | ctlsxtron | — | — |
| public.tg_phpqc() | f | ctpqc, ctpqclo, ctpqcloi | — | — |
| public.tg_phqc() | f | ctlo, ctqc | — | — |
| public.tg_phqcc() | f | ctqcc, ctqcc_doc, ctqcchtmp, ctqcckh, ctqccngds, ctqcctd | — | — |
| public.tg_phqlt() | f | ctqltdg, ctqltdgct, ctqltnvl, ctqltnvlct | — | — |
| public.tg_phtchh() | f | cttchh, cttchhct, cttchhng, cttchhok | — | — |
| public.tg_phtgb() | f | cttgbccdc, cttgbcdp, cttgbfile, cttgbkhuon, cttgbvc, cttgbvt, cttgbvtp | — | — |
| public.tg_phtksx() | f | cttksx, cttksxloi, cttksxnvl | — | — |
| public.tg_phycn() | f | ct70, ct70bsp, ctck30, ctcp30, ctlo, ctycn, phycn, schema_columns | inrecalcurrstock, sys_updatestatus | — |
| public.tg_qcdmnhchitieu() | f | qcdmnhchitieuct | — | — |
| public.tg_qcdmvt() | f | qcdmvtct | — | — |
| public.tg_sys_dashboard_group_delete() | f | sys_dashboard_view | — | — |
| public.tg_sys_db_id() | f | sys_db_config_params, sys_db_list_time | — | — |
| public.tg_sys_role() | f | sys_role_actionrights, sys_role_reportrights, sys_roledt, sys_roleuser | — | — |
| public.tg_userinfo() | f | mflist_line_station_account, sys_actionrights, sys_dashboard_group, sys_dashboard_view, sys_reportrights, sys_roleuser, sys_userrights | — | — |
| public.tg_userrights() | f | sys_actionrights, sys_reportrights, sys_userrights | — | — |
| public.tg_wo_add() | f | mes_scheduling_output, phlsx | — | — |
| public.tinhtontaimay() | f | dmvt, mes_oi_bo_shot, mes_oi_confirm, mes_oi_dong_thung, mes_oi_material, mes_oi_material_prepare, mes_oi_ng_confirm, mes_scheduling_output, mfbom, mfbom_material | — | — |
| public.tinhtontaimay_new() | f | dmvt, mes_oi_bo_shot, mes_oi_confirm, mes_oi_dong_thung, mes_oi_material, mes_oi_material_prepare, mes_oi_ng_confirm, mes_scheduling_output, mfbom, mfbom_material | — | — |
| public.translate_error(text, character varying, character varying) | f | sys_languages_data | — | — |
| public.update_clkk(ud_stt_rec, ud_ma_ct, ud_smallint) | f | ct74, ct84, ctkk, ph74, ph84, phkk | — | — |
| public.update_giahanhsd(json) | f | dmlo, dmloupdatehsd | json_get | — |
| public.update_info_intem_log(character varying) | f | intem_log, temp_log_updatetem | — | — |
| public.update_info_intem_log(character varying, character varying) | f | activity_stamps, intem_log, temp_log_updatetem | — | — |
| public.update_info_intem_log_dcgc(character varying, character varying) | f | activity_stamps, intem_log, temp_log_updatetem | — | — |
| public.update_info_intem_log_pr1(character varying, character varying) | f | activity_stamps, dmvt, intem_log, temp_log_updatetem | — | — |
| public.update_info_intem_log_pxb(character varying, character varying) | f | intem_log, temp_log_updatetem | — | — |
| public.update_info_intem_log_test_21_12(character varying) | f | — | — | — |
| public.update_pd2_depend_qlt(character varying) | f | ctlsxtron, phlsxtron, phqlt | — | — |
| public.update_ph74_savepacking() | f | — | dblink, savepacking | dblink |
| public.update_po1_ctkhnh(json) | f | ct94, ctkhnh, ctkhnh_po1, dmvt, ph94, schema_columns, sys_excel_config, sys_gridconfig, sys_lookupconfig | json_get | — |
| public.update_pqc(json) | f | intem_log | json_get | — |
| public.update_pr0_ct91(json) | f | ct91, ct94, dmvt, ph91, schema_columns, sys_excel_config, sys_gridconfig, sys_lookupconfig | json_get | — |
| public.update_pr1_tthd(json) | f | ctkhnh, ph77, schema_columns, sys_excel_config, sys_gridconfig, sys_lookupconfig, tmp_saveparam | json_get | — |
| public.update_so1_ctkhgh(json) | f | ct64, ct81, ct94, ctkhgh, dmvt, ph64, schema_columns, sys_excel_config, sys_gridconfig, sys_lookupconfig, tmp_saveparam | json_get | — |
| public.update_status_psr(character varying, character varying) | f | cttchh, cttchhct, phtchh | — | — |
| public.update_status_seri_tem() | f | intem_log, temp_log_updatetem | dblink | dblink |
| public.update_tem_palletct() | f | intem_log, pallet, palletct | — | — |
| public.update_temkk(character varying, character varying) | f | ctkkcarton, intem_log, phkk | — | — |
| public.update_temkk(character varying, character varying, character varying, character varying, character varying) | f | ctkkcarton, dmvitri, dmvt, intem_log, phkk, sys_dmtt | update_temkk_test | — |
| public.update_temkk_test(character varying, character varying, character varying, character varying, character varying) | f | ctkkcarton, dmvitri, dmvt, intem_log, phkk, sys_dmtt | — | — |
| public.update_ton_dau_ky() | f | cdbsp, cdvt, cdvt13, ct70, ct70bsp, dmkho, dmlo, dmvt | dblink | dblink |
| public.updateidcbsx(character varying, character varying) | f | mes_oi_confirm, mes_oi_material, mes_oi_nv_dung_may, mes_oi_setup_may, mes_oi_van_hanh_khuon, new_oi_cbsx | — | — |
| public.updateso1(character varying) | f | ct64, ct81, ct81bgt, ph64, ph81 | get_options, post_so1 | — |
| public.vertdata_hda_so1(text) | f | dmlo, dmmack, dmthue, dmvt, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_hda_to2(text) | f | ct64, ct96, ctkhnh, dmlo, dmmack, dmthue, dmvt, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_intemnvl_po1(text) | f | ct64, ct94, ct96, ctkhnh, dmlo, dmvt, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_intemnvl_ycn(text) | f | ct64, ct96, ctkhnh, ctycn, dmlo, dmvt, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_intemtp_pd1(text) | f | ct64, ct96, ctkhnh, ctlsx, dmhosokhuon, dmkh, dmlo, dmvt, mes_scheduling_output, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_ipl_to2(text) | f | ct64, ct96, ctkhgh, ctkhnh, dmlo, dmmack, dmthue, dmvt, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_iqc(text) | f | ctycn, dmvt, phiqc, schema_columns, sys_dmtt, sys_vertdata | json_get, sys_arrjson_to_textwhere, sys_convert_json, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct, vertdata_pr1_ycn | — |
| public.vertdata_iqc_pr1(text) | f | ct77, dmkh, dmkho, dmvt, ph77, phiqc, schema_columns, sys_dmtt, sys_vertdata | json_get, sys_arrjson_to_textwhere, sys_convert_json, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_pna_1_pr1(text) | f | ct64, ct96, ctkhnh, ctqc, dmlo, dmvt, ph94, phqc, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_pnd_kk1(text) | f | ct64, ct96, ctkhnh, ctkk, dmlo, dmvt, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_po1_pr0(text) | f | ct64, ct77, ct94, ct96, ctkhnh, dmlo, dmvt, ph94, schema_columns, sys_dmct, sys_dmtt, sys_listoptions, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_po1_pr0_old(text) | f | ct64, ct94, ct96, ctkhnh, dmlo, dmvt, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_pr0_khnvl(text) | f | ct91, date, dmkh, dmqddvt, dmvt, mf_khnvl, mf_khnvl_ct, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | inlist2, json_get, sys_arrjson_to_textwhere, sys_convert_json, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_pr1_1_po1(text) | f | ct64, ct94, ct96, ctkhnh, ctqc, dmlo, dmmack, dmthue, dmthuenk, dmvt, ph94, phqc, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct, vertdata_po1_pr0 | — |
| public.vertdata_pr1_ycn(text) | f | ct64, ct96, ctkhnh, dmlo, dmvt, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata, tmp_saveparam | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_pxa_kk1(text) | f | ct64, ct96, ctkhnh, ctkk, dmlo, dmvt, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_pxb_iqc(text) | f | dmvt, phiqc, schema_columns, sys_dmtt, sys_vertdata | json_get, sys_arrjson_to_textwhere, sys_convert_json, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_qc1_1_po1(text) | f | ct64, ct94, ct96, ctkhnh, dmlo, dmvt, ph94, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_rq2_iqc(text) | f | dmvt, phiqc, schema_columns, sys_dmtt, sys_vertdata | json_get, sys_arrjson_to_textwhere, sys_convert_json, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_sq1_1_tgb(text) | f | ct61, ct64, ct96, ctkhnh, dmlo, dmvt, ph61, ph94, phtgb, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_tk1_1_pd1(text) | f | ctlsxqt, dmlo, dmvt, phlsx, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_to1_iqc(text) | f | dmvt, phiqc, schema_columns, sys_dmtt, sys_vertdata | json_get, sys_arrjson_to_textwhere, sys_convert_json, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct, vertdata_pxb_iqc | — |
| public.vertdata_to2_1_so1(text) | f | ct64, ct96, ctkhgh, ctkhnh, dmlo, dmvitrigiaohangkh, dmvt, ph64, ph94, ph96, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_to2_1_so1_tuantest(text) | f | ct64, ct96, ctkhgh, ctkhnh, dmlo, dmvitrigiaohangkh, dmvt, ph64, ph94, ph96, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vertdata_ycn_1_po1(text) | f | ct64, ct94, ct96, ctkhnh, ctqc, dmlo, dmmack, dmthue, dmthuenk, dmvt, ph94, phqc, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.vn_unaccent(text) | f | — | — | — |
| public.voucher_test(text) | f | userinfo, voucher_test | convert_json, json_get | — |
| public.web_run_post_function(text, text) | f | — | — | — |
| public.win_insert_sysgridconfig(text, text, text) | f | sys_gridconfig | dblink | dblink |
| public.win_insert_sysgridconfig_report(text, text) | f | sys_gridconfig | dblink | dblink |
| public.word_similarity(text, text) | f | — | — | — |
| public.word_similarity_commutator_op(text, text) | f | — | — | — |
| public.word_similarity_dist_commutator_op(text, text) | f | — | — | — |
| public.word_similarity_dist_op(text, text) | f | — | — | — |
| public.word_similarity_op(text, text) | f | — | — | — |
| public.xacnhan_khuon(character varying) | f | mes_oi_van_hanh_khuon, mes_oi_van_hanh_khuon_pause | sys_convert_json | — |
| public.z_manh_sys_updatestatus(json) | f | ctkk, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | json_get, post_pna, sys_convert_json | — |
| public.z_sys_category_return(text) | f | schema_columns, sys_command, sys_dmtt, sys_gridconfig, sys_listinfo, sys_listjoin, userinfo | inlist2, sys_category_return, sys_convert_json, sys_gethistory_modified, sys_getleftjoin_df, sys_getlistrole, sys_getrolerecord, sys_json_get, sys_json_to_updatequery, sys_json_to_wherequery, sys_lookup_return, sys_search_dynamic_cols, sys_voucher_where_ct | — |
| public.zaddrowfortable(character varying) | f | ctrew, ctrewct, cttksx, dmkho, dmvt, phrew, phtksx | — | — |
| public.zsys_getdatafromprevious(text) | f | ct91, ct94, ctkhnh, ctkk, ctqc, dmvt, ph94, phqc, schema_columns, sys_dmct, sys_dmtt, sys_vertdata | convert_json, json_get, sys_arrjson_to_textwhere, sys_getdatafromprevious, sys_json_to_updatequery_vertdata, sys_search_dynamic_cols, sys_vertdata_columnsct | — |
| public.zsys_getitemprice(json) | f | dmbanggia, dmbanggiact, dmkh | sys_getoptions, sys_json_get | — |
| public.zz_isexistid(character varying, character varying) | f | — | getwordcount, getwordnum | — |
| public.zz_isexistlistid(character varying, character varying) | f | dmvt, sys_listinfo | getwordcount, getwordnum | — |
| public.zz_sys_inlist(character varying, character varying) | f | — | — | — |
