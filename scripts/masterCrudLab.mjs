import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

export async function auditMasters({query,api,run}) {
  assert.equal(process.env.ITG_VOUCHER_LAB,'1')
  assert.equal((await query("SELECT current_setting('itg2.lab') AS lab"))[0].lab,'itg2_voucher_lab')
  const state = JSON.parse(readFileSync('docs/evidence/20261226/audit_state_200.json'))
  const results = []
  for (const screen of state.screens.filter(s=>s.kind==='list')) {
    const table = screen.tables_db.split(',')[0].trim()
    assert.match(table,/^[a-z_0-9]+$/)
    const route = screen.route
    const entry = {route,table,steps:[]}
    results.push(entry)
    const columns = await query(`SELECT column_name AS name,c.data_type AS type,c.character_maximum_length AS len,
      is_nullable='NO' AS mandatory,is_nullable='NO' AND column_default IS NULL AND domain_default IS NULL AS required,
      EXISTS(SELECT 1 FROM pg_index i JOIN pg_attribute a ON a.attrelid=i.indrelid AND a.attnum=ANY(i.indkey)
        WHERE i.indrelid=('public.'||c.table_name)::regclass AND (i.indisprimary OR (c.table_name='mes_scheduling' AND i.indisunique AND i.indexrelid=to_regclass('public.mes_scheduling_unique'))) AND a.attname=c.column_name) AS pk
      FROM information_schema.columns c LEFT JOIN information_schema.domains d USING(domain_schema,domain_name)
      WHERE table_schema='public' AND table_name=$1`,[table])
    const keys = columns.filter(c=>c.pk)
    const col = columns.find(c=>!c.pk && /^(ten_|name|description|ghi_chu|.*_name)/.test(c.name) && /char|text/.test(c.type))
      || columns.find(c=>!c.pk && c.name==='status') || columns.find(c=>!c.pk && c.name==='status_wo')
    if (!keys.length || !col) {entry.reason=!keys.length?'Thiếu khóa chính':'Thiếu trường sửa';continue}
    const code = 'Z'+results.length
    const data = {}
    for (const c of columns.filter(c=>c.pk||c.required||(c.type==='date' && c.mandatory))) {
      data[c.name] = /int|numeric|double/.test(c.type)? 81 : c.type==='date'?'2026-12-15': c.type==='boolean'?true:code.slice(0,c.len||10)
    }
    const scope = {DMKhachHang:{kh_yn:1},DMNCC:{cc_yn:1},DMNhanVien:{nv_yn:1},DMQdDVT:{xtype:'U'},QcDmVt:{kieu_th:0}}
    Object.assign(data,scope[route.split('/').pop()]||{})
    if(columns.some(c=>c.name==='ma_dvcs')) data.ma_dvcs='001'
    const initial=col.name.startsWith('status')?'1':'A'
    const changed=col.name.startsWith('status')?'0':'B'
    data[col.name]=initial
    if (table==='mes_scheduling_output') data.machine_code=code
    const path='data/'+table
    const read=()=>query('SELECT "'+col.name+'" AS value FROM public.'+table+' WHERE '+keys.map((k,i)=>'"'+k.name+'"=$'+(i+1)).join(' AND '),keys.map(k=>data[k.name]))
    const pageQuery = new URLSearchParams({route,app:screen.app,module:screen.module,label:screen.name,limit:200})
    const onPage = async id => table==='mes_scheduling_output'
      ? (await api('machines/latest'))[0].find(row=>row.machine_code?.trim()===code)
      : (await api('page?'+pageQuery)).rows?.find(row=>row._rowid===id)
    try {
      assert.equal((await read()).length,0)
      const created=await api(path,data,201)
      assert.equal(String((await read())[0].value).trim(),initial)
      entry.steps.push('thêm')
      entry.visible = Boolean(await onPage(created.id))
      await api(path,data,409)
      assert.equal((await read()).length,1)
      entry.steps.push('trùng')
      await api(path+'/'+created.id,{[col.name]:changed},200,'PUT')
      assert.equal(String((await read())[0].value).trim(),changed)
      entry.steps.push('sửa')
      entry.updated = String((await onPage(created.id))?.[col.name]).trim()===changed
      await api(path,{ids:[created.id]},200,'DELETE')
      assert.equal((await read()).length,0)
      entry.steps.push('xóa')
      entry.removed = !(await onPage(created.id))
    } catch(e) {entry.reason=e.message.split('\n')[0].slice(0,140)}
  }
  assert.equal(results.length,55)
  writeFileSync(process.env.ITG_MASTER_AUDIT,JSON.stringify({run,results},null,2)+'\n')
  assert.ok(results.every(r=>r.steps.length===4 && r.visible && r.updated && r.removed && !r.reason),'Có ca CRUD chưa đạt, kiểm tra tệp kết quả')
  console.log('CRUD đạt',results.filter(r=>r.steps.length===4).length,'/55')
}
