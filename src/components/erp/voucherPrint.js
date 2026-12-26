import { businessDate } from '../../data/voucherPricing.js'

const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín']
const UNITS = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ']

function readTriple(n, full) {
  const tr = Math.floor(n / 100)
  const ch = Math.floor((n % 100) / 10)
  const dv = n % 10
  const parts = []
  if (tr > 0 || full) {
    parts.push(DIGITS[tr], 'trăm')
  }
  if (ch > 1) {
    parts.push(DIGITS[ch], 'mươi')
    if (dv === 1) parts.push('mốt')
    else if (dv === 4) parts.push('tư')
    else if (dv === 5) parts.push('lăm')
    else if (dv > 0) parts.push(DIGITS[dv])
  } else if (ch === 1) {
    parts.push('mười')
    if (dv === 5) parts.push('lăm')
    else if (dv > 0) parts.push(DIGITS[dv])
  } else if (dv > 0) {
    if (tr > 0 || full) parts.push('lẻ')
    parts.push(DIGITS[dv])
  }
  return parts.join(' ')
}

export function amountToVietnameseWords(amount, currency = 'VND') {
  const code = String(currency || 'VND').trim().toUpperCase()
  const value = Number(amount)
  if (!Number.isFinite(value)) return ''
  const [integer, decimals] = Math.abs(value).toFixed(code==='VND'?0:5).split('.')
  const fraction = decimals?.replace(/0+$/, '')
  const num = Number(integer)
  const unitLabel = ({USD:'đô la Mỹ',VND:'đồng',EUR:'euro',JPY:'yên Nhật'})[code] || code
  const groups = []
  let rem = num
  while (rem > 0) {
    groups.push(rem % 1000)
    rem = Math.floor(rem / 1000)
  }
  const words = value<0 ? ['âm'] : []
  if (!num) words.push('không')
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] === 0) continue
    const text = readTriple(groups[i], i < groups.length - 1)
    words.push(text, UNITS[i] || '')
  }
  if (fraction) words.push('phẩy', ...Array.from(fraction,d=>DIGITS[Number(d)]))
  const sentence = words.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
  return sentence.charAt(0).toUpperCase() + sentence.slice(1) + ` ${unitLabel}${fraction?'':' chẵn'}.`
}

