# API ITG2 · 2026-12-25

Quét AST của snapshot.js, server.js, api.js và Shell.jsx. Có 42 đăng ký snapshot, 51 đăng ký nhánh server khác và 49 lời gọi HTTP tĩnh. Hàm phía client có thể chưa được UI sử dụng. Dòng nguồn tính từ 1.

Đếm riêng từng cặp phương thức và đường dẫn. Trong 42 đăng ký có 1 chỉ dùng trong lab (POST /api/mes/demand), một ALL bị chặn và hai đường dẫn GET /api/meta/page và GET /api/page cùng handler. Đây là số đăng ký trong mã ITG2. Chưa xác định tổng số API của 1002.

Snapshot dùng JSON và Bearer. Sau middleware xác thực, tài khoản phải có vai trò ADMIN (401/403). Ghi yêu cầu quản trị mặc định, trừ POST /api/reports/documents là truy vấn. /api/pg/call/:name bị chặn 403. Đường dẫn chưa hỗ trợ đi tới 501 sau kiểm tra quyền. Báo cáo không hỗ trợ hoặc chạy lỗi có thể trả 422. Lỗi client đọc data.error. Xem handler để xác định cấu trúc trả về từng nhánh. Chưa thu request/response từ 1002.

## Đăng ký theo chế độ

