# Layered hero: visual contract CI follow-up

## Problem and scope

PR #202 candidate `fba59abcffe22f62e52584a87d942f0a1e320fb4` retained the
original Drive-Thru picture and added two hidden native image loaders for the
reviewed optional depth artwork. The existing visual contract counted every
native image beneath the hero figure as a visible fallback, so it rejected the
approved three-image structure before the remaining homepage checks could run.

This correction changes only `scripts/test_visual_asset_contract.py` and this
record. The production HTML, canonical and fingerprinted styles/scripts, image
assets, source pins, workflows and existing source-review record are unchanged.
The application artifact hashes still match
[the independent source review](hero-depth-source-review.md).

## Retained and added checks

The visual gate continues to require one complete owner-selected PNG fallback,
its original dimensions and digest, full-row stage geometry, cleared figure
margins and uncropped inline image sizing. It additionally requires the fallback
to remain inside a picture with descriptive alternative text, without an image
source-set override or explicit hiding on the image or its ancestors.

The only optional native images are one `original` loader and one `backplate`
loader. Both must use the reviewed exact same-origin paths, declared 1672 by 941
dimensions, empty alternatives, native hidden attributes and asynchronous
decoding. Their initial source must remain deferred in `data-src`; initial
`src`, `srcset`, event handlers, inline overrides and other extra attributes
are rejected. Each loader must be a direct child of the original picture's
tour plane. Every element carrying the source-role marker is inspected,
including non-image elements and markers outside the hero.

Only loader identities that satisfy this contract are excluded from the
fallback image count. A complete pair or no pair is accepted; a partial,
duplicated or unknown-role pair fails. The no-pair case preserves the static
fallback contract. Hidden images and marked images have no general exemption.
Duplicate attributes are retained as parser diagnostics and rejected for the
loaders and fallback ancestry, avoiding first-value/last-value ambiguity.

Seven additional test groups exercise the accepted optional structures and
negative mutations for removed, replaced, duplicated, hidden or disguised
fallbacks; unrelated visible and hidden images; malformed, eager or misplaced
loaders; changed paths and dimensions; and conflicting duplicate attributes.
These mutations operate on in-memory markup and do not edit website files.

## Executed verification

| Command | Result |
| --- | --- |
| `python3 -B scripts/test_visual_asset_contract.py` | 16 tests passed; zero failures, errors or skips |
| `python3 -B scripts/build_homepage_experience.py --check` | PASS; two physical fingerprints and their homepage bindings verified |

The verified visual test file is 29,331 bytes with SHA-256
`f1f39ba3427092a508092769c7691a95ac690980ada99eb62bc99c61483726c7`.
The unchanged homepage retains SHA-256
`d465354bbd46ae8b01d7dd02cbc3eca4355305ce73c7297c962b4d844b84e4ec`.

These are source-contract and packaging results. The visibility checks cover
explicit markup and inline hiding; they do not replace computed browser layout
or animation evidence. The existing browser and independent source reviews
remain unchanged. CI on the published corrected head, fresh review, branch
requirements and deployment verification remain separate release checks.
