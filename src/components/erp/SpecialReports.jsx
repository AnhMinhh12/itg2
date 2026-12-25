import {snapshotMode,warehouseCatalog} from '../../services/api'
import { useEffect, useMemo, useState } from 'react'
import { Search, Package, AlertTriangle, CheckCircle2, X, Layers } from 'lucide-react'
import {capacityPercent} from '../../data/operationsChecks'
import ImportDialog from './ImportDialog'
import {downloadCsv} from '../../services/csv'
import { warehouseBalances,priceImportHistory,importSellingPrices,localRows } from '../../services/api'

export function WarehouseStatus() {
  const [warehouses, setWarehouses] = useState([])
  const [slots, setSlots] = useState([])
  const [aisles, setAisles] = useState([])
  const [balances, setBalances] = useState([])
  const [lots, setLots] = useState({})
  const [materials, setMaterials] = useState({})
  const [current, setCurrent] = useState('')
  const [aisleFilter, setAisleFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [selectedBin, setSelectedBin] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      localRows('dmkho'),
      localRows('dmday').catch(() => []),
      localRows('dmvitri'),
      warehouseBalances(),
      snapshotMode ? warehouseCatalog() : Promise.all([localRows('dmlo').catch(() => []),localRows('dmvt').catch(() => [])]),
    ])
      .then(([list, dayList, vitriList, cd13, [dmloList, dmvtList]]) => {
        const activeWh = list
          .filter((w) => String(w.status) === '1')
          .sort((a, b) => String(a.ma_kho || '').localeCompare(String(b.ma_kho || '')))
        setWarehouses(activeWh)
        setAisles(dayList)
        setSlots(vitriList)
        setBalances(cd13.filter((b) => Number(b.ton13) > 0))

        const lotMap = {}
        for (const l of dmloList) {
          if (l.ma_lo) lotMap[JSON.stringify([l.ma_kho,l.ma_vt,l.ma_lo].map(x=>String(x??'').trim()))] = l
        }
        setLots(lotMap)

        const vtMap = {}
        for (const v of dmvtList) {
          if (v.ma_vt) vtMap[String(v.ma_vt).trim()] = v
        }
        setMaterials(vtMap)

        if (activeWh.length) {
          // Pick a warehouse that has defined slots or balances by default so user sees rich map immediately
          const whWithData =
            activeWh.find((w) => cd13.some((b) => String(b.ma_kho || '').trim() === String(w.ma_kho).trim() && Number(b.ton13) > 0)) ||
            activeWh.find((w) => vitriList.some((s) => String(s.ma_kho || '').trim() === String(w.ma_kho).trim())) ||
            activeWh[0]
          setCurrent(String(whWithData.ma_kho).trim())
        }
      })
      .catch((e) => setError(e.message))
  }, [])

  // Build bin map for selected warehouse
  const warehouseModel = useMemo(() => {
    const wh = String(current || '').trim()
    const binMap = new Map()

    for (const s of slots) {
      if (String(s.ma_kho || '').trim() !== wh) continue
      const code = String(s.ma_vi_tri || '').trim()
      if (!code) continue
      const aisle = String(s.ma_day || code.split(/[-_]/)[0] || 'KỆ CHUNG').trim()
      binMap.set(code, {
        code,
        aisle,
        name: s.ten_vi_tri || code,
        maxQty: Number(s.so_luong_max) > 0 ? Number(s.so_luong_max) : null,
        qcDefect: Number(s.sai_qc_yn) === 1,
        items: [],
        totalQty: 0,
      })
    }

    for (const b of balances) {
      if (String(b.ma_kho || '').trim() !== wh) continue
      const code = String(b.ma_vi_tri || '').trim() || 'CHUA_PHAN_VI_TRI'
      if (!binMap.has(code)) {
        const aisle = code === 'CHUA_PHAN_VI_TRI' ? 'SÀN TẠM' : String(code.split(/[-_]/)[0] || 'KỆ CHUNG')
        binMap.set(code, { code, aisle, name: code, maxQty: null, qcDefect: false, items: [], totalQty: 0 })
      }
      const bin = binMap.get(code)
      const sku = String(b.ma_vt || '').trim()
      const lotCode = String(b.ma_lo || '').trim()
      const vt = materials[sku] || {}
      const lotInfo = lots[JSON.stringify([wh,sku,lotCode])] || {}
      const qty = Number(b.ton13) || 0
      bin.totalQty += qty
      bin.items.push({
        ma_vt: sku,
        ten_vt: vt.ten_vt || '',
        dvt: vt.dvt || 'PCS',
        ma_lo: lotCode || '—',
        so_seri_vt: String(b.so_seri_vt || '').trim(),
        ton13: qty,
        ngay_hhsd: String(lotInfo.ngay_hhsd || '').slice(0, 10),
      })
    }

    const allBins = [...binMap.values()].map((b) => ({
      ...b,
      pct: capacityPercent(b.totalQty,b.maxQty),
    }))
    const aisleNames = ['ALL', ...new Set(allBins.map((b) => b.aisle))]
    const q = search.trim().toLowerCase()
    const visibleBins = allBins.filter((b) => {
      if (aisleFilter !== 'ALL' && b.aisle !== aisleFilter) return false
      if (!q) return true
      if (b.code.toLowerCase().includes(q) || b.name.toLowerCase().includes(q)) return true
      return b.items.some((it) => it.ma_vt.toLowerCase().includes(q) || it.ten_vt.toLowerCase().includes(q) || it.ma_lo.toLowerCase().includes(q))
    })

    const grouped = new Map()
    for (const b of visibleBins) {
      if (!grouped.has(b.aisle)) grouped.set(b.aisle, [])
      grouped.get(b.aisle).push(b)
    }

    return {
      allBins,
      aisleNames,
      grouped: [...grouped.entries()],
      occupiedCount: allBins.filter((b) => b.totalQty > 0).length,
      emptyCount: allBins.filter((b) => b.totalQty <= 0).length,
      warnCount: allBins.filter((b) => b.pct >= 85 || b.qcDefect).length,
    }
  }, [current, aisles, slots, balances, materials, lots, aisleFilter, search])

  return (
    <section className="bg-[#f7f8fa] min-h-[calc(100vh-45px)] text-[#333] text-[13px] flex flex-col">
      {/* Header & Controls */}
      <div className="bg-white border-b border-[#d5dbe1] px-4 py-2.5 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 font-semibold text-[#005e9c]">
          <Layers className="w-4 h-4" />
          Trạng thái kho
          <select
            className="border border-[#cfd6dc] w-[250px] h-[29px] text-[#333] font-normal px-2 bg-white outline-none focus:border-[#005e9c]"
            value={current}
            onChange={(e) => {
              setCurrent(e.target.value)
              setAisleFilter('ALL')
              setSelectedBin(null)
            }}
          >
            {warehouses.map((w) => (
              <option key={w.ma_kho} value={String(w.ma_kho).trim()}>
                {String(w.ma_kho).trim()} — {w.ten_kho}
              </option>
            ))}
          </select>
        </label>

        <select
          value={aisleFilter}
          onChange={(e) => setAisleFilter(e.target.value)}
          className="border border-[#cfd6dc] h-[29px] px-2 bg-white text-[12.5px] outline-none"
        >
          {warehouseModel.aisleNames.map((a) => (
            <option key={a} value={a}>
              {a === 'ALL' ? 'Tất cả dãy / khu vực' : `Dãy / Khu: ${a}`}
            </option>
          ))}
        </select>

        <div className="flex items-center border border-[#cfd6dc] bg-white h-[29px] px-2 w-64">
          <Search className="w-3.5 h-3.5 text-[#777] mr-1.5 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm vị trí, mã VT, mã lô..."
            className="w-full text-[12.5px] outline-none"
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} className="text-[#888] cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Summary KPI badges */}
        <div className="ml-auto flex flex-wrap items-center gap-2 text-[12px]">
          <span className="px-2.5 py-1 bg-[#eef3f8] text-[#005e9c] font-medium border border-[#d0dfee]">
            Tổng vị trí: <b>{warehouseModel.allBins.length}</b>
          </span>
          <span className="px-2.5 py-1 bg-[#e6f4ea] text-[#1e7e34] font-medium border border-[#b7dfc2]">
            Đang chứa hàng: <b>{warehouseModel.occupiedCount}</b>
          </span>
          <span className="px-2.5 py-1 bg-[#f8f9fa] text-[#555] border border-[#dce1e6]">
            Trống: <b>{warehouseModel.emptyCount}</b>
          </span>
          {warehouseModel.warnCount > 0 && (
            <span className="px-2.5 py-1 bg-[#fdecea] text-[#c4162a] font-medium border border-[#f5c2c7]">
              Đầy / Khu QC lỗi: <b>{warehouseModel.warnCount}</b>
            </span>
          )}
        </div>
      </div>

      {/* Main Rack Grid + Detail Inspector */}
      <div className="flex-1 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className={selectedBin ? 'lg:col-span-7 space-y-3' : 'lg:col-span-12 space-y-3'}>
          {warehouseModel.grouped.map(([aisle, bins]) => (
            <div key={aisle} className="bg-white border-2 border-[#00529B]">
              <div className="px-3 py-1.5 bg-[#eef3f8] border-b border-[#00529B]/40 flex items-center justify-between text-[12.5px]">
                <span className="font-semibold text-[#00529B]">Khu vực / Dãy kệ: {aisle}</span>
                <span className="text-[#555]">{bins.length} ô kệ</span>
              </div>
              <div className="p-3.5 flex flex-wrap gap-2.5">
                {bins.map((bin) => {
                  const isSelected = selectedBin?.code === bin.code
                  const bgCode = bin.qcDefect
                    ? 'bg-[#fdecea] text-[#b02a37]'
                    : 'bg-[#F5C97B] text-[#00529B]'
                  return (
                    <button
                      key={bin.code}
                      type="button"
                      onClick={() => setSelectedBin(bin)}
                      title={`${bin.code} — Tồn: ${bin.totalQty.toLocaleString('vi-VN')} (${bin.items.length} lô)`}
                      className={`border flex items-stretch text-[11.5px] h-[32px] cursor-pointer transition-all ${
                        isSelected ? 'border-2 border-[#00529B] ring-2 ring-[#00529B]/25' : 'border-[#00529B] hover:shadow-sm'
                      }`}
                    >
                      <span className={`${bgCode} min-w-[82px] px-2 inline-flex items-center justify-center font-mono font-semibold`}>
                        {bin.code}
                      </span>
                      <span className="bg-[#fffef5] border-l border-[#00529B] min-w-[44px] px-1.5 inline-flex items-center justify-center text-[#9c7a00] font-semibold">
                        {bin.pct==null ? (bin.totalQty>0?'Có hàng':'0%') : bin.pct+'%'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          {warehouseModel.grouped.length === 0 && (
            <div className="bg-white border border-[#dce1e6] p-8 text-center text-[#7b8087]">
              {error || 'Kho này chưa khai báo sơ đồ vị trí kệ hoặc không khớp từ khóa tìm kiếm.'}
            </div>
          )}
        </div>

        {/* Interactive Bin Lot Detail Drawer */}
        {selectedBin && (
          <div className="lg:col-span-5 bg-white border border-[#cfd6dc] flex flex-col h-fit sticky top-[60px] shadow-sm">
            <div className="h-10 bg-[#005e9c] text-white px-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-[13px]">
                <Package className="w-4 h-4" />
                <span>Chi tiết vị trí: {selectedBin.code}</span>
              </div>
              <button type="button" onClick={() => setSelectedBin(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-[#f7f9fb] border-b border-[#e1e5ea] grid grid-cols-3 gap-2 text-[12px]">
              <div>
                <div className="text-[#777]">Tên vị trí / Dãy</div>
                <div className="font-semibold">{selectedBin.name} ({selectedBin.aisle})</div>
              </div>
              <div>
                <div className="text-[#777]">Tổng lượng tồn</div>
                <div className="font-semibold text-[#005e9c]">{selectedBin.totalQty.toLocaleString('vi-VN')}</div>
              </div>
              <div>
                <div className="text-[#777]">Mức lấp đầy</div>
                <div className="font-semibold flex items-center gap-1">
                  {selectedBin.qcDefect ? (
                    <span className="text-[#c4162a] inline-flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> Khu lỗi QC</span>
                  ) : (
                    <span className="text-[#146c2e] inline-flex items-center gap-1">{selectedBin.pct==null?'Chưa cấu hình sức chứa':selectedBin.pct+'% sức chứa'}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="max-h-[420px] overflow-auto gf-scroll">
              <table className="w-full border-collapse text-[12px]">
                <thead className="sticky top-0 bg-[#f4f6f8] border-b border-[#d5dbe1]">
                  <tr>
                    <th className="py-1.5 px-2 text-left border-r border-[#e1e5ea]">Mã vật tư</th>
                    <th className="py-1.5 px-2 text-left border-r border-[#e1e5ea]">Mã lô</th>
                    <th className="py-1.5 px-2 text-right border-r border-[#e1e5ea]">Tồn</th>
                    <th className="py-1.5 px-2 text-center">HSD</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedBin.items.map((it, idx) => (
                    <tr key={idx} className="border-b border-[#ebeff3] hover:bg-[#f5f9fd]">
                      <td className="py-1.5 px-2 border-r border-[#ebeff3]">
                        <div className="font-mono font-semibold text-[#005e9c]">{it.ma_vt}</div>
                        <div className="text-[11px] text-[#666] truncate max-w-[170px]">{it.ten_vt}</div>
                      </td>
                      <td className="py-1.5 px-2 font-mono border-r border-[#ebeff3]">{it.ma_lo}</td>
                      <td className="py-1.5 px-2 text-right font-semibold border-r border-[#ebeff3]">
                        {it.ton13.toLocaleString('vi-VN')} <span className="font-normal text-[#777]">{it.dvt}</span>
                      </td>
                      <td className="py-1.5 px-2 text-center text-[#555]">{it.ngay_hhsd || '—'}</td>
                    </tr>
                  ))}
                  {selectedBin.items.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-[#7b8087]">
                        Vị trí kệ hiện đang trống (0 lô hàng).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

const priceColumns=[
  ['ma_bang_gia','Bảng giá'],['ma_vt','Mã vật tư'],['ma_kh','Khách hàng'],['dvt','ĐVT'],
  ['ma_nt','Ngoại tệ'],['sl_min','SL tối thiểu'],['gia_nt','Đơn giá'],['ngay_bd','Hiệu lực từ'],['ngay_kt','Đến ngày']
].map(([key,label])=>({key,label}))
if (snapshotMode) priceColumns.push({key:'ty_gia',label:'Tỷ giá'})
const historyColumns=[{key:'imported_at',label:'Ngày nhập'},...(snapshotMode?[{key:'user_name',label:'Người nhập'}]:[]),...priceColumns]
export function PriceImportReport(){
  const [history,setHistory]=useState([])
  const [message,setMessage]=useState('')
  const [query,setQuery]=useState('')
  const [open,setOpen]=useState(false)
  const load=async()=>{
    try{setHistory(await priceImportHistory())}catch(err){setMessage(err.message)}
  }
  useEffect(()=>{load()},[])
  const list=history.filter(row=>historyColumns.some(c=>String(row[c.key]??'').toLowerCase().includes(query.trim().toLowerCase())))
  return <section className="bg-white h-[calc(100dvh-45px)] flex flex-col text-[13px]">
    <header className="flex flex-wrap items-center gap-4 px-4 py-2 text-[#005e9c] bg-[#e5e5e5]">
      <h1 className="mr-auto text-base">BẢNG KÊ IMPORT GIÁ BÁN ({list.length})</h1>
      <button onClick={()=>downloadCsv('Mau_gia_ban',priceColumns,[])}>Tải mẫu CSV</button>
      <button onClick={()=>setOpen(true)} className="bg-[#005e9c] text-white px-3 py-1">Nhập Excel / CSV</button>
      <button disabled={!list.length} onClick={()=>downloadCsv('Gia_ban',historyColumns,list)}>Xuất bảng kê</button>
      <button onClick={load}>Làm mới</button>
    </header>
    <div className="flex items-center gap-3 p-3 border-b border-gray-200">
      <input className="border border-gray-300 px-2 py-1 w-80" placeholder="Tìm bảng giá, vật tư, khách hàng…" value={query} onChange={e=>setQuery(e.target.value)}/>
      <span role="status">{message||(snapshotMode?'Lịch sử nhập qua ITG2 của đơn vị hiện tại.':'Lịch sử nhập trên bản cục bộ. Ngày hiệu lực theo YYYY-MM-DD.')}</span>
    </div>
    {snapshotMode && <p className="px-3 py-2 bg-blue-50">Giá theo khách hàng · Tối đa 500 dòng · Ngày YYYY-MM-DD · VND mặc định tỷ giá 1, ngoại tệ cần nhập tỷ giá. Nếu có lỗi, cả tệp sẽ được hủy.</p>}
    <div className="overflow-auto">
      <table className="w-full whitespace-nowrap text-left"><thead className="sticky top-0 bg-[#eef3f8]"><tr>
        {historyColumns.map(c=><th className="border border-gray-200 p-2" key={c.key}>{c.label}</th>)}
      </tr></thead><tbody>{list.map((row,i)=><tr key={i} className="even:bg-slate-50">
        {historyColumns.map(c=><td key={c.key} className="border border-gray-200 p-2">{row[c.key]}</td>)}
      </tr>)}</tbody></table>
      {!list.length&&<p className="text-center p-6">Không có dòng nhập giá phù hợp.</p>}
    </div>
    {open&&<ImportDialog submitLabel={snapshotMode?'Ghi vào bảng giá PostgreSQL':undefined} columns={priceColumns} close={()=>setOpen(false)} onImport={async rows=>{
      const result=await importSellingPrices(rows)
      setQuery('')
      setMessage('Đã nhập '+result.inserted+' dòng vào bảng giá bán.')
      await load()
    }}/>}
  </section>
}
