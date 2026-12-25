import {useEffect, useRef, useState} from 'react'
import {fetchMesTrace} from '../../services/api'
import {downloadCsv} from '../../services/csv'

const labels={
  reason:'Lý do',order_items:'Sản phẩm trên lệnh',order_code:'Mã lịch trên lệnh',candidates:'Lệnh tham khảo',
  schedule_doc:'Phiếu lịch máy',production_order:'Lệnh sản xuất',code_match:'Khớp mã lịch',
  batch:'Lần chạy',batch_day:'Ngày chạy',gio_gh:'Giờ giao',ln_item:'Dòng đơn bán',close_yn:'Mã đóng',item_match:'Khớp dòng bán',
  shipment:'Lệnh giao',ln_so1:'Dòng đơn bán',ma_vi_tri:'Vị trí',lot_qty:'SL theo lô',ln:'Dòng gốc',ma_vt:'Vật tư',dvt:'ĐVT',quantity:'Số lượng',delivery:'Ngày giao',deadline:'Hạn hoàn thành',
  loai_du_lieu:'Loại',plan_day:'Ngày tính',same_day:'Khớp ngày giao',mes_scheduling_code:'Mã lịch',
  machine_code:'Máy',product_code:'Sản phẩm',start_date:'Bắt đầu',end_date:'Kết thúc',uom:'ĐVT',
  id_oi:'Mã xác nhận',step_code:'Công đoạn',create_date:'Ngày tạo',complete:'Hoàn thành',ng:'SL lỗi',
  matched:'Khớp lịch',in_order:'Khớp sản phẩm',stt_rec_pnd:'Khóa phiếu nhập',error_code:'Mã lỗi',
  ma_lo:'Lô',serial_tem_thung:'Serial thùng',status_qc:'Mã QC',so_ct:'Phiếu nhập',ngay_ct:'Ngày chứng từ',
  status:'Trạng thái',ma_kho:'Kho',receipt_qty:'SL trên phiếu',booked_qty:'SL trên sổ',stt_rec:'Khóa chứng từ'
}
const titles={exceptions:"Lịch máy chưa khớp",lines:'Chi tiết chứng từ',due:'Lịch giao hàng',demand:'Nhu cầu từ đơn bán',deliveries:'Lệnh giao khớp dòng đơn bán',schedule:'Lịch máy',runs:'Xác nhận sản xuất',
  defects:'Lỗi theo xác nhận',labels:'Tem thùng và mã QC',receipts:'Phiếu nhập và sổ kho'}
const display=value=>typeof value==='boolean' ? (value?'Có':'Không') : (value==null || value==='' ? '—' : value)

function Section({name,rows:allRows,number,kind,navigate}) {
  const batches=name==='demand' ? [...new Set(allRows.map(r=>r.batch))] : []
  const [batch,setBatch]=useState(batches[0] || '')
  const [reason,setReason]=useState('')
  const [term,setTerm]=useState('')
  const issues=name==='exceptions'
  const query=term.trim().toLowerCase()
  const rows=issues ? allRows.filter(r=>(!reason || r.reason===reason) &&
    (!query || Object.values(r).some(v=>String(v??'').toLowerCase().includes(query)))) :
    batch ? allRows.filter(r=>r.batch===batch) : allRows
  const target=kind==='schedule'?'production':'schedule'
  function cell(row,key) {
    if (issues && key==='schedule_doc' && row[key])
      return <button className="text-[#005e9c] underline" onClick={()=>navigate('schedule',row[key])}>{row[key]}</button>
    const link=(kind==='schedule' && key==='production_order') || (kind==='production' && key==='schedule_doc')
    if (!link || !row[key] || !row.code_match || !row.in_order) return display(row[key])
    return <button className="font-semibold text-[#005e9c] underline" onClick={()=>navigate(target,row[key])}>{row[key]}</button>
  }
  const [page,setPage]=useState(0)
  const columns=Object.keys(rows[0]||{}).map(key=>({key,label:labels[key]||key}))
  return <section className="mb-4 border border-slate-200 bg-white">
    {issues && <div className="flex flex-wrap gap-2 p-3">
      <select className="border p-2" aria-label="Lọc lý do" value={reason}
        onChange={e=>{setReason(e.target.value);setPage(0)}}>
        <option value="">Tất cả lý do ({allRows.length})</option>
        {[...new Set(allRows.map(r=>r.reason))].map(key=>
          <option key={key} value={key}>{key} ({allRows.filter(r=>r.reason===key).length})</option>)}
      </select>
      <input className="min-w-56 flex-1 border px-3 py-2" aria-label="Tìm trong lịch chưa khớp"
        placeholder="Tìm phiếu, số lệnh, máy hoặc sản phẩm…" value={term}
        onChange={e=>{setTerm(e.target.value);setPage(0)}}/>
    </div>}
    <header className="flex flex-wrap items-center gap-4 bg-sky-50 px-3 py-2 text-[#005e9c]">
      <h3 className="mr-auto font-semibold">{titles[name]} · {rows.length}</h3>
      {batches.length>0 && <label>Lần chạy có đơn này
        <select aria-label="Lần chạy" className="ml-2 border bg-white p-1" value={batch}
          onChange={e=>{setBatch(e.target.value);setPage(0)}}>
          {batches.map(id=><option key={id} value={id}>{id}</option>)}
          <option value="">Tất cả ({batches.length} lần)</option>
        </select>
      </label>}
      {rows.length>50 && <>
        <button disabled={!page} className="disabled:opacity-40" onClick={()=>setPage(page-1)}>Trang trước</button>
        {page+1} / {Math.ceil(rows.length/50)}
        <button disabled={(page+1)*50>=rows.length} className="disabled:opacity-40" onClick={()=>setPage(page+1)}>Trang sau</button>
      </>}
      {!!rows.length && <button onClick={()=>downloadCsv(number+'_'+name+(batch?'_'+batch:''),columns,rows.map(row=>
        Object.fromEntries(Object.entries(row).map(([k,v])=>[k,typeof v==='boolean'?display(v):v]))))}>Xuất CSV</button>}
    </header>
    {!rows.length ? <p className="p-3 text-slate-500">Chưa tìm thấy dữ liệu khớp.</p> :
      <div className="overflow-auto max-h-72">
        <table className="w-full text-left text-xs whitespace-nowrap tabular-nums">
          <thead className="sticky top-0 bg-slate-100"><tr>{columns.map(c=><th key={c.key} className="p-2">{c.label}</th>)}</tr></thead>
          <tbody>{rows.slice(page*50,page*50+50).map((row,i)=><tr key={i} className="even:bg-slate-50">
            {columns.map(({key})=><td key={key} className={'border-t p-2 '+(row[key]===false || (key==='booked_qty'&&row[key]!==row.receipt_qty)?'bg-amber-100 text-amber-900':'')}>{cell(row,key)}</td>)}
          </tr>)}</tbody>
        </table>
      </div>}
  </section>
}

