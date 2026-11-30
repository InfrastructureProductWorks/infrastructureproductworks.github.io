#!/usr/bin/env python3
"""Guard the observed visual regressions: unbounded SVGs and mixed CSS versions.

Uses only the standard library. The live-source assertions cover all six
marketing pages; negative probes alter strings/bytes in memory, never sources.
The fixed PNG digest identifies the exact owner-supplied Drive-Thru artwork.
Changing that artwork requires an intentional owner decision and digest update.
"""

from dataclasses import dataclass, field
import hashlib
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
import re
import struct
import sys
import unittest
from urllib.parse import urlsplit

# Repository validation must not leave publishable bytecode artifacts behind.
sys.dont_write_bytecode = True
import build_visual_styles as styles


ROOT = Path(__file__).resolve().parents[1]
HERO_PATH = "assets/ipw-drive-thru-hero.png"
HERO_DIGEST = "e95cddd7da20d9e85a4f552ef47146b580f722512fb5ce21705c43194119d9f2"
HERO_SIZE = (1672, 941)
SCENES = {"services", "foundations", "bridge", "storefront", "guard",
          "console", "assurance", "northstar"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input",
        "link", "meta", "param", "source", "track", "wbr"}


@dataclass
class Element:
    tag: str
    attrs: dict
    parent: object = None
    children: list = field(default_factory=list)

    def has_class(self, name):
        return name in self.attrs.get("class", "").split()

    def descendants(self):
        for child in self.children:
            yield child
            yield from child.descendants()

    def ancestors(self):
        parent = self.parent
        while parent is not None:
            yield parent
            parent = parent.parent


