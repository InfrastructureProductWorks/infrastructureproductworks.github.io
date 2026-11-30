# IPW website visual system

## Purpose and scope

This visual refresh replaces the illustrations introduced in PR #194 with
product-specific workflow and architecture graphics. The website keeps the
Productized Cloud Services, Crossplane Product APIs, Landing Zones,
Terraform/OpenTofu coexistence and Reconciliation Debugger positioning from
PR #193. The existing public capability status and authority boundaries remain
in force.

The homepage's central visual is the owner-selected Drive-Thru illustration,
documented in [homepage Drive-Thru artwork](homepage-drive-thru-artwork.md).
It is shown uncropped, with a full-size view and a visible target-architecture
caption. The following exact workflow illustration remains in the architecture
section: a developer requests
a Cloud Foundation Environment through Storefront; Forge provides the product
definition; Guard supplies findings; Console presents scoped decision context;
Assurance connects change evidence; Northstar Signal provides outcome and
investment context. The illustration shows a scoped-review example. It does
not assert that every target change requires manual approval or that the
connected workflow is released.

## Production components

| Component | Source | Responsibility |
| --- | --- | --- |
| Homepage hero | `assets/ipw-drive-thru-hero.png`, `assets/ipw-drive-thru-hero.webp`, `assets/ipw-drive-thru-hero-836.webp` | Owner-supplied conceptual Drive-Thru artwork, complete composition with responsive delivery and original full-size view. |
| Architecture workflow illustration | `assets/ipw-product-workflow.svg`, `assets/ipw-product-workflow-mobile.svg` | The former homepage illustration retained as a clearly labeled conceptual request and evidence journey. |
| Workflow raster fallback | `assets/ipw-hero-visual.webp` | Raster export of the desktop workflow source; preserves the existing public media path. |
| Guard workflow illustration | `assets/ipw-guard-workflow.svg`, `assets/ipw-guard-workflow-mobile.svg`, `assets/ipw-guard-pr-visual.webp` | A synthetic PR, reviewable findings and digest-bound evidence; no approval or deployment authority. |
| Composable hierarchy | `assets/ipw-composable-layers.svg`, `assets/ipw-composable-layers-mobile.svg` | Service APIs, composed Landing Zones and developer consumption, with the coexistence bridge and explicit capability limits. |
| Coexistence illustration | `assets/ipw-bridge-architecture.svg`, `assets/ipw-bridge-architecture-mobile.svg`, `assets/ipw-bridge-graduation.webp` | Existing Terraform/OpenTofu/HCP/TFE and Crossplane Product APIs connect to the intended product experience. Operational parity remains Roadmap. |
| Shared presentation | `assets/platform.css`, `assets/product-scenes.css` and their generated content-hashed copies | Responsive layout, scene panels, captions and resilient image/utility sizing. |
| Concept scenes | `assets/scenes/*.webp` | Eight coordinated generated landscape scenes used in prominent cards and the three hierarchy panels. |
| Page integration | `index.html`, `guard/index.html`, `crossplane/index.html`, `operating-model/index.html` | Accessible image descriptions, responsive source selection and adjacent scope labels. Guard retains its local presentation rules. |
| Inline icons | The four pages above, `forge/index.html`, `storefront/index.html` | Consistent, decorative glyphs beside meaningful visible HTML labels. |

## Visual grammar

Use white product surfaces, navy text, forest-green emphasis and restrained sage
fields. Blue, muted purple and amber identify supporting roles; they must not
carry meaning without a text label. Diagrams use clear connection lines and
substantial type instead of decorative glow, stock technology metaphors or
unreadable microcopy. Keep the main product request visually dominant.

Prominent decorative tiles are replaced by landscape concept scenes. The three
hierarchy panels pair an image with their complete existing explanation and
example labels. See [product scene system](product-scene-system.md).

The remaining utilities use a 24 × 24 viewBox, simple current-color line glyphs,
and explicit width/height bounds. They have no glass shells or gradients.
`aria-hidden="true"` and `focusable="false"` keep decorative SVGs out of keyboard
navigation. Their meaning remains in adjacent visible text. No icon font,
sprite service or JavaScript is required.

## Responsive and accessible rendering

Each new information-rich illustration has a narrow-screen composition. The
`picture` element chooses that source at the declared breakpoint; the fallback
`img` retains the existing media reference. Width and height attributes reserve
the correct aspect ratio. Do not crop technical artwork with `object-fit: cover`.

SVG source files have a title and description. Embedded images have a meaningful
HTML alternative and a visible caption identifying target architecture or a
synthetic example. Full capability details remain in ordinary page text.
Do not embed essential status information only as color, tiny text or a hover.

The artwork is static. No new animation, user input, third-party request, tracking
event, consent requirement or application behavior is introduced.

## Public-source and claim boundary

The technical SVGs are independently authored, intentionally public conceptual
illustrations; the homepage raster artwork was supplied and selected by the owner. The supporting
landscape scenes are generated concept art derived from that style reference,
with prompts and provenance in `product-scene-prompts.json`.
They are not production screenshots, accepted deployment evidence, certification
badges or customer proof. No private runtime source, prompts, entitlements,
regression fixtures, credentials or operational coordinates were copied into
the illustrations. Synthetic example labels do not identify a customer.

The existing WebP media paths are retained with new raster exports. Existing
product preview images, downloadable diagrams, guide outputs, public destinations
and runtime controls are preserved. Homepage and Forge full-source pins are
maintained only after independent review of their complete final bytes and
their exact existing public preview spans.

## Maintenance and verification

Edit the SVG source first. Regenerate the matching WebP fallback with Inkscape
and ImageMagick; use the source dimensions and preserve the complete scope
labels. For example:

```sh
inkscape assets/ipw-product-workflow.svg --export-type=png --export-filename=/tmp/ipw-product-workflow.png
magick /tmp/ipw-product-workflow.png -quality 90 assets/ipw-hero-visual.webp
```

Inspect the rendered result at desktop and phone widths, including the actual
page caption and neighboring copy. Check keyboard navigation, source selection,
document overflow, image dimensions, internal references and color contrast.
Run the existing repository validators and protected-branch CI; do not relax a
gate to accommodate artwork. Review and merge evidence belongs to the specific
PR and exact commit, not to this design description.
