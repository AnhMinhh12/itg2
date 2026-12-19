import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight, CalendarDays, CheckCircle2, ClipboardList, Factory, History, Play,
  Plus, RefreshCw, Search, X,
} from 'lucide-react'
import { fetchProduction, fetchProductionHistory, saveProduction } from '../../services/api'
import { InventoryWorkspace, MachineReport, PlanningWorkspace, TaskOperations } from './ProductionOperations'

const ordersRoute = '/MES/MF/PD1'
const statuses = {
  scheduled: 'Chờ sản xuất', running: 'Đang sản xuất', completed: 'Hoàn thành', cancelled: 'Đã hủy',
}
const eventLabels = { dispatch: 'Phân công', start: 'Bắt đầu sản xuất', report: 'Ghi sản lượng', complete: 'Hoàn thành', cancel: 'Hủy phân công' }
const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 4 })
const dateTime = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
const qty = value => number.format(value)
const day = value => value?.slice(0, 10).split('-').reverse().join('/') || '—'
const today = () => new Date().toLocaleDateString('sv-SE')
const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replaceAll('đ', 'd')

function Status({ value }) {
  return <span className={`mes-status mes-status-${value}`}>{statuses[value]}</span>
}

function ActionDialog({ action, data, task, initialOrderId, busy, error, close, save }) {
  const dialog = useRef(null)
  const [sourceKey, setSourceKey] = useState(() => data.sources.find(row => row.orderId === initialOrderId)?.key ?? '')
  const dispatch = action === 'dispatch'
  const report = action === 'report'
  const reasonRequired = action === 'cancel' || (action === 'complete' && task.good < task.planned)
  const source = data.sources.find(row => row.key === sourceKey)
  useEffect(() => { dialog.current?.showModal() }, [])

  function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    if (dispatch) {
      save({ action, orderId: source.orderId, sourceKey, ...fields,
        startMinute: Number(fields.startMinute), duration: Number(fields.duration) })
    } else {
      save({ action, id: task.id, version: task.version, note: fields.note,
        ...(report ? { good: Number(fields.good), rejected: Number(fields.rejected) } : {}) })
    }
  }

  return <dialog ref={dialog} className="mes-dialog" aria-labelledby="mes-dialog-title"
    onCancel={event => { event.preventDefault(); if (!busy) close() }}>
    <form onSubmit={submit}>
      <header>
        <div><p className="mes-eyebrow">{dispatch ? 'Kế hoạch sản xuất' : task.order_no + ' · ' + task.lot}</p>
          <h2 id="mes-dialog-title">{dispatch ? 'Phân công sản xuất' : eventLabels[action]}</h2></div>
        <button type="button" className="mes-icon-button" aria-label="Đóng" onClick={close} disabled={busy}><X size={20} /></button>
      </header>
      <div className="mes-dialog-fields">
        {dispatch && <>
          <label className="mes-wide">Dòng lệnh sản xuất
            <select required value={sourceKey} onChange={event => setSourceKey(event.target.value)}>
              <option value="">Chọn dòng lệnh</option>
              {data.sources.map(row => <option key={row.key} value={row.key}>
                {row.orderNo} / {row.index + 1} · {row.product} · {qty(row.quantity)} {row.unit}
              </option>)}
            </select>
          </label>
          {source && <div className="mes-source-preview mes-wide">
            <strong>{source.productName || source.product}</strong>
            <span>Ngày lệnh {day(source.orderDate)} · Kế hoạch {qty(source.quantity)} {source.unit}</span>
          </div>}
          {data.sources.length === 0 && <p className="mes-wide">Chưa có dòng lệnh khả dụng. <a href={`#${ordersRoute}`}>Mở lệnh sản xuất</a> để thêm sản phẩm và số lượng.</p>}
          <label className="mes-wide">Dây chuyền<select name="lineCode" required defaultValue="">
            <option value="">Chọn dây chuyền</option>
            {data.lines.map(line => <option key={line.code} value={line.code}>{line.code} · {line.name}</option>)}
          </select></label>
          <label>Ngày sản xuất<input type="date" name="workDate" defaultValue={today()} required /></label>
          <label>Ca sản xuất<select name="shift">{data.shifts.map(shift => <option key={shift}>{shift}</option>)}</select></label>
          <label>Phút bắt đầu trong ca<input name="startMinute" type="number" min="0" max="479" defaultValue="0" required /></label>
          <label>Thời lượng (phút)<input name="duration" type="number" min="1" max="480" defaultValue="480" required /></label>
          <label className="mes-wide">Mã lô sản xuất<input name="lot" required maxLength={80} /></label>
        </>}
        {report && <>
          <label>SL đạt<input type="number" name="good" min="0" max="1000000000000" step="any" defaultValue="0" required /></label>
          <label>SL NG<input type="number" name="rejected" min="0" max="1000000000000" step="any" defaultValue="0" required /></label>
        </>}
        {action === 'complete' && <p className="mes-wide">
          Đạt {qty(task.good)} / {qty(task.planned)} {task.unit} theo kế hoạch · NG {qty(task.rejected)} {task.unit}.
        </p>}
        {!dispatch && <label className="mes-wide">{reasonRequired ? 'Lý do' : report ? 'Ghi chú / nguyên nhân NG' : 'Ghi chú'}
          <textarea name="note" rows={3} maxLength={400} required={reasonRequired} />
        </label>}
        {error && <p className="mes-wide mes-feedback mes-error" role="alert">{error}</p>}
      </div>
      <footer>
        <button type="button" className="mes-button" onClick={close} disabled={busy}>Đóng</button>
        <button className="mes-button mes-primary" disabled={busy || (dispatch && !data.sources.length)}>
          {busy ? 'Đang lưu…' : dispatch ? 'Lưu phân công' : action === 'report' ? 'Lưu sản lượng' : 'Xác nhận'}
        </button>
      </footer>
    </form>
  </dialog>
}

