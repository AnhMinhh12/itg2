import { useState, useMemo } from 'react'
import * as echarts from '../dashboardCharts'
import EChart from '../EChart'
import { useDashboardCharts } from './DashboardDataContext'
import {
  TimeRangePicker,
  VariableDropdown,
  GrafanaCard,
} from '../GrafanaControls'
import {
  fmtVi,
  OEE_DAYS,
  OEE_DATASETS,
  BCTKHSX_PERIODS,
  BCTKHSX_BY_GROUP,
  BCTKHSX2_DATA,
  MOLD_WEEKS,
  MOLD_COUNT,
  MOLD_TIME,
  MOLD_ERROR_PIE,
} from '../../data/dashboardData'

function buildOeeOption({
  days = OEE_DAYS,
  values,
  target,
  barName,
  targetName,
  yMax,
  yInterval,
  targetColor,
  areaColor,
}) {
  return {
    animationDuration: 350,
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      textStyle: { fontSize: 12 },
      formatter: (params) => {
        const label = params[0]?.axisValue ?? ''
        const lines = params.map(
          (p) => `${p.marker} ${p.seriesName}: <b>${p.value}%</b>`
        )
        return `<div><b>${label}</b><br/>${lines.join('<br/>')}</div>`
      },
    },
    grid: { top: 18, right: 12, bottom: 48, left: 46 },
    legend: {
      bottom: 4,
      left: 6,
      itemWidth: 12,
      itemHeight: 3,
      icon: 'rect',
      textStyle: { fontSize: 11, color: '#464c54' },
      data: [barName, targetName],
    },
    xAxis: {
      type: 'category',
      data: days,
      axisLine: { lineStyle: { color: '#e5e8ec' } },
      axisTick: { show: false },
      axisLabel: {
        fontSize: 10.5,
        color: '#464c54',
        interval: 0,
        width: 34,
        overflow: 'truncate',
      },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: yMax,
      interval: yInterval,
      splitLine: { lineStyle: { color: '#eff1f3' } },
      axisLabel: {
        fontSize: 10.5,
        color: '#464c54',
        formatter: (v) => (v === 0 ? '0%' : `${v.toFixed(1)}%`),
      },
    },
    series: [
      {
        name: barName,
        type: 'bar',
        barWidth: '38%',
        itemStyle: { color: '#5794F2' },
        data: values,
        z: 3,
      },
      {
        name: targetName,
        type: 'line',
        symbol: 'none',
        lineStyle: { color: targetColor, width: 1.5 },
        itemStyle: { color: targetColor },
        areaStyle: { color: areaColor },
        data: days.map(() => target),
        z: 2,
      },
    ],
  }
}

/* #1 Dashboard OEE */
export function DashboardOEE() {
  const live = useDashboardCharts()
  const [line, setLine] = useState(
    'Dây chuyền máy đúc số 1 + Dây chuyền máy đúc số 2'
  )
  const datasets = live?.oeeDatasets || OEE_DATASETS
  const days = live?.oeeDays || OEE_DAYS
  const data = datasets[line] || Object.values(datasets)[0]

  const opts = useMemo(
    () => ({
      a: buildOeeOption({
        days,
        values: data.availability,
        target: 90,
        barName: 'Availability %',
        targetName: 'Mục tiêu Avaible',
        yMax: 125,
        yInterval: 25,
        targetColor: '#EAB839',
        areaColor: 'rgba(234, 184, 57, 0.09)',
      }),
      p: buildOeeOption({
        days,
        values: data.performance,
        target: 96,
        barName: 'Performance %',
        targetName: 'Mục tiêu Performance',
        yMax: 200,
        yInterval: 50,
        targetColor: '#EAB839',
        areaColor: 'rgba(234, 184, 57, 0.09)',
      }),
      q: buildOeeOption({
        days,
        values: data.quality,
        target: 100,
        barName: 'Quality %',
        targetName: 'Mục tiêu Quality',
        yMax: 125,
        yInterval: 25,
        targetColor: '#EAB839',
        areaColor: 'rgba(234, 184, 57, 0.09)',
      }),
      oee: buildOeeOption({
        days,
        values: data.oee,
        target: 90,
        barName: 'OEE %',
        targetName: 'Mục tiêu OEE',
        yMax: 125,
        yInterval: 25,
        targetColor: '#FF9830',
        areaColor: 'rgba(255, 152, 48, 0.08)',
      }),
    }),
    [data, days]
  )

  return (
    <div>
      <TimeRangePicker defaultValue="7 ngày trước" />
      <div className="flex flex-wrap items-center mb-2">
        <VariableDropdown
          label="Mã dây chuyền"
          options={Object.keys(OEE_DATASETS)}
          value={line}
          onChange={setLine}
          maxWidth={210}
        />
        <VariableDropdown
          label="Mã nhóm dây chuyền cấp 1"
          options={['Chọn nhóm dây chuyền', 'Xưởng Đúc 1', 'Xưởng Đúc 2']}
        />
        <VariableDropdown
          label="Mã nhóm dây chuyền cấp 2"
          options={['Chọn nhóm dây chuyền', 'Tổ Máy Lớn', 'Tổ Máy Nhỏ']}
        />
        <VariableDropdown
          label="Mã nhóm dây chuyền cấp 3"
          options={['Chọn nhóm dây chuyền', 'Nhóm DUC-A', 'Nhóm DUC-B']}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2">
        <GrafanaCard title="A - Avaible" style={{ height: 320 }}>
          <EChart option={opts.a} />
        </GrafanaCard>
        <GrafanaCard title="P - Mục tiêu về hiệu năng suất" style={{ height: 320 }}>
          <EChart option={opts.p} />
        </GrafanaCard>
        <GrafanaCard title="Q - Hiếu suất chất lượng" style={{ height: 320 }}>
          <EChart option={opts.q} />
        </GrafanaCard>
        <GrafanaCard title="OEE" style={{ height: 320 }}>
          <EChart option={opts.oee} />
        </GrafanaCard>
      </div>
    </div>
  )
}

