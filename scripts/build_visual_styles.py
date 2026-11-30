#!/usr/bin/env python3
"""Publish content-addressed presentation CSS and bind six known marketing pages.

Edit assets/platform.css and assets/product-scenes.css, then run this script.
It writes byte-identical <stem>.<sha256[:16]>.css copies and changes only the
known presentation <link> elements in the six pages below. Scene CSS is the
last stylesheet in each head; Guard never receives the platform stylesheet.
Canonical sources and older hashed assets are retained. No source-review pin,
workflow, content, image, or unrelated link is changed. Commit the resulting
HTML and hashed copies together. CI uses --check, which performs no writes.
"""

from dataclasses import dataclass
import argparse
import hashlib
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
import posixpath
import re
import sys
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
PLATFORM_PAGES = (
    "index.html", "crossplane/index.html", "operating-model/index.html",
    "forge/index.html", "storefront/index.html",
)
PAGES = (*PLATFORM_PAGES, "guard/index.html")
STEMS = ("platform", "product-scenes")
HASHED_NAME = re.compile(r"(platform|product-scenes)\.([0-9a-f]{16})\.css\Z")
HREF = re.compile(r"(\bhref\s*=\s*)([\"'])(.*?)\2", re.I | re.S)


@dataclass(frozen=True)
class Bundle:
    stem: str
    raw: bytes
    path: str

    @property
    def href(self):
        return "/" + self.path


@dataclass(frozen=True)
class Link:
    href: str
    start: int
    end: int
    raw: str
    in_head: bool


class HeadLinks(HTMLParser):
    """Locate stylesheet tags throughout the document without rewriting markup."""

    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source = source
        self.offsets = [0]
        for line in source.splitlines(keepends=True):
            self.offsets.append(self.offsets[-1] + len(line))
        self.in_head = False
        self.head_ends = []
        self.links = []
        self.style_ends = []
        self.feed(source)

    def source_offset(self):
        line, column = self.getpos()
        return self.offsets[line - 1] + column

    def handle_starttag(self, tag, attrs):
        if tag == "head":
            self.in_head = True
        if tag != "link":
            return
        values = dict(attrs)
        if "stylesheet" not in (values.get("rel") or "").lower().split():
            return
        if sum(name == "href" for name, _ in attrs) != 1:
            raise ValueError("stylesheet link must have one href attribute")
        raw = self.get_starttag_text()
        self.links.append(Link(values.get("href") or "", self.source_offset(),
                               self.source_offset() + len(raw), raw, self.in_head))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if tag == "style" and self.in_head:
            self.style_ends.append(self.source_offset() + len("</style>"))
        if tag == "head":
            self.head_ends.append(self.source_offset())
            self.in_head = False


def family(page, href):
    # Classify browser/server-equivalent path spellings so they cannot hide a
    # second presentation sheet. Classification is deliberately separate from
    # rewriting: encoded/traversal aliases are rejected by the writer below.
    try:
        parsed = urlsplit(href)
        decoded = unquote(parsed.path, errors="strict").replace("\\", "/")
    except (UnicodeError, ValueError):
        return None
    absolute = (decoded if decoded.startswith("/") else
                "/" + str(PurePosixPath(page).parent / decoded))
    path = posixpath.normpath(absolute).lstrip("/")
    match = re.fullmatch(r"assets/(platform|product-scenes)(?:\.[^/]+)?\.css", path)
    return match.group(1) if match else None


def require_rewritable(page, link):
    """Only ordinary, known local head links are eligible for mutation."""
    if not link.in_head:
        raise ValueError(f"{page}: presentation stylesheet outside head requires manual correction")
    parsed = urlsplit(link.href)
    if parsed.scheme or parsed.netloc:
        raise ValueError(f"{page}: refusing to rewrite an external stylesheet")
    if (link.href != link.href.strip() or "%" in parsed.path or "\\" in parsed.path
            or any(part in {".", ".."} for part in parsed.path.split("/"))):
        raise ValueError(f"{page}: refusing to rewrite an encoded or noncanonical stylesheet path")
    path = parsed.path.lstrip("/")
    if not re.fullmatch(r"assets/(platform|product-scenes)(?:\.[0-9a-f]{16})?\.css", path):
        raise ValueError(f"{page}: stylesheet is outside the known generated filename set")


def read_bytes(root, path, overrides=None):
    if overrides is not None and path in overrides:
        return overrides[path]
    return (root / path).read_bytes()


def bundles(root=ROOT, asset_overrides=None):
    result = {}
    for stem in STEMS:
        raw = read_bytes(root, f"assets/{stem}.css", asset_overrides)
        digest = hashlib.sha256(raw).hexdigest()[:16]
        result[stem] = Bundle(stem, raw, f"assets/{stem}.{digest}.css")
    return result