function TaskDetail({ task, slot, onAction, busy }) {
  const [history, setHistory] = useState(null)
  const [historyError, setHistoryError] = useState('')
  useEffect(() => {
    let alive = true
    setHistory(null)
    setHistoryError('')
    fetchProductionHistory(task.id).then(rows => { if (alive) setHistory(rows) })
      .catch(error => { if (alive) setHistoryError(error.message) })
    return () => { alive = false }
  }, [task.id, task.version])

  const progress = Math.min(100, Math.round(task.good / task.planned * 100))
  return <aside className="mes-panel mes-detail" aria-label="Chi tiết công việc">
    <div className="mes-panel-heading">
      <p className="mes-eyebrow">Chi tiết công việc</p>
      <div className="mes-detail-title"><h2>{task.order_no}</h2><Status value={task.status} /></div>
      <p className="mes-muted">{task.product_name || task.product}</p>
    </div>
    <dl className="mes-detail-facts">
      <div><dt>Mã sản phẩm</dt><dd>{task.product}</dd></div>
      <div><dt>Mã lô</dt><dd>{task.lot}</dd></div>
      <div><dt>Dây chuyền</dt><dd>{task.line_name}</dd></div>
      <div><dt>Ngày và ca</dt><dd>{day(task.work_date)} · {task.shift}</dd></div>
      <div><dt>Khung giờ trong ca</dt><dd>Phút {slot?.start_minute ?? 0}–{slot?.end_minute ?? 480}</dd></div>
    </dl>
    <div className="mes-progress">
      <div><strong>Tiến độ kế hoạch</strong><span>{progress}%</span></div>
      <progress value={progress} max="100" aria-label="Tiến độ kế hoạch" />
      <dl>
        <div><dt>Kế hoạch</dt><dd>{qty(task.planned)} {task.unit}</dd></div>
        <div><dt>Đạt</dt><dd>{qty(task.good)} {task.unit}</dd></div>
        <div><dt>NG</dt><dd>{qty(task.rejected)} {task.unit}</dd></div>
      </dl>
    </div>
    <div className="mes-task-actions">
      {task.status === 'scheduled' && <>
        <button className="mes-button mes-primary" disabled={busy} onClick={() => onAction('start')}><Play size={15} /> Bắt đầu</button>
        <button className="mes-button" disabled={busy} onClick={() => onAction('cancel')}>Hủy phân công</button>
      </>}
      {task.status === 'running' && <>
        <button className="mes-button mes-primary" disabled={busy} onClick={() => onAction('report')}><Plus size={15} /> Ghi sản lượng</button>
        <button className="mes-button" disabled={busy || task.good + task.rejected === 0} onClick={() => onAction('complete')}>Hoàn thành</button>
      </>}
      {task.status !== 'cancelled' && <a className="mes-order-link" href={`#${ordersRoute}/Overview?row=${task.order_id}`}>Mở lệnh gốc <ArrowUpRight size={14} /></a>}
    </div>
    <div className="mes-history">
      <h3><History size={16} /> Nhật ký sản xuất</h3>
      {historyError ? <p role="alert">{historyError}</p> : history ? <ol>
        {history.map(event => <li key={event.id}>
          <strong>{eventLabels[event.action]}</strong>
          <time dateTime={event.created_at}>{dateTime.format(new Date(event.created_at))}</time>
          {event.action === 'report' && <p>Đạt {qty(event.good)} · NG {qty(event.rejected)} {task.unit}</p>}
          {event.note && <p>{event.note}</p>}
        </li>)}
      </ol> : <p className="mes-muted">Đang tải nhật ký…</p>}
    </div>
  </aside>
}