| Chế độ | HTTP | Nguồn | Đầu handler | Client khớp |
| --- | --- | --- | --- | --- |
| Snapshot | GET /api/health | snapshot.js#L403 | send(async () => { const status = await checkLocalPgHealth() return { ok: status | api.js#L19 |
| Snapshot | POST /api/auth/login | snapshot.js#L422 | send((req) => loginPgUser(pool, req.body \|\| {})) | api.js#L119 |
| Snapshot | POST /api/auth/logout | snapshot.js#L423 | send((req) => logoutPgUser(pool, bearer(req))) | api.js#L120 |
| Snapshot | GET /api/auth/me | snapshot.js#L424 | send(async (req) => ({ user: await getPgSessionUser(pool, bearer(req)) })) | api.js#L128 |
| Snapshot | POST /api/auth/change-password | snapshot.js#L428 | send((req) => changePgPassword(pool, bearer(req), req.body \|\| {})) | api.js#L121, Shell.jsx#L771 |
| Snapshot | GET /api/auth/users | snapshot.js#L447 | send(async () => ({ users: await listPgUsers(pool) })) | — |
| Snapshot | GET /api/audit-log | snapshot.js#L448 | send(async (req) => { const limit = Math.max(1, Math.min(200, parseInt(req.query.limit, 10) \|\| | — |
| Snapshot | GET /api/pg/health | snapshot.js#L456 | send(checkLocalPgHealth) | — |
| Snapshot | ALL /api/pg/call/:name | snapshot.js#L457 | (_req, res) => res.status(403).json({ error: 'Không cho phép gọi trực tiếp hàm PostgreSQL tùy ý.' }) | — |
| Snapshot | GET /api/schema/tables | snapshot.js#L458 | send(() => ({ count: tables.size, tables: [...tables.values()].map((t) => ({ name: t.name, columnCou | — |
| Snapshot | GET /api/meta/page | snapshot.js#L462 | send(async (req) => { const p = { ...req.query, _canWrite: isDefaultAdmin(req.user) } if | — |
| Snapshot | GET /api/page | snapshot.js#L462 | send(async (req) => { const p = { ...req.query, _canWrite: isDefaultAdmin(req.user) } if | api.js#L49 |
| Snapshot | GET /api/data/:table | snapshot.js#L476 | send((req) => pageData(req.params.table, { ...req.query, _canWrite: isDefaultAdmin(req.user) })) | api.js#L86, api.js#L96, Shell.jsx#L752 |
| Snapshot | POST /api/data/:table | snapshot.js#L477 | async (req, res, next) => { try { res.status(201).json(await insertPgRow(pool, table(req.p | api.js#L53 |
| Snapshot | PUT /api/data/:table/:rowid | snapshot.js#L484 | send((req) => updatePgRow(pool, table(req.params.table), req.params.rowid, req.body, req.user)) | api.js#L60 |
| Snapshot | DELETE /api/data/:table | snapshot.js#L485 | send((req) => deletePgRows(pool, table(req.params.table), req.body?.ids \|\| [], req.user)) | api.js#L67 |
| Snapshot | POST /api/local/batch | snapshot.js#L486 | send((req) => savePgBatch(pool, table, req.body, req.user)) | api.js#L83 |
| Snapshot | POST /api/import/grid | snapshot.js#L487 | async (req, res, next) => { try { res.status(201).json(await importPgGrid(pool, table, req | api.js#L111 |
| Snapshot | POST /api/mes/demand | snapshot.js#L494 | send(req => calculateLabDemand(pool, req.user)) | — |
| Snapshot | GET /api/mes/trace | snapshot.js#L495 | send(req => mesTrace(pool, req.query, req.user)) | api.js#L131 |
| Snapshot | GET /api/production/stock-report | snapshot.js#L496 | send(req => previewStock(pool, req.query, req.user, captured)) | api.js#L28 |
| Snapshot | GET /api/production | snapshot.js#L497 | send((req) => pageData('mes_oi_confirm', { ...req.query, _canWrite: isDefaultAdmin(req.user) })) | api.js#L22 |
| Snapshot | GET /api/voucher | snapshot.js#L498 | send((req) => voucher(req.query)) | api.js#L73 |
| Snapshot | POST /api/voucher | snapshot.js#L499 | send((req) => savePgVoucher(pool, table, req.body \|\| {}, req.user)) | api.js#L74 |
| Snapshot | POST /api/voucher/approve | snapshot.js#L500 | send((req) => approvePgVouchers(pool, table, req.body \|\| {}, req.user)) | api.js#L75 |
| Snapshot | GET /api/dashboards/summary | snapshot.js#L501 | send(dashboard) | api.js#L76 |
| Snapshot | GET /api/dashboards/charts | snapshot.js#L502 | send(() => getPgDashboardCharts(pool, captured)) | api.js#L77 |
| Snapshot | GET /api/quality | snapshot.js#L503 | send((req) => { const p = { ...req.query, _canWrite: isDefaultAdmin(req.user) } if (!Obj | api.js#L106 |
| Snapshot | POST /api/quality | snapshot.js#L511 | send((req) => applyPgQualityAction(pool, table, req.body \|\| {}, req.user)) | api.js#L103 |
| Snapshot | GET /api/import/prices | snapshot.js#L512 | send(req => priceHistoryPg(pool, req.user)) | api.js#L81 |
| Snapshot | POST /api/import/prices | snapshot.js#L513 | send(req => importPricesPg(pool, req.body, req.user)) | api.js#L82 |
| Snapshot | POST /api/qr/generate | snapshot.js#L514 | send(req => packagePg(pool, 'GENERATE', req.body, req.user)) | api.js#L114 |
| Snapshot | POST /api/carton/split | snapshot.js#L515 | send(req => packagePg(pool, 'SPLIT', req.body, req.user)) | api.js#L115 |
| Snapshot | POST /api/carton/merge | snapshot.js#L516 | send(req => packagePg(pool, 'MERGE', req.body, req.user)) | api.js#L116 |
| Snapshot | POST /api/pallet/pack | snapshot.js#L517 | send(req => packagePg(pool, 'PACK', req.body, req.user)) | api.js#L117 |
| Snapshot | GET /api/carton | snapshot.js#L518 | send(async req => { const serial = req.query.serial?.trim() if (!serial) fail(400, 'Nhập số  | api.js#L113 |
| Snapshot | GET /api/warehouse/items | snapshot.js#L531 | send(() => query('SELECT ma_kho,ma_vt,round(sum(ton00)::numeric,6) ton00 FROM cdvt WHERE nam=e | api.js#L79 |
| Snapshot | GET /api/machines/latest | snapshot.js#L539 | send(() => Promise.all( ['mes_scheduling_output', 'mes_oi_confirm'].map((name) => {  | api.js#L129 |
| Snapshot | GET /api/warehouse/catalog | snapshot.js#L556 | send(() => Promise.all([ query( 'SELECT ma_kho,ma_vt,ma_lo,ngay_hhsd FROM dm | api.js#L130 |
| Snapshot | GET /api/warehouse/balances | snapshot.js#L567 | send(() => query(`SELECT ma_kho,ma_vi_tri,ma_vt,ma_lo,string_agg(nullif(so_seri_vt,''),',') so | api.js#L80 |
| Snapshot | GET /api/reports/bom-components | snapshot.js#L578 | send(async ({ query: p }) => ({ rows: await query( ` SELECT DISTINCT b.product_cod | api.js#L108 |
| Snapshot | POST /api/reports/documents | snapshot.js#L593 | send(async ({ body }) => { const route = String(body.route \|\| '') if (Object.hasOwn(loca | api.js#L123 |
| Khác | GET /api/health | server.js#L65 | (_req, res) => { if (!hasLocalDb()) { return res.json({ ok: true, dbReady: false,  | api.js#L19 |
| Khác | GET /api/schema/tables | server.js#L92 | (_req, res, next) => { try { const idx = getTableIndex() const tables = [...idx.values()]  | — |
| Khác | GET /api/meta/page | server.js#L104 | (req, res, next) => { try { const meta = resolvePageMetadata({ route: req.query.route,  | — |
| Khác | GET /api/page | server.js#L118 | (req, res, next) => { try { if (!hasLocalDb()) { return res.json({ found: false, reason: | api.js#L49 |
| Khác | GET /api/data/:table | server.js#L143 | (req, res, next) => { try { res.json(queryLocalTable(req.params.table, req.query)) } catch ( | api.js#L86, api.js#L96, Shell.jsx#L752 |
| Khác | GET /api/quality/oqc | server.js#L151 | (_req, res, next) => { try { res.json(readQualityDecisions()) } catch (error) { next(error) } } | api.js#L102 |
| Khác | GET /api/production | server.js#L155 | (_req, res, next) => { try { res.json(readProduction()) } catch (error) { next(error) } } | api.js#L22 |
| Khác | GET /api/production/:id/history | server.js#L159 | (req, res, next) => { try { res.json(readProductionHistory(req.params.id)) } catch (error) { next( | api.js#L23 |
| Khác | POST /api/production | server.js#L163 | (req, res, next) => { try { res.json(writeProduction(req.body)) } catch (error) { next(error) } } | api.js#L24 |
| Khác | GET /api/production/inventory | server.js#L167 | (_req, res, next) => { try { res.json(readInventory()) } catch (error) { next(error) } } | api.js#L25 |
| Khác | GET /api/production/stock-report | server.js#L171 | (req, res, next) => { try { res.json(readStockReport(req.query)) } catch (error) { next(error) } } | api.js#L28 |
| Khác | GET /api/production/trace | server.js#L175 | (req, res, next) => { try { res.json(readLotTrace(req.query)) } catch (error) { next(error) } } | api.js#L26 |
| Khác | GET /api/production/machine-report | server.js#L179 | (_req, res, next) => { try { res.json(readMachineReport()) } catch (error) { next(error) } } | api.js#L27 |
| Khác | GET /api/production/demand | server.js#L183 | (_req, res, next) => { try { res.json(readSalesDemand()) } catch (error) { next(error) } } | api.js#L29 |
| Khác | GET /api/production/material-plan | server.js#L187 | (req, res, next) => { try { res.json(readMaterialPlan(req.query)) } catch (error) { next(error) }  | api.js#L30 |
| Khác | GET /api/production/:id/operations | server.js#L191 | (req, res, next) => { try { res.json(readTaskOperations(req.params.id)) } catch (error) { next(err | api.js#L31 |
| Khác | POST /api/production/operations | server.js#L195 | (req, res, next) => { try { res.json(writeTaskOperations(req.body)) } catch (error) { next(error)  | api.js#L32 |
| Khác | POST /api/production/:id/telemetry | server.js#L199 | (req, res, next) => { try { res.json(writeTaskOperations({ action: 'telemetry', taskId: Number | — |
| Khác | POST /api/reports/documents | server.js#L205 | async (req, res, next) => { try { const route = String(req.body?.route \|\| '') const repMet | api.js#L123 |
| Khác | GET /api/reports/bom-components | server.js#L232 | (req, res, next) => { try { res.json({ rows: queryBomComponents(req.query) }) } catch (error) { ne | api.js#L108 |
| Khác | GET /api/quality | server.js#L236 | (req, res, next) => { try { res.json(queryQualityRows(req.query.kind, req.query)) } catch (error)  | api.js#L106 |
| Khác | POST /api/quality | server.js#L240 | (req, res, next) => { try { res.json(applyQualityAction(req.body)) } catch (error) { next(error) } | api.js#L103 |
| Khác | GET /api/voucher | server.js#L244 | (req,res,next) => { try { res.json(readVoucher(req.query.route,req.query.id,req.query)) } catch(e) | api.js#L73 |
| Khác | POST /api/voucher | server.js#L247 | (req,res,next) => { try { res.json(saveVoucher(req.body)) } catch(e) { next(e) } } | api.js#L74 |
| Khác | POST /api/voucher/approve | server.js#L250 | (req,res,next) => { try { res.json(approveVouchers(req.body)) } catch(e) { next(e) } } | api.js#L75 |
| Khác | GET /api/dashboards/summary | server.js#L253 | (_req,res,next) => { try { res.json(readDashboardSummary()) } catch(e) { next(e) } } | api.js#L76 |
| Khác | GET /api/audit-log | server.js#L256 | (req,res,next) => { try { res.json(readAuditLog(req.query.limit)) } catch(e) { next(e) } } | — |
| Khác | POST /api/qr/generate | server.js#L261 | (req, res, next) => { try { res.status(201).json(generateLocalQrLabels(req.body)) } catch (e) { ne | api.js#L114 |
| Khác | POST /api/carton/split | server.js#L264 | (req, res, next) => { try { res.status(201).json(splitLocalCarton(req.body)) } catch (e) { next(e) | api.js#L115 |
| Khác | POST /api/carton/merge | server.js#L267 | (req, res, next) => { try { res.status(201).json(mergeLocalCartons(req.body)) } catch (e) { next(e | api.js#L116 |
| Khác | POST /api/pallet/pack | server.js#L270 | (req, res, next) => { try { res.status(201).json(packLocalPallet(req.body)) } catch (e) { next(e)  | api.js#L117 |
| Khác | POST /api/qc/evaluate | server.js#L273 | (req, res, next) => { try { res.json(evaluateLocalQc(req.body)) } catch (e) { next(e) } } | api.js#L118 |
| Khác | GET /api/reports/bom-explosion | server.js#L276 | (req, res, next) => { try { res.json({ rows: explodeLocalBom(req.query) }) } catch (e) { next(e) } | — |
| Khác | POST /api/auth/login | server.js#L280 | (req, res, next) => { try { res.json(loginUser(req.body)) } catch (e) { next(e) } } | api.js#L119 |
| Khác | GET /api/auth/me | server.js#L283 | (req, res, next) => { try { const user = meUser(readBearer(req)) if (!user) return res.sta | api.js#L128 |
| Khác | POST /api/auth/logout | server.js#L290 | (req, res, next) => { try { res.json(logoutUser(readBearer(req))) } catch (e) { next(e) } } | api.js#L120 |
| Khác | POST /api/auth/change-password | server.js#L293 | (req, res, next) => { try { res.json(changePassword(readBearer(req), req.body)) } catch (e) { next | api.js#L121, Shell.jsx#L771 |
| Khác | GET /api/auth/users | server.js#L296 | (_req, res, next) => { try { res.json({ users: getUsers() }) } catch (e) { next(e) } } | — |
| Khác | GET /api/pg/health | server.js#L301 | async (_req, res) => { res.json(await checkLocalPgHealth()) } | — |
| Khác | GET /api/pg/functions | server.js#L304 | async (req, res, next) => { try { res.json({ functions: await listLocalPgFunctions(req.query.searc | — |
| Khác | POST /api/pg/call/:name | server.js#L307 | async (req, res, next) => { try { res.json(await callLocalPgFunction(req.params.name, req.body?.ar | — |
| Khác | GET /api/carton | server.js#L311 | (req, res, next) => { try { res.json(findLocalCarton(req.query.serial)) } catch (error) { next(err | api.js#L113 |
| Khác | POST /api/import/grid | server.js#L315 | (req, res, next) => { try { res.status(201).json(importLocalGrid(req.body)) } catch (error) { next | api.js#L111 |
| Khác | GET /api/warehouse/items | server.js#L319 | (_req,res,next)=>{ try { res.json(itemBalances()) } catch(error) { next(error) } } | api.js#L79 |
| Khác | GET /api/warehouse/balances | server.js#L322 | (_req,res,next)=>{ try { res.json(warehouseBalances()) } catch(error) { next(error) } } | api.js#L80 |
| Khác | GET /api/import/prices | server.js#L325 | (_req,res,next)=>{ try { res.json(priceImportHistory()) } catch(error) { next(error) } } | api.js#L81 |
| Khác | POST /api/import/prices | server.js#L328 | (req,res,next)=>{ try { res.json(importSellingPrices(req.body)) } catch(error) { next(error) } } | api.js#L82 |
| Khác | POST /api/local/batch | server.js#L331 | (req,res,next)=>{ try { res.json(saveLocalBatch(req.body)) } catch(error) { next(error) } } | api.js#L83 |
| Khác | POST /api/data/:table | server.js#L335 | (req, res, next) => { try { res.status(201).json(insertLocalRow(req.params.table, req.body))  | api.js#L53 |
| Khác | PUT /api/data/:table/:rowid | server.js#L343 | (req, res, next) => { try { res.json(updateLocalRow(req.params.table, req.params.rowid, req.bo | api.js#L60 |
| Khác | DELETE /api/data/:table | server.js#L351 | (req, res, next) => { try { res.json(deleteLocalRows(req.params.table, req.body?.ids \|\| []))  | api.js#L67 |

