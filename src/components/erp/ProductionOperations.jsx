import { useEffect, useRef, useState } from 'react'
import {
  fetchLotTrace, fetchMachineReport, fetchMaterialPlan, fetchMesInventory,
  fetchMesMrp, fetchSalesDemand, fetchTaskOperations, generateMesPd1,
  saveTaskOperations, scheduleMesMachine,
} from '../../services/api'
import { fetchStockReport } from '../../services/api'
import { downloadCsv } from '../../services/csv'
import './productionWorkspace.css'

const formatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 6 })
const clock = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
const dateToday = () => new Date().toLocaleDateString('sv-SE')
const amount = value => formatter.format(value)
const time = value => clock.format(new Date(value))
const moveLabels = { opening: 'Số dư đầu kỳ', issue: 'Xuất vật tư', return: 'Trả vật tư', receipt: 'Nhập thành phẩm' }
const stateLabels = { run: 'Chạy', stop: 'Dừng', excluded: 'Ngoài kế hoạch' }
const stageLabels = { incoming: 'IQC · NVL', process: 'IPQC · Công đoạn', final: 'QC cuối · Thành phẩm' }
const percent = value => value === null ? '—' : `${amount(Math.round(value * 1000) / 10)}%`
const valueOf = event => Object.fromEntries(new FormData(event.currentTarget))
const balanceLabel = row => `${row.product} · ${row.lot} · ${row.warehouse} · ${row.unit}`

function useOperations() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const pending = useRef(null)
  async function run(work) {
    setBusy(true)
    setError('')
    setNotice('')
    try { await work() } catch (failure) { setError(failure.message) }
    finally { setBusy(false) }
  }
  async function save(body) {
    const payload = JSON.stringify(body)
    if (pending.current?.payload !== payload) pending.current = { payload, requestId: crypto.randomUUID() }
    const result = await saveTaskOperations({ ...body, requestId: pending.current.requestId })
    pending.current = null
    return result
  }
  return { busy, error, notice, setNotice, setError, run, save }
}

function Feedback({ actions }) {
  return <>
    {actions.error && <p className="mes-feedback mes-error" role="alert">{actions.error}</p>}
    {actions.notice && <p className="mes-feedback" role="status">{actions.notice}</p>}
  </>
}

function DataTable({ caption, columns, rows, render, empty = 'Chưa có dữ liệu.' }) {
  if (!rows.length) return <p className="mes-muted mes-table-empty">{empty}</p>
  return <div className="mes-table-scroll mes-ops-table"><table aria-label={caption}>
    <thead><tr>{columns.map(column => <th key={column}>{column}</th>)}</tr></thead>
    <tbody>{rows.map(render)}</tbody>
  </table></div>
}

function WarehouseSelect({ warehouses }) {
  return <label>Kho<select name="warehouse" defaultValue="" required>
    <option value="">Chọn kho</option>
    {warehouses.map(row => <option key={row.code} value={row.code}>{row.code} · {row.name}</option>)}
  </select></label>
}

function InventoryTable({ balances }) {
  const [search, setSearch] = useState('')
  const rows = balances.filter(row => balanceLabel(row).toLowerCase().includes(search.trim().toLowerCase()))
  return <>
    <label className="mes-ops-search">Tìm theo kho, vật tư hoặc lô<input type="search" value={search} onChange={event => setSearch(event.target.value)} /></label>
    <DataTable caption="Tồn kho cục bộ" columns={['Kho', 'Mã vật tư', 'Mã lô', 'ĐVT', 'Tồn khả dụng']} rows={rows}
      render={(row, index) => <tr key={index}><td>{row.warehouse}</td><td>{row.product}</td><td>{row.lot}</td>
        <td>{row.unit}</td><td>{amount(row.balance)}</td></tr>} />
  </>
}

