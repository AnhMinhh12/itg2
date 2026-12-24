import { useState, useMemo } from 'react'
import * as echarts from '../dashboardCharts'
import { ChevronDown, ChevronRight } from 'lucide-react'
import EChart from '../EChart'
import { useDashboardCharts } from './DashboardDataContext'
import {
  TimeRangePicker,
  VariableDropdown,
  GrafanaCard,
  NoDataCard,
  GrafanaGauge,
} from '../GrafanaControls'
import {
  GF_PALETTE,
  fmtVi,
  BCTKHSX_PERIODS,
  KHO33_RATE,
  KHO33_STOCK,
  KHO33_W50,
  HSD_ROWS,
  QC_NG_DEFECTS,
  TOP_SX_DEFECTS,
} from '../../data/dashboardData'
import { buildMoldCountOption, buildMoldTimeOption } from './DashboardsPart1'

/* #11 Dashboard tồn và tỷ lệ NG kho 33 */
export function DashboardTYLEKHO33() {
  const live = useDashboardCharts()
  const k33 = live?.kho33
  const periods = k33?.periods?.length ? k33.periods : BCTKHSX_PERIODS
  const rateArr = k33?.rate?.length ? k33.rate : KHO33_RATE
  const stockArr = k33?.stock?.length ? k33.stock : KHO33_STOCK
  const latestArr = k33?.latest?.length ? k33.latest : KHO33_W50

  const rateOpt = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { fontSize: 12 } },
      grid: { top: 24, right: 145, bottom: 26, left: 60 },
      legend: {
        orient: 'vertical',
        right: 12,
        top: 26,
        itemWidth: 12,
        itemHeight: 3,
        icon: 'rect',
        textStyle: { fontSize: 11.5, color: '#464c54' },
        data: ['Tỷ lệ NG kho 33', 'Mục tiêu'],
      },
      xAxis: {
        type: 'category',
        data: periods,
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: '#464c54' },
      },
      yAxis: {
        type: 'value',
        name: 'Tỷ lệ',
        nameLocation: 'middle',
        nameGap: 44,
        nameTextStyle: { fontSize: 11, color: '#464c54' },
        min: 0,
        splitLine: { lineStyle: { color: '#eff1f3' } },
        axisLabel: {
          fontSize: 10.5,
          color: '#464c54',
          formatter: (v) => (v === 0 ? '0%' : `${v.toFixed(2)}%`),
        },
      },
      series: [
        {
          name: 'Tỷ lệ NG kho 33',
          type: 'bar',
          barWidth: '58%',
          itemStyle: { color: '#5794F2' },
          label: {
            show: true,
            position: 'top',
            fontSize: 10.5,
            color: '#464c54',
            formatter: (p) => `${p.value.toFixed(2)}%`,
          },
          data: rateArr,
        },
        {
          name: 'Mục tiêu',
          type: 'line',
          symbol: 'none',
          lineStyle: { color: '#8F3BB8', width: 2 },
          data: periods.map(() => 0),
        },
      ],
    }),
    [periods, rateArr]
  )

  const stockOpt = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { fontSize: 12 } },
      grid: { top: 24, right: 16, bottom: 26, left: 66 },
      xAxis: {
        type: 'category',
        data: periods,
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 10.5, color: '#464c54' },
      },
      yAxis: {
        type: 'value',
        name: 'Số lượng',
        nameLocation: 'middle',
        nameGap: 50,
        nameTextStyle: { fontSize: 11, color: '#464c54' },
        min: 0,
        splitLine: { lineStyle: { color: '#eff1f3' } },
        axisLabel: { fontSize: 10.5, color: '#464c54', formatter: (v) => fmtVi(v) },
      },
      series: [
        {
          type: 'bar',
          barWidth: '62%',
          label: {
            show: true,
            position: 'top',
            fontSize: 10.5,
            color: '#464c54',
            formatter: (p) => fmtVi(p.value),
          },
          data: stockArr.map((v, i) => ({
            value: v,
            itemStyle: { color: GF_PALETTE[i % GF_PALETTE.length] },
          })),
        },
      ],
    }),
    [periods, stockArr]
  )

  const w50Opt = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { fontSize: 12 } },
      grid: { top: 24, right: 16, bottom: 26, left: 66 },
      xAxis: {
        type: 'category',
        data: latestArr.map((d) => d.label),
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 10.5, color: '#464c54' },
      },
      yAxis: {
        type: 'value',
        name: 'Số lượng',
        nameLocation: 'middle',
        nameGap: 50,
        nameTextStyle: { fontSize: 11, color: '#464c54' },
        min: 0,
        splitLine: { lineStyle: { color: '#eff1f3' } },
        axisLabel: { fontSize: 10.5, color: '#464c54', formatter: (v) => fmtVi(v) },
      },
      series: [
        {
          type: 'bar',
          barWidth: '58%',
          label: {
            show: true,
            position: 'top',
            fontSize: 10.5,
            color: '#464c54',
            formatter: (p) => fmtVi(p.value),
          },
          data: latestArr.map((d, i) => ({
            value: d.value,
            itemStyle: { color: GF_PALETTE[i % GF_PALETTE.length] },
          })),
        },
      ],
    }),
    [latestArr]
  )

  return (
    <div>
      <TimeRangePicker defaultValue="5 phút trước" />
      <div className="flex flex-wrap items-center mb-2">
        <VariableDropdown
          label="Mã kho"
          options={[
            'KHO-CXL - Kho Sorting (33) Mới',
            'KHO-NG - Kho Hàng Lỗi',
            'KHO-TP - Kho Thành Phẩm',
          ]}
          maxWidth={260}
        />
      </div>
      <div className="flex flex-col gap-2.5">
        <GrafanaCard title="Tỷ lệ NG kho 33" style={{ height: 310 }}>
          <EChart option={rateOpt} />
        </GrafanaCard>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
          <GrafanaCard title="Chi tiết tồn kho 33" style={{ height: 310 }}>
            <EChart option={stockOpt} />
          </GrafanaCard>
          <GrafanaCard title="Chi tiết tồn kho 33" style={{ height: 310 }}>
            <EChart option={w50Opt} />
          </GrafanaCard>
        </div>
      </div>
    </div>
  )
}

