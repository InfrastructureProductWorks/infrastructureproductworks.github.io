# Hero marker contrast and desktop default: browser review

Reviewed on November 30, 2026 against the frozen source below, using the managed static preview in Chrome. This follow-up preserves the original hero image, its full-width presentation, all product descriptions and release-status language.

## Source binding

| File | SHA-256 |
| --- | --- |
| `index.html` | `4b5f25bb77f57d6486af08eb65fe2f610713d8b13ceb6b41d77b370e5e2b4cd1` |
| `assets/ipw-experience.css` | `4cb47e7c68a433cfaaa4a497875c273755118b4687c3a99c0722bcc4f64e0319` |
| `assets/ipw-experience.js` | `86ef25e1211841d9ec77ffcdc540799f879cc98e98728cb54906651a12002625` |

The served stylesheet and script used the matching physical fingerprints. Screenshots and machine-readable observations are stored alongside this report.

## Observed behavior

- Desktop depth started on without activating the toggle. The initial plane was neutral (`0deg` on both axes). Clicking a marker produced pointer-driven rotation within the existing ±2° limit.
- Switching depth off returned the plane to neutral. Further marker selections and pointer actions kept it off. Switching it on again worked.
- All six markers rendered at a computed 48 × 48 CSS pixels. Amber inactive markers, terracotta selected markers, navy/white keylines and the filled selected center remained distinct against the artwork.
- Clicking each visible label activated its corresponding marker. Visible labels had `pointer-events: auto`; their rectangles overlapped the marker edge by approximately 2px, leaving no hover gap. Dismissed labels had zero opacity and `pointer-events: none`.
- Escape dismissed all labels both from a marker and while focus was on the separate depth toggle. Focus, selection and depth were unchanged. Moving focus to another marker restored its label.
- Keyboard focus retained the dark and light marker keylines, added the separate outline and raised the focused marker to z-index 5. At the narrowest checked marker layout (905px content width), focused Console and selected/hovered Assurance labels remained separate and readable.
- Responsive fixtures of 320, 390, 768, 920, 1024 and 1440px showed no horizontal overflow. Their content widths were 15px narrower because the iframe scrollbar occupies space. Markers were hidden below the existing 900px breakpoint; all six product buttons remained available. Selecting Guard at the phone width displayed the matching panel.
- With scripts blocked in the test iframe, all six product descriptions and all six lifecycle descriptions stayed visible, and the inactive depth toggle remained hidden.
- The unchanged lifecycle controller still selected the Operate panel correctly.
- No application errors from the preview origin were recorded. Chrome's own extension reported metadata errors unrelated to the site.

## Evidence and limits

- [Full-width hero](hero-contrast-desktop.jpg) shows the new palette with depth on and the original artwork/caption preserved.
- [Narrow desktop keyboard focus](hero-contrast-focus.jpg) shows adjacent labels and the focused marker. The gray area belongs to the responsive fixture, not the website.
- [Browser observations](hero-contrast-browser-data.json) records all six marker checks and five responsive measurements; the separate 920px case is described above.

Responsive checks used real iframes within a fine-pointer desktop browser, not hardware or device emulation. Reduced-motion preferences, coarse input, unavailable APIs, preference revocation, frame cancellation, outside-focus Escape and repeated initialization are exercised by the 74-test controller suite. Forced-color styling was independently inspected in source; this browser environment did not provide a supported forced-colors emulator. A clip screenshot attempt timed out once; a normal viewport capture succeeded. No site source was modified to make the checks pass.


## Local verification

The final frozen source passed physical asset packaging (12 tests), JavaScript syntax, 74 behavior tests, private-reference exposure, the source-digest binding security regression, public content preservation, credential/artifact exposure, SEO, public language, guide routes/anchors and diff whitespace checks. The preservation gate also printed its existing relative-path lookup diagnostics for five unrelated Northstar stylesheets and returned PASS. CI and protected-branch checks are separate repository gates and were not replaced by this browser review.