/* #2 Dashboard báo cáo tổng kết hàng sản xuất */
export function DashboardBCTKHSX() {
  const live = useDashboardCharts()
  const [group, setGroup] = useState('Khách hàng điện tử')
  const byGroup = live?.bctkByGroup || BCTKHSX_BY_GROUP
  const periods = live?.bctkPeriods || BCTKHSX_PERIODS
  const d = byGroup[group] || byGroup['Khách hàng điện tử']

  const option = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        textStyle: { fontSize: 12 },
      },
      grid: { top: 28, right: 62, bottom: 32, left: 78 },
      xAxis: {
        type: 'category',
        data: periods,
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: '#464c54' },
      },
      yAxis: [
        {
          type: 'value',
          min: 0,
          splitLine: { lineStyle: { color: '#eff1f3' } },
          axisLabel: {
            fontSize: 11,
            color: '#464c54',
            formatter: (v) => (v === 0 ? '0' : fmtVi(v)),
          },
        },
        {
          type: 'value',
          name: 'Tỷ lệ (%)',
          nameLocation: 'middle',
          nameGap: 44,
          nameTextStyle: { fontSize: 11.5, color: '#464c54' },
          min: 0,
          splitLine: { show: false },
          axisLabel: {
            fontSize: 11,
            color: '#464c54',
            formatter: (v) => (v === 0 ? '0%' : `${v.toFixed(2)}%`),
          },
        },
      ],
      series: [
        {
          name: 'Số lượng sản xuất',
          type: 'bar',
          barWidth: '68%',
          itemStyle: { color: '#4A76C5' },
          label: {
            show: true,
            position: 'top',
            fontSize: 11,
            color: '#464c54',
            formatter: (p) => fmtVi(p.value),
          },
          data: d.qty,
        },
        {
          name: 'Tỷ lệ (%)',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'circle',
          symbolSize: 5,
          itemStyle: { color: '#9e9e9e' },
          lineStyle: { color: '#a8a8a8', width: 1.8 },
          label: {
            show: true,
            position: 'top',
            distance: 4,
            fontSize: 11,
            color: '#464c54',
            formatter: (p) => `${p.value.toFixed(2)}%`,
          },
          data: d.rate,
        },
        {
          name: 'Mục tiêu',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'none',
          lineStyle: { color: '#EAB839', width: 2.5 },
          data: periods.map(() => 0),
        },
      ],
    }),
    [d, periods]
  )

  return (
    <div>
      <TimeRangePicker defaultValue="5 phút trước" />
      <div className="flex flex-wrap items-center mb-2">
        <VariableDropdown
          label="Nhóm KH2"
          options={Object.keys(BCTKHSX_BY_GROUP)}
          value={group}
          onChange={setGroup}
        />
        <VariableDropdown
          label="Nhóm VT6"
          options={['Chọn nhóm vật tư', 'Nhựa kỹ thuật', 'Linh kiện điện tử']}
        />
        <VariableDropdown
          label="Mã nhóm dây chuyền cấp 3"
          options={['Chọn nhóm dây chuyền', 'Nhóm DUC-A', 'Nhóm DUC-B']}
        />
      </div>
      <GrafanaCard title="Số lượng sản xuất" style={{ height: 470 }}>
        <div className="h-full flex flex-col">
          <div className="flex-1 min-h-0">
            <EChart option={option} />
          </div>
          <div className="px-3 pb-1 text-[11.5px] text-[#464c54] flex items-center gap-2">
            <span className="inline-block w-3 h-[3px] bg-[#EAB839]" />
            <span>Mục tiêu</span>
            <span className="text-[#7b8087] ml-2">Current:</span>
            <span className="font-medium">0%</span>
          </div>
        </div>
      </GrafanaCard>
    </div>
  )
}

