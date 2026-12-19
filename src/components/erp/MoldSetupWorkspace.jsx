import { useEffect, useMemo, useState } from 'react'
import { RotateCw, Save, Plus, Play, Pause, CheckCircle2, Search, FileDown, AlertTriangle } from 'lucide-react'
import {checkParamDeviation, setupStandard, matchesSetup} from '../../data/operationsChecks'
import { localRows, saveLocalBatch } from '../../services/api'
import { formatCellValue } from './gridFormat'
import Lookup from './Lookup'
import DateInput from './DateInput'

const setupParamGroups = [
  ['nhiet_do_nuoc', 'Nhiệt độ nước (°C)'],
  ['nhiet_do_tv', 'Nhiệt độ trục vít (°C)'],
  ['nhiet_do_runner', 'Nhiệt độ Hot Runner (°C)'],
  ['phun_va_nen', 'Phun và nén (Bar / mm/s)'],
  ['lay_nhua', 'Lấy nhựa (mm / RPM)'],
  ['dong_mo_khuon', 'Đóng mở khuôn (mm / s)'],
  ['pin_day', 'Pin đẩy (mm / lần)'],
  ['gate_cut', 'Gate cut (s)'],
  ['tt_van_gate', 'Thông tin van gate'],
  ['core_tab', 'Core / Xilanh thủy lực'],
]

const nvlColumns = [
  ['ma_vt', 'Mã NVL *'],
  ['ten_vt', 'Tên NVL *'],
  ['goc_nhua', 'Gốc nhựa *'],
  ['xcolor_kh', 'Mã màu *'],
  ['xcolor_name', 'Tên màu *'],
  ['grade', 'Grade *'],
  ['nhiet_do_nc', 'Nhiệt độ nóng chảy *'],
  ['nhiet_do_say', 'Nhiệt độ sấy *'],
  ['ty_le_nhua2', 'Tỷ lệ nhựa (%) *'],
]

const moldChecklistItems = [
  ['oc_nuoc', 'Kiểm tra kết nối đường ống nước làm mát / ODN'],
  ['hot_runner', 'Kiểm tra dây cáp điện & giắc cắm Hot Runner'],
  ['kim_gate', 'Kiểm tra hoạt động van kim Gate / áp khí nén'],
  ['slider_lifter', 'Kiểm tra bôi trơn & hành trình Slider / Lifter'],
  ['chot_date', 'Kiểm tra chỉnh đúng kim chỉ Chốt Date / Rev trên lòng khuôn'],
  ['kep_khuon', 'Siết đủ lực bulông kẹp khuôn trước & sau'],
]

