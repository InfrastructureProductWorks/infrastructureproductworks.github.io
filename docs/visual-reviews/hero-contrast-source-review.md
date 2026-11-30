# Hero marker contrast and desktop depth: independent source review

## Disposition

**Approved for manual maintenance of the existing homepage source digest.** No
blocking source finding remains in the exact bytes listed below. Required CI,
review, protected-branch requirements and deployment verification remain separate
release checks.

The immutable comparison baseline for this follow-up is protected main
`730742b59da1135ab6ea61c974ddfc93bad181cf`. It is not the older baseline used by
the original interactive-homepage workstream. The reviewer changed only this
new report inside the repository. The earlier
`interactive-experience-source-review.md` remains unchanged as historical
evidence. No application source, scanner pin, workflow or GitHub state was
changed by the reviewer.

| Reviewed source | Raw bytes | SHA-256 |
| --- | ---: | --- |
| `index.html` | 163,783 | `4b5f25bb77f57d6486af08eb65fe2f610713d8b13ceb6b41d77b370e5e2b4cd1` |
| `assets/ipw-experience.css` | 16,465 | `4cb47e7c68a433cfaaa4a497875c273755118b4687c3a99c0722bcc4f64e0319` |
| `assets/ipw-experience.js` | 14,210 | `86ef25e1211841d9ec77ffcdc540799f879cc98e98728cb54906651a12002625` |
| `scripts/test_ipw_experience.cjs` | 38,052 | `482e79dc599f226d77de2e8d36b84f0cba5edd40b5cd4491c6c5d1c109ee6e07` |

The complete resulting controller and stylesheet were read. All behavior-test
changes and the current design, interaction, owner-task and work-plan changes
were reviewed. The complete homepage was compared byte-for-byte against its
previously reviewed full source at the immutable baseline: the only differences
are its two dedicated CSS/JavaScript fingerprint URL values. Both point to exact
physical copies of the reviewed canonical assets. No other homepage bytes,
including comments, metadata, copy, media alternatives, controls or scripts,
have changed.

## Scope and preservation

This is the owner's requested follow-up for more visible hero markers and depth
enabled initially on eligible desktop pointers. It introduces no product
capability, live connection, destination, customer record or maturity claim.

| Complete-page inventory | Baseline | Reviewed page | Result |
| --- | ---: | ---: | --- |
| Meaningful visible-text fragments | 1,035 | 1,035 | Exact retention |
| Visible-text characters | 56,578 | 56,578 | Exact retention |
| Anchor destination occurrences | 136 | 136 | Exact retention |
| Meaningful IDs | 79 | 79 | All retained; no duplicates |
| Existing media files | 26 | 26 | All bytes unchanged |

Thirteen strict preservation checks passed: visible fragments, anchor
destinations, media references, alternatives, IDs, unique IDs, controls, script
declarations, inline event attributes, metadata, ARIA relationships, forms and
external destinations. Script preservation permits only the explicitly reviewed
experience fingerprint replacement: the old script's `defer`, marker attribute,
placement and complete tag shape remain identical, its previous published asset
remains immutable, and the new referenced file equals the reviewed controller.
Every other script declaration is unchanged. This comparison does not normalize
arbitrary script paths or ignore queries, fragments or URL aliases.

The owner-selected hero, responsive variants, original PNG, alternative text,
scope caption and full-size image link remain. The original PNG retains SHA-256
`e95cddd7da20d9e85a4f552ef47146b580f722512fb5ce21705c43194119d9f2`.
All existing diagrams, product scenes, lifecycle cards, navigation, debugger,
release status and authority boundaries remain. The lifecycle's normal-flow
context cards and complete-artwork containment rules are unchanged by this
follow-up.

The four existing published experience fingerprints remain byte-identical to
the baseline: three stylesheets and the previous controller. The new physical
copies match their canonical SHA-256 values, and the homepage packaging check
passes. Only `index.html` changes among existing HTML pages. The other eighteen
pinned contract sources, including Forge, retain their approved digests.

## Source binding and exact public span

The private-reference scanner was loaded directly from immutable baseline
`730742b59da1135ab6ea61c974ddfc93bad181cf`. At the time of the probes, the worktree
scanner was byte-identical to that baseline. Its existing homepage pin rejected
the changed bytes. Acceptance was tested using a temporary in-memory pin map,
without changing the scanner or source files. Root may maintain only the
existing homepage entry after this independent approval; no exception or scanner
logic change is required.

The homepage retains one existing complete public preview URL value. It is the
only masked lexical span; its literal value is not repeated here. Coordinates
are zero-based, half-open, against the exact reviewed homepage:

| Coordinate space | Start | End | Length |
| --- | ---: | ---: | ---: |
| Unicode characters | 161,400 | 161,440 | 40 |
| UTF-8 bytes | 161,651 | 161,691 | 40 |

All **19 binding probes passed**:

