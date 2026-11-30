# Interactive homepage: independent source review

## Disposition — revision 4

**Approved for manual maintenance of the existing homepage source digest.** No
blocking finding remains in the reviewed application bytes. This approval is
limited to the exact sources below; it does not replace required CI, review,
protected-branch requirements or deployment verification.

The immutable comparison baseline is
`d6743396a260a240068d5b4f6cc900c6114aa34f`. Review covered the complete resulting
homepage, canonical experience stylesheet and controller, packaging helper and
its tests, controller behavior tests, additive contrast/CI changes, and the new
interaction documentation. The reviewer changed this report only. Application
files, source pins, scanner logic and GitHub state were not changed by the
reviewer.

| Reviewed source | Raw byte count | SHA-256 |
| --- | ---: | --- |
| `index.html` | 163,783 | `f01290738608b19b4f615330ecaa6801b17417e8002c464212f9b370c3e28e2d` |
| `assets/ipw-experience.css` | 15,757 | `7128bc050fab878b5adcbdf340b2dc8780831cef00f69ab6b0bf194985074518` |
| `assets/ipw-experience.js` | 13,297 | `211f921a4216529678a8f3ee7cf6fd8f643e22af8e0b6c5b326e22bd267228fc` |
| `scripts/build_homepage_experience.py` | 14,565 | `84c277b1ee263c1aba1ace7ee300677fe667cf7ef6224235a61070e0b78eb373` |
| `scripts/test_homepage_experience_assets.py` | 12,684 | `5bfe9bdeff4af8f9e4d796ba217eea37787e367d555c89fc4d6c1c98de0cbfd0` |
| `scripts/test_ipw_experience.cjs` | 28,517 | `9944888247e2010f0760f0c85345eae75ec2cce63218c6de9567bcfa3efce80b` |

The published CSS and JavaScript copies are byte-identical to their canonical
sources. Their names contain the first sixteen hexadecimal characters of the
corresponding SHA-256 digest. The dedicated homepage references point to those
physical files. The existing product-scenes stylesheet remains last in the
head, and the new deferred script follows the existing debugger script.

## Superseded reviews and contrast corrections

### Revision 1

The first full-source review approved the following bytes at commit
`e2fc7b190582815631a0a9db5bc733681ccad2e1`. That approval is retained here as
history and is **superseded by revision 4 above**:

| Superseded source | SHA-256 |
| --- | --- |
| `index.html` | `8bf76d7b23cf421e3632a1d14e1e7b0d71a7a68f202c818b1750fa8224114fa4` |
| `assets/ipw-experience.css` | `7cf9231723ec82d16e4418a4fa358346c7186b415b705e6baf8d69cd2be5d429` |

### Revision 2: remove the shared decorative grid

Revision 2 approved the following bytes at commit
`6c602f09e58b007608b184ebf813208aac6287c9`. This approval is also
**superseded by revision 4**:

| Superseded source | SHA-256 |
| --- | --- |
| `index.html` | `82acfec0731bdb764d49ffbca597ac237c688ec0c84ea52252e402af2331b7c9` |
| `assets/ipw-experience.css` | `0867b9574695415ad33b37168fcccbe7e747c94dc758d39b1d8894b0cc8c8e6c` |

Subsequent CI reported 21 unresolved mobile contrast targets involving the
lifecycle's decorative grid pseudo-element: three layer labels and eighteen
text targets across the six record cards. The correction removes the single
`.ipw-world::after` grid rule from the production stylesheet. It preserves the
radial backdrop, orbit, spatial layers, all labels and every stage description.
No contrast rule, unresolved-result handling, exemption or threshold changes.

Independent review reread the resulting canonical stylesheet and inspected this
entire decorative-overlay class. Layer labels retain opaque navy backgrounds;
record text retains opaque white cards. The retained radial backdrop remains
subject to the unchanged gradient endpoint checks. The only other pseudo-element
in the canonical experience stylesheet is an empty circle confined to a labeled
native hotspot button; it does not create an ancestor overlay behind lifecycle
text. No additional source-level concern was found in this class. The complete
contrast gate must still establish the corrected release result.

For revision 2, the complete stylesheet was verified byte-for-byte against the
first reviewed stylesheet with exactly that rule removed. That revision's
complete homepage was verified byte-for-byte against the previously read source
with exactly the expected CSS fingerprint URL replacement; every other byte is
unchanged. The JavaScript, packaging logic, tests, contrast audit and all content
remain unchanged from the first reviewed commit. The previously published CSS
fingerprint is retained without modification. The new physical fingerprint and
homepage binding pass the packaging check.

