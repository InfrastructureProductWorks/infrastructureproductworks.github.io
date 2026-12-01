---
version: alpha
name: Infrastructure Product Works
description: Public website design guidance for developer self-service and automated governance, with explicit capability status.
colors:
  background: "#ffffff"
  panel: "#ffffff"
  panel-muted: "#f5f8fb"
  border: "#d7e1ea"
  text: "#14243a"
  text-muted: "#5d6d80"
  blue: "#0f6fae"
  cyan: "#0b719b"
  focus: "#0b719b"
  green: "#15803d"
  purple: "#7c3aed"
  amber: "#b45309"
  pink: "#be185d"
  action-start: "#16a34a"
  action-end: "#22c55e"
  action-ink: "#082b19"
  inverse-text: "#f8fafc"
  inverse-muted: "#d8e2ec"
  platform-muted: "#47596d"
  platform-sage: "#eff7f1"
  platform-primary: "#146c3a"
  platform-primary-hover: "#0f542d"
typography:
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 16px
    lineHeight: 1.6
    fontWeight: 400
  action:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 14px
    fontWeight: 800
  card-title:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 20px
    fontWeight: 700
  product-title-max:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 4.5rem
    lineHeight: 1.06
    letterSpacing: -0.035em
rounded:
  action: 10px
  card: 18px
  visual-frame: 22px
  overview: 1rem
spacing:
  action-gap: 14px
  card-gap: 15px
  card-padding: 22px
  section-desktop: 96px
  section-mobile: 64px
  overview-padding: 1.5rem
omitted:
  - section: motion
    reason: Motion is constrained in prose; no shared animation token system is required.
components:
  content-card:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-padding}"
  primary-action:
    textColor: "{colors.action-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
  product-overview:
    backgroundColor: "{colors.panel-muted}"
    textColor: "{colors.text}"
    rounded: "{rounded.overview}"
    padding: "{spacing.overview-padding}"
---

# IPW Website Design

## Overview

IPW's platform direction is fast developer self-service with automated governance, cost context and traceable evidence. Lead with that customer journey and the available Guard entry point. Introduce the six module responsibilities after visitors understand the common flow, then lead them to the relevant quickstart, architecture, synthetic demonstration or verified portfolio status.

The main audiences are platform and technology leaders evaluating the operating model, engineers evaluating the workflow, and governance stakeholders looking for traceable decisions and evidence. Lead with the customer problem and useful outcome; introduce technical detail when it helps the visitor assess the product.

Preserve the established IPW identity: light reading surfaces, dark blue text, green brand emphasis, blue navigation accents, and dark product illustrations where they already explain a workflow. This document guides refinement of the existing static HTML/CSS site. It does not introduce a new frontend framework or require a third-party runtime.

The tokens above capture the shared foundation in `@assets/site.css`, including its later light-theme overrides, and the scoped platform presentation in `@assets/platform.css`. The early dark `:root` block is not the current reading theme. Load the generated content-hashed copy of `platform.css` after `site.css` on pages using the platform patterns, followed by the hashed `product-scenes.css`; check the computed result before editing. Update this document when the shared foundation changes.

## Colors

Map the documented palette to existing variables: `background` → `--bg`, `panel` → `--panel`, `panel-muted` → `--panel2`, `border` → `--line`, `text` → `--text`, `text-muted` → `--muted`, and `focus` → `--focus`. The named accent colors map to their matching CSS variables.

Use green to emphasize IPW's brand and a primary action. Use blue/cyan for navigation and short section labels. Purple, amber, and pink support existing product diagrams and callouts; avoid assigning new status meanings to decorative colors. A state must have a readable text label.

The existing primary button uses the `action-start`/`action-end` gradient with dark `action-ink`. The scoped `.platform-primary` action uses white text on the darker `platform-primary` green, with `platform-primary-hover` on hover. Do not apply white text to the older light gradient. Dark illustrations keep their own light text, including `inverse-text` and `inverse-muted`; light-theme muted text is not suitable for every dark surface.

Check actual foreground/background combinations, including hover and focus states. Normal text needs at least 4.5:1 contrast and large text at least 3:1. A palette alone does not establish accessibility compliance.

## Typography

Use the existing Inter/system font stack. Preserve readable fallback fonts and avoid adding a font download for a cosmetic variation.

