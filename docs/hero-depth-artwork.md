# Layered hero artwork

## Purpose and scope

This is a presentation enhancement of the approved IPW Drive-Thru illustration.
It separates original image pixels into foreground, working-floor and background
layers, highlights a selected station, and adds a short response along part of
the existing cyan lane. It does not depict a live transaction or change the
published capability status of any product.

The original PNG, both responsive WebP variants, alternative text, conceptual
scope caption and full-size illustration link remain unchanged. The original
responsive picture stays underneath the optional decoration and remains the
fallback when loading, decoding or enhancement fails.

## Generated repair plate

- Asset: `assets/ipw-hero-depth-backplate.webp`
- Dimensions: 1672 × 941, matching the approved hero.
- Size: 340,010 bytes.
- SHA-256: `2294e9857a37f4115dba09893f75ffa7f1ff0743ccb0425b4826ed82cc683974`
- Source image: `assets/ipw-drive-thru-hero.png`, SHA-256
  `e95cddd7da20d9e85a4f552ef47146b580f722512fb5ce21705c43194119d9f2`.
- Method: built-in image-generation editing tool, December 1, 2026; the generated
  repair plate was converted to WebP at quality 86 for the website. The approved
  source PNG remains unchanged. No Python raster retouching, image warping or
  replacement of the approved visible foreground.
- Role: repaired windows, pavement and planting behind the foreground. The
  derivative is covered by original-image clipping layers, except for small
  gaps exposed by relative movement. It is not the site's primary hero image.

### Exact generation prompt

> Use case: precise-object-edit. Asset type: hidden background repair plate for a layered website hero. Input image 1 is the edit target, the approved IPW Drive-Thru illustration. Preserve its exact wide composition, camera, perspective, all architecture and the upper Northstar leadership area. Remove ONLY the entire near foreground group: the dark blue car and its driver/developer at the lower left; the white 'A secure app environment' speech bubble and its pointer; the floating blue Copilot panel; and the entire Storefront touchscreen kiosk including its sign, frame, support stand and base. Cleanly reconstruct the plausible building windows, pavement, landscaping and working-floor background that those foreground objects were hiding. Leave the Forge worker, robots, Guard arch, Console worker and Assurance worker and their stations unchanged. Do not move, redraw, resize or relabel any other station or sign. Keep all lighting, colors and textures aligned to the original. The result is a BACKGROUND PLATE ONLY: no replacement car, person, kiosk or callouts; no additional writing, logos or objects. Keep the original full framing, approximately 1672 by 941 landscape. This derivative will be mostly covered by the original artwork; its repaired regions must be seamless around the original foreground silhouette.

## Presentation contract

The decorative inline SVG is hidden before enhancement and has no initial image
`href` values. Two hidden native HTML image sentinels load only for eligible,
enabled desktop depth. The controller checks the fixed same-origin source paths
and both raster images' load/decode results before showing the art. It never
fetches a third-party image or replaces the original picture.

All station names remain baked into their original architectural surfaces.
The foreground contains the developer/car, callouts and complete Storefront
kiosk. Forge, Guard, Console and Assurance stay with the working floor;
Northstar stays with the upper architecture. The layer geometry is editable SVG
markup in `index.html`, not a generated technical diagram.

Station highlights are decorative selected-state emphasis. The finite cyan-lane
response follows part of an existing visual feature, not a technical dependency
or runtime execution chain. It runs only for a qualifying user selection, never
as an unattended loop. The depth switch and reduced-motion preference govern
movement; product descriptions remain independent of the effect.