1. Baseline raw bytes match the established pin.
2. The exact baseline source is accepted.
3. The candidate is rejected under the unchanged baseline pin.
4. The exact candidate is accepted with its temporary matching pin.
5. The same bytes under a different source path are rejected.
6. Missing raw bytes are rejected.
7. A body/raw-byte mismatch is rejected.
8. Changed raw bytes are rejected.
9. Appended body and bytes are rejected under the candidate pin.
10. A missing pin is rejected.
11. A wrong pin is rejected.
12. A changed preview hostname is rejected even with a matching mutated pin.
13. An added preview path is rejected even with a matching mutated pin.
14. An added query is rejected even with a matching mutated pin.
15. An added fragment is rejected even with a matching mutated pin.
16. An encoded preview suffix is rejected even with a matching mutated pin.
17. An unknown repository coordinate is rejected even with a matching mutated
    pin.
18. Exactly the complete existing preview URL value is masked.
19. Homepage bytes on disk remain unchanged after the probes.

Canonical CSS, controller, builder, packaging tests, controller tests and current
interaction documentation also pass the immutable scanner without a source
exception. Repository-coordinate and URL checks remain active; this is not a
whole-file exclusion.

## Marker, label and keyboard review

The six hero markers use the same rules: 48px targets, opaque amber with navy
glyphs and borders, and separate white/navy keylines. The selected state uses
terracotta with a filled white center. Selection also remains explicit through
the existing product label, pressed state and synchronized product buttons, so
the distinction does not depend on hue alone. Hover and keyboard focus layer
above selected markers; the keyboard outline retains distinct light/dark
separation. Forced-color mode uses system colors and preserves focus/selection
outlines.

All six labels share a continuous pointer path from the marker, accept pointer
events while visible, and can be dismissed with Escape. The document listener
closes only the six validated hotspot labels. It does not consume the key event,
move focus, select a product, write a live announcement, or change depth state
or pending animation frames. A document-level listener also handles hover-only
labels when focus is elsewhere. Repeated initialization does not add duplicate
listeners.

A fresh pointer entry, focus or explicit product activation restores only the
relevant label. Activating an already-selected product restores its label
without repeating the selection announcement. Ordinary pointer movement and
unrelated keys do not undo dismissal. Marker/label interactions remain ordinary
public presentation state; they confer no approval, execution or other product
authority.

## Desktop default and motion boundaries

The owner-requested behavior changes only the initial eligible state. Depth
starts enabled when a fine hover pointer is available, reduced motion is not
requested, preference changes can be observed, and both animation-frame APIs
are supported. The illustration remains neutral at initialization and no frame
is scheduled until a qualifying pointer event. The existing pressed state and
authored help text reflect the actual depth state.

The visible toggle turns depth off and cancels pending work. Manual off survives
product selection, lifecycle controls, pointer exit, focus changes, blur,
visibility changes and repeated initialization. Preference changes disable
depth and reset rotation; becoming eligible again does not silently re-enable
it. Explicit activation is required after that revocation.

The retained pointer handler ignores touch, invalid coordinates, hidden pages
and unfocused-window input. Rotation remains bounded to two degrees, events
coalesce into one queued frame, and no animation loop runs. Pointer
exit/cancellation, focus exit, blur and page hiding cancel pending work and
reset rotation. Reduced-motion CSS independently suppresses the hero transform.
Missing APIs or unobservable preferences leave the tour and lifecycle usable
without depth.

No network requests, persistent storage, timers, dynamic HTML injection,
analytics, dependencies, credentials or private implementation material are
introduced. Native selection controls, validation of exact panel keys and IDs,
static fallbacks and the entire lifecycle controller remain intact. All twelve
descriptions stay available when enhancement cannot initialize.

## Verification evidence

Independently executed against the frozen sources:

- `node scripts/test_ipw_experience.cjs`: **74 passed**, zero failed, cancelled
  or skipped. The new cases cover initial eligibility, neutral transforms,
  persistent manual off, preference revocation, label dismissal from every
  marker and from outside focus, restoration, duplicate-listener prevention,
  unchanged focus/selection/depth, and event non-consumption.
- `python3 -B scripts/build_homepage_experience.py --check`: **passed**, including
  current physical fingerprints, homepage bindings and historical asset checks.
- Immutable-baseline binding matrix: **19 passed**.
- Strict preservation comparison: **13 passed**.
- Whole-file homepage reconstruction: **exact match** after only the two
  verified asset URL replacements.
- Existing scanner logic, preservation gate, contrast audit, workflow, builder,
  packaging tests and prior source-review report: **byte-identical to baseline**.

Separate browser QA was supplied by the implementation workstream in
`hero-contrast-browser-data.json` with the exact homepage, CSS and controller
digests recorded above. This source reviewer inspected that record rather than
claiming to have driven its browser session. The six marker records each show
focus, selection, a visible label and active pointer events. Their recorded
marker-to-label gaps are negative, approximately two pixels, preserving hover
continuity. The recorded responsive cases retain six product choices and show
no horizontal overflow; narrow layouts hide the scene markers while retaining
the buttons.

Those width fixtures run inside a fine-pointer desktop browser. They are not
physical-phone or device-preference emulation. Reduced-motion and coarse-pointer
behavior is separately covered by the controller tests. Browser screenshots and
the implementation workstream's browser report remain separate presentation
evidence. Required checks must still run on the exact published PR head before
release.

Current owner-task dispositions remain unchanged. This presentation change
does not establish operational readiness, production proof, customer acceptance
or additional capability maturity.
