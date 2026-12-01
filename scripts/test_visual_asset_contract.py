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
DEPTH_SOURCES = {
    "original": "/assets/ipw-drive-thru-hero.webp",
    "backplate": "/assets/ipw-hero-depth-backplate.webp",
}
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
    duplicate_attrs: set = field(default_factory=set)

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
        seen, duplicates = set(), set()
        for name, _ in attrs:
            if name in seen:
                duplicates.add(name)
            seen.add(name)
        node = Element(tag, dict(attrs), self.stack[-1], duplicate_attrs=duplicates)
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
    # The optional depth artwork has exactly two deferred native image loaders.
    # Validate their complete contract before excluding either from the visible
    # fallback count; hidden images and data attributes are not general exemptions.
    sources = [node for node in document.elements() if "data-depth-source" in node.attrs]
    source_roles = [node.attrs.get("data-depth-source") for node in sources]
    if sources and (len(sources) != 2 or set(source_roles) != set(DEPTH_SOURCES)):
        errors.append("hero depth sources must be absent or one complete original/backplate pair")
    planes = [node for node in figure.descendants() if "data-tour-plane" in node.attrs]
    plane = (planes[0] if len(planes) == 1 and planes[0].tag == "div"
             and planes[0].has_class("ipw-tour-plane") else None)
    valid_source_ids = set()
    for source in sources:
        role = source.attrs.get("data-depth-source")
        expected = {
            "data-depth-source": role, "data-src": DEPTH_SOURCES.get(role),
            "alt": "", "width": str(HERO_SIZE[0]), "height": str(HERO_SIZE[1]),
            "hidden": source.attrs.get("hidden"), "decoding": "async",
        }
        if (role not in DEPTH_SOURCES or source.tag != "img" or source.duplicate_attrs
                or source.attrs != expected or source.attrs.get("hidden") not in {None, "", "hidden"}
                or plane is None or source.parent is not plane):
            errors.append(f"hero depth source {role!r} violates its hidden deferred-image contract")
        else:
            valid_source_ids.add(id(source))
    images = [node for node in figure.descendants()
              if node.tag == "img" and id(node) not in valid_source_ids]
    if len(images) != 1:
        errors.append("hero must retain one complete fallback image")
    else:
        image = images[0]
        picture = image.parent
        if picture is None or picture.tag != "picture":
            errors.append("hero fallback must remain inside its original picture")
        elif sources and picture.parent is not plane:
            errors.append("hero depth sources must share the original picture's tour plane")
        for node in [image, *image.ancestors()]:
            css = inline_style(node)
            hidden_css = {key: value.replace("!important", "").strip()
                          for key, value in css.items()}
            if (node.duplicate_attrs or node.tag in {"template", "noscript"} or "hidden" in node.attrs
                    or (node.attrs.get("aria-hidden") or "").lower() == "true"
                    or hidden_css.get("display") == "none"
                    or hidden_css.get("visibility") in {"hidden", "collapse"}
                    or hidden_css.get("content-visibility") == "hidden"
                    or re.fullmatch(r"0+(?:\.0+)?", hidden_css.get("opacity", ""))):
                errors.append("hero fallback and its ancestors must remain unambiguous and visible")
                break
        if image.attrs.get("src") != "/" + HERO_PATH:
            errors.append("hero fallback is not the owner-selected image")
        if "srcset" in image.attrs:
            errors.append("hero fallback must not override its picture's responsive sources")
        if not (image.attrs.get("alt") or "").strip():
            errors.append("hero fallback must retain its descriptive alternative text")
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
    def hero_fixture(self):
        source = (ROOT / "index.html").read_text()
        fallback = re.findall(r'<img\b[^>]*\bsrc="/' + re.escape(HERO_PATH) + r'"[^>]*>', source)
        self.assertEqual(len(fallback), 1)
        pictures = [match.group() for match in re.finditer(r"<picture\b[^>]*>.*?</picture>", source, re.S)
                    if fallback[0] in match.group()]
        self.assertEqual(len(pictures), 1)
        loaders = re.findall(r'<img\b[^>]*\bdata-depth-source="[^"]*"[^>]*>', source)
        self.assertEqual(len(loaders), 2)
        by_role = {re.search(r'data-depth-source="([^"]*)"', loader).group(1): loader
                   for loader in loaders}
        self.assertEqual(set(by_role), set(DEPTH_SOURCES))
        return source, fallback[0], pictures[0], by_role

    def changed_once(self, source, old, new):
        self.assertEqual(source.count(old), 1)
        return source.replace(old, new, 1)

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

    def test_hero_accepts_only_complete_optional_depth_sources(self):
        source, _, _, loaders = self.hero_fixture()
        self.assertEqual(hero_errors(Document(source)), [])
        static = source
        for loader in loaders.values():
            static = self.changed_once(static, loader, "")
        self.assertEqual(hero_errors(Document(static)), [])
        for hidden in ('hidden=""', 'hidden="hidden"'):
            changed = source
            for loader in loaders.values():
                changed = self.changed_once(changed, loader, loader.replace(" hidden ", f" {hidden} "))
            self.assertEqual(hero_errors(Document(changed)), [])

    def test_hero_fallback_cannot_be_removed_replaced_or_hidden(self):
        source, fallback, picture, _ = self.hero_fixture()
        changed_images = {
            "removed": "",
            "duplicated": fallback + fallback,
            "replaced": fallback.replace("/" + HERO_PATH, "/assets/ipw-hero-depth-backplate.webp"),
            "source override": fallback.replace("<img ", '<img srcset="/assets/unreviewed.webp 1672w" '),
            "hidden": fallback.replace("<img ", "<img hidden "),
            "aria hidden": fallback.replace("<img ", '<img aria-hidden="true" '),
            "wrong width": fallback.replace('width="1672"', 'width="836"'),
            "wrong height": fallback.replace('height="941"', 'height="470"'),
            "display none": fallback.replace("display:block", "display:none"),
            "shrunk": fallback.replace("width:100%", "width:50%"),
            "cropped height": fallback.replace("height:auto", "height:100px"),
            "empty alternative": re.sub(r'alt="[^"]*"', 'alt=""', fallback),
            "loader disguise": fallback.replace("<img ", '<img data-depth-source="original" '),
        }
        for name, changed in changed_images.items():
            with self.subTest(mutation=name):
                self.assertTrue(hero_errors(Document(self.changed_once(source, fallback, changed))))
        changed_pictures = {
            "removed picture": picture.replace("<picture>", "").replace("</picture>", ""),
            "wrong parent": picture.replace("<picture>", "<div>").replace("</picture>", "</div>"),
            "hidden picture": picture.replace("<picture>", "<picture hidden>"),
            "hidden picture style": picture.replace("<picture>", '<picture style="display:none!important">'),
            "hidden ancestor": '<div style="visibility:hidden">' + picture + "</div>",
            "transparent ancestor": '<div style="opacity:0">' + picture + "</div>",
            "inert template": "<template>" + picture + "</template>",
        }
        for name, changed in changed_pictures.items():
            with self.subTest(mutation=name):
                self.assertTrue(hero_errors(Document(self.changed_once(source, picture, changed))))

    def test_hero_rejects_unrelated_visible_and_hidden_images(self):
        source, fallback, _, _ = self.hero_fixture()
        for extra in ('<img src="/assets/unrelated.png" alt="">',
                      '<img src="/assets/unrelated.png" alt="" hidden>',
                      '<img hidden alt="">',
                      '<img data-depth-source="other" hidden alt="">'):
            with self.subTest(extra=extra):
                self.assertTrue(hero_errors(Document(self.changed_once(source, fallback, fallback + extra))))

    def test_hero_rejects_incomplete_duplicate_and_unknown_depth_sources(self):
        source, _, _, loaders = self.hero_fixture()
        for role, loader in loaders.items():
            for name, replacement in {
                "removed": "",
                "duplicate": loader + loader,
                "duplicate role": loader.replace(f'data-depth-source="{role}"',
                                                  f'data-depth-source="{next(key for key in DEPTH_SOURCES if key != role)}"'),
                "unknown role": loader.replace(f'data-depth-source="{role}"', 'data-depth-source="unknown"'),
                "missing role": loader.replace(f'data-depth-source="{role}" ', ""),
                "non-image": loader.replace("<img ", "<div ") + "</div>",
            }.items():
                with self.subTest(role=role, mutation=name):
                    self.assertTrue(hero_errors(Document(self.changed_once(source, loader, replacement))))

    def test_hero_rejects_malformed_or_eager_depth_sources(self):
        source, _, _, loaders = self.hero_fixture()
        for role, loader in loaders.items():
            path = DEPTH_SOURCES[role]
            mutations = {
                "visible": loader.replace(" hidden ", " "),
                "revealable": loader.replace(" hidden ", ' hidden="until-found" '),
                "nonempty alternative": loader.replace('alt=""', 'alt="Visible decoration"'),
                "missing alternative": loader.replace('alt="" ', ""),
                "wrong width": loader.replace('width="1672"', 'width="836"'),
                "wrong height": loader.replace('height="941"', 'height="470"'),
                "missing dimensions": loader.replace('width="1672" height="941" ', ""),
                "wrong decoding": loader.replace('decoding="async"', 'decoding="sync"'),
                "eager source": loader.replace("<img ", f'<img src="{path}" '),
                "source set": loader.replace("<img ", f'<img srcset="{path} 1672w" '),
                "style override": loader.replace("<img ", '<img style="display:block" '),
                "event handler": loader.replace("<img ", '<img onload="void(0)" '),
                "unexpected class": loader.replace("<img ", '<img class="unreviewed" '),
            }
            for name, replacement in mutations.items():
                with self.subTest(role=role, mutation=name):
                    self.assertTrue(hero_errors(Document(self.changed_once(source, loader, replacement))))
            for path_change in ("https://example.test" + path, path.lstrip("/"),
                                path.replace("/assets/", "/assets/./"), path + "?changed=1",
                                path + "#changed", next(value for value in DEPTH_SOURCES.values() if value != path)):
                with self.subTest(role=role, path=path_change):
                    replacement = loader.replace(f'data-src="{path}"', f'data-src="{path_change}"')
                    self.assertTrue(hero_errors(Document(self.changed_once(source, loader, replacement))))

    def test_hero_depth_sources_cannot_move_outside_the_picture_plane(self):
        source, _, picture, loaders = self.hero_fixture()
        for role, loader in loaders.items():
            without = self.changed_once(source, loader, "")
            placements = {
                "inside picture": self.changed_once(without, picture, picture.replace("</picture>", loader + "</picture>")),
                "outside hero": self.changed_once(without, "</body>", loader + "</body>"),
                "wrapped": self.changed_once(source, loader, "<div>" + loader + "</div>"),
            }
            for name, changed in placements.items():
                with self.subTest(role=role, placement=name):
                    self.assertTrue(hero_errors(Document(changed)))
        without = source
        for loader in loaders.values():
            without = self.changed_once(without, loader, "")
        outside = self.changed_once(without, "</body>", "".join(loaders.values()) + "</body>")
        self.assertTrue(hero_errors(Document(outside)))

    def test_hero_contract_rejects_duplicate_attributes(self):
        source, fallback, picture, loaders = self.hero_fixture()
        for role, loader in loaders.items():
            for attribute in (f'data-src="/assets/unreviewed.webp" ',
                              'data-depth-source="unknown" ', 'width="1" ', 'hidden '):
                for replacement in (loader.replace("<img ", "<img " + attribute),
                                    loader[:-1] + " " + attribute + ">"):
                    with self.subTest(role=role, duplicate=attribute, markup=replacement):
                        self.assertTrue(hero_errors(Document(self.changed_once(source, loader, replacement))))
        for replacement in (fallback.replace("<img ", '<img src="/assets/unreviewed.png" '),
                            fallback[:-1] + ' src="/assets/unreviewed.png">'):
            self.assertTrue(hero_errors(Document(self.changed_once(source, fallback, replacement))))
        changed_picture = picture.replace("<picture>", '<picture style="display:none" style="">')
        self.assertTrue(hero_errors(Document(self.changed_once(source, picture, changed_picture))))


if __name__ == "__main__":
    unittest.main(verbosity=2)
