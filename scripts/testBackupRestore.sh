#!/usr/bin/env bash
# Independent PostgreSQL 15 backup & restore verification in a disposable RAM container.
# Never touches erp_full or itg2-full-db.
set -euo pipefail

CONTAINER="itg2-backup-test-$$"
DUMP_FILE="/tmp/itg2-backup-test-$$.dump"

cleanup() {
  docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
  rm -f "$DUMP_FILE"
}
trap cleanup EXIT

docker run -d --name "$CONTAINER" --network none \
  --tmpfs /var/lib/postgresql/data:rw,size=256m \
  -e POSTGRES_HOST_AUTH_METHOD=trust \
  postgres:15-alpine >/dev/null

for _ in $(seq 1 30); do
  docker exec "$CONTAINER" pg_isready -U postgres >/dev/null 2>&1 && break
  sleep 0.5
done

# 1. Create sample source database with schema, table, function, trigger, and rows
docker exec "$CONTAINER" psql -U postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE src_db;" >/dev/null
docker exec -i "$CONTAINER" psql -U postgres -d src_db -v ON_ERROR_STOP=1 <<'SQL' >/dev/null
CREATE SCHEMA itg2_app;
CREATE TABLE itg2_app.vouchers (
  stt_rec TEXT PRIMARY KEY,
  so_ct TEXT NOT NULL,
  so_luong NUMERIC(18,4) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE itg2_app.audit_log (
  id SERIAL PRIMARY KEY,
  ref_id TEXT NOT NULL,
  action TEXT NOT NULL
);
CREATE FUNCTION itg2_app.trg_audit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO itg2_app.audit_log(ref_id, action) VALUES (NEW.stt_rec, TG_OP);
  RETURN NEW;
END;
$$;
CREATE TRIGGER tg_vouchers_ai AFTER INSERT ON itg2_app.vouchers
  FOR EACH ROW EXECUTE FUNCTION itg2_app.trg_audit();

INSERT INTO itg2_app.vouchers(stt_rec, so_ct, so_luong)
SELECT 'LAB' || g, 'PXA-' || lpad(g::text, 5, '0'), g * 1.5
FROM generate_series(1, 500) g;
SQL

# 2. Backup using custom format pg_dump
docker exec "$CONTAINER" pg_dump -U postgres -Fc src_db > "$DUMP_FILE"
DUMP_SIZE=$(stat -c%s "$DUMP_FILE")
[ "$DUMP_SIZE" -gt 200 ] || { echo "FAIL: dump file too small ($DUMP_SIZE bytes)"; exit 1; }

# 3. Restore into a fresh database and verify integrity
docker exec "$CONTAINER" psql -U postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE restore_db;" >/dev/null
docker exec -i "$CONTAINER" pg_restore -U postgres -d restore_db --no-owner --exit-on-error < "$DUMP_FILE"

SRC_CHECK=$(docker exec "$CONTAINER" psql -U postgres -d src_db -t -A -c "SELECT count(*), sum(so_luong), (SELECT count(*) FROM itg2_app.audit_log) FROM itg2_app.vouchers;")
RST_CHECK=$(docker exec "$CONTAINER" psql -U postgres -d restore_db -t -A -c "SELECT count(*), sum(so_luong), (SELECT count(*) FROM itg2_app.audit_log) FROM itg2_app.vouchers;")

[ "$SRC_CHECK" = "$RST_CHECK" ] || { echo "FAIL: mismatch src=$SRC_CHECK vs restore=$RST_CHECK"; exit 1; }

# 4. Verify trigger still fires on restored DB
docker exec "$CONTAINER" psql -U postgres -d restore_db -v ON_ERROR_STOP=1 -c "INSERT INTO itg2_app.vouchers(stt_rec, so_ct, so_luong) VALUES ('POST_RESTORE', 'PXA-99999', 10);" >/dev/null
AFTER_AUDIT=$(docker exec "$CONTAINER" psql -U postgres -d restore_db -t -A -c "SELECT count(*) FROM itg2_app.audit_log WHERE ref_id='POST_RESTORE';")
[ "$AFTER_AUDIT" = "1" ] || { echo "FAIL: trigger did not fire after restore"; exit 1; }

echo "PASS Backup & Restore verified (pg_dump -Fc ${DUMP_SIZE}B -> pg_restore, checksum=$RST_CHECK, trigger OK)"
