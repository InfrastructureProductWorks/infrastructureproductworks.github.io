#!/usr/bin/env python3
"""Package the homepage experience CSS/JS without rewriting unrelated markup.

Canonical sources are assets/ipw-experience.css and assets/ipw-experience.js.
The homepage must contain one dedicated stylesheet marker in head, before the
product-scenes stylesheet, and one empty, deferred script marker at body end.
Only their quoted href/src values are rebound to physical SHA-256[:16] copies.
All validation and edits are planned before writes. Older fingerprints remain
immutable. --check verifies bindings and bytes without writing anything.
This helper never changes source-review pins, other pages, or other bundles.
"""

from dataclasses import dataclass
import argparse
import hashlib
from html.parser import HTMLParser
from pathlib import Path
import posixpath
import re
import sys
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
STEM = "ipw-experience"
MARKERS = {"css": "data-ipw-experience-style", "js": "data-ipw-experience-script"}
LOCAL_URL = re.compile(r"/assets/ipw-experience(?:\.[0-9a-f]{16})?\.(css|js)\Z")
HASHED_FILE = re.compile(r"ipw-experience\.([0-9a-f]{16})\.(css|js)\Z")
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
        "meta", "param", "source", "track", "wbr"}


@dataclass(frozen=True)
class Bundle:
    extension: str
    raw: bytes
    path: str

    @property
    def url(self):
        return "/" + self.path


@dataclass
class Element:
    tag: str
    attrs: list
    start: int
    raw: str
    ancestors: tuple
    self_closing: bool = False
    close_start: int | None = None
    end: int | None = None

    @property
    def values(self):
        return dict(self.attrs)


class Document(HTMLParser):
    """Capture source spans; never serialize an HTML tree back to the page."""

    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source = source
        self.offsets = [0]
        for line in source.splitlines(keepends=True):
            self.offsets.append(self.offsets[-1] + len(line))
        self.elements = []
        self.stack = []
        self.feed(source)
        self.close()

    def source_offset(self):
        line, column = self.getpos()
        return self.offsets[line - 1] + column

    def start(self, tag, attrs, self_closing):
        element = Element(tag, attrs, self.source_offset(), self.get_starttag_text(),
                          tuple(node.tag for node in self.stack), self_closing)
        self.elements.append(element)
        if tag not in VOID and not self_closing:
            self.stack.append(element)

    def handle_starttag(self, tag, attrs):
        self.start(tag, attrs, False)

    def handle_startendtag(self, tag, attrs):
        self.start(tag, attrs, True)

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, -1, -1):
            if self.stack[index].tag == tag:
                element = self.stack[index]
                element.close_start = self.source_offset()
                ending = re.match(r"</\s*" + re.escape(tag) + r"\s*>",
                                  self.source[self.source_offset():], re.I)
                if ending:
                    element.end = self.source_offset() + ending.end()
                del self.stack[index:]
                break


def family(value, stem=STEM):
    """Recognize aliases for rejection; only exact LOCAL_URL spellings bind."""
    try:
        path = unquote(urlsplit(value or "").path, errors="strict").replace("\\", "/")
    except (ValueError, UnicodeError):
        return None
    name = posixpath.basename(posixpath.normpath(path))
    match = re.fullmatch(re.escape(stem) + r"(?:\.[^/]+)?\.(css|js)", name, re.I)
    return match.group(1).lower() if match else None


def quoted_value_span(element, attribute):
    """Tokenize attributes so an href/src inside another quoted value is inert."""
    raw = element.raw
    opening = re.match(r"<[^\s/>]+", raw)
    if not opening:
        raise ValueError("cannot locate marked element's opening tag")
    index = opening.end()
    found = []
    while index < len(raw):
        while index < len(raw) and raw[index].isspace():
            index += 1
        if raw[index:index + 1] in {"", ">", "/"}:
            break
        name = re.match(r"[^\s=/>]+", raw[index:])
        if not name:
            raise ValueError("malformed attribute on a marked element")
        key = name.group().lower()
        index += name.end()
        while index < len(raw) and raw[index].isspace():
            index += 1
        if raw[index:index + 1] != "=":
            continue
        index += 1
        while index < len(raw) and raw[index].isspace():
            index += 1
        quote = raw[index:index + 1]
        if quote in {'"', "'"}:
            start = index + 1
            end = raw.find(quote, start)
            if end < 0:
                raise ValueError("unclosed attribute on a marked element")
            index = end + 1
            quoted = True
        else:
            start = index
            while index < len(raw) and not raw[index].isspace() and raw[index] != ">":
                index += 1
            end = index
            quoted = False
        if key == attribute:
            found.append((start, end, quoted))
    if len(found) != 1 or not found[0][2]:
        raise ValueError(f"marked {element.tag} needs exactly one quoted {attribute}")
    start, end, _ = found[0]
    if raw[start:end] != element.values.get(attribute):
        raise ValueError(f"marked {attribute} must not use encoded HTML aliases")
    return element.start + start, element.start + end


