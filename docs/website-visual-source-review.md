# Visual refresh public-source review

Reviewed November 30, 2026 against immutable public baseline
`175286829c79ef36e50d881f96c7b66bd4f6169c` (PR #194).

## Full-source binding review

An independent reviewer read the complete changed pinned sources before any
digest was updated. The final homepage responsive breakpoint adjustment was
verified as the sole change from the fully read source. Only these two digest
entries in `scripts/audit_private_references.py` were maintained manually:

| Source | Approved SHA-256 | Exact existing preview spans, UTF-8 bytes |
| --- | --- | --- |
| `index.html` | `d47f858909a86ae1127e169e7f789ed1b7e9935f5127d4f3c166bdeecc0db79e` | `[142410, 142450)` |
| `forge/index.html` | `fb6d49c3afe0ee1d75f10324c8074a71a7a8d480b3fd3055a8c14736e7ad7b6d` | `[5518, 5558)`, `[15761, 15801)` |

Ranges are zero-based and end-exclusive. All preview destinations are the
existing exact public destination. No new exception was introduced.

The review passed 27 homepage binding/structure checks and 20 Forge checks.
Baseline bytes match their existing pins. Changed candidates reject under old
pins. Only the exact reviewed path and raw bytes receive the intended exception
under the approved digest. Missing pins or bytes, wrong paths, decoded-body
mismatches, altered or appended bytes reject. Modified preview destinations and
unknown repository coordinates reject even with matching temporary digests.

## Preserved public behavior

The homepage retains its existing anchor destinations and baseline image
references. Header, inline style, footer and local debugger runtime script remain
unchanged. The complete architecture is retained in a native disclosure; its
capability limitation remains outside that disclosure. The new scoped-review
illustration and responsive image descriptions state their conceptual scope.

Forge differs only inside ten decorative inline SVG elements. Its content,
metadata, media, preview destinations, synthetic-demo limits and authority
boundaries are unchanged. The other affected pages retain their existing
product copy and destinations, with new artwork descriptions and presentation.

The icon system has 100 updated placements across six pages. Decorative SVGs
are explicitly hidden from assistive technology and cannot receive keyboard
focus. Meaningful labels remain ordinary visible HTML.

## Illustration and asset boundary

The eight desktop/mobile SVG compositions are independently authored public
conceptual examples. They contain no copied private implementation, prompts,
entitlements, regression fixtures, credentials or operational coordinates. Guard
uses explicitly fictional private-network ranges to illustrate a mathematically
valid overlap. No production screenshot, certification or accepted execution
is implied. Connected APIs, bridge execution and operational parity retain
their Roadmap labels.

Source review found no SVG scripts, event handlers, foreign objects, external
references, embedded raster images or animation. Internal SVG references and
accessible title/description IDs resolve. The existing WebP paths contain raster
exports of the new diagram sources; the rejected physical-model concepts are
not part of the repository.

The broad SVG audit also found a pre-existing bare XML ampersand in
`assets/assurance-mission.svg`. Its sole repair changes `Hold & review` to
`Hold &amp; review`; the intended visible wording and every other byte are
preserved.

## Verification boundary

Scanner logic, allowlists, exception patterns, manifests, preservation
thresholds, regression tests and workflows remain unchanged. The complete
security regression suite passes, along with the existing public-source,
exposure, content-preservation, guide, navigation and SEO checks. The asset
audit resolves all internal references and parses every SVG.

The production component notes and maintenance procedure are in
[website visual system](website-visual-system.md). This source review does not
replace exact-head CI, fresh Codex review, protected-branch requirements or
verification of the merged main commit. Their exact results are recorded on
the workstream PR.
