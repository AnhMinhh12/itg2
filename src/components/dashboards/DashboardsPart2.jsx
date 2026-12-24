import { useState, useMemo } from 'react'
import EChart from '../EChart'
import { useDashboardCharts } from './DashboardDataContext'
import {
  TimeRangePicker,
  VariableDropdown,
  DateFilterInput,
  HourFilterSelect,
  GrafanaCard,
} from '../GrafanaControls'
import {
  GF_PALETTE,
  fmtVi,
  TOP_DOWNTIME_DEPT,
  THLDC_TIME,
  THLDC_MACHINE,
  TOP_NG_ITEMS,
  TOP_SX_DEFECTS,
} from '../../data/dashboardData'

/* #6 Dashboard top lỗi dừng chuyền theo nhóm nguyên nhân dừng chuyền 1 */
export function DashboardTopLoiDCTheoNNNDC1() {
  const live = useDashboardCharts()
  const deptRows = live?.topDowntimeDept?.length ? live.topDowntimeDept : TOP_DOWNTIME_DEPT
  const option = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        textStyle: { fontSize: 12 },
        formatter: (p) =>
          `<b>${p[0].name}</b><br/>Tổng số phút dừng: <b>${fmtVi(p[0].value, 3)}</b> phút`,
      },
      grid: { top: 24, right: 20, bottom: 28, left: 68 },
      xAxis: {
        type: 'category',
        data: deptRows.map((d) => d.code),
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: '#464c54' },
      },
      yAxis: {
        type: 'value',
        name: 'Tổng số phút dừng (phút)',
        nameLocation: 'middle',
        nameGap: 50,
        nameTextStyle: { fontSize: 11.5, color: '#464c54' },
        min: 0,
        splitLine: { lineStyle: { color: '#eff1f3' } },
        axisLabel: { fontSize: 11, color: '#464c54', formatter: (v) => fmtVi(v) },
      },
      series: [
        {
          type: 'bar',
          barWidth: '64%',
          label: {
            show: true,
            position: 'top',
            fontSize: 10.5,
            color: '#464c54',
            formatter: (p) => fmtVi(p.value, 1),
          },
          data: deptRows.map((d, i) => ({
            value: d.value,
            itemStyle: { color: GF_PALETTE[i % GF_PALETTE.length] },
          })),
        },
      ],
    }),
    [deptRows]
  )

  return (
    <div className="pt-1">
      <div className="flex flex-wrap items-center mb-2">
        <VariableDropdown
          label="Nhóm nguyên nhân dừng chuyền 1"
          options={['Chọn giá trị', 'Kế hoạch (A)', 'Khuôn (C)', 'Máy ép (D)', 'Vật tư (K)']}
        />
        <DateFilterInput label="Từ ngày" defaultValue="22/08/2025" />
        <HourFilterSelect label="Từ giờ" defaultValue="00" />
        <DateFilterInput label="Đến ngày" defaultValue="22/08/2025" />
        <HourFilterSelect label="Đến giờ" defaultValue="23" />
      </div>
      <GrafanaCard title="Top lỗi dừng chuyền theo bộ phận" style={{ height: 340 }}>
        <EChart option={option} />
      </GrafanaCard>
    </div>
  )
}

