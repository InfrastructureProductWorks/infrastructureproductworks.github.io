# Independent image-panel source review

Date: November 30, 2026

Immutable preservation baseline: `00a248eb8bd1eee25668aa9dbd02860fe9575650`

## Decision

**Approved for manual maintenance of the two existing reviewed-source digest entries. No blocking source, preservation, claim-boundary or image-provenance findings.** The complete final raw source of each page was independently read. The raw bytes were checked again after the review and all negative probes. During this renewed review, the reviewer updated this report only. No site source, security pin, allowlist, baseline, workflow, GitHub state or branch protection was modified by the reviewer.

| Reviewed file | Bytes | Approved SHA256 |
| --- | ---: | --- |
| `index.html` | 145,865 | `835ac122e30a4164009f41eb59693b44c1ab267a473291424eafa9292a28e824` |
| `forge/index.html` | 23,067 | `a56f543f34f4ada07102d54f6544af03a3c6ce04bb3dc90fcb7694960d1a4af9` |

This approval is exact-byte and exact-path specific. It preserves only the existing approved public preview spans. It does not create a whole-file exemption or authorize another URL, path, query, fragment, repository coordinate or different source body. Any later HTML edit requires another review of its resulting bytes. Normal protected-branch checks and review requirements still apply.

## Renewed review after flex sizing correction

This approval supersedes the preceding image-panel source approval. The scene stylesheet now uses `flex: 0 0 auto` for a generic scene panel, preserving its natural height inside a column card. Only `.platform-card-head > .ipw-scene-panel`, a wrapping row context, uses `flex: 0 0 100%` to reserve the row width. The earlier percentage basis could consume the column card's height and push its following text outside the card.

The correction changes those two flex declarations and explanatory comments, then binds all six pages to the new content-hashed stylesheet. The resulting homepage and Forge changes are the stylesheet filename and two blank lines in each head. Both entire final HTML sources were read again, all six strict preservation comparisons were repeated against the same immutable baseline, and all 38 source-binding probes were rerun. No clipping rule, test exclusion, status change or authority change was introduced. The 16 reviewed scene assets and 18 baseline media files were also rechecked unchanged.

## Exact existing preview spans

Offsets are zero-based and half-open. The unchanged approved preview target was checked directly against the scanner constant; its literal URL is intentionally not duplicated in this report.

| Source | Existing occurrence | UTF-8 byte range | Unicode character range |
| --- | ---: | --- | --- |
| `index.html` | 1 | [143833, 143873) | [143599, 143639) |
| `forge/index.html` | 1 | [5613, 5653) | [5611, 5651) |
| `forge/index.html` | 2 | [16748, 16788) | [16745, 16785) |

Masking changes exactly those complete approved URL spans: one homepage occurrence and two Forge occurrences. No surrounding text or additional source span is exempted.

## Full preservation results

An independent strict comparison used the immutable baseline directly, not a mutable branch or a lowered percentage threshold. Every normalized meaningful visible text fragment remains identical, including all capability labels, status qualifications, limitations, captions, acceptance boundaries and adjacent examples.

| Page | Identical text fragments | Identical visible characters | Identical anchor hrefs | Preserved meaningful IDs | Scene placements | Small utility SVGs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `index.html` | 943 | 51,640 | 122 | 49 | 21 | 20 |
| `forge/index.html` | 152 | 8,773 | 43 | 4 | 6 | 4 |
| `guard/index.html` | 209 | 9,556 | 50 | 4 | 6 | 4 |
| `crossplane/index.html` | 178 | 11,406 | 37 | 1 | 3 | 6 |
| `operating-model/index.html` | 326 | 19,385 | 42 | 4 | 6 | 0 |
| `storefront/index.html` | 228 | 12,429 | 42 | 3 | 6 | 4 |

Totals: **2,036 text fragments, 113,189 visible characters, 336 anchor destinations and 65 meaningful IDs preserved exactly.** All baseline image/source references, responsive source sets and image alternatives remain. All 18 distinct underlying baseline media files retain byte-for-byte identity. That includes both detailed architecture-image placements, the retained former workflow illustration and every mobile diagram.

The old 100 decorative glass SVGs were previously hidden from assistive technology. Their removal/replacement yields 48 decorative scene placements, 38 small utility SVGs and the removal of 14 redundant hierarchy-chip icons while retaining all 14 text labels. All 300 removed IDs were internal SVG gradients with no remaining consumers; no meaningful anchor or control ID was removed. The two separate hierarchy connector SVGs remain.

Exact comparisons also passed for scripts, event handlers, form/control attributes, metadata, non-stylesheet link attributes and ARIA control relationships. There are no duplicate IDs. Anchor destinations were compared without stripping query strings or otherwise weakening link identity. Stylesheet updates were reviewed separately as intended physical content-addressed asset replacements.

## Adversarial source binding

