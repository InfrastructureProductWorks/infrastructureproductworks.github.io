# Homepage Drive-Thru artwork

## Owner direction and source

The owner supplied and selected “IPW Drive-Thru: From Intent to Delivery.png”
on November 30, 2026 for the homepage hero, with coordinated icons and no
removal of existing website content.

The unchanged original is `assets/ipw-drive-thru-hero.png`, 1672 × 941 pixels,
2,653,700 bytes. Its SHA-256 is
`e95cddd7da20d9e85a4f552ef47146b580f722512fb5ce21705c43194119d9f2`.
This is owner-supplied conceptual artwork, not a production screenshot or
evidence of accepted deployment, approval authority or released integration.

## Delivery and layout

`index.html` presents the complete image after the existing heading and primary
actions. The existing explanatory copy and detailed availability statement
remain directly below it. No overlaid text, crop, recoloring or replacement of
the artwork's contents is used. The caption identifies target architecture,
including conceptual Copilot-assisted ordering and connected execution, and
links to the current capability matrix.

The responsive `picture` uses `assets/ipw-drive-thru-hero-836.webp` at 836 pixels
and `assets/ipw-drive-thru-hero.webp` at the original 1672 pixels. The PNG remains
the fallback and the explicit full-size destination. The hero has intrinsic
dimensions and eager/high-priority loading. A native link lets phone visitors
inspect the original illustration using their browser's image zoom.

The former `ipw-product-workflow.svg` picture, mobile source,
`ipw-hero-visual.webp` fallback, alternative text and complete caption remain
together in the architecture section's request-to-evidence disclosure. Its
image now loads lazily. Existing architecture, product and social images remain.

## Coordinated icon family

The same 100 decorative icon placements across the homepage, Crossplane,
operating model, Forge, Storefront and Guard use 48-unit SVG panels with navy
and glass-blue surfaces, silver edges and restrained cyan highlights. White
glyphs retain their semantic roles. Green checks identify Guard/evidence roles;
they do not present a live validation outcome.

Each SVG has `aria-hidden="true"` and `focusable="false"`; neighboring visible
HTML labels and native controls retain the meaning and behavior. Local gradient
IDs include a page and placement prefix so repeated glyphs do not collide.
Icons contain no scripts, external resources, fonts or animation. Badge icons
keep their established 36–42 pixel footprint; smaller catalog/tab icons use
28 pixels for legibility. CSS remains scoped to this icon family.

## Maintenance

Keep the original PNG unchanged. Regenerate delivery sizes with ImageMagick:

```sh
magick assets/ipw-drive-thru-hero.png -define webp:method=6 -quality 96 assets/ipw-drive-thru-hero.webp
magick assets/ipw-drive-thru-hero.png -resize 836x -define webp:method=6 -quality 94 assets/ipw-drive-thru-hero-836.webp
```

Do not place critical instructions solely in the raster image. Keep product
roles, capability limits and navigation available as ordinary page content.
Preserve all existing copy, links, media, image alternatives and section targets
when refining the layout. Verify phone, tablet and desktop rendering and native
keyboard behavior. Full-source review of the homepage and Forge remains
required before any reviewed-source digest maintenance.

## Visual review

The homepage was inspected at 320, 390, 768 and 1440 pixel review widths. The
complete hero composition remained visible without document overflow, and the
browser selected the intended responsive resource. The full-size link opened
the original 1672 × 941 PNG. The retained workflow disclosure opened with Enter,
closed with Space and retained a visible keyboard focus outline; its phone SVG
loaded when the figure entered view. Shared icons rendered at their intended
28, 36 and 42 pixel sizes, and the Guard-local badges rendered at 36 pixels.

The desktop viewport capture below records the reviewed page. The illustration
continues below the viewport; the page itself does not crop the source image.

![Reviewed homepage with the owner-selected Drive-Thru hero](visual-reviews/drive-thru-homepage-desktop.jpg)