/* #7 Dashboard tổng hợp lỗi dừng chuyền */
export function DashboardTHLDC() {
  const live = useDashboardCharts()
  const [mode, setMode] = useState('Theo tuần')
  const thTime = live?.thldcTime || THLDC_TIME
  const machRows = live?.thldcMachine?.length ? live.thldcMachine : THLDC_MACHINE
  const tData = thTime[mode] || thTime['Theo tuần']

  const timeOption = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { fontSize: 12 } },
      grid: { top: 24, right: 62, bottom: 28, left: 78 },
      xAxis: {
        type: 'category',
        data: tData.labels,
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: '#464c54' },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Tổng thời gian dừng (phút)',
          nameLocation: 'middle',
          nameGap: 58,
          nameTextStyle: { fontSize: 11, color: '#464c54' },
          min: 0,
          splitLine: { lineStyle: { color: '#eff1f3' } },
          axisLabel: { fontSize: 10.5, color: '#464c54', formatter: (v) => fmtVi(v) },
        },
        {
          type: 'value',
          name: 'Tỷ lệ (%)',
          nameLocation: 'middle',
          nameGap: 44,
          nameTextStyle: { fontSize: 11, color: '#464c54' },
          min: -2.5,
          max: 12.5,
          interval: 2.5,
          splitLine: { show: false },
          axisLabel: {
            fontSize: 10.5,
            color: '#464c54',
            formatter: (v) => (v === 0 ? '0%' : `${v.toFixed(2)}%`),
          },
        },
      ],
      series: [
        {
          name: 'Tổng thời gian vận hành',
          type: 'bar',
          barWidth: '58%',
          itemStyle: { color: '#4A76C5' },
          label: {
            show: true,
            position: 'top',
            fontSize: 10.5,
            color: '#464c54',
            formatter: (p) => fmtVi(p.value, mode === 'Theo tuần' ? 3 : 0),
          },
          data: tData.runtime,
        },
        {
          name: 'Tỷ lệ dừng (%)',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'circle',
          symbolSize: 5,
          itemStyle: { color: '#1F4E78' },
          lineStyle: { color: '#1F4E78', width: 2 },
          label: {
            show: true,
            position: 'top',
            fontSize: 10.5,
            color: '#464c54',
            formatter: (p) => (p.value === 0 ? '0%' : `${p.value.toFixed(2)}%`),
          },
          data: tData.rate,
        },
        {
          name: 'Mục tiêu dừng chạy máy',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'none',
          lineStyle: { color: '#EF843C', width: 2 },
          data: tData.labels.map(() => 0),
        },
      ],
    }),
    [tData, mode]
  )

  const machineOption = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        textStyle: { fontSize: 12 },
        formatter: (p) => `<b>${p[0].name}</b><br/>Tổng thời gian dừng: <b>${fmtVi(p[0].value, 3)}</b> phút`,
      },
      grid: { top: 24, right: 20, bottom: 28, left: 68 },
      xAxis: {
        type: 'category',
        data: machRows.map((d) => d.code),
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: '#464c54' },
      },
      yAxis: {
        type: 'value',
        name: 'Tổng thời gian dừng (phút)',
        nameLocation: 'middle',
        nameGap: 50,
        nameTextStyle: { fontSize: 11, color: '#464c54' },
        min: 0,
        splitLine: { lineStyle: { color: '#eff1f3' } },
        axisLabel: { fontSize: 10.5, color: '#464c54', formatter: (v) => fmtVi(v, 1) },
      },
      series: [
        {
          type: 'bar',
          barWidth: '64%',
          label: {
            show: true,
            position: 'top',
            fontSize: 10.5,
            color: '#464c54',
            formatter: (p) => fmtVi(p.value, 1),
          },
          data: machRows.map((d, i) => ({
            value: d.value,
            itemStyle: { color: GF_PALETTE[i % GF_PALETTE.length] },
          })),
        },
      ],
    }),
    [machRows]
  )

  return (
    <div>
      <TimeRangePicker defaultValue="5 phút trước" />
      <div className="flex flex-wrap items-center mb-2">
        <VariableDropdown
          label="Biểu đồ"
          options={Object.keys(THLDC_TIME)}
          value={mode}
          onChange={setMode}
        />
      </div>
      <div className="flex flex-col gap-2.5">
        <GrafanaCard title="Biểu đồ theo thời gian" style={{ height: 345 }}>
          <div className="h-full flex flex-col">
            <div className="flex-1 min-h-0">
              <EChart option={timeOption} />
            </div>
            <div className="px-3 pb-1 text-[11.5px] text-[#464c54] flex items-center gap-2">
              <span className="inline-block w-3 h-[3px] bg-[#EF843C]" />
              <span>Mục tiêu dừng chạy máy</span>
              <span className="text-[#7b8087] ml-2">Current:</span>
              <span className="font-medium">0%</span>
            </div>
          </div>
        </GrafanaCard>
        <GrafanaCard title="Biểu đồ theo máy" style={{ height: 345 }}>
          <EChart option={machineOption} />
        </GrafanaCard>
      </div>
    </div>
  )
}

