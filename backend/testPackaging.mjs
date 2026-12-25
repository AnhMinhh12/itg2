// Only run against a fresh disposable pack_test cluster. No external credentials.
import pg from 'pg'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { packagePg } from './src/pgPackaging.js'
const config={host:'/tmp/itg2-pack-test',database:'pack_test',port:5432,user:'postgres'}
const admin=new pg.Client(config)
await admin.connect()
const pool=new pg.Pool({...config,user:'itg2_app'})
const run=(action,b)=>packagePg(pool,action,b,{username:'test'})
try {
  await admin.query(`
    CREATE ROLE itg2_app LOGIN;
    CREATE SCHEMA itg2_app;
    CREATE TABLE itg2_app.audit_log(action text,entity text,ref_id text,summary text,user_name text);
    CREATE TABLE dmvt(ma_vt text primary key,ten_vt text,dvt text);
    INSERT INTO dmvt VALUES ('TEST','Test item','KG');
    CREATE TABLE dmkho(ma_kho text);
    CREATE TABLE dmvt_intem(ma_vt varchar(35),ngay_in date,stt smallint,primary key(ma_vt,ngay_in));
    CREATE TABLE intem_log(id_tem varchar primary key,data_tem jsonb,status varchar(2),nxt smallint,ma_kho varchar(35),ma_vi_tri varchar(35),date0 date,time0 time,box_no smallint,status_qc smallint);
    CREATE TABLE data_intem(id_tem varchar primary key,status varchar(2),nxt smallint,ma_kho text,ma_vi_tri text);
    CREATE FUNCTION mirror_tag() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF TG_OP='INSERT' THEN INSERT INTO data_intem VALUES(NEW.id_tem, NEW.status, NEW.nxt, NEW.ma_kho, NEW.ma_vi_tri);
      ELSE UPDATE data_intem SET ma_kho=NEW.ma_kho,nxt=NEW.nxt,ma_vi_tri=NEW.ma_vi_tri WHERE id_tem=OLD.id_tem;
      END IF;
      RETURN NULL;
    END $$;
    CREATE TRIGGER mirror AFTER INSERT OR UPDATE ON intem_log FOR EACH ROW EXECUTE FUNCTION mirror_tag();
    CREATE TABLE intem_carton_log(id_carton varchar,id_carton_new varchar,date0 date,time0 time,primary key(id_carton,id_carton_new));
    CREATE DOMAIN pallet_code AS varchar(35);
    CREATE TABLE pallet(id_pallet pallet_code primary key,serial_tem varchar,so_luong_thung numeric,so_luong numeric,ma_lo varchar(35),status varchar(2),date0 date,time0 time,ngay_sx date,ngay_hsd date);
    CREATE TABLE palletct(id_pallet varchar,id_carton varchar,serial_carton varchar,ma_vt varchar(35),ma_lo varchar(35),dvt varchar(20),so_luong numeric,he_so numeric,primary key(id_pallet,id_carton));
    GRANT USAGE ON SCHEMA itg2_app TO itg2_app;
    GRANT SELECT ON ALL TABLES IN SCHEMA public TO itg2_app;
    GRANT INSERT,UPDATE ON intem_log,dmvt_intem,pallet,itg2_app.audit_log TO itg2_app;`)
  const gen={maVt:'TEST',quantity:10,copies:2}
  await assert.rejects(run('GENERATE',gen),{status:503})
  assert.equal((await admin.query('SELECT * FROM dmvt_intem')).rowCount,0)
  await admin.query(fs.readFileSync(new URL('../scripts/packagingGrants.sql',import.meta.url),'utf8'))
  await assert.rejects(run('GENERATE',{...gen,maVt:'UNKNOWN'}),{status:404})
  const {labels:[a,b]}=await run('GENERATE',gen)
  await assert.rejects(run('SPLIT',{serial:a.serial,quantities:[5,6]}),{status:400})
  const {children}=await run('SPLIT',{serial:a.serial,splitCount:3})
  assert.deepEqual(children.map(x=>x.so_luong),[3.3333,3.3333,3.3334])
  await assert.rejects(run('SPLIT',{serial:a.serial}),{status:409})
  const serials=children.map(x=>x.serial)
  const merged=await run('MERGE',{serials})
  assert.equal(merged.totalQty,10)
  await assert.rejects(run('PACK',{serials}),{status:409})
  const pack={serials:[merged.mergedSerial,b.serial]}
  const results=await Promise.allSettled([run('PACK',pack),run('PACK',pack)])
  assert.equal(results.find(r=>r.value)?.value.totalQty,20)
  assert.equal(results.find(r=>r.reason)?.reason.status,409)
  for(const [name,count] of Object.entries({'itg2_app.audit_log':4,pallet:1,palletct:2,intem_carton_log:6,data_intem:6}))
    assert.equal((await admin.query('SELECT * FROM '+name)).rowCount,count)
  assert.equal((await admin.query("SELECT * FROM data_intem WHERE status='0'")).rowCount,4)
  console.log('PASS rollback, validation, generate, split, merge, concurrent pack, history, audit, trigger')
} finally {await pool.end();await admin.end()}