export function InventoryWorkspace() {
  const [data, setData] = useState(null)
  const [trace, setTrace] = useState(null)
  const actions = useOperations()
  useEffect(() => { fetchMesInventory().then(setData).catch(error => actions.setError(error.message)) }, [])

  function opening(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = valueOf(event)
    actions.run(async () => {
      await actions.save({ action: 'opening', ...fields })
      form.reset()
      setData(await fetchMesInventory())
      actions.setNotice('Đã ghi số dư đầu kỳ.')
    })
  }

  return <section className="mes-panel mes-operations">
    <h2>Kho theo lô</h2>
    <p className="mes-muted">Tồn được tính từ số dư đầu kỳ và các giao dịch MES. Số dư đầu kỳ nhập theo kho và lô đã kiểm kê.</p>
    <Feedback actions={actions} />
    {data && <>
      <form className="mes-ops-form" onSubmit={opening}>
        <h3>Số dư đầu kỳ</h3>
        <WarehouseSelect warehouses={data.warehouses} />
        <label>Mã vật tư<input name="product" required maxLength={120} /></label>
        <label>Mã lô<input name="lot" required maxLength={80} /></label>
        <label>ĐVT<input name="unit" required maxLength={30} /></label>
        <label>Số lượng<input name="quantity" type="number" step="0.000001" min="0.000001" required /></label>
        <label>Nguồn số dư<input name="note" required maxLength={400} placeholder="Số biên bản kiểm kê" /></label>
        <button className="mes-button mes-primary" disabled={actions.busy}>Ghi số dư</button>
      </form>
      <InventoryTable balances={data.balances} />
      <div className="mes-subpanel">
        <h3>Truy xuất theo mã lô</h3>
        <form className="mes-ops-form" onSubmit={event => {
          event.preventDefault()
          const filters = valueOf(event)
          actions.run(async () => setTrace(await fetchLotTrace(filters)))
        }}>
          <label>Mã lô<input name="lot" required maxLength={80} /></label>
          <label>Mã vật tư<input name="product" maxLength={120} /></label>
          <button className="mes-button" disabled={actions.busy}>Tra cứu lô</button>
        </form>
        {trace && <DataTable caption="Đường đi của lô" columns={['Giao dịch', 'Kho', 'Vật tư', 'Số lượng', 'Lệnh / Lô đầu ra', 'Lô vật tư đầu vào']}
          rows={trace} empty="Không tìm thấy giao dịch của lô."
          render={row => <tr key={row.id}><td>{moveLabels[row.kind]}</td><td>{row.warehouse}</td><td>{row.product}</td>
            <td>{amount(row.quantity)} {row.unit}</td><td>{row.order_no ? `${row.order_no} / ${row.output_lot}` : '—'}</td>
            <td>{row.inputs.length ? <ul>{row.inputs.map(item => <li key={item.id}>
              {moveLabels[item.kind]} · {item.product} / {item.lot} · {amount(Math.abs(item.quantity))} {item.unit}
            </li>)}</ul> : '—'}</td></tr>} />}
      </div>
    </>}
  </section>
}

export function MesInventoryWorkspace() {
  const [report, setReport] = useState('')
  return <main className="mes-workspace">
    <header className="mes-workspace-header">
      <div><p className="mes-eyebrow">ERP / Kho vận</p><h1>Tồn kho và truy xuất lô MES</h1></div>
      <a href="#/MES/Production" className="mes-button">Điều hành sản xuất</a>
    </header>
    <div className="mes-workspace-body">
      <label>Chế độ xem <select value={report} onChange={event => setReport(event.target.value)}>
        <option value="">Tồn kho và truy xuất lô</option>
        <option value="InBCTonKho">Báo cáo tồn kho MES</option>
        <option value="InBCTHNXT">Nhập xuất tồn MES</option>
        <option value="InBCTonTheoLo">Nhập xuất tồn MES theo lô</option>
      </select></label>
      {report ? <StockLedgerReport key={report} mode={report} /> : <InventoryWorkspace />}
    </div>
  </main>
}

function StockLedgerReport({ mode }) {
  const byLot = mode === 'InBCTonTheoLo'
  const snapshot = mode === 'InBCTonKho'
  const title = snapshot ? 'Báo cáo tồn kho MES' : byLot ? 'Nhập xuất tồn MES theo lô' : 'Nhập xuất tồn MES'
  const [data, setData] = useState(null)
  const actions = useOperations()
  useEffect(() => {
    actions.run(async () => setData(await fetchStockReport({ byLot: Number(byLot) })))
  }, [byLot])

  const columns = [
    ['warehouse', 'Kho'], ['product', 'Mã vật tư'],
    ...(byLot ? [['lot', 'Lô']] : []), ['unit', 'ĐVT'],
    ...(snapshot ? [] : [['opening', 'Số đầu kỳ và số dư khai báo'], ['received', 'Nhập'], ['issued', 'Xuất']]),
    ['closing', 'Tồn cuối kỳ'],
  ].map(([key, label]) => ({ key, label }))

  return <section className="mes-panel mes-operations">
        <h2>{title}</h2>
        <p className="mes-muted">Nguồn số liệu là sổ kho MES cục bộ, theo ngày ghi sổ (UTC+7).
          Tồn gồm số dư khai báo, nhập thành phẩm, xuất và trả vật tư trong MES.</p>
        <Feedback actions={actions} />
        <form className="mes-ops-form" onSubmit={event => {
          event.preventDefault()
          const filters = valueOf(event)
          setData(previous => previous ? { ...previous, rows: null } : null)
          actions.run(async () => setData(await fetchStockReport({ ...filters, byLot: Number(byLot) })))
        }}>
          {!snapshot && <label>Từ ngày<input type="date" name="from" /></label>}
          <label>Đến ngày<input type="date" name="to" /></label>
          <label>Kho<select name="warehouse">
            <option value="">Tất cả kho</option>
            {data?.warehouses.map(row => <option key={row.code} value={row.code}>{row.code} · {row.name}</option>)}
          </select></label>
          <label>Mã vật tư<input name="product" maxLength={120} /></label>
          {byLot && <label>Mã lô<input name="lot" maxLength={80} /></label>}
          <button className="mes-button mes-primary" disabled={actions.busy}>Xem báo cáo</button>
          <button className="mes-button" type="button" disabled={actions.busy || !data?.rows?.length}
            onClick={() => downloadCsv(title + ' - SQLite', columns, data.rows)}>Xuất CSV</button>
        </form>
        {actions.busy && <p role="status">Đang tải báo cáo…</p>}
        {data?.rows && <DataTable caption={title} columns={columns.map(column => column.label)}
          rows={data.rows} empty="Không có giao dịch kho phù hợp."
          render={row => <tr key={JSON.stringify([row.warehouse, row.product, row.unit, row.lot])}>
            {columns.map(({ key }) => <td key={key}>{typeof row[key] === 'number' ? amount(row[key]) : row[key]}</td>)}
          </tr>} />}
  </section>
}

