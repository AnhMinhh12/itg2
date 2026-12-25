import { writePgAuditLog } from './pgAuth.js'

// mfkhsx_po_fc replaces today's entire run. Only supported in a single-unit lab.
export async function calculateLabDemand(pool, user) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows: [guard] } = await client.query("SELECT current_setting('itg2.lab',true) AS lab")
    if (process.env.ITG_VOUCHER_LAB !== '1' || guard.lab !== 'itg2_voucher_lab' || user.ma_dvcs !== '001')
      throw Object.assign(Error('Chỉ tính trong lab đơn vị 001.'), {status:403})
    await client.query('SELECT pg_advisory_xact_lock(14825,1)')
    await client.query('LOCK TABLE ph64,ctkhgh,ph81,ct81 IN SHARE MODE')
    const conflict = await client.query(`
      SELECT 1 FROM ph64 WHERE ma_dvcs IS DISTINCT FROM '001'
      UNION ALL
      SELECT 1 FROM ct81 d JOIN ph64 s ON s.stt_rec=d.stt_rec_so1
      LEFT JOIN ph81 h ON h.stt_rec=d.stt_rec
      WHERE s.status IN ('1','2','11') AND
        (h.status IS DISTINCT FROM '2' OR h.ma_ct IS DISTINCT FROM 'HDA' OR h.ma_dvcs IS DISTINCT FROM s.ma_dvcs)
      LIMIT 1`)
    if (conflict.rowCount)
      throw Object.assign(Error('Tạm dừng tính nhu cầu. Kiểm tra đơn vị và phiếu xuất liên kết chưa ở trạng thái 2.'), {status:409})
    const {rows:[result]} = await client.query('SELECT public.mfkhsx_po_fc()::int AS total')
    const {rows:[check]} = await client.query('SELECT count(*)::int AS total FROM mfkhsx_po_fc WHERE date0=current_date')
    if (result.total !== check.total) throw Error('Số dòng nhu cầu không khớp.')
    await writePgAuditLog(client, {action:'CALCULATE',entity:'mfkhsx_po_fc',refId:String(result.total),
      summary:'Tính nhu cầu trong lab',userName:user.username}, true)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK').catch(()=>{})
    throw error
  } finally {
    client.release()
  }
}
