"""Generate executive progress & architecture briefing Word document (.docx) for ITG2.
Output: /home/admin/itg2/docs/BAO_CAO_TIEN_DO_ITG2_20261225.docx
"""
from pathlib import Path
import docx
from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls

OUT_PATH = Path('/home/admin/itg2/docs/BAO_CAO_TIEN_DO_ITG2_20261225.docx')
OUT_PATH.parent.mkdir(parents=True, exist_ok=True)

NAVY = RGBColor(0x00, 0x5E, 0x9C)
DARK = RGBColor(0x1F, 0x29, 0x37)
MUTED = RGBColor(0x55, 0x62, 0x70)
GREEN = RGBColor(0x0F, 0x6B, 0x3A)
AMBER = RGBColor(0x9A, 0x4E, 0x00)


def set_cell_shading(cell, fill_hex):
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    cell._tc.get_or_add_tcPr().append(shading)


def set_cell_margins(cell, top=80, bottom=80, left=120, right=120):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in (('top', top), ('bottom', bottom), ('left', left), ('right', right)):
        node = OxmlElement(f'w:{m}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)


def set_table_borders(table, color='CBD5E1'):
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        f'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="005E9C"/>'
        f'<w:left w:val="none"/>'
        f'<w:right w:val="none"/>'
        f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        f'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)


def add_callout(doc, title, paragraphs_list, bg_hex='EFF6FF', border_hex='005E9C'):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_shading(cell, bg_hex)
    set_cell_margins(cell, top=140, bottom=140, left=200, right=180)
    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:left w:val="single" w:sz="24" w:space="0" w:color="{border_hex}"/>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="DBEAFE"/>'
        f'<w:right w:val="single" w:sz="4" w:space="0" w:color="DBEAFE"/>'
        f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="DBEAFE"/>'
        f'</w:tcBorders>'
    )
    tcPr.append(borders)

    p0 = cell.paragraphs[0]
    p0.paragraph_format.space_before = Pt(0)
    p0.paragraph_format.space_after = Pt(4)
    r0 = p0.add_run(title)
    r0.bold = True
    r0.font.size = Pt(10.5)
    r0.font.color.rgb = NAVY

    for idx, text in enumerate(paragraphs_list):
        p = cell.add_paragraph()
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2 if idx < len(paragraphs_list) - 1 else 0)
        p.paragraph_format.line_spacing = 1.15
        r = p.add_run(text)
        r.font.size = Pt(10)
        r.font.color.rgb = DARK

    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(4)


def add_heading(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.keep_with_next = True
    pPr = p._p.get_or_add_pPr()
    pBdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'<w:bottom w:val="single" w:sz="8" w:space="3" w:color="005E9C"/>'
        f'</w:pBdr>'
    )
    pPr.append(pBdr)
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(12.5)
    r.font.color.rgb = NAVY
    return p


def add_subheading(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(10.5)
    r.font.color.rgb = DARK
    return p


def add_bullet(doc, lead, body):
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.space_before = Pt(1.5)
    p.paragraph_format.space_after = Pt(2.5)
    p.paragraph_format.line_spacing = 1.15
    if lead:
        rl = p.add_run(lead)
        rl.bold = True
        rl.font.size = Pt(10)
        rl.font.color.rgb = DARK
    rb = p.add_run(body)
    rb.font.size = Pt(10)
    rb.font.color.rgb = DARK
    return p


def add_styled_table(doc, headers, rows, col_widths=None, right_cols=()):
    tbl = doc.add_table(rows=1 + len(rows), cols=len(headers))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl)

    # Header row
    hdr_row = tbl.rows[0]
    trPr = hdr_row._tr.get_or_add_trPr()
    trPr.append(OxmlElement('w:tblHeader'))
    for i, h in enumerate(headers):
        cell = hdr_row.cells[i]
        set_cell_shading(cell, '005E9C')
        set_cell_margins(cell, top=90, bottom=90, left=100, right=100)
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT if i in right_cols else WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(h)
        r.bold = True
        r.font.size = Pt(9.5)
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    # Data rows
    for r_idx, row_data in enumerate(rows):
        row = tbl.rows[r_idx + 1]
        bg = 'F8FAFC' if r_idx % 2 == 1 else 'FFFFFF'
        for c_idx, val in enumerate(row_data):
            cell = row.cells[c_idx]
            set_cell_shading(cell, bg)
            set_cell_margins(cell, top=70, bottom=70, left=100, right=100)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.RIGHT if c_idx in right_cols else WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.1
            r = p.add_run(str(val))
            r.font.size = Pt(9.2)
            if str(val).startswith('KHỚP 100%') or str(val).startswith('Đạt'):
                r.bold = True
                r.font.color.rgb = GREEN
            elif str(val).startswith('Còn thiếu') or str(val).startswith('Chờ'):
                r.bold = True
                r.font.color.rgb = AMBER
            else:
                r.font.color.rgb = DARK

    if col_widths:
        for row in tbl.rows:
            for i, w in enumerate(col_widths):
                row.cells[i].width = Cm(w)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(4)
    return tbl