**38 of 38 renewed in-memory cases passed: 19 per pinned page.** Scanner definitions were loaded directly from the immutable baseline without executing the repository-wide entry point. Only a temporary Python digest map was changed and restored after each file. The on-disk scanner differs from that baseline solely in the two previously approved digest entries; scanner logic is unchanged. The current scanner, its existing pin entries and both candidate source files remained unchanged on disk throughout the probes.

The cases establish:

1. The immutable baseline raw-byte digest matches its baseline reviewed pin.
2. The exact baseline path, body and raw bytes are accepted.
3. The new candidate is rejected by the preceding approved pin currently on disk.
4. The exact candidate is accepted only with its temporary matching reviewed pin.
5. A wrong path is rejected.
6. Missing raw bytes are rejected.
7. A body/raw mismatch is rejected.
8. Changed raw bytes are rejected.
9. Appended body and raw bytes are rejected under the original candidate pin.
10. A missing pin is rejected.
11. An incorrect pin is rejected.
12. A changed preview hostname is rejected even with a matching mutated digest.
13. An added URL path is rejected even with a matching mutated digest.
14. An added query is rejected even with a matching mutated digest.
15. An added fragment is rejected even with a matching mutated digest.
16. An encoded URL suffix is rejected even with a matching mutated digest.
17. An unknown repository coordinate is rejected even with a matching mutated digest.
18. Only the expected complete existing preview spans are masked.
19. On-disk candidate bytes are unchanged after the probes.

No synthetic URL probes were written to the repository or this report.

## Scene truthfulness, accessibility and provenance

All eight final scene images were opened and visually inspected: services, foundations, bridge, Storefront, Guard, Console, Assurance and Northstar. They are consistent conceptual scenes, without customer logos, certification badges, fabricated numerical results, readable private operational data or claimed production screenshots. The green check and schematic screen motifs remain illustrations of roles; the existing adjacent HTML continues to describe actual scope, maturity and authority. No maturity or operational-parity upgrade was introduced.

The complete recorded prompts and provenance document were read. The images are identified as generated concept artwork based on the owner-selected hero, not pictures of actual IPW facilities, customers or deployments. All eight 1200px files and their eight 720px derivatives were decoded and verified against the manifest's SHA256 hashes, byte counts and dimensions. They are static single-frame WebPs, with no EXIF; no private coordinates or credentials were found in the new public documentation.

All 48 scene placements have an empty alternative, a nonfocusable decorative wrapper hidden from assistive technology, a visible “Concept illustration” label and meaningful adjacent HTML. No new interactive element is hidden inside those wrappers. Images have actual intrinsic dimensions, safe responsive bounds, lazy loading and asynchronous decoding. Remaining utility SVGs have explicit 24px bounds, are nonfocusable and decorative, and contain no scripts, foreign objects, external references, animation or active links. Existing semantic headings, keyboard controls and diagram alternatives are preserved.

The original owner image remains exactly `e95cddd7da20d9e85a4f552ef47146b580f722512fb5ce21705c43194119d9f2`, at 1672 × 941. Its full uncropped composition, alternative, caption, full-size link and responsive derivatives remain. The larger stage has an independent full-row intrinsic fallback. Cropping rules target only decorative scene images, not the main hero or exact technical diagrams.

## Presentation and control review

The scoped scene stylesheet was read in full, and the existing platform stylesheet changes were inspected. The new hierarchy layout preserves its full text content. The hero context specificity correction and 1672px stage limit change presentation only. Neither stylesheet hides meaningful content or changes application authority.

Both physical hashed files are byte-identical to their canonical sources:

- `assets/platform.8fc8d9ecb06e7cd5.css`: SHA256 `8fc8d9ecb06e7cd525eae5cd5949dda0c89efe0fb9c14b4a37fe352bdb262a50`.
- `assets/product-scenes.0cee2dabd15ed614.css`: SHA256 `0cee2dabd15ed614b8236277fe677cb8b180382ab738d10aff44f677db6bf500`.

The CI workflow diff is additive: it adds stylesheet and visual-asset contract checks and removes or weakens no existing gate. The maintenance helper does not update source-review pins. Its final negative-case hardening is a separate unpinned tooling review, not a change to either approved HTML digest.

The newly published desktop/mobile QA screenshots and measured JSON were inspected for public-source safety. They show the intended concept labels, preserved status text and normal website UI, with no private tool/browser surfaces. Browser measurements and keyboard checks are root's execution evidence; this review inspected the evidence but does not claim to have independently driven those browser sessions. The documentation correctly limits the stale-style reproduction conclusion to the reproduced failure path and does not claim it identifies the actual cache layer or ordinary visitor acceptance.

## Evidence files

- `work/independent-preservation.json`: strict per-page preservation results.
- `work/independent-binding.json`: all 38 cases, exact digests and span coordinates.
- `work/independent-asset-integrity.json`: 16 delivered scene files and 18 unchanged baseline media assets.

Detailed probe evidence remains outside the repository; this report is the public release record. No exact-head CI, Codex review, merge or deployment approval is implied by source-pin approval.
