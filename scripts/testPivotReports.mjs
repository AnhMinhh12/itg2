import assert from 'node:assert/strict'
import {pivotReport,lotReportPage} from '../backend/src/pgReportPivot.js'
import {workbook} from '../src/services/excel.js'
import {unzipSync,strFromU8} from 'fflate'

const grid={grid:'bctkhsx',axis:'tgian',measures:[{fieldname:'so_luong'}]}
const source=[{stt:1,chi_tieu:'A',tgian:'08',so_luong:'0'},{stt:2,chi_tieu:'B',tgian:'08',so_luong:null},
  {stt:1,chi_tieu:'A',tgian:'09',so_luong:'2.25'}]
const result=pivotReport(grid,source,[{key:'chi_tieu'}])
assert.equal(result.total,2)
assert.equal(result.sourceCells,3)
assert.deepEqual(result.columns.map(c=>c.label),[undefined,'08','09'])
assert.equal(result.rows[0].pivot_08_so_luong,'0')
assert.equal(result.rows[0].pivot_09_so_luong,'2.25')
assert.equal(result.rows[1].pivot_08_so_luong,null)
assert.throws(()=>pivotReport(grid,[...source,source[1]],[]),/trùng/)
const priceGrid={grid:'pobclsgia',axis:'ngay_bd',measures:[{fieldname:'gia'}]}
const priceRows=[
  {sysorder:1,systotal:1,stt:1,ma_kh:'NCC1',ten_kh:'NCC 1',ma_vt:'NCC1',dvt:'',ngay_bd:new Date(1900,0,1),gia:0},
  {sysorder:3,systotal:0,stt:null,ma_kh:'NCC1',ten_kh:'NCC 1',ma_vt:'VT1',dvt:'KG',ngay_bd:new Date(2026,11,1),gia:120},
  {sysorder:3,systotal:0,stt:null,ma_kh:'NCC1',ten_kh:'NCC 1',ma_vt:'VT1',dvt:'KG',ngay_bd:new Date(2026,11,2),gia:125},
]
const priceRes=pivotReport(priceGrid,priceRows,[{key:'ma_vt'}])
assert.equal(priceRes.total,2)
assert.equal(priceRes.sourceCells,2)
assert.equal(priceRes.rows[0].sysorder,1)
assert.equal(priceRes.rows[1]['pivot_01%2F12%2F2026_gia'],120)
assert.equal(priceRes.rows[1]['pivot_02%2F12%2F2026_gia'],125)
assert.ok(!priceRes.columns.some(c=>c.label==='01/01/1900'))
const lotSource=['A','B'].flatMap(ma_vt=>[1,3,5].map(sysorder=>({
  ma_vt,sysorder,total:2,ma_kho:'K',ma_lo:sysorder===3?'L':null
})))
const lots=lotReportPage(lotSource,[],'001',1,1)
assert.equal(lots.groupCount,1)
assert.equal(lots.rows.length,3)
assert.ok(lots.rows.every(r=>r.ma_vt==='B'))
assert.equal(lots.rows[2].ma_lo,'L')
assert.throws(()=>lotReportPage(lotSource.slice(0,3),[],'001',0,1),/tổng/)
const xlsx=workbook([{key:'code',label:'Mã'},{key:'qty',label:'SL',format:'FORMAT_SL'}],
  [{code:'001',qty:'12.25'},{code:'=1+1',qty:0}])
const xml=strFromU8(unzipSync(xlsx)['xl/worksheets/sheet1.xml'])
assert.ok(xml.includes('>001</t>') && xml.includes('>=1+1</t>') && xml.includes('<v>12.25</v>') && !xml.includes('<f>'))
console.log('Đạt kiểm tra bảng xoay, tồn lô, phân trang và kiểu ô Excel')