def binding_elements(source):
    parsed = Document(source)
    containers = {}
    for tag in ("head", "body"):
        nodes = [node for node in parsed.elements if node.tag == tag]
        if len(nodes) != 1 or nodes[0].end is None:
            raise ValueError(f"homepage needs one complete {tag} element")
        containers[tag] = nodes[0]
    if containers["head"].end > containers["body"].start:
        raise ValueError("homepage head must finish before body")
    if any(node.tag == "base" for node in parsed.elements):
        raise ValueError("homepage base URL would change local experience asset resolution")

    result = {}
    for extension, marker in MARKERS.items():
        marked = [node for node in parsed.elements if marker in node.values]
        if len(marked) != 1:
            raise ValueError(f"expected exactly one {marker} element, found {len(marked)}")
        node = marked[0]
        expected_tag, attribute = ("link", "href") if extension == "css" else ("script", "src")
        if node.tag != expected_tag:
            raise ValueError(f"{marker} must mark a {expected_tag} element")
        names = [name for name, _ in node.attrs]
        if len(names) != len(set(names)):
            raise ValueError(f"{marker} has duplicate attributes")
        if node.values[marker] not in {None, ""}:
            raise ValueError(f"{marker} must be an empty dedicated marker")
        value = node.values.get(attribute) or ""
        match = LOCAL_URL.fullmatch(value)
        if not match or match.group(1) != extension:
            raise ValueError(f"{marker}: refusing noncanonical or external {attribute}: {value!r}")
        quoted_value_span(node, attribute)

        references = [(other, key) for other in parsed.elements
                      if other.tag in {"link", "script"}
                      for key, value in other.attrs if key in {"href", "src"}
                      and family(value) == extension]
        if len(references) != 1 or references[0] != (node, attribute):
            raise ValueError(f"expected one dedicated {extension} reference; duplicate or unmarked alias found")
        if extension == "css":
            if not node.ancestors or node.ancestors[-1] != "head":
                raise ValueError("experience stylesheet must be a direct child of head")
            if (node.values.get("rel") or "").lower().split() != ["stylesheet"]:
                raise ValueError("experience link must be an ordinary stylesheet")
            if "disabled" in node.values or node.values.get("media") not in {None, "", "all"}:
                raise ValueError("experience stylesheet must apply without a conditional media/disabled state")
        else:
            if not node.ancestors or node.ancestors[-1] != "body" or node.self_closing:
                raise ValueError("experience script must be a direct, non-self-closing child of body")
            if "defer" not in node.values or "async" in node.values or "nomodule" in node.values:
                raise ValueError("experience script must be deferred, without async or nomodule")
            if node.values.get("type") not in {None, "", "text/javascript", "application/javascript"}:
                raise ValueError("experience script must use classic JavaScript semantics")
            if node.end is None or source[node.start + len(node.raw):node.close_start].strip():
                raise ValueError("experience script must have an empty, explicitly closed body")
            trailing = source[node.end:containers["body"].close_start]
            if re.sub(r"<!--.*?-->", "", trailing, flags=re.S).strip():
                raise ValueError("experience script must be the last element before body closes")
        result[extension] = node

    scene_links = [node for node in parsed.elements if node.tag == "link"
                   and family(node.values.get("href"), "product-scenes") == "css"]
    if len(scene_links) != 1:
        raise ValueError("expected one existing product-scenes stylesheet")
    scenes = scene_links[0]
    if (not scenes.ancestors or scenes.ancestors[-1] != "head"
            or result["css"].start >= scenes.start):
        raise ValueError("experience stylesheet must precede product-scenes in head")
    return result


