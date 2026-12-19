import { useRef } from 'react'
import { Calendar, X } from 'lucide-react'

function isoToVn(val) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(val || '').trim())
  if (!m) return String(val || '')
  if (Number(m[1]) <= 1900) return ''
  return `${m[3]}/${m[2]}/${m[1]}`
}

function vnToIso(val) {
  const s = String(val || '').trim()
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s)
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s)
  return iso ? iso[0] : s
}

/**
 * 3SERP / Ace Admin style date input: dd/MM/yyyy text + clear (×) + gray calendar button.
 * Emits ISO YYYY-MM-DD (or raw text if user types partial) via onChange(nextValue).
 */
export default function DateInput({ value = '', onChange, required = false, disabled = false, format = 'iso', className = '' }) {
  const pickerRef = useRef(null)
  const display = format === 'vn' ? String(value || '') : isoToVn(value)
  const isoVal = vnToIso(value)
  const nativeVal = /^\d{4}-\d{2}-\d{2}$/.test(isoVal) ? isoVal : ''

  function handleText(e) {
    const raw = e.target.value
    onChange?.(format === 'vn' ? raw : vnToIso(raw))
  }

  function handlePick(e) {
    const picked = e.target.value
    onChange?.(format === 'vn' ? isoToVn(picked) : picked)
  }

  function openPicker() {
    if (disabled || !pickerRef.current) return
    if (typeof pickerRef.current.showPicker === 'function') {
      try { pickerRef.current.showPicker(); return } catch {}
    }
    pickerRef.current.focus()
    pickerRef.current.click()
  }

  return (
    <span className={`relative flex items-stretch h-[27px] w-full min-w-0 border border-[#cfd6dc] bg-white focus-within:border-[#005e9c] ${className}`}>
      <input
        type="text"
        disabled={disabled}
        required={required}
        placeholder="dd/MM/yyyy"
        value={display}
        onChange={handleText}
        className="flex-1 min-w-0 px-2 text-[13px] outline-none bg-transparent disabled:bg-[#f5f6f8]"
      />
      {!disabled && display && (
        <button
          type="button"
          tabIndex={-1}
          title="Xóa ngày"
          onClick={() => onChange?.('')}
          className="w-5 shrink-0 inline-flex items-center justify-center text-[#9aa2a9] hover:text-[#333] cursor-pointer"
        >
          <X className="w-3 h-3" />
        </button>
      )}
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        title="Chọn ngày"
        onClick={openPicker}
        className="w-[30px] shrink-0 bg-[#eee] hover:bg-[#e3e7eb] border-l border-[#cfd6dc] inline-flex items-center justify-center text-[#555] cursor-pointer disabled:opacity-50"
      >
        <Calendar className="w-3.5 h-3.5" />
      </button>
      <input
        ref={pickerRef}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        value={nativeVal}
        onChange={handlePick}
        className="sr-only"
      />
    </span>
  )
}
