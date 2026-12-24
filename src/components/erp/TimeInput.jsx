import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Clock } from 'lucide-react'

function parseTime(val) {
  const m = /^(\d{1,2}):(\d{1,2})/.exec(String(val || '').trim())
  if (!m) return { h: 0, m: 0 }
  const h = Math.min(23, Math.max(0, Number(m[1]) || 0))
  const min = Math.min(59, Math.max(0, Number(m[2]) || 0))
  return { h, m: min }
}

function pad2(n) {
  return String(n).padStart(2, '0')
}

function formatDisplay(val) {
  const raw = String(val || '').trim()
  if (!raw) return ''
  const m = /^(\d{1,2}):(\d{1,2})/.exec(raw)
  if (!m) return raw
  return `${pad2(Math.min(23, Math.max(0, Number(m[1]) || 0)))}:${pad2(Math.min(59, Math.max(0, Number(m[2]) || 0)))}`
}

/**
 * 3SERP / bootstrap-timepicker style 24-hour time input:
 * HH:mm text input + gray clock button + popover with up/down steppers for hour and minute.
 * Emits HH:mm:00 (24h) via onChange(nextValue) to stay compatible with backend PL/pgSQL.
 */
export default function TimeInput({ value = '', onChange, disabled = false, className = '' }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(() => formatDisplay(value))
  const [hourDraft, setHourDraft] = useState(null)
  const [minDraft, setMinDraft] = useState(null)
  const rootRef = useRef(null)

  useEffect(() => {
    setText(formatDisplay(value))
  }, [value])

  useEffect(() => {
    if (!open) {
      setHourDraft(null)
      setMinDraft(null)
      return
    }
    function onDocDown(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const { h, m } = parseTime(text || value)

  function emit(nextH, nextM) {
    const hh = ((nextH % 24) + 24) % 24
    const mm = ((nextM % 60) + 60) % 60
    const display = `${pad2(hh)}:${pad2(mm)}`
    setText(display)
    setHourDraft(null)
    setMinDraft(null)
    onChange?.(`${display}:00`)
  }

  function commitHour(raw) {
    const digits = String(raw ?? '').replace(/\D/g, '')
    if (digits === '') return emit(0, m)
    emit(Math.min(23, Math.max(0, Number(digits))), m)
  }

  function commitMin(raw) {
    const digits = String(raw ?? '').replace(/\D/g, '')
    if (digits === '') return emit(h, 0)
    emit(h, Math.min(59, Math.max(0, Number(digits))))
  }

  function handleTextChange(e) {
    const raw = e.target.value
    setText(raw)
    if (!raw.trim()) {
      onChange?.('')
      return
    }
    const match = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/.exec(raw.trim())
    if (match) {
      const hh = Math.min(23, Math.max(0, Number(match[1]) || 0))
      const mm = Math.min(59, Math.max(0, Number(match[2]) || 0))
      const ss = match[3] ? pad2(Math.min(59, Math.max(0, Number(match[3]) || 0))) : '00'
      onChange?.(`${pad2(hh)}:${pad2(mm)}:${ss}`)
    }
  }

  function handleBlur() {
    if (!text.trim()) return
    const parsed = parseTime(text)
    emit(parsed.h, parsed.m)
  }

  return (
    <span ref={rootRef} className={`relative flex items-stretch h-[27px] w-full min-w-0 border border-[#cfd6dc] bg-white focus-within:border-[#005e9c] ${className}`}>
      <input
        type="text"
        inputMode="numeric"
        disabled={disabled}
        placeholder="00:00"
        value={text}
        onChange={handleTextChange}
        onBlur={handleBlur}
        onFocus={() => !disabled && setOpen(true)}
        className="flex-1 min-w-0 px-2 text-[13px] outline-none bg-transparent disabled:bg-[#f5f6f8]"
      />
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        title="Chọn giờ (24h)"
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className="w-[30px] shrink-0 bg-[#eee] hover:bg-[#e3e7eb] border-l border-[#cfd6dc] inline-flex items-center justify-center text-[#555] cursor-pointer disabled:opacity-50"
      >
        <Clock className="w-3.5 h-3.5" />
      </button>

      {open && !disabled && (
        <div
          role="dialog"
          aria-label="Chọn giờ 24h"
          className="absolute left-0 top-[calc(100%+6px)] z-50 w-[148px] bg-white border border-[#cfd6dc] shadow-[0_3px_10px_rgba(0,0,0,0.16)] px-3 py-2.5 select-none"
        >
          {/* Upward caret matching 1002 timepicker */}
          <span className="absolute -top-[7px] left-4 w-3 h-3 bg-white border-l border-t border-[#cfd6dc] rotate-45" />
          <div className="grid grid-cols-[1fr_auto_1fr] items-center justify-items-center gap-x-1.5 gap-y-1.5 text-[13px] text-[#555]">
            <button
              type="button"
              tabIndex={-1}
              title="Tăng giờ"
              onClick={() => emit(h + 1, m)}
              className="w-9 h-7 inline-flex items-center justify-center hover:bg-[#eef3f8] text-[#333] cursor-pointer"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <span />
            <button
              type="button"
              tabIndex={-1}
              title="Tăng phút"
              onClick={() => emit(h, m + 1)}
              className="w-9 h-7 inline-flex items-center justify-center hover:bg-[#eef3f8] text-[#333] cursor-pointer"
            >
              <ChevronUp className="w-4 h-4" />
            </button>

            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              aria-label="Giờ"
              value={hourDraft !== null ? hourDraft : pad2(h)}
              onFocus={(e) => {
                setHourDraft(pad2(h))
                e.target.select()
              }}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 2)
                setHourDraft(digits)
                if (digits.length === 2) commitHour(digits)
              }}
              onBlur={() => {
                if (hourDraft !== null) commitHour(hourDraft)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && hourDraft !== null) commitHour(hourDraft)
              }}
              className="w-[40px] h-[30px] text-center border border-[#cfd6dc] text-[13px] text-[#444] outline-none focus:border-[#005e9c]"
            />
            <span className="font-semibold text-[#555]">:</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              aria-label="Phút"
              value={minDraft !== null ? minDraft : pad2(m)}
              onFocus={(e) => {
                setMinDraft(pad2(m))
                e.target.select()
              }}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 2)
                setMinDraft(digits)
                if (digits.length === 2) commitMin(digits)
              }}
              onBlur={() => {
                if (minDraft !== null) commitMin(minDraft)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && minDraft !== null) commitMin(minDraft)
              }}
              className="w-[40px] h-[30px] text-center border border-[#cfd6dc] text-[13px] text-[#444] outline-none focus:border-[#005e9c]"
            />

            <button
              type="button"
              tabIndex={-1}
              title="Giảm giờ"
              onClick={() => emit(h - 1, m)}
              className="w-9 h-7 inline-flex items-center justify-center hover:bg-[#eef3f8] text-[#333] cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <span />
            <button
              type="button"
              tabIndex={-1}
              title="Giảm phút"
              onClick={() => emit(h, m - 1)}
              className="w-9 h-7 inline-flex items-center justify-center hover:bg-[#eef3f8] text-[#333] cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </span>
  )
}