function MaterialPlan({ item }) {
  const [result, setResult] = useState(null)
  const [query, setQuery] = useState(null)
  const [bomIndex, setBomIndex] = useState('')
  const actions = useOperations()
  const bom = result?.headers[Number(bomIndex)]

  function preview(event) {
    event.preventDefault()
    const fields = valueOf(event)
    actions.run(async () => {
      const filter = { product: item.product, unit: item.unit, ...fields }
      const analysis = await fetchMaterialPlan(filter)
      setResult(analysis)
      setQuery(filter)
      setBomIndex('')
    })
  }

  function changeBom(event) {
    const selected = event.target.value
    setBomIndex(selected)
    if (!selected) return setResult({ ...result, materials: [] })
    const row = result.headers[Number(selected)]
    actions.run(async () => setResult(await fetchMaterialPlan({ ...query, bom: row.code, version: row.version })))
  }

  return <div className="mes-subpanel">
    <h3>Nhu cầu vật tư theo định mức</h3>
    <p className="mes-muted">Tính theo BOM cấp trực tiếp và tồn cục bộ cùng đơn vị. Chỉ tiêu thiếu áp dụng cho số lượng đang xem.</p>
    <form className="mes-ops-form" onSubmit={preview}>
      <label>Số lượng sản xuất ({item.unit})<input name="quantity" type="number" step="0.000001" min="0.000001"
        defaultValue={item.remaining || item.quantity || item.planned} required /></label>
      <label>Ngày áp dụng<input type="date" name="date" defaultValue={dateToday()} required /></label>
      <button className="mes-button" disabled={actions.busy || !item.unit}>Tra BOM</button>
    </form>
    <Feedback actions={actions} />
    {result && <label className="mes-ops-search">BOM và phiên bản<select onChange={changeBom} value={bomIndex} disabled={actions.busy}>
      <option value="">{result.headers.length ? 'Chọn BOM' : 'Không có BOM hiệu lực trong bản sao'}</option>
      {result.headers.map((row, index) => <option key={index} value={index} disabled={item.unit !== row.unit}>
        {row.code} / {row.version || '—'} · {amount(row.batch)} {row.unit}
      </option>)}
    </select></label>}
    {bomIndex && bom && <DataTable caption="Nhu cầu vật tư" columns={['Vật tư', 'ĐVT', 'Nhu cầu', 'Tồn cục bộ', 'Thiếu']}
      rows={result.materials} empty="Bản sao chưa có dòng vật tư cho phiên bản này."
      render={row => <tr key={JSON.stringify([row.product, row.unit])}><td>{row.product}</td><td>{row.unit}</td>
        <td>{amount(row.required)}</td><td>{amount(row.available)}</td><td>{amount(row.shortage)}</td></tr>} />}
  </div>
}

