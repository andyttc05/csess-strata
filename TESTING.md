# Verification

The interactive build was tested on the local HTTP server and again on [GitHub Pages](https://andyttc05.github.io/csess-strata/). The published HTML matched the local file byte for byte. The Chrome hero capture was identical on both origins.

[Local run](reviews/local.txt) · [Published run](reviews/published.txt) · [Screenshots](reviews/screens) · [Geometry checks](reviews/geometry.txt)

| Check | Observed result |
| --- | --- |
| Chrome 160 and Playwright WebKit 27.2 | Both completed the local and published browser suites without page exceptions, console errors or HTTP errors. |
| Layout | 1440 × 900, 1280 × 720, 1024 × 768, 768 × 1024, 844 × 390, 390 × 844, 360 × 740 and 320 × 568 passed horizontal bounds and artwork edge checks. |
| Direct manipulation | Mouse drag, arrow keys, zoom keys, Shift-wheel, automatic rotation, pause control, expanded view, Escape and returning to the signature exercised in both engines. Reset returned to the original sampled pixel values. |
| Touch | Both engines exercised tap selection and reset. Chrome also passed simulated one-finger drag and two-finger pinch. |
| Motion | Captured an intermediate frame distinct from the destination. Reduced-motion mode produced five distinct stable views. All 20 directed paths were sampled separately in geometry tests. |
| Content | Navigation to Studies and Identity, return links, About dialog, both downloads, local images and fonts exercised. A separate offline file-open check loaded the canvas and selected Beyond in both engines. |
| Accessibility | The automated axe scan of the main Chrome document reported zero violations. Keyboard controls and modal dismissal were tested separately. |
| Fallback | With WebGL 2 disabled at context creation, both engines decoded all five stills, labelled the still experience and hid rotation. |
| Exports | FFprobe identified a 405-frame, 13.5-second H.264 sequence at 1080 × 1080. Five transparent PNGs are 3200 × 3200 each. |

## Review changes

The first letter study let the E crossbar fill in and put the C in shadow. Adjusting the crossbar width and yaw restored their openings. The compact phone layout initially put the utility buttons below the first screen at 320 × 568. Reducing the header spacing and dropping the small exhibition label at that height now keeps every control visible. The final size checks were repeated after those changes.

## Limits

- Viewports and touch gestures were emulated on macOS. Physical phones, standalone Safari, Firefox, lower-power GPUs, screen readers and print production were not tested.
- The compact browser suite samples pixels and interaction states. It cannot certify every combination of interruption, device and angle. Fine parallel edges can shimmer in motion on low-density displays.
- The graphics fallback supplies stills. Without JavaScript the signature poster and editorial sections remain available.
- The knot and folded sheets have intentional intersections. Geometry tests verify consistent indexing, normal lengths and bounds, not physical manufacturability.
