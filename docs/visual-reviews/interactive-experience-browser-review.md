# Interactive homepage browser review

Reviewed November 30, 2026 in the managed Chrome preview. The preview serves
the repository's static source; responsive and failure fixtures live outside
the repository and are not published.

## Results

| Check | Observed result |
| --- | --- |
| Desktop product tour | All six selections expose exactly their matching article and pressed state |
| Desktop lifecycle | All six stages expose exactly their matching article and scene state |
| Responsive layouts | All twelve states verified at frame widths 320, 390, 768 and 1440px |
| Page and component width | No horizontal overflow in any selected state |
| Image loading | No broken image among completed loads |
| New controls | Minimum measured height 44px at all four widths |
| Hero proportions | Full original aspect ratio retained; no permanent crop or smaller reading-column placement |
| Pointer depth | Off initially; explicit opt-in produced bounded −0.2° / −1.05° rotation; switching off restored 0° / 0° |
| Keyboard controls | Enter changes product/stage selection; slider Home/End reaches Request/Prove and disables the appropriate endpoint button |
| Existing controls | Native phone menu opens/closes; existing developer/platform debugger tabs still change selected state |
| JavaScript disabled | All twelve descriptions remain visible, with zero new visible buttons |
| Enhancement stylesheet absent | Both components stay static: twelve visible descriptions, zero new visible buttons |
| Narrow-screen polish | At 320px, every stage button is 48.375px high with 15px text and no internal width overflow |

Responsive fixtures use real iframe layout widths, with the desktop browser's
15px scrollbar reducing content widths to 305, 375, 753 and 1425px. They verify
layout and keyboard/click behavior, not physical-device touch hardware. The
69-case controller suite separately exercises touch exclusion, reduced-motion
and pointer-capability changes, missing preference APIs, animation-frame
coalescing, cancellation, malformed contracts and static fallback. This is
scoped engineering verification, not a comprehensive accessibility certification.

The console reported only browser-extension metadata messages during inspection;
no application error was observed. Runtime dependencies, network requests,
analytics and storage were not added by this experience.

## Contrast follow-up

The first exact-head CI run found the same 21 unresolved `pseudoContent` cases
at both widths: the three spatial layer labels and the text in all six context
cards. The full-scene decorative grid pseudo-element prevented background
measurement. The grid was removed from the production stylesheet; the radial
backdrop, orbit, artwork, labels and controls remain. No contrast rule, threshold,
fallback or exclusion was changed. A new physical CSS fingerprint binds the fix.

Browser inspection of all six stages confirms that the grid pseudo-element is
absent, record cards have opaque white backgrounds, and layer labels retain white
text on opaque navy. There is no component overflow. Desktop and phone screenshots
were refreshed. The unchanged full desktop/mobile CI audits remain the release
gate; this focused browser check does not substitute for their result.
See [background inspection](ipw-interactive-background-evidence.json).

## Caption geometry follow-up

The next exact-head run passed desktop contrast across 37 pages and 594 states.
Mobile retained two unresolved `elmPartiallyObscuring` findings: the Deliver
context description and the Prove context heading. Both belonged to the same
layout class: absolute captions shared paint bounds with transformed artwork.

All six captions now occupy a normal-flow wrapper above the bounded scene. Their
headings and descriptions are block elements, so wrapped text expands the caption
area. The scene contains its own paint; the narrow-screen stack is centered with
room for the decision layer's lateral movement. No content, audit threshold,
fallback, exclusion or security control was removed or weakened.

Checking complete transformed artwork, beyond label boxes, then exposed clipped
outer corners at compact widths and the 600/601px breakpoint. The final scene
has more vertical clearance and proportionate compact-screen scaling. All six
stages were activated at 320, 390, 600, 601, 768 and 1440px frame widths, with
repeated screenshot and transform observations confirming settled states before
measurement. All 36 states have zero horizontal overflow, static-positioned
captions with at least 13px clearance above the canvas, and all three complete
layers inside the canvas with at least 6.35px edge clearance. The desktop and
phone screenshots below reflect this revision, with all three artwork assets
confirmed loaded.
See [final caption and layer geometry](ipw-interactive-geometry-evidence.json).
The recorded source hashes bind those observations to the reviewed revision;
the full unchanged desktop/mobile CI audits still determine release readiness.

## Evidence

- [Desktop lifecycle](ipw-interactive-lifecycle-desktop.jpg)
- [Complete hero and product tour](ipw-interactive-tour-desktop.jpg)
- [Narrow phone layout](ipw-interactive-lifecycle-phone.jpg)
- [DOM measurements and state checks](ipw-interactive-browser-evidence.json)

The complete hero image file remains byte-identical to the accepted baseline.
The repository preservation/reference audit also retains all 212 original
homepage paragraphs, 122 links and 49 meaningful IDs; all 55 original image
assets remain byte-identical. It checked 2,215 local references across 37 pages
without finding missing paths, missing anchors or duplicate IDs.

The public domain's ordinary-visitor acceptance remains the pre-existing
WEB-005 follow-up. Local visual QA does not establish that external access
result and does not change any hosting or access controls.
