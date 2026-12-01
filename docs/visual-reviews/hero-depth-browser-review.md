# Layered hero browser review

Reviewed December 1, 2026, against base
`8cbdd9c6c5262d6a835eecc41145f8fe9443df3b`.

## Source under review

| Source | SHA-256 |
| --- | --- |
| `index.html` | `d465354bbd46ae8b01d7dd02cbc3eca4355305ce73c7297c962b4d844b84e4ec` |
| `assets/ipw-experience.css` | `c3f405d432c40085be4e1e89391979f0e631839215f72bdcb7b839631669b23f` |
| `assets/ipw-experience.js` | `cd19242036a13f5e3de5ddbdf2992970afdb09971ec58718f60827fea0d04625` |
| `assets/ipw-hero-depth-backplate.webp` | `2294e9857a37f4115dba09893f75ffa7f1ff0743ccb0425b4826ed82cc683974` |

## Method and limits

The real homepage was served by the managed local preview and inspected in a
desktop Chrome browser through native controls. Temporary fixtures outside the
repository supplied fixed-width iframes, a script-disabled sandbox and four small
native corner buttons for pointer placement. No production markup or browser
events were injected during observation.

The width fixtures retain the desktop's fine pointer. They establish responsive
layout behavior, not physical touch-device or reduced-motion browser emulation.
The focused controller suite separately covers those eligibility and preference
paths. The public Cloudflare visitor-acceptance follow-up remains WEB-005; this
review does not establish ordinary-visitor access or product runtime acceptance.

## Observed results

- The original complete hero remains the layout anchor. Its responsive picture,
  full-size destination and conceptual scope caption are present. The optional
  clipping images are hidden at a neutral pose and with depth off.
- Both native sentinel images loaded at 1672 × 941 before the SVG became ready.
  The original image pixels populate all three moving layers. The generated
  repair plate appears only behind gaps exposed by relative movement.
- All four corner controls produced bounded pointer values near ±0.991 on X and
  ±0.984 on Y, with rotation near ±1.98°/±1.97°. Foreground, working floor and
  background moved at different rates. The visible people, lettering and station
  objects stayed attached to their layers; opposite maximum-pose captures were
  inspected for broken silhouettes and duplicate objects.
- All six product selections showed exactly their matching station highlight and
  authored tour panel. The amber markers and terracotta selected marker retained
  their visible outlines and product labels.
- A changed selection alternated the two lane-animation phases. Computed CSS
  reported one 1.1-second iteration. Live readouts captured the resting opacity
  after native interactions; they are not a frame-by-frame animation recording.
  A separate preview-only CSS fixture paused the unchanged production keyframes
  at a -0.3-second delay. The browser then reported opacity 0.9 and a
  -86.6869px dash offset with `pathLength="1000"`, confirming interpolation
  during the active interval. Native anchor navigation cleared the phase and
  restored opacity zero. The paused fixture is not shipped.
- Switching depth off reset all four motion variables, removed the shifted pose
  and sweep, hid the optional raster layers and left the original image visible.
  A subsequent product selection retained the explicit off state. Escape
  preserved selection and keyboard focus.
- With the repair plate deliberately absent from the preview, the failed source
  had zero natural dimensions, the optional SVG stayed hidden and the original
  image and Guard selection remained usable. The real asset was restored before
  the successful-load and final screenshot checks.
- With scripts disabled, the original hero loaded, all six tour descriptions
  remained readable, the SVG stayed hidden and neither optional sentinel had a
  source request. Existing lifecycle descriptions remain in the initial HTML.

## Responsive results

The 320, 390, 768, 920, 1024 and 1440px iframe fixtures had content widths of
305, 375, 753, 905, 1009 and 1425px respectively after their scrollbars.
Document scroll width equaled client width in every fixture. All six labeled
product controls remained available; scene markers were hidden below the
existing 900px breakpoint. At the 390px fixture, all six controls measured
158.5 × 69.546875px and selecting Guard showed its correct panel.

See [responsive measurements](hero-depth-responsive.json) and
[selection and corner measurements](hero-depth-interactions.json).

## Visual evidence

![Complete homepage hero with IaaP Guard selected](hero-depth-desktop.jpg)

This is a browser screenshot of the actual homepage at its tour anchor. It shows
the full hero, selected Guard station and existing scope caption. A still image
does not demonstrate pointer movement or the duration of a lane sweep.

One browser screenshot request timed out; a smaller capture succeeded. Cropped
document captures later omitted a correctly loaded raster despite the live
viewport showing it. The final artifact uses the actual viewport screenshot,
which was inspected directly. No website code was changed to accommodate the
capture behavior.

## Local verification

- The controller suite passes all 130 tests. JavaScript syntax passes.
- The experience asset builder's check and all 12 packaging tests pass. The
  shared visual stylesheet contract also passes.
- Content preservation passes against the stated base. Its existing Northstar
  relative-path lookup diagnostics remain unchanged; the gate exits successfully.
- SEO, public language, guide routes/anchors and 36-page navigation audits pass.
  A separate homepage pass resolves 226 local references and finds no duplicate
  IDs among 82 IDs, including the new SVG clips and optional asset references.
- Public surface manifest and projection contract audits pass.
- After independent complete-source approval and maintenance of only the
  homepage's existing digest, the private-reference gate, credential/artifact
  gate and targeted all-source digest-binding regression pass.
- All three original hero variants and six historical experience fingerprints
  retain their exact base bytes. Source-binding maintenance and independent
  review are recorded separately in `hero-depth-source-review.md`.

This buildless HTML repository has no root framework build, TypeScript check or
generic lint task. Its physical asset builders, syntax checks and repository
validators are the applicable local gates. Required exact-head checks and fresh
review remain part of the protected pull-request workflow.
