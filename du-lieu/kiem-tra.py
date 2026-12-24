#!/usr/bin/env python3
"""Kiểm tra man.json và tin.json trước khi đăng. Chạy: python3 -I du-lieu/kiem-tra.py"""
import json, re, sys
from datetime import datetime, timezone
from pathlib import Path

D = Path(__file__).resolve().parent
NGAY = re.compile(r"\d{4}-\d\d-\d\d")
loi = []


def can(dk, chu):
    if not dk:
        loi.append(chu)


def so(v, a, b):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and a <= v <= b


def ngay(v):
    try:
        return bool(NGAY.fullmatch(v)) and bool(datetime.strptime(v, "%Y-%m-%d"))
    except (TypeError, ValueError):
        return False


man = json.loads((D / "man.json").read_text("utf-8"))["banTin"][0]
tram = {f"{s['ten']}|{t['ten']}" for s in man["song"] for t in s["tram"]}
can(ngay(man["phat"]) and ngay(man["tiep"]), "man.json: sai ngày phát")
can(len(tram) >= 40, "man.json: thiếu trạm")
for s in man["song"]:
    for t in s["tram"]:
        can(so(t["db"], 0, 40) and so(t["km"], 0, 150), f"man.json: số sai ở {t['ten']}")

tin = json.loads((D / "tin.json").read_text("utf-8"))
can(set(tin) == {"capNhat", "so", "tin"}, "tin.json: thừa hoặc thiếu mục")
try:
    luc = datetime.fromisoformat(tin["capNhat"])
    can(luc.tzinfo is not None and (luc - datetime.now(timezone.utc)).total_seconds() < 3600, "capNhat sai giờ")
except (TypeError, ValueError, KeyError):
    loi.append("capNhat sai dạng")
m = tin.get("so")
if m is not None:
    can(ngay(m.get("phat")) and m["phat"] > man["phat"], "so.phat phải mới hơn man.json")
    can(bool(m.get("tram")), "so.tram trống")
    for k, v in (m.get("tram") or {}).items():
        can(k in tram, f"không có trạm {k}")
        can(so(v, 0, 40), f"số sai ở {k}")
    for s, r in (m.get("ranh") or {}).items():
        can(s in {"Cổ Chiên", "Hàm Luông", "Cửa Đại", "Sông Hậu"}, f"ranh: sai sông {s}")
        for k, v in r.items():
            can(k in {"1", "4"} and so(v, 0, 120), f"ranh sai ở {s}")
    can(str(m.get("url", "")).startswith("https://"), "so.url sai")
can(isinstance(tin["tin"], list) and len(tin["tin"]) <= 6, "tối đa 6 tin")
for t in tin["tin"]:
    can(ngay(t.get("ngay")) and str(t.get("url", "")).startswith("https://"), "tin: sai ngày hoặc link")
    can(all(isinstance(t.get(k), str) and 0 < len(t[k]) <= n for k, n in (("tieuDe", 120), ("tomTat", 400), ("nguon", 80))), "tin: chữ trống hoặc quá dài")
    can(not re.search(r"[<>]", "".join(map(str, t.values()))), "tin: có thẻ HTML")
print("\n".join(loi) if loi else "Đạt")
sys.exit(bool(loi))