### Revision 3: separate every context card from the spatial canvas

Revision 3 approved the following unpublished candidate bytes. That approval is
**superseded by revision 4**:

| Superseded source | SHA-256 |
| --- | --- |
| `index.html` | `49aeff16982afd697303fe6df349d54ce7eb46f1e40fa94e11e155665768fcb8` |
| `assets/ipw-experience.css` | `9aa4a66eac06c65964c468e7dacda7527f874138108e7c170f3fd477d54601be` |

The next CI run retained two mobile partially-obscured text cases, in the
delivery and evidence context cards. Revision 3 addresses the shared geometry
for all six stages: the six unchanged cards now live inside one normal-flow
`.ipw-world-records` wrapper immediately above, and outside, `.ipw-world`.
The selected card has natural height; its `small`, `strong` and `span` children
are all separate blocks. Absolute positioning, coordinate offsets, constrained
card widths and the obsolete narrow-screen offsets have been removed from the
entire card class. The visual canvas contains its own paint, so transformed
layers cannot overlap the context-card text.

The complete resulting stylesheet was read again. The responsive spatial stack
was repositioned for the shorter dedicated canvas, including a shared 12px
phone centering adjustment to keep transformed labels inside its bounds. All
three images, layer labels, six card texts, stage descriptions and scope labels
remain. No selector targets only the two failing text nodes. No audit logic,
threshold, exclusion, controller behavior or authority boundary changes.

The complete homepage was independently reconstructed from reviewed revision 2
using only the inspected six-card relocation and wrapper, expected CSS URL
replacement, and a terminal newline. Its bytes match the frozen revision 3
exactly. The controller, packaging helper, tests, contrast audit and CI workflow
are byte-identical to revision 2. Both earlier published CSS fingerprints remain
immutable; the current physical CSS copy matches its canonical source.

At revision 3, the implementation workstream supplied 24 geometry records bound
to that candidate: six stages at each of the 320, 390, 768 and 1440px frames.
This review inspected all 24. They established static context cards, at least
13px clearance above the canvas, contained layer labels and no horizontal
overflow. They did not measure the complete transformed artwork. A subsequent
broader inspection found top-corner clipping in high-lift stages, including
around the 600/601px breakpoint. Those earlier label-only observations are
superseded by the complete-layer measurements below.

### Revision 4: contain the complete transformed artwork

Revision 4 keeps the normal-flow cards and every image and label. It increases
the dedicated visual canvas and vertical stack inset across the layout, and
uses proportional three-dimensional scaling on phones. These shared geometry
rules cover every stage. No text is removed, no stage is exempted, and no
contrast or preservation control is weakened.

The complete canonical stylesheet was read again. The complete frozen homepage
was verified against the previously reviewed source and reconstructed card
relocation: only the expected current CSS binding differs from revision 3.
The JavaScript, packaging helper/tests, contrast audit and CI workflow remain
byte-identical to the reviewed revision 2 commit. The two previously published
CSS fingerprints remain immutable; unpublished intermediate copies are not
treated as published history. The current physical CSS copy exactly matches
its canonical source and the homepage binding passes the packaging check.

The current `ipw-interactive-geometry-evidence.json` is bound to the revision 4
homepage and CSS digests. The browser operator recorded settled transforms after
repeated screenshot and computed-transform observations, then measured all three
complete layer rectangles in all six stages at 320, 390, 600, 601, 768 and 1440px.
This independent review checked all 36 records and recalculated containment from
the numeric bounds rather than accepting the recorded booleans alone. All 108
transformed layer rectangles fit inside their canvas. The smallest measured
edge clearance is approximately **6.36px**, and every selected context card is
static with at least **13px** clearance above the canvas. No horizontal overflow
is recorded.

| Browser frame | Stages checked | Minimum full-layer edge clearance |
| --- | ---: | ---: |
| 320px | 6 | 6.36px |
| 390px | 6 | 22.34px |
| 600px | 6 | 34.54px |
| 601px | 6 | 32.86px |
| 768px | 6 | 32.86px |
| 1440px | 6 | 32.86px |

This final evidence covers the complete artwork and both sides of the phone
breakpoint. The unchanged exact-head contrast gate remains a separate required
release check after the reviewed source digest is maintained.

## Exact source binding and public exception

