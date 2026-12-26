// Các lưới đã đối chiếu sys_gridconfig và khóa dòng trong hàm gốc.
// Mỗi ô phải có một giá trị duy nhất. Không tự cộng giá, tỷ lệ hoặc kết quả QC.
const rowKeys = {
  bctkhsx: ['stt','chi_tieu'],
  pobclsgia: ['ma_kh','ma_vt','dvt'],
  inbctontheokho1: ['ma_vt','dvt'],
  inbctontheokho2: ['ma_vt','dvt'],
  qcbkiqcipqc4: ['so_ct','ma_chi_tieu','item','stt'],
  qcbkiqcipqc3: ['so_ct','ma_chi_tieu','item','stt'],
}

export async function readPivot(pool, gridId) {
  const grid = gridId.toLowerCase()
  if (!Object.hasOwn(rowKeys,grid)) return null
  const {rows} = await pool.query(`SELECT fieldname, fieldcaption, ydimension_yn, aggregates_yn
    FROM public.sys_gridconfig WHERE lower(gridid)=$1 AND visible=1 AND (ydimension_yn OR aggregates_yn)
    ORDER BY fieldposition`,[grid])
  const axes = rows.filter(r=>r.ydimension_yn)
  const measures = rows.filter(r=>r.aggregates_yn)
  if (axes.length!==1 || !measures.length) throw Error('Thiếu cấu hình trục báo cáo '+grid)
  return {grid,axis:axes[0].fieldname,measures}
}

export function pivotReport(spec, source, fixed) {
  const {grid,axis,measures} = spec
  const dimensions = rowKeys[grid]
  const groups = new Map()
  const headers = new Map()
  const summary = {}
  const stock = grid.startsWith('inbctontheokho')
  const priceHistory = grid === 'pobclsgia'
  let cells = 0
  for (const row of source) {
    const isSummary = Number(row.systotal)===1
    if (isSummary && priceHistory && Number(row.sysorder)===1) {
      if (dimensions.some(key=>!Object.hasOwn(row,key))) throw Error('Thiếu khóa lưới '+grid)
      const gKey = JSON.stringify(['group',...dimensions.map(k=>row[k])])
      if (groups.has(gKey)) throw Error('Trùng dòng nhóm trong '+grid)
      const headerRow = {...row}
      delete headerRow[axis]
      delete headerRow.total
      for (const m of measures) delete headerRow[m.fieldname]
      groups.set(gKey,headerRow)
      continue
    }
    if (isSummary && !(stock && Number(row.sysorder)===0)) continue
    const value = row[axis]
    if (value==null || dimensions.some(key=>!Object.hasOwn(row,key))) throw Error('Thiếu khóa lưới '+grid)
    const title = value instanceof Date
      ? [value.getDate(),value.getMonth()+1,value.getFullYear()].map(n=>String(n).padStart(2,'0')).join('/')
      : String(value).trim()
    const key = JSON.stringify(dimensions.map(k=>row[k]))
    let target = isSummary ? summary : groups.get(key)
    if (!target) {
      target = {...row}
      delete target[axis]
      delete target.total
      for (const m of measures) delete target[m.fieldname]
      groups.set(key,target)
    }
    for (const m of measures) {
      const field = m.fieldname
      const id = 'pivot_'+encodeURIComponent(title)+'_'+field
      if (!Object.hasOwn(row,field) || Object.hasOwn(target,id)) throw Error('Ô báo cáo thiếu hoặc trùng trong '+grid)
      target[id] = row[field]
      if (!isSummary) cells++
      if (!headers.has(id)) headers.set(id,{
        key:id, label:measures.length===1 ? title : title+' · '+(m.fieldcaption || field),width:140,
      })
    }
  }
  const base = fixed.filter(c=>c.key!==axis && !measures.some(m=>m.fieldname===c.key))
  if (grid==='pobclsgia' && !base.some(c=>c.key==='ma_kh')) base.unshift({key:'ma_kh',label:'Mã NCC',width:115})
  if (grid.startsWith('qcbkiqcipqc') && !base.some(c=>c.key==='so_ct')) base.unshift({key:'so_ct',label:'Số CT',width:125})
  const dynamic = [...headers.values()]
  if (stock) dynamic.sort((a,b)=>Number(a.label.startsWith('TOTAL'))-Number(b.label.startsWith('TOTAL')) || a.label.localeCompare(b.label,'vi'))
  return {rows:[...groups.values()],columns:[...base,...dynamic],summaryRow:Object.keys(summary).length ? summary : null,
    pivot:true,sourceCells:cells,total:groups.size}
}

// Hàm tồn lô tính số vật tư ở cấp 1. Giữ nhóm và chi tiết trên cùng trang.
export function lotReportPage(source, columns, template, offset, limit) {
  const materials = new Map()
  const labels = {1:'Vật tư',3:template==='001'?'Lô':'Vị trí',5:'Chi tiết'}
  for (const r of source) {
    if (!Object.hasOwn(labels,r.sysorder) || !r.ma_vt) throw Error('Sai cấu trúc tồn lô')
    if (!materials.has(r.ma_vt)) materials.set(r.ma_vt,[])
    materials.get(r.ma_vt).push(r)
  }
  if (source.length && Number(source[0].total)!==materials.size) throw Error('Sai tổng số vật tư')
  const groups = [...materials.values()].slice(offset,offset+limit)
  const rows = []
  for (const [i,group] of groups.entries()) {
    let parent
    for (const r of group) {
      const level = Number(r.sysorder)
      if (level===3) parent=r
      const row = {...r,level_label:labels[level],materialIndex:offset+i+1}
      if (level===5 && parent && r.ma_kho===parent.ma_kho) {
        const key = template==='001'?'ma_lo':'ma_vi_tri'
        row[key] ??= parent[key]
      }
      rows.push(row)
    }
  }
  return {rows,columns:[{key:'level_label',label:'Cấp',width:90},...columns],
    grouped:true,groupCount:groups.length,total:materials.size,summaryRow:null}
}
