# Palimoria repository instructions

## Project

- Unity project: `05_Unity项目/PalimoriaDemo`
- Required editor: Unity `6000.3.23f1`
- Technology: C#, Unity, Git, Git LFS
- First release target: Steam Windows x86-64
- Current scope: a controlled vertical-slice Demo, not a full open world
- Current world task: first-stage blockout and validation of Clock City

## Before editing

- Read `git status`, this file, the relevant project documentation, and the Unity department Notion page.
- Preserve user changes. Never overwrite a dirty scene or generated asset without checking its current values and generator source.
- Do not change confirmed gameplay, world rules, target player, technology stack, or Demo scope without product confirmation.
- Prefer the smallest change that satisfies the current acceptance criteria.
- Keep Unity development, visual design, 3D asset production, and game-design decisions as separate outcomes.

## Unity implementation

- Keep runtime code simple, testable, and maintainable.
- Gradually separate Player, Combat, Enemy, Encounter, Vocabulary, UI, and Save responsibilities.
- Use ScriptableObject for static configuration and versioned JSON for small learning/save records.
- Do not permanently hard-code target words, enemy lists, or damage multipliers.
- Preserve `.meta` files and Unity text serialization.
- For generated scenes, update the generator rather than relying only on manual scene edits.

## Unity verification

- Confirm the required Unity version before work.
- Wait for import and compilation to finish; report every compiler error.
- Run the relevant EditMode tests when available.
- Run the relevant PlayMode, route, or manual validation for behavior changes.
- For visual changes, capture the defined review viewpoints and a walkthrough when required.
- A route that is merely technically passable is not accepted if its usable width or intended approach is unreasonable.
- Report skipped verification explicitly. Do not mark work complete based only on successful compilation.

## MCP safety

- Prefer project-specific Unity MCP tools with structured inputs and outputs.
- Read-only inspection tools may run by default.
- Scene rebuild must have a preview/diff step and must refuse to overwrite unsaved user changes.
- Tests and capture tools must restore Play Mode, time scale, and editor state on failure or timeout.
- Do not expose tools for arbitrary C# execution, arbitrary menu execution, unrestricted deletion, shell execution, or URL imports.
- Do not enable automatic approval for destructive Unity MCP tools.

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

- Update the Unity department Notion page after material implementation, verification, decisions, or milestone changes.
- Use the project status vocabulary exactly: ⬜, 🟡, 🟠, 🔵, ✅, 🔴.
- Only checked and accepted work may be marked ✅.
- Update headquarters and the M0–M11 node table only when project stage or milestone state actually changes.
- Record affected departments when a technical decision changes their required inputs or outputs.

## Current permanent boundaries

- Do not build servers, multiplayer infrastructure, dynamic day/night, dynamic weather, full open-world streaming, or a complete tower interior for the current Demo unless evidence and product approval require it.
- Keep the existing combat Demo operational in scenes that do not contain the Clock City blockout builder.
- Do not migrate render pipelines as a side effect of visual work.
