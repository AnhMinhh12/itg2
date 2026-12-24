import { useState, useRef, useEffect } from 'react'
import {
  Clock,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ZoomOut,
  Calendar,
} from 'lucide-react'
import EChart from './EChart'

const DEFAULT_TIME_RANGES = [
  '5 phút trước',
  '15 phút trước',
  '1 giờ trước',
  '6 giờ trước',
  '12 giờ trước',
  '24 giờ trước',
  '7 ngày trước',
  '30 ngày trước',
  '90 ngày trước',
  'Năm nay',
]

function useOutsideClick(ref, handler) {
  useEffect(() => {
    const listener = (e) => {
      if (!ref.current || ref.current.contains(e.target)) return
      handler()
    }
    document.addEventListener('mousedown', listener)
    return () => document.removeEventListener('mousedown', listener)
  }, [ref, handler])
}

export function TimeRangePicker({
  defaultValue = '5 phút trước',
  showArrows = false,
  onChange,
}) {
  const [value, setValue] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useOutsideClick(ref, () => setOpen(false))

  const handleSelect = (opt) => {
    setValue(opt)
    setOpen(false)
    if (onChange) onChange(opt)
  }

  return (
    <div className="flex justify-end mb-2.5">
      <div className="relative inline-flex items-stretch" ref={ref}>
        {showArrows && (
          <button
            type="button"
            title="Khoảng thời gian trước"
            className="h-8 w-7 inline-flex items-center justify-center bg-white border border-[#c7d0d9] border-r-0 rounded-l-[2px] text-[#7b8087] hover:bg-[#f4f5f5] cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`h-8 px-2.5 inline-flex items-center gap-1.5 bg-white border border-[#c7d0d9] text-[#464c54] text-[13px] font-medium hover:bg-[#f4f5f5] cursor-pointer ${
            showArrows ? '' : 'rounded-l-[2px]'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-[#7b8087]" />
          <span>{value}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#7b8087] ml-0.5" />
        </button>
        {showArrows && (
          <button
            type="button"
            title="Khoảng thời gian sau"
            className="h-8 w-7 inline-flex items-center justify-center bg-white border border-[#c7d0d9] border-l-0 text-[#7b8087] hover:bg-[#f4f5f5] cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          title="Thu nhỏ khoảng thời gian"
          className="h-8 w-8 inline-flex items-center justify-center bg-white border border-[#c7d0d9] border-l-0 rounded-r-[2px] text-[#7b8087] hover:bg-[#f4f5f5] cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>

        {open && (
          <div className="absolute right-0 top-9 w-48 bg-white border border-[#c7d0d9] rounded-[2px] shadow-md z-50 py-1">
            {DEFAULT_TIME_RANGES.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleSelect(opt)}
                className={`w-full text-left px-3 py-1.5 text-[12.5px] hover:bg-[#eef4fa] cursor-pointer ${
                  value === opt
                    ? 'bg-[#e6f0f9] text-[#005e9c] font-semibold'
                    : 'text-[#464c54]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function VariableDropdown({
  label,
  options = [],
  defaultValue,
  value: controlledValue,
  onChange,
  maxWidth = 220,
}) {
  const [internal, setInternal] = useState(defaultValue ?? options[0] ?? '')
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useOutsideClick(ref, () => setOpen(false))

  const current = controlledValue !== undefined ? controlledValue : internal

  const handleSelect = (opt) => {
    setInternal(opt)
    setOpen(false)
    if (onChange) onChange(opt)
  }

  return (
    <div className="relative inline-flex items-stretch mr-2.5 mb-2" ref={ref}>
      <span className="h-8 px-2.5 inline-flex items-center bg-white border border-[#dce1e6] rounded-[3px] mr-1 text-[#33a2e5] text-[12px] font-medium whitespace-nowrap">
        {label}
      </span>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{ maxWidth }}
        className="h-8 px-2.5 inline-flex items-center justify-between gap-2 bg-white border border-[#dce1e6] rounded-[3px] text-[#464c54] text-[13px] hover:border-[#b7c2cc] cursor-pointer min-w-[120px]"
        title={current}
      >
        <span className="truncate">{current}</span>
        <ChevronDown className="w-3.5 h-3.5 text-[#7b8087] shrink-0" />
      </button>

      {open && options.length > 0 && (
        <div className="absolute right-0 top-9 min-w-[200px] max-w-[300px] max-h-60 overflow-y-auto gf-scroll bg-white border border-[#c7d0d9] rounded-[2px] shadow-md z-50 py-1">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleSelect(opt)}
              className={`w-full text-left px-3 py-1.5 text-[12.5px] hover:bg-[#eef4fa] cursor-pointer ${
                current === opt
                  ? 'bg-[#e6f0f9] text-[#005e9c] font-semibold'
                  : 'text-[#464c54]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function DateFilterInput({ label, defaultValue }) {
  const [val, setVal] = useState(defaultValue)
  const fieldId = `date-${label.replace(/\s+/g, '-').toLowerCase()}`
  return (
    <div className="inline-flex items-stretch mr-2.5 mb-2">
      <label
        htmlFor={fieldId}
        className="h-8 px-2.5 inline-flex items-center bg-white border border-[#dce1e6] rounded-[3px] mr-1 text-[#33a2e5] text-[12px] font-medium whitespace-nowrap"
      >
        {label}
      </label>
      <div className="inline-flex items-center h-8 bg-white border border-[#dce1e6] rounded-[3px] overflow-hidden">
        <input
          id={fieldId}
          name={fieldId}
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="w-[96px] h-full px-2 text-[13px] text-[#464c54] outline-none bg-transparent"
        />
        <span className="w-7 h-full inline-flex items-center justify-center border-l border-[#dce1e6] text-[#7b8087]">
          <Calendar className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  )
}

export function HourFilterSelect({ label, defaultValue = '00' }) {
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
  return (
    <VariableDropdown
      label={label}
      options={hours}
      defaultValue={defaultValue}
      maxWidth={72}
    />
  )
}

export function GrafanaCard({
  title,
  children,
  className = '',
  bodyClassName = '',
  errorBadge = false,
  style,
}) {
  return (
    <div className={`gf-panel flex flex-col overflow-hidden ${className}`} style={style}>
      {errorBadge && (
        <div
          className="gf-error-triangle"
          title="Không có dữ liệu hoặc cảnh báo truy vấn"
        />
      )}
      {title && (
        <div className="h-7 leading-7 text-center text-[13px] font-medium text-[#464c54] px-3 truncate shrink-0">
          {title}
        </div>
      )}
      <div className={`flex-1 min-h-0 px-1.5 pb-1.5 ${bodyClassName}`}>
        {children}
      </div>
    </div>
  )
}

export function NoDataCard({ title, height = 240, errorBadge = false }) {
  return (
    <GrafanaCard title={title} errorBadge={errorBadge} style={{ height }}>
      <div className="h-full flex items-center pl-4 text-[#f59f45] text-[24px] font-normal">
        No data
      </div>
    </GrafanaCard>
  )
}

export function GrafanaGauge({
  title,
  value,
  displayText,
  color,
  max = 100,
  thresholdSegments,
  height = 195,
}) {
  const segments = thresholdSegments || [
    [0.5, '#56a64b'],
    [0.8, '#e0b400'],
    [1, '#e02f44'],
  ]

  const option = {
    animationDuration: 500,
    series: [
      // Thin outer threshold arc (Grafana 6/7 signature style)
      {
        type: 'gauge',
        startAngle: 205,
        endAngle: -25,
        min: 0,
        max,
        radius: '92%',
        center: ['50%', '62%'],
        axisLine: {
          lineStyle: {
            width: 3,
            color: segments,
          },
        },
        pointer: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        detail: { show: false },
      },
      // Main progress arc
      {
        type: 'gauge',
        startAngle: 205,
        endAngle: -25,
        min: 0,
        max,
        radius: '84%',
        center: ['50%', '62%'],
        progress: {
          show: true,
          width: 24,
          itemStyle: { color },
        },
        axisLine: {
          lineStyle: {
            width: 24,
            color: [[1, '#ebedf0']],
          },
        },
        pointer: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        detail: {
          valueAnimation: false,
          offsetCenter: [0, '0%'],
          fontSize: 30,
          fontWeight: 500,
          color,
          formatter: () => displayText,
        },
        data: [{ value: Math.min(value, max) }],
      },
    ],
  }

  return (
    <GrafanaCard title={title} style={{ height }}>
      <EChart option={option} />
    </GrafanaCard>
  )
}

