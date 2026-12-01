# Homepage interactive experience

## Purpose and scope

The owner asked to try dimensional interaction on the existing IPW website.
This change starts from protected main
`d6743396a260a240068d5b4f6cc900c6114aa34f`. It preserves the approved Drive-Thru
hero and every existing content block. The visual effect is native CSS depth
plus visitor-controlled stages, not a new platform capability or a claim of
literal four-dimensional rendering.

## Drive-Thru tour

Six product buttons select authored descriptions and status labels. At desktop
widths, matching 48px scene markers select the same panels. On smaller screens,
the labeled buttons remain the primary controls and scene markers are hidden.
Each link leads to an existing on-site product or quickstart destination.

| Product | Published boundary |
| --- | --- |
| Storefront | Synthetic demonstration; no production order |
| IaaP Forge | Synthetic preview; no live publication or provisioning |
| IaaP Guard | Available bounded PR checks; no approval or deployment authority |
| IaaP Console | Synthetic evidence review; no authenticated approval |
| IaaP Assurance | Synthetic demonstration; no resource authority |
| Northstar Signal | Synthetic demonstration; no funding or execution authority |

The original 1672 × 941 hero, responsive sources, alternative text, scope caption
and full-size image link are unchanged. Following the owner's November 30
feedback, the markers use amber/navy with opaque light and dark keylines; the
selected marker uses terracotta and a filled white center. A persistent selected
label, pressed state and distinct center shape supplement the color difference.
Visible labels are pointer-hit-testable and touch the marker's hover region.
Escape dismisses the tour labels even while focus is elsewhere, without consuming
the key event, moving focus or changing selection. Fresh pointer entry, focus or
explicit product activation restores the relevant label; pointer movement alone
does not. Focus and hover paint their markers above inactive ones, and keyboard
focus retains the opaque marker keylines.

Depth starts enabled for an eligible fine hover pointer, uses bounded ±2° rotation
and ignores touch input. The illustration stays flat until a pointer event;
initialization does not schedule animation. The visible toggle can switch depth
off, and selections or repeated initialization do not turn it back on. Motion
stays disabled when reduced motion is requested, media preferences cannot be
observed, or frame APIs are unavailable. Preference changes disable depth and
require explicit reactivation once eligible. Pointer exit/cancellation, focus
exit, window blur and page hiding cancel queued work and reset rotation. One
animation frame handles the latest pointer position; no continuous loop runs.

## Layered hero and station lighting

The December 1 follow-up starts from protected main
`8cbdd9c6c5262d6a835eecc41145f8fe9443df3b`. It adds three decorative original-image
clipping layers and one generated background repair plate. The original picture
remains the layout anchor and fallback. At neutral position and with motion off,
the original raster alone remains visible beneath a static station highlight;
the clipped raster layers appear only for a nonzero pointer pose.

The foreground carries the developer/car, callouts, complete Storefront kiosk
and its nearby planting. The working floor carries Forge, Guard, Console and
Assurance. Northstar and the upper architecture stay on the background layer.
Layer offsets and matching HTML marker positions use the same percentages, so
controls remain attached to their stations at every responsive size. The same
single animation frame updates the bounded tilt and normalized layer offsets.

Two native hidden image sentinels lazily load the fixed original WebP and repair
plate only when eligible depth is enabled. Both must load and decode at the
expected dimensions before the decorative SVG is exposed. Missing, malformed,
failed or late assets cannot replace the original picture, re-enable depth or
replay an earlier selection. No fetch API, storage or timers are introduced.

Selection highlights a station without changing its authored product meaning.
A real selection change can run one 1.1-second light sweep along a short segment
of the existing cyan lane, provided depth is on, the art is ready and the scene
is visible in a focused page. CSS runs one unfilled iteration; two alternating
names restart the next requested sweep without completion-event races. Motion
cancellation also clears the sweep. The path does not represent a runtime order
or confer approval/execution authority. A static highlight remains usable when
motion is off. See [artwork provenance and prompt](hero-depth-artwork.md).

## Illustrative lifecycle

The new region follows the existing four-step architecture flow. All original
flow content, executor cards and expandable diagrams remain. Visitors select
Request, Check, Decide, Deliver, Operate or Prove with native buttons, previous/
next controls or an integer range input. Stage selection changes a decorative
three-layer composition and the corresponding authored explanation. It never
records a request, authorization, completion or operational result.

The visible scope note identifies the entire walkthrough as synthetic. Guard
checks retain their bounded available scope; delivery and operational Day-2
remain Roadmap. The other stages identify synthetic examples or target decisions.
Evidence examples do not claim accepted production evidence or certification.
The decorative scene is hidden from assistive technology; equivalent meaning
is present in the adjacent article. There is no autoplay. Short layer transitions
run only after selection and are suppressed for reduced motion.

## Progressive enhancement and accessibility

All twelve descriptions are present and readable in the initial HTML. Controls
start hidden. Each component independently checks its exact key set, unique
panel IDs, native buttons and CSS readiness before hiding alternate panels.
A missing script, missing stylesheet or malformed component retains the readable
static content. Failure of one component does not block the other.

Controls use native keyboard behavior, visible focus, explicit pressed states,
associated panel IDs and polite selection announcements. Initial enhancement
does not announce an action. Previous/next buttons are disabled at the endpoints;
the slider exposes the selected stage in its accessible value. New interactive
targets are at least 44px high. Layouts use wrapping controls and natural text
height; the page must not acquire horizontal overflow.

## Source and publication contract

- `index.html`: additive content and two dedicated asset bindings.
- `assets/ipw-experience.css`: scoped canonical styling.
- `assets/ipw-experience.js`: independent native controllers with optional
  same-origin image loading; no fetch/XHR, storage, timers, new analytics,
  credentials or third-party runtime.
- `scripts/build_homepage_experience.py`: builds and verifies physical SHA-256
  fingerprints, changing only the two marked homepage URL values. Run it after
  canonical asset edits; run `--check` in CI. It does not update source-review pins.
- `scripts/test_homepage_experience_assets.py`: packaging/fail-closed fixtures.
- `scripts/test_ipw_experience.cjs`: controller and preference behavior tests.
- `scripts/audit_site_contrast.cjs`: the existing contrast gate also activates
  and audits all twelve authored selected states at desktop and mobile widths.

The existing private-reference source binding requires independent review of
the entire final homepage before its existing digest can change. No scanner,
allowlist, branch protection or access rule is relaxed. The shared product styles
remain untouched. Verification evidence is recorded in `docs/visual-reviews/`.

No new owner decision is introduced. Existing evidence, installation and
ordinary-visitor acceptance follow-ups remain in `WEBSITE_OWNER_TASKS.md`.
