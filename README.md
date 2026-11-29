# infrastructureproductworks.github.io

Repository links on this public website must point only to repositories confirmed public. Do not link to private or internal repositories, including their files, issues, pull requests, releases, or raw-content URLs. Use the on-site product guidance where implementation sources are restricted. Verify repository visibility before adding or changing a repository link.

## Application user guides

Use benefit-focused wording across public pages, guides, diagrams, accessibility labels, and browser assets. Northstar's relationship view is **End-to-End Traceability**; Assurance's relationship view is **Connected Assurance**. Keep unnecessary implementation detail in restricted engineering documentation. Run `python3 scripts/audit_public_language.py` before publishing. This wording convention does not change record schemas, authorization checks, or evidence semantics.

The `/guides/` hub links to six complete application guides. Edit the public Markdown in `guides/content/`, then run `python3 scripts/build_guides.py` and `python3 scripts/validate_guides.py`. Commit the source and generated HTML together. CI checks that they remain synchronized and that guide links and section targets resolve.

Keep role responsibilities distinct from implemented access controls and authoring features. When a demo changes, walk the affected procedure and update its instructions and validation date. Console and Assurance include an expandable walkthrough; product pages link to the full guide next to the demo launch control. Northstar Signal includes OKR composition, bounded authorization, evidence lineage, backlog handoff, and benefit measurement. Storefront and Forge launch on their existing external hosts.

## Infrastructure product lifecycle

The canonical documentation-first model is the public thesis [Infrastructure Product Lifecycle](https://github.com/InfrastructureProductWorks/ai-powered-infrastructure-as-a-product/blob/main/docs/INFRASTRUCTURE-PRODUCT-LIFECYCLE.md). Keep `/operating-model/#product-lifecycle`, the product-page role summaries, `/portfolio/#lifecycle-roadmap`, and the six `guides/content/` lifecycle sections consistent with that model; rebuild guide HTML after source changes.

Lifecycle requirements are a design reference, separate from the live portfolio telemetry bundle. Do not mark lifecycle stages operational, invent delivery progress, or substitute design acceptance for implementation evidence. Preserve the distinction between product definitions/versions and customer instances, with separate investment, publication, execution, destructive-action, and retention authorities.

## Automatic portfolio updates

The portfolio page reads the atomic public bundle from this repository's `telemetry/portfolio-live` branch. Its publisher is scheduled every 15 minutes. While the page is visible, the browser checks for a new bundle every minute; returning to the tab or reconnecting also triggers a check. A failed check retries automatically and shows the dated fallback until current, valid data is available again.

**Feed updated** is the bundle's publication time; **Checked** is the browser's most recent completed check. **Last score assessment** is the date of the accepted roadmap assessment. Publishing a new bundle does not raise accepted completion percentages. Scores and forecast inputs change through the canonical evidence assessment process.

The browser rejects publication timestamps more than 60 minutes old or more than five minutes ahead of its clock. That freshness check is separate from structural publication validation, so archived evidence can still be validated without being presented as live. Roadmap filters and expanded sections survive a valid refresh, and unchanged content is not rebuilt solely because the publication timestamp advances.

Run `node scripts/test_portfolio_bundle.cjs` for refresh, recovery, freshness and rendering regressions, and `node scripts/test_portfolio_publication.cjs` for the public bundle contract. After editing `assets/portfolio.js`, update its content-addressed script reference in `portfolio/index.html`. Verify both the website deployment and a subsequent scheduled publication when closing out changes to this path.

## Search discoverability

Search discovery is intentionally limited to the public marketing, architecture, and insights pages enumerated in `sitemap.xml` and `scripts/validate_seo.py`. Run `python3 scripts/validate_seo.py` before proposing website changes. Keep canonical URLs, descriptions, and truthful structured metadata aligned on editable public pages. Homepage and Forge are included in the sitemap but are byte-pinned public contracts: their markup must not be rewritten or re-pinned solely for SEO without a complete independent security-contract review. Do not publish private implementation information, customer records, fictitious customer outcomes, or unsupported compliance claims in order to rank. Demo, legal, redirect, and support utility routes are intentionally excluded from the sitemap; this does not remove or disallow them.

## Website privacy and access review

The [Cloudflare privacy and launch review](docs/cloudflare-privacy-launch-review.md) records the dated configuration observations, processing/retention gaps and remaining browser acceptance checks. Public marketing and guides are separate from the email-gated demo paths. The website privacy notice explains that distinction and Cloudflare Web Analytics. This record does not activate inquiry intake, optional tracking, external log exports or production capabilities.

The [privacy-request handling procedure](docs/privacy-request-handling.md) separates login-log retention, identity/session handling, provider records and IPW copies. It defines target-specific authorization and completion evidence without enabling deletion or inquiry intake.
