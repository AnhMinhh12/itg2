import { useEffect, useRef } from 'react'
import * as echarts from './dashboardCharts'

export default function EChart({ option, style, className = '' }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const instance = echarts.init(el, undefined, { renderer: 'canvas' })
    chartRef.current = instance

    const ro = new ResizeObserver(() => {
      if (chartRef.current && !chartRef.current.isDisposed()) {
        chartRef.current.resize()
      }
    })
    ro.observe(el)

    return () => {
      ro.disconnect()
      if (chartRef.current && !chartRef.current.isDisposed()) {
        chartRef.current.dispose()
      }
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    if (chartRef.current && !chartRef.current.isDisposed() && option) {
      chartRef.current.setOption(option, { notMerge: true })
    }
  }, [option])

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: '100%', height: '100%', ...style }}
    />
  )
}