class Document(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.root = Element("document", {})
        self.stack = [self.root]
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        node = Element(tag, dict(attrs), self.stack[-1])
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.stack.pop()

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                del self.stack[index:]
                break

    def elements(self):
        return self.root.descendants()


def inline_style(element):
    declarations = {}
    for item in element.attrs.get("style", "").split(";"):
        if ":" in item:
            name, value = item.split(":", 1)
            declarations[name.strip().lower()] = value.strip().lower()
    return declarations


def positive_integer(value):
    return int(value) if value and re.fullmatch(r"[1-9][0-9]*", value) else None


def small_pixels(value):
    match = re.fullmatch(r"([0-9]+(?:\.[0-9]+)?)px", value or "")
    return bool(match and 0 < float(match.group(1)) <= 24)


def icon_errors(document):
    errors = []
    for icon in document.elements():
        if icon.tag != "svg" or "data-icon" not in icon.attrs:
            continue
        name = icon.attrs["data-icon"]
        dimensions = [positive_integer(icon.attrs.get(side)) for side in ("width", "height")]
        if any(value is None or value > 24 for value in dimensions):
            errors.append(f"{name}: SVG needs explicit small width/height (at most 24)")
        css = inline_style(icon)
        if not all(small_pixels(css.get(prop)) for prop in ("width", "height", "max-width", "max-height")):
            errors.append(f"{name}: inline SVG size bounds must survive stale/missing CSS")
        if icon.attrs.get("aria-hidden") != "true" or icon.attrs.get("focusable") != "false":
            errors.append(f"{name}: decorative SVG accessibility attributes missing")
        for child in icon.descendants():
            if child.tag in {"lineargradient", "radialgradient", "filter"} or child.has_class("ipw-icon-shell"):
                errors.append(f"{name}: utility glyph still contains the retired glass treatment")
    return errors


def asset_path(page, value):
    parsed = urlsplit(value or "")
    if parsed.scheme or parsed.netloc:
        raise ValueError("visual asset must be local")
    rel = (PurePosixPath(parsed.path.lstrip("/")) if parsed.path.startswith("/")
           else PurePosixPath(page).parent / parsed.path)
    if not rel.parts or rel.parts[0] != "assets" or ".." in rel.parts:
        raise ValueError("visual asset must be inside assets/")
    return ROOT / rel


def image_size(path):
    """Read PNG and WebP dimensions directly; no image-library dependency."""
    raw = path.read_bytes()
    if raw.startswith(b"\x89PNG\r\n\x1a\n") and raw[12:16] == b"IHDR" and len(raw) >= 24:
        return struct.unpack(">II", raw[16:24])
    if raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        position = 12
        while position + 8 <= len(raw):
            kind = raw[position:position + 4]
            size = int.from_bytes(raw[position + 4:position + 8], "little")
            payload = raw[position + 8:position + 8 + size]
            if len(payload) != size:
                break
            if kind == b"VP8X" and size >= 10:
                return (int.from_bytes(payload[4:7], "little") + 1,
                        int.from_bytes(payload[7:10], "little") + 1)
            if kind == b"VP8L" and size >= 5 and payload[0] == 47:
                bits = int.from_bytes(payload[1:5], "little")
                return ((bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1)
            if kind == b"VP8 " and size >= 10 and payload[3:6] == b"\x9d\x01\x2a":
                width, height = struct.unpack("<HH", payload[6:10])
                return (width & 0x3fff, height & 0x3fff)
            position += 8 + size + (size % 2)
    raise ValueError(f"unsupported or malformed PNG/WebP: {path.name}")


def scene_errors(page, document):
    errors = []
    scenes = [node for node in document.elements() if node.tag == "img" and "data-product-scene" in node.attrs]
    if not scenes:
        errors.append("page has no product scene panels")
    for image in scenes:
        name = image.attrs["data-product-scene"]
        if name not in SCENES:
            errors.append(f"unknown scene role: {name}")
        try:
            natural = image_size(asset_path(page, image.attrs.get("src")))
            declared = tuple(positive_integer(image.attrs.get(side)) for side in ("width", "height"))
            if declared != natural:
                errors.append(f"{name}: declared image dimensions {declared} differ from {natural}")
        except (OSError, ValueError) as exc:
            errors.append(f"{name}: {exc}")
        css = inline_style(image)
        if any(css.get(prop) != value for prop, value in {
                "display": "block", "width": "100%", "max-width": "100%", "height": "auto"}.items()):
            errors.append(f"{name}: image needs conservative inline responsive sizing")
        if image.attrs.get("alt") != "":
            errors.append(f"{name}: decorative scene must not duplicate its adjacent content")
        if image.attrs.get("loading") != "lazy" or image.attrs.get("decoding") != "async":
            errors.append(f"{name}: scene must retain deferred loading and decoding")
        wrapper = next((node for node in image.ancestors() if node.has_class("ipw-scene-media")), None)
        if wrapper is None or inline_style(wrapper).get("max-width") != "100%":
            errors.append(f"{name}: scene wrapper needs a conservative inline width bound")
        if wrapper is not None:
            for source in wrapper.descendants():
                if source.tag != "source":
                    continue
                for candidate in source.attrs.get("srcset", "").split(","):
                    parts = candidate.split()
                    if not parts:
                        continue
                    try:
                        actual = image_size(asset_path(page, parts[0]))
                        if len(parts) != 2 or parts[1] != f"{actual[0]}w":
                            errors.append(f"{name}: responsive candidate width does not match asset")
                    except (OSError, ValueError) as exc:
                        errors.append(f"{name}: {exc}")
    return errors


def hero_errors(document):
    errors = []
    figures = [node for node in document.elements() if node.has_class("platform-drive-thru-hero")]
    if len(figures) != 1:
        return ["expected one complete Drive-Thru hero figure"]
    figure = figures[0]
    stage = next((node for node in figure.ancestors() if node.has_class("platform-drive-thru-stage")), None)
    if stage is None:
        errors.append("hero lacks its full-row stage")
    else:
        css = inline_style(stage)
        if (css.get("display") != "block" or re.sub(r"\s+", "", css.get("grid-column", "")) != "1/-1"
                or css.get("width") != "100%" or css.get("max-width") != "1672px"):
            errors.append("hero stage must retain full-row intrinsic layout fallback")
    css = inline_style(figure)
    if css.get("margin") not in {"0", "0px"} or css.get("width") != "100%":
        errors.append("hero figure must clear default margins and fill its row")
    images = [node for node in figure.descendants() if node.tag == "img"]
    if len(images) != 1:
        errors.append("hero must retain one complete fallback image")
    else:
        image = images[0]
        if image.attrs.get("src") != "/" + HERO_PATH:
            errors.append("hero fallback is not the owner-selected image")
        declared = tuple(positive_integer(image.attrs.get(side)) for side in ("width", "height"))
        if declared != HERO_SIZE:
            errors.append("hero intrinsic dimensions or aspect ratio changed")
        css = inline_style(image)
        if css.get("display") != "block" or css.get("width") != "100%" or css.get("height") != "auto":
            errors.append("hero image must keep complete uncropped inline sizing")
    if hashlib.sha256((ROOT / HERO_PATH).read_bytes()).hexdigest() != HERO_DIGEST:
        errors.append("owner-selected hero PNG bytes changed")
    if image_size(ROOT / HERO_PATH) != HERO_SIZE:
        errors.append("owner-selected hero PNG dimensions changed")
    return errors


class VisualAssetContract(unittest.TestCase):
    def test_hashed_stylesheets_match_sources_and_page_bindings(self):
        self.assertEqual(styles.stylesheet_errors(), [])

    def test_live_pages_keep_bounded_visuals(self):
        for page in styles.PAGES:
            with self.subTest(page=page):
                document = Document((ROOT / page).read_text())
                self.assertEqual(icon_errors(document) + scene_errors(page, document), [])
                if page == "index.html":
                    self.assertEqual(hero_errors(document), [])

    def test_large_missing_and_css_only_svg_sizes_are_rejected(self):
        good = ('<svg data-icon="probe" width="24" height="24" aria-hidden="true" focusable="false" '
                'style="width:24px;height:24px;max-width:24px;max-height:24px"><path d="M2 2h4"/></svg>')
        self.assertEqual(icon_errors(Document(good)), [])
        for changed in (good.replace('width="24"', 'width="300"'),
                        good.replace('height="24"', ''),
                        good.replace('max-width:24px', 'max-width:100%'),
                        good.replace('<path', '<g class="ipw-icon-shell"></g><path'),
                        good.replace('<path', '<linearGradient id="old-glass"></linearGradient><path')):
            with self.subTest(markup=changed):
                self.assertTrue(icon_errors(Document(changed)))

    def test_missing_and_stale_stylesheet_links_are_rejected(self):
        self.assertEqual(styles.stylesheet_errors(), [])
        source = (ROOT / "index.html").read_text()
        link = next(link for link in styles.HeadLinks(source).links
                    if styles.family("index.html", link.href) == "platform")
        missing = source[:link.start] + source[link.end:]
        stale = source[:link.start] + link.raw.replace(link.href, "/assets/platform.0000000000000000.css") + source[link.end:]
        for altered in (missing, stale):
            self.assertTrue(styles.stylesheet_errors(documents={"index.html": altered}))

    def test_copy_corruption_and_guard_platform_leak_are_rejected(self):
        bundle = styles.bundles()["platform"]
        self.assertTrue(styles.stylesheet_errors(asset_overrides={bundle.path: bundle.raw + b"\n/* changed */"}))
        guard = (ROOT / "guard/index.html").read_text()
        guard = guard.replace("</head>", f'<link rel="stylesheet" href="{bundle.href}"></head>')
        self.assertTrue(styles.stylesheet_errors(documents={"guard/index.html": guard}))

    def test_owned_styles_cannot_hide_in_body_aliases_or_duplicates(self):
        bundle = styles.bundles()["platform"]
        home = (ROOT / "index.html").read_text()
        guard = (ROOT / "guard/index.html").read_text()
        cases = []
        for page, source in (("index.html", home), ("guard/index.html", guard)):
            cases.append((page, source.replace("</body>", '<link rel="stylesheet" href="/assets/platform.css"></body>')))
        for href in ("/assets/./platform.css", "/assets/%2e/platform.css",
                     "/assets/%70latform.css", "/assets/../assets/platform.css",
                     "https://example.test/assets/platform.css"):
            cases.append(("guard/index.html", guard.replace("<head>", f'<head><link rel="stylesheet" href="{href}">')))
        cases.append(("index.html", home.replace("<head>", f'<head><link rel="stylesheet" href="{bundle.href}">')))
        # A sole platform link moved behind scene CSS must also fail the order contract.
        link = next(link for link in styles.HeadLinks(home).links if link.href == bundle.href)
        without = home[:link.start] + home[link.end:]
        cases.append(("index.html", without.replace("</head>", link.raw + "</head>")))
        for page, changed in cases:
            with self.subTest(page=page, alteration=changed[:120]):
                self.assertTrue(styles.stylesheet_errors(documents={page: changed}))

    def test_writer_rejects_body_external_and_ambiguous_owned_links(self):
        expected = styles.bundles()
        home = (ROOT / "index.html").read_text()
        link = next(link for link in styles.HeadLinks(home).links if link.href == expected["platform"].href)
        without = home[:link.start] + home[link.end:]
        cases = [without.replace("</body>", link.raw + "</body>"),
                 home.replace("<head>", "<head>" + link.raw)]
        for href in (link.href.replace("/assets/", "/assets/./"),
                     link.href.replace("/assets/", "/assets/../assets/"),
                     link.href.replace("platform.", "%70latform."),
                     "https://example.test" + link.href):
            cases.append(home[:link.start] + link.raw.replace(link.href, href) + home[link.end:])
        for changed in cases:
            with self.subTest(alteration=changed[:120]):
                with self.assertRaises(ValueError):
                    styles.rewritten_page("index.html", changed, expected)

    def test_unrelated_body_stylesheet_is_left_untouched(self):
        source = (ROOT / "index.html").read_text()
        unrelated = '<link rel="stylesheet" href="/assets/unrelated.css">'
        changed = source.replace("</body>", unrelated + "</body>")
        self.assertEqual(styles.stylesheet_errors(documents={"index.html": changed}), [])
        self.assertEqual(styles.rewritten_page("index.html", changed, styles.bundles()), changed)

    def test_hero_grid_fallback_cannot_be_removed(self):
        source = (ROOT / "index.html").read_text()
        self.assertEqual(hero_errors(Document(source)), [])
        changed, count = re.subn(r"grid-column\s*:\s*1\s*/\s*-1", "grid-column:auto", source, count=1)
        self.assertEqual(count, 1)
        self.assertTrue(hero_errors(Document(changed)))


if __name__ == "__main__":
    unittest.main(verbosity=2)
