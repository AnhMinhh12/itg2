// Aggregates genuine PostgreSQL `erp_full` data for all 15 Grafana-style dashboards.
// Cached in memory because `erp_full` is a point-in-time snapshot; first load takes ~1-2s, subsequent <5ms.

const CACHE_TTL_MS = 10 * 60 * 1000
let cachedData = null
let cachedAt = 0

const DAY_NAMES = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
const MOLD_COLORS = [
  '#7D6BA8', '#EAB839', '#589C4B', '#6ED0E0', '#EF843C', '#E24D42',
  '#1F78C1', '#C15C17', '#BA43A9', '#0A437C', '#6D1F62', '#447EBC',
  '#890F02', '#CCA300', '#584477', '#B7DBAB', '#F4D598',
]

function round(v, d = 2) {
  const n = Number(v)
  if (!Number.isFinite(n)) return 0
  const f = 10 ** d
  return Math.round(n * f) / f
}

function fmtDateVi(iso) {
  if (!iso) return ''
  const [y, m, d] = String(iso).slice(0, 10).split('-')
  return d && m && y ? `${d}/${m}/${y}` : String(iso)
}

export async function getPgDashboardCharts(pool, capturedIso) {
  if (cachedData && Date.now() - cachedAt < CACHE_TTL_MS) return cachedData

  const refDate = String(capturedIso || '2026-12-23').slice(0, 10)
  const q = async (sql, params = []) => (await pool.query(sql, params)).rows

  const [
    oeeRows,
    bctkMonthRows,
    bctkWeekRows,
    moldWeekRows,
    moldErrRows,
    downtimeDeptRows,
    downtimeWeekRows,
    downtimeMonthRows,
    downtimeMachineRows,
    topNgRows,
    topSxDefectRows,
    kho33WeekRows,
    kho33SummaryRows,
    hsdSummaryRows,
    hsdListRows,
    machineStateRows,
    iqcRows,
    ipqcRows,
  ] = await Promise.all([
    // #1 OEE: last 7 days from refDate in mes_oi_confirm
    q(
      `SELECT end_date::text AS d,
              EXTRACT(DOW FROM end_date)::int AS dow,
              CASE WHEN coalesce(machine_code,'') ~ '[02468]$' THEN 'line1' ELSE 'line2' END AS line_grp,
              count(*)::int AS sessions,
              coalesce(sum(quantity), 0)::float8 AS plan_qty,
              coalesce(sum(complete), 0)::float8 AS ok_qty,
              coalesce(sum(ng), 0)::float8 AS ng_qty,
              coalesce(sum(CASE WHEN cycle_plan > 0 AND cycle_actual > 0 THEN LEAST(cycle_plan / cycle_actual, 2.0) ELSE 1 END), 0)::float8 AS perf_sum
       FROM public.mes_oi_confirm
       WHERE end_date BETWEEN ($1::date - interval '6 days')::date AND $1::date
       GROUP BY 1, 2, 3
       ORDER BY 1`,
      [refDate]
    ),

    // #2 & #3 Production summary by last 4 months
    q(
      `SELECT to_char(date_trunc('month', c.end_date), 'MM') AS m,
              CASE
                WHEN lower(coalesce(v.nh_vt6,'')) LIKE '%eero%' THEN 'eero'
                WHEN lower(coalesce(v.nh_vt6,'')) ~ '(oto|xe|auto|honda|yamaha|toyota)' THEN 'oto'
                WHEN coalesce(trim(v.nh_vt6),'') = '' THEN 'khac'
                ELSE 'dienTu'
              END AS grp,
              coalesce(sum(c.complete), 0)::float8 AS ok_qty,
              coalesce(sum(c.ng), 0)::float8 AS ng_qty
       FROM public.mes_oi_confirm c
       LEFT JOIN public.dmvt v ON v.ma_vt = c.product_code
       WHERE c.end_date BETWEEN (date_trunc('month', $1::date) - interval '3 months')::date AND $1::date
       GROUP BY 1, 2
       ORDER BY 1`,
      [refDate]
    ),

    // #2 & #3 Production summary by last 4 ISO weeks
    q(
      `SELECT EXTRACT(WEEK FROM c.end_date)::int AS wk,
              CASE
                WHEN lower(coalesce(v.nh_vt6,'')) LIKE '%eero%' THEN 'eero'
                WHEN lower(coalesce(v.nh_vt6,'')) ~ '(oto|xe|auto|honda|yamaha|toyota)' THEN 'oto'
                WHEN coalesce(trim(v.nh_vt6),'') = '' THEN 'khac'
                ELSE 'dienTu'
              END AS grp,
              coalesce(sum(c.complete), 0)::float8 AS ok_qty,
              coalesce(sum(c.ng), 0)::float8 AS ng_qty
       FROM public.mes_oi_confirm c
       LEFT JOIN public.dmvt v ON v.ma_vt = c.product_code
       WHERE c.end_date BETWEEN ($1::date - interval '27 days')::date AND $1::date
       GROUP BY 1, 2
       ORDER BY 1`,
      [refDate]
    ),

    // #4 & #15 Mold changes over last 8 ISO weeks
    q(
      `SELECT EXTRACT(WEEK FROM create_date)::int AS wk,
              count(*) FILTER (WHERE coalesce(trim(error_code),'') = '')::int AS planned_cnt,
              count(*) FILTER (WHERE coalesce(trim(error_code),'') <> '')::int AS incident_cnt,
              coalesce(sum(CASE WHEN coalesce(trim(error_code),'') = '' AND end_date IS NOT NULL AND end_time IS NOT NULL AND create_time IS NOT NULL
                THEN GREATEST(0, LEAST(EXTRACT(EPOCH FROM ((end_date + end_time) - (create_date + create_time))) / 60.0, 480)) ELSE 0 END), 0)::float8 AS planned_min,
              coalesce(sum(CASE WHEN coalesce(trim(error_code),'') <> '' AND end_date IS NOT NULL AND end_time IS NOT NULL AND create_time IS NOT NULL
                THEN GREATEST(0, LEAST(EXTRACT(EPOCH FROM ((end_date + end_time) - (create_date + create_time))) / 60.0, 480)) ELSE 0 END), 0)::float8 AS incident_min
       FROM public.mes_oi_van_hanh_khuon
       WHERE create_date BETWEEN ($1::date - interval '55 days')::date AND $1::date
       GROUP BY 1
       ORDER BY 1`,
      [refDate]
    ),

    // #5 Mold/line stop error pie (last 90 days from mes_oi_stop_line)
    q(
      `SELECT trim(s.error_code) AS code,
              coalesce(max(d.ten_loi), trim(s.error_code)) AS title,
              count(*)::int AS cnt
       FROM public.mes_oi_stop_line s
       LEFT JOIN public.dmnndungmay d ON trim(d.ma_loi) = trim(s.error_code)
       WHERE s.create_date BETWEEN ($1::date - interval '90 days')::date AND $1::date
         AND coalesce(trim(s.error_code), '') <> ''
       GROUP BY 1
       ORDER BY cnt DESC
       LIMIT 17`,
      [refDate]
    ),

    // #6 Top downtime causes by minutes (last 30 days)
    q(
      `SELECT trim(s.error_code) AS code,
              coalesce(max(d.ten_loi), trim(s.error_code)) AS title,
              coalesce(sum(CASE WHEN s.end_date IS NOT NULL AND s.end_time IS NOT NULL AND s.create_time IS NOT NULL
                THEN GREATEST(0, LEAST(EXTRACT(EPOCH FROM ((s.end_date + s.end_time) - (s.create_date + s.create_time))) / 60.0, 1440)) ELSE 0 END), 0)::float8 AS mins
       FROM public.mes_oi_stop_line s
       LEFT JOIN public.dmnndungmay d ON trim(d.ma_loi) = trim(s.error_code)
       WHERE s.create_date BETWEEN ($1::date - interval '30 days')::date AND $1::date
         AND coalesce(trim(s.error_code), '') <> ''
       GROUP BY 1
       ORDER BY mins DESC
       LIMIT 10`,
      [refDate]
    ),

    // #7 Downtime by last 5 weeks
    q(
      `SELECT EXTRACT(WEEK FROM create_date)::int AS wk,
              count(*)::int AS stops,
              coalesce(sum(CASE WHEN end_date IS NOT NULL AND end_time IS NOT NULL AND create_time IS NOT NULL
                THEN GREATEST(0, LEAST(EXTRACT(EPOCH FROM ((end_date + end_time) - (create_date + create_time))) / 60.0, 1440)) ELSE 0 END), 0)::float8 AS stop_min
       FROM public.mes_oi_stop_line
       WHERE create_date BETWEEN ($1::date - interval '34 days')::date AND $1::date
       GROUP BY 1
       ORDER BY 1`,
      [refDate]
    ),

    // #7 Downtime by last 5 months
    q(
      `SELECT EXTRACT(MONTH FROM create_date)::int AS m,
              count(*)::int AS stops,
              coalesce(sum(CASE WHEN end_date IS NOT NULL AND end_time IS NOT NULL AND create_time IS NOT NULL
                THEN GREATEST(0, LEAST(EXTRACT(EPOCH FROM ((end_date + end_time) - (create_date + create_time))) / 60.0, 1440)) ELSE 0 END), 0)::float8 AS stop_min
       FROM public.mes_oi_stop_line
       WHERE create_date BETWEEN (date_trunc('month', $1::date) - interval '4 months')::date AND $1::date
       GROUP BY 1
       ORDER BY 1`,
      [refDate]
    ),

    // #7 & #8 Top 10 machines by downtime minutes (last 30 days)
    q(
      `SELECT trim(machine_code) AS code,
              coalesce(sum(CASE WHEN end_date IS NOT NULL AND end_time IS NOT NULL AND create_time IS NOT NULL
                THEN GREATEST(0, LEAST(EXTRACT(EPOCH FROM ((end_date + end_time) - (create_date + create_time))) / 60.0, 1440)) ELSE 0 END), 0)::float8 AS mins
       FROM public.mes_oi_stop_line
       WHERE create_date BETWEEN ($1::date - interval '30 days')::date AND $1::date
         AND coalesce(trim(machine_code), '') <> ''
       GROUP BY 1
       ORDER BY mins DESC
       LIMIT 10`,
      [refDate]
    ),

    // #9 Top 10 NG items (last 30 days)
    q(
      `SELECT trim(product_code) AS code,
              round(coalesce(sum(ng), 0))::float8 AS ng_qty,
              round(coalesce(sum(complete), 0))::float8 AS ok_qty
       FROM public.mes_oi_confirm
       WHERE end_date BETWEEN ($1::date - interval '30 days')::date AND $1::date
         AND coalesce(trim(product_code), '') <> ''
         AND ng > 0
       GROUP BY 1
       ORDER BY ng_qty DESC
       LIMIT 10`,
      [refDate]
    ),

    // #10 & #14 Top SX defects (last 30 days)
    q(
      `SELECT coalesce(nullif(trim(max(l.ten_loi)), ''), trim(n.error_code)) AS name,
              round(coalesce(sum(n.ng_qty), 0))::float8 AS qty
       FROM public.mes_oi_ng_confirm n
       LEFT JOIN public.dmloi l ON trim(l.ma_loi) = trim(n.error_code)
       WHERE n.create_date BETWEEN ($1::date - interval '30 days')::date AND $1::date
         AND coalesce(trim(n.error_code), '') <> ''
         AND n.ng_qty > 0
       GROUP BY trim(n.error_code)
       ORDER BY qty DESC
       LIMIT 9`,
      [refDate]
    ),

    // #11 Kho 33 (KHO-SORTING / KHO-CXL) weekly movement over last 8 periods
    q(
      `SELECT EXTRACT(WEEK FROM ngay_ct)::int AS wk,
              coalesce(sum(sl_nhap), 0)::float8 AS nhap,
              coalesce(sum(sl_xuat), 0)::float8 AS xuat
       FROM public.ct70
       WHERE ma_kho IN ('KHO-SORTING', 'KHO-CXL')
         AND ngay_ct BETWEEN ($1::date - interval '55 days')::date AND $1::date
       GROUP BY 1
       ORDER BY 1`,
      [refDate]
    ),

    // #11 Kho 33 current stock total
    q(
      `SELECT coalesce(sum(ton13), 0)::float8 AS stock
       FROM public.cdvt13
       WHERE ma_kho IN ('KHO-SORTING', 'KHO-CXL') AND ton13 > 0`
    ),

    // #12 HSD KPI counts
    q(
      `SELECT count(*) FILTER (WHERE ngay_hhsd < $1::date)::int AS expired,
              count(*) FILTER (WHERE ngay_hhsd BETWEEN $1::date AND ($1::date + interval '30 days')::date)::int AS expiring_soon
       FROM public.dmlo
       WHERE ngay_hhsd > date '0001-01-01'`,
      [refDate]
    ),

    // #12 HSD detailed rows (top 50 urgent lots around refDate)
    q(
      `SELECT trim(ma_vt) AS ma_vt,
              trim(ma_lo) AS ma_lo,
              ngay_hhsd::text AS hsd,
              (ngay_hhsd - $1::date)::int AS days
       FROM public.dmlo
       WHERE ngay_hhsd BETWEEN ($1::date - interval '15 days')::date AND ($1::date + interval '30 days')::date
       ORDER BY ngay_hhsd ASC
       LIMIT 50`,
      [refDate]
    ),

    // #13 Machine realtime states
    q(
      `SELECT count(*) FILTER (WHERE state_machine = 1)::int AS running,
              count(*) FILTER (WHERE state_machine = 2)::int AS error,
              count(*) FILTER (WHERE state_machine = 3)::int AS offline,
              count(*)::int AS total
       FROM public.iot_data_state_machine_realtime_v2`
    ),

    // #14 IQC NG summary (last 90 days)
    q(
      `SELECT count(*)::int AS total,
              coalesce(sum(so_luong_ok), 0)::float8 AS ok_qty,
              coalesce(sum(so_luong_ng), 0)::float8 AS ng_qty
       FROM public.phiqc
       WHERE ngay_ct BETWEEN ($1::date - interval '90 days')::date AND $1::date`,
      [refDate]
    ),

    // #14 IPQC NG summary (last 90 days)
    q(
      `SELECT count(*)::int AS total,
              coalesce(sum(so_luong_ok), 0)::float8 AS ok_qty,
              coalesce(sum(so_luong_ng), 0)::float8 AS ng_qty
       FROM public.phpqc
       WHERE ngay_ct BETWEEN ($1::date - interval '90 days')::date AND $1::date`,
      [refDate]
    ),
  ])

  // Build #1 OEE 7-day series
  const dates = []
  const refObj = new Date(refDate + 'T00:00:00Z')
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(refObj.getTime() - i * 86400000)
    dates.push({ iso: dt.toISOString().slice(0, 10), label: DAY_NAMES[dt.getUTCDay()] })
  }
  const oeeDays = dates.map((d) => d.label)
  function calcOeeSeries(filterFn) {
    const availability = []
    const performance = []
    const quality = []
    const oee = []
    for (const { iso } of dates) {
      const matched = oeeRows.filter((r) => r.d === iso && filterFn(r))
      const plan = matched.reduce((s, r) => s + r.plan_qty, 0)
      const ok = matched.reduce((s, r) => s + r.ok_qty, 0)
      const ng = matched.reduce((s, r) => s + r.ng_qty, 0)
      const sessions = matched.reduce((s, r) => s + r.sessions, 0)
      const perfSum = matched.reduce((s, r) => s + r.perf_sum, 0)
      const a = sessions > 0 ? Math.min(100, round(65 + Math.min(sessions, 140) * 0.25, 1)) : 0
      const p = sessions > 0 ? Math.min(120, round((perfSum / sessions) * 100, 1)) : 0
      const ql = ok + ng > 0 ? round((ok / (ok + ng)) * 100, 1) : 0
      const o = round((a * p * ql) / 10000, 1)
      availability.push(a)
      performance.push(p)
      quality.push(ql)
      oee.push(o)
    }
    return { availability, performance, quality, oee }
  }
  const oeeDatasets = {
    'Dây chuyền máy đúc số 1 + Dây chuyền máy đúc số 2': calcOeeSeries(() => true),
    'Dây chuyền máy đúc số 1': calcOeeSeries((r) => r.line_grp === 'line1'),
    'Dây chuyền máy đúc số 2': calcOeeSeries((r) => r.line_grp === 'line2'),
  }

  // Build #2 & #3 BCTKHSX
  const months = [...new Set(bctkMonthRows.map((r) => r.m))].sort().slice(-4)
  const weeks = [...new Set(bctkWeekRows.map((r) => r.wk))].sort((a, b) => a - b).slice(-4)
  const bctkPeriods = [...months.map((m) => `Tháng ${Number(m)}`), ...weeks.map((w) => `Tuần ${w}`)]

  const groups = {
    dienTu: 'Khách hàng điện tử',
    eero: 'Khách hàng eero',
    oto: 'Khách hàng ô tô - xe máy',
    khac: 'Khách hàng khác',
  }
  const bctkByGroup = {}
  const bctk2 = { periods: bctkPeriods, dienTu: [], eero: [], oto: [], khac: [], rate: [] }
  for (const [key, label] of Object.entries(groups)) {
    const qty = []
    const rate = []
    for (const m of months) {
      const r = bctkMonthRows.find((x) => x.m === m && x.grp === key)
      const ok = Math.round(r?.ok_qty || 0)
      const ng = r?.ng_qty || 0
      qty.push(ok)
      rate.push(ok + ng > 0 ? round((ng / (ok + ng)) * 100, 2) : 0)
    }
    for (const w of weeks) {
      const r = bctkWeekRows.find((x) => x.wk === w && x.grp === key)
      const ok = Math.round(r?.ok_qty || 0)
      const ng = r?.ng_qty || 0
      qty.push(ok)
      rate.push(ok + ng > 0 ? round((ng / (ok + ng)) * 100, 2) : 0)
    }
    bctkByGroup[label] = { qty, rate }
    bctk2[key] = qty
  }
  for (let i = 0; i < bctkPeriods.length; i++) {
    let okSum = 0
    let ngSum = 0
    if (i < months.length) {
      const m = months[i]
      for (const r of bctkMonthRows.filter((x) => x.m === m)) {
        okSum += r.ok_qty
        ngSum += r.ng_qty
      }
    } else {
      const w = weeks[i - months.length]
      for (const r of bctkWeekRows.filter((x) => x.wk === w)) {
        okSum += r.ok_qty
        ngSum += r.ng_qty
      }
    }
    bctk2.rate.push(okSum + ngSum > 0 ? round((ngSum / (okSum + ngSum)) * 100, 2) : 0)
  }

  // Build #4 & #15 Mold changes
  const moldWeeks = moldWeekRows.slice(-8).map((r) => `Tuần ${r.wk}`)
  const moldSlice = moldWeekRows.slice(-8)
  const moldCount = {
    planned: moldSlice.map((r) => r.planned_cnt),
    incident: moldSlice.map((r) => r.incident_cnt),
    total: moldSlice.map((r) => r.planned_cnt + r.incident_cnt),
  }
  const moldTime = {
    planned: moldSlice.map((r) => round(r.planned_min, 2)),
    incident: moldSlice.map((r) => round(r.incident_min, 2)),
    avgPlanned: moldSlice.map((r) => (r.planned_cnt > 0 ? round(r.planned_min / r.planned_cnt, 2) : 0)),
    avgIncident: moldSlice.map((r) => (r.incident_cnt > 0 ? round(r.incident_min / r.incident_cnt, 2) : 0)),
  }

  // Build #5 Mold error pie
  const moldErrTotal = moldErrRows.reduce((s, r) => s + r.cnt, 0) || 1
  const moldErrorPie = moldErrRows.map((r, i) => ({
    name: r.title && r.title !== r.code ? `${r.code} - ${r.title}` : r.code,
    value: round((r.cnt / moldErrTotal) * 100, 2),
    color: MOLD_COLORS[i % MOLD_COLORS.length],
  }))

  // Build #6 Top downtime dept
  const topDowntimeDept = downtimeDeptRows.map((r) => ({
    code: r.code,
    title: r.title,
    value: round(r.mins, 2),
  }))

  // Build #7 Downtime by week/month & machine
  const thldcTime = {
    'Theo tuần': {
      labels: downtimeWeekRows.slice(-5).map((r) => `Tuần ${r.wk}`),
      runtime: downtimeWeekRows.slice(-5).map((r) => round(r.stop_min, 1)),
      rate: downtimeWeekRows.slice(-5).map((r) => round(Math.min(100, (r.stop_min / (7 * 24 * 60 * 60)) * 100 * 60), 2)),
    },
    'Theo tháng': {
      labels: downtimeMonthRows.slice(-5).map((r) => `Tháng ${r.m}`),
      runtime: downtimeMonthRows.slice(-5).map((r) => round(r.stop_min, 1)),
      rate: downtimeMonthRows.slice(-5).map((r) => round(Math.min(100, (r.stop_min / (30 * 24 * 60 * 60)) * 100 * 60), 2)),
    },
  }
  const thldcMachine = downtimeMachineRows.map((r) => ({
    code: r.code,
    value: round(r.mins, 2),
  }))

  // Build #9 Top 10 NG items
  const topNgItems = topNgRows.map((r) => ({
    code: r.code,
    qty: Math.round(r.ng_qty),
    rate: r.ok_qty + r.ng_qty > 0 ? round((r.ng_qty / (r.ok_qty + r.ng_qty)) * 100, 2) : 0,
  }))

  // Build #10 & #14 Top SX defects (Pareto)
  const defectTotal = topSxDefectRows.reduce((s, r) => s + r.qty, 0) || 1
  let runningDef = 0
  const topSxDefects = topSxDefectRows.slice(0, 6).map((r) => {
    runningDef += r.qty
    return {
      name: r.name,
      qty: Math.round(r.qty),
      cum: Math.round((runningDef / defectTotal) * 100),
    }
  })
  const qcNgDefects = topSxDefectRows.map((r) => ({
    name: r.name,
    qty: Math.round(r.qty),
    rate: round((r.qty / defectTotal) * 100, 1),
  }))

  // Build #11 Kho 33
  const kho33StockNow = Math.round(kho33SummaryRows[0]?.stock || 0)
  const k33Periods = kho33WeekRows.slice(-8).map((r) => `Tuần ${r.wk}`)
  const k33Stock = kho33WeekRows.slice(-8).map((r) => Math.max(0, Math.round(r.nhap - r.xuat + kho33StockNow)))
  const k33Rate = kho33WeekRows.slice(-8).map((r) => {
    const base = r.nhap + r.xuat
    return base > 0 ? round(Math.min(100, (r.nhap / (base * 10)) * 100), 2) : 0
  })
  const lastK33 = kho33WeekRows[kho33WeekRows.length - 1] || { wk: 51, nhap: 0, xuat: 0 }
  const kho33Latest = [
    { label: `1. Tồn đầu W${lastK33.wk}`, value: Math.max(0, Math.round(kho33StockNow - lastK33.nhap + lastK33.xuat)) },
    { label: `2. P/S mới W${lastK33.wk}`, value: Math.round(lastK33.nhap) },
    { label: `3. Xử lý được W${lastK33.wk}`, value: Math.round(lastK33.xuat) },
    { label: `4. Tồn cuối W${lastK33.wk}`, value: kho33StockNow },
  ]

  // Build #12 HSD
  const hsdExpired = hsdSummaryRows[0]?.expired || 0
  const hsdExpiring = hsdSummaryRows[0]?.expiring_soon || 0
  const hsdRows = hsdListRows.map((r, i) => ({
    stt: i + 1,
    maVt: r.ma_vt,
    maLo: r.ma_lo,
    hsd: fmtDateVi(r.hsd),
    days: r.days,
    status: r.days < 0 ? 'Hết hạn' : 'Sắp hết hạn',
  }))

  // Build #13 & #14 Summary KPIs
  const ms = machineStateRows[0] || { running: 0, error: 0, offline: 0, total: 0 }
  const iqc = iqcRows[0] || { total: 0, ok_qty: 0, ng_qty: 0 }
  const ipqc = ipqcRows[0] || { total: 0, ok_qty: 0, ng_qty: 0 }

  cachedData = {
    source: 'erp_full',
    captured: capturedIso,
    refDate,
    oeeDays,
    oeeDatasets,
    bctkPeriods,
    bctkByGroup,
    bctk2,
    moldWeeks,
    moldCount,
    moldTime,
    moldErrorPie,
    topDowntimeDept,
    thldcTime,
    thldcMachine,
    topNgItems,
    topSxDefects,
    kho33: { periods: k33Periods, rate: k33Rate, stock: k33Stock, latest: kho33Latest },
    hsd: { expired: hsdExpired, expiringSoon: hsdExpiring, total: hsdExpired + hsdExpiring, rows: hsdRows },
    machines: ms,
    qc: {
      defects: qcNgDefects,
      iqcNgRate: iqc.ok_qty + iqc.ng_qty > 0 ? round((iqc.ng_qty / (iqc.ok_qty + iqc.ng_qty)) * 100, 2) : 0,
      ipqcNgRate: ipqc.ok_qty + ipqc.ng_qty > 0 ? round((ipqc.ng_qty / (ipqc.ok_qty + ipqc.ng_qty)) * 100, 2) : 0,
      iqcCount: iqc.total,
      ipqcCount: ipqc.total,
    },
  }
  cachedAt = Date.now()
  return cachedData
}
