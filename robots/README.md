# Robot CAD viewer

`/robots/frc` (or `/robots/ftc`) is the robot page; `/robots/frc/3d` is the interactive 3D model
(clean links come from `vercel.json`; `story.html?robot=frc` and `index.html?robot=frc` still work).
Deep links: `?robot=frc&part=intake&explode=0.5`.

## Adding a real model

1. Export the robot as **GLB**. In Onshape: right-click the top-level assembly → Export → GLTF/GLB.
   Each subsystem must be its own named sub-assembly (Drivetrain, Intake, Elevator, ...).
   Hide fasteners and small hardware first to keep the file small.
2. Compress it (target under ~15 MB):
   `npx @gltf-transform/cli optimize robot.glb robots/models/paperweight.glb --compress meshopt --simplify true`
3. In `robots.js`, set `model: 'models/paperweight.glb'` and make the `subsystems` keys
   match your sub-assembly names (matching ignores case, spaces, `_` and `-`).
   Edit each `label` and `blurb`.

three.js r170 is vendored in `vendor/three/` (MIT, see `vendor/three/LICENSE`) so the site has no CDN dependency.

## Story page extras (story.html)

All optional, all set in `robots.js`. Media paths are relative to the robot's `renders` folder unless they start with `/` or `../`.

- **Switch under a step** (`tabs`): flips the picture and cross-fades the text. Paperweight's intake uses it for V1/V2,
  and the `build` step uses it for Electrical/Manufacturing. A tab with `main: true` shows the step's own render or
  turntable; any other tab shows its `img` or `video`, or a "Render coming soon" card until you add one.
  Add a tab for a new topic and it just appears.
  `spin: { name: 'intake-v1', rings: 6 }` on a tab gives it its own turntable from `spin/<name>/` (36 frames per height).
  Flipping between two turntables keeps the angle and height you were looking from.
- **Software / features** (`features.items`): text on one side, a video or image on the other, alternating sides.
  `media: { video: 'clip.mp4', poster: 'clip.jpg' }` or `media: { img: 'shot.webp' }`. No media = placeholder card.
- **See-through clips**: add `safari: 'clip.webp'` (animated) and `poster` next to a tab's `video: 'clip.webm'`. Safari can't
  show transparent webm, so it gets the webp. They only load and play while their tab is showing.
- **Videos**: `heroVideo` puts a looping clip behind the hero, and `video` on any step replaces its still.

## Background videos anywhere

`js/bg-video.js` is on the home page and the robot pages. Add `data-bg-video` to any element and a muted looping video
plays behind its content. It only downloads when it gets near the screen and pauses when it leaves.

```html
<section data-bg-video="videos/clip.webm, videos/clip.mp4" data-poster="images/clip.jpg" data-dim="0.45">…</section>
```

`data-dim` (0–1) darkens it for readable text, `data-fit="contain"` shows the whole frame. On other pages, add
`<script src="js/bg-video.js"></script>` before `</body>`.
