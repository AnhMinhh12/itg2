import { useState, useRef, useEffect, useMemo } from 'react'
import {
  Search,
  ChevronDown,
  ChevronRight,
  ChevronsUp,
  X,
  LayoutGrid,
  Home,
  ArrowLeftCircle,
  ArrowUpCircle,
  User,
  Info,
  Lock,
  LayoutDashboard,
  Globe,
  Bell,
  Factory,
} from 'lucide-react'
import { DASHBOARD_TABS } from '../data/dashboardData'
import { ERP_NAV, ERP_SEARCH } from '../data/erpMenu'
import { MES_NAV, MES_SEARCH, IOTHUB_MODULES, PRODUCTION_ROUTE } from '../data/mesMenu'

function getModulesForApp(app) {
  if (app === 'MES') return MES_NAV
  if (app === 'IOTHUB') return IOTHUB_MODULES
  return ERP_NAV
}

function Logo3SERP({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Click to show Overview"
      className="inline-flex items-center gap-1.5 px-3 h-[45px] shrink-0 select-none bg-transparent border-0 cursor-pointer"
    >
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="14" cy="14" r="13" fill="#FFFFFF" />
        <circle cx="14.5" cy="8.2" r="2.1" fill="#005E9C" />
        <path d="M11.8 12.2H16.2L15.1 21H10.7L11.8 12.2Z" fill="#005E9C" />
        <path
          d="M6.5 14.5C6.5 10.2 9.8 6.8 14 6.8"
          stroke="#F39200"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-bold text-[19px] tracking-tight leading-none">
        <span className="text-[#F39200]">3S</span>
        <span className="text-white">ERP</span>
      </span>
    </button>
  )
}

