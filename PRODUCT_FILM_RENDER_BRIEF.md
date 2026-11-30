# Comfy product concept sequence

## Purpose and accuracy

The website uses a pre-rendered Canvas image sequence to present a studio-lit exterior pad concept. It uses the supplied stack-of-pads image as a silhouette reference only; it does not represent a verified Pure Day or Overnight SKU. The exploded section consists of eight generic visual sheets and must always carry the visible disclosure that it is a concept, not Comfy's official construction diagram.

Do not label the sheets as product layers or add claims about materials, safety, performance, biodegradability, or environmental impact without documentation approved by Comfy.

## Storyboard and assets

- `public/frames/frame_001.webp` through `frame_030.webp`: one slow 360-degree turntable.
- `public/frames/frame_031.webp` through `frame_060.webp`: the generic sheets separate progressively along Blender's Z axis; the upper surface carries a mint `#4DB6AC` visual accent.
- Every frame is 1080×1080 WebP, rendered with Blender Cycles and denoising. The generated `.blend` source is kept in ignored `.tools/renders/`, not served from `public/`.
- Run `scripts/render_blender_pad.bat` on Windows after extracting the official Blender 4.5 LTS portable ZIP into `.tools/blender-4.5.17-windows-x64/`. Or set `COMFY_BLENDER_EXE` to another Blender executable. Direct CLI use: `blender --background --python scripts/render_blender_pad.py -- --output-dir public/frames`.

## Website behavior

- The Canvas selects the nearest of 60 frames from GSAP ScrollTrigger progress and paints at most once per animation frame.
- Desktop pins the product stage for a 2000px scrub distance. Mobile maps native scrolling to the sequence without pinning. A keyboard and touch range input offers direct frame control; there is no autoplay.
- Load the first frame immediately, nearby frames when the section approaches, and warm the remaining image cache during idle time. Keep the last decoded frame visible while a requested frame loads.
- With reduced motion enabled, show the poster frame and omit scroll motion and the scrub control.
- Keep the concept disclaimer visible in the Canvas area and in the accompanying text.

## Performance limits

Sixty 1080px WebP images cannot guarantee sub-second transfer or zero dropped frames on every connection and device. The implementation prioritizes the poster and nearby frames, then loads the rest progressively. The Canvas renders on `requestAnimationFrame`; perceived smoothness depends on network, image decode, browser refresh rate, and device performance.

## Render inputs to improve accuracy later

For a SKU-accurate scene, replace the generic geometry only after receiving an approved product sample from multiple angles or an authorized CAD/GLB/Blender model, and a clean approved package/logo file if packaging is shown. Update the concept disclosure only after Comfy confirms the scene reflects the actual product.
