# Website repositioning source-contract review

## Scope and disposition

Reviewed November 30, 2026 against immutable public baseline
`bea5e47be26d5b3741d385c235327113507673ce`.

This change presents developer self-service and automated governance as one
platform direction, with a bounded Guard entry, peer target execution options,
conditional approval paths, incremental adoption and visible capability status.
It updates public marketing, architecture, guides and authored diagrams.

The source is intentionally public. It contains no copied private implementation
code, prompts, entitlement rules, regression fixtures or operational coordinates.
At the initial source review, the two P0 owner decisions in
`WEBSITE_OWNER_TASKS.md` were pending. The subsequent owner disposition and
homepage export-link review are recorded below. Source-contract review alone
does not establish product readiness or authorize publication.

## Independently reviewed complete sources

A reviewer who did not author these six source changes read the complete
candidate files and compared every recognized public exception span before any
pin was updated. Final Forge wording corrections received a second review and
the final digests were rechecked before approval.

| Source | Approved SHA-256 |
| --- | --- |
| `index.html` | `9420327ec9a038877d1c887625430a27a5e2633ab0ee335d870aad3bd7948c5d` |
| `forge/index.html` | `a1458590721c0f1edfb07878645b71106ead237491d593514838ec136e346067` |
| `guides/content/forge.md` | `b3f8fc51f157aad5e8a20017ff0a36d6491ff8d84d0044b5ad1d9d170d7994ee` |
| `guides/forge/index.html` | `6884174dca906bec19ed86c5bd5a16f70a19c40dc236b03019d98fbf1875f143` |
| `guides/index.html` | `5275c39cc5886b0ee4e7d224208bd4115f3816c055a9da8d070567782661758b` |
| `scripts/build_guides.py` | `a7f400b5c026af9b1e5d6829d74cf9b04bd38fc86437e94224bff837905a49e2` |

All ten recognized exception occurrences remain the existing exact public
preview destination. Their zero-based UTF-8 byte ranges, with end excluded, are:

| Source | Exact spans |
| --- | --- |
| `index.html` | `[93730, 93770)` |
| `forge/index.html` | `[5518, 5558)`, `[12662, 12702)` |
| `guides/content/forge.md` | `[1659, 1699)`, `[17712, 17752)` |
| `guides/forge/index.html` | `[2688, 2728)`, `[7034, 7074)`, `[25543, 25583)` |
| `guides/index.html` | `[5782, 5822)` |
| `scripts/build_guides.py` | `[1431, 1471)` |

No new exception type, altered preview host, expanded suffix or derived private
identifier was accepted. The manual maintenance changes only these six digest
entries under the existing procedure in
[the extraction-resistance contract](public-extraction-resistance.md).

## Binding and content checks

For every source, the unchanged scanner accepted the baseline with its existing
pin, rejected changed bytes against that old pin, and accepted only the exact
candidate path, bytes and approved digest. It rejected a missing binding, wrong
path, mismatched text/bytes and appended content. An altered preview host and an
injected unknown repository coordinate were rejected even when an in-memory
candidate digest matched those altered bytes. The pin remains a narrow public
name exception, not a whole-file exclusion.

The homepage retains 3,845 of 4,048 baseline word occurrences (94.99%), both
required local media references, and byte-identical global header, footer and
existing inline stylesheet. It has one H1, no duplicate IDs and no scripts,
forms, iframes or event handlers. Four decorative SVG icons use `aria-hidden`;
their meaningful labels remain visible HTML. Native disclosures retain useful
reference content, while capability limits also remain above the disclosures.
The added Storefront destination is the established public demo destination
already used by the guide builder.

Forge's target model and bounded synthetic preview are distinguished beside
the relevant claims. Live discovery, state import, resource adoption, domain
profile authoring, enterprise impact discovery and lifecycle release require
separate evidence and acceptance. Added JSON-LD is inert page/application
metadata, with no offers, ratings or certification claims. Generated guide
outputs match their reviewed source and template byte-for-byte. The builder's
rendering, escaping, output and check behavior are unchanged.

The shared platform stylesheet adds presentation without concealing warnings or
adding runtime dependencies. Source review also covered `DESIGN.md`, the update
plan and owner tasks. The root reviewer separately inspected the authored SVG
diagrams and raster derivative for readable layout and truthful status labels.

## Control and validation boundary

Scanner logic, repository allowlists, exception patterns, security regression
tests, preservation thresholds, publication manifests and CI workflows are
unchanged. Portfolio data, calculations, executable logic and demo authority
controls are unchanged.

Content preservation, guide generation/validation, public language and 36-page
navigation checks passed during review. Preservation emits existing baseline
relative-path diagnostics for unchanged Northstar demo stylesheets and reports
PASS. This review does not replace exact-head CI, required PR review, repository
protections or the owner publication decision recorded below.

## Owner approval and export-link review — November 30, 2026

The owner accepted recommendations WEB-001 through WEB-007 and authorized PR
#192's protected review and merge process. The approved scope retains the
conservative availability matrix, duration-free Guard quickstart, existing
documentation/demo entry, target-only framework mappings, access controls and
aggregate reporting. It adds high-resolution PNG exports and defers PDF until
a handout is needed. These decisions do not establish installation success,
elapsed time, control coverage, ordinary-visitor acceptance or operational
readiness. The remaining evidence work is explicit in the owner-task record.

Both PNGs were rendered with Inkscape directly from the previously reviewed,
unchanged authored SVGs. Independent visual inspection and full image decoding
confirmed the dimensions, readable text and complete capability disclaimers.
The homepage adds two same-origin download links with rounded decimal file
sizes; its existing navigation, links, styles and executable behavior are
unchanged.