export function TopNavbar({
  app = 'ERP',
  currentRoute,
  onNavigate,
  onOpenSearch,
  menuLeft,
  onToggleMenuLeft,
  onUserAction,
}) {
  const [hoveredMod, setHoveredMod] = useState(null)
  const [hoveredGroup, setHoveredGroup] = useState(null)
  const [userOpen, setUserOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(null) // 'globe' | 'bell' | null
  const navRef = useRef(null)
  const modules = getModulesForApp(app)
  const homeRoute = app === 'MES' ? '/MES/Main/Dashboards' : app === 'IOTHUB' ? '/IOTHUB/devices' : '/Main/Dashboards'

  useEffect(() => {
    const onClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setUserOpen(false)
        setNotifOpen(null)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const closeMenus = () => {
    setHoveredMod(null)
    setHoveredGroup(null)
  }

  return (
    <header
      ref={navRef}
      className="fixed top-0 left-0 right-0 h-[45px] bg-[#005E9C] text-white z-[1050] flex items-center justify-between px-0 shadow-xs"
    >
      <div className="flex items-center h-full min-w-0">
        <Logo3SERP
          onClick={() => {
            closeMenus()
            onNavigate(homeRoute)
          }}
        />

        {!menuLeft && (
          <nav className="hidden md:flex items-center h-full ml-1">
            {/* Dashboards top-level link */}
            {app !== 'IOTHUB' && (
              <button
                type="button"
                onClick={() => {
                  closeMenus()
                  onNavigate(homeRoute)
                }}
                className={`h-[45px] px-3 inline-flex items-center text-[14px] font-normal text-white hover:bg-[#004c7e] cursor-pointer whitespace-nowrap transition-colors ${
                  currentRoute === homeRoute ? 'bg-[#004c7e]' : ''
                }`}
              >
                Dashboards
              </button>
            )}

            {/* Active app modules (ERP 6 / MES 5 / IOTHUB 3) */}
            {modules.map((mod) => {
              if (mod.directRoute) {
                const isDirectActive = currentRoute === mod.directRoute
                return (
                  <button
                    key={mod.code}
                    type="button"
                    onClick={() => {
                      closeMenus()
                      onNavigate(mod.directRoute)
                    }}
                    className={`h-[45px] px-2.5 inline-flex items-center text-[14px] font-normal text-white hover:bg-[#004c7e] cursor-pointer whitespace-nowrap transition-colors ${
                      isDirectActive ? 'bg-[#004c7e]' : ''
                    }`}
                  >
                    {mod.label}
                  </button>
                )
              }

              const isModOpen = hoveredMod === mod.code
              const isModActive =
                app === 'MES'
                  ? MES_SEARCH.some(p=>p.moduleCode===mod.code && p.route===currentRoute)
                  : ERP_SEARCH.some(p => p.moduleCode === mod.code && p.route === currentRoute)
              return (
                <div
                  key={mod.code}
                  className="relative h-full"
                  onMouseEnter={() => {
                    setHoveredMod(mod.code)
                    setHoveredGroup(null)
                  }}
                  onMouseLeave={() => {
                    setHoveredMod(null)
                    setHoveredGroup(null)
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isModOpen}
                    onClick={() => setHoveredMod(mod.code)}
                    className={`h-[45px] px-2.5 inline-flex items-center gap-1 text-[14px] font-normal text-white hover:bg-[#004c7e] cursor-pointer whitespace-nowrap transition-colors ${
                      isModOpen || isModActive ? 'bg-[#004c7e]' : ''
                    }`}
                  >
                    <span>{mod.label}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-90" />
                  </button>

                  {isModOpen && (
                    <div className="absolute left-0 top-[45px] w-[250px] bg-white border border-[#d5dbe1] shadow-lg rounded-none py-0.5 z-[1100]">
                      {mod.entries.map((entry, entryIndex) => {
                        if (entry.type === 'direct') {
                          return (
                            <button
                              key={entry.route}
                              onMouseEnter={() => setHoveredGroup(null)}
                              type="button"
                              onClick={() => {
                                closeMenus()
                                onNavigate(entry.route)
                              }}
                              title={entry.label}
                              className={`w-full h-[38px] px-4 flex items-center justify-between text-left text-[13.5px] hover:bg-[#edf5fc] cursor-pointer ${
                                entry.danger
                                  ? 'text-[#d9534f] font-normal hover:text-[#c9302c]'
                                  : 'text-[#393939] hover:text-[#005E9C]'
                              }`}
                            >
                              <span className="truncate">{entry.label}</span>
                            </button>
                          )
                        }

                        const isGroupOpen = hoveredGroup === entry.group
                        return (
                          <div
                            key={entry.group}
                            className="relative"
                            onMouseEnter={() => setHoveredGroup(entry.group)}
                          >
                            <button type="button" aria-expanded={isGroupOpen} onClick={() => setHoveredGroup(entry.group)}
                              className={`w-full h-[38px] px-4 flex items-center justify-between text-[13.5px] cursor-pointer select-none ${
                                isGroupOpen
                                  ? 'bg-[#edf5fc] text-[#005E9C]'
                                  : 'text-[#393939] hover:bg-[#edf5fc] hover:text-[#005E9C]'
                              }`}
                            >
                              <span className="truncate pr-2">{entry.group}</span>
                              <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-75" />
                            </button>

                            {isGroupOpen && (
                              <div
                                style={{maxHeight: `calc(100dvh - ${56 + entryIndex * 38}px)`}}
                                className="absolute left-full -top-0.5 w-[250px] overflow-y-auto gf-scroll bg-white border border-[#d5dbe1] shadow-lg rounded-none py-0.5 z-[1110]"
                              >
                                {entry.items.map((item) => {
                                  const isCur = currentRoute === item.route
                                  return (
                                    <button
                                      key={item.route}
                                      type="button"
                                      onClick={() => {
                                        closeMenus()
                                        onNavigate(item.route)
                                      }}
                                      title={item.label}
                                      className={`w-full h-[36px] px-4 flex items-center text-left text-[13px] cursor-pointer ${
                                        isCur
                                          ? 'bg-[#e3effa] text-[#005E9C] font-semibold'
                                          : 'text-[#393939] hover:bg-[#edf5fc] hover:text-[#005E9C]'
                                      }`}
                                    >
                                      <span className="truncate">{item.label}</span>
                                    </button>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>
        )}
      </div>

      {/* Right: Search icon + (MES Globe/Bell) + IT.ERP dropdown */}
      <div className="flex items-center h-full shrink-0">
        {app !== 'IOTHUB' && <a
          href={`#${PRODUCTION_ROUTE}`}
          onClick={event => { event.preventDefault(); closeMenus(); onNavigate(PRODUCTION_ROUTE) }}
          aria-current={currentRoute === PRODUCTION_ROUTE ? 'page' : undefined}
          className="inline-flex h-[45px] items-center gap-2 px-3 text-white hover:bg-[#004c7e] aria-[current=page]:bg-[#004c7e]"
        >
          <Factory size={16} aria-hidden="true" /> <span className="hidden sm:inline">Điều hành SX</span>
          <span className="sr-only sm:hidden">Điều hành sản xuất</span>
        </a>}
        <button
          type="button"
          onClick={() => {
            setUserOpen(false)
            setNotifOpen(null)
            onOpenSearch()
          }}
          title="Tìm kiếm chức năng (Ctrl+K)"
          className="w-10 h-[45px] inline-flex items-center justify-center text-white hover:bg-[#004c7e] cursor-pointer"
        >
          <Search className="w-[16px] h-[16px]" />
        </button>

        {app === 'MES' && (
          <>
            <div className="relative h-full">
              <button
                type="button"
                onClick={() => {
                  setUserOpen(false)
                  setNotifOpen((n) => (n === 'globe' ? null : 'globe'))
                }}
                title="Thông báo từ công việc"
                className="w-10 h-[45px] inline-flex items-center justify-center text-white hover:bg-[#004c7e] cursor-pointer"
              >
                <Globe className="w-[16px] h-[16px]" />
              </button>
              {notifOpen === 'globe' && (
                <div className="absolute right-0 top-[45px] w-72 bg-white text-[#393939] border border-[#d5dbe1] shadow-lg z-[1120] text-[12.5px]">
                  <div className="px-3 py-2 bg-[#f4f6f8] border-b border-[#e5e8ec] font-semibold text-[#005E9C]">
                    Thông báo từ công việc
                  </div>
                  <div className="px-3 py-3 text-[#666]">
                    • Lệnh SX <strong>LSX-2612-104</strong> đã hoàn tất thay khuôn.<br />
                    • Phiếu tuyển chọn <strong>001-2507-000001</strong> đang chờ kiểm tra.
                  </div>
                </div>
              )}
            </div>
            <div className="relative h-full">
              <button
                type="button"
                onClick={() => {
                  setUserOpen(false)
                  setNotifOpen((n) => (n === 'bell' ? null : 'bell'))
                }}
                title="Cảnh báo duyệt"
                className="w-10 h-[45px] inline-flex items-center justify-center text-white hover:bg-[#004c7e] cursor-pointer"
              >
                <Bell className="w-[16px] h-[16px] fill-white" />
              </button>
              {notifOpen === 'bell' && (
                <div className="absolute right-0 top-[45px] w-72 bg-white text-[#393939] border border-[#d5dbe1] shadow-lg z-[1120] text-[12.5px]">
                  <div className="px-3 py-2 bg-[#f4f6f8] border-b border-[#e5e8ec] font-semibold text-[#005E9C]">
                    Cảnh báo duyệt
                  </div>
                  <div className="px-3 py-4 text-center text-[#8e959c]">
                    Không có cảnh báo duyệt mới.
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        <div className="relative h-full">
          <button
            type="button"
            onClick={() => setUserOpen((o) => !o)}
            className={`h-[45px] px-3.5 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-white cursor-pointer transition-colors ${
              userOpen ? 'bg-[#2a7fb2]' : 'bg-[#005E9C] hover:bg-[#2a7fb2]'
            }`}
          >
            <span>IT.ERP</span>
            <ChevronDown className="w-3.5 h-3.5 fill-white" />
          </button>

          {userOpen && (
            <div className="absolute right-0 top-[45px] w-[196px] bg-white text-[#393939] border border-[#d5dbe1] shadow-lg rounded-none py-1 z-[1120] text-[13px]">
              <button
                type="button"
                onClick={() => {
                  setUserOpen(false)
                  onUserAction('apps')
                }}
                className="w-full px-3.5 py-2 flex items-center gap-2.5 hover:bg-[#edf5fc] text-left cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4 text-[#005E9C] fill-[#005E9C]" />
                <span>{app==='MES'?'Chọn ứng dụng':'CHỌN ỨNG DỤNG'}</span>
              </button>
              {app!=='MES' && <button
                type="button"
                onClick={() => {
                  setUserOpen(false)
                  onUserAction('unit')
                }}
                className="w-full px-3.5 py-2 flex items-center gap-2.5 hover:bg-[#edf5fc] text-left cursor-pointer"
              >
                <Home className="w-4 h-4 text-[#005E9C] fill-[#005E9C]" />
                <span>Chọn đơn vị cơ sở</span>
              </button>}
              <button
                type="button"
                onClick={() => {
                  setUserOpen(false)
                  onToggleMenuLeft()
                }}
                className="w-full px-3.5 py-2 flex items-center gap-2.5 hover:bg-[#edf5fc] text-left cursor-pointer"
              >
                {menuLeft ? (
                  <ArrowUpCircle className="w-4 h-4 text-[#005E9C]" />
                ) : (
                  <ArrowLeftCircle className="w-4 h-4 text-[#005E9C]" />
                )}
                <span>{menuLeft ? 'Menu top' : 'Menu left'}</span>
              </button>

              <div className="my-1 border-t border-[#e5e8ec]" />

              {app!=='MES' && <button
                type="button"
                onClick={() => {
                  setUserOpen(false)
                  onUserAction('settings')
                }}
                className="w-full px-3.5 py-2 flex items-center gap-2.5 hover:bg-[#edf5fc] text-left cursor-pointer"
              >
                <User className="w-4 h-4 text-[#005E9C] fill-[#005E9C]" />
                <span>Cài đặt</span>
              </button>}
              <button
                type="button"
                onClick={() => {
                  setUserOpen(false)
                  onUserAction('options')
                }}
                className="w-full px-3.5 py-2 flex items-center gap-2.5 hover:bg-[#edf5fc] text-left cursor-pointer"
              >
                <Info className="w-4 h-4 text-[#005E9C]" />
                <span>Tùy chọn</span>
              </button>

              <div className="my-1 border-t border-[#e5e8ec]" />

              <button
                type="button"
                onClick={() => {
                  setUserOpen(false)
                  onUserAction('logout')
                }}
                className="w-full px-3.5 py-2 flex items-center gap-2.5 hover:bg-[#edf5fc] text-left cursor-pointer"
              >
                <Lock className="w-4 h-4 text-[#005E9C]" />
                <span>Đăng xuất</span>
              </button>
            </div>
          )}
        </div>
      </div>
      <button className="md:hidden px-3 text-2xl" aria-label="Toggle sidebar" onClick={onToggleMenuLeft}>☰</button>
    </header>
  )
}

/* Optional left sidebar when user clicks "Menu left" in IT.ERP dropdown */
export function LeftSidebar({ app = 'ERP', currentRoute, onNavigate }) {
  const modules = getModulesForApp(app)
  const homeRoute = app === 'MES' ? '/MES/Main/Dashboards' : '/Main/Dashboards'
  const [openMods, setOpenMods] = useState({ SO: true, QC: true })
  const [openGroups, setOpenGroups] = useState({})

  return (
    <aside className="fixed top-[45px] left-0 bottom-0 w-[260px] bg-[#f8f9fb] border-r border-[#d5dbe1] z-[1040] overflow-y-auto gf-scroll text-[13px]">
      <button
        type="button"
        onClick={() => onNavigate(homeRoute)}
        className={`w-full px-3.5 py-2.5 flex items-center gap-2 border-b border-[#e5e8ec] text-left cursor-pointer ${
          currentRoute === homeRoute
            ? 'bg-[#e3effa] text-[#005E9C] font-semibold'
            : 'text-[#393939] hover:bg-[#edf5fc]'
        }`}
      >
        <LayoutDashboard className="w-4 h-4 text-[#005E9C]" />
        <span>Dashboards ({app})</span>
      </button>

      {modules.map((mod) => {
        if (mod.directRoute) {
          return (
            <button
              key={mod.code}
              type="button"
              onClick={() => onNavigate(mod.directRoute)}
              className={`w-full px-3.5 py-2 text-left font-semibold text-[#005E9C] border-b border-[#e5e8ec] hover:bg-[#edf5fc] cursor-pointer ${
                currentRoute === mod.directRoute ? 'bg-[#e3effa]' : ''
              }`}
            >
              {mod.label}
            </button>
          )
        }
        const isOpen = !!openMods[mod.code]
        return (
          <div key={mod.code} className="border-b border-[#e5e8ec]">
            <button
              type="button"
              onClick={() => setOpenMods((m) => ({ ...m, [mod.code]: !m[mod.code] }))}
              className="w-full px-3.5 py-2 flex items-center justify-between font-semibold text-[#005E9C] hover:bg-[#edf5fc] cursor-pointer"
            >
              <span>{mod.label}</span>
              {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            {isOpen && (
              <div className="bg-white">
                {mod.entries.map((entry, entryIndex) => {
                  if (entry.type === 'direct') {
                    return (
                      <button
                        key={entry.route}
                        type="button"
                        onClick={() => onNavigate(entry.route)}
                        className={`w-full pl-6 pr-3 py-1.5 text-left truncate cursor-pointer hover:bg-[#edf5fc] ${
                          entry.danger ? 'text-[#d9534f]' : 'text-[#393939]'
                        } ${currentRoute === entry.route ? 'bg-[#e3effa] font-semibold text-[#005E9C]' : ''}`}
                      >
                        {entry.label}
                      </button>
                    )
                  }
                  const gKey = `${mod.code}::${entry.group}`
                  const gOpen = !!openGroups[gKey]
                  return (
                    <div key={gKey}>
                      <button
                        type="button"
                        onClick={() => setOpenGroups((g) => ({ ...g, [gKey]: !g[gKey] }))}
                        className="w-full pl-5 pr-3 py-1.5 flex items-center justify-between text-left text-[#393939] hover:bg-[#f1f6fb] cursor-pointer"
                      >
                        <span className="truncate">{entry.group}</span>
                        {gOpen ? <ChevronDown className="w-3 h-3 shrink-0" /> : <ChevronRight className="w-3 h-3 shrink-0" />}
                      </button>
                      {gOpen && (
                        <div>
                          {entry.items.map((item) => (
                            <button
                              key={item.route}
                              type="button"
                              title={item.label}
                              onClick={() => onNavigate(item.route)}
                              className={`w-full pl-8 pr-3 py-1.5 text-left text-[12.5px] truncate cursor-pointer hover:bg-[#edf5fc] ${
                                currentRoute === item.route
                                  ? 'bg-[#e3effa] text-[#005E9C] font-semibold'
                                  : 'text-[#555]'
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </aside>
  )
}

export function BreadcrumbBar({ leftOffset = 0 }) {
  return (
    <div
      style={{ left: leftOffset }}
      className="fixed top-[45px] right-0 h-[43px] bg-[#ddd] z-[1028] flex items-center px-1.5"
    >
      <h1 className="m-0 text-[16px] font-normal uppercase text-[#005e9c] leading-5 tracking-[0.01em]">
        DASHBOARD
      </h1>
    </div>
  )
}

export function ScrollspyTabBar({ activeId, onSelect, leftOffset = 0 }) {
  const tabRefs = useRef({})

  useEffect(() => {
    if (!activeId) return
    const el = tabRefs.current[activeId]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }
  }, [activeId])

  return (
    <nav
      className="erp-tab-bar"
      style={{ left: leftOffset }}
      aria-label="Danh sách dashboard"
    >
      {DASHBOARD_TABS.map((tab) => {
        const isActive = activeId === tab.id
        return (
          <a
            key={tab.id}
            ref={(el) => {
              tabRefs.current[tab.id] = el
            }}
            href={`#${tab.id}`}
            onClick={(e) => {
              e.preventDefault()
              onSelect(tab.id)
            }}
            className={`erp-tab-link ${isActive ? 'active' : ''}`}
          >
            {tab.label}
          </a>
        )
      })}
    </nav>
  )
}

export function BackToTopButton({ visible }) {
  if (!visible) return null
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      title="Lên đầu trang"
      className="fixed right-1.5 bottom-1.5 w-8 h-8 bg-[#6f6f6f]/85 hover:bg-[#005E9C] text-white inline-flex items-center justify-center rounded-[2px] z-[1040] cursor-pointer transition-colors shadow"
    >
      <ChevronsUp className="w-4 h-4" />
    </button>
  )
}

/* Exact right-side Search slide-over drawer (#00a2e8 header) */
export function SearchDrawer({ app = 'ERP', open, onClose, onNavigate, onJumpDashboard }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const pool = app === 'MES' ? MES_SEARCH : ERP_SEARCH

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { dashboards: DASHBOARD_TABS.slice(0, 6), pages: pool.slice(0, 14) }
    return {
      dashboards: DASHBOARD_TABS.filter(
        (d) => d.label.toLowerCase().includes(q) || d.id.toLowerCase().includes(q)
      ),
      pages: pool.filter(
        (p) =>
          p.label.toLowerCase().includes(q) ||
          p.moduleLabel.toLowerCase().includes(q) ||
          (p.group && p.group.toLowerCase().includes(q))
      ).slice(0, 60),
    }
  }, [query, pool])

  if (!open) return null

  return (
    <div
      className="fixed top-[45px] right-0 bottom-0 w-full max-w-[360px] bg-white border-l border-[#cfd6dc] shadow-2xl z-[1200] flex flex-col"
      role="dialog"
      aria-label="Tìm kiếm"
    >
      {/* Bright cyan-blue header */}
      <div className="h-[46px] bg-[#00a2e8] text-white px-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 text-[15px] font-medium">
          <Search className="w-4 h-4" />
          <span>Tìm kiếm</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Đóng (Esc)"
          className="p-1 text-white/90 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Input + dark-blue square search button */}
      <div className="p-2 border-b border-[#e5e8ec] flex items-stretch shrink-0">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nhập từ khóa tìm kiếm"
          className="flex-1 h-[34px] px-2.5 text-[13px] border border-[#cfd6dc] outline-none focus:border-[#005E9C]"
        />
        <button
          type="button"
          className="w-[34px] h-[34px] bg-[#005E9C] hover:bg-[#004a7c] text-white inline-flex items-center justify-center cursor-pointer"
        >
          <Search className="w-4 h-4" />
        </button>
      </div>

      {/* Results list across 197 pages + 15 dashboards */}
      <div className="flex-1 overflow-y-auto gf-scroll text-[13px]">
        {results.dashboards.length > 0 && (
          <div>
            <div className="px-3 py-1.5 bg-[#f4f6f8] text-[11.5px] font-semibold uppercase text-[#7b8087] border-b border-[#e5e8ec]">
              Dashboards ({results.dashboards.length})
            </div>
            {results.dashboards.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  onJumpDashboard(d.id)
                  onClose()
                }}
                className="w-full text-left px-3.5 py-2 border-b border-[#f0f2f4] hover:bg-[#edf5fc] text-[#393939] hover:text-[#005E9C] cursor-pointer"
              >
                {d.label}
              </button>
            ))}
          </div>
        )}

        {results.pages.length > 0 && (
          <div>
            <div className="px-3 py-1.5 bg-[#f4f6f8] text-[11.5px] font-semibold uppercase text-[#7b8087] border-b border-[#e5e8ec]">
              Chức năng {app} ({query.trim() ? results.pages.length : pool.length})
            </div>
            {results.pages.map((p) => (
              <button
                key={p.route}
                type="button"
                onClick={() => {
                  onNavigate(p.route)
                  onClose()
                }}
                className="w-full text-left px-3.5 py-2 border-b border-[#f0f2f4] hover:bg-[#edf5fc] cursor-pointer"
              >
                <div className="text-[#393939] hover:text-[#005E9C] truncate">{p.label}</div>
                <div className="text-[11px] text-[#8e959c] truncate">
                  {p.moduleLabel}
                  {p.group ? ` › ${p.group}` : ''}
                </div>
              </button>
            ))}
          </div>
        )}

        {results.dashboards.length === 0 && results.pages.length === 0 && (
          <div className="py-10 text-center text-[#7b8087]">
            Không tìm thấy chức năng phù hợp.
          </div>
        )}
      </div>
    </div>
  )
}

/* Modal for IT.ERP utility items (Chọn ứng dụng / ĐVCS từ dmdvcs / Cài đặt mật khẩu / Tùy chọn sys_options) */
export function UserUtilityModal({ mode, onClose }) {
  const [units, setUnits] = useState([])
  const [activeUnit, setActiveUnit] = useState(() => (typeof localStorage !== 'undefined' ? localStorage.getItem('itg_active_dvcs') || '001' : '001'))
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  useEffect(() => {
    setStatusMsg('')
    if (!mode) return
    if (mode === 'unit') {
      fetch('/api/data/dmdvcs?limit=50')
        .then((r) => r.json())
        .then((d) => setUnits(d.rows || []))
        .catch(() => setUnits([]))
    }
  }, [mode])

  if (!mode) return null
  const titles = {
    apps: 'CHỌN ỨNG DỤNG',
    unit: 'CHỌN ĐƠN VỊ CƠ SỞ (dmdvcs)',
    settings: 'CÀI ĐẶT TÀI KHOẢN & BẢO MẬT',
    options: 'TÙY CHỌN HỆ THỐNG (sys_options)',
  }

  const handlePassChange = async (e) => {
    e.preventDefault()
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('itg_local_token') : ''
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ oldPassword, newPassword }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || 'Đổi mật khẩu thất bại')
      setOldPassword('')
      setNewPassword('')
      setStatusMsg('Đã cập nhật mật khẩu mới thành công vào SQLite local.')
    } catch (err) {
      setStatusMsg('Lỗi: ' + err.message)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 z-[2000] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-[#cfd6dc] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-10 bg-[#005E9C] text-white px-4 flex items-center justify-between text-[13.5px] font-medium">
          <span>{titles[mode]}</span>
          <button type="button" onClick={onClose} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 text-[13px] text-[#393939] max-h-[68vh] overflow-y-auto gf-scroll">
          {mode === 'apps' && (
            <div className="grid grid-cols-2 gap-2.5">
              {['3SERP (Đang dùng)', '3SMES', '3S IOTHUB', '3SiReport (Grafana)'].map((app) => (
                <button
                  key={app}
                  type="button"
                  onClick={onClose}
                  className="p-3 border border-[#dce1e6] hover:border-[#005E9C] hover:bg-[#edf5fc] text-left font-medium cursor-pointer"
                >
                  {app}
                </button>
              ))}
            </div>
          )}
          {mode === 'unit' && (
            <div className="flex flex-col gap-2">
              {(units.length ? units : [{ ma_dvcs: '001', ten_dvcs: 'HTMP QM' }]).map((u) => {
                const code = String(u.ma_dvcs || '').trim()
                const isCur = activeUnit === code
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setActiveUnit(code)
                      if (typeof localStorage !== 'undefined') localStorage.setItem('itg_active_dvcs', code)
                      setStatusMsg(`Đã chuyển đơn vị cơ sở làm việc sang ${code} - ${u.ten_dvcs}.`)
                    }}
                    className={`px-3 py-2 border text-left cursor-pointer flex items-center justify-between ${
                      isCur ? 'border-[#005E9C] bg-[#edf5fc] font-semibold text-[#005E9C]' : 'border-[#dce1e6] hover:border-[#005E9C]'
                    }`}
                  >
                    <span>{code} — {u.ten_dvcs}</span>
                    {isCur && <span className="text-[11px] bg-[#005E9C] text-white px-1.5 py-0.5">Đang chọn</span>}
                  </button>
                )
              })}
            </div>
          )}
          {mode === 'settings' && (
            <div className="space-y-3">
              <div className="bg-[#f7f9fb] border border-[#e1e5ea] p-3 space-y-1">
                <div><strong>Tài khoản:</strong> IT.ERP (Quản trị hệ thống cục bộ)</div>
                <div><strong>Đơn vị cơ sở:</strong> {activeUnit} - HTMP QM</div>
                <div><strong>Ngôn ngữ:</strong> Tiếng Việt (vi-VN)</div>
                <div><strong>Tổng chức năng:</strong> {ERP_SEARCH.length} màn hình ERP + {MES_SEARCH.length} màn hình MES + 15 Dashboard</div>
              </div>
              <form onSubmit={handlePassChange} className="border border-[#dce1e6] p-3 space-y-2">
                <div className="font-semibold text-[#005E9C]">Đổi mật khẩu tài khoản cục bộ</div>
                <input
                  type="password"
                  required
                  placeholder="Mật khẩu hiện tại (mặc định: 123456)"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#cfd6dc] outline-none"
                />
                <input
                  type="password"
                  required
                  minLength={4}
                  placeholder="Mật khẩu mới (ít nhất 4 ký tự)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#cfd6dc] outline-none"
                />
                <button type="submit" className="h-8 px-3 bg-[#005E9C] text-white text-[12.5px] cursor-pointer">
                  Cập nhật mật khẩu
                </button>
              </form>
            </div>
          )}
          {statusMsg && <p className="mt-3 text-[12px] text-[#005E9C] font-medium">{statusMsg}</p>}
        </div>
        <div className="px-4 py-2 bg-[#f4f6f8] border-t border-[#e1e5ea] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-4 bg-[#005E9C] text-white text-[13px] cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  )
}
