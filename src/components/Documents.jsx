import {createFolder, listFolders, addDocuments, downloadDocument, listDocuments, setDocumentDeleted} from '../services/documentsStore'
﻿import { useEffect, useRef, useState } from 'react'
import { AlignLeft, Grid2X2, RefreshCw, Upload, Download, Trash2, Folder, ArrowUp, Search } from 'lucide-react'

export default function Documents() {
  const picker = useRef(null)
  const [path,setPath] = useState('/')
  const [folders,setFolders] = useState([])
  const [newName,setNewName] = useState(null)
  const [files, setFiles] = useState([])
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  async function refresh() {
    try {
      const [docs, paths] = await Promise.all([listDocuments(), listFolders()])
      const tree = new Set()
      for (const value of [...paths, ...docs.map(d=>d.folder)]) {
        let parent = ''
        for (const part of (value || '').split('/').filter(Boolean)) {
          parent += '/' + part
          tree.add(parent)
        }
      }
      setFolders([...tree].sort((a,b)=>a.localeCompare(b,'vi')))
      setFiles(docs)
      setError('')
    }
    catch (failure) { setError(failure.message) }
  }
  useEffect(()=>{refresh()},[])

  async function change(operation) {
    setBusy(true)
    try {
      await operation()
      await refresh()
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  const [query, setQuery] = useState('')
  const [grid, setGrid] = useState(true)
  const [trash, setTrash] = useState(false)
  const visible = files.filter(item => item.deleted === trash && (trash || (item.folder || '/') === path) && item.file.name.toLowerCase().includes(query.toLowerCase()))
  const View = grid ? AlignLeft : Grid2X2
  function openFolder(next) {
    setPath(next)
    setNewName(null)
    setTrash(false)
    setQuery('')
  }
  function home() {
    openFolder('/')
  }
  return (
    <section className="bg-white min-h-[calc(100vh-45px)] text-[#005e9c] text-sm">
      <div className="flex items-center gap-4 h-[43px] bg-[#ddd] pl-1.5 pr-4">
        <h1 className="mr-auto text-base">TÀI LIỆU</h1>
        <button title="Đổi kiểu xem" onClick={() => setGrid(!grid)}><View size={16}/></button>
        <button title="Làm mới" onClick={() => {setQuery('');refresh()}}><RefreshCw size={16}/></button>
        <button disabled={busy || trash} onClick={()=>setNewName('')} className="flex gap-1 items-center"><Folder size={16}/>Tạo thư mục</button>
        <button title="Tải lên tài liệu" disabled={busy || trash} onClick={() => picker.current.click()}><Upload size={16}/></button>
        <button title="Thùng rác" onClick={() => { setNewName(null); setTrash(!trash); setQuery('') }}><Trash2 size={15}/></button>
        <input hidden multiple type="file" ref={picker} onChange={e => {
          const added = Array.from(e.target.files)
          if (added.length) change(()=>addDocuments(added,path))
          e.target.value = ''
          setQuery('')
        }}/>
      </div>
      <div className="grid grid-cols-[25%_1fr] px-3 pt-2 items-start">
        <nav aria-label="Cây thư mục" className="overflow-auto max-h-[75vh]">
        <button onClick={home} className="flex items-center gap-1 md:pl-5"><Folder size={15} fill="#ffbb00" stroke="none"/>My Document</button>
        {folders.map(folder=><button key={folder} title={folder} onClick={()=>openFolder(folder)}
          style={{paddingLeft:folder.split('/').length*14}}
          className={'flex w-full items-center gap-1 py-1 text-left hover:bg-blue-50 '+(folder===path && !trash?'bg-blue-100 font-semibold':'')}>
          <Folder size={15} fill="#ffbb00" stroke="none"/>{folder.split('/').pop()}
        </button>)}
        </nav>
        <div className="pl-1.5 min-w-0">
          <div className="flex h-[27px] border-b border-[#ccc]">
            <button title="Lên một cấp" onClick={()=>openFolder(trash ? '/' : path.slice(0,path.lastIndexOf('/')) || '/')} className="bg-[#ddd] px-1"><ArrowUp size={18}/></button>
            <input type="search" className="flex-1 min-w-0 px-1.5 text-gray-700 text-[13px]" placeholder="Nhập từ khóa tìm kiếm" value={query} onChange={e => setQuery(e.target.value)}/>
            <label className="bg-[#005e9c] text-white px-2.5 flex items-center"><Search size={16}/></label>
          </div>
          <div className="h-7 border-b border-[#eee] pl-2 text-[13px]">/ {trash ? 'Thùng rác' : 'My Document' + (path==='/'?'':path)}</div>
          {newName !== null && <form className="flex gap-2 p-2" onSubmit={e=>{
            e.preventDefault()
            const next = (path==='/'?'':path)+'/'+newName.trim()
            change(async()=>{await createFolder(next);openFolder(next)})
          }}>
            <input autoFocus required maxLength={255} aria-label="Tên thư mục" placeholder="Tên thư mục" className="border p-1" value={newName} onChange={e=>setNewName(e.target.value)}/>
            <button disabled={busy || !newName.trim() || newName.includes('/')}>Tạo</button>
            <button type="button" onClick={()=>setNewName(null)}>Hủy</button>
          </form>}
          {error && <p role="alert" className="p-2 text-red-700">{error}</p>}
          {!visible.length && <p className="text-center pt-[106px]">{query ? 'Không tìm thấy tài liệu' : 'Thư mục rỗng'}</p>}
          <div className={grid ? 'grid md:grid-cols-4 gap-3' : ''}>
            {visible.map(item => <div key={item.id} className="flex justify-between p-3 border-b border-gray-200 break-all">
              {trash && item.folder!=='/' ? item.folder+'/' : ''}{item.file.name}
              <div className="flex shrink-0 gap-2 pl-2">
                {!trash && <button title="Tải xuống" onClick={()=>downloadDocument(item)}><Download size={15}/></button>}
                <button title={trash?'Khôi phục':'Chuyển vào thùng rác'} disabled={busy}
                  onClick={()=>change(()=>setDocumentDeleted(item.id,!item.deleted))}>{trash?'Khôi phục':<Trash2 size={15}/>}</button>
              </div>
            </div>)}
          </div>
        </div>
      </div>
    </section>
  )
}
