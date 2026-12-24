import { ArrowRightCircle, Globe, Home, KeyRound, User } from 'lucide-react'
import { useState } from 'react'
import { loginLocal, snapshotMode } from '../services/api'

const diamonds = [
  [12, -25, 74, .42], [60, 40, 68, .42], [-28, 73, 54, .46],
  [160, 100, 26, .14], [95, 170, 24, .19], [9, 190, 59, .27],
  [-53, 226, 128, .25], [-18, 272, 30, .18],
]
const lastDiamonds = [
  [20, 123, 88, .4], [225, 95, 70, .29], [-40, 51, 44, .3],
  [102, -20, 117, .25], [15, 14, 42, .21], [-19, 162, 32, .33],
  [55, 273, 37, .36], [158, 258, 31, .25],
]
const fieldClass = 'h-[41px] w-full border-b border-[#ccc] bg-transparent px-3 text-[#555] outline-none focus:border-[#005e9c]'

function Background() {
  return <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    {diamonds.map(([left,top,size,opacity],i) => <span key={i} className="absolute rotate-45 bg-[#68c5db]" style={{left,top,width:size,height:size,opacity}}/>)}
    {lastDiamonds.map(([right,bottom,size,opacity],i) => <span key={i} className="absolute rotate-45 bg-[#68c5db]" style={{right,bottom,width:size,height:size,opacity}}/>)}
  </div>
}

function Brand({iot}) {
  return <div className="flex items-center justify-center gap-1.5 text-[34px] font-bold">
    <span className="relative grid h-12 w-12 place-items-center rounded-full bg-[#005e9c] text-[38px] leading-none text-white italic">
      i<span className="absolute -top-0.5 right-0.5 h-2 w-2 rounded-full bg-[#eba037]"/>
    </span>
    <span><span className="text-[#e9a339]">3S</span><span className="text-[#005e9c]">{iot ? 'IOTHUB' : 'ERP'}</span></span>
  </div>
}

export default function LoginScreen({ app, onLogin }) {
  const iot = app === 'IOTHUB'
  const [username, setUsername] = useState('IT.ERP')
  const [password, setPassword] = useState(snapshotMode ? '' : '123456')
  const [unit,setUnit] = useState('001')
  const [lang,setLang] = useState('vi')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const english = lang === 'en'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const res = await loginLocal({ username, password, ma_dvcs: unit || '001' })
      if(snapshotMode && res.user.role!=='ADMIN') throw Error('Bản sao đầy đủ chỉ dành cho quản trị viên ITG2.')
      if (res?.token && typeof localStorage !== 'undefined') {
        localStorage.setItem('itg_local_token', res.token)
        localStorage.setItem('itg_local_user', JSON.stringify(res.user))
      }
      onLogin(unit || '001', res?.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return <main className="relative min-h-screen bg-[#f2f2f2] px-4 text-[#555]" style={{paddingTop:iot?73:88}}>
    <Background/>
    <form aria-label="Đăng nhập cục bộ" className="relative mx-auto w-full max-w-[346px]"
      onSubmit={handleSubmit}>
      <div className="mb-[42px]"><Brand iot={iot}/></div>
      <label className="flex items-center gap-2.5">
        <User size={15} className="shrink-0 text-[#167a94]"/>
        <input type="text" autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)}
          aria-label={english?'Username':'Tên đăng nhập'}
          placeholder={english?'USERNAME':'TÊN ĐĂNG NHẬP'} className={fieldClass+' placeholder:text-[#bbb]'}/>
      </label>
      <label className="flex items-center gap-2.5">
        <KeyRound size={16} className="shrink-0 text-[#167a94]"/>
        <input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}
          aria-label={english?'Local password':'Mật khẩu cục bộ'}
          placeholder={english?'Password':'Mật khẩu'} className={fieldClass+' placeholder:text-[#bbb]'}/>
      </label>
      <label className="flex items-center gap-2.5">
        <Home size={15} className="shrink-0 text-[#167a94]"/>
        <select aria-label="Đơn vị cơ sở" value={unit} onChange={event=>setUnit(event.target.value)} className={fieldClass+' text-[13px]'}>
          <option value="">{english?'Select a business unit':'Chọn đơn vị cơ sở'}</option><option value="001">001 - HTMP QM</option>
        </select>
      </label>
      <label className="flex items-center gap-2.5">
        <Globe size={15} className="shrink-0 text-[#167a94]"/>
        <select aria-label="Ngôn ngữ" value={lang} onChange={event=>setLang(event.target.value)} className={fieldClass+' text-[13px]'}>
          <option value="vi">Tiếng Việt</option><option value="en">English</option>
        </select>
      </label>
      {error && <p role="alert" className="mt-3 text-center text-[12.5px] text-red-600">{error}</p>}
      <button disabled={busy} className="mx-auto mt-7 flex items-center gap-2 text-[19px] text-[#167a94] cursor-pointer disabled:opacity-50">
        <ArrowRightCircle size={22}/> {busy ? (english?'SIGNING IN…':'ĐANG ĐĂNG NHẬP…') : (english?'SIGN IN':'ĐĂNG NHẬP')}
      </button>
      <div className="mx-auto mt-9 w-[300px] max-w-full border-t border-[#167a94] pt-1.5 text-center text-[13px]">
        Copyright © 2019 itgvietnam.com
        <p className="pt-2 text-[12px] text-[#666]">{english?'Local accounts: IT.ERP / QC.USER / SX.USER (pass: 123456)':'Tài khoản cục bộ: IT.ERP / QC.USER / SX.USER (MK: 123456)'}</p>
      </div>
    </form>
  </main>
}