/* #3 Dashboard tổng kết hàng sản xuất theo nhóm KH2 */
export function DashboardBCTKHSX2() {
  const live = useDashboardCharts()
  const b2 = live?.bctk2 || BCTKHSX2_DATA
  const option = useMemo(
    () => ({
      animationDuration: 350,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        textStyle: { fontSize: 12 },
      },
      grid: { top: 24, right: 62, bottom: 52, left: 78 },
      legend: {
        bottom: 2,
        left: 10,
        itemWidth: 12,
        itemHeight: 3,
        icon: 'rect',
        textStyle: { fontSize: 11.5, color: '#464c54' },
        data: [
          'Mục tiêu',
          'Khách hàng điện tử',
          'Khách hàng eero',
          'Khách hàng khác',
          'Khách hàng ô tô - xe máy',
        ],
      },
      xAxis: {
        type: 'category',
        data: b2.periods,
        axisLine: { lineStyle: { color: '#e5e8ec' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: '#464c54' },
      },
      yAxis: [
        {
          type: 'value',
          min: 0,
          splitLine: { lineStyle: { color: '#eff1f3' } },
          axisLabel: {
            fontSize: 11,
            color: '#464c54',
            formatter: (v) => (v === 0 ? '0' : fmtVi(v)),
          },
        },
        {
          type: 'value',
          name: 'Tỷ lệ (%)',
          nameLocation: 'middle',
          nameGap: 44,
          nameTextStyle: { fontSize: 11.5, color: '#464c54' },
          min: 0,
          splitLine: { show: false },
          axisLabel: {
            fontSize: 11,
            color: '#464c54',
            formatter: (v) => (v === 0 ? '0%' : `${v.toFixed(2)}%`),
          },
        },
      ],
      series: [
        {
          name: 'Khách hàng điện tử',
          type: 'bar',
          stack: 'total',
          barWidth: '66%',
          itemStyle: { color: '#73BF69' },
          label: {
            show: true,
            position: 'inside',
            fontSize: 10.5,
            color: '#2e2e2e',
            formatter: (p) => (p.value > 2500000 ? fmtVi(p.value) : ''),
          },
          data: b2.dienTu,
        },
        {
          name: 'Khách hàng eero',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#5794F2' },
          label: {
            show: true,
            position: 'inside',
            fontSize: 10,
            color: '#2e2e2e',
            formatter: (p) => (p.value > 3000000 ? fmtVi(p.value) : ''),
          },
          data: b2.eero,
        },
        {
          name: 'Khách hàng khác',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#EF843C' },
          data: b2.khac,
        },
        {
          name: 'Khách hàng ô tô - xe máy',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#9e9e9e' },
          label: {
            show: true,
            position: 'inside',
            fontSize: 10,
            color: '#2e2e2e',
            formatter: (p) => (p.value > 3000000 ? fmtVi(p.value) : ''),
          },
          data: b2.oto,
        },
        {
          name: 'Tỷ lệ (%)',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'circle',
          symbolSize: 5,
          itemStyle: { color: '#9e9e9e' },
          lineStyle: { color: '#a8a8a8', width: 1.8 },
          label: {
            show: true,
            position: 'top',
            fontSize: 11,
            color: '#464c54',
            formatter: (p) => `${p.value.toFixed(2)}%`,
          },
          data: b2.rate,
        },
        {
          name: 'Mục tiêu',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'none',
          lineStyle: { color: '#E24D42', width: 2.5 },
          data: b2.periods.map(() => 0),
        },
      ],
    }),
    [b2]
  )

  return (
    <div>
      <TimeRangePicker defaultValue="5 phút trước" />
      <div className="flex flex-wrap items-center mb-2">
        <VariableDropdown
          label="Nhóm VT6"
          options={['Chọn nhóm vật tư', 'Nhựa kỹ thuật', 'Linh kiện điện tử']}
        />
        <VariableDropdown
          label="Mã nhóm dây chuyền cấp 3"
          options={['Chọn nhóm dây chuyền', 'Nhóm DUC-A', 'Nhóm DUC-B']}
        />
      </div>
      <GrafanaCard title="Số lượng sản xuất" style={{ height: 470 }}>
        <EChart option={option} />
      </GrafanaCard>
    </div>
  )
}