export default function ProductionWorkspace() {
  const [data, setData] = useState(null)
  const [selection, setSelection] = useState(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [line, setLine] = useState('')
  const [date, setDate] = useState('')
  const [action, setAction] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [dialogError, setDialogError] = useState('')
  const [message, setMessage] = useState('')
  const [workspace, setWorkspace] = useState('jobs')
  const [initialOrderId, setInitialOrderId] = useState(null)

  useEffect(() => {
    let alive = true
    fetchProduction().then(result => { if (alive) setData(result) })
      .catch(failure => { if (alive) setError(failure.message) })
    return () => { alive = false }
  }, [])

  async function refresh() {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const current = await fetchProduction()
      setData(current)
      return current
    } catch (failure) { setError(failure.message) }
    finally { setBusy(false) }
  }

  async function save(body) {
    setBusy(true)
    setError('')
    setDialogError('')
    setMessage('')
    try {
      const result = await saveProduction(body)
      setAction('')
      setSelection(result.id)
      if (body.action === 'dispatch') { setStatus(''); setDate(''); setLine(''); setQuery('') }
      else if (status && ['start', 'complete', 'cancel'].includes(body.action)) setStatus('')
      setMessage(eventLabels[body.action] + ' đã được lưu.')
      try { setData(await fetchProduction()) }
      catch (failure) { setError('Đã lưu thay đổi. Làm mới để tải dữ liệu mới nhất. ' + failure.message) }
    } catch (failure) { setDialogError(failure.message) }
    finally { setBusy(false) }
  }

  const tasks = data?.tasks ?? []
  const counts = { scheduled: 0, running: 0, completed: 0, cancelled: 0 }
  tasks.forEach(task => { counts[task.status] += 1 })
  const searchable = normalize(query.trim())
  const visible = tasks.filter(task => (!status || task.status === status) &&
    (!line || task.line_code === line) && (!date || task.work_date === date) &&
    (!searchable || normalize([task.order_no, task.product, task.product_name, task.lot].join(' ')).includes(searchable)))
  const task = visible.find(row => row.id === selection) ?? visible[0]
  const selectedTask = tasks.find(row => row.id === selection) ?? task
  const lineOptions = new Map((data?.lines ?? []).map(item => [item.code, item.name]))
  tasks.forEach(item => lineOptions.set(item.line_code, lineOptions.get(item.line_code) ?? item.line_name))

  return <main className="mes-workspace">
    <header className="mes-workspace-header">
      <div>
        <p className="mes-eyebrow"><Factory size={16} /> MES / Điều hành SX</p>
        <h1>Điều hành sản xuất</h1>
        <p className="mes-muted">Phân công lệnh theo dây chuyền và ca, theo dõi sản lượng theo lô.</p>
      </div>
      <div className="mes-header-actions">
        <a className="mes-button" href={`#${ordersRoute}`}>Lệnh sản xuất <ArrowUpRight size={15} /></a>
        <button className="mes-button mes-primary" disabled={busy || !data} onClick={() => {
          setInitialOrderId(null); setDialogError(''); setAction('dispatch')
        }}>
          <Plus size={17} /> Phân công
        </button>
      </div>
    </header>
    <div className="mes-workspace-body">
      <nav className="mes-workspace-tabs" aria-label="Nghiệp vụ MES">
        {[['jobs', 'Tiến độ sản xuất'], ['planning', 'Kế hoạch & vật tư'], ['inventory', 'Kho theo lô'], ['oee', 'Báo cáo OEE']].map(([key, label]) =>
          <button key={key} aria-pressed={workspace === key} onClick={() => { setWorkspace(key); if (key === 'jobs') refresh() }}>{label}</button>)}
      </nav>
      {workspace === 'planning' && <PlanningWorkspace sources={data?.sources ?? []} onOrder={async order => {
        const current = await refresh()
        setWorkspace('jobs')
        if (current) {
          setInitialOrderId(order.id)
          setDialogError('')
          setAction('dispatch')
        }
      }} />}
      {workspace === 'inventory' && <InventoryWorkspace />}
      {workspace === 'oee' && <MachineReport />}
      {workspace === 'jobs' && <>
      <section className="mes-metrics" aria-label="Tổng quan công việc">
        {[['', 'Tất cả công việc', tasks.length, ClipboardList], ['scheduled', statuses.scheduled, counts.scheduled, CalendarDays],
          ['running', statuses.running, counts.running, Play], ['completed', statuses.completed, counts.completed, CheckCircle2]]
          .map(([value, label, count, Icon]) => <button key={value} type="button" className="mes-metric"
            aria-pressed={status === value} disabled={!data} onClick={() => setStatus(value)}>
            <span className={`mes-metric-icon mes-metric-${value || 'all'}`}><Icon size={20} /></span>
            <span><span>{label}</span><strong>{data ? qty(count) : '—'}</strong></span>
          </button>)}
      </section>
      {error && <p className="mes-feedback mes-error" role="alert">{error}</p>}
      {message && <p className="mes-feedback" role="status">{message}</p>}
      <div className="mes-content">
        <section className="mes-panel mes-queue" aria-labelledby="mes-queue-title">
          <header className="mes-panel-heading mes-queue-heading">
            <div><h2 id="mes-queue-title">Danh sách công việc</h2><p className="mes-muted">{visible.length} công việc · SQLite cục bộ</p></div>
            <button type="button" className="mes-icon-button" aria-label="Làm mới" title="Làm mới" disabled={busy} onClick={refresh}><RefreshCw size={17} /></button>
          </header>
          <div className="mes-filters">
            <label className="mes-search"><Search size={16} /><input type="search" aria-label="Tìm lệnh, sản phẩm hoặc lô"
              placeholder="Tìm lệnh, sản phẩm, lô" value={query} onChange={event => setQuery(event.target.value)} /></label>
            <select aria-label="Trạng thái" value={status} onChange={event => setStatus(event.target.value)}>
              <option value="">Mọi trạng thái</option>
              {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <select aria-label="Dây chuyền" value={line} onChange={event => setLine(event.target.value)}>
              <option value="">Mọi dây chuyền</option>
              {[...lineOptions].map(([code, name]) => <option key={code} value={code}>{name || code}</option>)}
            </select>
            <input aria-label="Ngày sản xuất" type="date" value={date} onChange={event => setDate(event.target.value)} />
          </div>
          <div className="mes-table-scroll">
            <table>
              <thead><tr><th>Lệnh / Sản phẩm</th><th>Dây chuyền / Ca</th><th>Mã lô</th><th>Đạt / KH</th><th>Trạng thái</th></tr></thead>
              <tbody>{visible.map(row => <tr key={row.id} data-selected={task?.id === row.id}>
                <td><button className="mes-row-select" aria-pressed={task?.id === row.id} onClick={() => setSelection(row.id)}>{row.order_no}</button><small>{row.product}</small></td>
                <td>{row.line_name}<small>{day(row.work_date)} · {row.shift}</small></td>
                <td>{row.lot}</td><td className="mes-quantity">{qty(row.good)} / {qty(row.planned)}<small>{row.unit}</small></td>
                <td><Status value={row.status} /></td>
              </tr>)}</tbody>
            </table>
          </div>
          {!visible.length && <div className="mes-empty">
            <ClipboardList size={28} />
            <strong>{!data ? (error ? 'Không tải được dữ liệu' : 'Đang tải dữ liệu…') : tasks.length ? 'Không có công việc phù hợp' : 'Chưa có công việc sản xuất'}</strong>
            {data && !tasks.length && <p>Phân công một dòng lệnh sản xuất để bắt đầu.</p>}
          </div>}
        </section>
        {task ? <TaskDetail task={task} slot={data.slots.find(slot => slot.task_id === task.id)} busy={busy}
          onAction={next => { setSelection(task.id); setDialogError(''); setAction(next) }} /> :
          <aside className="mes-panel mes-empty mes-detail-empty"><History size={24} /><strong>Chi tiết công việc</strong>
            <p>Chọn một công việc để xem sản lượng và nhật ký.</p></aside>}
      </div>
      {task && <TaskOperations key={task.id} task={task} />}
      </>}
    </div>
    {action && <ActionDialog key={action} action={action} task={selectedTask} data={data} initialOrderId={initialOrderId} busy={busy} error={dialogError}
      close={() => setAction('')} save={save} />}
  </main>
}
