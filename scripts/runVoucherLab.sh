#!/usr/bin/env bash
# Disposable local integration test. No production data rows, users or sessions.
set -euo pipefail
cd "$(dirname "$0")/.."
lab=$(mktemp -d /tmp/itg2-voucher.XXXXXXXX)
mkdir "$lab/socket"
name="itg2-voucher-${lab##*.}"
server=
container=
cleanup() {
  if [[ -n "$server" ]]; then kill "$server" 2>/dev/null || true; fi
  if [[ -n "$container" ]]; then docker stop -t 2 "$container" >/dev/null; fi
}
trap cleanup EXIT
container=$(docker run -d --rm --network none --name "$name" --tmpfs /var/lib/postgresql/data \
  -v "$lab/socket:/var/run/postgresql" -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=erp_full \
  postgres:15-alpine -c listen_addresses='')
target_psql() {
  docker exec -i "$container" psql -X -q -U postgres -d erp_full -v ON_ERROR_STOP=1 "$@"
}
for attempt in {1..30}; do
  if docker exec "$container" test -f /var/lib/postgresql/data/postmaster.pid && docker exec "$container" pg_isready -U postgres -d erp_full >/dev/null; then break; fi
  sleep 1
done
target_psql <<'SQL'
CREATE ROLE itg2_reader;
CREATE ROLE itg2_app LOGIN;
CREATE EXTENSION pg_trgm;
ALTER DATABASE erp_full SET itg2.lab='itg2_voucher_lab';
SQL
docker exec itg2-full-db pg_dump -U postgres -d erp_full -n public -n itg2_app --schema-only --no-owner |
  sed 's/^CREATE SCHEMA public;$/CREATE SCHEMA IF NOT EXISTS public;/' | target_psql
tables=()
for t in sys_command sys_listinfo sys_dmct sys_reports sys_gridconfig sys_reportparams sys_advance_search_params \
  sys_status sys_dmmagd sys_languages_data sys_dmtt sys_listoptions start_date schema_columns sys_options sys_optionsdvcs sys_dmnamtc \
  dmnt dmca itg2_app.snapshot_meta itg2_app.table_stats; do tables+=(-t "$t"); done
docker exec itg2-full-db pg_dump -U postgres -d erp_full --data-only --no-owner "${tables[@]}" | target_psql
target_psql <<'SQL'
UPDATE itg2_app.table_stats SET row_count=0;
-- Định danh báo cáo nội bộ cho sys_getrolerecord, chỉ đơn vị 001, không có mật khẩu.
INSERT INTO public.userinfo(user_id,is_super,ds_branchs) VALUES (1,0,'001');
INSERT INTO dmdvcs(ma_dvcs,ten_dvcs,status) VALUES('001','Lab 001','1'),('002','Lab 002','1');
GRANT USAGE ON SCHEMA itg2_app TO itg2_app;
GRANT ALL ON ALL TABLES IN SCHEMA itg2_app TO itg2_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA itg2_app TO itg2_app;
GRANT INSERT, UPDATE, DELETE ON ctlo,ctdsbh,ctdsmh,ctgt20,ctgt30,ctlsxvt TO itg2_app;
GRANT CREATE ON SCHEMA itg2_app TO itg2_app;
GRANT INSERT, DELETE ON mfkhsx_po_fc TO itg2_app;
-- Chỉ trong Lab, cho trigger gốc xóa chi tiết của bản ghi thử.
GRANT DELETE ON palletct, mfbom_operation, mfbom_step,
  mflist_station_account, mflist_station_machine, mflist_station_tools,
  mflist_line_station_account, mflist_line_station_manager,
  mflist_line_station_machine, mflist_line_station_tools, ctqltnvlct, ctqltdg, ctqltdgct TO itg2_app;
INSERT INTO dmvt(ma_vt,ten_vt,dvt,lo_yn,seri_yn,tk_vt,status,vt_ton_kho)
VALUES('LAB-FG','Test FG','PCS',0,0,'155','1',true),('TEST-RM','Test RM','PCS',0,0,'152','1',true);
INSERT INTO dmkh(ma_kh,ten_kh,status) VALUES ('TEST-CUSTOMER','Test','1');
SQL
export ITG_TRIAL_SOCKET="$lab/socket"
export ITG_SNAPSHOT=1 ITG_VOUCHER_LAB=1 LOCAL_PG_HOST="$lab/socket" LOCAL_PG_PORT=5432 LOCAL_PG_DB=erp_full LOCAL_PG_USER=itg2_app
export PORT=14825 HOST=127.0.0.1 CORS_ORIGIN=http://127.0.0.1:14825
node backend/src/server.js >"$lab/server.log" 2>&1 &
server=$!
for attempt in {1..30}; do
  sleep 1
  kill -0 "$server" || { tail "$lab/server.log"; exit 1; }
  if curl -fsS "$CORS_ORIGIN/api/health" >/dev/null 2>&1; then break; fi
done
node scripts/voucherTrial.mjs
