# Website design contract review

## Scope and publication disposition

This work refines the existing public homepage, Northstar marketing page, and
portfolio dashboard. It adds an original IPW design guide, clearer customer
paths, readable product explanations, visible keyboard focus, and responsive
navigation. It introduces no runtime dependency.

The homepage remains an intentionally public contract. This change does not
copy private implementation code, prompts, entitlements, regression fixtures,
or operational coordinates into the website. Synthetic-demo and evidence
boundaries remain in place. It grants no production, deployment, intake, or
commercial authority.

## Reviewed homepage source

The manual digest update follows the reviewed-source maintenance procedure in
[the extraction-resistance contract](public-extraction-resistance.md) and
[the privacy launch review](cloudflare-privacy-launch-review.md).

An independent source reviewer examined the complete proposed homepage and its
exact public spans against base commit
`42c343c7e27b735b19a3060e04fa7b7b2d12268b` before the digest was changed.

| Source | SHA-256 |
| --- | --- |
| Previous `index.html` | `1712d0d3c72d3e5d74eae26cf6a37546a9fd858efbc94fd9c9edaf1e3ae67072` |
| Reviewed `index.html` | `d819e9a60b2e370562d93ec33e8b288f8d21dab558e76177de390efbcaa1889f` |

The independent review confirmed:

- All 25 original homepage sections remain; 22 are byte-identical. The other
  changes promote and wrap the original introduction, correct the featured
  product heading level, and add the demos anchor.
- Existing visible words, destinations, images, and background-image URLs are
  retained. New homepage destinations are internal.
- The homepage contains no scripts, forms, iframes, or event-handler attributes.
- The sole intentional public-name exception remains the existing exact preview
  href, occurring once and unchanged. No exception span was added.
- The footer is byte-identical. The six Northstar CSS selector changes match
  its heading-level change from `h1` to `h2`.
- Shared styling does not newly conceal substantive content, warnings, or
  evidence boundaries. The skip link becomes visible when focused.

The reviewer also evaluated the candidate binding in memory. Exact reviewed
path and bytes were accepted; a missing pin, wrong path, changed text or bytes,
appended content, and modified preview destination were rejected.

Only the homepage digest entry changes in the reference scanner. URL rules,
allowed repositories, exception patterns, other source pins, security tests,
publication manifests, and CI workflows are unchanged. This reviewed source
update does not create a general exception for future homepage edits.

## Validation boundary

Local source and browser checks supplement the normal pull-request gates.
Independent source review does not replace required CI, Codex review, resolved
review threads, branch protections, or verification of the merged main commit.
Portfolio data, calculations, and executable scripts are unchanged.