The private-reference scanner was loaded from the immutable baseline, rather
than trusting a modified worktree definition. In the first review, the worktree
scanner was byte-identical to that baseline. For revision 4, its only difference
from the baseline is the previously approved homepage pin; the complete scanner
comparison confirmed no logic or exception changes. Both the baseline pin and
the superseded approved pin rejected the revised homepage, as intended. A
temporary in-memory map containing the newly reviewed homepage digest accepted
only the exact reviewed source under the existing lexical exception rules.
The 19-case matrix was rerun for revision 4, and an additional check confirmed
rejection under the superseded pin. No pin or scanner file was rewritten by the
probes.

The homepage retains exactly one previously reviewed public preview URL. The
complete URL value, excluding its surrounding quotes, is the only masked span.
Its literal value is deliberately not repeated in this report. Offsets below
are zero-based and half-open, measured against the reviewed homepage:

| Coordinate space | Start | End | Length |
| --- | ---: | ---: | ---: |
| Unicode character offsets | 161,400 | 161,440 | 40 |
| UTF-8 byte offsets | 161,651 | 161,691 | 40 |

All **19 binding cases passed**:

1. The baseline raw digest equals the established reviewed pin.
2. The exact baseline source is accepted.
3. The candidate is rejected under the unchanged baseline pin.
4. The exact candidate is accepted with its temporary matching pin.
5. A different source path is rejected.
6. Missing raw bytes are rejected.
7. A body/raw-byte mismatch is rejected.
8. Changed raw bytes are rejected.
9. Appended body and bytes are rejected under the reviewed candidate pin.
10. A missing pin is rejected.
11. A wrong pin is rejected.
12. A changed preview hostname is rejected even with a matching mutated pin.
13. An added preview path is rejected even with a matching mutated pin.
14. An added query is rejected even with a matching mutated pin.
15. An added fragment is rejected even with a matching mutated pin.
16. An encoded preview suffix is rejected even with a matching mutated pin.
17. An unknown repository coordinate is rejected even with a matching mutated
    pin.
18. Exactly the one complete existing preview URL value is masked.
19. The homepage on disk remains unchanged after the probes.

The canonical CSS, controller, packaging helper, two test sources, interaction
contract and recorded browser measurements were also scanned without any source
exception and passed. No new private-reference exception, repository allowance,
projection allowance or source-path exemption is required.

The remaining **18 pinned sources** retain their existing approved digests.
This includes the unchanged Forge page, whose SHA-256 remains
`a56f543f34f4ada07102d54f6544af03a3c6ce04bb3dc90fcb7694960d1a4af9`.
Only the existing homepage entry requires manual digest maintenance after this
review.

## Preservation against the immutable baseline

The comparison required complete retention of original normalized visible-text
fragments and exact existing references. It did not rely only on the repository
gate's minimum retention percentages.

| Inventory | Baseline | Reviewed homepage | Result |
| --- | ---: | ---: | --- |
| Meaningful visible-text fragments | 943 | 1,035 | Every original fragment retained |
| Visible-text characters | 51,640 | 56,578 | Additive content |
| Anchor destination occurrences | 122 | 136 | Every original occurrence retained |
| Meaningful IDs | 49 | 79 | All original IDs retained; no duplicates |
| Distinct existing media files | 26 | 26 retained | All baseline files byte-identical |

Thirteen explicit checks passed: text-fragment retention, anchor retention,
media-reference retention, image-alternative retention, ID retention, unique IDs,
control retention, script retention, unchanged inline event attributes, exact
metadata, retained ARIA relationships, no new forms, and no new external anchor
destinations. The fourteen new links lead to existing on-site product,
quickstart, lifecycle or status destinations.

The complete owner-selected hero, responsive WebP sources, original PNG, image
alternative, conceptual-scope caption and full-size image link remain. The
original PNG SHA-256 is unchanged:
`e95cddd7da20d9e85a4f552ef47146b580f722512fb5ce21705c43194119d9f2`.
The existing workflow and architecture illustrations, utility icons, product
scenes, release-status matrix, disclosures, debugger, navigation and footer
remain. The only modified HTML page is the homepage; no other page requires a
source-digest change.

## Truthfulness and authority boundaries

The new interface is an independently authored public illustration using
existing public content and artwork. Its controller selects fixed authored
panels and decorative states. It imports no operational implementation, private
fixture, live record, prompt, customer data or entitlement logic.

| Tour module | Retained scope in the added description |
| --- | --- |
| Storefront | Synthetic demonstration; no production order submitted |
| Forge | Synthetic preview; no live publication or provisioning |
| Guard | Available bounded PR validation; no deployment or approval authority |
| Console | Synthetic evidence review; no authenticated approval |
| Assurance | Synthetic examples; no authority over real resources |
| Northstar Signal | Synthetic examples; no funding or execution authority |