export function buildMoldCountOption(compact = false, live = null) {
  const weeks = live?.moldWeeks?.length ? live.moldWeeks : MOLD_WEEKS
  const mc = live?.moldCount?.total?.length ? live.moldCount : MOLD_COUNT
  return {
    animationDuration: 350,
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { fontSize: 12 } },
    grid: compact
      ? { top: 24, right: 16, bottom: 52, left: 48 }
      : { top: 24, right: 240, bottom: 28, left: 52 },
    legend: compact
      ? {
          bottom: 2,
          left: 8,
          itemWidth: 12,
          itemHeight: 3,
          icon: 'rect',
          textStyle: { fontSize: 10.5, color: '#464c54' },
        }
      : {
          type: 'scroll',
          orient: 'vertical',
          right: 8,
          top: 26,
          itemWidth: 12,
          itemHeight: 3,
          icon: 'rect',
          textStyle: { fontSize: 11.5, color: '#464c54', width: 210, overflow: 'truncate' },
        },
    xAxis: {
      type: 'category',
      data: weeks,
      axisLine: { lineStyle: { color: '#e5e8ec' } },
      axisTick: { show: false },
      axisLabel: { fontSize: 11, color: '#464c54' },
    },
    yAxis: {
      type: 'value',
      min: 0,
      splitLine: { lineStyle: { color: '#eff1f3' } },
      axisLabel: { fontSize: 11, color: '#464c54', formatter: (v) => fmtVi(v) },
    },
    series: [
      {
        name: 'Số khuôn thay theo kế hoạch',
        type: 'bar',
        stack: 'mold',
        barWidth: '58%',
        itemStyle: { color: '#73BF69' },
        label: { show: true, position: 'inside', fontSize: 10.5, color: '#222' },
        data: mc.planned,
      },
      {
        name: 'Số khuôn sự cố phải hạ xuống lên lại',
        type: 'bar',
        stack: 'mold',
        itemStyle: { color: '#E24D42' },
        label: { show: true, position: 'inside', fontSize: 10, color: '#fff' },
        data: mc.incident,
      },
      {
        name: 'Tổng số khuôn thay',
        type: 'line',
        symbol: 'circle',
        symbolSize: 5,
        itemStyle: { color: '#6D1F62' },
        lineStyle: { color: '#6D1F62', width: 2 },
        areaStyle: { color: 'rgba(109, 31, 98, 0.06)' },
        label: { show: true, position: 'top', fontSize: 10.5, color: '#464c54' },
        data: mc.total,
      },
    ],
  }
}