| Export | Dimensions | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `assets/ipw-unified-flow.png` | 1280 × 3216 | 498,217 | `c7ab7694b1827fd03cf1c1d93804d7e4e4a98ab50ea2a09ebb228dbb66842f73` |
| `assets/ipw-platform-architecture.png` | 3200 × 2168 | 629,163 | `a0804c5172c24248c5573a0799837fab57c20bccd42b74a695fcb3e52e46b614` |

A reviewer who did not author the homepage change independently read the
complete 95,934-byte candidate and its exact recognized public exception before
the manual pin update. The approved homepage SHA-256 is
`cd883f942cfa856c62aa1430efabc357ba68a686b873872eab7f0d5faf16bd37`.
The same single intentional preview span is now at UTF-8 byte range
`[94031, 94071)`, zero-based with the end excluded. Only the 301-byte download
paragraph and final newline changed from the previously reviewed homepage.

The unchanged scanner rejected the new homepage under its old pin and accepted
only the exact candidate path, raw bytes and approved digest. Missing or wrong
bindings and changed source bytes rejected. Altered preview hosts and injected
unknown repository coordinates also rejected with matching candidate digests.
Only the homepage entry was manually updated in this amendment; the other five
approved source digests above remain unchanged. The first review table and byte
ranges remain a historical record of the original implementation revision.

The updated owner-task and plan dispositions were independently checked and
approved. A fresh route audit resolves all 2,072 local reference occurrences,
83 distinct local targets and 330 fragments across the 37 declared routes,
including both PNG downloads, with no blocking findings. Exact-head CI and a
fresh Codex review remain required before the normal protected merge; exact-main
checks and deployment verification follow the merge.

## Addendum: Crossplane Product API, Landing Zones & Reconciliation Debugger refinement — November 30, 2026

Stacked cleanly on PR #192 (`cf309bcb695006d4101539d8bda3577340176821`).

Four reviewed complete-source SHA-256 pins in `scripts/audit_private_references.py`
were refreshed solely to match updated public marketing/architecture copy; all
recognized public preview occurrences remain the exact unchanged public preview
destination:

| Source | Approved SHA-256 | Preview URL occurrences |
| --- | --- | ---: |
| `index.html` | `6c65f5072bede6e62e3e54030e6e2e50e0a5b663465fd39af4d2609ff9243d21` | 1 |
| `forge/index.html` | `3de2e81728943eaa9f44f67e4db4347f8f450f8dcba76ea4039ab31ab191f5bb` | 2 |
| `guides/content/forge.md` | `8f165ef3c36017034f86442385ea5d2b66e7afb576baf6cb45b96e0dc7165214` | 2 |
| `guides/forge/index.html` | `d426845cb77c23dbbbd558430eac8c7764a6a12f29ecbbcf13f58b4e2311632a` | 3 |

Both presentation PNG exports were re-rendered directly from the updated authored
SVGs (`assets/ipw-unified-flow.svg` and `assets/iaap-hero.svg`) with full
capability boundaries preserved:

| Export | Dimensions | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `assets/ipw-unified-flow.png` | 1280 × 3360 | 458,029 | `c05f0c76e24ec3c5f7dfac2ddba6e4bc279f19460b6b446c0e5e06737412d94b` |
| `assets/ipw-platform-architecture.png` | 3200 × 2200 | 520,967 | `3a7cd85fef26532c7001757b90af1209886c9721702dc7e48f29cb792ec3b317` |

Scanner logic, repository allowlists, exception patterns, security regression
tests, preservation thresholds, publication manifests and CI workflows remain
unchanged. Owner tasks `WEB-008` through `WEB-010` are appended to
`WEBSITE_OWNER_TASKS.md` while preserving approved `WEB-001` through `WEB-007`
dispositions verbatim.

## Addendum: Homepage hero artwork, architecture visuals & site-wide icon system — November 30, 2026

Stacked cleanly on `main` (`5844b627df197025024c62aade3ea3b27f8af746`).

Two reviewed complete-source SHA-256 pins in `scripts/audit_private_references.py`
were refreshed solely to add the homepage hero visual, inline architecture
diagrams and inline SVG icon badges while preserving all existing copy and exact
recognized public preview destination occurrences unchanged:

| Source | Approved SHA-256 | Preview URL occurrences |
| --- | --- | ---: |
| `index.html` | `99d839c5ed0704d83f81cd8332f3885716e68c84cd2e18a1630a47a9e08bec51` | 1 |
| `forge/index.html` | `04154b8847d40d1167c3a6d4c07f9ef44df7ed05144302c9814b0bddd05e336b` | 2 |

Four new bespoke static visual assets were added under `assets/` with zero
external runtime dependencies and honest target-architecture captions:

| Asset | Dimensions | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `assets/ipw-hero-visual.webp` | 1376 × 768 | 42,554 | `7f174a8916e2a030af0412a1bdb61d72a1a5a1949bc9395d91fb8bb64f1d4707` |
| `assets/ipw-bridge-graduation.webp` | 1376 × 768 | 45,082 | `4daa26e88ace68724e35372ab5697f32300e890682cd502e974c84191e783908` |
| `assets/ipw-guard-pr-visual.webp` | 1376 × 768 | 36,154 | `5d653afa3f705ac5b713096737f606e53e78359dd1740a77490322274e6c714b` |
| `assets/ipw-composable-layers.svg` | 1200 × 580 | 9,447 | `7a8034b879dd49dcd48755b73fa121b5e7011569d875664fa4dfe4e67d2741f4` |

Scanner logic, repository allowlists, exception patterns, security regression
tests, preservation thresholds, publication manifests and CI workflows remain
unchanged.


