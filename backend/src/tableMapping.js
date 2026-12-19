// Map frontend hash routes -> MariaDB table/view names (and optional display config).
// After filling backend/.env and running `npm run inspect`, fill in real table names here
// (or ask the assistant to auto-generate mappings from backend/schema-dump.json).

export const ROUTE_TABLE_MAP = {
  // Examples (uncomment & replace with your actual MariaDB table/view names):
  // '/SO/List/DMKhachHang': { table: 'dmkhachhang', defaultSort: 'ma_kh', defaultDir: 'asc' },
  // '/SO/SO1': { table: 'so1_orders', defaultSort: 'ngay_ct', defaultDir: 'desc' },
  // '/IN/Report/InBCTonKho': { table: 'v_ton_kho', defaultSort: 'ma_vt', defaultDir: 'asc' },
  // '/MES/QC/PSR': { table: 'mes_qc_psr', defaultSort: 'ngay_lap', defaultDir: 'desc' },
}