Keep a clear hierarchy between the page title, section heading, product name, description, and action. The refined homepage introduction and `.product-page` titles use a responsive maximum of 4.5rem, line height 1.06, and letter spacing -0.035em. The product-title token records that maximum, not a fixed size for all viewports. Legacy hero styles retain a 96px maximum outside these scoped patterns. Product section introductions use a 2–3rem heading scale; other existing section headings retain their responsive 32–54px scale. Prefer short headings and natural wrapping over forced line breaks that fail on smaller screens.

Keep body copy at 16px or larger. Keep long explanatory passages near 65–75 characters per line when the layout allows. Do not use small uppercase metadata styles for explanations, availability conditions, or action labels. Retain the underlying heading order when refining appearance; do not use CSS to conceal semantic problems.

## Layout

Organize customer journeys in this order of need:

1. Understand developer self-service and automated governance as one platform direction.
2. See the four-step request, evaluation, authorization and execution/evidence flow.
3. Compare capabilities, operating approaches, progressive adoption and current availability.
4. Start with Guard on an existing GitHub pull request or open a correctly labeled demonstration.
5. Inspect the six modules, deeper architecture and verified portfolio evidence.

Use one dominant introduction and give each following section a distinct job. Avoid repeating the same proposition through several equally prominent hero sections. Product navigation should remain easier to find than supporting architecture detail.

New platform sections use `.platform-section > .platform-wrap` at a maximum 1180px width, with 56–88px responsive vertical spacing and 48px on phones. Existing reading patterns retain `--reading-width:68ch`; older wide layouts retain their established widths. Keep descriptions, cards, and action groups aligned with their section heading.

The header switches to its mobile disclosure at 1180px. Existing card groups use 1050px, 700px, and 420px breakpoints; the homepage introduction stacks at 900px, with compact product layouts at 600px. Card groups move from three columns to two and then one. Retain readable DOM order when a visual layout changes. At narrow widths, stack actions and allow product names to wrap without clipping, sideways scrolling, or reduced text sizes. The shared 6rem scroll padding keeps section targets clear of the sticky header; verify focused controls remain visible too.

## Elevation & Depth

Use subtle borders and existing soft shadows to separate reading surfaces. The shared card shadow is `0 12px 30px #0f172a0b`; the visual-frame shadow is `0 18px 42px #0f172a12`. A dark product illustration can provide contrast without putting every adjacent paragraph into another box.

Use elevation to explain grouping or an open menu. Avoid nested cards, strong glows, and shadows that compete with product content.

## Shapes

Reuse the existing 10px action radius, 18px shared card radius, and 22px visual-frame radius. Product overviews and the homepage's starting-point panel use a 1rem radius. Product-page availability notices use a compact 0.5rem radius so longer explanations wrap naturally. Small status labels may retain the existing pill treatment. Do not turn descriptive text into pill-shaped controls or style a noninteractive label as a working button.

## Motion & Micro-interaction

Motion should help a visitor recognize an interaction. Prefer brief CSS color, border, or opacity feedback. No motion library is needed for the current refinement.

Content and actions must be usable before an animation runs. Avoid scroll takeover, continuous decorative motion, and movement that shifts a target while the visitor tries to select it. Honor `prefers-reduced-motion`, including the existing smooth-scrolling behavior; preserve visible state changes without movement. Keyboard focus must be visible and must not depend on hover.

## Voice & Content Strategy

Use plain benefit-focused language. Keep product names consistent: Northstar Signal, Forge, Storefront, IaaP Guard, Assurance, and Console. Explain their responsibilities before introducing acronyms. Keep the public relationship labels **End-to-End Traceability** for Northstar and **Connected Assurance** for Assurance, as required by `@README.md`.

Make product information answer: who it helps, what they can do, what is available, and where to go next. Keep the operating model's intended lifecycle separate from what has been implemented. Preserve the distinction between product definitions/versions and customer instances.

Present demos, documented workflows, availability, and verified delivery status accurately. Do not turn a visual refresh into new capability claims, fabricated customer results, implied compliance certification, or increased roadmap percentages. A stale, unavailable, blocked, or incomplete state remains visible with its explanation. Keep source and update information with status data.