export function buildMoldTimeOption(yMax = null, yInterval = null, compact = false, live = null) {
  const weeks = live?.moldWeeks?.length ? live.moldWeeks : MOLD_WEEKS
  const mt = live?.moldTime?.planned?.length ? live.moldTime : MOLD_TIME
  return {
    animationDuration: 350,
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { fontSize: 12 } },
    grid: compact
      ? { top: 24, right: 16, bottom: 64, left: 56 }
      : { top: 24, right: 265, bottom: 28, left: 60 },
    legend: compact
      ? {
          bottom: 0,
          left: 8,
          itemWidth: 10,
          itemHeight: 3,
          icon: 'rect',
          textStyle: { fontSize: 10, color: '#464c54' },
        }
      : {
          type: 'scroll',
          orient: 'vertical',
          right: 8,
          top: 26,
          itemWidth: 12,
          itemHeight: 3,
          icon: 'rect',
          textStyle: { fontSize: 11, color: '#464c54', width: 235, overflow: 'break' },
        },
    xAxis: {
      type: 'category',
      data: weeks,
      axisLine: { lineStyle: { color: '#e5e8ec' } },
      axisTick: { show: false },
      axisLabel: { fontSize: 11, color: '#464c54' },
    },
    yAxis: {
      type: 'value',
      min: 0,
      splitLine: { lineStyle: { color: '#eff1f3' } },
      axisLabel: { fontSize: 11, color: '#464c54', formatter: (v) => fmtVi(v) },
    },
    series: [
      {
        name: 'Thời gian thay khuôn theo kế hoạch (phút)',
        type: 'bar',
        stack: 'time',
        barWidth: '58%',
        itemStyle: { color: '#73BF69' },
        label: {
          show: true,
          position: 'inside',
          fontSize: 9.5,
          color: '#222',
          formatter: (p) => fmtVi(p.value, 1),
        },
        data: mt.planned,
      },
      {
        name: 'Thời gian thay khuôn do sự cố máy (phút)',
        type: 'bar',
        stack: 'time',
        itemStyle: { color: '#E24D42' },
        label: {
          show: true,
          position: 'top',
          fontSize: 9.5,
          color: '#464c54',
          formatter: (p) => (p.value > 500 ? fmtVi(p.value, 1) : ''),
        },
        data: mt.incident,
      },
      {
        name: 'Thời gian thay khuôn trung bình do sự cố máy (phút)',
        type: 'line',
        symbol: 'circle',
        symbolSize: 4,
        itemStyle: { color: '#705DA0' },
        lineStyle: { color: '#705DA0', width: 2 },
        data: mt.avgIncident,
      },
      {
        name: 'Thời gian thay khuôn trung bình theo kế hoạch (phút)',
        type: 'line',
        symbol: 'circle',
        symbolSize: 4,
        itemStyle: { color: '#EAB839' },
        lineStyle: { color: '#EAB839', width: 2 },
        data: mt.avgPlanned,
      },
    ],
  }
}

/* #4 Dashboard tổng hợp số lần thay khuôn */
export function DashboardTHSLTK() {
  const live = useDashboardCharts()
  const countOpt = useMemo(() => buildMoldCountOption(false, live), [live])
  const timeOpt = useMemo(() => buildMoldTimeOption(null, null, false, live), [live])

  return (
    <div>
      <TimeRangePicker defaultValue="5 phút trước" />
      <div className="flex flex-col gap-2.5">
        <GrafanaCard title="Biểu đồ tổng số khuôn thay" style={{ height: 420 }}>
          <EChart option={countOpt} />
        </GrafanaCard>
        <GrafanaCard title="Thời gian khi thay khuôn" style={{ height: 420 }}>
          <EChart option={timeOpt} />
        </GrafanaCard>
      </div>
    </div>
  )
}

/* #5 Dashboard tỷ lệ lỗi khi thay khuôn */
export function DashboardTLLKTK() {
  const live = useDashboardCharts()
  const pieItems = live?.moldErrorPie?.length ? live.moldErrorPie : MOLD_ERROR_PIE
  const option = useMemo(() => {
    const shadedData = pieItems.map((item) => ({
      name: item.name,
      value: item.value,
      itemStyle: {
        borderColor: '#ffffff',
        borderWidth: 1.5,
        color: new echarts.graphic.RadialGradient(0.5, 0.5, 0.85, [
          { offset: 0, color: `${item.color}cc` },
          { offset: 1, color: item.color },
        ]),
      },
    }))

    return {
      animationDuration: 400,
      tooltip: {
        trigger: 'item',
        textStyle: { fontSize: 12 },
        formatter: (p) => `${p.marker} ${p.name}<br/><b>${p.value.toFixed(2)}%</b>`,
      },
      legend: {
        type: 'scroll',
        orient: 'vertical',
        right: 16,
        top: 'middle',
        itemWidth: 12,
        itemHeight: 4,
        icon: 'rect',
        itemGap: 7,
        textStyle: { fontSize: 11.5, color: '#464c54', width: 410, overflow: 'truncate' },
      },
      series: [
        {
          name: 'Các lỗi khi thay khuôn',
          type: 'pie',
          radius: '78%',
          center: ['33%', '50%'],
          startAngle: 90,
          clockwise: true,
          label: {
            show: true,
            position: 'inside',
            fontSize: 13,
            color: '#2d3136',
            formatter: (p) => (p.value >= 5 ? `${p.value.toFixed(2)}%` : ''),
          },
          labelLine: { show: false },
          data: shadedData,
        },
      ],
    }
  }, [pieItems])

  return (
    <div>
      <TimeRangePicker defaultValue="30 ngày trước" />
      <GrafanaCard title="Các lỗi khi thay khuôn" style={{ height: 470 }}>
        <EChart option={option} />
      </GrafanaCard>
    </div>
  )
}