/* #12 Dashboard Cảnh báo hạn sử dụng */
export function DashboardHSD() {
  const live = useDashboardCharts()
  const [sortKey, setSortKey] = useState('stt')
  const [sortAsc, setSortAsc] = useState(true)
  const hsdRows = live?.hsd?.rows?.length ? live.hsd.rows : HSD_ROWS
  const expiringCount = live?.hsd ? live.hsd.expiringSoon : 230
  const expiredCount = live?.hsd ? live.hsd.expired : 83
  const totalCount = live?.hsd ? live.hsd.total : 313

  const sortedRows = useMemo(() => {
    const copy = [...hsdRows]
    copy.sort((a, b) => {
      const va = a[sortKey]
      const vb = b[sortKey]
      if (typeof va === 'number' && typeof vb === 'number') {
        return sortAsc ? va - vb : vb - va
      }
      return sortAsc
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va))
    })
    return copy
  }, [hsdRows, sortKey, sortAsc])

  const handleSort = (key) => {
    if (sortKey === key) setSortAsc((s) => !s)
    else {
      setSortKey(key)
      setSortAsc(true)
    }
  }

  return (
    <div>
      <TimeRangePicker defaultValue="Năm nay" />
      {/* 3 KPI cards spanning ~86% width on desktop to match original screenshot */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-2.5 lg:w-[87%]">
        <GrafanaCard title="Số mã sắp hết hạn sử dụng" style={{ height: 84 }}>
          <div className="h-full flex items-center justify-center text-[28px] font-medium text-[#e6c200]">
            {fmtVi(expiringCount)}
          </div>
        </GrafanaCard>
        <GrafanaCard title="Số mã hết hạn sử dụng" style={{ height: 84 }}>
          <div className="h-full flex items-center justify-center text-[28px] font-medium text-[#c4162a]">
            {fmtVi(expiredCount)}
          </div>
        </GrafanaCard>
        <GrafanaCard title="Tổng số lô cảnh báo hạn sử dụng" style={{ height: 84 }}>
          <div className="h-full flex items-center justify-center text-[28px] font-medium text-[#37872d]">
            {fmtVi(totalCount)}
          </div>
        </GrafanaCard>
      </div>

      <GrafanaCard
        title="Cảnh báo hạn sử dụng"
        bodyClassName="p-0"
        style={{ height: 470 }}
      >
        <div className="h-full overflow-auto gf-scroll">
          <table className="w-full border-collapse text-[13px] text-[#393939]">
            <thead className="sticky top-0 z-10 bg-[#eef4fa]">
              <tr className="border-y border-[#dce1e6] text-[#33a2e5] font-medium">
                <th
                  onClick={() => handleSort('stt')}
                  className="py-2 px-3 text-center w-20 cursor-pointer border-r border-[#e5e9ee] select-none hover:bg-[#e3eef8]"
                >
                  STT
                </th>
                <th
                  onClick={() => handleSort('maVt')}
                  className="py-2 px-3 text-right cursor-pointer border-r border-[#e5e9ee] select-none hover:bg-[#e3eef8]"
                >
                  Mã vật tư
                </th>
                <th
                  onClick={() => handleSort('maLo')}
                  className="py-2 px-3 text-left cursor-pointer border-r border-[#e5e9ee] select-none hover:bg-[#e3eef8]"
                >
                  Mã lô
                </th>
                <th
                  onClick={() => handleSort('hsd')}
                  className="py-2 px-3 text-left w-44 cursor-pointer border-r border-[#e5e9ee] select-none hover:bg-[#e3eef8]"
                >
                  Hạn sử dụng
                </th>
                <th
                  onClick={() => handleSort('days')}
                  className="py-2 px-3 text-center w-36 cursor-pointer border-r border-[#e5e9ee] select-none hover:bg-[#e3eef8]"
                >
                  Số ngày còn hạn
                </th>
                <th
                  onClick={() => handleSort('status')}
                  className="py-2 px-3 text-left w-60 cursor-pointer select-none hover:bg-[#e3eef8]"
                >
                  Cảnh báo hạn sử dụng
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => {
                const expired = row.status === 'Hết hạn'
                return (
                  <tr
                    key={`${row.stt}-${row.maLo}`}
                    className="border-b border-[#e5e8ec] hover:bg-[#f7f9fb]"
                  >
                    <td className="py-2 px-3 text-center border-r border-[#eef0f2]">
                      {row.stt}
                    </td>
                    <td className="py-2 px-3 text-right border-r border-[#eef0f2]">
                      {row.maVt}
                    </td>
                    <td className="py-2 px-3 text-left border-r border-[#eef0f2]">
                      {row.maLo}
                    </td>
                    <td className="py-2 px-3 text-left border-r border-[#eef0f2]">
                      {row.hsd}
                    </td>
                    <td className="py-2 px-3 text-center border-r border-[#eef0f2]">
                      {row.days}
                    </td>
                    <td
                      className={`py-2 px-3 text-left font-normal ${
                        expired
                          ? 'bg-[#b80000] text-white'
                          : 'bg-[#e8c530] text-[#222222]'
                      }`}
                    >
                      {row.status}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </GrafanaCard>
    </div>
  )
}

/* #13 Dashboard chung toàn nhà máy cho sản xuất */
export function DashboardNhaMay() {
  const [rowOpen, setRowOpen] = useState(true)

  const machineWorkerOpt = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { fontSize: 12 } },
      grid: { top: 20, right: 20, bottom: 26, left: 40 },
      xAxis: {
        type: 'category',
        data: ['2026-12-17'],
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: '#464c54' },
      },
      yAxis: {
        type: 'value',
        min: 80,
        max: 120,
        interval: 10,
        splitLine: { lineStyle: { color: '#eff1f3' } },
        axisLabel: { fontSize: 10.5, color: '#464c54' },
      },
      series: [
        {
          name: 'Số lượng máy',
          type: 'bar',
          barWidth: '18%',
          barGap: '0%',
          itemStyle: { color: '#0f5c7a' },
          label: { show: true, position: 'top', fontSize: 11, color: '#464c54' },
          data: [115],
        },
        {
          name: 'Công nhân vận hành',
          type: 'bar',
          barWidth: '18%',
          itemStyle: { color: '#e86f2c' },
          label: { show: true, position: 'top', fontSize: 11, color: '#464c54' },
          data: [83],
        },
      ],
    }),
    []
  )

  const feedbackPieOpt = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: {
        trigger: 'item',
        textStyle: { fontSize: 12 },
        formatter: (p) => `${p.marker} ${p.name}: <b>${p.value.toFixed(2)}%</b>`,
      },
      legend: {
        orient: 'vertical',
        right: 24,
        top: 28,
        itemWidth: 12,
        itemHeight: 4,
        icon: 'rect',
        textStyle: { fontSize: 12, color: '#464c54' },
        data: ['Đã xử lý', 'Chưa xử lý', 'Đang xử lý'],
      },
      series: [
        {
          type: 'pie',
          radius: '82%',
          center: ['42%', '52%'],
          startAngle: 90,
          label: {
            show: true,
            position: 'inside',
            fontSize: 15,
            color: '#2d3136',
            formatter: (p) => (p.value > 0 ? `${p.value.toFixed(2)}%` : ''),
          },
          labelLine: { show: false },
          data: [
            { name: 'Đã xử lý', value: 0, itemStyle: { color: '#EAB839' } },
            { name: 'Chưa xử lý', value: 0, itemStyle: { color: '#6ED0E0' } },
            {
              name: 'Đang xử lý',
              value: 100,
              itemStyle: {
                borderColor: '#ffffff',
                borderWidth: 2,
                color: new echarts.graphic.RadialGradient(0.5, 0.5, 0.85, [
                  { offset: 0, color: '#f9c79b' },
                  { offset: 1, color: '#ef8444' },
                ]),
              },
            },
          ],
        },
      ],
    }),
    []
  )

  return (
    <div>
      <TimeRangePicker defaultValue="6 giờ trước" />
      <button
        type="button"
        onClick={() => setRowOpen((o) => !o)}
        className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#464c54] mb-2 cursor-pointer bg-transparent border-0 p-0"
      >
        {rowOpen ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
        <span>Row title</span>
      </button>

      {rowOpen && (
        <div className="flex flex-col gap-2.5">
          {/* Top 50/50 split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-3 gap-2">
                <GrafanaCard title="Total Good Units" style={{ height: 155 }}>
                  <div className="h-full flex items-center justify-center text-[34px] font-medium text-[#56a64b]">
                    78.375
                  </div>
                </GrafanaCard>
                <GrafanaCard title="Total Defect" style={{ height: 155 }}>
                  <div className="h-full flex items-center justify-center text-[34px] font-medium text-[#c4162a]">
                    23
                  </div>
                </GrafanaCard>
                <GrafanaCard title="Total Defect Rate" style={{ height: 155 }}>
                  <div className="h-full flex items-center justify-center text-[32px] font-medium text-[#c4162a]">
                    0.0293<span className="text-[20px] ml-0.5">%</span>
                  </div>
                </GrafanaCard>
              </div>
              <GrafanaCard
                title="Biểu đồ SL máy và công nhân vận hành"
                style={{ height: 225 }}
              >
                <EChart option={machineWorkerOpt} />
              </GrafanaCard>
            </div>

            <GrafanaCard
              title="Phiếu theo dõi thông tin phản hồi chất lượng khách hàng"
              style={{ height: 390 }}
            >
              <EChart option={feedbackPieOpt} />
            </GrafanaCard>
          </div>

          {/* Middle row: 4 Gauges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            <GrafanaGauge
              title="OEE (%)"
              value={17.5}
              displayText="17.5%"
              color="#d4a000"
              thresholdSegments={[
                [0.2, '#d4a000'],
                [0.85, '#e0b400'],
                [1, '#d4a000'],
              ]}
            />
            <GrafanaGauge
              title="Availability (%)"
              value={16.0}
              displayText="16.0%"
              color="#4ea83b"
              thresholdSegments={[
                [0.8, '#4ea83b'],
                [1, '#e02f44'],
              ]}
            />
            <GrafanaGauge
              title="Performance (%)"
              value={100}
              displayText="112%"
              color="#d4a000"
              thresholdSegments={[[1, '#d4a000']]}
            />
            <GrafanaGauge
              title="Quality (%)"
              value={93.8}
              displayText="93.8%"
              color="#e02f44"
              thresholdSegments={[
                [0.6, '#4ea83b'],
                [0.85, '#e0b400'],
                [1, '#e02f44'],
              ]}
            />
          </div>

          {/* Bottom row: 2 No data cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
            <NoDataCard title="Top máy bị dừng chuyền nhiều nhất" height={240} />
            <NoDataCard
              title="Top lỗi dừng chuyền theo mã bộ phận của nguyên nhân dừng chuyền"
              height={240}
              errorBadge
            />
          </div>
        </div>
      )}
    </div>
  )
}

/* #14 Dashboard chung toàn nhà máy cho QC */
export function DashboardNhaMayQC() {
  const live = useDashboardCharts()
  const qcDefects = live?.qc?.defects?.length ? live.qc.defects : QC_NG_DEFECTS
  const ngOpt = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { fontSize: 12 } },
      grid: { top: 24, right: 48, bottom: 28, left: 60 },
      xAxis: {
        type: 'category',
        data: qcDefects.map((d) => d.name),
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 10, color: '#464c54', interval: 0 },
      },
      yAxis: [
        {
          type: 'value',
          min: 0,
          splitLine: { lineStyle: { color: '#eff1f3' } },
          axisLabel: { fontSize: 10.5, color: '#464c54', formatter: (v) => fmtVi(v) },
        },
        {
          type: 'value',
          min: 0,
          max: 100,
          interval: 20,
          splitLine: { show: false },
          axisLabel: { fontSize: 10.5, color: '#464c54', formatter: (v) => `${v}%` },
        },
      ],
      series: [
        {
          name: 'Số lượng NG',
          type: 'bar',
          barWidth: '58%',
          itemStyle: { color: '#0f7a8a' },
          label: {
            show: true,
            position: 'top',
            fontSize: 10,
            color: '#464c54',
            formatter: (p) => fmtVi(p.value),
          },
          data: qcDefects.map((d) => d.qty),
        },
        {
          name: 'Tỷ lệ (%)',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'circle',
          symbolSize: 4,
          itemStyle: { color: '#2b6e2f' },
          lineStyle: { color: '#2b6e2f', width: 1.8 },
          label: {
            show: true,
            position: 'top',
            fontSize: 9.5,
            color: '#2b6e2f',
            formatter: (p) => `${p.value}%`,
          },
          data: qcDefects.map((d) => d.rate),
        },
      ],
    }),
    [qcDefects]
  )

  const qcPieOpt = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: {
        trigger: 'item',
        textStyle: { fontSize: 12 },
        formatter: (p) => `${p.marker} ${p.name}: <b>${p.value.toFixed(2)}%</b>`,
      },
      legend: {
        orient: 'vertical',
        right: 20,
        top: 24,
        itemWidth: 12,
        itemHeight: 4,
        icon: 'rect',
        textStyle: { fontSize: 12, color: '#464c54' },
        data: ['Đã xử lý', 'Chưa xử lý', 'Đang xử lý'],
      },
      series: [
        {
          type: 'pie',
          radius: '78%',
          center: ['40%', '52%'],
          startAngle: 90,
          label: {
            show: true,
            position: 'inside',
            fontSize: 13,
            color: '#2d3136',
            formatter: (p) => (p.value > 0 ? `${p.value.toFixed(2)}%` : ''),
          },
          labelLine: { show: false },
          data: [
            { name: 'Đã xử lý', value: 0, itemStyle: { color: '#6ED0E0' } },
            {
              name: 'Chưa xử lý',
              value: 82.61,
              itemStyle: {
                borderColor: '#ffffff',
                borderWidth: 1.5,
                color: new echarts.graphic.RadialGradient(0.5, 0.5, 0.85, [
                  { offset: 0, color: '#f9c79b' },
                  { offset: 1, color: '#ef8444' },
                ]),
              },
            },
            {
              name: 'Đang xử lý',
              value: 17.39,
              itemStyle: {
                borderColor: '#ffffff',
                borderWidth: 1.5,
                color: new echarts.graphic.RadialGradient(0.5, 0.5, 0.85, [
                  { offset: 0, color: '#a8de9e' },
                  { offset: 1, color: '#589c4b' },
                ]),
              },
            },
          ],
        },
      ],
    }),
    []
  )

  const dates = ['2025-08-05', '2025-08-06', '2025-08-07', '2025-08-08', '2025-08-09']

  const iqcOpt = useMemo(
    () => ({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { top: 20, right: 20, bottom: 26, left: 36 },
      xAxis: { type: 'category', data: dates, axisLine: { lineStyle: { color: '#e5e8ec' } }, axisTick: { show: false } },
      yAxis: { type: 'value', min: 0, max: 2, interval: 1, splitLine: { lineStyle: { color: '#eff1f3' } } },
      series: [{ type: 'bar', barWidth: '52%', itemStyle: { color: '#73BF69' }, data: [1, 0, 0, 0, 0] }],
    }),
    []
  )

  const ipqcOpt = useMemo(
    () => ({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { top: 20, right: 20, bottom: 26, left: 36 },
      xAxis: { type: 'category', data: dates, axisLine: { lineStyle: { color: '#e5e8ec' } }, axisTick: { show: false } },
      yAxis: { type: 'value', min: 0, max: 3, interval: 1, splitLine: { lineStyle: { color: '#eff1f3' } } },
      series: [
        {
          type: 'bar',
          barWidth: '52%',
          data: [
            { value: 2, itemStyle: { color: '#73BF69' } },
            { value: 2, itemStyle: { color: '#EAB839' } },
            { value: 1, itemStyle: { color: '#6ED0E0' } },
            { value: 0, itemStyle: { color: '#EF843C' } },
            { value: 0, itemStyle: { color: '#E24D42' } },
          ],
        },
      ],
    }),
    []
  )

  return (
    <div>
      <TimeRangePicker defaultValue="2025-07-31 đến 2025-08-09" showArrows />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        <GrafanaCard title="Số lượng NG sản phẩm theo mã lỗi" style={{ height: 310 }}>
          <EChart option={ngOpt} />
        </GrafanaCard>
        <GrafanaCard title="Tình trạng sự vụ khoanh vùng" style={{ height: 310 }}>
          <EChart option={qcPieOpt} />
        </GrafanaCard>
        <GrafanaCard title="Số lượng phiếu IQC NG" style={{ height: 280 }}>
          <EChart option={iqcOpt} />
        </GrafanaCard>
        <GrafanaCard title="Số lượng phiếu IPQC đánh NG" style={{ height: 280 }}>
          <EChart option={ipqcOpt} />
        </GrafanaCard>
      </div>
    </div>
  )
}