const FORM_TEMPLATES = {
  PND: { code: 'Mẫu số 01 - VT', sub: '(Ban hành theo Thông tư số 200/2014/TT-BTC)', sigs: ['Người lập phiếu', 'Người giao hàng', 'Thủ kho', 'Kế toán trưởng'] },
  PXA: { code: 'Mẫu số 02 - VT', sub: '(Ban hành theo Thông tư số 200/2014/TT-BTC)', sigs: ['Người lập phiếu', 'Người nhận hàng', 'Thủ kho', 'Giám đốc / Trưởng BP'] },
  PXB: { code: 'Mẫu số 03 - VT', sub: '(Phiếu xuất điều chuyển nội bộ)', sigs: ['Người lập phiếu', 'Kho xuất', 'Người vận chuyển', 'Kho nhận'] },
  HDA: { code: 'Mẫu số 02 - BH', sub: '(Phiếu xuất kho kiêm bán hàng)', sigs: ['Người lập phiếu', 'Khách hàng nhận', 'Thủ kho', 'Kế toán trưởng'] },
  DX2: { code: 'Mẫu số 02 - GH', sub: '(Phiếu xuất kho giao hàng)', sigs: ['Người lập phiếu', 'Người giao hàng', 'Khách hàng nhận', 'Thủ kho'] },
  RQ1: { code: 'BM-KD-04', sub: '(Phiếu yêu cầu đổi, trả hàng bán)', sigs: ['Nhân viên KD', 'Khách hàng', 'QC kiểm tra', 'Phê duyệt'] },
  RQ2: { code: 'BM-MH-05', sub: '(Phiếu yêu cầu xuất đổi, trả lại NCC)', sigs: ['Nhân viên MH', 'QC kiểm tra', 'Thủ kho', 'Phê duyệt'] },
  HDF: { code: 'Mẫu số 01 - TL', sub: '(Phiếu nhận hàng bán bị trả lại)', sigs: ['Người lập phiếu', 'Đại diện khách hàng', 'Thủ kho', 'Kế toán trưởng'] },
  PR1: { code: 'Mẫu số 01 - MH', sub: '(Phiếu nhập hàng mua từ nhà cung cấp)', sigs: ['Người lập phiếu', 'Người giao hàng', 'Thủ kho', 'Kế toán trưởng'] },
  PXC: { code: 'Mẫu số 02 - TL', sub: '(Phiếu xuất trả lại nhà cung cấp)', sigs: ['Người lập phiếu', 'Đại diện NCC', 'Thủ kho', 'Kế toán trưởng'] },
  YCN: { code: 'BM-MH-03', sub: '(Phiếu yêu cầu nhập hàng mua)', sigs: ['Người lập yêu cầu', 'Bộ phận Mua hàng', 'Thủ kho', 'Phê duyệt'] },
  PR0: { code: 'BM-MH-01', sub: '(Phiếu yêu cầu mua hàng)', sigs: ['Người đề xuất', 'Trưởng bộ phận', 'Bộ phận Mua hàng', 'Ban Giám đốc'] },
  BG0: { code: 'BM-MH-04', sub: '(Bảng cập nhật báo giá nhà cung cấp)', sigs: ['Nhân viên mua hàng', 'Trưởng phòng MH', 'Kiểm soát', 'Phê duyệt'] },
  TO2: { code: 'BM-KD-03', sub: '(Lệnh giao hàng / Chỉ thị xuất lô)', sigs: ['Người lập lệnh', 'Bộ phận Kho', 'Vận chuyển', 'Trưởng phòng KD'] },
  DXV: { code: 'BM-KH-01', sub: '(Phiếu yêu cầu xuất kho vật tư)', sigs: ['Người đề xuất', 'Trưởng bộ phận', 'Thủ kho', 'Phê duyệt'] },
  DNV: { code: 'BM-KH-02', sub: '(Phiếu yêu cầu nhập kho)', sigs: ['Người đề xuất', 'Trưởng bộ phận', 'Thủ kho', 'Phê duyệt'] },
  KK0: { code: 'Mẫu số 05 - VT', sub: '(Biên bản kiểm kê vật tư, hàng hóa)', sigs: ['Người lập biểu', 'Thủ kho', 'Ban kiểm kê', 'Kế toán trưởng'] },
  SO1: { code: 'BM-KD-02', sub: '(Đơn đặt hàng / Hợp đồng bán hàng)', sigs: ['Nhân viên kinh doanh', 'Trưởng phòng KD', 'Kế toán công nợ', 'Đại diện khách hàng'] },
  SQ1: { code: 'BM-KD-01', sub: '(Bảng chào giá sản phẩm)', sigs: ['Người lập báo giá', 'Trưởng phòng KD', 'Ban Giám đốc', 'Xác nhận khách hàng'] },
  PO1: { code: 'BM-MH-02', sub: '(Đơn đặt hàng nhà cung cấp)', sigs: ['Nhân viên mua hàng', 'Trưởng phòng MH', 'Ban Giám đốc', 'Xác nhận NCC'] },
  PD1: { code: 'BM-SX-01', sub: '(Lệnh sản xuất xưởng đúc / lắp ráp)', sigs: ['Người lập lệnh', 'Kế hoạch SX', 'Tổ trưởng vận hành', 'QC xác nhận'] },
  PD2: { code: 'BM-SX-02', sub: '(Lệnh sản xuất công đoạn trộn)', sigs: ['Người lập lệnh', 'Kế hoạch SX', 'Tổ trưởng trộn', 'QC xác nhận'] },
  IQC: { code: 'BM-QC-01', sub: '(Biên bản kiểm tra chất lượng đầu vào IQC)', sigs: ['Nhân viên IQC', 'Bộ phận Kho / MH', 'Trưởng nhóm QC', 'Phê duyệt QA/QC'] },
  PQC: { code: 'BM-QC-02', sub: '(Biên bản kiểm tra chất lượng công đoạn IPQC)', sigs: ['Nhân viên IPQC', 'Tổ trưởng SX', 'Trưởng nhóm QC', 'Phê duyệt QA/QC'] },
  PSR: { code: 'BM-QC-03', sub: '(Phiếu tuyển chọn hàng hóa)', sigs: ['Nhân viên QC', 'Bộ phận Kho', 'Trưởng nhóm QC', 'Phê duyệt'] },
  QCC: { code: 'BM-QC-04', sub: '(Phiếu theo dõi phản hồi chất lượng khách hàng)', sigs: ['Người tiếp nhận', 'Bộ phận Sản xuất', 'Trưởng phòng QA/QC', 'Ban Giám đốc'] },
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function fmtDateParts(raw) {
  if (!raw) {
    const d = new Date()
    return { day: String(d.getDate()).padStart(2, '0'), month: String(d.getMonth() + 1).padStart(2, '0'), year: d.getFullYear() }
  }
  const s = String(raw).includes('T') ? businessDate(raw) : String(raw).trim()
  const vn = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (vn) return { day: vn[1].padStart(2, '0'), month: vn[2].padStart(2, '0'), year: vn[3] }
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (iso) return { day: iso[3], month: iso[2], year: iso[1] }
  return { day: '...', month: '...', year: '2026' }
}

export function printVoucherDocument({ view, fields = {}, visible = [], rows = [], totals = {} }) {
  const popup = window.open('', '_blank', 'popup,width=980,height=780')
  if (!popup) throw new Error('Trình duyệt đang chặn cửa sổ in phiếu.')

  const tpl = FORM_TEMPLATES[view.code] || {
    code: `BM-${view.code}`,
    sub: '(Biểu mẫu chứng từ nội bộ 3SERP / 3SMES)',
    sigs: ['Người lập phiếu', 'Bộ phận liên quan', 'Kiểm soát', 'Phê duyệt'],
  }

  const dt = fmtDateParts(fields.ngay_ct || fields.ngay_lct || fields.create_date)
  const orderColumns=['ma_vt','ten_vt','dvt','so_luong',view.code==='PO1'?'gia_mua_nt':'gia_nt2',view.code==='PO1'?'tien_mua_nt':'tien_nt2','ck_nt','thue_nt']
  const printCols=['SO1','PO1'].includes(view.code)
    ? orderColumns.map(key=>visible.find(c=>c.key===key)).filter(Boolean)
    : visible.slice(0,9)
  const currency = fields.ma_nt || 'VND'

  const metaPairs = [
    ['Đối tượng / Mã KH-NCC', [fields.ma_kh || fields.ma_ncc, fields.ten_kh].filter(Boolean).join(' - ')],
    ['Người liên hệ', fields.ong_ba || fields.ma_nv || fields.employee_code],
    ['Địa chỉ', fields.dia_chi],
    ['Kho hàng', [fields.ma_kho, fields.ma_khon ? `→ ${fields.ma_khon}` : ''].filter(Boolean).join(' ')],
    ['Tham chiếu / Số ĐH', fields.so_dh || fields.so_hd || fields.so_ct_so1_goc || fields.mes_scheduling_code],
    ['Diễn giải / Nội dung', fields.dien_giai || fields.ghi_chu],
  ].filter(([, val]) => String(val || '').trim() !== '')

  const tableRowsHtml = (rows.length ? rows : [{}])
    .map((r, idx) => {
      const cells = printCols
        .map((c) => {
          const v = r[c.label] ?? ''
          const align = c.align === 'right' || /số lượng|giá|tiền|sl|tồn/i.test(c.label) ? 'right' : c.align === 'center' ? 'center' : 'left'
          const num = Number(v)
          const txt = align === 'right' && v !== '' && Number.isFinite(num) ? num.toLocaleString('vi-VN',{maximumFractionDigits:5}) : esc(v)
          return `<td style="text-align:${align}">${txt}</td>`
        })
        .join('')
      return `<tr><td style="text-align:center">${idx + 1}</td>${cells}</tr>`
    })
    .join('')

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<title>In phiếu ${esc(fields.so_ct || view.code)} - ${esc(view.label)}</title>
<style>
  @page { size: A4; margin: 12mm; }
  tr,.sigs,.summary { break-inside:avoid } td,th { overflow-wrap:anywhere }
  body { font-family: "Times New Roman", Arial, serif; font-size: 13px; color: #111; margin: 0; padding: 14px 20px; }
  .toolbar { display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 12px; font-family: Arial, sans-serif; }
  .toolbar button { background: #005e9c; color: #fff; border: 0; padding: 6px 16px; font-size: 13px; cursor: pointer; }
  .toolbar button.sec { background: #eee; color: #333; border: 1px solid #ccc; }
  @media print { .toolbar { display: none; } body { padding: 0; } }
  .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1.5px solid #222; padding-bottom: 8px; }
  .company h2 { margin: 0; font-size: 14.5px; text-transform: uppercase; }
  .company p { margin: 2px 0; font-size: 12px; color: #333; }
  .form-code { text-align: right; font-size: 12px; }
  .form-code strong { display: block; font-size: 13px; }
  .title-box { text-align: center; margin: 14px 0 12px; }
  .title-box h1 { margin: 0; font-size: 20px; text-transform: uppercase; letter-spacing: 0.5px; }
  .title-box .sub { margin-top: 4px; font-style: italic; font-size: 13px; }
  .title-box .docno { margin-top: 3px; font-weight: bold; font-size: 13px; }
  .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 20px; margin-bottom: 12px; font-size: 13px; }
  .meta div.full { grid-column: 1 / -1; }
  table.grid { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 12.5px; }
  table.grid th, table.grid td { border: 1px solid #222; padding: 5px 6px; }
  table.grid th { background: #f2f4f7; text-align: center; font-weight: bold; }
  .summary { margin-top: 10px; display: flex; justify-content: flex-end; }
  .summary table { border-collapse: collapse; min-width: 290px; font-size: 13px; }
  .summary td { padding: 3px 8px; }
  .summary td.val { text-align: right; font-weight: bold; }
  .words { margin-top: 8px; font-style: italic; font-size: 13px; }
  .sigs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 22px; text-align: center; page-break-inside: avoid; }
  .sigs strong { display: block; font-size: 13px; }
  .sigs em { font-size: 11.5px; color: #444; }
  .sigs .space { height: 68px; }
</style>
</head>
<body>
  <div class="toolbar">
    <style id="paper"></style>
    <button onclick="document.getElementById('paper').textContent='';window.print()">In A4</button>
    <button onclick="document.getElementById('paper').textContent='@page{size:A5 landscape;margin:7mm} @media print{table.grid td,table.grid th,.sigs strong,.summary table,.meta{font-size:10px}.sigs .space{height:10mm}}';window.print()">In A5 ngang</button>
    <button class="sec" onclick="window.close()">Đóng</button>
  </div>
  <div class="top">
    <div class="company">
      <h2>CÔNG TY CỔ PHẦN HTMP VIỆT NAM</h2>
      <p>Đơn vị cơ sở: ${esc(fields.ma_dvcs || '001')} - HTMP Quang Minh · KCN Quang Minh, Mê Linh, Hà Nội</p>
      <p>Hệ thống quản trị: 3SERP / 3SMES (Bản in chứng từ nội bộ)</p>
    </div>
    <div class="form-code">
      <strong>${esc(tpl.code)}</strong>
      <span>${esc(tpl.sub)}</span><br/>
      <span>Loại tiền: <b>${esc(currency)}</b>${fields.ty_gia ? ` · Tỷ giá: ${esc(fields.ty_gia)}` : ''}</span>
    </div>
  </div>

  <div class="title-box">
    <h1>${esc(view.label)}</h1>
    <div class="sub">Ngày ${esc(dt.day)} tháng ${esc(dt.month)} năm ${esc(dt.year)}</div>
    <div class="docno">Số chứng từ: ${esc(fields.so_ct || '(Chưa cấp số)')}</div>
  </div>

  <div class="meta">
    ${metaPairs.map(([k, v], idx) => `<div class="${idx === metaPairs.length - 1 && metaPairs.length % 2 === 1 ? 'full' : ''}"><b>${esc(k)}:</b> ${esc(v)}</div>`).join('')}
  </div>

  <table class="grid">
    <thead>
      <tr>
        <th style="width:34px">STT</th>
        ${printCols.map((c) => `<th>${esc(c.caption ?? c.label)}</th>`).join('')}
      </tr>
    </thead>
    <tbody>${tableRowsHtml}</tbody>
  </table>

  <div class="summary">
    <table>
      <tr><td>Tổng số lượng:</td><td class="val">${Number(totals.qty || 0).toLocaleString('vi-VN',{maximumFractionDigits:5})}</td></tr>
      ${totals.amount ? `<tr><td>Cộng tiền hàng:</td><td class="val">${Number(totals.amount).toLocaleString('vi-VN',{maximumFractionDigits:5})} ${esc(currency)}</td></tr>` : ''}
      ${totals.discount ? `<tr><td>Chiết khấu:</td><td class="val">${Number(totals.discount).toLocaleString('vi-VN',{maximumFractionDigits:5})} ${esc(currency)}</td></tr>` : ''}
      ${totals.duty ? `<tr><td>Thuế nhập khẩu:</td><td class="val">${Number(totals.duty).toLocaleString('vi-VN',{maximumFractionDigits:5})} ${esc(currency)}</td></tr>` : ''}
      ${totals.costs ? `<tr><td>Chi phí:</td><td class="val">${Number(totals.costs).toLocaleString('vi-VN',{maximumFractionDigits:5})} ${esc(currency)}</td></tr>` : ''}
      ${totals.tax ? `<tr><td>Tiền thuế GTGT:</td><td class="val">${Number(totals.tax).toLocaleString('vi-VN',{maximumFractionDigits:5})} ${esc(currency)}</td></tr>` : ''}
      ${totals.grandTotal ? `<tr style="border-top:1px solid #222"><td><b>Tổng cộng thanh toán:</b></td><td class="val">${Number(totals.grandTotal).toLocaleString('vi-VN',{maximumFractionDigits:5})} ${esc(currency)}</td></tr>` : ''}
    </table>
  </div>

  ${totals.grandTotal > 0 ? `<div class="words"><b>Tổng số tiền (viết bằng chữ):</b> ${esc(amountToVietnameseWords(totals.grandTotal, currency))}</div>` : ''}

  <div class="sigs">
    ${tpl.sigs.map((s) => `<div><strong>${esc(s)}</strong><em>(Ký, ghi rõ họ tên)</em><div class="space"></div></div>`).join('')}
  </div>
</body>
</html>`

  popup.document.open()
  popup.document.write(html)
  popup.document.close()
}
