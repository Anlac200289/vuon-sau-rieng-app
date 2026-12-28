#!/usr/bin/env python3
"""Chép số mới từ thư mục nguồn (data.json, tin.json, bản đồ .webp nếu có) vào du-lieu/.
Chạy: python3 -I du-lieu/dong-bo.py THU_MUC_NGUON
Kiểm tra không đạt thì trả lại nguyên trạng và thoát với mã 1."""
import json, subprocess, sys
from datetime import datetime
from pathlib import Path

D = Path(__file__).resolve().parent
N = Path(sys.argv[1])
BAN_DO = ("ban-do-ranh-man.webp", "ban-do-do-man.webp")
cu = {f: (D / f).read_bytes() for f in ("man.json", "tin.json", *BAN_DO)}
doi = []


def doc(p):
    return json.loads(p.read_text("utf-8"))


def ghi(f, j):
    (D / f).write_text(json.dumps(j, ensure_ascii=False, indent=1) + "\n", "utf-8")
    doi.append(f)


try:
    if (N / "data.json").exists():
        a, b = doc(N / "data.json")["banTin"][0], doc(D / "man.json")["banTin"][0]
        moi = {**a, "banDo": a.get("banDo") or b.get("banDo") or []}
        # Cùng bản tin thì chỉ nhận khi số đo không cũ hơn, kẻo đè mất số vừa cập nhật.
        do = lambda x: (x["phat"], (x.get("doDen") or {}).get("ngay", ""))
        if do(moi) >= do(b) and moi != b:
            for f in BAN_DO:
                p = N / f
                if p.exists() and p.read_bytes()[8:12] == b"WEBP" and p.read_bytes() != cu[f]:
                    (D / f).write_bytes(p.read_bytes())
                    doi.append(f)
            # Bản tin mới mà chưa có bản đồ mới thì bỏ bản đồ, kẻo app hiện hình của tuần trước.
            if moi["phat"] > b["phat"]:
                moi["banDo"] = [x for x in moi["banDo"] if x["file"] in doi]
            ghi("man.json", {"banTin": [moi]})
    if (N / "tin.json").exists():
        a, b = doc(N / "tin.json"), doc(D / "tin.json")
        if datetime.fromisoformat(a["capNhat"]) > datetime.fromisoformat(b["capNhat"]):
            # Số báo đăng cũ hơn hoặc bằng bản tin đầy đủ thì không cần nữa.
            if a.get("so") and a["so"]["phat"] <= doc(D / "man.json")["banTin"][0]["phat"]:
                a["so"] = None
            ghi("tin.json", a)
    r = subprocess.run([sys.executable, "-I", str(D / "kiem-tra.py")], capture_output=True, text=True)
    if r.returncode:
        raise ValueError(r.stdout + r.stderr[-500:])
except Exception as e:
    for f, x in cu.items():
        (D / f).write_bytes(x)
    print("KHÔNG ĐẠT, đã trả lại số cũ:", e)
    sys.exit(1)
t = next((t for s in doc(D / "man.json")["banTin"][0]["song"] for t in s["tram"] if t["ten"] == "Tân Phú"), None)
print("Đã đổi: " + ", ".join(doi) if doi else "Không có gì mới")
print("Bản tin", doc(D / "man.json")["banTin"][0]["phat"], "| Tân Phú", t and t["db"], "‰")