Lead with Crossplane’s composable Product APIs and guaranteed minimum security baselines for Productized Cloud Services and Landing Zones, paired with a first-class Terraform/OpenTofu and HCP/TFE coexistence bridge and plain-English Reconciliation Debugging—without claiming verified live reconciliation or bridge parity. Guard's static GitHub PR checks require no customer cluster or cloud credentials. In the target flow, baked-in product minimums let eligible Tier-1/dev changes use an explicitly preapproved fast-lane envelope while consequential exceptions receive scoped review. Current synthetic demonstrations retain their actual review and handoff stops.

Use readable status text beside the relevant claim: Available for a stated runnable scope, local synthetic proof for bounded engineering evidence, and Roadmap for capabilities without operational acceptance. Beta / Staging and In Rollout require evidence of the named environment or release. Keep the fifteen-minute onboarding goal distinct from a measured completion promise. Framework mappings support evidence preparation; they do not establish certification or an audit opinion.

Action labels must describe the real destination. Use an existing guide link for reading and a clearly labeled demo link for exploration. Do not imply that a contact, purchase, deployment, or production workflow exists because a button can be drawn.

## Components

### Navigation

Keep product and guide navigation consistent across public pages. Preserve native link and disclosure semantics. Menus must work by keyboard and touch, show a clear focus indicator, and fit the viewport. The shared focus treatment uses a 3px cyan outline, 4px offset, and white separation ring. Dropdown menus have a bounded height and vertical scrolling. The `.page-nav` pattern provides wrapping section links, and `.skip-link` exposes a main-content shortcut on keyboard focus. Menu and page-navigation links use a 2.75rem minimum height. Aim for at least 44px controls on frequently used mobile actions; this is an IPW usability target, not a claim that every existing control already meets it.

### Product overview

Use `.product-overview` for a short definition list of the audience, useful outcome, and relevant workflow information. It stays within the reading width, uses two columns where space allows, and stacks below 600px. Keep these factual summaries distinct from availability notices and next-step actions.

### Product cards

Use a consistent order: product name, short customer outcome, concise description, truthful availability when provided, and a descriptive link. Keep whole-card links unambiguous and avoid nesting interactive controls. Align repeated action positions without fixing card heights that clip longer copy.

### Platform flow, comparison and architecture detail

Use the ordered `.platform-flow` and `.platform-adoption` patterns for the four-step workflow and four-stage adoption path. They move from four columns to two below 1024px and one below 600px. Decorative line icons use explicit SVG fill/stroke rules; the meaningful labels remain in HTML.

Capability cards use `.platform-grid` with three, two and one columns. The comparison table retains its caption, row/column headings and a named, keyboard-focusable `.platform-table-wrap` for horizontal scrolling. Keep the page itself within the viewport.

Place the six modules under “Under the hood.” Native `.platform-disclosures` retain the full reference content and keyboard-operable summaries. An open disclosure must remain readable, including old dark diagrams, status notes and image captions. Do not use disclosures to bury the current availability boundary; that belongs above them as well.

### Actions

Use one clearly emphasized next step per action group and a quieter supporting link when needed. Keep `.button` and `.button.ghost` recognizable. Hover, focus, active, and disabled/unavailable states must remain distinguishable. Do not use color alone to indicate availability.

### Portfolio status

Preserve the current data source, calculation, status wording, and public evidence links. Layout changes may improve scanning and explanation; they must not alter progress or imply an operational capability. Keep loading, unavailable-data, and stale-data states understandable. Do not hide warnings or source details to make a card look cleaner.

### Images and diagrams

Use existing product imagery when it explains the workflow. Provide useful alternative text for meaningful images, and keep important labels available as text. Preserve image proportions and reserve their layout space. Avoid decorative assets that add loading cost without helping the customer understand IPW.

## Do's and Don'ts

- Refine shared styles at the narrowest appropriate scope, then inspect representative pages using them. Preserve working links, native behavior, existing availability labels, and intentional dark diagrams.
- Follow `@README.md` for public wording, repository visibility, guide generation, search metadata, and protected public contracts. Design guidance does not waive those rules or authorize re-pinning protected content.
- Inspect changed pages at 320px, 390px, 768px, and 1440px widths, plus keyboard navigation, zoomed text, and reduced-motion preferences. Check actual wrapping, contrast, target sizes, focus, image loading, and section navigation.
- Run the repository's applicable validators. Record unresolved findings honestly; a passed linter is not evidence of good design or a complete accessibility assessment.
- Do not introduce a dependency, animation system, font service, or analytics behavior merely to achieve a visual effect already possible with the site's HTML/CSS.

