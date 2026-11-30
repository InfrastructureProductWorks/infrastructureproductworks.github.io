# IPW product scenes and resilient presentation

## Owner direction

On November 30, 2026, the owner rejected the glass icon tiles and supplied a
screenshot showing oversized symbols and a reduced hero. This correction keeps
the selected Drive-Thru hero unchanged, gives it a complete row up to its native
1672px width, and replaces prominent decorative tiles with coordinated scenes.
Every existing content block, action, status label and content-bearing image
remains available.

## Art direction and provenance

Eight generated scenes share the hero's daylight, navy architecture, clear blue
glass, restrained cyan accents, greenery and warm natural materials. They are
concept illustrations, not photographs of IPW facilities, customer endorsements,
accepted deployments or released-product screenshots. Visible scene labels and
the existing capability statements preserve that distinction.

| Scene | Intended role | Main asset |
| --- | --- | --- |
| Services | Forge assembly and reusable service building blocks | `assets/scenes/services.webp` |
| Foundations | Composed cloud landing zones | `assets/scenes/foundations.webp` |
| Bridge | Coexistence with established infrastructure | `assets/scenes/bridge.webp` |
| Storefront | Developer self-service ordering | `assets/scenes/storefront.webp` |
| Guard | Conceptual validation checkpoint | `assets/scenes/guard.webp` |
| Console | Human review and operational context | `assets/scenes/console.webp` |
| Assurance | Evidence and traceable delivery | `assets/scenes/assurance.webp` |
| Northstar | Leadership, investment and outcome context | `assets/scenes/northstar.webp` |

Each main image is 1200px wide, with a 720px delivery version. The built-in
image-generation tool created each scene separately using the selected hero as
the reference. ImageMagick produced the delivery derivatives. Exact prompts,
dimensions, sizes and provenance hashes are in `product-scene-prompts.json`.

The unchanged hero PNG remains 1672 × 941, with SHA-256
`e95cddd7da20d9e85a4f552ef47146b580f722512fb5ce21705c43194119d9f2`.
Its two existing WebPs, original-image link, complete alternative and concept
caption remain. No generative alteration was made to this source image.

## Composition and accessibility

- The hero is nearly edge-to-edge and independent of the text reading width.
  Its full composition is preserved; source dimensions and automatic height
  prevent cropping and distortion.
- Three hierarchy panels pair services, foundations and Storefront scenes with
  the complete existing explanations. The fourteen example names remain normal
  readable HTML labels. No section/control target or connector wording is lost.
- Prominent cards use landscape scenes. Their labels and body text carry all
  meaning, so the images have empty alternatives and decorative wrappers.
- Small workflow, status and utility glyphs use a 24-unit viewBox, explicit
  24px dimensions and conservative inline bounds. They have no app-button shell,
  gradient, script, external reference or keyboard focus.
- Exact technical diagrams, their phone sources, existing image alternatives
  and maturity captions remain intact. Those information-rich assets are never
  replaced by generative diagrams.

## Failure class and repair

The previous 100 icon SVGs had a viewBox but no intrinsic width or height. Five
pages loaded an unversioned platform stylesheet. Pairing their newer markup
with the pre-icon stylesheet reproduces the failure path: large replaced
elements in product chips, and a hero figure confined to the first grid column.
The owner's screenshot is consistent with that mismatch. It does not establish
whether the browser, an intermediary or an incomplete response caused it.

The repair has two independent parts:

1. Pages load physical content-hashed CSS filenames. The build helper verifies
   the filename against the bytes and keeps one intended platform version per
   page. Guard retains its inline layout and loads only the scoped scene sheet.
2. Intrinsic dimensions and inline bounds remain safe before external styles
   arrive. The hero stage is a full-row block, its figure has no default margins,
   and its image has full width with automatic height. Scene images cannot
   exceed their containers; utility SVGs cannot expand into decorative tiles.

