-- ============================================================================
-- ISS-013: Cấp quyền DELETE cho role itg2_app trên 13 bảng chi tiết bị trigger
-- xóa bản ghi cha gọi tới (chỉ áp dụng khi DBA / người dùng duyệt trước cutover).
-- KHÔNG tự chạy lên erp_full trong quá trình đối chiếu.
-- ============================================================================

BEGIN;

GRANT DELETE ON
  public.palletct,
  public.mfbom_operation,
  public.mfbom_step,
  public.mflist_station_account,
  public.mflist_station_machine,
  public.mflist_station_tools,
  public.mflist_line_station_account,
  public.mflist_line_station_manager,
  public.mflist_line_station_machine,
  public.mflist_line_station_tools,
  public.ctqltnvlct,
  public.ctqltdg,
  public.ctqltdgct
TO itg2_app;

COMMIT;

-- ============================================================================
-- ROLLBACK (thu hồi lại đúng trạng thái ban đầu nếu cần):
-- ============================================================================
-- BEGIN;
-- REVOKE DELETE ON
--   public.palletct,
--   public.mfbom_operation,
--   public.mfbom_step,
--   public.mflist_station_account,
--   public.mflist_station_machine,
--   public.mflist_station_tools,
--   public.mflist_line_station_account,
--   public.mflist_line_station_manager,
--   public.mflist_line_station_machine,
--   public.mflist_line_station_tools,
--   public.ctqltnvlct,
--   public.ctqltdg,
--   public.ctqltdgct
-- FROM itg2_app;
-- COMMIT;