/* #8 Dashboard top lỗi dừng chuyền theo dây chuyền (máy) */
export function DashboardTopLoiDCTheoNDC1() {
  const [group, setGroup] = useState('Chọn giá trị')
  const [line, setLine] = useState('Chọn giá trị')
  const hasFilter = group !== 'Chọn giá trị' || line !== 'Chọn giá trị'

  const option = useMemo(() => {
    if (!hasFilter) {
      // Exact empty Grafana Flot chart state (-1,0 to 1,0)
      return {
        grid: { top: 20, right: 20, bottom: 24, left: 68 },
        xAxis: {
          type: 'category',
          data: [],
          axisLine: { lineStyle: { color: '#e5e8ec' } },
          axisTick: { show: false },
        },
        yAxis: {
          type: 'value',
          name: 'Tổng số phút dừng (phút)',
          nameLocation: 'middle',
          nameGap: 50,
          nameTextStyle: { fontSize: 11, color: '#464c54' },
          min: -1,
          max: 1,
          interval: 0.5,
          splitLine: { lineStyle: { color: '#eff1f3' } },
          axisLabel: {
            fontSize: 10.5,
            color: '#464c54',
            formatter: (v) => v.toFixed(1).replace('.', ','),
          },
        },
        series: [],
      }
    }

    const sample = THLDC_MACHINE.slice(0, 6)
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { top: 20, right: 20, bottom: 28, left: 68 },
      xAxis: {
        type: 'category',
        data: sample.map((s) => s.code),
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        name: 'Tổng số phút dừng (phút)',
        nameLocation: 'middle',
        nameGap: 50,
        nameTextStyle: { fontSize: 11, color: '#464c54' },
        splitLine: { lineStyle: { color: '#eff1f3' } },
      },
      series: [
        {
          type: 'bar',
          barWidth: '56%',
          label: { show: true, position: 'top', fontSize: 10.5, formatter: (p) => fmtVi(p.value, 1) },
          data: sample.map((s, i) => ({
            value: s.value,
            itemStyle: { color: GF_PALETTE[i % GF_PALETTE.length] },
          })),
        },
      ],
    }
  }, [hasFilter])

  return (
    <div>
      <TimeRangePicker defaultValue="6 giờ trước" />
      <div className="flex flex-wrap items-center mb-2">
        <VariableDropdown
          label="Nhóm dây chuyền 3"
          options={['Chọn giá trị', 'Nhóm DUC-A', 'Nhóm DUC-B']}
          value={group}
          onChange={setGroup}
        />
        <VariableDropdown
          label="Mã dây chuyền"
          options={['Chọn giá trị', 'DUC-0078', 'DUC-0251', 'DUC-0267']}
          value={line}
          onChange={setLine}
        />
      </div>
      <GrafanaCard title="Top lỗi dừng chuyền theo máy" style={{ height: 300 }}>
        <EChart option={option} />
      </GrafanaCard>
    </div>
  )
}

