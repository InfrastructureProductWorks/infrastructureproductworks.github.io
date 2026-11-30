# Independent source review: owner-selected Drive-Thru hero and icon family

Review date: November 30, 2026. Reviewer: `visual_security_review`, independent of the implementation agents. Repository: `/workspace/ipw-drive-thru-hero/repo`. Immutable comparison baseline: `d008296f6c3ad4134eb05a17514adbf01df1ffd5`.

## Decision and exact reviewed source

**Approved for manual maintenance of these two existing reviewed-source digest entries only.** I read the complete final homepage and Forge sources, reviewed their exact existing preview-link exception spans, independently inspected the original PNG, and ran the checks below. Both source hashes were checked again after the review and tests and remained unchanged.

| Source | Raw bytes | Approved SHA-256 |
| --- | ---: | --- |
| `index.html` | 225,198 | `f6b8606898d553b45e4eb146edc8ed989d019b2f3ce69f3d0a6c82aa418208e6` |
| `forge/index.html` | 36,047 | `ebbb2d71c9f9b5a9e5a8e809e9d731e6a47e54cedff2273f39a2b26b21846b00` |

This is approval of these exact reviewed bytes, not permission to regenerate pins automatically or change exception logic. Any later HTML edit invalidates this approval until reviewed. No repository files, pins, controls, allowlists, or GitHub state were changed by this reviewer. Temporary digest maps existed in memory only and were restored afterward.

## Exact public preview exceptions

The only exception spans are the unchanged, already approved Forge preview destination in its existing `href` syntax. The full-source review checked the surrounding labels, synthetic-preview disclaimers, and no-approval/no-provisioning boundaries. No additional public-contract exception was introduced.

Offsets below are zero-based, half-open UTF-8 byte ranges. Character coordinates are listed separately to avoid confusing the two.

| Source | Byte range | Character range | Context |
| --- | --- | --- | --- |
| `index.html` | `[223166, 223206)` | `[222932, 222972)` | Existing Open Forge Preview action in the public demonstrations section |
| `forge/index.html` | `[5518, 5558)` | `[5516, 5556)` | Existing Open Forge Preview hero action |
| `forge/index.html` | `[24457, 24497)` | `[24454, 24494)` | Existing preview screenshot link |

The value at every span equals the scanner's existing `PUBLIC_PREVIEW_URL` exactly. No scanner patterns, approved repository coordinates, source-path handling, or baseline rules changed.

## Strict content and media preservation

The owner requires no content removal. I checked every baseline normalized visible text fragment as a multiset, all existing `href` attributes, all media `src`/`poster`/`srcset` references, image alternatives, and DOM IDs across all six changed pages. **There were zero missing items in every category.** This is stronger than the repository's percentage-based preservation floors.

| Page | Baseline visible characters | Final visible characters | Baseline text fragments retained | Icon placements |
| --- | ---: | ---: | ---: | ---: |
| Homepage | 51,384 | 51,640 | 937 of 937 | 55 |
| Forge | 8,773 | 8,773 | 152 of 152 | 10 |
| Guard | 9,556 | 9,556 | 209 of 209 | 10 |
| Crossplane | 11,406 | 11,406 | 178 of 178 | 9 |
| Operating model | 19,385 | 19,385 | 326 of 326 | 6 |
| Storefront | 12,429 | 12,429 | 228 of 228 | 10 |

Every existing icon's `data-icon` role and placement sequence remains unchanged. After replacing each decorative SVG with the same placeholder, Forge, Crossplane, operating model, and Storefront are byte-identical to baseline apart from trailing whitespace. Guard's only remaining change is its two local icon-container CSS overrides. The homepage's remaining changes are the new hero and caption, its presentation wrappers, moving unchanged explanatory copy below the hero, and relocating the complete former illustration.

The former homepage desktop SVG, mobile SVG, WebP fallback, exact alternative text, and complete caption remain together in an ordinary native architecture disclosure. Its figure gains a presentation class, and its image switches from high-priority loading to lazy asynchronous loading. Existing maturity statements remain outside that new disclosure. No historical illustration, download, or social asset was removed.

