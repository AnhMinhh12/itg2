import { strToU8, zipSync } from 'fflate'
import { isNumericColumn } from '../components/erp/gridFormat.js'

const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml'
function text(value) {
  const s = String(value ?? '')
  if (s.length>32767) throw Error('Có ô vượt giới hạn 32.767 ký tự của Excel.')
  return s.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}
function letter(n) {
  return (n>26 ? letter(Math.floor((n-1)/26)) : '') + String.fromCharCode(65+(n-1)%26)
}
function links(items) {
  return '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
    items.map(([type,path],i)=>'<Relationship Id="r'+i+'" Type="'+rel+'/'+type+'" Target="'+path+'"/>').join('')+'</Relationships>'
}

export function workbook(columns,rows) {
  if (!columns.length || columns.length>16384 || rows.length>=1048576) throw Error('Kích thước bảng không phù hợp Excel.')
  const files = {}
  const add = (path,xml)=>{files[path]=strToU8(xml)}
  add('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
    [['workbook','sheet.main'],['worksheets/sheet1','worksheet'],['styles','styles']].map(([path,type])=>
      '<Override PartName="/xl/'+path+'.xml" ContentType="'+mime+'.'+type+'+xml"/>').join('')+'</Types>')
  add('_rels/.rels',links([['officeDocument','xl/workbook.xml']]))
  add('xl/workbook.xml','<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Dữ liệu" sheetId="1" r:id="r0"/></sheets></workbook>')
  add('xl/_rels/workbook.xml.rels',links([['worksheet','worksheets/sheet1.xml'],['styles','styles.xml']]))
  add('xl/styles.xml','<styleSheet xmlns="'+ns+'"><fonts count="2"><font><sz val="11"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/></font></fonts>'+
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF005E9C"/></patternFill></fill></fills>'+
    '<borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
    '<cellXfs count="2"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/></cellXfs>'+
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>')
  const cols = columns.map((c,i)=>({...c,letter:letter(i+1),numeric:isNumericColumn(c)}))
  const lines = ['<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>']
  cols.forEach((c,i)=>lines.push('<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+Math.min(60,Math.max(14,Number(c.width)/7||18,String(c.label||'').length+3))+'" customWidth="1"/>'))
  lines.push('</cols><sheetData>')
  for(let i=0;i<=rows.length;i++) {
    let line='<row r="'+(i+1)+'">'
    for (const c of cols) {
      const v=i ? rows[i-1][c.key] : c.label || c.key
      if (v==null || v==='') continue
      const ref = '<c r="'+c.letter+(i+1)+'"'
      const numeric = (typeof v==='number' || c.numeric) && /^-?(0|[1-9]\d*)(\.\d+)?$/.test(String(v)) && String(v).replace(/\D/g,'').length<=15
      line += numeric ? ref+'><v>'+v+'</v></c>' : ref+' s="'+(i?0:1)+'" t="inlineStr"><is><t xml:space="preserve">'+text(v)+'</t></is></c>'
    }
    lines.push(line+'</row>')
  }
  lines.push('</sheetData><autoFilter ref="A1:'+cols.at(-1).letter+(rows.length+1)+'"/></worksheet>')
  add('xl/worksheets/sheet1.xml',lines.join(''))
  return zipSync(files,{level:3})
}

export function downloadExcel(title,columns,rows) {
  const url=URL.createObjectURL(new Blob([workbook(columns,rows)],{type:mime+'.sheet'}))
  const a=document.createElement('a')
  a.href=url
  a.download=title.replace(/[<>:"/\\|?*]/g,'-').trim()+'.xlsx'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