/* #9 Dashboard tổng hợp top 10 mã hàng lỗi NG cao */
export function DashboardTLNGTHEOLSX() {
  const live = useDashboardCharts()
  const ngItems = live?.topNgItems?.length ? live.topNgItems : TOP_NG_ITEMS
  const option = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { fontSize: 12 } },
      grid: { top: 24, right: 56, bottom: 52, left: 60 },
      legend: {
        bottom: 4,
        left: 10,
        itemWidth: 12,
        itemHeight: 3,
        icon: 'rect',
        textStyle: { fontSize: 11.5, color: '#464c54' },
        data: ['Số lượng', 'Tỷ lệ NG'],
      },
      xAxis: {
        type: 'category',
        data: ngItems.map((d) => d.code),
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 10.5, color: '#464c54', interval: 0 },
      },
      yAxis: [
        {
          type: 'value',
          min: 0,
          splitLine: { lineStyle: { color: '#eff1f3' } },
          axisLabel: { fontSize: 11, color: '#464c54', formatter: (v) => fmtVi(v) },
        },
        {
          type: 'value',
          min: 0,
          splitLine: { show: false },
          axisLabel: {
            fontSize: 11,
            color: '#464c54',
            formatter: (v) => `${v.toFixed(2)}%`,
          },
        },
      ],
      series: [
        {
          name: 'Số lượng',
          type: 'bar',
          barWidth: '58%',
          itemStyle: { color: '#5794F2' },
          label: { show: true, position: 'top', fontSize: 10.5, color: '#464c54', formatter: (p) => fmtVi(p.value) },
          data: ngItems.map((d) => d.qty),
        },
        {
          name: 'Tỷ lệ NG',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'circle',
          symbolSize: 5,
          itemStyle: { color: '#9e9e9e' },
          lineStyle: { color: '#9e9e9e', width: 1.8 },
          label: {
            show: true,
            position: 'top',
            distance: 10,
            fontSize: 10,
            color: '#464c54',
            formatter: (p) => `${p.value.toFixed(2)}%`,
          },
          data: ngItems.map((d) => d.rate),
        },
      ],
    }),
    [ngItems]
  )

  return (
    <div>
      <TimeRangePicker defaultValue="5 phút trước" />
      <div className="flex flex-wrap items-center mb-2">
        <VariableDropdown
          label="Nhóm VT6"
          options={['Chọn nhóm vật tư', 'Nhựa kỹ thuật', 'Linh kiện cơ khí']}
        />
      </div>
      <GrafanaCard title="Tổng hợp top 10 mã hàng lỗi NG cao" style={{ height: 470 }}>
        <EChart option={option} />
      </GrafanaCard>
    </div>
  )
}

/* #10 Dashboard top 10 lỗi trong SX theo nhóm VT6 (Pareto) */
export function DashboardTopLoiSX() {
  const live = useDashboardCharts()
  const defects = live?.topSxDefects?.length ? live.topSxDefects : TOP_SX_DEFECTS
  const option = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { fontSize: 12 } },
      grid: { top: 24, right: 54, bottom: 30, left: 60 },
      xAxis: {
        type: 'category',
        data: defects.map((d) => d.name),
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: '#464c54' },
      },
      yAxis: [
        {
          type: 'value',
          min: 0,
          splitLine: { lineStyle: { color: '#eff1f3' } },
          axisLabel: { fontSize: 11, color: '#464c54', formatter: (v) => fmtVi(v) },
        },
        {
          type: 'value',
          min: 0,
          max: 110,
          interval: 20,
          splitLine: { show: false },
          axisLabel: {
            fontSize: 11,
            color: '#464c54',
            formatter: (v) => `${v}%`,
          },
        },
      ],
      series: [
        {
          name: 'Số lượng lỗi',
          type: 'bar',
          barWidth: '56%',
          itemStyle: { color: '#73BF69' },
          label: { show: true, position: 'top', fontSize: 11, color: '#464c54', formatter: (p) => fmtVi(p.value) },
          data: defects.map((d) => d.qty),
          z: 3,
        },
        {
          name: 'Tỷ lệ tích lũy',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'circle',
          symbolSize: 5,
          itemStyle: { color: '#EAB839' },
          lineStyle: { color: '#EAB839', width: 2 },
          areaStyle: { color: 'rgba(234, 184, 57, 0.12)' },
          label: {
            show: true,
            position: 'top',
            fontSize: 11,
            color: '#464c54',
            formatter: (p) => `${p.value}%`,
          },
          data: defects.map((d) => d.cum),
          z: 2,
        },
      ],
    }),
    [defects]
  )

  return (
    <div>
      <TimeRangePicker defaultValue="5 phút trước" />
      <div className="flex flex-wrap items-center mb-2">
        <VariableDropdown
          label="Nhóm VT6"
          options={['Chọn nhóm vật tư', 'Nhựa kỹ thuật', 'Linh kiện cơ khí']}
        />
        <VariableDropdown
          label="Mã VT"
          options={['Chọn vật tư', '68055705', 'H131-TBT-H612', 'RC6-3521-000']}
        />
      </div>
      <GrafanaCard title="Top 10 lỗi trong SX" style={{ height: 470 }}>
        <EChart option={option} />
      </GrafanaCard>
    </div>
  )
}
