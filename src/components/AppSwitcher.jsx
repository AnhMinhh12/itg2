import { useEffect, useMemo, useState } from 'react'
import { X, Star, Cpu, Wifi, AlertTriangle, CheckCircle2, RefreshCw, Search, Activity } from 'lucide-react'
import { localRows } from '../services/api'
import EChart from './EChart'

const APPS = [
  {
    id: 'ERP',
    title: 'ERP',
    subtitle: 'Quản lý doanh nghiệp tổng thể',
    confirmLabel: 'ERP',
    defaultRoute: '/Main/Dashboards',
  },
  {
    id: 'MES',
    title: 'MES',
    subtitle: 'Điều hành & thực thi sản xuất',
    confirmLabel: 'Điều hành SX',
    defaultRoute: '/MES/Main/Dashboards',
  },
  {
    id: 'IOTHUB',
    title: '3S IOTHUB',
    subtitle: 'Kết nối IoT và Tự động hóa',
    confirmLabel: '3S IOTHUB',
    defaultRoute: '/IOTHUB/devices',
  },
]

function AppTileIcon({ id }) {
  if (id === 'ERP') {
    return (
      <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
        <circle cx="44" cy="44" r="42" stroke="#005E9C" strokeWidth="2" />
        <rect x="22" y="25" width="44" height="30" rx="2" stroke="#005E9C" strokeWidth="2" />
        <line x1="22" y1="50" x2="66" y2="50" stroke="#005E9C" strokeWidth="1.5" />
        <line x1="39" y1="55" x2="36" y2="62" stroke="#005E9C" strokeWidth="2" />
        <line x1="49" y1="55" x2="52" y2="62" stroke="#005E9C" strokeWidth="2" />
        <line x1="31" y1="62" x2="57" y2="62" stroke="#005E9C" strokeWidth="2" />
        <line x1="27" y1="31" x2="40" y2="31" stroke="#005E9C" strokeWidth="1.8" />
        <line x1="27" y1="36" x2="37" y2="36" stroke="#005E9C" strokeWidth="1.8" />
        <line x1="27" y1="41" x2="41" y2="41" stroke="#005E9C" strokeWidth="1.8" />
        <rect x="46" y="32" width="4" height="7" stroke="#005E9C" strokeWidth="1.5" />
        <rect x="52" y="30" width="4" height="9" stroke="#F39200" strokeWidth="1.5" />
        <rect x="58" y="28" width="4" height="11" stroke="#005E9C" strokeWidth="1.5" />
        <polyline points="45,45 49,42 53,46 57,41 62,44" stroke="#005E9C" strokeWidth="1.6" fill="none" />
      </svg>
    )
  }
  if (id === 'MES') {
    return (
      <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
        <circle cx="44" cy="44" r="42" stroke="#005E9C" strokeWidth="2" />
        <path d="M21 58V39L28 33V45L39 30L50 48L57 35L68 58H21Z" stroke="#005E9C" strokeWidth="2" strokeLinejoin="round" />
        <line x1="28" y1="45" x2="28" y2="58" stroke="#005E9C" strokeWidth="1.6" />
        <line x1="39" y1="30" x2="39" y2="58" stroke="#005E9C" strokeWidth="1.6" />
        <line x1="50" y1="48" x2="50" y2="58" stroke="#005E9C" strokeWidth="1.6" />
        <path d="M20 29C22.5 26.5 26.5 26.5 29 29" stroke="#F39200" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M17.5 26.5C21.5 22.5 27.5 22.5 31.5 26.5" stroke="#F39200" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
      </svg>
    )
  }
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
      <circle cx="44" cy="44" r="42" stroke="#005E9C" strokeWidth="2" />
      <rect x="26" y="34" width="36" height="24" rx="2" stroke="#005E9C" strokeWidth="2" />
      <path d="M22 58H66L63 62H25L22 58Z" stroke="#005E9C" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="44" cy="46" r="6" stroke="#F39200" strokeWidth="2" />
      <circle cx="44" cy="46" r="10" stroke="#F39200" strokeWidth="1.6" strokeDasharray="3 3" />
      <circle cx="30" cy="24" r="2.2" stroke="#005E9C" strokeWidth="1.6" />
      <circle cx="44" cy="22" r="2.2" stroke="#005E9C" strokeWidth="1.6" />
      <circle cx="58" cy="24" r="2.2" stroke="#005E9C" strokeWidth="1.6" />
      <path d="M32 24H37V34" stroke="#005E9C" strokeWidth="1.6" />
      <line x1="44" y1="24" x2="44" y2="34" stroke="#005E9C" strokeWidth="1.6" />
      <path d="M56 24H51V34" stroke="#005E9C" strokeWidth="1.6" />
    </svg>
  )
}

