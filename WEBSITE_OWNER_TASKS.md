# Website owner tasks

Prepared November 30, 2026. All tasks below are **pending owner disposition**. The defaults are implemented to support a safe, reviewable build; they do not constitute owner approval or a production release.

## WEB-001: Confirm the capability availability matrix

- **Category:** Truthfulness/Status
- **Priority:** P0 (Before Publishing)
- **Current Default Implemented:** Guard GitHub PR validation is described as available for bounded evaluation; public demos are explicitly synthetic. Executor parity, operational risk-tier auto-approval, authoritative cost deltas, brownfield state adoption and operational Day-2 automation are labeled Roadmap. Existing synthetic evidence is distinguished from shared staging/customer acceptance. No capability is labeled In Rollout without release evidence.
- **Action Needed from Owner:** Approve these conservative labels, or provide a released version, supported scope and acceptance evidence for each proposed upgrade. Recommended: publish the conservative matrix and upgrade individual rows only when their evidence supports it; confirm that the target architecture is the intended product direction.
- **Affected Files:** `index.html`, `operating-model/index.html`, `crossplane/index.html`, `guard/index.html`, `storefront/index.html`, `forge/index.html`, `console/index.html`, `assurance/index.html`, `northstar-signal/index.html`, `portfolio/index.html`, `assets/ipw-unified-flow.svg`, `assets/iaap-hero.svg`, `assets/iaap-drive-thru-product-model.webp`, `assets/forge-product.svg`, `assets/console-review.svg`.

## WEB-002: Validate Guard onboarding and the fifteen-minute goal

- **Category:** CTA/Links
- **Priority:** P0 (Before Publishing)
- **Current Default Implemented:** The primary CTA leads to the on-site Guard quickstart. The existing documented GitHub App destination is retained. The quickstart asks the adopter to review App permissions and verify the Architecture check on the current PR head. Fifteen minutes is explicitly an unmeasured onboarding goal, not a promised completion time.
- **Action Needed from Owner:** Complete the procedure with a clean, authorized adopter account; confirm installation availability, prerequisites, the first supported PR check and elapsed time. Recommended: retain “Start the Guard quickstart” until the time claim is measured; approve the documented installation destination or supply its authorized replacement.
- **Affected Files:** `index.html`, `guard/index.html`, `guides/content/guard.md`, `guides/guard/index.html`.

## WEB-003: Choose the next commercial or pilot CTA

- **Category:** CTA/Links
- **Priority:** P1 (Recommended Soon)
- **Current Default Implemented:** Visitors can read the quickstart, inspect architecture and open clearly labeled existing demonstrations. No invented booking URL, pricing, pilot promise, free-trial entitlement or production-support offer is published.
- **Action Needed from Owner:** Keep the documentation/demo entry, or provide an approved pilot offer, eligibility, intake owner and booking destination. Recommended: keep the present entry until the pilot scope and response process are defined; review applicable offer terms before introducing a commercial CTA.
- **Affected Files:** `index.html`, `guard/index.html`, `storefront/index.html`, `WEBSITE_OWNER_TASKS.md`.

## WEB-004: Approve public framework-mapping evidence

- **Category:** Truthfulness/Status
- **Priority:** P1 (Recommended Soon)
- **Current Default Implemented:** SOC 2, ISO 27001, NIST and PCI are described as planned/customer-selected evidence-mapping targets. The copy does not claim certification, compliance determination, complete control coverage or an audit opinion.
- **Action Needed from Owner:** Identify the first supported framework versions, exact control-mapping scope, allowed public evidence examples and review owner. Recommended: publish a versioned, sanitized coverage matrix with explicit gaps before advertising a mapping as delivered.
- **Affected Files:** `index.html`, `operating-model/index.html`, `assurance/index.html`, `forge/index.html`, `security/index.html`.

## WEB-005: Confirm the intended public access experience

- **Category:** Deployment/Infra
- **Priority:** P1 (Recommended Soon)
- **Current Default Implemented:** Existing hosting, Cloudflare rules, gated demo routes and analytics configuration are retained. Layout checks use the local review preview; no security exception or new deployment credential is introduced for marketing verification.
- **Action Needed from Owner:** Verify the public marketing and quickstart routes from an ordinary visitor session and confirm which demos intentionally require access. Recommended: preserve the approved marketing/demo separation and resolve any unintended marketing-page denial through the existing access-review process.
- **Affected Files:** `docs/cloudflare-privacy-launch-review.md`, `privacy/index.html`, `WEBSITE_UPDATE_PLAN.md`, `WEBSITE_OWNER_TASKS.md`.

## WEB-006: Choose conversion measurement

- **Category:** Deployment/Infra
- **Priority:** P2 (Nice to Have)
- **Current Default Implemented:** No new tracking script, analytics key, cookie, form collection or outbound event is added. Existing analytics/privacy behavior remains unchanged.
- **Action Needed from Owner:** Decide whether existing aggregate analytics are sufficient or approve a measurement plan for quickstart visits, demo launches and architecture visits. Recommended: begin with existing aggregate reporting; supply an approved provider/configuration and privacy disposition before adding event tracking.
- **Affected Files:** `index.html`, `privacy/index.html`, `WEBSITE_OWNER_TASKS.md`.

## WEB-007: Select downloadable and social diagram exports

- **Category:** Assets
- **Priority:** P2 (Nice to Have)
- **Current Default Implemented:** The website includes an authored SVG target-flow diagram, a readable HTML equivalent and a raster derivative for the existing illustration reference. The existing brand/social artwork remains; no new download CTA advertises a missing file.
- **Action Needed from Owner:** Choose whether to add a downloadable PNG/PDF and dedicated social crop, with approved dimensions and the same maturity disclaimer. Recommended: use SVG for the website, a high-resolution PNG for presentations/social use, and add PDF only if customers need a handout.
- **Affected Files:** `assets/ipw-unified-flow.svg`, `assets/iaap-drive-thru-product-model.webp`, `assets/iaap-hero.svg`, `assets/infrastructure-product-works-social.jpg`, `index.html`.
