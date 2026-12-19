# Palimoria repository instructions

## Project

- Current project: `Stagnant-Clock-City`
- Current production route: browser 3D runtime + Blender content creation
- Technology: JavaScript, Three.js, Vite, WebGL, Blender, Playwright, Git, Git LFS
- First release target: Steam Windows x86-64
- Current scope: a controlled vertical-slice Demo, not a full open world
- Current world task: continue building and validating the Stagnant Clock City 3D exploration world
- Unity development is discontinued. `05_Unity项目/PalimoriaDemo` is retained only as historical reference.

## Before editing

- Read `git status`, this file, the relevant project documentation, and the current 3D production/development Notion page.
- Preserve user changes. Never overwrite a dirty scene or generated asset without checking its current values and generator source.
- Do not change confirmed gameplay, world rules, target player, technology stack, or Demo scope without product confirmation.
- Prefer the smallest change that satisfies the current acceptance criteria.
- Keep browser implementation, visual design, Blender asset production, and game-design decisions as separate outcomes.

## Current implementation

- Keep browser runtime code simple, testable, and maintainable.
- Gradually separate Player, Combat, Enemy, Encounter, Vocabulary, UI, and Save responsibilities.
- Use versioned JSON for small configuration, learning, validation, and save records.
- Do not permanently hard-code target words, enemy lists, or damage multipliers.
- Preserve editable Blender sources and repeatable export scripts.
- For generated scenes or assets, update the source/generator rather than relying only on manual edits to exported GLB or `dist`.

## Browser and Blender verification

- Run `npm run build` after implementation changes and report build failures or important warnings.
- Run relevant Playwright route, control, screenshot, or performance checks for behavior changes.
- Validate Blender source/export scripts when scene or model assets change.
- For visual changes, capture the defined review viewpoints and a walkthrough when required.
- A route that is merely technically passable is not accepted if its usable width or intended approach is unreasonable.
- Report skipped verification explicitly. Do not mark work complete based only on successful compilation.

## Historical Unity material

- Do not resume Unity implementation, Unity MCP work, EditMode tests, or Unity route validation unless the project owner explicitly changes the technical direction again.
- Existing Unity files and test records may be consulted for historical route and spatial decisions.

## Assets

- Generated AI models are prototypes until topology, UVs, rig, materials, licensing, animation compatibility, LOD, and performance are checked.
- Use Git LFS for binary art, model, audio, video, and PDF assets.
- Do not commit Unity cache folders, local builds, crash logs, credentials, or reproducible frame sequences.

## Git

- Work from a clean or understood worktree.
- Make focused commits after relevant verification.
- Never rewrite or discard user history without explicit authorization.
- Use annotated tags for verified milestones.
- Push only after checking the staged diff and confirming no secrets or generated caches are included.

## Documentation and status

- Update the relevant development or 3D production Notion page after material implementation, verification, decisions, or milestone changes.
- Use the project status vocabulary exactly: ⬜, 🟡, 🟠, 🔵, ✅, 🔴.
- Only checked and accepted work may be marked ✅.
- Update headquarters and the M0–M11 node table only when project stage or milestone state actually changes.
- Record affected departments when a technical decision changes their required inputs or outputs.

## Current permanent boundaries

- Do not build servers, multiplayer infrastructure, dynamic day/night, dynamic weather, full open-world streaming, or a complete tower interior for the current Demo unless evidence and product approval require it.
- Keep the existing combat Demo operational in scenes that do not contain the Clock City blockout builder.
- Do not migrate render pipelines as a side effect of visual work.
