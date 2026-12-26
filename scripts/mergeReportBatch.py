#!/usr/bin/env python3
"""
Phân tích kết quả đối chiếu 1002 vs ITG2 (batch14..batch18/compare.json) cho màn hình báo cáo,
cập nhật audit_state_200.json và tái tạo MA_TRAN_200_MAN_HINH.xlsx + các báo cáo MD.
"""
import argparse
import json
import re
import subprocess
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/admin/itg2")
STATE_PATH = ROOT / "docs/evidence/20261226/audit_state_200.json"


def norm_label(s):
    s = re.sub(r"\*", "", str(s or ""))
    s = re.sub(r"\s+", " ", s).strip().lower()
    # Keep only prefix before dropdown option text if merged
    return s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--batch", required=True, help="e.g. batch14")
    ap.add_argument("--title", required=True)
    args = ap.parse_args()

    cmp_path = ROOT / "docs/evidence/20261226" / args.batch / "compare.json"
    data = json.loads(cmp_path.read_text(encoding="utf-8"))
    state = json.loads(STATE_PATH.read_text(encoding="utf-8"))
    by_route = {s["route"]: s for s in state["screens"]}

    matched_ui = 0
    diff_screens = []
    for it in data:
        r = it["route"]
        s1 = it["s1002"]["snapshot"]
        s2 = it["sitg2"]["snapshot"]
        l1 = s1.get("labels", [])
        l2 = s2.get("labels", [])
        n1 = [norm_label(x) for x in l1]
        n2 = [norm_label(x) for x in l2]
        # Count how many 1002 filter labels appear in ITG2 labels (prefix match handles <select> option text)
        hit = sum(1 for x in n1 if any(y == x or y.startswith(x + " ") for y in n2))
        missing = [l1[i] for i, x in enumerate(n1) if not any(y == x or y.startswith(x + " ") for y in n2)]
        h_err2 = it["sitg2"]["httpErrors"]
        c_err2 = it["sitg2"]["consoleErrors"]

        if len(l1) > 0 and len(missing) == 0 and not h_err2 and not c_err2:
            matched_ui += 1
            ui_txt = f"PASS (khớp {len(l1)}/{len(l1)} bộ lọc với 1002, 0 lỗi HTTP/JS)"
            flt_txt = f"PASS ({len(l1)}/{len(l1)} bộ lọc khớp 1002)"
        elif len(l1) > 0 and not h_err2 and not c_err2:
            ui_txt = f"PARTIAL (khớp {hit}/{len(l1)} bộ lọc; thiếu={missing[:3]}; 0 lỗi HTTP)"
            flt_txt = f"PARTIAL (khớp {hit}/{len(l1)}; thiếu={missing[:3]})"
            diff_screens.append((r, hit, len(l1), missing[:4]))
        else:
            ui_txt = f"PARTIAL (1002 labels={len(l1)}, ITG2 labels={len(l2)}, 0 lỗi HTTP ITG2)" if not h_err2 else f"FAIL (ITG2 HTTP err: {h_err2[:2]})"
            flt_txt = f"PARTIAL (ITG2 {len(l2)} bộ lọc)"
            if len(l1) == 0:
                diff_screens.append((r, 0, 0, ["1002 không hiển thị nhãn bộ lọc khi mở"]))

        if r in by_route:
            by_route[r].update({
                "ui_cmp": ui_txt,
                "filter_cmp": flt_txt,
                "m_ui": "Có",
                "evidence": f"docs/evidence/20261226/{args.batch}/compare.json",
                "audit_date": "2026-12-26",
            })

    if not any(args.title in b["title"] for b in state["batchesCompleted"]):
        state["batchesCompleted"].append({
            "title": args.title,
            "date": "2026-12-26",
            "scope": f"{len(data)} báo cáo ({data[0]['route']} .. {data[-1]['route']})",
            "findings": f"{matched_ui}/{len(data)} báo cáo khớp 100% nhãn bộ lọc với 1002, 0 lỗi HTTP trên ITG2; {len(diff_screens)} màn có chênh lệch nhãn bộ lọc hoặc 1002 không trả nhãn mặc định.",
            "fixes": "Cập nhật đối chiếu trực tiếp 1002 <-> ITG2 vào ma trận kiểm toán.",
            "retest": f"Lưu bằng chứng tại docs/evidence/20261226/{args.batch}/compare.json.",
        })

    state["updatedAt"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    STATE_PATH.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    subprocess.run(["python3", str(ROOT / "scripts/buildAuditMatrix.py")], check=True)
    print(f"SUMMARY {args.batch}: {matched_ui}/{len(data)} exact filter match, {len(diff_screens)} diffs")
    for r, h, tot, m in diff_screens[:10]:
        print(f"  DIFF {r:40s} ({h}/{tot}) missing={m}")


if __name__ == "__main__":
    main()
