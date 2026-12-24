import { createContext, useContext, useEffect, useState } from 'react'
import { getDashboardCharts } from '../../services/api'

const DashboardDataContext = createContext(null)

export function DashboardDataProvider({ children }) {
  const [live, setLive] = useState(null)

  useEffect(() => {
    let active = true
    getDashboardCharts()
      .then((data) => {
        if (active && data?.source) setLive(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  return <DashboardDataContext.Provider value={live}>{children}</DashboardDataContext.Provider>
}

export function useDashboardCharts() {
  return useContext(DashboardDataContext)
}
