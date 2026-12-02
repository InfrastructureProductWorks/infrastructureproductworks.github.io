#!/usr/bin/env python3
"""Fail-closed website documentation, guide parity, and bounded-narrative consistency gate.

Prevents static website pages, product pages, capability narratives, and generated user
guides from drifting away from accepted engineering boundaries, staging vs. lifecycle
acceptance distinctions, independent demo boundaries, or editorial-date review discipline.
"""
from __future__ import annotations

import argparse
import html
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]

GUIDE_MODULES = ("storefront", "guard", "console", "assurance", "forge", "northstar-signal")
INDEPENDENT_DEMO_GUIDES = ("storefront", "console", "assurance", "forge", "northstar-signal")
PUBLIC_SURFACES = (
    "index.html",
    "portfolio/index.html",
    "assets/portfolio.js",
    "storefront/index.html",
    "guard/index.html",
    "console/index.html",
    "assurance/index.html",
    "forge/index.html",
    "northstar-signal/index.html",
    "composite-ai/index.html",
    "crossplane/index.html",
    "guides/index.html",
)

HTML_STRIP_SCRIPT_STYLE_RE = re.compile(r"<(script|style)\b[^>]*>.*?</\1>", re.I | re.S)
HTML_TAG_RE = re.compile(r"<[^>]+>")

CLAUSE_SPLIT_RE = re.compile(
    r"[;:\u2014\u2013]|(?:,\s*|\s+)\b(?:but|however|yet|while|whereas|although|though)\b",
    re.I,
)

NEGATION_TOKEN_RE = re.compile(
    r"\b(?:not|no|never|without|neither|nor|does\s+not|do\s+not|cannot|will\s+not|must\s+not|"
    r"remain(?:s|ing)?\s+(?:open|pending|gated|unverified|unaccepted|planned|separate)|"
    r"is\s+(?:pending|open|gated|not)|are\s+(?:pending|open|gated|not)|unverified\s+as|rather\s+than)\b",
    re.I,
)

FULL_STAGING_ACCEPTANCE_RE = re.compile(
    r"\b(?:full\s+hosted\s+(?:lifecycle\s+)?acceptance|full\s+staging\s+acceptance|"
    r"request-to-retirement\s+acceptance|complete\s+staging\s+acceptance)\b"
    r"(?:[^.\n]{0,60}\b(?:achieved|complete|completed|passed|verified|established|accepted|granted|met)\b)",
    re.I,
)
PROBES_EQUAL_FULL_STAGING_RE = re.compile(
    r"\b(?:bounded\s+hosted\s+probes?|shared\s+staging\s+(?:releases?|probes?))\b[^.\n]{0,90}"
    r"\b(?:establish(?:es|ed)?|proves?|proved|confirms?|confirmed|completes?|completed|constitutes?|equals?)\b"
    r"[^.\n]{0,60}\b(?:full\s+(?:hosted\s+)?(?:lifecycle|staging)\s+acceptance|staging\s+acceptance|production\s+readiness)\b",
    re.I,
)
COMPOSITE_AI_ADJ_UNIMPLEMENTED_RE = re.compile(
    r"\bComposite\s+AI\b[^.\n]{0,80}?(?P<claim>\b(?:entirely\s+unimplemented|completely\s+unimplemented|"
    r"totally\s+unimplemented|0%\s+(?:complete|implemented))\b)",
    re.I,
)
COMPOSITE_AI_NEG_PHRASE_UNIMPLEMENTED_RE = re.compile(
    r"\bComposite\s+AI\b[^.\n]{0,80}?(?P<claim>\b(?:not\s+implemented\s+at\s+all|"
    r"has\s+no\s+implementation(?:\s+at\s+all)?|zero\s+implementation\s+evidence)\b)",
    re.I,
)
PLANNED_AI_PRODUCTION_READY_RE = re.compile(
    r"\b(?:Composite\s+AI|planned\s+(?:Composite\s+)?AI|AI\s+(?:advisor|composer|assistant|agent|evolution)|EP-17)\b"
    r"[^.\n]{0,110}\b(?:production[- ]ready|production\s+operational|live\s+in\s+production|"
    r"generally\s+available|autonomous\s+production\s+execution\s+is\s+(?:active|enabled|live|accepted))\b",
    re.I,
)
INDEPENDENT_DEMO_CONNECTED_PRODUCTION_RE = re.compile(
    r"\b(?:public\s+(?:standalone\s+)?demos?|synthetic\s+(?:product\s+)?demos?|standalone\s+demos?|"
    r"independent\s+public\s+demos?|public\s+previews?)\b[^.\n]{0,100}"
    r"\b(?:connected\s+production\s+workflows?|live\s+production\s+workflows?|"
    r"production\s+transactions?|live\s+customer\s+operations?|connected\s+live\s+transactions?)\b",
    re.I,
)
AUTHORITY_EXPANSION_RE = re.compile(
    r"\b(?:Guard|Storefront|Forge|Console|Assurance|Northstar(?:\s+Signal)?|Composite\s+AI|IPW)\b"
    r"[^.\n]{0,90}\b(?:grants?|confers?|provides?|exercises?|has)\b[^.\n]{0,50}"
    r"\b(?:autonomous\s+approval|production\s+deployment\s+authority|live\s+cloud\s+provisioning\s+authority|"
    r"unrestricted\s+execution\s+authority|blanket\s+(?:approval|provisioning)\s+authority|"
    r"direct\s+production\s+apply\s+authority)\b",
    re.I,
)
EDITORIAL_DATE_RE = re.compile(
    r"(?:Updated\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+20\d{2}|"
    r"<time\s+datetime=\"20\d{2}-\d{2}-\d{2}\">[^<]*</time>|"
    r"Version\s+\d+\.\d+\s*\|\s*(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+20\d{2}|"
    r"Validated:\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+20\d{2})",
    re.I,
)