export function AppSwitcherOverlay({ open, currentApp, onClose, onConfirmSwitch }) {
  const [pendingApp, setPendingApp] = useState(null)

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-[#f3f5f7] z-[2500] overflow-hidden flex flex-col">
      {/* Subtle blueprint decorative circles (top-left) */}
      <svg
        className="absolute -top-10 -left-10 w-[300px] h-[360px] pointer-events-none opacity-45"
        viewBox="0 0 300 360"
        fill="none"
      >
        <circle cx="80" cy="80" r="190" stroke="#8fb3d4" strokeWidth="1" />
        <circle cx="80" cy="80" r="46" stroke="#8fb3d4" strokeWidth="1" />
        <circle cx="80" cy="80" r="56" stroke="#8fb3d4" strokeWidth="1" strokeDasharray="5 4" />
        <circle cx="80" cy="230" r="32" stroke="#8fb3d4" strokeWidth="1" />
        <circle cx="80" cy="230" r="40" stroke="#8fb3d4" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="80" y1="136" x2="80" y2="190" stroke="#8fb3d4" strokeWidth="1" />
      </svg>

      {/* Subtle blueprint decorative circles (bottom-right) */}
      <svg
        className="absolute -bottom-16 -right-12 w-[520px] h-[380px] pointer-events-none opacity-65"
        viewBox="0 0 520 380"
        fill="none"
      >
        <circle cx="340" cy="250" r="195" stroke="#8fb3d4" strokeWidth="1" />
        <circle cx="340" cy="250" r="165" fill="#e6eef5" />
        <circle cx="340" cy="250" r="44" fill="#8fb3d4" />
        <text x="340" y="246" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="600">3S ERP</text>
        <text x="340" y="259" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="600">CORE</text>
        <circle cx="155" cy="250" r="38" fill="#9ebcd8" />
        <circle cx="155" cy="250" r="47" stroke="#8fb3d4" strokeWidth="1" strokeDasharray="4 3" />
        <text x="155" y="254" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="600">IFACTORY</text>
        <text x="340" y="190" textAnchor="middle" fill="#6d92b5" fontSize="10">Purchasing</text>
        <text x="415" y="232" textAnchor="middle" fill="#6d92b5" fontSize="10">Sales</text>
        <text x="418" y="278" textAnchor="middle" fill="#6d92b5" fontSize="10">Warehouse</text>
        <text x="260" y="230" textAnchor="middle" fill="#6d92b5" fontSize="10">System</text>
        <text x="260" y="242" textAnchor="middle" fill="#6d92b5" fontSize="10">management</text>
        <text x="262" y="278" textAnchor="middle" fill="#6d92b5" fontSize="10">Accounting</text>
        <text x="340" y="315" textAnchor="middle" fill="#6d92b5" fontSize="10">Production</text>
      </svg>

      {/* Top-right red close button */}
      <div className="flex justify-end p-4 relative z-10">
        <button
          type="button"
          onClick={() => {
            setPendingApp(null)
            onClose()
          }}
          title="Đóng"
          className="p-1 text-[#d9534f] hover:text-[#b52b27] cursor-pointer"
        >
          <X className="w-6 h-6" strokeWidth={1.6} />
        </button>
      </div>

      {/* Heading */}
      <div className="text-center mt-1 mb-10 relative z-10">
        <h2 className="text-[28px] font-bold tracking-wide text-[#90969e] uppercase m-0">
          CHỌN ỨNG DỤNG
        </h2>
      </div>

      {/* 3 Application Tiles */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 flex flex-wrap justify-center gap-4">
        {APPS.map((app) => {
          const isCurrent = currentApp === app.id
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => {
                if (isCurrent) {
                  onClose()
                } else {
                  setPendingApp(app)
                }
              }}
              className="relative w-[240px] h-[230px] bg-white hover:shadow-lg border border-transparent hover:border-[#b7d3ea] transition-all flex flex-col items-center justify-center p-5 cursor-pointer group"
            >
              {isCurrent && (
                <Star className="absolute top-1.5 left-1.5 w-4 h-4 text-[#f5b400] fill-[#f5b400]" />
              )}
              <div className="mb-4 group-hover:scale-105 transition-transform">
                <AppTileIcon id={app.id} />
              </div>
              <div className="text-[21px] font-bold tracking-tight leading-tight">
                {app.id === 'IOTHUB' ? (
                  <>
                    <span className="text-[#F39200]">3S </span>
                    <span className="text-[#005E9C]">IOTHUB</span>
                  </>
                ) : (
                  <span className="text-[#005E9C]">{app.title}</span>
                )}
              </div>
              <div className="text-[12.5px] text-[#7b8087] mt-1.5 text-center">
                {app.subtitle}
              </div>
            </button>
          )
        })}
      </div>

      {/* Confirmation dialog ("XÁC NHẬN") */}
      {pendingApp && (
        <div
          className="fixed inset-0 bg-black/35 z-[2600] flex items-center justify-center p-4"
          onClick={() => setPendingApp(null)}
        >
          <div
            className="w-full max-w-[380px] bg-white border border-[#cfd6dc] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-10 bg-[#005E9C] text-white px-4 flex items-center justify-between text-[13.5px] font-semibold">
              <span>XÁC NHẬN</span>
              <button type="button" onClick={() => setPendingApp(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-5 text-[14px] text-[#393939]">
              Phần mềm sẽ chuyển hướng đến: <strong>{pendingApp.confirmLabel}</strong>?
            </div>
            <div className="px-4 py-2.5 bg-[#f4f6f8] border-t border-[#e1e5ea] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingApp(null)}
                className="h-8 px-4 border border-[#c7d0d9] bg-white text-[#393939] text-[13px] cursor-pointer hover:bg-[#eceff2]"
              >
                Không
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pendingApp
                  setPendingApp(null)
                  onConfirmSwitch(target)
                }}
                className="h-8 px-5 bg-[#005E9C] hover:bg-[#004a7c] text-white text-[13px] font-medium cursor-pointer"
              >
                Có
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* Live DB-backed Operations Center for 3S IOTHUB (iot_device, iot_machine, iot_data_*_realtime) */
export function IoTHubView({ onOpenSwitcher }) {
  const [devices, setDevices] = useState([])
  const [filter, setFilter] = useState('ALL') // ALL | RUN | WARN | OFFLINE
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)

  const [iotError,setIotError]=useState('')
  async function loadIot() {
    setIotError('')
    setLoading(true)
    try {
      const [iotDevs, iotMachs, stateRt, prodRt, devStates, mfMachs] = await Promise.all([
        localRows('iot_device'),
        localRows('iot_machine'),
        localRows('iot_data_state_machine_realtime_v2'),
        localRows('iot_data_production_realtime'),
        localRows('iot_data_state_device'),
        localRows('mflist_machine').catch(() => []),
      ])

      const devByCode = {}
      for (const d of iotDevs) if (d.device_code) devByCode[String(d.device_code).trim()] = d
      const mfByCode = {}
      for (const m of mfMachs) if (m.machine_code) mfByCode[String(m.machine_code).trim()] = m
      const machToDev = {}
      for (const im of iotMachs) {
        if (im.machine_code && im.iot_device_code) {
          machToDev[String(im.machine_code).trim()] = String(im.iot_device_code).trim()
        }
      }
      const prodByMach = {}
      for (const p of prodRt) {
        const mc = String(p.machine_code || '').trim()
        if(mc || p.device_code) {
          const key=JSON.stringify([p.branch_code,p.line_code,mc,p.device_code].map(v=>String(v??'').trim()))
          prodByMach[key]=(prodByMach[key]??0)+(Number(p.quantity)||0)
        }
      }
      const devStateMap = {}
      for (const ds of devStates) {
        if (ds.device_code) devStateMap[String(ds.device_code).trim()] = ds
      }

      const merged = []
      const seenMach = new Set()

      for (const s of stateRt) {
        const mc = String(s.machine_code || '').trim()
        const dc = String(s.device_code || machToDev[mc] || mc).trim()
        if (!mc && !dc) continue
        const machineCode = mc && mc.toLowerCase() !== 'none' ? mc : dc
        seenMach.add(machineCode)
        const dev = devByCode[dc] || {}
        const mf = mfByCode[machineCode] || {}
        const rawState = String(s.state_machine ?? '').trim().toUpperCase()
        const statusKind =
          rawState === '1' || rawState === 'RUN' || rawState === 'RUNNING'
            ? 'RUN'
            : rawState === '2' || rawState === 'ERROR' || rawState === 'STOP' || rawState === 'ALARM'
              ? 'WARN'
              : 'OFFLINE'
        merged.push({
          id: dc || mc,
          machineCode,
          machineName: mf.machine_name || dev.device_name || `Máy sản xuất ${machineCode}`,
          lineCode: String(s.line_code || '').trim().replace(/^none$/i,'') || '—',
          branch: String(s.branch_code || dev.branch_code || '001').trim(),
          manufacturer: dev.manufacturer || mf.country_of_manufacture || 'Industrial PLC',
          ip: mf.ip_address || '',
          port: mf.port || '',
          protocol: dev.detail || '—',
          quantity: prodByMach[JSON.stringify([s.branch_code,s.line_code,mc,s.device_code].map(v=>String(v??'').trim()))] ?? null,
          statusKind,
          statusLabel: statusKind === 'RUN' ? 'Đang chạy' : statusKind === 'WARN' ? 'Dừng / Cảnh báo' : 'Mất tín hiệu',
          lastSeen: devStateMap[dc]?.logtime ? String(devStateMap[dc].logtime).slice(0, 19).replace('T', ' ') : '—',
        })
      }

      // Include any remaining iot_device entries not in stateRt
      for (const d of iotDevs) {
        const dc = String(d.device_code || '').trim()
        if (!dc || merged.some((m) => m.id === dc)) continue
        merged.push({
          id: dc,
          machineCode: dc,
          machineName: d.device_name || dc,
          lineCode: 'GATEWAY',
          branch: String(d.branch_code || '001').trim(),
          manufacturer: d.manufacturer || 'Edge Gateway',
          ip: '',
          port: '',
          protocol: d.detail || '—',
          quantity: 0,
          statusKind: String(d.status) === '1' ? 'RUN' : 'OFFLINE',
          statusLabel: String(d.status) === '1' ? 'Online' : 'Offline',
          lastSeen: String(d.date2 || d.date0 || '').slice(0, 10) || '—',
        })
      }

      setDevices(merged)
      setSelected(prev=>prev ? merged.find(d=>d.id===prev.id && d.machineCode===prev.machineCode)??null:null)
    } catch(error) {
      setIotError('Lỗi tải dữ liệu IoT: '+error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadIot()
  }, [])

  const stats = useMemo(() => {
    const run = devices.filter((d) => d.statusKind === 'RUN').length
    const warn = devices.filter((d) => d.statusKind === 'WARN').length
    const offline = devices.filter((d) => d.statusKind === 'OFFLINE').length
    const totalQty = devices.reduce((s, d) => s + (Number(d.quantity) || 0), 0)
    return { total: devices.length, run, warn, offline, totalQty }
  }, [devices])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return devices.filter((d) => {
      if (filter !== 'ALL' && d.statusKind !== filter) return false
      if (!q) return true
      return (
        d.id.toLowerCase().includes(q) ||
        d.machineCode.toLowerCase().includes(q) ||
        d.machineName.toLowerCase().includes(q) ||
        d.lineCode.toLowerCase().includes(q) ||
        d.manufacturer.toLowerCase().includes(q)
      )
    })
  }, [devices, filter, search])

  const chartOption = useMemo(() => {
    const top = [...devices]
      .filter((d) => d.quantity > 0)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 15)
    if (!top.length) return null
    return {
      tooltip: { trigger: 'axis' },
      grid: { left: 72, right: 20, top: 38, bottom: 52 },
      xAxis: {
        type: 'category',
        data: top.map((d) => d.machineCode),
        axisLabel: { rotate: 28, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        name: 'Sản lượng (PCS)',
        nameGap: 14,
        nameTextStyle: { fontSize: 11, align: 'left' },
      },
      series: [
        {
          name: 'Sản lượng Realtime',
          type: 'bar',
          barMaxWidth: 28,
          itemStyle: { color: '#005E9C' },
          data: top.map((d) => d.quantity),
        },
      ],
    }
  }, [devices])

  return (
    <div className="pt-[45px] min-h-screen bg-[#f7f8fa]">
      <div className="h-[43px] bg-[#e6e8eb] border-b border-[#d5dbe1] px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h1 className="m-0 text-[15.5px] font-normal uppercase text-[#005e9c]">
            3S IOTHUB — TRUNG TÂM GIÁM SÁT PLC, MÁY ĐÚC &amp; GATEWAY ({devices.length})
          </h1>
          <span className="px-2 py-0.5 bg-[#e6f6ec] text-[#146c2e] text-[11.5px] font-medium">
            {iotError || 'Dữ liệu mẫu cục bộ'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadIot}
            className="h-7 px-2.5 bg-white border border-[#cfd6dc] text-[12px] text-[#005e9c] inline-flex items-center gap-1 cursor-pointer hover:bg-[#edf5fc]"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Làm mới
          </button>
          <button
            type="button"
            onClick={onOpenSwitcher}
            className="text-[12.5px] text-[#005e9c] hover:underline cursor-pointer"
          >
            Chuyển ứng dụng →
          </button>
        </div>
      </div>

      <div className="p-4 max-w-7xl mx-auto space-y-4">
        {/* 4 Live KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-[#dce1e6] p-4 flex items-center justify-between">
            <div>
              <div className="text-[12.5px] text-[#7b8087]">Máy / Thiết bị Đang chạy</div>
              <div className="text-[26px] font-semibold text-[#2e7d32]">{stats.run} / {stats.total}</div>
            </div>
            <Wifi className="w-8 h-8 text-[#2e7d32]" />
          </div>
          <div className="bg-white border border-[#dce1e6] p-4 flex items-center justify-between">
            <div>
              <div className="text-[12.5px] text-[#7b8087]">Dừng máy / Cảnh báo</div>
              <div className="text-[26px] font-semibold text-[#e02f44]">{stats.warn}</div>
            </div>
            <AlertTriangle className="w-8 h-8 text-[#e02f44]" />
          </div>
          <div className="bg-white border border-[#dce1e6] p-4 flex items-center justify-between">
            <div>
              <div className="text-[12.5px] text-[#7b8087]">Mất tín hiệu / Chờ ca</div>
              <div className="text-[26px] font-semibold text-[#6c757d]">{stats.offline}</div>
            </div>
            <Cpu className="w-8 h-8 text-[#005e9c]" />
          </div>
          <div className="bg-white border border-[#dce1e6] p-4 flex items-center justify-between">
            <div>
              <div className="text-[12.5px] text-[#7b8087]">Tổng sản lượng đếm PLC</div>
              <div className="text-[26px] font-semibold text-[#005e9c]">{stats.totalQty.toLocaleString('vi-VN')}</div>
            </div>
            <Activity className="w-8 h-8 text-[#005e9c]" />
          </div>
        </div>

        {/* Top 15 Realtime Production Bar Chart */}
        {chartOption && (
          <div className="bg-white border border-[#dce1e6] p-3">
            <div className="text-[13px] font-semibold text-[#005e9c] mb-1">
              Top 15 máy có sản lượng đếm PLC cao nhất (iot_data_production_realtime)
            </div>
            <EChart option={chartOption} style={{ height: 270 }} />
          </div>
        )}

        {/* Filter bar + Search */}
        <div className="bg-white border border-[#dce1e6] p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[12.5px]">
            {[
              ['ALL', `Tất cả (${stats.total})`],
              ['RUN', `Đang chạy (${stats.run})`],
              ['WARN', `Dừng / Cảnh báo (${stats.warn})`],
              ['OFFLINE', `Không tín hiệu (${stats.offline})`],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`px-3 py-1 border cursor-pointer ${
                  filter === k
                    ? 'bg-[#005e9c] text-white border-[#005e9c] font-medium'
                    : 'bg-[#f8f9fa] text-[#333] border-[#cfd6dc] hover:bg-[#edf5fc]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <div className="flex items-center border border-[#cfd6dc] h-8 px-2 w-72 bg-white">
            <Search className="w-3.5 h-3.5 text-[#777] mr-1.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm mã thiết bị, mã máy, chuyền..."
              className="w-full text-[12.5px] outline-none"
            />
          </div>
        </div>

        {/* Device Grid + Telemetry Drawer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className={`${selected ? 'lg:col-span-8' : 'lg:col-span-12'} bg-white border border-[#dce1e6] overflow-auto max-h-[540px] gf-scroll`}>
            <table className="w-full border-collapse text-[12.5px]">
              <thead className="sticky top-0 bg-[#f4f6f8] border-b border-[#d5dbe1] z-10">
                <tr>
                  <th className="py-2 px-2.5 text-center border-r border-[#e1e5ea] w-10">#</th>
                  <th className="py-2 px-2.5 text-left border-r border-[#e1e5ea]">Mã IoT / PLC</th>
                  <th className="py-2 px-2.5 text-left border-r border-[#e1e5ea]">Mã máy / Tên thiết bị</th>
                  <th className="py-2 px-2.5 text-center border-r border-[#e1e5ea]">Chuyền</th>
                  <th className="py-2 px-2.5 text-center border-r border-[#e1e5ea]">Giao thức</th>
                  <th className="py-2 px-2.5 text-left border-r border-[#e1e5ea]">IP : Port</th>
                  <th className="py-2 px-2.5 text-right border-r border-[#e1e5ea]">SL đếm PLC</th>
                  <th className="py-2 px-2.5 text-center">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="py-10 text-center text-[#777]">Đang tải dữ liệu thiết bị từ SQLite local…</td></tr>
                ) : (
                  filtered.map((d, idx) => (
                    <tr
                      key={d.id + '-' + idx}
                      onClick={() => setSelected(d)}
                      className={`border-b border-[#e5e8ec] cursor-pointer ${
                        selected?.id === d.id ? 'bg-[#e7f2fb]' : 'hover:bg-[#f5f9fd]'
                      }`}
                    >
                      <td className="py-1.5 px-2 text-center text-[#666] border-r border-[#ebeff3]">{idx + 1}</td>
                      <td className="py-1.5 px-2.5 font-mono text-[#005e9c] font-semibold border-r border-[#ebeff3]">{d.id}</td>
                      <td className="py-1.5 px-2.5 border-r border-[#ebeff3]">
                        <div className="font-medium text-[#222]">{d.machineName}</div>
                        <div className="text-[11px] text-[#777]">Máy: {d.machineCode} · ĐV: {d.branch}</div>
                      </td>
                      <td className="py-1.5 px-2.5 text-center font-mono border-r border-[#ebeff3]">{d.lineCode}</td>
                      <td className="py-1.5 px-2.5 text-center border-r border-[#ebeff3]">{d.protocol}</td>
                      <td className="py-1.5 px-2.5 font-mono text-[12px] border-r border-[#ebeff3]">{[d.ip,d.port].filter(Boolean).join(':')||'—'}</td>
                      <td className="py-1.5 px-2.5 text-right font-semibold border-r border-[#ebeff3]">
                        {d.quantity?.toLocaleString('vi-VN')??'—'}
                      </td>
                      <td className="py-1.5 px-2.5 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded-[2px] ${
                            d.statusKind === 'RUN'
                              ? 'bg-[#e6f4ea] text-[#2e7d32]'
                              : d.statusKind === 'WARN'
                                ? 'bg-[#fdecea] text-[#c4162a]'
                                : 'bg-[#eef0f2] text-[#555]'
                          }`}
                        >
                          {d.statusKind === 'RUN' ? <CheckCircle2 className="w-3 h-3" /> : <RefreshCw className="w-3 h-3" />}
                          {d.statusLabel}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {selected && (
            <div className="lg:col-span-4 bg-white border border-[#cfd6dc] h-fit shadow-sm">
              <div className="h-10 bg-[#005e9c] text-white px-3.5 flex items-center justify-between font-semibold text-[13px]">
                <span>Chi tiết thiết bị: {selected.id}</span>
                <button type="button" onClick={() => setSelected(null)} className="cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3.5 space-y-2 text-[12.5px]">
                <div><b>Tên máy / Thiết bị:</b> {selected.machineName}</div>
                <div><b>Mã máy MES:</b> <span className="font-mono text-[#005e9c]">{selected.machineCode}</span></div>
                <div><b>Dây chuyền:</b> <span className="font-mono">{selected.lineCode}</span> · <b>ĐVCS:</b> {selected.branch}</div>
                <div><b>Giao thức truyền thông:</b> {selected.protocol}</div>
                <div><b>Endpoint kết nối:</b> <span className="font-mono">{[selected.ip,selected.port].filter(Boolean).join(':') || 'Chưa cấu hình'}</span></div>
                <div><b>Hãng / Nguồn:</b> {selected.manufacturer}</div>
                <div><b>Sản lượng đếm hiện tại:</b> <span className="font-bold text-[#005e9c]">{selected.quantity?.toLocaleString('vi-VN')??'—'} PCS</span></div>
                <div><b>Cập nhật gói tin cuối:</b> {selected.lastSeen}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
