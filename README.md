# CSESS — Beyond Dimensions

[Visit the exhibition](https://andyttc05.github.io/csess-strata/) · [Watch the fold sequence](renders/Folds.mp4) · [Design notes](DESIGN.md) · [Verification](TESTING.md)

![CSESS exhibition with a layered purple sculpture](reviews/screens/chrome.png)

A single folded stroke runs through seventeen sheets. Drag to rotate the stack, or choose **Signature**, **C**, **S**, **E** and **Beyond** to change its geometry. Each sheet follows the same evolving line at a slightly different angle.

## Controls

- Drag with a mouse or a finger. Focus the sculpture and use the arrow keys for small turns.
- Pinch, press + or −, or hold Shift while scrolling to zoom. A plain wheel also works in the expanded view.
- Keys 1 through 5 choose a perspective. Home restores the signature and its camera. Escape closes About or leaves the expanded view.
- The triangle starts continuous rotation. The circular arrow resets. The corner icon expands the artwork inside the page.
- Reduced motion skips automatic transitions. If WebGL 2 is unavailable, the controls switch among five labelled still views.

## Project map

| Location | Contents |
| --- | --- |
| [docs](docs) | Self-contained static site. Open index.html locally or serve this folder. |
| [docs/assets](docs/assets) | Supplied original.png, colour mark, ink, violet and white SVG and PNG variants, studies, fallback renders, local fonts and licence notices |
| [src](src) | Path construction, mesh sweep, shader code, camera and interaction state |
| [studio](studio) | Prototype, export and browser test scripts |
| [renders](renders) | Five transparent 3200 × 3200 PNGs and a silent 1080 × 1080 H.264 loop |
| [reviews](reviews) | Exploration sheets, refinement passes and captures of the actual website |

## Run and reproduce

Use a recent Node.js version with npm, Python 3 for the preview server and Chrome for exports. FFmpeg with libx264 is needed for the MP4 only. The published site needs none of these dependencies.

```sh
npm ci
npm run build
npm start
```

Open http://localhost:4173/ and leave the server running. In another terminal run the following as needed.

```sh
npx playwright install webkit
npm test
npm run geometry
npm run brand
npm run studies
npm run render -- --movie
```

The export scripts replace their corresponding generated assets. Rebuild after edits to src. The website contains the built JavaScript so no server-side build is required. Local font files come from the Latin normal builds of Inter Variable and IBM Plex Mono Regular. Three.js supplies the vector and matrix operations. All runtime assets are local.

## Publish

The GitHub Pages source is the **main** branch, **/docs** directory. Commit the built files alongside their source. Push to main to publish. To host elsewhere, upload the contents of docs without changing the relative paths. To rerun the browser checks against another origin, set EXHIBITION_URL to its complete URL with a trailing slash before running npm test.
