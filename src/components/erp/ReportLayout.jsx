import {reportHeaders} from '../../data/grid1002'

export default function ReportLayout({route, values, message}) {
  const headers = reportHeaders[route]
  const year = String(values.cnam || values.nam || '').match(/^\d{4}$/)?.[0] || String(new Date().getFullYear())
  const month = String(values.dfrom || values.dto || '').match(/(\d{2}\/\d{4})$/)?.[1] ||
    new Date().toLocaleDateString('vi-VN',{month:'2-digit',year:'numeric'})
  const spans = route.endsWith('/SOBCQuyTrinhBH') ? [1,9,4,4] : headers[0].map((_,i) =>
    i === headers[0].length - 1 ? headers[1]?.length || 1 : 1)
  return <section className="overflow-auto">
    <p role="status" className="px-4 py-2 bg-amber-50 text-amber-900">{message} Chỉ hiển thị cấu trúc mẫu mặc định.</p>
    <table className="min-w-full border-collapse text-[13px]">
      <thead>{headers.map((row,r) => <tr key={r}>{row.map((label,i) =>
        <th key={i} colSpan={r ? 1 : spans[i]} rowSpan={!r && spans[i]===1 ? headers.length : 1}
          className="bg-[#f4f6f8] border border-[#d5dbe1] px-3 py-2 whitespace-nowrap">
          {label.replaceAll('{year}',year).replace('{month}',month)}
        </th>)}</tr>)}</thead>
    </table>
  </section>
}
