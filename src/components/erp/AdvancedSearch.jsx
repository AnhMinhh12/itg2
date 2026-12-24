import {useState} from 'react'
import {Search} from 'lucide-react'
import Lookup from './Lookup'

export default function AdvancedSearch({apply,initial,params}) {
  const [form,setForm]=useState(initial)
  const [lookup,setLookup]=useState(null)
  const [zero,setZero]=useState(false)
  function field(key,label,type='text',picker=false){
    return <label key={key}>{label}
      <span className="flex mt-1 border border-[#ccc]">
        <input type={type} step={type==='number'?'any':undefined} className="h-[26px] w-full px-2" placeholder={type==='number'?'0.0000':''} value={form[key]||''} onChange={e=>setForm({...form,[key]:e.target.value})}/>
        {picker&&<button type="button" className="bg-gray-100 px-3" onClick={()=>setLookup({key,label})}><Search size={13}/></button>}
      </span>
    </label>
  }
  return <div className="flex-1 overflow-auto bg-white text-[13px]">
    <div className="bg-[#fafafa] border-b border-gray-200 p-2 text-[#005e9c] font-bold">Tìm kiếm nâng cao</div>
    <form onSubmit={e=>{e.preventDefault();apply(Object.fromEntries(Object.entries(form).filter(([k,v])=>v && (zero||v!=='0'||!/(luong|tien)/.test(k)))))}}>
      {[false,true].map(detail=>{
        const group=params.filter(f=>f.detail===detail)
        return group.length>0 && <fieldset key={String(detail)} className="border-t border-gray-300 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2 px-6 py-3 mt-3">
          <legend className="text-[#005e9c]">{detail?'Thông tin chi tiết':'Thông tin chính'}</legend>
          {group.map(f=>field(f.key,f.label,['date','number'].includes(f.type)?f.type:'text',f.type==='lookup'))}
        </fieldset>
      })}
      <div className="flex gap-3 items-center justify-end px-4">
        <label>Tìm kiếm với giá trị bằng 0 <input type="checkbox" checked={zero} onChange={e=>setZero(e.target.checked)}/></label>
        <button className="bg-[#005e9c] text-white py-1 px-4">Tìm kiếm</button>
      </div>
    </form>
    {lookup&&<Lookup field={lookup} close={()=>setLookup(null)} select={v=>{setForm({...form,[lookup.key]:v});setLookup(null)}}/>}
  </div>
}
