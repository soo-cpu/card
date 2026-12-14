#!/usr/bin/env python3
"""첫 화면(/index.html)을 site/index.html에서 만든다. 2026-12-14 v0
site/index.html을 고친 뒤 저장소 맨 위에서 `python3 site/_tools/gen_root.py` 실행.
상대 주소 앞에 site/를 붙여 artico-studio.com 맨 앞에서 홈페이지가 바로 열리게 한다."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
html = (root / "site/index.html").read_text(encoding="utf-8")
def fix(m):
    attr, url = m.group(1), m.group(2)
    if re.match(r"(?:[a-z][a-z0-9+.-]*:|#|/|$)", url, re.I):
        return m.group(0)
    return f'{attr}="site/{url}"'
html = re.sub(r'\b(href|src|srcset)="([^"]*)"', fix, html)
(root / "index.html").write_text(html, encoding="utf-8")
(root / "llms.txt").write_text((root / "site/llms.txt").read_text(encoding="utf-8"), encoding="utf-8")
print("index.html, llms.txt 만들었음")
