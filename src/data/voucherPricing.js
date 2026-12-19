const clean = value => String(value ?? '').trim()
const automatic = Symbol('automatic price')

export function orderAdjustments(fields,lines,grids,base) {
  const updated={...lines}
  const header={...fields}
  const rate=fields.ma_nt==='VND'?1:Number(fields.ty_gia)
  const scale=fields.ma_nt==='VND'?1:100000
  for(const grid of grids??[]){
    const keys=Object.fromEntries(grid.cols.map(c=>[c.key,c.label]))
    const isCost=!!keys.tien_cp_nt
    if(!isCost&&!keys.tien_ck_nt)continue
    const section=isCost?'Chi phí':'Chiết khấu'
    const key=Object.hasOwn(lines,section)?section:grid.grid
    if(!Array.isArray(lines[key]))continue
    let sum=0
    updated[key]=lines[key].map(r=>{
      const row={...r}
      if(!isCost&&keys.pt_ck&&clean(r[keys.pt_ck])!==''){
        const amount=Math.round(base*Number(r[keys.pt_ck])*scale/100)/scale
        row[keys.tien_ck_nt]=Number.isFinite(amount)?String(amount):''
        if(keys.tien_ck)row[keys.tien_ck]=rate>0&&Number.isFinite(amount)?String(Math.round(amount*rate)):''
      }
      sum+=Number(row[isCost?keys.tien_cp_nt:keys.tien_ck_nt])||0
      return row
    })
    header[isCost?'t_cp_nt':'t_ck_hd_nt']=sum
  }
  return {header,lines:updated}
}

export function orderSummary(code, fields, rows, columns) {
  const sale = code === 'SO1'
  const labels = Object.fromEntries(columns.map(c=>[c.key,c.label]))
  const sum = key => rows.reduce((total,row)=>total+(Number(row[labels[key]])||0),0)
  const header = key => Number(fields[key+'_nt'] || (fields.ma_nt==='VND' ? fields[key] : 0)) || 0
  const qty = sum('so_luong')
  const amount = sum(sale?'tien_nt2':'tien_mua_nt')
  const items = sum('ck_nt')
  const discount = header('t_ck_hd')
  const tax = sum('thue_nt')
  const duty = sale ? 0 : header('t_nk')
  const costs = sale ? 0 : header('t_cp')
  const taxable = amount+duty-(Number(fields.cach_tinh_thue)===1 ? items : 0)
  return {qty,amount,items,discount,tax,duty,costs,taxable,total:amount-items-discount+duty+tax+costs}
}

export function businessDate(value) {
  const raw = clean(value)
  if (!raw || raw.startsWith('0000-')) return ''
  if (/T.*Z$/.test(raw) && Number.isFinite(Date.parse(raw))) {
    return new Date(Date.parse(raw) + 7 * 3600000).toISOString().slice(0,10)
  }
  return raw.slice(0,10)
}

function validOn(row, day) {
  const start = businessDate(row.ngay_bd), end = businessDate(row.ngay_kt)
  return (!start || start <= day) && (!end || day <= end)
}

