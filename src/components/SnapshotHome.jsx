import {useEffect, useState} from 'react'
import {checkHealth, fetchDashboardSummary, fetchPageData} from '../services/api'

const pages = [
  ['/SO/SO1','Đơn hàng bán'], ['/MES/MF/PD1','Lệnh sản xuất'],
  ['/IN/List/DMVatTu','Sản phẩm, vật tư'], ['/SO/List/DMKhachHang','Khách hàng'],
]
export default function SnapshotHome(){
  const [data,setData]=useState()
  const [error,setError]=useState('')
  useEffect(()=>{
    let active=true
    Promise.all([checkHealth(),fetchDashboardSummary(),...pages.map(([route])=>fetchPageData({
      route,app:route.startsWith('/MES')?'MES':'ERP',limit:1
    }))]).then(([health,summary,...lists])=>{
      if(active)setData({health,summary,lists})
    }).catch(e=>{if(active)setError(e.message)})
    return ()=>{active=false}
  },[])
  if(!data)return <p className="p-6">{error||'Đang đọc dữ liệu ERP/MES…'}</p>
  const {health,summary,lists}=data
  const number=value=>Number(value).toLocaleString('vi-VN')
  return <main className="mx-auto max-w-6xl p-6">
    <h1 className="text-xl font-semibold text-[#005e9c]">Tổng quan ERP/MES</h1>
    <p className="mt-1 text-sm text-slate-600">Bản sao PostgreSQL lúc {new Date(health.syncedAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})} (giờ Việt Nam) · Chỉ đọc</p>
    <div className="my-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {pages.map(([route,label],i)=><a key={route} href={'#'+route} className="rounded border border-slate-200 p-4 hover:border-sky-600">
        <span className="text-sm">{label}</span>
        <strong className="mt-2 block text-2xl text-[#005e9c]">{lists[i].table?number(lists[i].localTotal):'—'}</strong>
      </a>)}
    </div>
    <h2 className="border-b border-slate-200 pb-2 font-semibold">Sản xuất trong toàn bộ bản sao</h2>
    <p className="my-3"><a href="#/MES/Production" className="text-[#005e9c] underline">{number(summary.oee.sessions)} lượt xác nhận</a> · {number(summary.oee.ok_qty)} đạt · {number(summary.oee.ng_qty)} lỗi</p>
    <p>Trạng thái máy khi sao chép · {summary.machines.running} chạy · {summary.machines.error} lỗi · {summary.machines.offline} mất tín hiệu</p>
  </main>
}
