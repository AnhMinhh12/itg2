const code = v => String(v??'').trim().toUpperCase()

export function matchesSetup(row,form) {
  const pairs=[[form.ma_sp,row.ma_sp],[form.ma_khuon,row.ma_khuon],[form.machine_code,row.ma_may]]
  return pairs.slice(0,2).some(([a,b])=>code(a)&&code(a)===code(b)) &&
    pairs.every(([a,b])=>!code(a)||!code(b)||code(a)===code(b))
}

export function setupStandard(rows,form) {
  const score = r => [[form.ma_sp,r.ma_sp],[form.ma_khuon,r.ma_khuon],[form.machine_code,r.ma_may]]
    .filter(([a,b])=>code(a)&&code(a)===code(b)).length
  const candidates=rows.filter(r=>matchesSetup(r,form)).sort((a,b)=>score(b)-score(a))
  if(!candidates.length || (candidates[1] && score(candidates[1])===score(candidates[0])))return null
  return candidates[0]
}

export function checkParamDeviation(actual,standard) {
  if (!code(actual)||!code(standard)) return null
  const compare=(a,b)=>{
    if(!code(a)||!code(b)||!Number.isFinite(Number(a))||!Number.isFinite(Number(b)))return null
    return Math.abs(Number(a)-Number(b))>Math.abs(Number(b))*0.1?'warn':'ok'
  }
  if(!String(standard).trim().startsWith('{'))return compare(actual,standard)
  try {
    const expected=JSON.parse(standard), observed=JSON.parse(actual)
    const results=Object.keys(expected).filter(k=>!k.endsWith('_ss')&&code(expected[k]))
      .map(k=>compare(observed[k],expected[k]))
    return results.includes('warn')?'warn':results.length&&results.every(x=>x==='ok')?'ok':null
  } catch { return null }
}

export function capacityPercent(quantity,limit) {
  if(!(Number(limit)>0) || !Number.isFinite(Number(quantity)))return null
  return Math.round(1000*Number(quantity)/Number(limit))/10
}
