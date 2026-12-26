// PR1 có thể giữ cả tham chiếu YCN và đơn mua trên dòng YCN.
export function voucherReferences(spec, raw, headerId) {
  const refs = {}
  const id = String(raw.stt_rec || headerId || '').trim()
  if (!id || raw.ln == null) throw new Error('Thiếu khóa dòng chứng từ nguồn.')
  refs[spec.refCol] = id
  refs[spec.lnCol] = raw.ln
  if (spec.refCol === 'stt_rec_ycn' && raw.stt_rec_po1?.trim() && raw.ln_po1 != null) {
    refs.stt_rec_po1 = raw.stt_rec_po1.trim()
    refs.ln_po1 = raw.ln_po1
  }
  return refs
}