def physical_bytes(root, path):
    target = root / path
    if target.is_symlink() or not target.is_file():
        raise ValueError(f"{path}: expected a physical file")
    return target.read_bytes()


def bundles(root):
    result = {}
    for extension in MARKERS:
        path = f"assets/{STEM}.{extension}"
        raw = physical_bytes(root, path)
        if not raw.strip():
            raise ValueError(f"{path}: canonical asset is empty")
        raw.decode("utf-8")
        digest = hashlib.sha256(raw).hexdigest()[:16]
        result[extension] = Bundle(extension, raw, f"assets/{STEM}.{digest}.{extension}")
    return result


def history_errors(root):
    errors = []
    for path in sorted((root / "assets").glob(f"{STEM}.*")):
        if path.name in {f"{STEM}.css", f"{STEM}.js"}:
            continue
        match = HASHED_FILE.fullmatch(path.name)
        if not match:
            errors.append(f"{path.name}: not a canonical or generated experience filename")
            continue
        try:
            raw = physical_bytes(root, path.relative_to(root).as_posix())
            if hashlib.sha256(raw).hexdigest()[:16] != match.group(1):
                errors.append(f"{path.name}: filename does not match asset bytes")
        except (OSError, ValueError) as exc:
            errors.append(str(exc))
    return errors


@dataclass(frozen=True)
class Plan:
    expected: dict
    before: bytes
    after: bytes


def plan(root=ROOT):
    root = Path(root)
    if (root / "assets").is_symlink():
        raise ValueError("assets must be a physical directory")
    expected = bundles(root)
    history = history_errors(root)
    if history:
        raise ValueError("; ".join(history))
    before = physical_bytes(root, "index.html")
    source = before.decode("utf-8")
    selected = binding_elements(source)
    changes = []
    for extension, node in selected.items():
        attribute = "href" if extension == "css" else "src"
        start, end = quoted_value_span(node, attribute)
        changes.append((start, end, expected[extension].url))
    for start, end, replacement in sorted(changes, reverse=True):
        source = source[:start] + replacement + source[end:]
    return Plan(expected, before, source.encode("utf-8"))


def check_errors(root=ROOT):
    try:
        prepared = plan(root)
        errors = []
        for bundle in prepared.expected.values():
            try:
                if physical_bytes(root, bundle.path) != bundle.raw:
                    errors.append(f"{bundle.path}: bytes differ from canonical source")
            except (OSError, ValueError):
                errors.append(f"{bundle.path}: missing physical fingerprint; run build_homepage_experience.py")
        if prepared.before != prepared.after:
            errors.append("index.html: experience href/src do not bind the current canonical asset bytes")
        return errors
    except (OSError, UnicodeError, ValueError) as exc:
        return [str(exc)]


def build(root=ROOT):
    root = Path(root)
    prepared = plan(root)  # Validate every asset and both page edits before writing.
    if physical_bytes(root, "index.html") != prepared.before:
        raise ValueError("homepage changed during planning; retry on stable sources")
    for bundle in prepared.expected.values():
        if physical_bytes(root, f"assets/{STEM}.{bundle.extension}") != bundle.raw:
            raise ValueError("canonical experience asset changed during planning; retry")
    for bundle in prepared.expected.values():
        path = root / bundle.path
        if not path.exists():
            with path.open("xb") as output:
                output.write(bundle.raw)
        elif physical_bytes(root, bundle.path) != bundle.raw:
            raise ValueError(f"{bundle.path}: refusing to overwrite an immutable fingerprint")
    if prepared.before != prepared.after:
        (root / "index.html").write_bytes(prepared.after)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify bindings and bytes without writing")
    args = parser.parse_args(argv)
    try:
        if not args.check:
            build()
        errors = check_errors()
    except (OSError, UnicodeError, ValueError) as exc:
        errors = [str(exc)]
    if errors:
        print("Homepage experience asset contract: FAIL")
        for error in errors:
            print(" - " + error)
        return 1
    print("Homepage experience asset contract: PASS (two physical fingerprints; homepage only)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