export function findPrice(code, fields, item, unit, quantity, catalog) {
  const day = businessDate(fields.ngay_ct)
  const partner = clean(fields.ma_kh), currency = clean(fields.ma_nt)
  if (!item || !partner || !currency || !/^\d{4}-\d\d-\d\d$/.test(day) || !(quantity > 0)) return null
  const offers = []
  for (const row of catalog.rows) {
    if (clean(row.ma_vt) !== item || clean(row.ma_nt) !== currency || !validOn(row, day)) continue
    const min = Number(row.sl_min ?? 0)
    if (!Number.isFinite(min) || quantity < min) continue
    const customer = clean(row.ma_kh)
    if (customer && customer !== partner) continue
    if (code === 'PO1') {
      if (!customer || clean(row.status) !== '1') continue
      if (clean(row.ma_dkthuongmai) && clean(row.ma_dkthuongmai) !== clean(fields.ma_dkthuongmai)) continue
    } else {
      const header = catalog.headers.find(h => clean(h.ma_bang_gia) === clean(row.ma_bang_gia))
      if (!header || clean(header.status) !== '1' || !validOn(header, day)) continue
      if (fields.loai_ban && clean(header.loai_ban) !== clean(fields.loai_ban)) continue
      if (clean(fields.ma_bang_gia) && clean(fields.ma_bang_gia) !== clean(row.ma_bang_gia)) continue
      const branches = clean(header.ds_ma_dvcs || header.ma_dvcs).split(',').map(clean).filter(Boolean)
      if (branches.length && !branches.includes(clean(fields.ma_dvcs))) continue
      if (clean(row.dvt) && clean(row.dvt) !== unit) continue
      if ([1,2,3,4,5].some(i => clean(row['nh_kh'+i]))) continue
    }
    const value = Number(code === 'SO1' && currency !== 'VND' ? row.gia_nt : row.gia)
    if (Number.isFinite(value) && value > 0) offers.push({value, min, specific: !!customer, start: businessDate(row.ngay_bd)})
  }
  offers.sort((a,b) => b.specific-a.specific || b.min-a.min || b.start.localeCompare(a.start))
  const best = offers[0]
  if (!best || offers.some(o => o.specific === best.specific && o.min === best.min && o.start === best.start && o.value !== best.value)) return null
  return best.value
}

export function priceLine(code, fields, source, columns, catalog, changed) {
  const keys = Object.fromEntries(columns.map(c => [c.key,c.label]))
  const sale = code === 'SO1'
  const priceKey = sale ? 'gia_nt2' : 'gia_mua_nt'
  const amountKey = sale ? 'tien_nt2' : 'tien_mua_nt'
  const price = keys[priceKey], amount = keys[amountKey]
  const qtyKey = 'so_luong'
  if (!price || !amount || !keys[qtyKey] || !keys.ma_vt) return source
  const row = {...source}
  const qty = Number(row[keys[qtyKey]])
  const unit = clean(row[keys.dvt])
  if (changed === priceKey) delete row[automatic]
  else if (changed === 'ma_vt' || row[automatic] || !clean(row[price])) {
    const offer = findPrice(code, fields, clean(row[keys.ma_vt]), unit, qty, catalog)
    row[price] = offer == null ? '' : String(offer)
    row[automatic] = offer != null
  }
  const total = qty * Number(row[price])
  const scale = fields.ma_nt==='VND' ? 1 : 100000
  const round = n => Math.round(n*scale)/scale
  const set = (key,v) => { if (keys[key]) row[keys[key]]=String(v) }
  const get = key => clean(row[keys[key]])
  row[amount] = clean(row[keys[qtyKey]]) && clean(row[price]) && Number.isFinite(total) ? String(round(total)) : ''
  const discount = catalog.discounts?.find(d=>clean(d.ma_ck)===get('ma_ck') && clean(d.status)==='1')
  const tax = catalog.taxes?.find(t=>clean(t.ma_thue)===get('ma_thue') && clean(t.status)==='1')
  const fixed = Number(discount?.loai_ck)===2
  if (changed==='ma_ck' || (discount && !get('pt_ck'))) set('pt_ck',fixed?0:discount?.pt_ck ?? '')
  if (changed==='ma_thue' || (tax && !get('thue_suat'))) set('thue_suat',tax?.thue_suat ?? '')
  const base = Number(row[amount])
  if (get('pt_ck') || changed==='ma_ck') {
    const value = fixed ? Number(discount.tien_ck || 0) : base*Number(get('pt_ck'))/100
    set('ck_nt',row[amount] && get('pt_ck') ? round(value) : '')
  }
  const taxable = base - (Number(fields.cach_tinh_thue)===1 ? Number(get('ck_nt')) : 0)
  if (changed!=='thue_nt' && (changed==='ma_thue' || get('thue_suat'))) {
    set('thue_nt',row[amount] && get('thue_suat') ? round(taxable*Number(get('thue_suat'))/100) : '')
  }
  const rate = fields.ma_nt==='VND'?1:Number(fields.ty_gia)
  for (const [from,to] of [['gia_nt2','gia2'],['tien_nt2','tien2'],['ck_nt','ck'],['thue_nt','thue']]) {
    if (keys[from]) set(to,rate>0 && get(from) ? Math.round(Number(get(from))*rate) : '')
  }
  return row
}
