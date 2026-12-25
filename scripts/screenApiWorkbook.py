"""Build a per-screen ITG2 HTTP crosswalk from the disposable Chromium run."""
from collections import Counter
from pathlib import Path
import json
import re
import sys
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

def rows(file, prefix):
    for line in Path(file).read_text().splitlines():
        if line.startswith(prefix):
            yield [c.strip().strip('`') for c in line.strip('|').split('|')]

source = Path(sys.argv[1])
evidence = json.loads(source.read_text())
observed = {x['route']:x for x in evidence['screens']}
mapping = list(rows('BUSINESS_MAPPING.md',('| ERP |','| MES |')))
ui = {r[2]:r[3] for r in rows('SAU_SUA_ERP_MES_20261224.md',('|ERP|','|MES|'))}
assert len(mapping)==len(observed)==len(evidence['screens'])==200
assert set(observed)==set(ui)=={r[2] for r in mapping}
registered=list(rows('API_INVENTORY.md','| Snapshot |'))
def match(method,path):
    for r in registered:
        verb,pattern=r[1].split()
        if verb==method and re.fullmatch(re.sub(r':\w+',r'[^/]+',pattern),path):
            return r[1]
    raise ValueError((method,path))

book=Workbook()
book.remove(book.active)
def sheet(name, header, data, widths):
    ws=book.create_sheet(name)
    ws.append(header)
    for row in data:
        ws.append(row)
    ws.freeze_panes='C2'
    ws.auto_filter.ref=ws.dimensions
    ws.sheet_view.showGridLines=False
    for i,width in enumerate(widths,1):
        ws.column_dimensions[get_column_letter(i)].width=width
    for i,row in enumerate(ws.rows,1):
        height=1
        for c,width in zip(row,widths):
            value=str(c.value or '')
            height=max(height,sum(1+len(part)//max(1,width-5) for part in value.splitlines()))
            c.font=Font(name='Calibri',size=11,bold=i==1,color='FFFFFF' if i==1 else '143456')
            shade='126460' if i==1 else 'FFE6CD' if value.startswith(('Lỗi','Chặn')) else 'EAF3F7' if i%2==0 else 'FFFFFF'
            c.fill=PatternFill('solid',fgColor=shade)
            c.alignment=Alignment(vertical='center',wrap_text=True)
        ws.row_dimensions[i].height=min(400,20*height+10)

screens=[]
counts=Counter()
hits=Counter()
failures=[]
for app,label,route,original,kind,api,mode,target,tables in mapping:
    x=observed[route]
    calls=Counter(tuple(c) for c in x['calls'])
    unique=set()
    lines=[]
    for (method,path,status),n in calls.items():
        key=match(method,path)
        unique.add(key)
        hits[key]+=n
        if path!='/api/auth/me':
            lines.append(f'{method} {path}  [{status}] ×{n}')
        if status<200 or status>=400:
            failures.append([app,label,route,method,path,status,evidence['codes'].get(route,'—'),target])
    counts.update(unique)
    state='Lỗi tải màn' if not x.get('matched') else 'Lỗi HTTP' if any(not 200<=s<400 for _,_,s in calls) else 'Chỉ xác thực' if not lines else 'Đã gọi'
    screens.append([app,label,route,kind,state,'Có' if x['clicked'] else '—','\n'.join(lines) or '—',api,mode,target,tables,original if original!='—' else route,ui[route],'Chưa có log'])
trial=[]
tested=Counter()
for i,c in enumerate(evidence['trial'],1):
    key=match(c['method'],c['path'])
    tested[key]+=1
    status=c['status']
    expected=c['expected']
    assert (200<=status<300 if expected=='2xx' else status==expected)
    trial.append([i,c['route'],key,c['action'],expected,status,'Đã chặn theo test' if status>=400 else 'Thành công'])
summary=[
 ['Ngày',evidence['date']],['Lượt lab',evidence['run']],['Màn hình',len(screens)],['Bấm Xem báo cáo',sum(x['clicked'] for x in observed.values())],
 ['Đăng ký HTTP trong mã snapshot',len(registered)],['Cặp phương thức và mẫu đường dẫn đã thấy',len(counts)],
 ['Tổng lượt gọi, gồm xác thực',sum(hits.values())],['Tình trạng',str(dict(Counter(r[4] for r in screens)))],
 ['Kịch bản chứng từ',f'{len(trial)} lượt gọi API, gồm các phép thử lỗi. {len(tested)} mẫu đường dẫn và phương thức.'],
 ['Hợp hai lượt',len(set(tested)|set(counts))],
 ['Phạm vi','Mở màn và bấm Xem báo cáo khi có nút. Dữ liệu giả trong lab PostgreSQL. Không thử từng thao tác ghi. Mã 200 không xác nhận số liệu.'],
 ['1002','Cột giao diện lấy từ SAU_SUA_ERP_MES_20261224.md. Chưa có log HTTP gốc. Không suy ra endpoint 1002 từ mã ITG2.'],
 ['Nguồn SQL','BUSINESS_MAPPING.md ghi ứng viên theo metadata. Cột gọi thực tế chỉ đo HTTP, không chứng minh hàm đã chạy.'],
 ['Đường dẫn','Cột dự kiến lược tiền tố /api. Cột thực tế bỏ GET /api/auth/me và tham số truy vấn. Mã 0 là chưa có phản hồi.']]
sheet('Tổng quan',['Phạm vi','Kết quả'],summary,[48,88])
sheet('Màn hình',['App','Tên','Route ITG2','Loại','Kết quả lab','Bấm xem','HTTP thực tế trong lab','API dự kiến','Nhánh dự kiến','Hàm hoặc màn đích','Bảng ứng viên','Route UI đối chiếu','Tiêu đề 1002 ngày 24/12','HTTP 1002'],screens,[11,40,42,15,21,14,57,30,22,30,55,42,29,22])
sheet('HTTP ITG2',['Phương thức và mẫu','Đăng ký','Màn đã gọi','Lượt từ UI','Lượt từ test','Nguồn','Client tĩnh'],[[r[1],'Chặn 403' if r[1].startswith('ALL') else 'Chỉ lab' if r[1].endswith('/mes/demand') else 'Snapshot',counts[r[1]],hits[r[1]],tested[r[1]],r[2],r[-1]] for r in registered],[42,18,16,18,18,25,42])
sheet('Test chứng từ',['STT','Route','Mẫu HTTP','Trạng thái đích','HTTP dự kiến','HTTP thực tế','Kết quả'],trial,[10,32,46,20,19,19,28])
sheet('Lỗi HTTP',['App','Màn hình','Route','Phương thức','Đường dẫn','HTTP','SQLSTATE','Hàm dự kiến'],failures,[11,38,44,16,36,14,16,28])
vouchers=[]
for route,name,header,detail,trigger,fn,statuses in rows('VOUCHER_INVENTORY.md','| /'):
    transitions=Counter((r[3],r[5]) for r in trial if r[1]==route and r[2]=='POST /api/voucher/approve')
    actions='\n'.join(f'→ {k} HTTP {s} ×{n}' for (k,s),n in transitions.items()) or 'Chưa thử chuyển trạng thái'
    vouchers.append([route,name,header,detail,trigger,fn,statuses,actions])
assert len(vouchers)==29
sheet('Chứng từ',['Route','Tên','Đầu phiếu','Chi tiết','Trigger','Ứng viên theo tên','Trạng thái cấu hình','Kết quả API lab'],vouchers,[34,35,24,48,26,28,65,34])
dest=source.with_suffix('.xlsx')
book.save(dest)
assert load_workbook(dest,read_only=True)['Màn hình'].max_row==201
print(summary[:10],counts,tested)
