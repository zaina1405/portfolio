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