## Lời gọi và tham số

| Nguồn | Hàm / biến | Snapshot | Biểu thức request |
| --- | --- | --- | --- |
| api.js#L19 | checkHealth | Có route | reqJson('/api/health') |
| api.js#L22 | fetchProduction | Có route | reqJson('/api/production') |
| api.js#L23 | fetchProductionHistory | Thiếu | reqJson(`/api/production/${id}/history`) |
| api.js#L24 | saveProduction | Thiếu | reqJson('/api/production', { method: 'POST', body: JSON.stringify(body) }) |
| api.js#L25 | fetchMesInventory | Thiếu | reqJson('/api/production/inventory') |
| api.js#L26 | fetchLotTrace | Thiếu | reqJson('/api/production/trace?' + new URLSearchParams(filters)) |
| api.js#L27 | fetchMachineReport | Thiếu | reqJson('/api/production/machine-report') |
| api.js#L28 | fetchStockReport | Có route | reqJson('/api/production/stock-report?' + new URLSearchParams(filters)) |
| api.js#L29 | fetchSalesDemand | Thiếu | reqJson('/api/production/demand') |
| api.js#L30 | fetchMaterialPlan | Thiếu | reqJson('/api/production/material-plan?' + new URLSearchParams(filters)) |
| api.js#L31 | fetchTaskOperations | Thiếu | reqJson(`/api/production/${id}/operations`) |
| api.js#L32 | saveTaskOperations | Thiếu | reqJson('/api/production/operations', { method: 'POST', body: JSON.stringify(body), }) |
| api.js#L49 | fetchPageData | Có route | reqJson(`/api/page?${qs.toString()}`) |
| api.js#L53 | createRow | Có route | reqJson(`/api/data/${encodeURIComponent(table)}`, { method: 'POST', body: JSON.stringify(body), }) |
| api.js#L60 | updateRow | Có route | reqJson(`/api/data/${encodeURIComponent(table)}/${encodeURIComponent(rowid)}`, { method: 'PUT', body: JSON.stringify(body), }) |
| api.js#L67 | deleteRows | Có route | reqJson(`/api/data/${encodeURIComponent(table)}`, { method: 'DELETE', body: JSON.stringify({ ids }), }) |
| api.js#L73 | readVoucher | Có route | reqJson('/api/voucher?' + new URLSearchParams({route,id:id \|\| '',...options})) |
| api.js#L74 | saveVoucher | Có route | reqJson('/api/voucher', {method:'POST',body:JSON.stringify(body)}) |
| api.js#L75 | approveVouchers | Có route | reqJson('/api/voucher/approve', {method:'POST',body:JSON.stringify({route,ids,approve})}) |
| api.js#L76 | fetchDashboardSummary | Có route | reqJson('/api/dashboards/summary') |
| api.js#L77 | getDashboardCharts | Có route | reqJson('/api/dashboards/charts') |
| api.js#L79 | itemBalances | Có route | reqJson('/api/warehouse/items') |
| api.js#L80 | warehouseBalances | Có route | reqJson('/api/warehouse/balances') |
| api.js#L81 | priceImportHistory | Có route | reqJson('/api/import/prices') |
| api.js#L82 | importSellingPrices | Có route | reqJson('/api/import/prices',{method:'POST',body:JSON.stringify(rows)}) |
| api.js#L83 | saveLocalBatch | Có route | reqJson('/api/local/batch',{method:'POST',body:JSON.stringify(operations)}) |
| api.js#L86 | data | Có route | reqJson('/api/data/' + encodeURIComponent(table) + '?limit=200&page=1') |
| api.js#L96 | data | Có route | reqJson('/api/data/'+encodeURIComponent(table)+'?'+query) |
| api.js#L102 | fetchQualityDecisions | Thiếu | reqJson('/api/quality/oqc') |
| api.js#L103 | saveQualityAction | Có route | reqJson('/api/quality', { method: 'POST', body: JSON.stringify(body) }) |
| api.js#L106 | fetchQualityRows | Có route | reqJson('/api/quality?' + new URLSearchParams({ ...filters, kind, page })) |
| api.js#L108 | fetchBomComponents | Có route | reqJson('/api/reports/bom-components?' + new URLSearchParams(filters)) |
| api.js#L111 | importGridRows | Có route | reqJson('/api/import/grid', { method: 'POST', body: JSON.stringify({ route, rows }) }) |
| api.js#L113 | lookupCarton | Có route | reqJson('/api/carton?' + new URLSearchParams({ serial })) |
| api.js#L114 | generateLocalQr | Có route | reqJson('/api/qr/generate', { method: 'POST', body: JSON.stringify(body) }) |
| api.js#L115 | splitLocalCarton | Có route | reqJson('/api/carton/split', { method: 'POST', body: JSON.stringify(body) }) |
| api.js#L116 | mergeLocalCartons | Có route | reqJson('/api/carton/merge', { method: 'POST', body: JSON.stringify(body) }) |
| api.js#L117 | packLocalPallet | Có route | reqJson('/api/pallet/pack', { method: 'POST', body: JSON.stringify(body) }) |
| api.js#L118 | evaluateLocalQc | Thiếu | reqJson('/api/qc/evaluate', { method: 'POST', body: JSON.stringify(body) }) |
| api.js#L119 | loginLocal | Có route | reqJson('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }) |
| api.js#L120 | logoutLocal | Có route | reqJson('/api/auth/logout', { method: 'POST' }) |
| api.js#L121 | changeLocalPassword | Có route | reqJson('/api/auth/change-password', { method: 'POST', body: JSON.stringify(body) }) |
| api.js#L123 | fetchDocumentReport | Có route | reqJson('/api/reports/documents', { method: 'POST', body: JSON.stringify({ route, values, requestedPage, template, ...extra }), }) |
| api.js#L128 | currentUser | Có route | reqJson('/api/auth/me') |
| api.js#L129 | latestMachines | Có route | reqJson('/api/machines/latest') |
| api.js#L130 | warehouseCatalog | Có route | reqJson('/api/warehouse/catalog') |
| api.js#L131 | fetchMesTrace | Có route | reqJson('/api/mes/trace?' + new URLSearchParams(filters)) |
| Shell.jsx#L752 | UserUtilityModal | Có route | fetch('/api/data/dmdvcs?limit=50',{headers:{Authorization:'Bearer '+localStorage.getItem('itg_local_token')}}) |
| Shell.jsx#L771 | res | Có route | fetch('/api/auth/change-password', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ oldPassword, newPassword }), }) |