export default function MesTrace({initial,close}) {
  const dialog=useRef(null)
  const [kind,setKind]=useState(initial.kind)
  const [number,setNumber]=useState(initial.number)
  const [result,setResult]=useState(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function search(nextKind=kind,nextNumber=number){
    if(nextKind!=='exceptions') setKind(nextKind)
    setNumber(nextNumber)
    dialog.current.scrollTop=0
    setResult(null)
    setError('')
    setBusy(true)
    try { setResult(await fetchMesTrace({kind:nextKind,number:nextNumber.trim()})) }
    catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  useEffect(()=>{
    const node=dialog.current
    node.showModal()
    if(initial.number) search()
    return ()=>node.close()
  },[])
  const h=result?.header
  return <dialog ref={dialog} onCancel={close} aria-label="Truy xuất ERP và MES"
    className="m-auto w-[94vw] max-w-[1280px] max-h-[90vh] overflow-auto bg-white text-[13px] text-slate-800 shadow-xl backdrop:bg-black/40">
    <div className="sticky top-0 z-10">
      <header className="flex justify-between items-center bg-[#005e9c] px-4 py-3 text-white">
        <h2 className="text-base font-semibold">Truy xuất ERP và MES</h2>
        <button onClick={close}>Đóng ×</button>
      </header>
      <form className="flex flex-wrap gap-2 border-b bg-white p-3" onSubmit={e=>{e.preventDefault();search()}}>
        <button type="button" disabled={busy} className="border border-amber-500 bg-amber-50 px-3 py-2 text-amber-900"
          onClick={()=>search('exceptions','')}>Lịch máy chưa khớp</button>
        <select aria-label="Loại chứng từ" className="border p-2" disabled={busy} value={kind}
          onChange={e=>{setKind(e.target.value);setNumber('');setResult(null);setError('')}}>
          <option value="production">Lệnh sản xuất</option><option value="sales">Đơn bán</option><option value="schedule">Phiếu lịch máy</option>
        </select>
        <input required maxLength={50} aria-label="Số chứng từ" placeholder="Nhập số chứng từ" className="flex-1 border px-3" value={number} disabled={busy}
          onChange={e=>{setNumber(e.target.value);setResult(null);setError('')}}/>
        <button disabled={busy||!number.trim()} className="bg-[#005e9c] px-5 py-2 text-white disabled:opacity-50">{busy?'Đang tra…':'Tra cứu'}</button>
      </form>
    </div>
    <div className="p-4">
      <p className="mb-3 text-slate-600">Đơn bán tra lịch giao, nhu cầu và lệnh giao. Lệnh sản xuất tra đến lịch máy, xác nhận, lỗi, tem và nhập kho. Chưa có khóa nối trực tiếp hai luồng.</p>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {result?.kind==='exceptions' && <>
        <p className="mb-3 text-amber-900">Đơn vị {h.ma_dvcs} · Chỉ xét lịch có đầu phiếu. Lệnh tham khảo trùng mã lịch và sản phẩm, chưa xác nhận thay thế lệnh gốc. Bấm số phiếu để kiểm tra.</p>
        <Section name="exceptions" rows={result.exceptions} number={'lich_may_'+h.ma_dvcs} kind="exceptions" navigate={search}/>
      </>}
      {h && result.kind!=='exceptions' && <>
        <p className="mb-3 font-semibold">{h.so_ct} · {h.ngay_ct} · Đơn vị {h.ma_dvcs} {h.ma_kh && ' · Khách hàng '+h.ma_kh}</p>
        <p className="mb-3 text-amber-900">{kind==='sales'?
          'Mặc định hiển thị lần chạy gần nhất có đơn này. Không cộng gộp các lần tính. CSV xuất theo lựa chọn.':
          kind==='schedule' ? 'Bấm số lệnh để xem sản xuất. Chỉ mở các dòng khớp mã lịch và sản phẩm trong cùng đơn vị.':
          'Mã QC là trạng thái trên tem. Chỉ hiển thị phiếu nhập khớp xác nhận, lệnh và sản phẩm. Ô trống chưa có dữ liệu đối chiếu.'}</p>
        {Object.keys(titles).filter(k=>result[k]).map(k=><Section key={k} name={k} kind={kind} navigate={search} rows={result[k]} number={h.so_ct}/>)}
      </>}
    </div>
  </dialog>
}
