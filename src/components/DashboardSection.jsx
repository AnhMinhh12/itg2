import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'

export function DashboardSection({
  id,
  title,
  defaultOpen = true,
  children,
  minHeight,
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <section
      id={id}
      className="dashboard-anchor bg-white border border-[#e5e5e5] rounded-[2px] mb-4"
    >
      <div className="bg-[#f6f7f9] border-b border-[#e5e5e5] px-3 py-2 flex items-center">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="erp-block-title inline-flex items-center gap-2 text-[13.5px] font-semibold uppercase tracking-[0.01em] cursor-pointer bg-transparent border-0 p-0 text-left"
        >
          {open ? (
            <ChevronDown className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 shrink-0" />
          )}
          <span>{title}</span>
        </button>
      </div>
      {open && (
        <div
          className="bg-[#f7f8fa] px-3.5 py-2.5"
          style={minHeight ? { minHeight } : undefined}
        >
          {children}
        </div>
      )}
    </section>
  )
}
