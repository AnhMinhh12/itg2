import { useEffect, useState } from 'react'
import { fetchDashboardSummary } from '../services/api'

export default function DashboardLiveBar() {
  const [summary, setSummary] = useState(null)
  useEffect(() => {
    let active = true
    fetchDashboardSummary().then(d => { if (active) setSummary(d) }).catch(() => {})
    return () => { active = false }
  }, [])
  if (!summary) return null
  return (
    <div className="mb-3 grid grid-cols-2 lg:grid-cols-5 gap-2 text-[12px]">
      <div className="border border-[#d5dbe1] bg-[#f7fafd] px-3 py-2">
        <div className="text-[#526575]">Chất lượng SX (SQLite)</div>
        <div className="text-[15px] font-bold text-[#005e9c]">{summary.oee.quality_rate}% <span className="text-[11px] font-normal text-[#555]">({Number(summary.oee.ok_qty).toLocaleString('vi-VN')} OK / {Number(summary.oee.ng_qty).toLocaleString('vi-VN')} NG)</span></div>
      </div>
      <div className="border border-[#d5dbe1] bg-[#f7fafd] px-3 py-2">
        <div className="text-[#526575]">Trạng thái máy IoT ({summary.machines.total})</div>
        <div className="text-[13px] font-semibold">
          <span className="text-emerald-700">Chạy: {summary.machines.running}</span> · <span className="text-red-600">Lỗi: {summary.machines.error}</span> · <span className="text-[#666]">Mất TH: {summary.machines.offline}</span>
        </div>
      </div>
      <div className="border border-[#d5dbe1] bg-[#f7fafd] px-3 py-2">
        <div className="text-[#526575]">Cảnh báo HSD (dmlo)</div>
        <div className="text-[13px] font-semibold">
          <span className="text-red-600">Hết hạn: {summary.hsd.expired}</span> · <span className="text-amber-700">Sắp hết: {summary.hsd.expiring_soon}</span>
        </div>
      </div>
      <div className="border border-[#d5dbe1] bg-[#f7fafd] px-3 py-2">
        <div className="text-[#526575]">Bút toán sổ kho cục bộ</div>
        <div className="text-[15px] font-bold text-[#005e9c]">{summary.localTransactions.stockLedgerRows} <span className="text-[11px] font-normal text-[#555]">dòng</span></div>
      </div>
      <div className="border border-[#d5dbe1] bg-[#f7fafd] px-3 py-2">
        <div className="text-[#526575]">Nhật ký nghiệp vụ local</div>
        <div className="text-[15px] font-bold text-[#005e9c]">{summary.localTransactions.auditLogRows} <span className="text-[11px] font-normal text-[#555]">thao tác</span></div>
      </div>
    </div>
  )
}
