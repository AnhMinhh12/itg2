import {useEffect, useRef, useState} from 'react'
import {fetchUserDirectory, saveAccount} from '../services/api'

const field = 'block mt-1 w-full rounded border border-slate-300 px-3 py-2 bg-white text-slate-900 disabled:bg-slate-100 focus:outline-[#005e9c]'
const primary = 'rounded bg-[#005e9c] text-white px-4 py-2 font-medium cursor-pointer disabled:opacity-50'

export default function AccountAdmin({actor, close}) {
  const dialog = useRef(null)
  const [directory, setDirectory] = useState(null)
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    fetchUserDirectory().then(setDirectory).catch(e=>setError(e.message))
    return () => node.close()
  }, [])
  const edit = user => {
    setNotice('')
    setError('')
    setDraft(user || {username:'',displayName:'',role:'VIEWER',ma_dvcs:actor.ma_dvcs,active:true})
  }
  const users = (directory?.users || []).filter(u =>
    [u.username,u.displayName,u.role,u.ma_dvcs].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
  const locked = draft && (draft.id === actor.id || draft.username.toUpperCase() === 'IT.ERP')
  const bind = key => ({value:draft[key], onChange:e=>setDraft({...draft,[key]:e.target.value})})
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const {id,username,displayName,role,ma_dvcs,active} = draft
    const password = new FormData(event.currentTarget).get('password')
    setError('')
    setBusy(true)
    try {
      const {user,loginRequired} = await saveAccount(id,{username,displayName,role,ma_dvcs,active,...(password ? {password} : {})})
      if (loginRequired) {
        localStorage.removeItem('itg_local_token')
        localStorage.removeItem('itg_local_user')
        window.location.reload()
        return
      }
      setDirectory({...directory,users:id ? directory.users.map(u=>u.id===id ? user : u) : [...directory.users,user]})
      setNotice('Đã lưu tài khoản ' + user.username)
      setDraft(null)
      setSearch('')
    } catch (e) {setError(e.message)}
    finally {setBusy(false)}
  }
  const cancel = () => {if (!busy) {if (draft) {setDraft(null);setError('')} else close()}}
  return <dialog ref={dialog} aria-labelledby="accounts-title" onCancel={e=>{e.preventDefault();cancel()}}
    className="m-auto w-[820px] max-w-[96vw] max-h-[90vh] rounded-lg bg-white text-sm text-slate-800 shadow-xl backdrop:bg-slate-900/40">
    <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
      <h2 id="accounts-title" className="text-lg font-semibold text-[#005e9c]">{draft ? (draft.id ? 'Sửa tài khoản' : 'Tạo tài khoản') : 'Quản trị tài khoản'}</h2>
      <button type="button" aria-label="Đóng" className="cursor-pointer text-xl px-2" onClick={cancel}>×</button>
    </header>
    {error && <p role="alert" className="bg-red-50 px-5 py-3 text-red-800">{error}</p>}
    {notice && <p role="status" className="bg-emerald-50 px-5 py-3 text-emerald-800">{notice}</p>}
    {!directory && !error && <p className="p-5">Đang tải danh sách…</p>}
    {directory && (draft ? <form className="p-5" onSubmit={submit}>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <label>Tên đăng nhập<input required maxLength={64} autoComplete="off" className={field} disabled={!!draft.id} {...bind('username')}/></label>
        <label>Họ tên<input required maxLength={120} className={field} {...bind('displayName')}/></label>
        <label>Vai trò<select className={field} disabled={locked} {...bind('role')}>{directory.roles.map(r=><option key={r}>{r}</option>)}</select></label>
        <label>Đơn vị<select required className={field} disabled={locked} {...bind('ma_dvcs')}>{directory.units.map(u=><option key={u.code} value={u.code}>{u.code} · {u.name}</option>)}</select></label>
        <label>Mật khẩu mới<input className={field} name="password" type="password" required={!draft.id} minLength={6} maxLength={256} autoComplete="new-password" placeholder={draft.id ? 'Để trống để giữ mật khẩu' : 'Ít nhất 6 ký tự'}/></label>
        <label className="flex gap-2 items-center"><input type="checkbox" disabled={locked} checked={draft.active} onChange={e=>setDraft({...draft,active:e.target.checked})}/>Cho phép đăng nhập</label>
      </fieldset>
      {draft.id && <p className="mt-4 text-slate-600">Khóa tài khoản, đổi vai trò, đơn vị hoặc mật khẩu sẽ kết thúc các phiên đăng nhập của tài khoản này.</p>}
      <footer className="mt-6 flex justify-end gap-3"><button type="button" disabled={busy} onClick={cancel} className="px-4 cursor-pointer">Hủy</button><button className={primary} disabled={busy}>{busy?'Đang lưu…':'Lưu tài khoản'}</button></footer>
    </form> : <div className="p-5">
      <div className="mb-4 flex gap-3 items-center justify-between">
        <input className={field+' max-w-sm'} aria-label="Tìm tài khoản" placeholder="Tìm theo tên, vai trò hoặc đơn vị" value={search} onChange={e=>setSearch(e.target.value)}/>
        <button className={primary+' shrink-0'} onClick={()=>edit(null)}>Tạo tài khoản</button>
      </div>
      <div className="overflow-auto max-h-[55vh]"><table className="w-full text-left whitespace-nowrap">
        <thead className="sticky top-0 bg-slate-100"><tr>{['Tài khoản','Họ tên','Vai trò','Đơn vị','Trạng thái',''].map(t=><th key={t} className="p-3">{t}</th>)}</tr></thead>
        <tbody>{users.map(u=><tr key={u.id} className="border-b border-slate-100 hover:bg-sky-50">
          <td className="p-3 font-medium">{u.username}</td><td className="p-3">{u.displayName}</td><td className="p-3">{u.role}</td><td className="p-3">{u.ma_dvcs}</td>
          <td className={u.active?'p-3 text-emerald-700':'p-3 text-red-700'}>{u.active?'Hoạt động':'Đã khóa'}</td>
          <td><button className="cursor-pointer p-3 font-medium text-[#005e9c]" aria-label={'Sửa '+u.username} onClick={()=>edit(u)}>Sửa</button></td>
        </tr>)}</tbody>
      </table></div>
      <p className="pt-3 text-slate-500">{users.length} / {directory.users.length} tài khoản</p>
    </div>)}
  </dialog>
}
