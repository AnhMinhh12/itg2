import { useEffect, useState, useImperativeHandle, forwardRef } from 'react'
import { Plus, Trash2, Search } from 'lucide-react'
import { localRows } from '../../services/api'
import Lookup from './Lookup'

const MasterDetailGrid = forwardRef(function MasterDetailGrid({ spec, parentData, isNew }, ref) {
  const [rows, setRows] = useState([])
  const [deletedIds, setDeletedIds] = useState([])
  const [loading, setLoading] = useState(false)
  const [lookup, setLookup] = useState(null)

  const [loadError,setLoadError]=useState('')
  const [original] = useState(()=>({...parentData}))
  const parentVal = String(original?.[spec.parentKey] || '').trim()

  useEffect(() => {
    let active = true
    setDeletedIds([])
    if (isNew || !parentVal) return
    setLoading(true)
    localRows(spec.childTable,{[spec.childKey]:parentVal})
      .then(list=>{
        if (!active) return
        const match = r => String(r[spec.childKey]??'').trim().toLowerCase()===parentVal.toLowerCase() &&
          (spec.extraCopyKeys||[]).every(([p,c])=>original[p]==null || String(original[p]).trim()===String(r[c]??'').trim())
        setRows(list.filter(match).map(r=>({...r,_dirty:false})))
      })
      .catch(err=>{if(active)setLoadError(err.message)})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [spec.childTable, spec.childKey, parentVal])

  useImperativeHandle(ref, () => ({
    operations(latestParent) {
      if(loading || loadError)throw Error(loadError || 'Đang tải chi tiết.')
      const operations=[]
      const table=spec.childTable
      const fkVal = String(latestParent?.[spec.parentKey] || parentVal || '').trim()
      if (!fkVal) throw Error('Thiếu mã liên kết '+spec.parentKey)
      const relink = fkVal!==parentVal || (spec.extraCopyKeys||[]).some(([p])=>original[p]!==latestParent[p])
      if (deletedIds.length) operations.push({table,remove:deletedIds})
      for (const r of rows) {
        if (!r._dirty && r.id && !relink) continue
        const payload = { [spec.childKey]: fkVal }
        for (const [pKey, cKey] of spec.extraCopyKeys || []) {
          if (latestParent?.[pKey] !== undefined) payload[cKey] = latestParent[pKey]
        }
        for (const col of spec.columns) {
          if (r[col.key] !== undefined) payload[col.key] = r[col.key]
        }
        if (r.id || spec.columns.some(c=>String(r[c.key]??'').trim())) operations.push({table,id:r.id,values:payload})
      }
      return operations
    },
  }))

  const addLine = () => {
    const blank = { _dirty: true }
    for (const c of spec.columns) blank[c.key] = ''
    setRows((prev) => [...prev, blank])
  }

  const changeCell = (idx, key, val) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [key]: val, _dirty: true } : r)))
  }

  const removeLine = (idx) => {
    const target = rows[idx]
    if (target?.id) setDeletedIds((prev) => [...prev, target.id])
    setRows((prev) => prev.filter((_, i) => i !== idx))
  }

  return (
    <div className="border-t border-[#d5dbe1] bg-[#fafbfc] px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12.5px] font-semibold text-[#005e9c]">
          {spec.title} ({rows.length} dòng)
        </span>
        <button
          type="button"
          disabled={loading || !!loadError} onClick={addLine}
          className="h-7 px-2.5 bg-[#005e9c] hover:bg-[#004a7c] text-white text-[12px] inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Thêm dòng chi tiết
        </button>
      </div>

      {loadError&&<p role="alert" className="text-red-700">{loadError}</p>}
      <div className="max-h-[210px] overflow-auto bg-white border border-[#cfd6dc] gf-scroll">
        <table className="w-full border-collapse text-[12.5px]">
          <thead className="sticky top-0 bg-[#eef3f8] border-b border-[#cfd6dc] z-10">
            <tr>
              <th className="w-9 py-1.5 px-2 text-center border-r border-[#dce1e6]">#</th>
              {spec.columns.map((col) => (
                <th
                  key={col.key}
                  style={{ minWidth: col.width || 100 }}
                  className="py-1.5 px-2 text-center border-r border-[#dce1e6] font-semibold text-[#333]"
                >
                  {col.label}
                </th>
              ))}
              <th className="w-9 py-1.5 px-2 text-center">Xóa</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={spec.columns.length + 2} className="py-4 text-center text-[#7b8087]">
                  Đang nạp dòng chi tiết…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={spec.columns.length + 2} className="py-4 text-center text-[#7b8087]">
                  Chưa có dòng thành phần — bấm &ldquo;Thêm dòng chi tiết&rdquo; để khai báo.
                </td>
              </tr>
            ) : (
              rows.map((r, idx) => (
                <tr key={r.id ?? `new-${idx}`} className="border-b border-[#ebeff3] hover:bg-[#f5f9fd]">
                  <td className="py-1 px-2 text-center text-[#666] border-r border-[#ebeff3]">{idx + 1}</td>
                  {spec.columns.map((col) => (
                    <td key={col.key} className="p-0.5 border-r border-[#ebeff3]">
                      <div className="flex items-center">
                        <input
                          type="text"
                          aria-label={col.label}
                          value={r[col.key] ?? ''}
                          onChange={(e) => changeCell(idx, col.key, e.target.value)}
                          className={`w-full min-w-0 h-6 px-1.5 outline-none bg-transparent ${
                            col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                          }`}
                        />
                        {col.lookup && (
                          <button
                            type="button"
                            title={'Chọn ' + col.label}
                            onClick={() => setLookup({ key: col.key, label: col.label.replace(/ \*$/, ''), value: r[col.key] ?? '', rowIndex: idx })}
                            className="px-1 text-[#666] hover:text-[#005e9c] cursor-pointer shrink-0"
                          >
                            <Search className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </td>
                  ))}
                  <td className="py-1 px-2 text-center">
                    <button
                      type="button"
                      title="Xóa dòng"
                      onClick={() => removeLine(idx)}
                      className="text-red-600 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {lookup && (
        <Lookup
          field={lookup}
          close={() => setLookup(null)}
          select={(val) => {
            changeCell(lookup.rowIndex, lookup.key, val)
            setLookup(null)
          }}
        />
      )}
    </div>
  )
})

export default MasterDetailGrid
