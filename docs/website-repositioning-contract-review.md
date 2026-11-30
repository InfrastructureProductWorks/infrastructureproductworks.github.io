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
The two P0 owner decisions in `WEBSITE_OWNER_TASKS.md` remain pending. A reviewed
source contract does not establish product readiness or authorize publication.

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
protections or the explicitly requested P0 owner confirmation before publishing.