export function MrpSchedulingPanel() {
  const [mrp, setMrp] = useState(null)
  const [pd1Form, setPd1Form] = useState({ stt_rec_so1: '', ma_vt: '', ma_kho: '', so_luong: '' })
  const [schedForm, setSchedForm] = useState({
    production_order: '', product_code: '', machine_code: '',
    start_date: dateToday(), end_date: dateToday(), start_time: '08:00:00', end_time: '16:00:00', quantity: '',
  })
  const actions = useOperations()

  useEffect(() => {
    actions.run(async () => setMrp(await fetchMesMrp()))
  }, [])

  function handleGeneratePd1(event) {
    event.preventDefault()
    actions.run(async () => {
      const res = await generateMesPd1({
        stt_rec_so1: pd1Form.stt_rec_so1.trim(),
        ma_vt: pd1Form.ma_vt.trim(),
        ma_kho: pd1Form.ma_kho.trim(),
        so_luong: pd1Form.so_luong ? Number(pd1Form.so_luong) : undefined,
      })
      setSchedForm(prev => ({
        ...prev,
        production_order: res.so_ct || prev.production_order,
        product_code: res.ma_vt || prev.product_code,
        quantity: res.so_luong ? String(res.so_luong) : prev.quantity,
      }))
      actions.setNotice(`Đã sinh lệnh PD1 ${res.so_ct} (${res.ma_vt} × ${amount(res.so_luong)}, ${res.materialLines} dòng NVL).`)
    })
  }

  function handleSchedule(event) {
    event.preventDefault()
    actions.run(async () => {
      const res = await scheduleMesMachine({
        ...schedForm,
        quantity: Number(schedForm.quantity),
      })
      actions.setNotice(`Đã lập lịch máy ${res.machine_code} (${res.mes_scheduling_code}) cho lệnh ${res.production_order}.`)
    })
  }

  return <div className="mes-subpanel">
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
      <div>
        <h3>Hoạch định MRP &amp; Lập lịch máy (PostgreSQL)</h3>
        <p className="mes-muted">
          Nổ BOM hiệu lực từ <code>mfbom</code>/<code>mfbom_material</code>, trừ tồn khả dụng <code>cdvt13</code> (loại kho NG/QC).
          {mrp?.runId ? ` Đợt chạy: ${mrp.runId}.` : ''}
        </p>
      </div>
      <button type="button" className="mes-button" disabled={actions.busy}
        onClick={() => actions.run(async () => setMrp(await fetchMesMrp()))}>
        Tải lại MRP
      </button>
    </div>
    <Feedback actions={actions} />

    {mrp && <>
      <h4>Nhu cầu thành phẩm ròng ({mrp.products?.length || 0})</h4>
      <DataTable
        caption="Nhu cầu thành phẩm ròng MRP"
        columns={['Mã TP', 'Tên sản phẩm', 'ĐVT', 'SO1', 'Ngày giao', 'Nhu cầu', 'Tồn khả dụng', 'Cần SX', 'Thao tác']}
        rows={mrp.products || []}
        empty="Chưa có đợt tính nhu cầu mfkhsx_po_fc."
        render={(row, idx) => <tr key={`${row.ma_vt}-${idx}`}>
          <td>{row.ma_vt}</td>
          <td>{row.ten_vt}</td>
          <td>{row.dvt}</td>
          <td>{row.so_ct_so1 || '—'}</td>
          <td>{row.ngay_giao_hang || '—'}</td>
          <td>{amount(Number(row.demand_qty || 0))}</td>
          <td>{amount(Number(row.usable_stock || 0))}</td>
          <td><strong>{amount(Number(row.net_qty || 0))}</strong></td>
          <td>
            <button type="button" className="mes-button" onClick={() => setPd1Form({
              stt_rec_so1: row.stt_rec_so1 || '',
              ma_vt: row.ma_vt || '',
              ma_kho: '',
              so_luong: String(row.net_qty || row.demand_qty || ''),
            })}>Chọn sinh PD1</button>
          </td>
        </tr>}
      />

      <h4>Nhu cầu vật tư nổ BOM ({mrp.materials?.length || 0})</h4>
      <DataTable
        caption="Nhu cầu vật tư MRP"
        columns={['Mã TP', 'BOM / Ver', 'Mã NVL', 'Tên NVL', 'ĐVT', 'Nhu cầu', 'Tồn khả dụng', 'Thiếu']}
        rows={mrp.materials || []}
        empty="Không có dòng vật tư cần bổ sung."
        render={(row, idx) => <tr key={`${row.product_code}-${row.material_code}-${idx}`}>
          <td>{row.product_code}</td>
          <td>{row.bom_code} / {row.bom_version}</td>
          <td>{row.material_code}</td>
          <td>{row.ten_vt}</td>
          <td>{row.dvt}</td>
          <td>{amount(Number(row.req_qty || 0))}</td>
          <td>{amount(Number(row.usable_stock || 0))}</td>
          <td><strong>{amount(Number(row.shortage_qty || 0))}</strong></td>
        </tr>}
      />
    </>}

    <form className="mes-ops-form" onSubmit={handleGeneratePd1}>
      <h4>Sinh lệnh sản xuất PD1 tự động từ SO1</h4>
      <label>Mã stt_rec SO1<input value={pd1Form.stt_rec_so1} onChange={e => setPd1Form({ ...pd1Form, stt_rec_so1: e.target.value })} required maxLength={40} placeholder="VD: SO1..." /></label>
      <label>Mã thành phẩm<input value={pd1Form.ma_vt} onChange={e => setPd1Form({ ...pd1Form, ma_vt: e.target.value })} required maxLength={80} /></label>
      <label>Mã kho (tùy chọn)<input value={pd1Form.ma_kho} onChange={e => setPd1Form({ ...pd1Form, ma_kho: e.target.value })} maxLength={40} /></label>
      <label>Số lượng SX<input type="number" min="0.000001" step="any" value={pd1Form.so_luong} onChange={e => setPd1Form({ ...pd1Form, so_luong: e.target.value })} /></label>
      <button className="mes-button mes-primary" disabled={actions.busy}>Sinh lệnh PD1</button>
    </form>

    <form className="mes-ops-form" onSubmit={handleSchedule}>
      <h4>Lập lịch máy chống trùng giờ (WO2)</h4>
      <label>Số lệnh PD1<input value={schedForm.production_order} onChange={e => setSchedForm({ ...schedForm, production_order: e.target.value })} required maxLength={60} /></label>
      <label>Mã thành phẩm<input value={schedForm.product_code} onChange={e => setSchedForm({ ...schedForm, product_code: e.target.value })} required maxLength={80} /></label>
      <label>Mã máy<input value={schedForm.machine_code} onChange={e => setSchedForm({ ...schedForm, machine_code: e.target.value })} required maxLength={60} placeholder="VD: M01" /></label>
      <label>Ngày bắt đầu<input type="date" value={schedForm.start_date} onChange={e => setSchedForm({ ...schedForm, start_date: e.target.value })} required /></label>
      <label>Giờ bắt đầu<input value={schedForm.start_time} onChange={e => setSchedForm({ ...schedForm, start_time: e.target.value })} required placeholder="08:00:00" /></label>
      <label>Ngày kết thúc<input type="date" value={schedForm.end_date} onChange={e => setSchedForm({ ...schedForm, end_date: e.target.value })} required /></label>
      <label>Giờ kết thúc<input value={schedForm.end_time} onChange={e => setSchedForm({ ...schedForm, end_time: e.target.value })} required placeholder="16:00:00" /></label>
      <label>Số lượng<input type="number" min="0.000001" step="any" value={schedForm.quantity} onChange={e => setSchedForm({ ...schedForm, quantity: e.target.value })} required /></label>
      <button className="mes-button mes-primary" disabled={actions.busy}>Lập lịch máy</button>
    </form>
  </div>
}