The lifecycle's synthetic-scope notice remains outside its selectable panels.
Request, Check, Decide and Prove identify examples or target decision paths;
Deliver and Operate explicitly retain Roadmap status. Selection is described as
selection, not completed work. The experience does not imply that public demos
are connected or that the visitor approved a request. Customer identity,
approval custody, credentials, operational acceptance, destructive-action
authority and recovery remain separate requirements. Evidence examples do not
claim production proof or certification.

## Controller, accessibility and motion review

The controller makes no network requests, uses no persistent storage, starts no
timers or autoplay, injects no dynamic HTML, and adds no analytics or external
runtime. Its state stays local to the selected tour or lifecycle stage.

All twelve descriptions are present in initial HTML. Controls begin hidden;
enhancement checks CSS readiness, exact key sets, native button types, complete
unique panel IDs and containment before hiding alternate panels. Invalid or
missing components retain readable static content, and one component's failure
does not prevent the other from initializing. Repeated initialization is
idempotent.

Controls retain native keyboard behavior. Pressed states, control-to-panel
relationships and range values stay synchronized. Announcements use text
content in polite live regions and occur only for an actual visitor selection.
Previous/next controls are disabled at the boundaries. Invalid range selection
cannot advance the walkthrough. Focus styling remains visible, new interactive
targets have a 44px minimum height, and the final phone rules allow labels to
wrap rather than overflow.

Depth is off initially and requires explicit activation, a fine hover pointer
and observable motion preferences. Touch events do not activate movement or
interfere with scrolling. Rotation is bounded to two degrees; pointer events
coalesce into one queued animation frame, without a continuous loop. Pointer
exit/cancellation, focus exit, window blur and page hiding cancel pending work
and reset rotation. Preference changes revoke the opt-in. Reduced-motion CSS
also suppresses hero transforms and lifecycle transitions. Lifecycle motion
occurs only after visitor selection. The spatial scene is decorative and
hidden from assistive technology; its meaning is supplied by adjacent text.

## Packaging and gate integrity

The packaging helper accepts dedicated canonical asset bindings only. It checks
physical UTF-8 files, content-derived filenames, existing historical copies,
unique markers, attribute and load duplication, placement, and deferred-script
semantics. External, relative, encoded, dot-path, query and fragment aliases
are rejected. Validation finishes before mutation; corrupt fingerprint files
are not silently overwritten. Normal packaging changes only the two marked
homepage URL values, and `--check` performs no writes. The helper neither
serializes unrelated page content nor maintains source-review pins.

CI additions run the new package check, packaging tests, controller syntax and
behavior tests. The existing contrast audit additionally selects and audits all
six tour and six lifecycle states. Existing gates, thresholds and scope remain
intact. Shared platform and product-scene stylesheets are unchanged.

The packaging-test import initially produced local Python bytecode. That
housekeeping finding was resolved before approval: bytecode generation is
disabled before the local import, and no Python bytecode remains in `scripts/`.

## Verification evidence and limits

Independently executed during this review:

- `python3 -B scripts/test_homepage_experience_assets.py`: **12 tests passed**
  on the final test source, including negative packaging fixtures.
- `node scripts/test_ipw_experience.cjs`: **69 tests passed** against the frozen
  controller digest recorded above, with no failed or skipped tests.
- `python3 -B scripts/build_homepage_experience.py --check`: **passed** for the
  final two physical fingerprints and homepage bindings.
- Immutable-baseline source-binding probes: **19 passed** on the final homepage.
- Strict preservation comparison: **13 checks passed** on the final homepage.
- All baseline media bytes and the other eighteen pinned sources: **unchanged**.

Separate browser QA was supplied by the implementation workstream and recorded
in `ipw-interactive-browser-evidence.json`. This independent source review read
those measurements; it did not claim to have driven that browser session. The
record predates the grid correction and covers 320, 390, 768 and 1440px frames,
with no recorded horizontal
overflow or broken images and a 44px minimum new-control height. It also records
six tour and six lifecycle states, native range Home/End behavior, opt-in depth
and reset, existing debugger tabs and the mobile menu. No-script and
missing-stylesheet checks each retain twelve visible descriptions and expose
zero nonfunctional new buttons. The desktop images are retained alongside the
measurement file. These earlier layout and interaction observations do not
constitute a passing contrast result for revision 4; unchanged exact-head CI is
still required after the corrected source digest is maintained.

This is source and presentation evidence. It introduces no claim of operational
readiness, customer acceptance, production deployment, cost accuracy or control
certification. Existing owner evidence follow-ups retain their dispositions.