The existing hero context specificity conflict is also corrected: its two-column
reading layout no longer loses to the generic later-wrap block rule. It stacks
on smaller screens.

## Maintenance and checks

Edit `assets/platform.css` and `assets/product-scenes.css`, then run:

```sh
python3 scripts/build_visual_styles.py
python3 scripts/build_visual_styles.py --check
python3 scripts/test_visual_asset_contract.py
```

The helper updates only the known stylesheet references on the six affected
pages and emits their matching hashed files. It never changes public-source
digest approvals. Any homepage or Forge edit still requires independent review
of the complete resulting bytes before manual maintenance of the existing pins.

Keep `width`, `height`, empty `alt`, `loading="lazy"`, `decoding="async"`,
`data-product-scene` and safe inline size bounds on the decorative image markup.
Use the native aspect ratio in hierarchy panels. Other decorative card scenes
may use a consistent cropped frame; the main hero and technical diagrams may not.

Review the actual pages at phone, tablet and desktop sizes, including an older
platform-style fixture and a missing-visual-styles fixture. Check loaded image
candidates, page overflow, hero width, utility size and native keyboard behavior.
These fixture pages are local QA surfaces and are not published website routes.
The regression check rejects missing or oversized glyph dimensions, stale CSS
fingerprints and absent scene sizing. Existing protected checks remain required.

The complete source-preservation and binding review and final GitHub PR record
provide the release evidence. This document makes no independent claim of
ordinary-visitor acceptance through the existing public access controls.

## Browser verification — November 30, 2026

The managed local preview was inspected in the browser. Homepage viewport
fixtures covered 320, 390, 768, 980, 1280, 1440 and 1920 CSS pixels; the five
supporting pages were checked at phone, tablet and desktop widths. There was
no horizontal page overflow. The hierarchy scenes loaded their responsive
720px candidates on the phone, and every retained utility glyph stayed at or
below 24px. The native mobile menu and architecture disclosure opened and
closed with the Space key.

The controlled old-style reproduction paired the previous homepage markup
with the pre-icon platform stylesheet. At a 1440px outer viewport it reduced
the hero to 628px and allowed a decorative SVG to reach about 708px. With the
revised markup and the same old stylesheet, the hero occupied 1390px and the
largest utility glyph was 24px. With both visual stylesheets deliberately
absent, the page still contained the hero and glyphs without horizontal
overflow. These tests establish resilience to the reproduced failure, not
the location of the cache or response that caused the owner's screenshot.

Review evidence:

- [Desktop image panels](visual-reviews/image-panels-desktop.jpg)
- [Phone image panel](visual-reviews/image-panels-mobile.jpg)
- [Measured responsive and fallback results](visual-reviews/image-panels-measurements.json)
- [Independent complete-source and image review](visual-reviews/image-panels-source-review.md)
- [Corrected module-card layout](visual-reviews/image-panels-modules.jpg)
- [Rendered card-containment measurements](visual-reviews/image-panels-containment.json)

The screenshot fixtures and the intentionally stale or missing styles are
local review aids only; they are not published routes. The production source
continues to require the two correctly bound, content-addressed stylesheets.

### Full-page contrast finding and correction

The first PR candidate's protected desktop/mobile contrast audits caught a
vertical layout defect in the six operating-model cards and six homepage
portfolio links. A shared `flex: 1 0 100%` scene rule filled the height of a
column card, pushing its heading and description beyond the card and into the
following row or note. The browser reproduced the overflow directly.

Scenes now keep their natural height with `flex: 0 0 auto`. A full-width basis
is limited to the wrapping horizontal card-header context. No content is
clipped or hidden, and the contrast checks and their rejection criteria remain
unchanged. A renewed browser sweep measured all 48 scene placements at desktop,
phone and tablet widths, plus the narrow homepage and expanded homepage
disclosures. Every measured scene card contains its text and direct children;
the homepage portfolio has a separate gap before the following note.
