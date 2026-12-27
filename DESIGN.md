# Strata

The [supplied logo](docs/assets/original.png) poses a small puzzle. Start at the upper right and trace the C anticlockwise. At the foot, the stroke turns back into the space it just enclosed. That return makes the S. The planes that describe depth also leave the order of the folds open to interpretation.

The exhibition stretches that moment into a change of viewpoint. Seventeen violet sheets describe the same line. A person facing the stack can read the mark. Someone turning it sees the intervals between the sheets draw a new set of lines.

## Six studies

![Six paths, three times each](reviews/studies.png)

Read each row as two groups of three, from left to right. Each group samples a turn through roughly 63 degrees. The studies use an earlier lighting model so their silhouettes can be compared under the same conditions.

| Study | What the turn revealed | Decision |
| --- | --- | --- |
| A · Bent strip | The quietest silhouette, very close to the printed mark. Almost all its weight disappears edge-on. | Keep the path. |
| B · Solid beam | Strong volume, but the inner stroke closes against the back wall. The mark reads mainly as G. | Borrow the fine bevel. |
| C · Strata | A small turn uncovers a second drawing in the gaps. The broad face still holds the mark together. | Develop this one. |
| D · Recursion | Nested Cs make a compelling tunnel. The outer letter conceals most of the smaller ones as the turn continues. | Keep as a study. |
| E · Torsion | The glint travelling around the reverse bend is especially graceful. The strip goes very thin near the S. | Borrow the changing width during motion. |
| F · Filaments | Four interlaced paths give an airy outline. Their intersections multiply too quickly to follow by eye. | Retain the layered rhythm at a lower contrast. |

## From strip to sculpture

[Material comparisons](reviews/materials.png) exposed two failures. Closely packed slices lost their separation at grazing angles, and the brightest reflection bleached the top fold. The [second lighting pass](reviews/signature.png) softens the white peak and leaves a darker violet inside. The final signature spaces 17 sheets at 0.122 model units with a turn of about 0.63° per sheet. This slight misalignment separates the terminals while keeping a single outer contour.

The [first](reviews/folds-v1.png) and [second](reviews/folds-v2.png) transition sheets trace the evolution of the letters. C pulls the return stroke out into a wide opening. S tightens the ends around a diagonal. E doubles back to form its crossbar. The two halves narrow near that turn, leaving a slit of light. Beyond winds the open stroke around a trefoil-like path whose ends nearly meet.

Those five readings are designed states. Dragging changes the viewpoint. Choosing another state changes the actual geometry. A free rotation alone will not reveal every letter.

Each path is sampled at 288 equal arc-length intervals. The same vertex indices follow the stroke during every change. Halfway through a transition the sheets spread, narrow and bow in depth, then settle. Lighting comes from analytic bands in a custom shader. The renderer checks the projected bounds of every sheet and includes the radius of the swept section before applying zoom. The camera is orthographic to keep the graphic proportions intact.

The sheets can pass through one another. A fixed manufacturing mesh would lose both the changing path and the material, so the reproducible artwork lives in [the form](src/form.js), [renderer](src/renderer.js) and [motion controls](src/app.js).

## Back to paper

![Original and refined marks, avatar, poster and sizes](reviews/identity.png)

The original alternates broad violet planes with deep plum returns. The new [seven-plane SVG](docs/assets/mark.svg) retains that sequence. Its diagonals share a 3:5 slope, both terminals end at the same horizontal coordinate, and the channel between the two upper arms stays open without shading. The single-colour master is one closed path. The original wordmark remains intact in the reference. Inter sets the new exhibition titles and IBM Plex Mono sets captions.

| Use | Preferred master | Reason |
| --- | --- | --- |
| Shirts, embroidery and single-ink merchandise | [Ink](docs/assets/ink.svg) or [white](docs/assets/white.svg) | One contour avoids registration seams between colours. Proof the narrowest internal gap on the chosen fabric. |
| Social avatar | White on violet #6526BA | Keep the point and terminals inside the circle with roughly one fifth of its diameter clear on each side. |
| Website icon | [Violet](docs/assets/violet.svg) | At 16 px the upper channel approaches one pixel. Use 24 px or larger when the layout allows. |
| Stickers | Colour mark with a clear perimeter | A simple outer cut keeps the narrow return inside the sticker. |
| Posters | [Signature](renders/Signature.png) plus a single-colour credit | The layers survive at large scale. The flat credit stays legible from a distance. |

Screen proofs guide these choices. Ink spread, embroidery, die cutting and printed colour need physical proofs.