The new hero's caption expressly identifies a concept and target architecture, including Copilot-assisted ordering and connected execution. Its capability-status link points to the unchanged matrix. Available Guard evaluation, synthetic evidence, Roadmap execution/bridge parity, and production acceptance boundaries remain intact. I found no new claim of released integration, approval authority, real customer proof, or operational production readiness.

## SVG and runtime safety

All 100 new inline icons parsed successfully as XML. They contain only `svg`, `defs`, `linearGradient`, `stop`, `g`, `rect`, `path`, `circle`, and `ellipse` elements. All 300 gradient IDs are unique across all six pages; every gradient reference resolves inside its own SVG. No duplicate page IDs were introduced.

The icons contain no scripts, event handlers, foreign objects, embedded images, links, external references, animation, or inline style code. Each icon is decorative with `aria-hidden="true"`, `focusable="false"`, and a `0 0 48 48` viewBox. Existing visible labels and native controls retain their meaning. Green role symbols do not carry new live-result claims.

Existing script contents and references, forms, and event-handler attributes are unchanged across all six pages. The homepage retains its existing reconciliation-debugger script. There is no new runtime dependency, credential surface, network endpoint, or third-party resource.

The reviewed CSS additions concern layout, sizing, local icon surfaces, and the uncropped image. They do not hide existing page content, weaken scope labels, add overlays to the artwork, or alter application behavior. The implementation agent remains responsible for final browser and responsive QA.

## Original image and provenance

I visually inspected `assets/ipw-drive-thru-hero.png`. It depicts the selected Drive-Thru concept, including Northstar Signal, Storefront/Copilot, Forge, Guard, Console, Assurance, and the customer execution layer. It contains no visible repository coordinates, customer credentials, customer endorsements, certification badges, or production acceptance evidence.

The file matches the provenance document's recorded original: **1,672 × 941 pixels, 2,653,700 bytes**, SHA-256 **`e95cddd7da20d9e85a4f552ef47146b580f722512fb5ce21705c43194119d9f2`**. The PNG has no Pillow-visible metadata fields. The two delivery images are 1,672 × 941 and 836 × 471 WebP files. The original PNG remains both the image fallback and a direct full-size link; CSS uses intrinsic aspect ratio and `object-fit: contain`.

`docs/homepage-drive-thru-artwork.md`, `docs/website-visual-system.md`, and `DESIGN.md` correctly distinguish the owner-supplied raster concept from independently authored technical SVGs. The new documentation makes no independent-authorship claim about the supplied PNG and does not represent it as an actual production screenshot. The plan and owner-task additions preserve the existing evidence requirements and record no new unresolved owner decision for this exact image selection.

## Adversarial binding and coordinate checks

**Nineteen checks passed for each pinned source, 38 total.** Tests loaded the existing scanner definitions and changed only a temporary in-memory digest map.

- The immutable baseline bytes match their existing pins and are accepted.
- Candidate bytes are rejected under the old pins.
- The exact candidate source path, raw bytes, decoded body, and temporary candidate digest are accepted together.
- Wrong source path, absent raw bytes, body/raw mismatch, changed raw bytes, appended candidate bytes, missing pin, and incorrect pin are rejected.
- A changed preview hostname is rejected even when a temporary digest matches those altered bytes.
- Added path, query, fragment, and encoded suffixes on the preview destination are each rejected even with matching temporary digests.
- An appended unknown repository coordinate is rejected even with a matching temporary digest; the reviewed-source exception is not a whole-file exemption.
- Only the expected exact exception spans are masked, and on-disk HTML bytes remain unchanged after testing.

The tracked scanner file was still byte-identical to the immutable baseline after these tests. The digest map was restored in memory. No scanner repair or broadened allowlist was used.

`git diff --check` passed. The content-preservation gate passed against the immutable baseline with exit code 0. It also emitted the existing `northstar-signal/demo/../../assets/...` baseline stylesheet lookup warnings; those paths and the scanner are unchanged in this workstream. The stricter six-page comparison and direct CSS review above independently cover the changed area.

Machine-readable evidence is retained outside the repository in `preservation-evidence.json` and `binding-evidence.json` beside this report. This review does not replace required protected-branch CI, fresh exact-head review, merge checks, or post-merge verification.