export function PlanningWorkspace({ sources, onOrder }) {
  const [orders, setOrders] = useState([])
  const [mode, setMode] = useState('sales')
  const [selected, setSelected] = useState('')
  const [created, setCreated] = useState(null)
  const actions = useOperations()
  useEffect(() => { fetchSalesDemand().then(setOrders).catch(error => actions.setError(error.message)) }, [])
  const candidates = mode === 'sales' ? orders : sources
  const target = selected === '' ? null : candidates[Number(selected)]

  function create(event) {
    event.preventDefault()
    const fields = valueOf(event)
    actions.run(async () => {
      const result = await actions.save({ action: 'order', salesId: target.salesId, salesNo: target.salesNo,
        index: target.index, product: target.product, unit: target.unit, ...fields })
      setCreated(result)
      setOrders(await fetchSalesDemand())
      actions.setNotice('Đã lập lệnh sản xuất từ đơn bán.')
    })
  }

  return <section className="mes-panel mes-operations">
    <h2>Kế hoạch và nhu cầu vật tư</h2>
    <Feedback actions={actions} />
    <nav className="mes-workspace-tabs" aria-label="Nguồn nhu cầu">
      {[['sales', 'Đơn bán'], ['source', 'Lệnh chờ phân công'], ['mrp', 'MRP & Lập lịch máy']].map(([value, label]) =>
        <button key={value} aria-pressed={mode === value} onClick={() => { setMode(value); setSelected('') }}>{label}</button>)}
    </nav>
    {mode === 'mrp' ? <MrpSchedulingPanel /> : <>
    <label className="mes-ops-search">{mode === 'sales' ? 'Dòng đơn bán' : 'Dòng lệnh sản xuất'}
      <select value={selected} onChange={event => { setSelected(event.target.value); setCreated(null) }}>
        <option value="">{candidates.length ? 'Chọn dòng nhu cầu' : 'Chưa có dòng khả dụng trong bản sao'}</option>
        {candidates.map((row, index) => <option key={index} value={index}>
          {row.salesNo || row.orderNo} / {row.index + 1} · {row.product} · {amount(row.quantity)} {row.unit}
        </option>)}
      </select>
    </label>
    {target && <MaterialPlan key={`${mode}:${selected}`} item={target} />}
    {target && mode === 'sales' && <div className="mes-subpanel">
      <h3>Lập lệnh sản xuất</h3>
      <p className="mes-muted">Đơn bán {amount(target.quantity)} · Đã có lệnh {amount(target.planned)} · Còn lại {amount(target.remaining)} {target.unit}</p>
      <form key={selected} className="mes-ops-form" onSubmit={create}>
        <label>Số lệnh<input name="orderNo" maxLength={40} required /></label>
        <label>Ngày lập<input name="date" type="date" defaultValue={dateToday()} required /></label>
        <label>Số lượng ({target.unit})<input name="quantity" type="number" min="0.000001" step="0.000001" max={target.remaining} required /></label>
        <button className="mes-button mes-primary" disabled={actions.busy || !target.remaining}>Lập lệnh</button>
      </form>
    </div>}
    {created && <div className="mes-ops-actions">
      <a className="mes-button" href={`#/MES/MF/PD1/Overview?row=${created.id}`}>Mở lệnh {created.orderNo}</a>
      <button className="mes-button mes-primary" onClick={() => onOrder(created)}>Phân công lệnh vừa tạo</button>
    </div>}
    </>}
  </section>
}