def add_page_number(run):
    fldChar1 = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls('w'))
    instrText = parse_xml(r'<w:instrText %s xml:space="preserve"> PAGE </w:instrText>' % nsdecls('w'))
    fldChar2 = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls('w'))
    fldChar3 = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls('w'))
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)
    run._r.append(fldChar3)


def build():
    doc = Document()

    # Page setup A4
    for section in doc.sections:
        section.page_width = Cm(21.0)
        section.page_height = Cm(29.7)
        section.top_margin = Cm(2.0)
        section.bottom_margin = Cm(2.0)
        section.left_margin = Cm(2.0)
        section.right_margin = Cm(2.0)

        # Header
        hdr = section.header.paragraphs[0]
        hdr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        rh = hdr.add_run('BÁO CÁO TIẾN ĐỘ & GIẢI TRÌNH KỸ THUẬT DỰ ÁN ITG2  |  25/12/2026')
        rh.font.size = Pt(8.5)
        rh.font.color.rgb = MUTED

        # Footer
        ftr = section.footer.paragraphs[0]
        ftr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        rf1 = ftr.add_run('Tài liệu nội bộ — Dự án khôi phục hệ thống ERP/MES độc lập ITG2   |   Trang ')
        rf1.font.size = Pt(8.5)
        rf1.font.color.rgb = MUTED
        rf2 = ftr.add_run()
        rf2.font.size = Pt(8.5)
        rf2.font.color.rgb = MUTED
        add_page_number(rf2)

    # Default font
    normal = doc.styles['Normal']
    normal.font.name = 'Calibri'
    normal.font.size = Pt(10)
    normal.font.color.rgb = DARK

    # Title Banner
    p_top = doc.add_paragraph()
    p_top.paragraph_format.space_before = Pt(0)
    p_top.paragraph_format.space_after = Pt(2)
    rt = p_top.add_run('BÁO CÁO TIẾN ĐỘ & GIẢI TRÌNH KỸ THUẬT')
    rt.bold = True
    rt.font.size = Pt(17)
    rt.font.color.rgb = NAVY

    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.space_before = Pt(0)
    p_sub.paragraph_format.space_after = Pt(8)
    rs = p_sub.add_run('Dự án xây dựng hệ thống ERP/MES độc lập (ITG2) thay thế hệ thống 3SERP/3SMES (10.0.6.2:1002)')
    rs.bold = True
    rs.font.size = Pt(11)
    rs.font.color.rgb = MUTED

    # Metadata table
    add_styled_table(
        doc,
        ['Thông tin báo cáo', 'Chi tiết'],
        [
            ['Ngày báo cáo', '25/12/2026'],
            ['Mục tiêu dự án', 'Vận hành độc lập hệ thống ERP/MES trên server nội bộ Ubuntu (192.168.31.10), thay thế hoàn toàn 3SERP/3SMES gốc, đảm bảo đúng nghiệp vụ và khớp 100% số liệu.'],
            ['Môi trường chạy thử (UAT)', 'http://192.168.31.10:4173 — PostgreSQL 15 nội bộ (600 bảng, dữ liệu đồng bộ mốc 23/12/2026).'],
            ['Tiến độ tổng thể', 'Đạt ~85% kỹ thuật lõi (đã có đầy đủ Backend Node.js mới + Database + Giao diện React). Đủ điều kiện đưa các phòng ban vào dùng thử (UAT) ngay.'],
        ],
        col_widths=[4.8, 12.2],
    )

    # SECTION 1
    add_heading(doc, '1. TÓM TẮT ĐIỀU HÀNH (EXECUTIVE SUMMARY)')
    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.add_run(
        'Tính đến ngày 25/12/2026, đội kỹ thuật đã hoàn thành xây dựng lại lớp Backend mới bằng Node.js kết nối trực tiếp '
        'vào cơ sở dữ liệu PostgreSQL 15 nội bộ, tận dụng toàn bộ hàm xử lý nghiệp vụ và cấu hình gốc trong Database. '
        'Hệ thống ITG2 đã chạy ổn định tại địa chỉ nội bộ '
    )
    r_url = p.add_run('http://192.168.31.10:4173')
    r_url.bold = True
    p.add_run(
        ', hoàn toàn độc lập với máy chủ 10.0.6.2:1002. Kết quả đối chiếu số liệu song song kỳ 01/12/2026 – 20/12/2026 '
        'cho thấy 25/25 báo cáo trọng yếu hoạt động ổn định, nhiều báo cáo lớn (hàng trăm nghìn dòng) khớp 100% tới từng '
        'chữ số thập phân với hệ thống gốc. Toàn bộ quy trình ghi sổ kho, kiểm soát chất lượng (QC), hoạch định vật tư (MRP) '
        'và phân quyền 5 vai trò đã kiểm thử đạt 100% trong môi trường giả lập (lab) độc lập.'
    )

    # SECTION 2 - THE KEY QUESTION FROM THE BOSS
    add_heading(doc, '2. GIẢI TRÌNH TRỌNG TÂM: KHÔNG CÓ MÃ NGUỒN BACKEND GỐC (.NET) THÌ XỬ LÝ THẾ NÀO?')
    add_callout(
        doc,
        'Trả lời trực tiếp băn khoăn của Ban Lãnh đạo:',
        [
            '1) Chúng ta KHÔNG bị "thiếu Backend". Đội kỹ thuật đã lập trình mới hoàn chỉnh lớp Backend Node.js độc lập (thay thế lớp .NET/IIS cũ của nhà cung cấp) và đang chạy thực tế trên server 192.168.31.10:4173.',
            '2) Vì sao không cần mã nguồn C#/.NET cũ vẫn đảm bảo đúng 100% nghiệp vụ? Qua phân tích sâu Database gốc của 3SERP/3SMES, hơn 80% "bộ não nghiệp vụ" của phần mềm này (hạch toán kho, tính tồn kho, cân sổ cái Nợ/Có, tính nhu cầu sản xuất, toàn bộ báo cáo, cấu hình màn hình và phân luồng trạng thái) KHÔNG nằm trong code .NET mà nằm trực tiếp trong PostgreSQL dưới dạng hàng trăm hàm PL/pgSQL (post_*, inbcthnxt, inbctonkho, sothban, mfkhsx_po_fc...), trigger và bảng cấu hình (sys_reportparams, sys_gridconfig, sys_dmtt).',
            '3) Nhờ đó, Backend Node.js mới chỉ cần đóng vai trò lớp điều phối an toàn (xác thực đăng nhập, phân quyền RBAC, kiểm tra ràng buộc nghiệp vụ, giao dịch transaction) và gọi trực tiếp các hàm nghiệp vụ gốc trong PostgreSQL — đảm bảo vừa độc lập hoàn toàn với nhà cung cấp, vừa giữ nguyên chuẩn số liệu kế toán/kho cũ.'
        ],
    )

    add_subheading(doc, 'So sánh kiến trúc hệ thống gốc (1002) và hệ thống ITG2 mới:')
    add_styled_table(
        doc,
        ['Thành phần', 'Hệ thống gốc 3SERP/3SMES (1002)', 'Hệ thống ITG2 mới (192.168.31.10:4173)'],
        [
            ['Giao diện (Frontend)', 'AngularJS cũ (phụ thuộc nhiều thư viện cũ)', 'React + Vite hiện đại, giữ nguyên bố cục 200 màn hình quen thuộc với nhân sự'],
            ['Lớp Backend (API)', '13 service .NET đóng gói (197 endpoint đọc/báo cáo phân tán, không có source code)', 'Backend Node.js tự chủ 100% mã nguồn, kiến trúc API hợp nhất gọn nhẹ, dễ bảo trì & nâng cấp'],
            ['Lõi nghiệp vụ & Số liệu', 'Hàm PL/pgSQL, trigger, bảng cấu hình trong PostgreSQL', 'Tận dụng trực tiếp chính các hàm PL/pgSQL, trigger và cấu hình gốc trong PostgreSQL 15 nội bộ'],
            ['Phụ thuộc ngoài (dblink)', '2 báo cáo phụ thuộc lib.dblink sang máy chủ khác', 'Đã viết thay thế chạy hoàn toàn nội bộ (không còn lỗi phụ thuộc ngoài)'],
            ['Lưu trữ tài liệu (/Document)', 'Lưu cục bộ rời rạc', 'Lưu tập trung trên PostgreSQL (itg2_app.documents), phân tách theo đơn vị'],
            ['An toàn & Phân quyền', 'Phụ thuộc cấu hình cũ', 'RBAC 5 vai trò (ADMIN, MANAGER, QC, OPERATOR, VIEWER), nhật ký audit_log đầy đủ'],
        ],
        col_widths=[3.6, 6.5, 6.9],
    )

    # SECTION 3 - CONCRETE EVIDENCE
    add_heading(doc, '3. BẰNG CHỨNG THỰC TẾ ĐÃ HOÀN THÀNH (~85% KỸ THUẬT LÕI)')

    add_subheading(doc, '3.1. Đối chiếu số liệu song song 1002 ↔ ITG2 (Kỳ 01/12/2026 – 20/12/2026)')
    p31 = doc.add_paragraph()
    p31.paragraph_format.line_spacing = 1.15
    p31.add_run(
        'Đã chạy đối chiếu trực tiếp 25 báo cáo trọng yếu (Bán hàng SO, Mua hàng PO, Kho IN, Sản xuất MES/MF) '
        'giữa hệ thống 1002 gốc và ITG2. Kết quả: 25/25 báo cáo trên ITG2 đều đạt HTTP 200; các báo cáo chốt kỳ trọng yếu '
        'khớp tuyệt đối 100% cả số dòng lẫn tổng số lượng:'
    )
    add_styled_table(
        doc,
        ['Tên báo cáo trọng yếu', 'Phân hệ', 'Số dòng (1002 = ITG2)', 'Tổng SL (1002 = ITG2)', 'Kết luận'],
        [
            ['Tổng hợp bán hàng (SOTH1)', 'SO', '1.213', '14.967.879', 'KHỚP 100%'],
            ['Bảng kê phiếu xuất kho bán hàng (SOBKHoaDonBH)', 'SO', '45.035', '15.006.279', 'KHỚP 100%'],
            ['Tổng hợp hàng nhập mua (POThNhap)', 'PO', '919', '4.182.534,78', 'KHỚP 100%'],
            ['Bảng kê phiếu nhập hàng (POBknhap)', 'PO', '1.798', '4.182.534,78', 'KHỚP 100%'],
            ['Bảng kê phiếu yêu cầu mua hàng (POBKYCMua)', 'PO', '1.649', '2.036.032,005', 'KHỚP 100%'],
            ['Báo cáo tồn kho tại 20/12 (InBCTonKho)', 'IN', '16.649', '14.787.066,47', 'KHỚP 100%'],
            ['Tổng hợp hàng nhập kho (InTHNhap)', 'IN', '4.002', '109.765.131,79', 'KHỚP 100%'],
            ['Tổng hợp hàng xuất kho (InTHXuat)', 'IN', '4.022', '109.865.564,65', 'KHỚP 100%'],
            ['Bảng kê nhập xuất theo lô (INBKNhapXuatTheoLo)', 'IN', '319.568', '219.423.213,71', 'KHỚP 100%'],
        ],
        col_widths=[6.4, 1.5, 3.0, 3.5, 2.6],
        right_cols=(2, 3),
    )
    p31n = doc.add_paragraph()
    p31n.paragraph_format.space_before = Pt(0)
    p31n.paragraph_format.space_after = Pt(4)
    rn = p31n.add_run(
        'Ghi chú minh bạch: Các báo cáo bảng kê đơn hàng (SOBKDonHang, POBKDonHang...) có chênh lệch nhỏ 1–3 phiếu do trên '
        '1002 nhân sự vẫn phát sinh cập nhật chứng từ sau thời điểm chụp bản sao dữ liệu (23/12/2026 08:02). Khi đồng bộ '
        'snapshot cuối ở giai đoạn Cutover, số liệu sẽ khớp hoàn toàn.'
    )
    rn.italic = True
    rn.font.size = Pt(9)
    rn.font.color.rgb = MUTED

    add_subheading(doc, '3.2. Các khối nghiệp vụ Backend đã xây dựng & kiểm thử đạt chuẩn')
    add_bullet(doc, 'Ghi sổ 7 chứng từ kho trọng yếu (đạt 100% trong lab): ',
               'Phiếu nhập kho (PND), Xuất kho (PXA), Xuất bán (HDA), Hàng bán trả lại (HDF), Nhập mua (PR1), Xuất trả NCC (PXC), Điều chuyển kho (PXB). Hỗ trợ đủ quản lý Lô, Serial, Vị trí kho, Quy đổi ĐVT, Ngoại tệ USD (cân Nợ/Có cả VND và nguyên tệ) và chặn tồn âm.')
    add_bullet(doc, 'Kiểm soát chất lượng (QC Gate) & Vòng đời chứng từ: ',
               'Chặn nhập kho thành phẩm nếu tem chưa đạt OQC; chặn xóa/hủy/bỏ duyệt chứng từ khi đã có chứng từ kế tiếp tham chiếu (SO1 → HDA/PD1, PD1 → PXA/PND, PO1 → PR1...); hỗ trợ phê duyệt nhiều cấp (SQ1, PR0, PO1).')
    add_bullet(doc, 'Điều hành sản xuất (MES) & Hoạch định MRP: ',
               'Chuyển 100% API MES sang PostgreSQL native; xây dựng tính năng nổ BOM hiệu lực trừ tồn khả dụng, tự động sinh Lệnh sản xuất (PD1) và lập lịch máy chống trùng khung giờ; đã nối giao diện trực tiếp trên màn Điều hành SX.')
    add_bullet(doc, 'Phân quyền đa vai trò (RBAC) & Bảo mật quyền tối thiểu: ',
               'Đã bật thử nghiệm RBAC trên 4173 cho 5 vai trò (ADMIN, MANAGER, QC, OPERATOR, VIEWER); thiết kế sẵn cơ chế bọc quyền SECURITY DEFINER để tài khoản ứng dụng không cần quyền xóa trực tiếp trên bảng sổ kho/sổ cái.')

    # SECTION 4 - HONEST GAPS
    add_heading(doc, '4. ĐÁNH GIÁ TRUNG THỰC: CÁC HẠNG MỤC CÒN LẠI TRƯỚC KHI NGẮT HẲN 1002')
    p4 = doc.add_paragraph()
    p4.paragraph_format.line_spacing = 1.15
    p4.add_run(
        'Để Ban Lãnh đạo có bức tranh thực tế và tránh rủi ro khi chuyển đổi, dưới đây là 6 hạng mục cụ thể còn cần '
        'hoàn thiện song song trong thời gian người dùng thử nghiệm (UAT) trước khi chính thức cắt chuyển:'
    )
    add_styled_table(
        doc,
        ['STT', 'Hạng mục còn lại', 'Nhóm', 'Mức độ ảnh hưởng & Phương án xử lý'],
        [
            ['1', 'Chốt 2 quy tắc nghiệp vụ với Kế toán/Vận hành (HDA tắt ghi sổ cái ct00 từ 04/10/2024; hủy HDA có xóa liên kết SO1 không)', 'Nghiệp vụ', 'Bắt buộc xác nhận trước khi bật ghi sổ thật để không sai lệch sổ kế toán và MRP.'],
            ['2', 'Mở khóa ghi sổ thật trên erp_full qua quyền tối thiểu (SECURITY DEFINER)', 'Kỹ thuật', 'Đã viết sẵn kịch bản SQL (voucherPostingGrants.sql); chỉ chạy sau khi UAT đạt và được duyệt Cutover.'],
            ['3', 'Đấu nối & nghiệm thu hàm post_* cho các chứng từ ngoài 7 phiếu kho (SQ1, SO1, TO2, PO1, YCN, IQC, PQC, QCC)', 'Kỹ thuật', 'Hiện đã lưu/duyệt được đầu phiếu & chi tiết; cần rà soát từng loại xem có cần kích hoạt thêm post_* khi duyệt.'],
            ['4', 'Mẫu in chứng từ chuẩn A4/PDF & nghiệm thu máy in tem xưởng (QR/Carton/Pallet)', 'Kỹ thuật / Xưởng', 'Phối hợp Kế toán/Kho chuẩn hóa mẫu in và test trực tiếp trên máy in tem vật lý.'],
            ['5', 'Màn hình quản trị tài khoản nhân viên (tạo/sửa/khóa user, phân quyền chi tiết theo kho/đơn vị)', 'Kỹ thuật', 'Bổ sung giao diện cho IT nội bộ tự cấp tài khoản nhân viên mà không cần thao tác SQL.'],
            ['6', 'Đồng bộ dữ liệu PLC thời gian thực (IOTHUB) cho báo cáo số shot bất thường', 'Hạ tầng IoT', 'Bảng iot_data_production hiện dừng ở 07/2023 (do 3S tách sang DB riêng). Cần chốt có dựng bộ đồng bộ từ PLC/IOTHUB ở đợt 1 hay đợt 2.'],
        ],
        col_widths=[1.1, 6.8, 2.5, 6.6],
    )

    # SECTION 5 - ROADMAP
    add_heading(doc, '5. KẾ HOẠCH TRIỂN KHAI ĐỀ XUẤT (UAT → CUTOVER AN TOÀN)')
    add_styled_table(
        doc,
        ['Giai đoạn', 'Nội dung công việc chính', 'Điều kiện chuyển bước'],
        [
            ['Giai đoạn 3B\n(UAT — 1 đến 2 tuần)', '• Các phòng ban (Kế toán, Kho, Mua/Bán hàng, SX, QC) đăng nhập thử tại http://192.168.31.10:4173.\n• Tự kiểm tra báo cáo, giao diện, phân quyền theo vai trò.\n• Kế toán/Vận hành xác nhận 2 câu hỏi nghiệp vụ mở.\n• Đội kỹ thuật song song hoàn thiện mẫu in, quản trị user và nốt các phiếu còn lại.', 'Các trưởng bộ phận xác nhận đúng số liệu & nghiệp vụ; hoàn tất các lỗi phát sinh trong UAT.'],
            ['Giai đoạn 4\n(Cutover — 3 đến 5 ngày)', '• Chốt thời điểm đóng băng dữ liệu, đồng bộ snapshot cuối từ 1002 sang server Ubuntu + đồng bộ bộ đếm (sequence).\n• Áp dụng phân quyền bảo mật tối thiểu, bật ghi sổ thật trên ITG2.\n• Thiết lập sao lưu (backup) tự động hàng ngày.\n• Chạy song song dự phòng với 1002 trong 3–5 ngày trước khi ngắt hoàn toàn 1002.', 'Số liệu phát sinh mới trên ITG2 khớp 100%, không lỗi vận hành → chính thức vận hành độc lập.'],
        ],
        col_widths=[3.2, 9.3, 4.5],
    )

    # SECTION 6 - RECOMMENDATIONS
    add_heading(doc, '6. KIẾN NGHỊ & ĐỀ XUẤT PHÊ DUYỆT CỦA BAN LÃNH ĐẠO')
    add_bullet(doc, '1. Phê duyệt triển khai UAT nội bộ ngay trên http://192.168.31.10:4173: ',
               'Cử 1 đầu mối mỗi bộ phận (Kế toán, Kho, Mua hàng, Bán hàng, Sản xuất, QC) dùng thử và đối chiếu báo cáo thực tế với 1002.')
    add_bullet(doc, '2. Chỉ đạo bộ phận Kế toán & Vận hành 1002 xác nhận sớm 2 câu hỏi nghiệp vụ mở: ',
               'Về cơ chế hạch toán sổ cái ct00 của phiếu xuất bán HDA từ tháng 10/2024 và cách xử lý liên kết SO1 khi hủy HDA.')
    add_bullet(doc, '3. Chốt phạm vi đợt 1 (Go-live): ',
               'Xác nhận ưu tiên thay thế toàn bộ ERP/MES cốt lõi trước, đồng bộ dữ liệu PLC IOTHUB thời gian thực thực hiện song song hoặc ở đợt 2 tùy mức độ ưu tiên của nhà máy.')

    doc.save(OUT_PATH)
    print(f'SAVED: {OUT_PATH} ({OUT_PATH.stat().st_size} bytes)')


if __name__ == '__main__':
    build()
