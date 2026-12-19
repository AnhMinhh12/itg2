import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export function LocalQr({ text, size = 112 }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    let active = true
    setUrl('')
    if (text) {
      QRCode.toDataURL(text, { width: 512, margin: 2, errorCorrectionLevel: 'M' })
        .then((image) => {
          if (active) setUrl(image)
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
  }, [text])
  return url ? <img src={url} alt={'QR ' + text} width={size} height={size} className="shrink-0" /> : <div style={{ width: size, height: size }} />
}

/**
 * Industrial HTMP bordered identification tag preview (NVL / TP-BTP / Pallet)
 */
export function IndustrialLabelCard({
  kind = 'Products',
  serial = '',
  product = '',
  productName = '',
  lot = '',
  qty = '',
  uom = 'PCS',
  date = '',
  expiry = '',
  cavity = '—',
  dieNo = '—',
  rev = '—',
  grade = '',
  color = '',
  mixRatio = '—',
  warehouse = '—',
}) {
  const isNvl = kind === 'Materials'
  const isPallet = kind === 'Pallets'
  const headerTitle = isPallet
    ? 'HTMP VIETNAM — PALLET MASTER TAG'
    : isNvl
      ? 'HTMP VIETNAM — TEM NGUYÊN VẬT LIỆU (NVL)'
      : 'HTMP VIETNAM — PART IDENTIFICATION TAG'

  return (
    <div className="border-2 border-[#111] bg-white text-[#111] text-[11.5px] w-full max-w-[460px] font-sans shadow-sm select-text">
      <div className="flex items-center justify-between border-b-2 border-[#111] bg-[#f2f4f7] px-2.5 py-1 font-bold">
        <span className="tracking-tight text-[12px]">{headerTitle}</span>
        <span className="border border-[#146c2e] bg-[#e6f6ec] text-[#146c2e] px-1.5 py-0.5 text-[10px]">QC: Chưa xác nhận</span>
      </div>

      <div className="grid grid-cols-[106px_1fr] border-b border-[#111]">
        <div className="border-r border-[#111] p-1.5 flex flex-col items-center justify-center bg-white">
          <LocalQr text={serial || product || 'HTMP-LOCAL'} size={92} />
          <span className="font-mono text-[9.5px] mt-0.5 truncate max-w-[96px]">{serial}</span>
        </div>
        <div className="divide-y divide-[#111]">
          <div className="grid grid-cols-[82px_1fr]">
            <span className="bg-[#f8f9fa] border-r border-[#111] px-1.5 py-1 font-semibold">{isNvl ? 'Mã NVL' : 'Part No'}</span>
            <span className="px-2 py-1 font-bold font-mono text-[12.5px] text-[#005e9c] truncate">{product || '—'}</span>
          </div>
          <div className="grid grid-cols-[82px_1fr]">
            <span className="bg-[#f8f9fa] border-r border-[#111] px-1.5 py-1 font-semibold">{isNvl ? 'Tên nhựa' : 'Part Name'}</span>
            <span className="px-2 py-1 truncate">{productName || '—'}</span>
          </div>
          <div className="grid grid-cols-2">
            <div className="grid grid-cols-[54px_1fr] border-r border-[#111]">
              <span className="bg-[#f8f9fa] border-r border-[#111] px-1.5 py-1 font-semibold">Lot No</span>
              <span className="px-1.5 py-1 font-mono truncate">{lot || '—'}</span>
            </div>
            <div className="grid grid-cols-[44px_1fr]">
              <span className="bg-[#f8f9fa] border-r border-[#111] px-1.5 py-1 font-semibold">Qty</span>
              <span className="px-1.5 py-1 font-bold">{qty === '' ? '—' : qty} {uom || (isNvl ? 'KG' : 'PCS')}</span>
            </div>
          </div>
          <div className="grid grid-cols-2">
            <div className="grid grid-cols-[54px_1fr] border-r border-[#111]">
              <span className="bg-[#f8f9fa] border-r border-[#111] px-1.5 py-1 font-semibold">Ngày</span>
              <span className="px-1.5 py-1">{date || '—'}</span>
            </div>
            <div className="grid grid-cols-[44px_1fr]">
              <span className="bg-[#f8f9fa] border-r border-[#111] px-1.5 py-1 font-semibold">{isNvl ? 'HSD' : 'Kho'}</span>
              <span className="px-1.5 py-1">{isNvl ? (expiry || '—') : warehouse}</span>
            </div>
          </div>
        </div>
      </div>

      {isNvl ? (
        <div className="grid grid-cols-3 divide-x divide-[#111] text-[10.5px]">
          <div className="px-2 py-1"><b>Grade:</b> {grade || '—'}</div>
          <div className="px-2 py-1"><b>Màu:</b> {color || '—'}</div>
          <div className="px-2 py-1"><b>Trộn:</b> {mixRatio}</div>
        </div>
      ) : isPallet ? (
        <div className="grid grid-cols-3 divide-x divide-[#111] text-[10.5px]">
          <div className="px-2 py-1"><b>Đơn vị:</b> HTMP</div>
          <div className="px-2 py-1"><b>Kiểm tra:</b> Chưa xác nhận</div>
          <div className="px-2 py-1"><b>Serial:</b> {serial}</div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 divide-x divide-[#111] border-b border-[#111] text-[10.5px]">
            <div className="px-2 py-1"><b>Cav No:</b> {cavity}</div>
            <div className="px-2 py-1"><b>Die No:</b> {dieNo}</div>
            <div className="px-2 py-1"><b>Rev/His:</b> {rev}</div>
          </div>
          <div className="px-2 py-1 flex items-center justify-between text-[10px] bg-[#fafbfc]">
            <span className="font-bold">4M CHANGE:</span>
            <span>☐ MOLD</span>
            <span>☐ MATERIAL</span>
            <span>☐ PROCESS</span>
            <span>☐ DESIGN</span>
          </div>
        </>
      )}
    </div>
  )
}

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export async function printLocalLabel({
  serial,
  product,
  productName = '',
  lot = '',
  qty = '—',
  uom = 'PCS',
  date = '',
  kind = 'Products',
  cavity = '—',
  dieNo = '—',
  rev = '—',
  warehouse = '—', mixRatio = '—', serials,
  copies = 1,
}) {
  const count = serials?.length ?? Number(copies)
  if (!serial || serials?.some(v=>!v) || (serials && new Set(serials).size!==count)) throw Error('Serial tem trống hoặc trùng lặp.')
  if (!Number.isSafeInteger(count) || count < 1 || count > 50) throw new Error('Chọn từ 1 đến 50 bản in.')
  const popup = window.open('', '_blank', 'popup,width=720,height=740')
  if (!popup) throw new Error('Trình duyệt đang chặn cửa sổ in.')
  try {
    popup.opener = null
    const codes=serials ?? Array(count).fill(serial)
    const urls=await Promise.all(codes.map(value=>QRCode.toDataURL(String(value),{width:384,margin:4,errorCorrectionLevel:'M'})))
    const isNvl = kind === 'Materials'
    const isPallet = kind === 'Pallets'
    const header = isPallet
      ? 'HTMP VIETNAM — PALLET MASTER TAG'
      : isNvl
        ? 'HTMP VIETNAM — TEM NGUYÊN VẬT LIỆU (NVL)'
        : 'HTMP VIETNAM — PART IDENTIFICATION TAG'

    const cards = Array.from({ length: count }, (_, i) => `
      <article class="tag">
        <div class="hdr">
          <span>${esc(header)}</span>
          <span class="rohs">QC: Chưa xác nhận (#${i + 1})</span>
        </div>
        <div class="main">
          <div class="qrbox">
            <img src="${urls[i]}" alt="${esc(codes[i])}" />
            <div class="ser">${esc(codes[i])}</div>
          </div>
          <table class="info">
            <tr><th>${isNvl ? 'Mã NVL' : 'Part No'}</th><td colspan="3" class="sku">${esc(product)}</td></tr>
            <tr><th>${isNvl ? 'Tên NVL' : 'Part Name'}</th><td colspan="3">${esc(productName || '—')}</td></tr>
            <tr><th>Lot No</th><td>${esc(lot || '—')}</td><th>Qty</th><td><b>${esc(qty)} ${esc(uom)}</b></td></tr>
            <tr><th>Ngày</th><td>${esc(date || '—')}</td><th>Kho</th><td>${esc(warehouse)}</td></tr>
          </table>
        </div>
        ${
          isNvl
            ? `<div class="foot"><span><b>Tỷ lệ trộn:</b> ${esc(mixRatio)}</span><span><b>Trạng thái IQC:</b> Chưa xác nhận</span></div>`
            : isPallet ? `<div class="foot">Pallet · ${esc(codes[i])}</div>` : `<div class="foot"><span><b>Cav:</b> ${esc(cavity)}</span><span><b>Die:</b> ${esc(dieNo)}</span><span><b>Rev:</b> ${esc(rev)}</span><span><b>4M:</b> ☐Mold ☐Mat ☐Proc ☐Des</span></div>`
        }
      </article>
    `).join('')

    const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<title>In tem QR công nghiệp - ${esc(serial)}</title>
<style>
  @page { size: 100mm 65mm; margin: 3mm; }
  body { font-family: Arial, sans-serif; font-size: 11px; margin: 10px; color: #111; }
  .bar { margin-bottom: 10px; display: flex; gap: 8px; }
  .bar button { background: #005e9c; color: #fff; border: 0; padding: 6px 14px; cursor: pointer; font-size: 12.5px; }
  @media print { .bar { display: none; } body { margin: 0; } }
  .tag { box-sizing:border-box; width: 94mm; overflow-wrap:anywhere; border: 1.8px solid #111; margin-bottom: 6mm; page-break-inside: avoid; background: #fff; }
  .hdr { display: flex; justify-content: space-between; align-items: center; background: #eef2f6; border-bottom: 1.5px solid #111; padding: 3px 6px; font-weight: bold; font-size: 10.5px; }
  .rohs { border: 1px solid #146c2e; padding: 1px 4px; font-size: 9px; color: #146c2e; background: #e6f6ec; }
  .main { display: grid; grid-template-columns: 28mm 1fr; border-bottom: 1px solid #111; }
  .qrbox { border-right: 1px solid #111; padding: 3px; text-align: center; }
  .qrbox img { width: 23mm; height: 23mm; display: block; margin: 0 auto; }
  .qrbox .ser { font-family: monospace; font-size: 8.5px; word-break: break-all; margin-top: 2px; }
  table.info { width: 100%; border-collapse: collapse; font-size: 10px; }
  table.info th, table.info td { border-bottom: 1px solid #111; border-right: 1px solid #111; padding: 3px 4px; text-align: left; }
  table.info tr:last-child th, table.info tr:last-child td { border-bottom: 0; }
  table.info td:last-child { border-right: 0; }
  table.info th { background: #f7f8fa; width: 16mm; font-weight: bold; }
  table.info td.sku { font-weight: bold; font-size: 11.5px; font-family: monospace; }
  .foot { display: flex; justify-content: space-between; padding: 3px 6px; font-size: 9.5px; background: #fafbfc; }
@media print { .tag {margin:0} .tag + .tag {break-before:page} }
</style>
</head>
<body>
  <div class="bar">
    <button onclick="window.print()">🖨 In ${count} tem (100×65mm)</button>
    <button style="background:#eee;color:#333;border:1px solid #ccc" onclick="window.close()">Đóng</button>
  </div>
  ${cards}
</body>
</html>`
    popup.document.open()
    popup.document.write(html)
    popup.document.close()
  } catch (error) {
    popup.close()
    throw error
  }
}