def stylesheet_errors(root=ROOT, documents=None, asset_overrides=None):
    """Read-only contract check; overrides permit negative tests in memory."""
    errors = []
    try:
        expected = bundles(root, asset_overrides)
    except OSError as exc:
        return [f"canonical stylesheet unavailable: {exc}"]
    for bundle in expected.values():
        try:
            if read_bytes(root, bundle.path, asset_overrides) != bundle.raw:
                errors.append(f"{bundle.path}: bytes differ from canonical source")
        except OSError:
            errors.append(f"{bundle.path}: missing hashed stylesheet; run build_visual_styles.py")
    for path in sorted((root / "assets").glob("*.css")):
        match = HASHED_NAME.fullmatch(path.name)
        if match:
            raw = read_bytes(root, path.relative_to(root).as_posix(), asset_overrides)
            if hashlib.sha256(raw).hexdigest()[:16] != match.group(2):
                errors.append(f"{path.name}: filename does not match stylesheet bytes")
    for page in PAGES:
        try:
            source = (documents[page] if documents is not None and page in documents
                      else (root / page).read_bytes().decode("utf-8"))
            parsed = HeadLinks(source)
        except (OSError, UnicodeError, ValueError) as exc:
            errors.append(f"{page}: cannot inspect stylesheets: {exc}")
            continue
        if len(parsed.head_ends) != 1:
            errors.append(f"{page}: expected one complete head element")
        for stem in STEMS:
            selected = [link for link in parsed.links if family(page, link.href) == stem]
            count = 0 if page == "guard/index.html" and stem == "platform" else 1
            if len(selected) != count:
                errors.append(f"{page}: expected {count} {stem} stylesheet, found {len(selected)}")
            for link in selected:
                if not link.in_head:
                    errors.append(f"{page}: {stem} stylesheet must be inside head")
                if link.href != expected[stem].href:
                    errors.append(f"{page}: {stem} href must be {expected[stem].href}")
                if stem == "product-scenes":
                    later = [other.end for other in parsed.links if other is not link and other.in_head]
                    if link.start < max([0, *parsed.style_ends, *later]):
                        errors.append(f"{page}: scene stylesheet must follow local styles and other sheets")
    return errors


def rewritten_page(page, source, expected):
    parsed = HeadLinks(source)
    if len(parsed.head_ends) != 1:
        raise ValueError(f"{page}: expected one complete head element")
    changes = []
    for stem in STEMS:
        selected = [link for link in parsed.links if family(page, link.href) == stem]
        if stem == "platform":
            count = 0 if page == "guard/index.html" else 1
            if len(selected) != count:
                raise ValueError(f"{page}: expected {count} existing platform link, found {len(selected)}")
        elif len(selected) > 1:
            raise ValueError(f"{page}: multiple scene stylesheets require manual reconciliation")
        for link in selected:
            require_rewritable(page, link)
        if stem == "platform" and selected:
            link = selected[0]
            if link.href != expected[stem].href:
                matches = list(HREF.finditer(link.raw))
                if len(matches) != 1:
                    raise ValueError(f"{page}: presentation href must be quoted exactly once")
                match = matches[0]
                replacement = link.raw[:match.start(3)] + expected[stem].href + link.raw[match.end(3):]
                changes.append((link.start, link.end, replacement))
        if stem == "product-scenes":
            link = selected[0] if selected else None
            others = [other.end for other in parsed.links if other is not link and other.in_head]
            is_final = link is not None and link.start >= max([0, *parsed.style_ends, *others])
            if link is None or link.href != expected[stem].href or not is_final:
                if link is not None:
                    changes.append((link.start, link.end, ""))
                tag = f'\n<link rel="stylesheet" href="{expected[stem].href}">\n'
                changes.append((parsed.head_ends[0], parsed.head_ends[0], tag))
    for start, end, replacement in sorted(changes, reverse=True):
        source = source[:start] + replacement + source[end:]
    return source


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify bytes and links without writing")
    args = parser.parse_args(argv)
    try:
        if not args.check:
            expected = bundles()
            # Plan all six link edits before writing anything.
            pages = {page: rewritten_page(page, (ROOT / page).read_bytes().decode("utf-8"), expected)
                     for page in PAGES}
            for bundle in expected.values():
                (ROOT / bundle.path).write_bytes(bundle.raw)
            for page, source in pages.items():
                (ROOT / page).write_bytes(source.encode("utf-8"))
        errors = stylesheet_errors()
    except (OSError, UnicodeError, ValueError) as exc:
        errors = [str(exc)]
    if errors:
        print("Visual stylesheet contract: FAIL")
        for error in errors:
            print(" - " + error)
        return 1
    print("Visual stylesheet contract: PASS (two content-addressed assets; six bound pages)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
