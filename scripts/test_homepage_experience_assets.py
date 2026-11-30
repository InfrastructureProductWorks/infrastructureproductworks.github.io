#!/usr/bin/env python3
"""Exercise homepage packaging against disposable fixtures, never live pages.

Negative probes cover stale or corrupted bytes, URL aliases, duplicate loads,
missing/deferred-script semantics, placement, and failure before any writes.
No external packages or browser/runtime dependencies are needed.
"""

import hashlib
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

sys.dont_write_bytecode = True
import build_homepage_experience as package


STYLE = ('<link data-note=\'literal href="keep-this.css"\' rel="stylesheet" '
         'href="/assets/ipw-experience.css" data-ipw-experience-style>')
SCRIPT = '<script src="/assets/ipw-experience.js" defer data-ipw-experience-script></script>'
SCENES = '<link rel="stylesheet" href="/assets/product-scenes.css">'
SOURCE = ('<!doctype html>\n<html lang="en"><head>\n'
          '<!-- Preserve href="/assets/ipw-experience.css" in this comment. -->\n'
          '<meta charset="utf-8"><title>Unchanged title</title>\n'
          '<link rel="stylesheet" href="/assets/site.css">\n'
          + STYLE + '\n' + SCENES + '\n</head>\n<body>\n'
          '<main id="preserved"><p>Unchanged content &amp; labels.</p></main>\n'
          '<script src="/assets/unrelated.js" defer></script>\n'
          + SCRIPT + '\n</body></html>\n')


class PackagingTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="ipw-experience-package-")
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        (self.root / "assets").mkdir()
        (self.root / "index.html").write_bytes(SOURCE.encode())
        (self.root / "assets/ipw-experience.css").write_bytes(b".ipw-tour { display: grid; }\n")
        (self.root / "assets/ipw-experience.js").write_bytes(b"'use strict';\n(() => {})();\n")
        (self.root / "untouched.txt").write_bytes(b"unrelated sentinel\r\n")

    def snapshot(self):
        return {p.relative_to(self.root).as_posix(): p.read_bytes()
                for p in self.root.rglob("*") if p.is_file()}

    def assert_rejected_without_writes(self, source):
        (self.root / "index.html").write_bytes(source.encode())
        before = self.snapshot()
        with self.assertRaises((ValueError, OSError, UnicodeError)):
            package.build(self.root)
        self.assertEqual(before, self.snapshot())
        self.assertTrue(package.check_errors(self.root))
        self.assertEqual(before, self.snapshot())

    def test_build_changes_only_dedicated_url_values_and_creates_exact_copies(self):
        before = self.snapshot()
        expected = package.bundles(self.root)
        package.build(self.root)
        after = self.snapshot()
        wanted = (SOURCE.replace(STYLE, STYLE.replace('/assets/ipw-experience.css', expected['css'].url))
                  .replace(SCRIPT, SCRIPT.replace('/assets/ipw-experience.js', expected['js'].url)))
        self.assertEqual(after['index.html'], wanted.encode())
        for path, raw in before.items():
            if path != 'index.html':
                self.assertEqual(after[path], raw)
        self.assertEqual(set(after) - set(before), {bundle.path for bundle in expected.values()})
        for bundle in expected.values():
            self.assertEqual(after[bundle.path], bundle.raw)
        self.assertLess(wanted.index(expected['css'].url), wanted.index('/assets/product-scenes.css'))
        self.assertEqual(package.check_errors(self.root), [])
        package.build(self.root)
        self.assertEqual(after, self.snapshot())

    def test_real_check_command_never_writes(self):
        (self.root / 'scripts').mkdir()
        script = self.root / 'scripts/build_homepage_experience.py'
        shutil.copyfile(Path(package.__file__), script)
        for built in (False, True):
            if built:
                package.build(self.root)
            before = self.snapshot()
            result = subprocess.run([sys.executable, str(script), '--check'],
                                    capture_output=True, text=True)
            self.assertEqual(result.returncode, 0 if built else 1, result.stdout + result.stderr)
            self.assertEqual(before, self.snapshot())

    def test_stale_canonical_bytes_fail_check_and_new_build_retains_prior_fingerprints(self):
        package.build(self.root)
        old = package.bundles(self.root)
        for extension in ('css', 'js'):
            path = self.root / f'assets/ipw-experience.{extension}'
            path.write_bytes(path.read_bytes() + b'\n/* next revision */\n')
        before_check = self.snapshot()
        self.assertTrue(package.check_errors(self.root))
        self.assertEqual(before_check, self.snapshot())
        package.build(self.root)
        for bundle in old.values():
            self.assertEqual((self.root / bundle.path).read_bytes(), bundle.raw)
        self.assertEqual(package.check_errors(self.root), [])

    def test_corrupt_fingerprints_are_not_silently_overwritten(self):
        package.build(self.root)
        expected = package.bundles(self.root)
        for extension in ('css', 'js'):
            with self.subTest(extension=extension):
                path = self.root / expected[extension].path
                path.write_bytes(b'corrupted cached bytes')
                before = self.snapshot()
                self.assertTrue(package.check_errors(self.root))
                with self.assertRaisesRegex(ValueError, 'filename does not match'):
                    package.build(self.root)
                self.assertEqual(before, self.snapshot())
                path.write_bytes(expected[extension].raw)

    def test_unreferenced_historical_fingerprint_is_checked(self):
        package.build(self.root)
        (self.root / 'assets/ipw-experience.0000000000000000.js').write_bytes(b'wrong history')
        self.assert_rejected_without_writes((self.root / 'index.html').read_text())

    def test_valid_unreferenced_history_is_retained(self):
        old = b'/* valid prior stylesheet */\n'
        digest = hashlib.sha256(old).hexdigest()[:16]
        path = self.root / f'assets/ipw-experience.{digest}.css'
        path.write_bytes(old)
        package.build(self.root)
        self.assertEqual(path.read_bytes(), old)
        self.assertEqual(package.check_errors(self.root), [])

    def test_missing_current_fingerprint_and_stale_reference_fail_check(self):
        package.build(self.root)
        expected = package.bundles(self.root)
        path = self.root / expected['js'].path
        path.unlink()
        before = self.snapshot()
        self.assertTrue(package.check_errors(self.root))
        self.assertEqual(before, self.snapshot())
        path.write_bytes(expected['js'].raw)
        source = (self.root / 'index.html').read_text()
        for extension in ('css', 'js'):
            with self.subTest(extension=extension):
                (self.root / 'index.html').write_text(source.replace(expected[extension].url,
                                                                     f'/assets/ipw-experience.{extension}'))
                self.assertTrue(package.check_errors(self.root))
        (self.root / 'index.html').write_text(source)

    def test_noncanonical_and_external_aliases_are_rejected(self):
        aliases = [
            'https://example.invalid/assets/ipw-experience.{ext}',
            '//example.invalid/assets/ipw-experience.{ext}',
            'assets/ipw-experience.{ext}',
            '/assets/./ipw-experience.{ext}',
            '/elsewhere/../assets/ipw-experience.{ext}',
            '/assets/%69pw-experience.{ext}',
            '/assets/ipw-experience.{ext}?v=old',
            '/assets/ipw-experience.{ext}#fragment',
            ' /assets/ipw-experience.{ext}',
            '/assets/ipw-experience.invalid-fingerprint.{ext}',
            '/assets/ipw-experience.ABCDEF1234567890.{ext}',
            '/assets\\ipw-experience.{ext}',
            '&sol;assets/ipw-experience.{ext}',
        ]
        for extension, tag in [('css', STYLE), ('js', SCRIPT)]:
            for alias in aliases:
                with self.subTest(extension=extension, alias=alias):
                    changed = tag.replace(f'/assets/ipw-experience.{extension}', alias.format(ext=extension))
                    self.assert_rejected_without_writes(SOURCE.replace(tag, changed))

    def test_duplicate_markers_attributes_and_unmarked_loads_are_rejected(self):
        probes = [
            SOURCE.replace(STYLE, STYLE + STYLE),
            SOURCE.replace(SCRIPT, SCRIPT + SCRIPT),
            SOURCE.replace(STYLE, STYLE + '<link rel="stylesheet" href="/assets/%69pw-experience.css">'),
            SOURCE.replace(SCRIPT, '<script src="//cdn.invalid/assets/ipw-experience.js"></script>' + SCRIPT),
            SOURCE.replace(STYLE, STYLE.replace('data-ipw-experience-style', 'data-ipw-experience-style data-ipw-experience-style')),
            SOURCE.replace(SCRIPT, SCRIPT.replace(' defer ', ' defer defer ')),
            SOURCE.replace(STYLE, STYLE.replace(' rel=', ' href="/other.css" rel=')),
            SOURCE.replace(SCRIPT, SCRIPT.replace(' defer ', ' src="/other.js" defer ')),
            SOURCE.replace('</head>', '<div data-ipw-experience-style></div></head>'),
            SOURCE.replace(SCENES, SCENES + SCENES),
        ]
        for i, source in enumerate(probes):
            with self.subTest(probe=i):
                self.assert_rejected_without_writes(source)

    def test_placement_and_deferred_execution_semantics_are_enforced(self):
        probes = [
            SOURCE.replace(STYLE, '').replace('<body>', '<body>' + STYLE),
            SOURCE.replace(STYLE, '').replace(SCENES, SCENES + STYLE),
            SOURCE.replace(STYLE, '<noscript>' + STYLE + '</noscript>'),
            SOURCE.replace(STYLE, '<template>' + STYLE + '</template>'),
            SOURCE.replace(SCRIPT, '').replace('</head>', SCRIPT + '</head>'),
            SOURCE.replace(SCRIPT, '<div>' + SCRIPT + '</div>'),
            SOURCE.replace(SCRIPT, SCRIPT + '<p>After the experience script.</p>'),
            SOURCE.replace(SCRIPT, SCRIPT.replace(' defer ', ' ')),
            SOURCE.replace(SCRIPT, SCRIPT.replace(' defer ', ' defer async ')),
            SOURCE.replace(SCRIPT, SCRIPT.replace(' defer ', ' defer nomodule ')),
            SOURCE.replace(SCRIPT, SCRIPT.replace(' defer ', ' defer type="module" ')),
            SOURCE.replace(SCRIPT, SCRIPT.replace('></script>', '>alert(1)</script>')),
            SOURCE.replace(SCRIPT, SCRIPT.replace('></script>', '/>')),
            SOURCE.replace(STYLE, STYLE.replace('rel="stylesheet"', 'rel="alternate stylesheet"')),
            SOURCE.replace(STYLE, STYLE.replace('rel="stylesheet"', 'rel="stylesheet" disabled')),
            SOURCE.replace(STYLE, STYLE.replace('rel="stylesheet"', 'rel="stylesheet" media="print"')),
            SOURCE.replace(STYLE, STYLE.replace('data-ipw-experience-style', 'data-ipw-experience-style="yes"')),
            SOURCE.replace(SCRIPT, SCRIPT.replace('src="/assets/ipw-experience.js"', 'src=/assets/ipw-experience.js')),
            SOURCE.replace('</head>', ''), SOURCE.replace('</body>', ''),
            SOURCE.replace('<head>', '<head><base href="https://example.invalid/">'),
            SOURCE.replace(SCENES, ''),
        ]
        for i, source in enumerate(probes):
            with self.subTest(probe=i):
                self.assert_rejected_without_writes(source)

    def test_trailing_inert_comment_and_single_quoted_values_are_preserved(self):
        source = SOURCE.replace('href="/assets/ipw-experience.css" data-',
                                "href='/assets/ipw-experience.css' data-")
        source = source.replace(SCRIPT, SCRIPT + '\n<!-- keep this comment -->')
        (self.root / 'index.html').write_text(source)
        package.build(self.root)
        result = (self.root / 'index.html').read_text()
        self.assertIn('<!-- keep this comment -->', result)
        self.assertIn("href='/assets/ipw-experience.", result)
        self.assertEqual(package.check_errors(self.root), [])

    def test_missing_empty_or_nonphysical_source_fails_before_writes(self):
        path = self.root / 'assets/ipw-experience.js'
        for raw in [b'', b'   \n', b'\xff']:
            with self.subTest(raw=raw):
                path.write_bytes(raw)
                self.assert_rejected_without_writes(SOURCE)
        path.unlink()
        self.assert_rejected_without_writes(SOURCE)
        path.symlink_to('ipw-experience.css')
        self.assert_rejected_without_writes(SOURCE)


if __name__ == '__main__':
    unittest.main(verbosity=2)