function StockTrace({ task, data, inventory, post, busy }) {
  const [movement, setMovement] = useState('issue')
  const canMove = task.status !== 'cancelled' && !data.receipt
  const issued = new Map()
  for (const row of data.stock.filter(row => ['issue', 'return'].includes(row.kind))) {
    const key = JSON.stringify([row.warehouse, row.product, row.lot, row.unit])
    const balance = (issued.get(key)?.balance ?? 0) - row.quantity
    issued.set(key, { ...row, balance })
  }
  const choices = movement === 'issue' ? (inventory?.balances ?? []) : [...issued.values()].filter(row => row.balance > 0.0000005)

  function transfer(event) {
    event.preventDefault()
    const { position, quantity, note } = valueOf(event)
    const lot = choices[Number(position)]
    post({ action: movement, warehouse: lot.warehouse, product: lot.product, unit: lot.unit, lot: lot.lot, quantity, note }, event.currentTarget)
  }

  return <>
    {canMove && inventory && <form className="mes-ops-form" onSubmit={transfer}>
      <label>Giao dịch<select value={movement} onChange={event => setMovement(event.target.value)}>
        <option value="issue">Xuất vật tư</option><option value="return">Trả vật tư</option>
      </select></label>
      <label>Lô và vị trí kho<select key={movement} name="position" defaultValue="" required>
        <option value="">{choices.length ? 'Chọn lô' : 'Chưa có lô khả dụng'}</option>
        {choices.map((row, index) => <option key={index} value={index}>{balanceLabel(row)} · {amount(row.balance)}</option>)}
      </select></label>
      <label>Số lượng<input name="quantity" type="number" min="0.000001" step="0.000001" required /></label>
      <label>Ghi chú<input name="note" maxLength={400} /></label>
      <button className="mes-button mes-primary" disabled={busy || !choices.length}>Ghi giao dịch</button>
    </form>}
    <DataTable caption="Truy xuất lô và giao dịch" columns={['Giao dịch', 'Kho', 'Vật tư', 'Lô', 'Số lượng', 'Thời điểm', 'Ghi chú']}
      rows={data.stock} render={row => <tr key={row.id}><td>{moveLabels[row.kind]}</td><td>{row.warehouse}</td><td>{row.product}</td>
        <td>{row.lot}</td><td>{amount(row.quantity)} {row.unit}</td><td>{time(row.created_at)}</td><td>{row.note}</td></tr>} />
  </>
}

function QualityRelease({ task, data, inventory, post, busy }) {
  const latest = data.quality[0]
  const released = latest?.stage === 'final' && latest.decision === 'passed'
  const final = data.quality.find(row => row.stage === 'final')
  const [stage, setStage] = useState(task.status === 'completed' ? 'final' : task.status === 'running' ? 'process' : 'incoming')
  const ready = task.status !== 'cancelled' && !data.receipt
  const inputLots = [...new Map(data.stock.filter(row => row.kind === 'issue')
    .map(row => [JSON.stringify([row.warehouse, row.product, row.lot, row.unit]), row])).values()]
  const allowedStages = ['incoming', ...(['running', 'completed'].includes(task.status) ? ['process'] : []),
    ...(task.status === 'completed' ? ['final'] : [])]
  return <>
    <p className="mes-muted">Lô {task.lot} · Đạt {amount(task.good)} · NG {amount(task.rejected)} {task.unit}</p>
    <p><strong>{data.receipt ? 'Đã nhập kho thành phẩm' : released ? 'QC đã cho nhập kho'
      : final?.decision === 'held' ? 'QC cuối đang giữ lô' : 'Chờ xác nhận QC cuối'}</strong></p>
    {ready && <form className="mes-ops-form" onSubmit={event => {
      event.preventDefault()
      const { position, ...values } = valueOf(event)
      const input = stage === 'incoming' ? inputLots[Number(position)] : null
      const scope = input ? { warehouse: input.warehouse, product: input.product, lot: input.lot, unit: input.unit } : {}
      post({ action: 'quality', stage, ...values, ...scope }, event.currentTarget)
    }}>
      <label>Công đoạn kiểm tra<select value={stage} onChange={event => setStage(event.target.value)}>
        {allowedStages.map(key => <option key={key} value={key}>{stageLabels[key]}</option>)}
      </select></label>
      {stage === 'incoming' && <label>Lô nguyên liệu<select name="position" defaultValue="" required>
        <option value="">{inputLots.length ? 'Chọn lô NVL' : 'Chưa có lô nguyên liệu đã xuất'}</option>
        {inputLots.map((row, index) => <option key={index} value={index}>{balanceLabel(row)}</option>)}
      </select></label>}
      <label>Kết quả QC<select name="decision" defaultValue="passed"><option value="passed">Đạt</option><option value="held">Giữ lô</option></select></label>
      <label>Biên bản hoặc lý do<input name="note" maxLength={400} /></label>
      <button className="mes-button mes-primary" disabled={busy || (stage === 'incoming' && !inputLots.length)}>Xác nhận QC</button>
    </form>}
    {ready && released && inventory && <form className="mes-ops-form" onSubmit={event => {
      event.preventDefault(); post({ action: 'receipt', ...valueOf(event) }, event.currentTarget)
    }}>
      <WarehouseSelect warehouses={inventory.warehouses} />
      <label>Ghi chú nhập kho<input name="note" maxLength={400} placeholder="Ghi lý do nếu chưa có lô nguyên liệu" /></label>
      <button className="mes-button mes-primary" disabled={busy}>Nhập {amount(task.good)} {task.unit}</button>
    </form>}
    <DataTable caption="Nhật ký xác nhận QC" columns={['Thời điểm', 'Công đoạn', 'Vật tư / Lô', 'Kết quả', 'Biên bản hoặc lý do']} rows={data.quality}
      render={row => <tr key={row.id}><td>{time(row.created_at)}</td><td>{stageLabels[row.stage]}</td><td>{row.product} / {row.lot}</td>
        <td>{row.decision === 'passed' ? 'Đạt' : 'Giữ lô'}</td><td>{row.note}</td></tr>} />
  </>
}

