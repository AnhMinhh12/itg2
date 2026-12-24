import {snapshotMode,latestMachines} from '../../services/api'
import {useEffect,useState} from 'react'
import {localRows} from '../../services/api'

const statuses=['Đang chạy','Lỗi','Không có tín hiệu']
const colors=['#00ed00','#f00','#d3d3d3']
const metrics=['Mã sản phẩm','WO','SL KH','SL OK','SL NG','Nhân viên']
const filters=['Phân xưởng','Nhóm dây chuyền 3','Trạng thái máy']

export default function MachineStatus(){
  const [rows,setRows]=useState([])
  const [draft,setDraft]=useState(['','',''])
  const [active,setActive]=useState(draft)
  const [error,setError]=useState('')
  useEffect(()=>{
    const latest=snapshotMode?latestMachines():Promise.all(['mes_scheduling_output','mes_oi_confirm'].map(localRows))
    Promise.all([localRows('mflist_line'),latest,localRows('mflist_machine'),
      localRows('iot_data_state_machine_realtime_v2'),localRows('iot_data_production_realtime')]).then(([lines, [orders, results], machines, iotStates, iotProd]) => {
      const byCode = new Map()
      for (const r of results) if (r.machine_code && !byCode.has(r.machine_code)) byCode.set(r.machine_code, r)
      for (const r of orders) if (r.machine_code && !byCode.has(r.machine_code)) byCode.set(r.machine_code, r)
      const stateMap = new Map()
      for (const s of iotStates) {
        const key = s.device_code || s.machine_code || s.line_code
        if (key && key !== 'none') stateMap.set(String(key).trim(), Number(s.state_machine))
      }
      const prodMap = new Map()
      for (const p of iotProd) {
        const key = p.device_code || p.machine_code || p.line_code
        if (key && key !== 'none') prodMap.set(String(key).trim(), Number(p.quantity))
      }
      const all = [...new Set([...lines.map(r => r.line_code), ...byCode.keys(), ...stateMap.keys()])].filter(Boolean).sort()
      setRows(all.map((code) => {
        const line = lines.find(r => r.line_code === code)
        const machine = machines.find(r => r.machine_code === code)
        const item = byCode.get(code) || {}
        const rawState = stateMap.get(code)
        // Map SQLite iot_data_state_machine_realtime_v2: 1=Đang chạy, 2=Lỗi, 3/missing=Không có tín hiệu
        const state = rawState === 1 ? 0 : rawState === 2 ? 1 : 2
        const liveQty = prodMap.get(code)
        return {
          code, ip: machine?.ip_address, state, group: line?.line_group_code3, factory: line?.factory_code || item.factory_code,
          cells: [item.product_code, item.mes_scheduling_code, item.quantity, liveQty ?? item.complete, item.ng, item.employee_code],
        }
      }))
    }).catch(e => setError(e.message))
  },[])
  const options=['factory','group'].map(k=>[...new Set(rows.map(r=>r[k]).filter(Boolean))].sort()).concat([statuses])
  const visible=rows.filter(r=>(!active[0]||r.factory===active[0])&&(!active[1]||r.group===active[1])&&(!active[2]||statuses[r.state]===active[2]))
  return <section className="h-[calc(100dvh-45px)] flex flex-col bg-white text-[#333] text-[14px]">
    <div className="grid grid-cols-2 md:grid-cols-6 gap-3 px-3 pt-3 pb-6 items-start">
      {filters.map((f,i)=><label key={f} className="text-[13px]">{f}
        <select className="block w-full mt-0.5 border border-[#ccc] h-[27px] text-[#666]" value={draft[i]} onChange={e=>setDraft(draft.map((v,j)=>j===i?e.target.value:v))}>
          <option value="">{i===2?'Tất cả':'000 - Tất cả'}</option>
          {options[i].map(v=><option key={v}>{v}</option>)}
        </select>
      </label>)}
      <div className="mt-5">
        <button onClick={()=>setActive(draft)} className="bg-[#005e9c] text-white h-[27px] w-32">Xem tiến độ</button>
        <div className="text-xs text-emerald-700">{snapshotMode?'IoT tại thời điểm sao chép':'Dữ liệu IoT từ SQLite local'}</div>
      </div>
      <div className="col-span-2 flex mt-5 gap-3">{statuses.map((s,i)=><div key={s} className="flex flex-1 items-center gap-1">
        <span className="w-12 h-[42px] shrink-0" style={{backgroundColor:colors[i]}}/>{s}: {visible.filter(r=>r.state===i).length}
      </div>)}</div>
    </div>
    <div className="overflow-auto flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-4 px-[22px] content-start">
      {visible.map(r=><div key={r.code} className="grid grid-cols-[31%_69%] border border-[#444] h-[144px]">
        <div className="flex flex-col justify-center items-center text-center overflow-hidden" style={{backgroundColor:colors[r.state]}}>
          {r.code}{r.ip&&<span>(Ip:{r.ip})</span>}
        </div>
        <div className="grid grid-rows-6 min-w-0 divide-y divide-[#444]">
          {metrics.map((name,i)=><div key={name} className="grid grid-cols-[31%_69%] items-center">
            <span className="truncate px-0.5">{name}</span><span className={'truncate px-0.5 '+(i>=2&&i<=4?'text-right':'')}>{r.cells[i]}</span>
          </div>)}
        </div>
      </div>)}
      {!visible.length&&<p>{error||'Không có dữ liệu'}</p>}
    </div>
  </section>
}