HTML_BLOCK_TAG_RE = re.compile(
    r"</?(?:address|article|aside|blockquote|br|dd|details|div|dl|dt|figcaption|figure|"
    r"footer|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|summary|table|tbody|tfoot|thead|tr|ul)\b[^>]*>",
    re.I,
)


def strip_html(text: str) -> str:
    cleaned = HTML_STRIP_SCRIPT_STYLE_RE.sub(" ", text)
    cleaned = re.sub(r"\s+", " ", cleaned)
    cleaned = HTML_BLOCK_TAG_RE.sub("\n", cleaned)
    cleaned = HTML_TAG_RE.sub(" ", cleaned)
    lines = [re.sub(r"\s+", " ", html.unescape(line)).strip() for line in cleaned.splitlines()]
    return "\n".join(line for line in lines if line)


def split_sentences(text: str) -> list[str]:
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", text) if s.strip()]


def split_clauses(sentence: str) -> list[str]:
    return [c.strip() for c in CLAUSE_SPLIT_RE.split(sentence) if c.strip()]


def is_negated_in_clause(clause: str, match_end: int) -> bool:
    return bool(NEGATION_TOKEN_RE.search(clause[:match_end]))


def validate_narrative(text: str, *, label: str) -> list[str]:
    errors: list[str] = []
    for sentence in split_sentences(text):
        for clause in split_clauses(sentence):
            for pat, msg in (
                (FULL_STAGING_ACCEPTANCE_RE, "staging evidence misrepresented as full hosted lifecycle/staging acceptance"),
                (PROBES_EQUAL_FULL_STAGING_RE, "bounded hosted probes misrepresented as full staging acceptance"),
                (PLANNED_AI_PRODUCTION_READY_RE, "planned AI capability misrepresented as production-ready"),
                (INDEPENDENT_DEMO_CONNECTED_PRODUCTION_RE, "independent public demo misrepresented as connected production workflow"),
                (AUTHORITY_EXPANSION_RE, "unauthorized authority expansion claim"),
            ):
                for m in pat.finditer(clause):
                    if not is_negated_in_clause(clause, m.end()):
                        errors.append(f"{label}: {msg}: {m.group(0)!r}")

            for m in COMPOSITE_AI_ADJ_UNIMPLEMENTED_RE.finditer(clause):
                if not is_negated_in_clause(clause, m.start("claim")):
                    errors.append(f"{label}: implemented Composite AI synthetic validation described as entirely unimplemented: {m.group(0)!r}")
            for m in COMPOSITE_AI_NEG_PHRASE_UNIMPLEMENTED_RE.finditer(clause):
                if not is_negated_in_clause(clause, m.start("claim")):
                    errors.append(f"{label}: implemented Composite AI synthetic validation described as entirely unimplemented: {m.group(0)!r}")
    return errors