function Telemetry({ task, data, post, busy, onError }) {
  const [mode, setMode] = useState('manual')
  const fieldId = useRef(null)
  const cycle = data.cycle
  const { runningSeconds, stoppedSeconds, monitoredSeconds, availability, performance, quality, oee,
    machineGood, machineRejected, cycleMismatch } = data.metrics
  const active = ['running', 'completed'].includes(task.status)

  function record(event) {
    event.preventDefault()
    const { startAt, endAt, state, note, json } = valueOf(event)
    let events
    try {
      if (mode === 'batch') events = JSON.parse(json)
      else {
        const signature = JSON.stringify([startAt, endAt, state, note])
        if (fieldId.current?.signature !== signature) fieldId.current = { signature, id: crypto.randomUUID() }
        events = [{ eventId: fieldId.current.id, startAt: new Date(startAt).toISOString(), endAt: new Date(endAt).toISOString(),
          state, note, source: 'Nhập tay' }]
      }
    } catch {
      onError('Kiểm tra ngày giờ hoặc định dạng JSON.')
      return
    }
    post({ action: 'telemetry', events }, event.currentTarget)
  }

  return <>
    <div className="mes-ops-metrics">
      {[['Khả dụng', availability], ['Hiệu suất', performance], ['Chất lượng', quality], ['OEE', oee]].map(([label, value]) =>
        <div key={label}><span>{label}</span><strong>{percent(value)}</strong></div>)}
    </div>
    <p className="mes-muted">Đã đo {amount(monitoredSeconds / 60)} phút · Chạy {amount(runningSeconds / 60)} phút · Dừng {amount(stoppedSeconds / 60)} phút. OEE áp dụng cho thời gian đã đo và sản lượng của công việc.</p>
    <p className="mes-muted">{machineGood === null ? 'Nguồn sản lượng OEE: phiếu ghi sản lượng MES.'
      : `Số đếm máy: đạt ${amount(machineGood)} · NG ${amount(machineRejected)}.`}</p>
    {cycleMismatch && <p className="mes-feedback mes-error">Sản lượng theo chu kỳ chuẩn vượt thời gian chạy đã ghi. Kiểm tra độ phủ dữ liệu và chu kỳ trước khi đọc OEE.</p>}
    {task.status !== 'cancelled' && <form key={cycle ?? 'empty'} className="mes-ops-form" onSubmit={event => {
      event.preventDefault(); post({ action: 'cycle', ...valueOf(event) })
    }}>
      <label>Chu kỳ chuẩn (giây/ĐVT)<input name="seconds" type="number" min="0.000001" step="0.000001" defaultValue={cycle ?? ''} required /></label>
      <button className="mes-button" disabled={busy}>Lưu chu kỳ</button>
    </form>}
    {active && <>
      <nav className="mes-workspace-tabs" aria-label="Nguồn dữ liệu máy">
        <button aria-pressed={mode === 'manual'} onClick={() => setMode('manual')}>Ghi thời gian máy</button>
        <button aria-pressed={mode === 'batch'} onClick={() => setMode('batch')}>Nhập JSON</button>
      </nav>
      <form key={mode} className="mes-ops-form" onSubmit={record}>
        {mode === 'manual' ? <>
          <label>Bắt đầu<input type="datetime-local" name="startAt" required /></label>
          <label>Kết thúc<input type="datetime-local" name="endAt" required /></label>
          <label>Trạng thái<select name="state">{Object.entries(stateLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          <label>Nguyên nhân dừng<input name="note" maxLength={400} /></label>
        </> : <label className="mes-wide-input">Mảng sự kiện JSON
          <textarea name="json" rows={5} required placeholder={'[{ "eventId": "plc-1", "startAt": "2026-12-18T08:00:00+07:00", "endAt": "2026-12-18T08:15:00+07:00", "state": "run", "source": "Gateway 1", "goodCount": 100, "rejectedCount": 2 }]'} />
        </label>}
        <button className="mes-button mes-primary" disabled={busy}>Ghi dữ liệu máy</button>
      </form>
    </>}
    <DataTable caption="Khoảng thời gian máy" columns={['Bắt đầu', 'Kết thúc', 'Trạng thái', 'Nguồn', 'Số đếm đạt / NG', 'Ghi chú']} rows={data.events}
      render={row => <tr key={row.event_id}><td>{time(row.start_at)}</td><td>{time(row.end_at)}</td>
        <td>{stateLabels[row.state]}</td><td>{row.source}</td><td>{row.good_count === null ? '—' : `${amount(row.good_count)} / ${amount(row.rejected_count)}`}</td><td>{row.note}</td></tr>} />
  </>
}

export function MachineReport() {
  const [rows, setRows] = useState([])
  const [date, setDate] = useState('')
  const [line, setLine] = useState('')
  const actions = useOperations()
  useEffect(() => { fetchMachineReport().then(setRows).catch(error => actions.setError(error.message)) }, [])
  const visible = rows.filter(row => (!date || row.date === date) && (!line || row.line === line))
  return <section className="mes-panel mes-operations">
    <h2>Báo cáo OEE theo công việc</h2>
    <p className="mes-muted">Nguồn thời gian: dữ liệu máy đã ghi cho từng lệnh. Ô trống biểu thị thiếu dữ liệu hoặc cần kiểm tra chu kỳ.</p>
    <Feedback actions={actions} />
    <div className="mes-ops-form">
      <label>Ngày sản xuất<input type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
      <label>Dây chuyền<select value={line} onChange={event => setLine(event.target.value)}>
        <option value="">Tất cả</option>{[...new Set(rows.map(row => row.line))].sort().map(code => <option key={code}>{code}</option>)}
      </select></label>
      <button className="mes-button" disabled={actions.busy} onClick={() => actions.run(async () => setRows(await fetchMachineReport()))}>Làm mới</button>
    </div>
    <DataTable caption="OEE theo công việc" columns={['Ngày / Ca', 'Dây chuyền', 'Lệnh / Lô', 'Phút đã đo', 'Khả dụng', 'Hiệu suất', 'Chất lượng', 'OEE']} rows={visible}
      render={row => <tr key={row.id}><td>{row.date} · {row.shift}</td><td>{row.line}</td><td>{row.order} / {row.lot}</td>
        <td>{amount(row.monitoredSeconds / 60)}</td><td>{percent(row.availability)}</td><td>{percent(row.performance)}</td>
        <td>{percent(row.quality)}</td><td><strong>{percent(row.oee)}</strong></td></tr>} />
  </section>
}

export function TaskOperations({ task }) {
  const [tab, setTab] = useState('stock')
  const [data, setData] = useState(null)
  const [inventory, setInventory] = useState(null)
  const actions = useOperations()
  useEffect(() => {
    let alive = true
    Promise.all([fetchTaskOperations(task.id), fetchMesInventory()]).then(([operation, stock]) => {
      if (alive) { setData(operation); setInventory(stock) }
    }).catch(error => { if (alive) actions.setError(error.message) })
    return () => { alive = false }
  }, [task.id, task.version])

  function post(body, form) {
    actions.run(async () => {
      await actions.save({ ...body, taskId: task.id })
      form?.reset()
      const [operation, stock] = await Promise.all([fetchTaskOperations(task.id), fetchMesInventory()])
      setData(operation)
      setInventory(stock)
      actions.setNotice('Đã lưu giao dịch.')
    })
  }

  return <section className="mes-panel mes-operations mes-task-operations">
    <h2>Nghiệp vụ theo lô · {task.order_no} / {task.lot}</h2>
    <nav className="mes-workspace-tabs" aria-label="Nghiệp vụ của lô đã chọn">
      {[['stock', 'Vật tư & truy xuất'], ['quality', 'QC & nhập kho'], ['machine', 'Dữ liệu máy & OEE']].map(([key, label]) =>
        <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>)}
    </nav>
    <Feedback actions={actions} />
    {data && (tab === 'stock' ? <StockTrace {...{ task, data, inventory, post }} busy={actions.busy} />
      : tab === 'quality' ? <QualityRelease {...{ task, data, inventory, post }} busy={actions.busy} />
        : <Telemetry {...{ task, data, post }} busy={actions.busy} onError={actions.setError} />)}
  </section>
}