### Reference approach

This is an original IPW design document grounded in the existing site. Its structure uses the [Google Labs DESIGN.md specification](https://stitch.withgoogle.com/docs/design-md/specification), which is currently alpha. The refinement process draws on [Impeccable](https://impeccable.style/) guidance for documenting the existing system, refining its presentation, and auditing accessibility and responsive behavior. These references add no installed skill or production dependency.

For measurable accessibility requirements, consult W3C's [contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [target-size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) explanations. The review checks above are scoped engineering checks, not a certification statement.

## Product-specific visual language

### User-controlled depth and lifecycle exploration

The homepage adds two progressive enhancements to the existing illustrations:
a six-stop Drive-Thru tour and a six-stage illustrative environment lifecycle.
Use the original artwork at its existing full width. Product selections expose
authored descriptions and honest status labels; they do not connect the public
demos or grant approval, provisioning or operational authority. The lifecycle
scope note stays visible above every selected stage.

At the owner's request, depth starts enabled for a fine hover pointer when no
reduced-motion preference is set and the browser supports observing preference
changes. The illustration stays flat until the visitor moves the pointer. Keep
the visible on/off toggle, rotation bounded to two degrees, and reset work when
the pointer leaves or the page loses focus. Preference changes disable depth;
becoming eligible again requires explicit reactivation. Lifecycle transitions
occur only after a visitor selects a stage; there is no autoplay. Phone visitors
use the same native buttons and range control, with no pointer-dependent requirement.

Make hero markers distinct from the blue-green illustration: use flat amber
with navy glyphs and borders, separated from the artwork by opaque white and navy
keylines. The selected marker uses terracotta with a filled white center and a
visible product label, so selection does not rely on color alone. Keep the 48px
targets, keyboard focus treatment and system colors in forced-color modes.
Visible labels must share a continuous hover region with their marker. Escape
dismisses them without moving focus or changing selection; fresh entry, focus or
explicit activation can reveal them again. Preserve the marker keylines during
keyboard focus and paint focused/hovered labels above inactive markers.

The hero can separate original pixels into three authored depth layers, backed
by a repair plate visible only in small movement gaps. Keep the complete original
picture as the neutral/off presentation and fallback; optional asset failures
must not remove or resize it. Match marker displacement to its artwork layer.
Load and decode both fixed same-origin sources before revealing decoration.
Station highlights may remain static; the lane response is one finite animation
triggered by an eligible user selection. It must stop with the depth switch,
reduced motion, pointer/focus exit and page hiding. No unattended loop or live
transaction claim belongs in this conceptual scene.

All descriptions are readable in the initial HTML. Hide alternate panels only
after the component validates its controls and its stylesheet readiness. A
missing script or stylesheet must leave the static content intact. Keep the
enhancement scoped to the homepage, preserve the existing navigation and
debugger, and publish its CSS/JavaScript under verified content-hashed names.
See [the interaction contract](docs/homepage-interactive-experience.md).

The current illustration system is documented in [website visual system](docs/website-visual-system.md). The owner-selected Drive-Thru illustration is the homepage's primary visual, shown in full with a visible conceptual-scope caption. It communicates the customer request, product responsibilities and customer execution layer. Exact technical workflows remain editable SVG diagrams, including the former homepage workflow retained in the architecture section.

Use editable SVG for exact labels and connections, with separately composed phone layouts for dense information. Keep white reading surfaces and forest-green actions. Prominent cards use landscape concept scenes from the Drive-Thru visual world: daylight, navy architecture, glass, restrained cyan detail and natural warmth. The hierarchy uses three image-and-text panels with readable example labels. Small utility and status roles use simple 24-unit line glyphs with explicit dimensions and visible HTML labels; do not restore glass app-icon tiles. Keep the original hero complete and nearly edge-to-edge up to 1672px, independent of reading-column widths. Conceptual screens and illustrations must say they are concepts or synthetic examples; they must never suggest accepted operational execution. See [the scene system](docs/product-scene-system.md) for image provenance, cache-safe delivery and sizing regression checks.