def validate_guide_parity(root: Path) -> list[str]:
    errors: list[str] = []
    builder = root / "scripts" / "build_guides.py"
    if not builder.is_file():
        return [f"missing guide builder: {builder}"]

    for mod in GUIDE_MODULES:
        if not (root / "guides" / "content" / f"{mod}.md").is_file():
            errors.append(f"missing guide source: guides/content/{mod}.md")
        if not (root / "guides" / mod / "index.html").is_file():
            errors.append(f"missing generated guide: guides/{mod}/index.html")
    if not (root / "guides" / "index.html").is_file():
        errors.append("missing generated guide hub: guides/index.html")
    if errors:
        return errors

    with tempfile.TemporaryDirectory() as tmp:
        td = Path(tmp) / "site"
        td.mkdir()
        shutil.copy2(root / "index.html", td / "index.html")
        (td / "assets").mkdir()
        shutil.copy2(root / "assets" / "guides.css", td / "assets" / "guides.css")
        shutil.copytree(root / "guides", td / "guides")
        shutil.copytree(root / "scripts", td / "scripts")
        proc = subprocess.run([sys.executable, str(td / "scripts" / "build_guides.py")], cwd=td, capture_output=True, text=True)
        if proc.returncode != 0:
            return [f"guide rebuild check failed: {proc.stderr.strip() or proc.stdout.strip()}"]
        for rel in ("guides/index.html",) + tuple(f"guides/{m}/index.html" for m in GUIDE_MODULES):
            if (root / rel).read_bytes() != (td / rel).read_bytes():
                errors.append(f"source-to-generated guide drift detected: {rel} differs from guides/content/ + scripts/build_guides.py")
    return errors


def validate_editorial_date_change(before_text: str, after_text: str, *, label: str) -> list[str]:
    before_dates = EDITORIAL_DATE_RE.findall(before_text)
    after_dates = EDITORIAL_DATE_RE.findall(after_text)
    if before_dates == after_dates:
        return []
    before_body = re.sub(r"\s+", " ", EDITORIAL_DATE_RE.sub("<DATE>", before_text)).strip()
    after_body = re.sub(r"\s+", " ", EDITORIAL_DATE_RE.sub("<DATE>", after_text)).strip()
    if before_body == after_body:
        return [f"{label}: editorial date changed without substantive content review ({before_dates} -> {after_dates})"]
    return []


def validate_git_date_hygiene(root: Path, base_sha: str) -> list[str]:
    errors: list[str] = []
    try:
        changed = subprocess.check_output(
            ["git", "-C", str(root), "diff", "--name-only", f"{base_sha}...HEAD"],
            text=True,
        ).splitlines()
    except subprocess.CalledProcessError:
        return []
    for rel in changed:
        if not rel.endswith((".md", ".html")):
            continue
        p = root / rel
        if not p.is_file():
            continue
        try:
            before = subprocess.check_output(["git", "-C", str(root), "show", f"{base_sha}:{rel}"], text=True, stderr=subprocess.DEVNULL)
        except subprocess.CalledProcessError:
            continue
        after = p.read_text(encoding="utf-8", errors="ignore")
        errors.extend(validate_editorial_date_change(before, after, label=rel))
    return errors


def run_audit(root: Path = ROOT, base_sha: str | None = None) -> list[str]:
    errors: list[str] = []
    errors.extend(validate_guide_parity(root))

    for rel in PUBLIC_SURFACES:
        p = root / rel
        if not p.is_file():
            errors.append(f"missing public surface: {rel}")
            continue
        raw = p.read_text(encoding="utf-8")
        text = strip_html(raw) if p.suffix == ".html" else raw
        errors.extend(validate_narrative(text, label=rel))

    for mod in GUIDE_MODULES:
        rel = f"guides/content/{mod}.md"
        p = root / rel
        if not p.is_file():
            continue
        raw = p.read_text(encoding="utf-8")
        errors.extend(validate_narrative(raw, label=rel))
        if mod in INDEPENDENT_DEMO_GUIDES and not re.search(r"\b(?:synthetic|fictional|preview|demo)\b", raw, re.I):
            errors.append(f"{rel}: missing synthetic/independent demo boundary statement")

    if base_sha:
        errors.extend(validate_git_date_hygiene(root, base_sha))
    return errors


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--base-sha", default="")
    args = parser.parse_args(argv)
    errors = run_audit(root=args.root, base_sha=args.base_sha.strip() or None)
    if errors:
        print("Website Documentation Consistency Gate: FAIL", file=sys.stderr)
        for err in errors:
            print(f" - {err}", file=sys.stderr)
        return 1
    print("Website Documentation Consistency Gate: PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
