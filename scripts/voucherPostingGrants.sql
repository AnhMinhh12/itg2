-- LEAST-PRIVILEGE VOUCHER POSTING DESIGN (PROPOSAL ONLY — DO NOT APPLY TO LIVE erp_full WITHOUT APPROVAL)
-- Instead of granting raw DELETE on ctlo/ctdsbh/ctdsmh/ctgt20/ctgt30 to itg2_app,
-- wrap approved post_* routines inside a tightly validated SECURITY DEFINER function
-- in schema itg2_app with a fixed search_path.

CREATE OR REPLACE FUNCTION itg2_app.post_voucher_safe(p_ma_ct text, p_stt_rec text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_code text := upper(trim(coalesce(p_ma_ct, '')));
  v_stt  text := trim(coalesce(p_stt_rec, ''));
BEGIN
  IF v_stt !~ '^[A-Z0-9]+$' THEN
    RAISE EXCEPTION 'Invalid stt_rec format';
  END IF;

  IF v_code = 'PND' THEN
    PERFORM public.post_pnd(json_build_object('stt_rec', v_stt, 'ct_data_del', '[]'::json));
  ELSIF v_code = 'PXA' THEN
    PERFORM public.post_pxa(json_build_object('stt_rec', v_stt, 'ct_data_del', '[]'::json));
  ELSIF v_code = 'HDA' THEN
    PERFORM public.post_hda(json_build_object('stt_rec', v_stt, 'ct_data_del', '[]'::json));
  ELSIF v_code = 'HDF' THEN
    PERFORM public.post_hdf(json_build_object('stt_rec', v_stt, 'ct_data_del', '[]'::json));
  ELSIF v_code = 'PR1' THEN
    PERFORM public.post_pr1(json_build_object('stt_rec', v_stt, 'ct_data_del', '[]'::json));
  ELSIF v_code = 'PXC' THEN
    PERFORM public.post_pxc(json_build_object('stt_rec', v_stt, 'ct_data_del', '[]'::json));
  ELSIF v_code = 'PXB' THEN
    PERFORM public.post_pxb(json_build_object('stt_rec', v_stt, 'ct_data_del', '[]'::json));
  ELSE
    RAISE EXCEPTION 'Unsupported voucher code: %', v_code;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION itg2_app.post_voucher_safe(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION itg2_app.post_voucher_safe(text, text) TO itg2_app;
