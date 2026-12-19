import assert from 'node:assert/strict'

export async function verifyProductionOperations() {
  const { getLocalDb, readVoucher, saveVoucher, deleteLocalRows } = await import('./backend/src/localDb.js')
  const { readProduction, writeProduction } = await import('./backend/src/production.js')
  const { readSalesDemand, readInventory, readLotTrace, readMaterialPlan, readTaskOperations,
    readMachineReport, readStockReport, writeTaskOperations: op } = await import('./backend/src/productionOperations.js')
  const db = getLocalDb()
  const warehouse = readInventory().warehouses[0].code
  const items = db.prepare(`SELECT TRIM(ma_vt) AS product,TRIM(dvt) AS unit FROM dmvt
    WHERE TRIM(ma_vt)<>'' AND TRIM(dvt)<>'' GROUP BY TRIM(ma_vt) ORDER BY ma_vt LIMIT 2`).all()
  const [finished, raw] = items
  const lot = { warehouse, ...raw, lot: 'QA-OPS-RAW' }
  const opening = { ...lot, action: 'opening', quantity: 20, note: 'Inventory count', requestId: 'QA-OPS-opening' }
  assert.equal(op(opening).id, op(opening).id)
  assert.equal(readLotTrace({ lot: lot.lot })[0].kind, 'opening')
  assert.throws(() => op({ ...opening, requestId: 'QA-OPS-duplicate' }), { status: 409 })

  const date = '2099-12-18'
  db.prepare("INSERT INTO mfbom (bom_code,product_code,bom_version,uom,product_quantity,status) VALUES (?,?,?,?,?,?)")
    .run('QA-OPS-BOM', finished.product, '01', finished.unit, 2, '1')
  db.prepare("INSERT INTO mfbom_material (bom_code,product_code,bom_version,material_code,uom,quantity) VALUES (?,?,?,?,?,?)")
    .run('QA-OPS-BOM', finished.product, '01', raw.product, raw.unit, 6)
  const mrp = readMaterialPlan({ ...finished, date, quantity: '10', bom: 'QA-OPS-BOM', version: '01' })
  assert.deepEqual(mrp.materials.map(row => [row.required, row.available, row.shortage]), [[30, 20, 10]])

  const route = '/SO/SO1'
  const columns = Object.fromEntries(readVoucher(route).grids.find(grid => grid.grid === 'SO1ct64').cols.map(c => [c.key, c.label]))
  const sale = saveVoucher({ route, fields: { so_ct: 'QA-OPS-SALE', ngay_ct: date }, lines: {
    SO1ct64: [12, 7].map(total => ({ [columns.ma_vt]: finished.product, [columns.dvt]: finished.unit, [columns.so_luong]: total })),
  } })
  const demand = { action: 'order', salesId: sale.id, salesNo: 'QA-OPS-SALE', index: 0,
    ...finished, date, orderNo: 'QA-OPS-LSX', quantity: 10 }
  const firstOrder = op(demand)
  const secondOrder = op({ ...demand, index: 1, orderNo: 'QA-OPS-LSX-2', quantity: 7 })
  assert.throws(() => op({ ...demand, orderNo: 'QA-OPS-OVER' }), { status: 409 })
  assert.equal(readSalesDemand().find(row => row.salesId === sale.id && row.index === 0).remaining, 2)
  assert.throws(() => deleteLocalRows('ph64', [sale.id]), { errcode: 1811 })

  const snapshot = readProduction()
  const dispatch = (order, startMinute, outputLot) => writeProduction({
    action: 'dispatch', lineCode: snapshot.lines[0].code, workDate: date, shift: 'Ca 1', startMinute, duration: 120,
    orderId: order.id, sourceKey: snapshot.sources.find(row => row.orderId === order.id).key, lot: outputLot,
  })
  const first = dispatch(firstOrder, 0, 'QA-OPS-FINISHED').id
  assert.throws(() => dispatch(secondOrder, 60, 'QA-OPS-FINISHED-2'), { status: 409 })
  const second = dispatch(secondOrder, 120, 'QA-OPS-FINISHED-2').id
  assert.equal(readProduction().slots.find(row => row.task_id === second).end_minute, 240)

  const apply = (action, fields = {}) => op({ action, taskId: first, ...fields })
  assert.throws(() => apply('issue', { ...lot, quantity: 21 }), { status: 409 })
  apply('issue', { ...lot, quantity: 15 })
  assert.throws(() => writeProduction({ id: first, version: 1, action: 'cancel', note: 'Replan' }), { status: 409 })
  apply('return', { ...lot, quantity: 2 })
  assert.equal(readInventory().balances.find(row => row.lot === lot.lot).balance, 7)
  const filters = { warehouse, product: raw.product, lot: lot.lot, byLot: '1' }
  assert.deepEqual(readStockReport(filters).rows.map(row => ({ ...row })), [{
    warehouse, product: raw.product, unit: raw.unit, lot: lot.lot, opening: 20, received: 2, issued: 15, closing: 7,
  }])
  assert.equal(readStockReport({ ...filters, byLot: '0' }).rows[0].lot, '')
  assert.equal(readStockReport({ ...filters, from: '2099-01-01' }).rows[0].opening, 7)
  assert.deepEqual(readStockReport({ ...filters, to: '2000-01-01' }).rows, [])
  assert.throws(() => readStockReport({ from: '2026-02-30' }), { status: 400 })
  apply('quality', { stage: 'incoming', ...lot, decision: 'held', note: 'Hold' })
  assert.throws(() => apply('issue', { ...lot, quantity: 1 }), { status: 409 })
  writeProduction({ id: first, version: 1, action: 'start' })
  writeProduction({ id: first, version: 2, action: 'report', good: 9, rejected: 1, note: 'Defect' })
  writeProduction({ id: first, version: 3, action: 'complete', note: 'Short run' })
  assert.throws(() => apply('quality', { decision: 'passed' }), { status: 409 })
  apply('quality', { stage: 'incoming', ...lot, decision: 'passed' })
  apply('quality', { stage: 'process', decision: 'passed' })
  assert.throws(() => apply('receipt', { warehouse }), { status: 409 })
  apply('quality', { decision: 'passed' })
  apply('receipt', { warehouse })
  assert.throws(() => apply('receipt', { warehouse }), { status: 409 })
  assert.equal(readLotTrace({ lot: 'QA-OPS-FINISHED' })[0].inputs.length, 2)
  assert.equal(readTaskOperations(first).receipt.quantity, 9)

  apply('cycle', { seconds: 30 })
  const events = [
    { eventId: 'run-1', source: 'Test PLC', startAt: date + 'T08:00:00+07:00', endAt: date + 'T08:10:00+07:00',
      state: 'run', goodCount: 9, rejectedCount: 1 },
    { eventId: 'stop-1', source: 'Test PLC', startAt: date + 'T08:10:00+07:00', endAt: date + 'T08:15:00+07:00',
      state: 'stop', goodCount: 0, rejectedCount: 0 },
  ]
  assert.equal(apply('telemetry', { events }).inserted, 2)
  assert.equal(apply('telemetry', { events }).inserted, 0)
  assert.throws(() => apply('telemetry', { events: [{ ...events[0], eventId: 'run-2' }] }), { status: 409 })
  const report = readMachineReport().find(row => row.id === first)
  assert(Math.abs(report.oee - 0.3) < 1e-9)
  console.log('MES sales planning, BOM, slots, lot inventory, QC release and OEE passed')
}
