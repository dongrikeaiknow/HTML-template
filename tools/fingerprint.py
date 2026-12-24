#!/usr/bin/env python3
"""核对和写回可爱风页面的两枚 SHA-256 指纹（只用 Python 标准库）。

在 HTML-template 仓库根目录运行：
    python tools/fingerprint.py             核对全部带 cpk-meta 的页面（默认，不写文件）
    python tools/fingerprint.py --write     重新计算并写回 cpk-meta 的 file / page SHA-256
    python tools/fingerprint.py --json      以 JSON 输出
    python tools/fingerprint.py 路径...     只处理指定页面（核对或写回）

算法与边界见仓库根目录的 RULES.md。摘要：
    file.sha256 = 去掉整段「页面档案块」后的页面核心（页面档案说明注释起，
                  到内联 cute-page-kit 脚本的 </script> 止；</body> 前保留一个换行）的 SHA-256。
    page.sha256 = 在上述页面核心的 <body> 内，再去掉全部 <script>、<style> 和
                  HTML 注释，首尾裁剪后的正文的 SHA-256。
    输入先统一为 LF 换行、UTF-8 文本；摘要写 64 位小写十六进制，不带前缀。
只改版本号、日志、路径、仓库登记或指纹自身，不会改变两枚摘要。
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
META_RE = re.compile(
    r'<script\b(?=[^>]*\bid=["\']cpk-meta["\'])[^>]*>(.*?)</script\s*>',
    re.S | re.I,
)
KIT_RE = re.compile(
    r'<script\b(?=[^>]*\bid=["\']cute-page-kit["\'])[^>]*>.*?</script\s*>',
    re.S | re.I,
)
SHA_RE = re.compile(r'("sha256"[ \t]*:[ \t]*")([0-9a-fA-F]{64})(")')
ARCHIVE_HINT = "页面档案：元数据（cpk-meta）"


class PageError(Exception):
    pass


def normalize(text: str) -> str:
    return text.replace("\r\n", "\n").replace("\r", "\n")


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def read_page(path: Path) -> str:
    return normalize(path.read_bytes().decode("utf-8"))


def archive_bounds(doc: str):
    """返回 (meta 匹配, 页面档案注释起点, 内联工具包脚本终点)。"""
    meta = META_RE.search(doc)
    if not meta:
        raise PageError("找不到 cpk-meta")
    comment_start = doc.rfind("<!--", 0, meta.start())
    if comment_start < 0 or ARCHIVE_HINT not in doc[comment_start:meta.start()]:
        raise PageError("cpk-meta 前缺少「页面档案：元数据（cpk-meta）」说明注释")
    kit = KIT_RE.search(doc, meta.end())
    if not kit:
        raise PageError("cpk-meta 后找不到内联 cute-page-kit（页面档案块不完整）")
    return meta, comment_start, kit.end()


def core_document(doc: str) -> str:
    """页面核心：去掉整个页面档案块（元数据 + 内联工具包），</body> 前只留一个换行。"""
    _meta, start, end = archive_bounds(doc)
    without_archive = doc[:start] + doc[end:]
    parts = without_archive.split("</body>")
    if len(parts) != 2:
        raise PageError("页面必须恰好有一个 </body>")
    pre, post = parts
    return pre.rstrip() + "\n</body>" + post


def compute_hashes(doc: str) -> tuple[str, str]:
    """返回 (file.sha256, page.sha256)。doc 可以带 CRLF，内部会先规范为 LF。"""
    doc = normalize(doc)
    core = core_document(doc)
    file_sha = sha256_text(core)
    body_match = re.search(r"<body\b[^>]*>(.*?)</body>", core, re.S | re.I)
    if not body_match:
        raise PageError("找不到 <body>")
    body = body_match.group(1)
    body = re.sub(r"<script\b[^>]*>.*?</script\s*>", "", body, flags=re.S | re.I)
    body = re.sub(r"<style\b[^>]*>.*?</style\s*>", "", body, flags=re.S | re.I)
    body = re.sub(r"<!--.*?-->", "", body, flags=re.S)
    return file_sha, sha256_text(body.strip())


def read_meta(doc: str) -> dict:
    match = META_RE.search(doc)
    if not match:
        raise PageError("找不到 cpk-meta")
    try:
        return json.loads(match.group(1))
    except json.JSONDecodeError as exc:
        raise PageError(f"cpk-meta 不是合法 JSON：{exc}") from exc


def hashes_match(doc: str) -> tuple[bool, dict]:
    file_sha, page_sha = compute_hashes(doc)
    meta = read_meta(doc)
    file = meta.get("file") if isinstance(meta.get("file"), dict) else {}
    page = meta.get("page") if isinstance(meta.get("page"), dict) else {}
    ok = file.get("sha256") == file_sha and page.get("sha256") == page_sha
    return ok, {
        "file_sha256": file_sha,
        "page_sha256": page_sha,
        "recorded_file_sha256": file.get("sha256"),
        "recorded_page_sha256": page.get("sha256"),
    }


def set_object_sha(meta_text: str, key: str, digest: str) -> str:
    """只更新 cpk-meta 里指定对象（file 或 page）内已存在的 sha256 值。"""
    obj_re = re.compile(r'("' + re.escape(key) + r'"\s*:\s*\{)([^{}]*)(\})', re.S)
    match = obj_re.search(meta_text)
    if not match:
        raise PageError(f'cpk-meta 里找不到 "{key}" 对象')
    inner = match.group(2)
    new_inner, count = SHA_RE.subn(lambda m: m.group(1) + digest + m.group(3), inner, count=1)
    if count != 1:
        raise PageError(f'cpk-meta 的 "{key}" 对象里没有已存在的 64 位 sha256 字段')
    return meta_text[: match.start(2)] + new_inner + meta_text[match.end(2):]


def write_hashes(path: Path) -> tuple[str, str]:
    raw = path.read_bytes().decode("utf-8")
    newline = "\r\n" if "\r\n" in raw else "\n"
    doc = normalize(raw)
    file_sha, page_sha = compute_hashes(doc)
    meta_match = META_RE.search(doc)
    assert meta_match is not None
    meta_text = meta_match.group(1)

    updated = set_object_sha(meta_text, "file", file_sha)
    updated = set_object_sha(updated, "page", page_sha)
    json.loads(updated)  # 写回前确认仍是合法 JSON

    full = doc[: meta_match.start(1)] + updated + doc[meta_match.end(1):]
    out = full if newline == "\n" else full.replace("\n", "\r\n")
    path.write_bytes(out.encode("utf-8"))
    return file_sha, page_sha


def all_pages() -> list[Path]:
    """仓库内所有带 cpk-meta 的 HTML；根目录跳转页等没有元数据的页面不参与。"""
    pages = []
    for path in sorted(ROOT.rglob("*.html")):
        if ".git" in path.parts:
            continue
        if META_RE.search(path.read_bytes().decode("utf-8")):
            pages.append(path)
    return pages


def main() -> int:
    parser = argparse.ArgumentParser(description="HTML-template 页面 SHA-256 指纹工具")
    parser.add_argument("--write", action="store_true", help="重新计算并写回 cpk-meta")
    parser.add_argument("--json", action="store_true", help="以 JSON 输出结果")
    parser.add_argument("paths", nargs="*", help="只处理指定 HTML（默认全部带 cpk-meta 的页面）")
    args = parser.parse_args()
    paths = [Path(p).resolve() for p in args.paths] if args.paths else all_pages()
    if not paths:
        print("没有找到带 cpk-meta 的页面。", file=sys.stderr)
        return 1

    rows = []
    failed = False
    for path in paths:
        try:
            rel = path.relative_to(ROOT).as_posix()
        except ValueError:
            rel = str(path)
        try:
            if args.write:
                file_sha, page_sha = write_hashes(path)
                ok = True
            else:
                ok, info = hashes_match(read_page(path))
                file_sha = info["file_sha256"]
                page_sha = info["page_sha256"]
                if not ok:
                    failed = True
        except (PageError, OSError, UnicodeDecodeError) as exc:
            ok = False
            failed = True
            file_sha = page_sha = ""
            rows.append({"page": rel, "ok": False, "error": str(exc)})
            if not args.json:
                print(f"FAIL {rel}: {exc}")
            continue

        rows.append({"page": rel, "ok": ok, "file_sha256": file_sha, "page_sha256": page_sha})
        if not args.json:
            if ok:
                print(f"{'WRITE' if args.write else 'PASS'} {rel}  {file_sha[:12]}…  {page_sha[:12]}…")
            else:
                print(f"FAIL {rel}  {file_sha[:12]}…  {page_sha[:12]}…（记录的摘要与重算结果不一致）")

    if args.json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
    if not args.write and failed:
        if not args.json:
            print("存在与当前内容不一致的指纹；改完页面后运行 python tools/fingerprint.py --write。", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