function todayIso() {
  return new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function nowTime() {
  return new Date().toTimeString().slice(0, 8)
}

export default function MoldSetupWorkspace({ mode }) {
  const isMold = mode === 'mold'
  const [records, setRecords] = useState([])
  const [pauses, setPauses] = useState([])
  const [nvlRows, setNvlRows] = useState([])
  const [paramRows, setParamRows] = useState([])
  const [stdConds, setStdConds] = useState([])
  const [stdCondNvls, setStdCondNvls] = useState([])
  const [moldProfiles, setMoldProfiles] = useState({})
  const [materials, setMaterials] = useState({})
  const [activeId, setActiveId] = useState(null)
  const [form, setForm] = useState({})
  const [paramDraft, setParamDraft] = useState({})
  const [checks, setChecks] = useState({})
  const [tab, setTab] = useState(isMold ? 'checklist' : 'params')
  const [lookup, setLookup] = useState(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function load(preferredId) {
    setBusy(true)
    try {
      const molds = await localRows('dmhosokhuon').catch(() => [])
      const mMap = {}
      for (const m of molds) if (m.ma_khuon) mMap[String(m.ma_khuon).trim()] = m
      setMoldProfiles(mMap)

      if (isMold) {
        const [main, pauseList] = await Promise.all([
          localRows('mes_oi_van_hanh_khuon'),
          localRows('mes_oi_van_hanh_khuon_pause'),
        ])
        setRecords(main)
        setPauses(pauseList)
        if (main.length) selectRecord(main.find(r=>r.id===(preferredId||activeId)) || main[0], [])
      } else {
        const [main, pauseList, nvls, params, dmvt, dkepCt, dkepNvl] = await Promise.all([
          localRows('mes_oi_setup_may'),
          localRows('mes_oi_setup_may_pause'),
          localRows('mes_oi_setup_may_nvl'),
          localRows('mes_oi_setup_may_ct'),
          localRows('dmvt'),
          localRows('dmdieukienepct').catch(() => []),
          localRows('dmdieukienep_nvl').catch(() => []),
        ])
        const vtMap = {}
        for (const v of dmvt) if (v.ma_vt) vtMap[String(v.ma_vt).trim()] = v
        setMaterials(vtMap)
        setRecords(main)
        setPauses(pauseList)
        setNvlRows(nvls)
        setParamRows(params)
        setStdConds(dkepCt)
        setStdCondNvls(dkepNvl)
        if (main.length) selectRecord(main.find(r=>r.id===(preferredId||activeId)) || main[0], params)
      }
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    setActiveId(null)
    setForm({})
    setParamDraft({})
    setTab(isMold ? 'checklist' : 'params')
    load()
  }, [mode])

  function selectRecord(row, pList = paramRows) {
    setActiveId(row.id)
    setChecks(row.moldChecks??{})
    setForm({
      ...row,
      create_date: String(row.create_date || '').slice(0, 10),
      end_date: String(row.end_date || '').slice(0, 10),
    })
    if (!isMold) {
      const foundParam = (row.id_setup && pList.find((r) => r.id_setup === row.id_setup)) || {}
      setParamDraft({ ...foundParam })
    }
  }

  function newRecord() {
    setChecks({})
    setActiveId(null)
    const genId = `LOCAL-${Date.now()}`
    setForm({
      ...(isMold ? { id_vh: genId } : { id_setup: genId }),
      station_code: 'TRAM_DUC',
      machine_code: '',
      mes_scheduling_code: '',
      employee_code: 'IT.ERP',
      create_date: todayIso(),
      create_time: nowTime(),
      end_date: '',
      end_time: '',
      status: isMold ? 'Đang lên khuôn' : 'Đang setup',
      note: '',
    })
    setParamDraft({})
    setMessage('Đã tạo biểu mẫu mới — chọn Số W/O hoặc bấm "Nạp chuẩn Hồ sơ khuôn / ĐK Ép".')
  }

  // Match standard molding condition (dmdieukienepct) for current product / mold / machine
  const matchedStdCond = isMold ? null : setupStandard(stdConds,form)

  const activeMoldCode = String((isMold ? form.ma_khuon_len : form.ma_khuon) || '').trim()
  const activeMoldProfile = moldProfiles[activeMoldCode] || null

  function loadStandardFromProfile() {
    if (isMold) {
      if (!activeMoldProfile) return setMessage('Chưa tìm thấy hồ sơ khuôn tương ứng trong SQLite.')
      setForm((prev) => ({
        ...prev,
        ma_khuon_len: prev.ma_khuon_len || activeMoldProfile.ma_khuon,
        note: `HSK ${activeMoldProfile.ma_khuon}: ${activeMoldProfile.so_cavity || 1} Cav · Gate ${activeMoldProfile.loai_gate || '—'} · Chu kỳ min ${activeMoldProfile.min_time || '—'}s`,
      }))
      setTab('checklist')
      setMessage(`Đã nạp thông số chuẩn từ Hồ sơ khuôn ${activeMoldProfile.ma_khuon}.`)
      return
    }
    if (!matchedStdCond) return setMessage('Không xác định được một bộ chuẩn duy nhất. Kiểm tra sản phẩm, máy và khuôn.')
    const patchParam = { ...paramDraft }
    for (const [k] of setupParamGroups) {
      if (matchedStdCond[k]!=null) patchParam[k] = String(matchedStdCond[k])
    }
    setParamDraft(patchParam)
    setForm((prev) => ({
      ...prev,
      ma_sp: prev.ma_sp || matchedStdCond.ma_sp || '',
      ma_khuon: prev.ma_khuon || matchedStdCond.ma_khuon || '',
      machine_code: prev.machine_code || matchedStdCond.ma_may || '',
      ty_le_nhua: prev.ty_le_nhua || matchedStdCond.ty_le_nhua || '100',
    }))
    setTab('params')
    setMessage(`Đã nạp 10 nhóm điều kiện ép chuẩn của SP ${matchedStdCond.ma_sp || ''} / Khuôn ${matchedStdCond.ma_khuon || ''}.`)
  }

  async function save(statusOverride) {
    const table = isMold ? 'mes_oi_van_hanh_khuon' : 'mes_oi_setup_may'
    if (!form.machine_code) return setMessage('Vui lòng nhập hoặc chọn Mã máy.')
    setBusy(true)
    setMessage('')
    try {
      const payload = { ...form }
      delete payload.id
      delete payload.moldChecks
      if (!isMold && !payload.id_setup) payload.id_setup = `LOCAL-SETUP-${Date.now()}`
      if (isMold && !payload.id_vh) payload.id_vh = `LOCAL-VH-${Date.now()}`
      if (statusOverride) payload.status = statusOverride
      const operations=[{table,id:activeId,values:payload,checks:isMold?checks:undefined}]
      if(statusOverride==='Hoàn thành'){
        payload.end_date=todayIso()
        payload.end_time=nowTime()
      }
      const sessionKey=isMold?'id_vh':'id_setup'
      const pauseTable=table+'_pause'
      const pending=pauses.find(r=>r[sessionKey]===payload[sessionKey] && r.status==='Tạm dừng' && !r.end_time)
      if(statusOverride==='Tạm dừng'){
        if(pending)throw Error('Phiếu đang tạm dừng.')
        operations.push({table:pauseTable,values:{...payload,id_pause:'PAUSE-'+Date.now(),create_date:todayIso(),create_time:nowTime(),end_date:null,end_time:null}})
      }else if(statusOverride&&pending){
        operations.push({table:pauseTable,id:pending.id,values:{status:'Đã kết thúc',end_date:todayIso(),end_time:nowTime()}})
      }
      if (!isMold && setupParamGroups.some(([k])=>paramDraft[k]!==undefined)) {
        const values={id_setup:payload.id_setup,ma_khuon:payload.ma_khuon}
        for (const [k] of setupParamGroups) if(paramDraft[k]!==undefined)values[k]=paramDraft[k]
        operations.push({table:'mes_oi_setup_may_ct',id:paramDraft.id,values})
      }
      const [saved]=await saveLocalBatch(operations)
      setActiveId(saved.id)
      setMessage(`Đã lưu ${isMold ? 'phiếu lên khuôn' : 'phiếu setup máy & thông số ép'} vào SQLite local.`)
      await load(saved.id)
    } catch (err) {
      setMessage('Lỗi lưu: ' + err.message)
    } finally {
      setBusy(false)
    }
  }

  function recordPause() {
    return save('Tạm dừng')
  }

  const field = (key, label, { type = 'text', lookupKey = null, required = false } = {}) => (
    <label key={key} className="block">
      <span className="text-[#464c54]">{label}{required && <span className="text-red-600"> *</span>}</span>
      <span className="flex mt-0.5">
        {type === 'date' ? (
          <DateInput value={form[key] ?? ''} onChange={(v) => setForm((prev) => ({ ...prev, [key]: v }))} />
        ) : (
          <input
            type={type}
            value={form[key] ?? ''}
            onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
            className="block w-full min-w-0 h-[27px] border border-[#cfd6dc] bg-white px-2 outline-none focus:border-[#005e9c]"
          />
        )}
        {lookupKey && (
          <button
            type="button"
            title={'Chọn ' + label}
            onClick={() => setLookup({ key, label, value: form[key] ?? '', ...(typeof lookupKey === 'object' ? lookupKey : {}) })}
            className="w-8 shrink-0 bg-[#eee] hover:bg-[#e3e7eb] border border-l-0 border-[#cfd6dc] inline-flex items-center justify-center text-[#555] cursor-pointer"
          >
            <Search size={13} />
          </button>
        )}
      </span>
    </label>
  )

  const activeSetupId = form.id_setup
  const matchedStdNvls = stdCondNvls.filter(n=>matchesSetup(n,form))
  const activeNvls =
    (activeSetupId && nvlRows.filter((r) => r.id_setup === activeSetupId).length
      ? nvlRows.filter((r) => r.id_setup === activeSetupId)
      : matchedStdNvls.length
        ? matchedStdNvls
        : [])
  const activePauses = isMold
    ? form.id_vh
      ? pauses.filter((r) => r.id_vh === form.id_vh)
      : []
    : activeSetupId
      ? pauses.filter((r) => r.id_setup === activeSetupId)
      : []

  return (
    <div className="flex flex-col h-[calc(100vh-45px)] bg-white text-[13px] text-[#333]">
      <header className="h-[43px] bg-[#ddd] border-b border-[#d5dbe1] px-2 flex items-center justify-between shrink-0 gap-2">
        <h1 className="text-[15.5px] font-normal uppercase text-[#005e9c] truncate">
          {isMold ? `CHỨC NĂNG LÊN KHUÔN (${records.length})` : `CHỨC NĂNG SETUP, VẬN HÀNH MÁY (${records.length})`}
        </h1>
        <div className="flex items-center gap-1.5 shrink-0">
          <button type="button" onClick={loadStandardFromProfile} className="h-7 px-2.5 bg-[#eef5fc] border border-[#005e9c] text-[#005e9c] hover:bg-[#dceaf8] inline-flex items-center gap-1 cursor-pointer">
            <FileDown size={13} /> Nạp chuẩn {isMold ? 'Hồ sơ khuôn' : 'ĐK Ép'}
          </button>
          <button type="button" onClick={newRecord} className="h-7 px-2.5 bg-white border border-[#005e9c] text-[#005e9c] inline-flex items-center gap-1 cursor-pointer">
            <Plus size={14} /> Thêm mới
          </button>
          <button type="button" disabled={busy} onClick={() => save(isMold ? 'Đang lên khuôn' : 'Đang setup')} className="h-7 px-2.5 bg-[#005e9c] text-white inline-flex items-center gap-1 cursor-pointer disabled:opacity-50">
            <Play size={13} /> Bắt đầu
          </button>
          <button type="button" disabled={busy} onClick={recordPause} className="h-7 px-2.5 bg-[#e67e22] text-white inline-flex items-center gap-1 cursor-pointer disabled:opacity-50">
            <Pause size={13} /> Tạm dừng
          </button>
          <button type="button" disabled={busy} onClick={() => save('Hoàn thành')} className="h-7 px-2.5 bg-[#2e7d32] text-white inline-flex items-center gap-1 cursor-pointer disabled:opacity-50">
            <CheckCircle2 size={14} /> Hoàn thành
          </button>
          <button type="button" disabled={busy} onClick={() => save()} className="h-7 px-2.5 bg-[#005e9c] text-white inline-flex items-center gap-1 cursor-pointer disabled:opacity-50">
            <Save size={14} /> Lưu
          </button>
          <button type="button" title="Làm mới" onClick={()=>load()} className="w-8 h-8 inline-flex items-center justify-center text-[#005e9c] hover:bg-[#d5e3f0] cursor-pointer">
            <RotateCw size={15} />
          </button>
        </div>
      </header>

      {/* Main form */}
      <div className="p-3 bg-[#fafafa] border-b border-[#d5dbe1] shrink-0">
        {isMold ? (
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-x-4 gap-y-2">
            {field('mes_scheduling_code', 'Số W/O (Lịch SX)', { required: true, lookupKey: true })}
            {field('machine_code', 'Mã máy', { required: true, lookupKey: true })}
            {field('station_code', 'Mã trạm', { lookupKey: true })}
            {field('ma_khuon_xuong', 'Mã khuôn xuống', { lookupKey: true })}
            {field('ma_khuon_len', 'Mã khuôn lên', { lookupKey: true })}
            {field('employee_code', 'Nhân viên thực hiện', { lookupKey: true })}
            {field('create_date', 'Ngày bắt đầu', { type: 'date' })}
            {field('create_time', 'Giờ bắt đầu')}
            {field('end_date', 'Ngày kết thúc', { type: 'date' })}
            {field('end_time', 'Giờ kết thúc')}
            {field('kq_len_khuon', 'Kết quả lên khuôn')}
            {field('status', 'Trạng thái')}
            {field('error_code', 'Mã lỗi phát sinh', { lookupKey: { lookup: ['dmnndungmay', 'ma_loi', 'ten_loi'] } })}
            {field('pa_xu_ly', 'Phương án xử lý')}
            {field('ma_nv_xu_ly', 'NV xử lý', { lookupKey: true })}
            {field('ghi_chu_error', 'Ghi chú lỗi')}
            {field('note', 'Ghi chú chung')}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-x-4 gap-y-2">
            {field('mes_scheduling_code', 'Số W/O (Lịch SX)', { required: true, lookupKey: true })}
            {field('machine_code', 'Mã máy', { required: true, lookupKey: true })}
            {field('ma_khuon', 'Mã khuôn', { required: true, lookupKey: true })}
            {field('ma_sp', 'Mã sản phẩm', { lookupKey: true })}
            {field('chu_ky_tt', 'Chu kỳ thực tế (s)')}
            {field('ty_le_nhua', 'Tỷ lệ nhựa')}
            {field('employee_code', 'NV Setup 1', { lookupKey: true })}
            {field('danh_gia_nv', 'Đánh giá NV 1')}
            {field('employee_code2', 'NV Setup 2', { lookupKey: true })}
            {field('danh_gia_nv2', 'Đánh giá NV 2')}
            {field('number_shot', 'Số shot setup')}
            {field('number_plastic_barrel_cleaner', 'Nhựa làm sạch nòng (kg)')}
            {field('number_plastic_setup', 'Nhựa setup (kg)')}
            {field('create_date', 'Ngày bắt đầu', { type: 'date' })}
            {field('create_time', 'Giờ bắt đầu')}
            {field('end_date', 'Ngày kết thúc', { type: 'date' })}
            {field('end_time', 'Giờ kết thúc')}
            {field('status', 'Trạng thái')}
            {field('error_code', 'Mã lỗi', { lookupKey: { lookup: ['dmnndungmay', 'ma_loi', 'ten_loi'] } })}
            {field('pa_xu_ly', 'Phương án xử lý')}
            {field('note', 'Ghi chú')}
          </div>
        )}
        {message && <p role="status" className="mt-2 text-[12.5px] text-[#005e9c] font-medium">{message}</p>}
      </div>

      {/* Sub-tabs */}
      <div className="flex bg-[#f4f6f8] border-b border-[#d5dbe1] text-[#005e9c] shrink-0 overflow-x-auto">
        {(isMold
          ? [
              ['checklist', `Hồ sơ khuôn & Kiểm tra an toàn (${activeMoldProfile?.ma_khuon || 'HSK'})`],
              ['list', `Danh sách lên khuôn (${records.length})`],
              ['pause', `Lịch sử tạm dừng (${activePauses.length})`],
            ]
          : [
              ['params', 'Đối chiếu & Nhập thông số điều kiện ép (10 nhóm)'],
              ['nvl', `Thông tin NVL & Sấy nhựa (${activeNvls.length})`],
              ['pause', `Lịch sử tạm dừng (${activePauses.length})`],
              ['list', `Danh sách phiếu Setup (${records.length})`],
            ]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={'px-3.5 py-2 border-r border-[#d5dbe1] whitespace-nowrap cursor-pointer ' + (tab === k ? 'bg-white font-semibold border-b-2 border-b-[#005e9c]' : 'hover:bg-[#edf5fc]')}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-auto">
        {tab === 'checklist' && isMold && (
          <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4 bg-[#f7f9fb]">
            <div className="bg-white border border-[#d5dbe1]">
              <div className="px-3.5 py-2 bg-[#e9eef4] border-b border-[#d5dbe1] font-semibold text-[#005e9c]">
                Thông số kỹ thuật Hồ sơ khuôn ({activeMoldProfile?.ma_khuon || 'Chưa chọn'})
              </div>
              {activeMoldProfile ? (
                <div className="p-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[12.5px]">
                  {[
                    ['Mã khuôn', activeMoldProfile.ma_khuon],
                    ['Tên khuôn', activeMoldProfile.ten_khuon],
                    ['Số Cavity', activeMoldProfile.so_cavity ?? '—'],
                    ['Loại Gate', activeMoldProfile.loai_gate || '—'],
                    ['Số cổng Hot', activeMoldProfile.so_cong_hot ?? '0'],
                    ['Số cổng van dầu', activeMoldProfile.so_cong_van_dau ?? '0'],
                    ['Chu kỳ Min (s)', activeMoldProfile.min_time ?? '—'],
                    ['Áp lực phun Max', activeMoldProfile.al_phun_max ?? '—'],
                    ['Áp lực nén Max', activeMoldProfile.al_nen_max ?? '—'],
                    ['Loại máy ODN', activeMoldProfile.loai_may_odn || '—'],
                    ['SL MB Chiller', activeMoldProfile.sl_mb_chiller ?? '0'],
                    ['Sấy nhựa?', Number(activeMoldProfile.say_nhua_yn) === 1 ? 'Có yêu cầu sấy' : 'Không'],
                  ].map(([lbl, val]) => (
                    <div key={lbl} className="border border-[#ebeff3] p-2 bg-[#fafbfc]">
                      <div className="text-[11px] text-[#777]">{lbl}</div>
                      <div className="font-semibold text-[#222] truncate">{String(val ?? '—')}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="p-4 text-[#777]">Chọn Mã khuôn lên để xem thông số chuẩn từ Hồ sơ khuôn.</p>
              )}
            </div>

            <div className="bg-white border border-[#d5dbe1]">
              <div className="px-3.5 py-2 bg-[#e9eef4] border-b border-[#d5dbe1] font-semibold text-[#005e9c]">
                Checklist kiểm tra an toàn trước khi bàn giao Setup
              </div>
              <div className="p-3 divide-y divide-[#eef0f2]">
                {moldChecklistItems.map(([k, text]) => (
                  <label key={k} className="py-2 flex items-center gap-2.5 cursor-pointer text-[12.5px]">
                    <input
                      type="checkbox"
                      checked={Boolean(checks[k])}
                      onChange={(e) => setChecks((prev) => ({ ...prev, [k]: e.target.checked }))}
                    />
                    <span className={checks[k] ? 'text-[#146c2e] font-medium' : 'text-[#555]'}>{text}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'nvl' && !isMold && (
          <table className="border-collapse min-w-full">
            <thead className="sticky top-0 bg-[#f4f6f8] border-b border-[#d5dbe1]">
              <tr>
                <th className="w-10 py-1.5 px-2 border-r border-[#e1e5ea] text-center">#</th>
                {nvlColumns.map(([k, lbl]) => (
                  <th key={k} className="min-w-[130px] py-1.5 px-2 border-r border-[#e1e5ea] text-center font-semibold text-[12.5px]">{lbl}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeNvls.map((r, i) => {
                const vt = materials[String(r.ma_vt || '').trim()] || {}
                const row = { ...vt, ...r }
                return (
                  <tr key={r.id ?? i} className="border-b border-[#e5e8ec] hover:bg-[#f5f9fd]">
                    <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{i + 1}</td>
                    {nvlColumns.map(([k]) => (
                      <td key={k} className="py-1 px-2 border-r border-[#ebeff3] whitespace-nowrap">{row[k] ?? ''}</td>
                    ))}
                  </tr>
                )
              })}
              {!activeNvls.length && <tr><td colSpan={nvlColumns.length + 1} className="py-6 text-center text-[#7b8087]">Chưa có dữ liệu NVL cho phiếu setup này.</td></tr>}
            </tbody>
          </table>
        )}

        {tab === 'params' && !isMold && (
          <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#f7f9fb]">
            {setupParamGroups.map(([key, title]) => {
              const stdVal = matchedStdCond?.[key] ? String(matchedStdCond[key]) : ''
              const curVal = paramDraft[key] ?? ''
              const status = checkParamDeviation(curVal, stdVal)
              return (
                <div key={key} className={`border bg-white ${status === 'warn' ? 'border-[#e02f44]' : 'border-[#d5dbe1]'}`}>
                  <div className="px-3 py-1.5 bg-[#e9eef4] border-b border-[#d5dbe1] flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold text-[#005e9c]">{title}</span>
                    {status === 'warn' && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#fdecea] text-[#c4162a] text-[11px] font-semibold">
                        <AlertTriangle size={11} /> Lệch trên 10% (tham khảo)
                      </span>
                    )}
                    {status === 'ok' && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#e6f6ec] text-[#146c2e] text-[11px] font-medium">
                        <CheckCircle2 size={11} /> Trong khoảng ±10% (tham khảo)
                      </span>
                    )}
                  </div>
                  <div className="p-2.5 space-y-1.5">
                    {stdVal && (
                      <div className="text-[11.5px] text-[#555] bg-[#f8f9fa] border border-[#ebeff3] px-2 py-1 font-mono break-all">
                        <b className="font-sans text-[#005e9c]">Chuẩn ĐK Ép:</b> {stdVal}
                      </div>
                    )}
                    <textarea
                      rows={2}
                      aria-label={title}
                      placeholder="Nhập thông số cài đặt thực tế trên máy đúc..."
                      value={curVal}
                      onChange={(e) => setParamDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="w-full border border-[#cfd6dc] px-2 py-1 text-[12px] font-mono outline-none focus:border-[#005e9c]"
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {tab === 'pause' && (
          <table className="border-collapse min-w-full">
            <thead className="sticky top-0 bg-[#f4f6f8] border-b border-[#d5dbe1]">
              <tr>
                {['#', 'Mã máy', 'Số W/O', 'Ngày BĐ', 'Giờ BĐ', 'Ngày KT', 'Giờ KT', 'Mã lỗi', 'NV xử lý', 'Trạng thái', 'Ghi chú'].map((h) => (
                  <th key={h} className="py-1.5 px-2 border-r border-[#e1e5ea] text-center font-semibold text-[12.5px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activePauses.map((r, i) => (
                <tr key={r.id ?? i} className="border-b border-[#e5e8ec] hover:bg-[#f5f9fd]">
                  <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{i + 1}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3]">{r.machine_code}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3]">{r.mes_scheduling_code}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{formatCellValue(r.create_date, { format: 'FORMAT_DATE_GRID' })}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{formatCellValue(r.create_time, { format: 'FORMAT_TIME' })}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{formatCellValue(r.end_date, { format: 'FORMAT_DATE_GRID' })}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{formatCellValue(r.end_time, { format: 'FORMAT_TIME' })}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3]">{r.error_code}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3]">{r.ma_nv_xu_ly || r.employee_code}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3]">{r.status}</td>
                  <td className="py-1 px-2">{r.note || r.ghi_chu_error}</td>
                </tr>
              ))}
              {!activePauses.length && <tr><td colSpan={11} className="py-6 text-center text-[#7b8087]">Không có lịch sử tạm dừng.</td></tr>}
            </tbody>
          </table>
        )}

        {tab === 'list' && (
          <table className="border-collapse min-w-full">
            <thead className="sticky top-0 bg-[#f4f6f8] border-b border-[#d5dbe1]">
              <tr>
                {(isMold
                  ? ['#', 'Mã máy', 'Số W/O', 'Khuôn xuống', 'Khuôn lên', 'Nhân viên', 'Ngày BĐ', 'Giờ BĐ', 'Ngày KT', 'Giờ KT', 'Kết quả', 'Trạng thái']
                  : ['#', 'Mã máy', 'Số W/O', 'Mã khuôn', 'Mã SP', 'Chu kỳ TT', 'Số shot', 'NV Setup', 'Ngày BĐ', 'Giờ BĐ', 'Trạng thái']
                ).map((h) => (
                  <th key={h} className="py-1.5 px-2 border-r border-[#e1e5ea] text-center font-semibold text-[12.5px] whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr
                  key={r.id ?? i}
                  onClick={() => selectRecord(r)}
                  className={'border-b border-[#e5e8ec] cursor-pointer ' + (activeId === r.id ? 'bg-[#e7f2fb]' : 'hover:bg-[#f5f9fd]')}
                >
                  <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{i + 1}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3] font-medium">{r.machine_code}</td>
                  <td className="py-1 px-2 border-r border-[#ebeff3]">{r.mes_scheduling_code}</td>
                  {isMold ? (
                    <>
                      <td className="py-1 px-2 border-r border-[#ebeff3]">{r.ma_khuon_xuong}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3]">{r.ma_khuon_len}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3]">{r.employee_code}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{formatCellValue(r.create_date, { format: 'FORMAT_DATE_GRID' })}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{formatCellValue(r.create_time, { format: 'FORMAT_TIME' })}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{formatCellValue(r.end_date, { format: 'FORMAT_DATE_GRID' })}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{formatCellValue(r.end_time, { format: 'FORMAT_TIME' })}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3]">{r.kq_len_khuon}</td>
                      <td className="py-1 px-2">{r.status}</td>
                    </>
                  ) : (
                    <>
                      <td className="py-1 px-2 border-r border-[#ebeff3]">{r.ma_khuon}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3]">{r.ma_sp}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3] text-right">{r.chu_ky_tt}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3] text-right">{r.number_shot}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3]">{r.employee_code}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{formatCellValue(r.create_date, { format: 'FORMAT_DATE_GRID' })}</td>
                      <td className="py-1 px-2 border-r border-[#ebeff3] text-center">{formatCellValue(r.create_time, { format: 'FORMAT_TIME' })}</td>
                      <td className="py-1 px-2">{r.status}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {lookup && (
        <Lookup
          field={lookup}
          close={() => setLookup(null)}
          select={(v, _lbl, fullObj) => {
            setForm((prev) => {
              const next = { ...prev, [lookup.key]: v }
              if (lookup.key === 'mes_scheduling_code' && fullObj) {
                if (fullObj.machine_code) next.machine_code = String(fullObj.machine_code).trim()
                if (fullObj.mold_code) {
                  if (isMold) next.ma_khuon_len = String(fullObj.mold_code).trim()
                  else next.ma_khuon = String(fullObj.mold_code).trim()
                }
                if (fullObj.product_code && !isMold) next.ma_sp = String(fullObj.product_code).trim()
              }
              return next
            })
            setLookup(null)
          }}
        />
      )}
    </div>
  )
}