/* #15 Dashboard SX – Quản lý trọng điểm */
export function DashboardQLTD() {
  const live = useDashboardCharts()
  const defects = live?.topSxDefects?.length ? live.topSxDefects : TOP_SX_DEFECTS
  const moldCountOpt = useMemo(() => buildMoldCountOption(true, live), [live])
  const moldTimeOpt = useMemo(() => buildMoldTimeOption(null, null, true, live), [live])

  const ngOrangeOpt = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { top: 24, right: 20, bottom: 28, left: 60 },
      xAxis: {
        type: 'category',
        data: defects.map((d) => d.name),
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 10.5, color: '#464c54' },
      },
      yAxis: {
        type: 'value',
        min: 0,
        splitLine: { lineStyle: { color: '#eff1f3' } },
        axisLabel: { fontSize: 10.5, color: '#464c54', formatter: (v) => fmtVi(v) },
      },
      series: [
        {
          type: 'bar',
          barWidth: '52%',
          itemStyle: { color: '#EF843C' },
          label: { show: true, position: 'top', fontSize: 10.5, color: '#464c54', formatter: (p) => fmtVi(p.value) },
          data: defects.map((d) => d.qty),
        },
      ],
    }),
    [defects]
  )

  const qcEmptyOpt = useMemo(
    () => ({
      grid: { top: 24, right: 20, bottom: 28, left: 40 },
      xAxis: {
        type: 'category',
        data: ['Số lượng', 'SL sorting OK', 'SL NG', 'Tồn'],
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: '#464c54' },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 1,
        interval: 1,
        splitLine: { lineStyle: { color: '#eff1f3' } },
      },
      series: [{ type: 'bar', data: [0, 0, 0, 0] }],
    }),
    []
  )

  return (
    <div>
      <TimeRangePicker defaultValue="6 giờ trước" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        <GrafanaCard title="Số lần thay khuôn" style={{ height: 350 }}>
          <EChart option={moldCountOpt} />
        </GrafanaCard>
        <GrafanaCard title="Số lượng NG sản phẩm theo mã lỗi" style={{ height: 350 }}>
          <EChart option={ngOrangeOpt} />
        </GrafanaCard>
        <GrafanaCard title="Thời gian thay khuôn" style={{ height: 350 }}>
          <EChart option={moldTimeOpt} />
        </GrafanaCard>
        <GrafanaCard title="Thông tin QC khoanh vùng" style={{ height: 350 }}>
          <EChart option={qcEmptyOpt} />
        </GrafanaCard>
      </div>
    </div>
  )
}
