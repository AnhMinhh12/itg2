import { useState } from 'react'
import {reportHeaders} from '../../data/grid1002'
import { fetchBomComponents } from '../../services/api'
import { downloadCsv } from '../../services/csv'

const filters = [['product', 'Mã sản phẩm'], ['child','Mã SP con'], ['component', 'Mã BTP/Vật tư'], ['operation', 'Mã công đoạn']]
const columns = [
  ['product_code', 'Mã sản phẩm'], ['bom_code', 'Mã BOM'], ['bom_version', 'Phiên bản'],
  ['material_code', 'Mã BTP/Vật tư'], ['operation_code', 'Mã công đoạn'], ['uom', 'ĐVT'],
  ['quantity', 'SL định mức'], ['valid_from', 'Ngày ban hành'], ['valid_to', 'Ngày kết thúc'],
].map(([key, label]) => ({ key, label }))

// The local BOM query returns direct components only. Leave other levels unpopulated.
const fields = {1:'product_code',7:'bom_version',9:'material_code',11:'uom',12:'operation_code',15:'valid_from',16:'valid_to',17:'quantity'}
const layout = reportHeaders['/MF/Reports/MfBcCauTrucSP'][0]

export default function BomComponentsReport() {
  const [values, setValues] = useState({})
  const [rows, setRows] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setRows(null)
    try {
      setRows((await fetchBomComponents(values)).rows)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return <main className="min-h-[calc(100vh-45px)] bg-white text-[13px]">
    <h1 className="flex h-[43px] items-center bg-[#ddd] px-2 text-base text-[#005e9c]">BÁO CÁO CẤU TRÚC SẢN PHẨM</h1>
    <div className="border-b border-[#ddd] bg-[#fafafa] px-2 py-2 font-bold text-[#005e9c]">Điều kiện lọc</div>
    <form onSubmit={submit} className="grid grid-cols-1 items-end gap-x-6 gap-y-2 p-3 md:grid-cols-4">
      {filters.map(([key,label]) => <label key={key}>{label}
        <input className="mt-1 block h-[27px] w-full border border-[#ccc] px-2" value={values[key] || ''}
          onChange={event => setValues({ ...values, [key]: event.target.value })}/>
      </label>)}
      <label>Mã ĐVCS<input readOnly value="HTMP QM" className="mt-1 block h-[27px] w-full border px-2"/></label>
      <label><span>Mẫu báo cáo</span><select className="mt-1 block h-[27px] w-full border px-2"><option>Cấu trúc sản phẩm</option></select></label>
      <button disabled={busy} className="h-[27px] justify-self-end bg-[#005e9c] px-3 text-white disabled:opacity-50">Xem báo cáo</button>
    </form>
    <div className="flex items-center justify-between px-3 py-2 text-[#526575]">
      <p role="status">{error || (busy ? 'Đang tải…' : 'BOM cấp trực tiếp · tối đa 200 dòng. Cột chưa có dữ liệu để trống. CSV gồm các trường nguồn.')}</p>
      {rows?.length > 0 && <button className="text-[#005e9c]" onClick={() => downloadCsv('Cấu trúc sản phẩm - BOM local', columns, rows)}>Xuất CSV</button>}
    </div>
    {rows && <div className="overflow-auto px-3">
      <table className="w-full border-collapse">
        <thead><tr className="bg-[#eee]">{layout.map((label,i) => <th key={i} className="border border-[#ddd] p-2">{label}</th>)}</tr></thead>
        <tbody>{rows.map((row,index) => <tr key={index}>{layout.map((_,i) => <td key={i}
          className="border border-[#ddd] px-2 py-1">{i===0 ? index+1 : fields[i] ? row[fields[i]] : null}</td>)}</tr>)}</tbody>
      </table>
      {!rows.length && <p className="py-3">Không có dòng BOM phù hợp trong bản sao.</p>}
    </div>}
  </main>
}
