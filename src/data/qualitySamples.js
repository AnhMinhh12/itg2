const text=v=>String(v??'').trim()

export function sampleOutcome(spec,value) {
  const raw=text(value).toUpperCase()
  if (!raw) return ''
  if (!spec) return '?'
  const low=Number(spec.min),high=Number(spec.max)
  if(text(spec.min)&&text(spec.max)&&high>low){
    const n=Number(raw.replace(',','.'))
    return Number.isFinite(n)&&n>=low&&n<=high?'OK':'NG'
  }
  if(raw==='NG'||raw==='KHÔNG ĐẠT')return 'NG'
  const expected=text(spec.gia_tri_mac_dinh).toUpperCase()
  if(expected && expected!=='0')return raw===expected?'OK':'NG'
  return raw==='OK'||raw==='ĐẠT'?'OK':'?'
}

export function sampleConclusion(results,required=1) {
  if(results.includes('NG')||results.includes('Không đạt'))return 'Không đạt'
  const measured=results.filter(Boolean)
  return measured.length>=Math.max(1,Number(required)||1) && measured.every(v=>v==='OK'||v==='Đạt')?'Đạt':'Chưa đủ dữ liệu'
}

export function evaluateSampleRow(row,columns,required) {
  const keys=Object.fromEntries(columns.map(c=>[c.key,c.label]))
  const next={...row}
  const spec=Object.fromEntries(columns.map(c=>[c.key,row[c.label]]))
  const results=[]
  for(let i=1;i<=10;i++){
    const outcome=sampleOutcome(text(spec.ma_chi_tieu)?spec:null,spec['gia_tri'+i])
    results.push(outcome)
    const label=keys['kq_danh_gia'+i]
    if(label)next[label]=outcome
  }
  if(keys.ket_qua)next[keys.ket_qua]=sampleConclusion(results,required)
  return next
}
