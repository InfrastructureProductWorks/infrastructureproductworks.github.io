#!/usr/bin/env python3
"""Regression tests for the website documentation consistency and guide parity gate."""
from __future__ import annotations

from pathlib import Path
import shutil
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import audit_documentation_consistency as audit  # noqa: E402


class WebsiteDocumentationConsistencyTests(unittest.TestCase):
    def test_current_website_passes_consistency_and_guide_parity(self) -> None:
        self.assertEqual(audit.run_audit(root=ROOT), [])

    def test_rejects_bounded_probes_as_full_staging_acceptance(self) -> None:
        errs = audit.validate_narrative(
            "Bounded hosted probes establish full staging acceptance for the platform.",
            label="index.html",
        )
        self.assertTrue(errs)

    def test_rejects_composite_ai_entirely_unimplemented(self) -> None:
        errs = audit.validate_narrative(
            "Composite AI is entirely unimplemented and has no implementation at all.",
            label="composite-ai/index.html",
        )
        self.assertTrue(errs)

    def test_rejects_planned_ai_as_production_ready(self) -> None:
        errs = audit.validate_narrative(
            "Planned Composite AI workflows are production-ready for live customer operations.",
            label="northstar-signal/index.html",
        )
        self.assertTrue(errs)

    def test_rejects_independent_demos_as_connected_production(self) -> None:
        errs = audit.validate_narrative(
            "Independent public demos execute connected production workflows across live clouds.",
            label="guides/index.html",
        )
        self.assertTrue(errs)

    def test_rejects_unauthorized_authority_expansion(self) -> None:
        errs = audit.validate_narrative(
            "Guard grants autonomous approval and production deployment authority.",
            label="guard/index.html",
        )
        self.assertTrue(errs)

    def test_rejects_generated_guide_drift(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            td = Path(tmp) / "site"
            td.mkdir()
            shutil.copy2(ROOT / "index.html", td / "index.html")
            (td / "assets").mkdir()
            shutil.copy2(ROOT / "assets" / "guides.css", td / "assets" / "guides.css")
            shutil.copytree(ROOT / "guides", td / "guides")
            shutil.copytree(ROOT / "scripts", td / "scripts")
            self.assertEqual(audit.validate_guide_parity(td), [])
            target = td / "guides" / "storefront" / "index.html"
            target.write_text(target.read_text(encoding="utf-8") + "<!-- drift -->", encoding="utf-8")
            errs = audit.validate_guide_parity(td)
            self.assertTrue(any("guides/storefront/index.html" in e for e in errs), errs)

    def test_rejects_editorial_date_change_without_substantive_review(self) -> None:
        before = "Updated September 24, 2026. Each demo is a separate evaluation experience."
        after_same = "Updated December 2, 2026. Each demo is a separate evaluation experience."
        after_real = "Updated December 2, 2026. Each demo is a separate evaluation experience with bounded staging notes."
        self.assertTrue(audit.validate_editorial_date_change(before, after_same, label="guides/index.html"))
        self.assertEqual(audit.validate_editorial_date_change(before, after_real, label="guides/index.html"), [])

    def test_rejects_second_positive_claim_after_negated_claim(self) -> None:
        errs = audit.validate_narrative(
            "Composite AI is not production-ready; Composite AI is production-ready.",
            label="composite-ai/index.html",
        )
        self.assertTrue(errs)
        errs_cross = audit.validate_narrative(
            "Composite AI is not production-ready, but Guard grants autonomous approval.",
            label="index.html",
        )
        self.assertTrue(errs_cross)

    def test_accepts_negated_composite_ai_unimplemented_and_rejects_prohibited_phrases(self) -> None:
        self.assertEqual(
            audit.validate_narrative(
                "Composite AI is not entirely unimplemented; offline synthetic validation exists.",
                label="composite-ai/index.html",
            ),
            [],
        )
        for bad in (
            "Composite AI is entirely unimplemented.",
            "Composite AI is not implemented at all.",
            "Composite AI has no implementation at all.",
        ):
            self.assertTrue(audit.validate_narrative(bad, label="composite-ai/index.html"), bad)

    def test_preserves_html_block_boundaries_for_negation(self) -> None:
        html = "<h2>Composite AI is not production-ready</h2><p>Composite AI is production-ready.</p>"
        errs = audit.validate_narrative(audit.strip_html(html), label="composite-ai/index.html")
        self.assertTrue(any("production-ready" in e for e in errs), errs)

    def test_detects_wrapped_html_paragraphs_and_same_row_table_cells(self) -> None:
        wrapped = "<p>Composite AI is\n    production-ready.</p>"
        errs_wrapped = audit.validate_narrative(audit.strip_html(wrapped), label="composite-ai/index.html")
        self.assertTrue(any("production-ready" in e for e in errs_wrapped), errs_wrapped)

        table_html = "<table><tr><td>Composite AI</td><td>is\nproduction-ready</td></tr></table>"
        errs_table = audit.validate_narrative(audit.strip_html(table_html), label="composite-ai/index.html")
        self.assertTrue(any("production-ready" in e for e in errs_table), errs_table)

    def test_passes_properly_bounded_narrative(self) -> None:
        ok = (
            "Digest-bound shared staging releases and bounded hosted probes have succeeded; "
            "full hosted lifecycle acceptance remains pending. Composite AI has an implemented offline synthetic contract proof "
            "while live runtime integration remains planned and not production-ready. "
            "Each public demo is a separate synthetic evaluation experience."
        )
        self.assertEqual(audit.validate_narrative(ok, label="index.html"), [])


if __name__ == "__main__":
    unittest.main()
