from datetime import datetime
import unittest
from decimal import Decimal
from scripts.compareReports1002 import extract_metrics, report_filters, expected_filters, outside_snapshot


class MetricsTest(unittest.TestCase):
    def test_nested_page_is_not_total(self):
        data = {'Result': {'Items': [{'so_luong': 22}], 'TotalItems': 1243}}
        result = extract_metrics(data, 'so_luong')
        self.assertEqual(result['total'], 1243)
        self.assertIsNone(result['sumQty'])

    def test_missing_or_failed(self):
        for body in ({}, [], {'Success': False, 'Result': [], 'total': 0}):
            self.assertIsNone(extract_metrics(body, 'so_luong'))

    def test_exact_field(self):
        data = {'rows': [], 'total': 10, 'summaryRow': {'tien': 8, 'sl_nhap': '0.00001'}}
        self.assertIsNone(extract_metrics(data, 'so_luong')['sumQty'])
        self.assertEqual(extract_metrics(data, 'sl_nhap')['sumQty'], Decimal('0.00001'))

    def test_summary_in_result(self):
        row = {'systotal': 1, 'so_luong': 0, 'total': 14}
        self.assertEqual(extract_metrics({'Result': [row]}, 'so_luong')['sumQty'], 0)
        self.assertIsNone(extract_metrics([row, row], 'so_luong')['sumQty'])

    def test_filter_allowlist(self):
        body = {'searchDynamic': '{"dto_gh":"25/12/2026","time_to":"0:00","cgroup":1,"extra":"ignore"}'}
        self.assertEqual(report_filters(body), {'dto_gh': '2026-12-25', 'time_to': '00:00:00', 'cgroup': '1'})
        self.assertEqual(report_filters({'searchDynamic': 'bad json'}), {})

    def test_grouped_report_with_decimal_count(self):
        rows = [{'systotal': 1, 'sysorder': n, 'total': 28862.0, 'so_luong': qty}
                for n, qty in [(1, 2033858005), (3, 1173252), (5, 0)]]
        result = extract_metrics(rows, 'so_luong')
        self.assertEqual((result['total'], result['sumQty']), (28862, 2033858005))
        self.assertIsNone(extract_metrics([{'total': 1.5}], 'so_luong'))

    def test_filter_contracts(self):
        self.assertEqual(expected_filters('/IN/Report/InBCTonKho'), {'dto': '2026-12-20', 'cma_dvcs': '001'})
        self.assertEqual(expected_filters('/PO/Report/POBCDSMuaHangNCC'), {'cnam': '2026', 'cma_dvcs': '001'})
        self.assertNotIn('cma_dvcs', expected_filters('/SO/Report/SOBKLenhGiaoHang'))
        self.assertIn('cma_dvcs', expected_filters('/SO/Report/SOTH1'))

    def test_snapshot_vietnam_boundary(self):
        captured = datetime.fromisoformat('2026-12-23T08:02:37.554+00:00')
        self.assertFalse(outside_snapshot({'dto': '2026-12-23', 'time_to': '15:02:37'}, captured))
        self.assertTrue(outside_snapshot({'dto': '2026-12-23', 'time_to': '15:02:38'}, captured))
        self.assertTrue(outside_snapshot({'dto': '2026-12-20', 'ngay_kh_to': '2026-12-26'}, captured))
        self.assertTrue(outside_snapshot({'cnam': '2026'}, captured))
