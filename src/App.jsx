import AccountAdmin from './components/AccountAdmin'
import SnapshotHome from './components/SnapshotHome'
import {snapshotMode, currentUser, logoutLocal} from './services/api'
import LoginScreen from './components/LoginScreen'
import {overviewFor} from './data/overview'
import VoucherOverview from './components/erp/VoucherOverview'
import Documents from './components/Documents'
import { useState, useEffect, useCallback, lazy, Suspense, Component } from 'react'

class PageErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null })
    }
  }
  render() {
    if (this.state.error) {
      return (
        <div className="p-6 text-[13px] text-[#333] bg-white">
          <div className="border border-red-300 bg-red-50 p-4 rounded-[2px] max-w-2xl">
            <h2 className="text-red-700 font-semibold mb-1">Không thể hiển thị trang này</h2>
            <p className="text-red-800 font-mono text-xs mb-3">{this.state.error.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ error: null })}
              className="px-3 py-1 bg-[#005e9c] text-white text-xs cursor-pointer"
            >
              Thử tải lại
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
import {
  TopNavbar,
  LeftSidebar,
  BreadcrumbBar,
  ScrollspyTabBar,
  BackToTopButton,
  SearchDrawer,
  UserUtilityModal,
} from './components/Shell'
import { AppSwitcherOverlay, IoTHubView } from './components/AppSwitcher'
import { DashboardSection } from './components/DashboardSection'
import DashboardLiveBar from './components/DashboardLiveBar'
import { DashboardDataProvider } from './components/dashboards/DashboardDataContext'
import { DASHBOARD_TABS } from './data/dashboardData'
import { ERP_PAGE_MAP } from './data/erpMenu'
import { MES_PAGE_MAP } from './data/mesMenu'
import ErpSubpage, {SystemOptions} from './components/erp/ErpSubpage'
import { PRODUCTION_ROUTE } from './data/mesMenu'
const ProductionWorkspace = lazy(() => import('./components/erp/ProductionWorkspace'))
const MesInventoryWorkspace = lazy(() => import('./components/erp/ProductionOperations')
  .then(module => ({ default: module.MesInventoryWorkspace })))
const MrpSchedulingPanel = lazy(() => import('./components/erp/ProductionOperations')
  .then(module => ({ default: module.MrpSchedulingPanel })))
const loadPart1 = () => import('./components/dashboards/DashboardsPart1')
const loadPart2 = () => import('./components/dashboards/DashboardsPart2')
const loadPart3 = () => import('./components/dashboards/DashboardsPart3')

function lazyDashboard(load, name) {
  return lazy(() => load().then(module => ({default: module[name]})))
}

const DASHBOARD_COMPONENTS = {
  GDB_OEE: lazyDashboard(loadPart1, 'DashboardOEE'),
  GDB_BCTKHSX: lazyDashboard(loadPart1, 'DashboardBCTKHSX'),
  GDB_BCTKHSX2: lazyDashboard(loadPart1, 'DashboardBCTKHSX2'),
  GDB_THSLTK: lazyDashboard(loadPart1, 'DashboardTHSLTK'),
  GDB_TLLKTK: lazyDashboard(loadPart1, 'DashboardTLLKTK'),
  GDB_TopLoiDCTheoNNNDC1: lazyDashboard(loadPart2, 'DashboardTopLoiDCTheoNNNDC1'),
  GDB_THLDC: lazyDashboard(loadPart2, 'DashboardTHLDC'),
  GDB_TopLoiDCTheoNDC1: lazyDashboard(loadPart2, 'DashboardTopLoiDCTheoNDC1'),
  GDB_TLNGTHEOLSX: lazyDashboard(loadPart2, 'DashboardTLNGTHEOLSX'),
  GDB_TopLoiSX: lazyDashboard(loadPart2, 'DashboardTopLoiSX'),
  GDB_TYLEKHO33: lazyDashboard(loadPart3, 'DashboardTYLEKHO33'),
  GDB_ERP: lazyDashboard(loadPart3, 'DashboardHSD'),
  GDB_NHA_MAY: lazyDashboard(loadPart3, 'DashboardNhaMay'),
  GDB_NHA_MAY_QC: lazyDashboard(loadPart3, 'DashboardNhaMayQC'),
  GDB_QLTD: lazyDashboard(loadPart3, 'DashboardQLTD'),
}

function readHashRoute() {
  const raw = window.location.hash.replace(/^#/, '')
  if (raw === '/Account/Login' || raw === '/MES/Account/Login' || (!raw && window.location.pathname === '/Account/Login')) return raw || '/Account/Login'
  if (!raw || raw === '/' || raw === '/Main/OverviewDisplay' || raw === '/Main/Dashboards') {
    return '/Main/Dashboards'
  }
  if (raw === '/MES/Main/Dashboards') return '/MES/Main/Dashboards'
  if (raw === '/MES' || raw === '/MES/') {
    return '/MES/Main/Dashboards'
  }
  if (raw.startsWith('/IOTHUB')) return raw
  if (overviewFor(raw) || MES_PAGE_MAP[raw] || ERP_PAGE_MAP[raw]) return raw
  return '/Main/Dashboards'
}

function getAppFromRoute(route) {
  if (ERP_PAGE_MAP[route]?.app === 'ERP') return 'ERP'
  if (route.startsWith('/MES')) return 'MES'
  if (route.startsWith('/IOTHUB')) return 'IOTHUB'
  return 'ERP'
}

export default function App() {
  const [account,setAccount] = useState(null)
  const [authenticated,setAuthenticated]=useState(snapshotMode ? null : true)
  useEffect(()=>{
    if(snapshotMode) currentUser().then(({user})=>{setAccount(user); setAuthenticated(Boolean(user?.username))}).catch(()=>setAuthenticated(false))
  },[])
  const [route, setRoute] = useState(readHashRoute)
  const [prodTab, setProdTab] = useState('list')
  const [activeTabId, setActiveTabId] = useState(null)
  const [showTop, setShowTop] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuLeft, setMenuLeft] = useState(false)
  const [utilModal, setUtilModal] = useState(null)
  const [switcherOpen, setSwitcherOpen] = useState(false)

  const app = getAppFromRoute(route)
  const isDashboards = route === '/Main/Dashboards' || route === '/MES/Main/Dashboards'

  const navigate = useCallback((nextRoute) => {
    setRoute(nextRoute)
    const targetHash = `#${nextRoute}`
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  useEffect(() => {
    const onHash = () => setRoute(readHashRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Update browser document title
  useEffect(() => {
    if (route.endsWith('/Account/Login')) {
      document.title = 'Đăng nhập - WEBCORE'
    } else if (isDashboards) {
      document.title = `Dashboards - ${app === 'MES' ? '3SMES' : '3SERP'}`
    } else if (app === 'IOTHUB') {
      document.title = '3S IOTHUB'
    } else {
      const p = overviewFor(route) || MES_PAGE_MAP[route] || ERP_PAGE_MAP[route]
      document.title = p ? `${p.label} - ${app === 'MES' ? '3SMES' : '3SERP'}` : '3SERP'
    }
  }, [route, app, isDashboards])

  const handleJumpDashboard = useCallback(
    (id) => {
      const dashRoute = app === 'MES' ? '/MES/Main/Dashboards' : '/Main/Dashboards'
      if (!isDashboards) {
        navigate(dashRoute)
        setTimeout(() => {
          setActiveTabId(id)
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 60)
      } else {
        setActiveTabId(id)
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    },
    [app, isDashboards, navigate]
  )

  // Scrollspy & back-to-top visibility (only on Dashboards view)
  useEffect(() => {
    if (!isDashboards) {
      setShowTop(false)
      return
    }
    const onScroll = () => {
      const y = window.scrollY
      setShowTop(y > 260)
      if (y < 20) {
        setActiveTabId(null)
        return
      }
      const offset = 165
      let current = DASHBOARD_TABS[0].id
      for (const tab of DASHBOARD_TABS) {
        const el = document.getElementById(tab.id)
        if (!el) continue
        const top = el.getBoundingClientRect().top + y
        if (y + offset >= top) current = tab.id
        else break
      }
      setActiveTabId(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isDashboards])

  // Ctrl+K shortcut for search drawer
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if(authenticated===null) return <p className="p-4">Đang kiểm tra phiên đăng nhập…</p>
  if(!authenticated) return <LoginScreen app={app} onLogin={(_,user)=>{
    setAccount(user)
    setAuthenticated(true)
    if(route.endsWith('/Account/Login'))navigate('/Main/Dashboards')
  }}/>
  if (route.endsWith('/Account/Login')) {
    const target = app === 'IOTHUB' ? '/IOTHUB/devices' : app === 'MES' ? '/MES/Main/Dashboards' : '/Main/Dashboards'
    return <LoginScreen app={app} onLogin={(_,user) => {setAccount(user); navigate(target)}} />
  }

  const overview = overviewFor(route)
  const activePage = !isDashboards && app !== 'IOTHUB' ? (MES_PAGE_MAP[route] || ERP_PAGE_MAP[route]) : null
  const leftOffset = menuLeft ? 260 : 0

  return (
    <div className="min-h-screen bg-white text-[#393939]">
      <TopNavbar
        account={snapshotMode ? account : null}
        app={app}
        currentRoute={route}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen((o) => !o)}
        menuLeft={menuLeft}
        onToggleMenuLeft={() => setMenuLeft((m) => !m)}
        onUserAction={(action) => {
          if (action === 'logout') {
            if(snapshotMode){
              logoutLocal().catch(()=>{})
              localStorage.removeItem('itg_local_token')
              localStorage.removeItem('itg_local_user')
              setAccount(null)
              setUtilModal(null)
              setAuthenticated(false)
            }
            navigate((app === 'ERP' ? '' : '/' + app) + '/Account/Login')
          }
          else if (action === 'apps') setSwitcherOpen(true)
          else setUtilModal(action)
        }}
      />

      {menuLeft && <LeftSidebar app={app} currentRoute={route} onNavigate={navigate} />}

      {snapshotMode && <div className="fixed bottom-0 right-0 z-50 pointer-events-none bg-[#005e9c] px-2 py-0.5 text-xs text-white">erp_full · PostgreSQL</div>}
      {app === 'IOTHUB' ? (
        <div style={{ marginLeft: leftOffset }}>
          <IoTHubView onOpenSwitcher={() => setSwitcherOpen(true)} />
        </div>
      ) : overview ? (
        <div style={{marginLeft:leftOffset}} className="pt-[45px]">
          <PageErrorBoundary resetKey={route}>
            <VoucherOverview
              key={route}
              view={overview}
              id={new URLSearchParams(route.split('?')[1]).get('row')}
              initialMode={new URLSearchParams(route.split('?')[1]).get('mode')}
              navigate={navigate}
            />
          </PageErrorBoundary>
        </div>
      ) : activePage ? (
        <div style={{ marginLeft: leftOffset }} className="pt-[45px]">
          <PageErrorBoundary resetKey={route}>
            {snapshotMode && route === PRODUCTION_ROUTE ? (
              <div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-[#f4f6f9] border-b border-[#d5dbe1] text-[13px]">
                  <button
                    type="button"
                    onClick={() => setProdTab('list')}
                    className={`px-3 py-1 rounded-[2px] cursor-pointer ${prodTab === 'list' ? 'bg-[#005e9c] text-white font-medium' : 'bg-white text-[#333] border border-[#cfd6dc]'}`}
                  >
                    Xác nhận sản xuất
                  </button>
                  <button
                    type="button"
                    onClick={() => setProdTab('mrp')}
                    className={`px-3 py-1 rounded-[2px] cursor-pointer ${prodTab === 'mrp' ? 'bg-[#005e9c] text-white font-medium' : 'bg-white text-[#333] border border-[#cfd6dc]'}`}
                  >
                    MRP &amp; Lập lịch máy
                  </button>
                </div>
                {prodTab === 'mrp' ? (
                  <div className="p-4">
                    <Suspense fallback={<p className="p-4">Đang tải MRP &amp; Lập lịch máy…</p>}><MrpSchedulingPanel /></Suspense>
                  </div>
                ) : (
                  <ErpSubpage key={route} page={{...activePage,kind:'list'}}/>
                )}
              </div>
            ) : snapshotMode && activePage.kind==='mes-inventory' ? <ErpSubpage key={route} page={{...activePage,kind:'list'}}/> : route === PRODUCTION_ROUTE ? (
              <Suspense fallback={<p className="p-4">Đang mở điều hành sản xuất…</p>}><ProductionWorkspace /></Suspense>
            ) : activePage.kind === 'mes-inventory' ? (
              <Suspense fallback={<p className="p-4">Đang mở tồn kho theo lô…</p>}><MesInventoryWorkspace /></Suspense>
            ) : activePage.kind === 'document' ? <Documents /> : <ErpSubpage key={route} page={activePage} />}
          </PageErrorBoundary>
        </div>
      ) : (
        <>
          <BreadcrumbBar leftOffset={leftOffset} />
          <ScrollspyTabBar
            activeId={activeTabId}
            onSelect={handleJumpDashboard}
            leftOffset={leftOffset}
          />
          <DashboardDataProvider>
            <main
              style={{ marginLeft: leftOffset }}
              className="pt-[150px] pb-12 px-3 sm:px-4 max-w-[1920px]"
            >
              <DashboardLiveBar />
              {DASHBOARD_TABS.map((tab) => {
                const Comp = DASHBOARD_COMPONENTS[tab.id]
                return (
                  <DashboardSection key={tab.id} id={tab.id} title={tab.heading}>
                    <Suspense fallback={<p className="p-3 text-sm text-slate-500">Đang tải biểu đồ…</p>}><Comp /></Suspense>
                  </DashboardSection>
                )
              })}
            </main>
          </DashboardDataProvider>
          <BackToTopButton visible={showTop} />
        </>
      )}

      <SearchDrawer
        app={app}
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
        onJumpDashboard={handleJumpDashboard}
      />
      <AppSwitcherOverlay
        open={switcherOpen}
        currentApp={app}
        onClose={() => setSwitcherOpen(false)}
        onConfirmSwitch={(target) => {
          setSwitcherOpen(false)
          navigate(target.defaultRoute)
        }}
      />
      {utilModal==='accounts' && snapshotMode && account?.role==='ADMIN'
        ? <AccountAdmin actor={account} close={()=>setUtilModal(null)} />
        : utilModal==='options'?<SystemOptions close={()=>setUtilModal(null)}/>:<UserUtilityModal mode={utilModal} onClose={()=>setUtilModal(null)}/>}
    </div>
  )
}
