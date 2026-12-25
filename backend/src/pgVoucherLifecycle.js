// Evidence-backed voucher lifecycle guards (downstream references + multi-level approval).
// Active in lab mode (ITG_VOUCHER_LAB=1) until full production rollout is approved.

const DOWNSTREAM_REFS = {
  ph64: [
    { child: 'ct96', header: 'ph96', col: 'stt_rec_so1', label: 'Lệnh giao hàng (TO2)' },
    { child: 'ct81', header: 'ph81', col: 'stt_rec_so1', label: 'Phiếu xuất bán (HDA)' },
    { child: 'ctlsx', header: 'phlsx', col: 'stt_rec_so1', label: 'Lệnh sản xuất (PD1)' },
  ],
  phlsx: [
    { child: 'ct84', header: 'ph84', col: 'stt_rec_pd1', label: 'Phiếu xuất kho (PXA)' },
    { child: 'ct74', header: 'ph74', col: 'stt_rec_pd1', label: 'Phiếu nhập kho (PND)' },
  ],
  ph94: [
    { child: 'ctycn', header: 'phycn', col: 'stt_rec_po1', label: 'Yêu cầu nhập (YCN)' },
    { child: 'ct77', header: 'ph77', col: 'stt_rec_po1', label: 'Phiếu nhập hàng (PR1)' },
  ],
  ph91: [
    { child: 'ct94', header: 'ph94', col: 'stt_rec_pr0', label: 'Đơn hàng mua (PO1)' },
  ],
  ph84: [
    { child: 'ct74', header: 'ph74', col: 'stt_rec_pxa', label: 'Phiếu nhập kho (PND)' },
  ],
  ph74: [
    { child: 'ct84', header: 'ph84', col: 'stt_rec_pnd', label: 'Phiếu xuất kho (PXA)' },
  ],
}

// Strict multi-level approval sequences verified from sys_dmtt on erp_full.
export const MULTI_LEVEL_WORKFLOWS = {
  ph61: {
    ma_ct: 'SQ1',
    transitions: {
      '0': ['1', '15'],
      '1': ['0', '2', '14', '15'],
      '2': ['1', '3', '14', '15'],
      '3': ['2', '4', '14', '15'],
      '4': ['3', '13', '15'],
      '14': ['0'],
      '13': [],
      '15': [],
    },
  },
  ph91: {
    ma_ct: 'PR0',
    transitions: {
      '0': ['1', '15'],
      '1': ['0', '2', '14', '15'],
      '2': ['1', '3', '14', '15'],
      '3': ['2', '4', '14', '15'],
      '4': ['3', '5', '14', '15'],
      '5': ['4', '11', '12', '13'],
      '11': ['12', '13'],
      '12': ['13'],
      '14': ['0'],
      '13': [],
      '15': [],
    },
  },
  ph94: {
    ma_ct: 'PO1',
    transitions: {
      '0': ['1', '15'],
      '1': ['0', '2', '14', '15'],
      '2': ['1', '3', '14', '15'],
      '3': ['2', '4', '14', '15'],
      '4': ['3', '11', '12', '13', '15'],
      '11': ['12', '13'],
      '12': ['13'],
      '14': ['0'],
      '13': [],
      '15': [],
    },
  },
}

export async function assertNoDownstreamRefs(client, tableName, sttRec) {
  const refs = DOWNSTREAM_REFS[tableName]
  if (!refs || !sttRec) return
  for (const r of refs) {
    const { rowCount } = await client.query(
      `SELECT 1 FROM public.${r.child} d
       LEFT JOIN public.${r.header} h ON h.stt_rec = d.stt_rec
       WHERE d.${r.col} = $1 AND COALESCE(h.status, '0') <> '15'
       LIMIT 1`,
      [sttRec]
    )
    if (rowCount) {
      throw Object.assign(
        new Error(`Không thể xóa/bỏ duyệt/hủy vì đã có ${r.label} tham chiếu.`),
        { status: 409 }
      )
    }
  }
}

export function validateMultiLevelTransition(tableName, currentStatus, nextStatus) {
  const wf = MULTI_LEVEL_WORKFLOWS[tableName]
  if (!wf) return false
  const cur = String(currentStatus ?? '0')
  const nxt = String(nextStatus ?? '')
  if (cur === nxt) return true
  const allowed = wf.transitions[cur] || []
  if (!allowed.includes(nxt)) {
    throw Object.assign(
      new Error(`Không thể chuyển trạng thái ${wf.ma_ct} từ ${cur} sang ${nxt}.`),
      { status: 409 }
    )
  }
  return true
}
