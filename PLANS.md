# Palimoria current implementation plan

Status: 🟡 Active
Updated: 2026-11-06

## Current outcome

Deliver a technically reliable Clock City stage-one blockout in which the third-person character can follow the intended route from Z01 to Z05, with useful review media and repeatable validation. Preserve the existing combat Demo and avoid expanding the confirmed Demo scope.

## Verified baseline

- GitHub private repository and Git LFS baseline established.
- Baseline tag: `clock-city-blockout-v0.1`.
- Clock City exists as an independent Unity scene.
- CharacterController route validation reaches Z05.
- Z02→Z03 and Z04→Z05 approach problems reported by the project owner have been corrected in the generator.
- Day and dusk review screenshots and a continuous walkthrough are available.
- Unity MCP relay is configured for the project.
- `palimoria_get_project_state` and the preview-gated `palimoria_rebuild_clock_city` tools are implemented and protocol-tested.

## Active work

1. ✅ Install and configure Unity MCP for the Palimoria Unity project.
2. ✅ Add safe project-specific state and preview-gated rebuild tools.
3. ⬜ Add `palimoria_validate_clock_city_route` with bounded start/status results.
4. ⬜ Add EditMode tests for stable Clock City control points and generator invariants.
5. 🔵 Complete a normal local manual walkthrough for camera comfort and route readability.
6. Continue only evidence-based blockout corrections; do not add gameplay or final art assets.

## First MCP tool set

Implement in this order:

1. `palimoria_get_project_state` — read-only project health report.
2. `palimoria_rebuild_clock_city` — preview first; replace only after explicit selection and dirty-scene checks.
3. `palimoria_validate_clock_city_route` — structured route results and precise failure segment.
4. `palimoria_capture_review_media` — fixed viewpoints, lighting presets, and capture manifest.
5. `palimoria_run_tests` — bounded EditMode/PlayMode execution.

Deferred until asset and build requirements are defined:

6. `palimoria_validate_assets`.
7. `palimoria_build_demo`.

## Acceptance conditions for the current stage

- Unity compiles with no new errors.
- The route validator follows the intended corridor and stair/ramp approaches, not side gaps.
- The final scene leaves validation runners disabled.
- Manual walkthrough identifies no blocking collision or severe camera overlap.
- Review screenshots and walkthrough correspond to the same saved scene.
- Git changes are focused, reviewed, committed, and pushed.
- Notion records distinguish verified work from work still awaiting human evaluation.

## Known risks

- The project currently reports Built-in Render Pipeline while product documentation targets URP; migration requires a separate approved task.
- Human camera comfort and final effect-image similarity remain subjective checks.
- Unity MCP direct connections require approval inside the Unity Editor and can be revoked after script-domain reloads.
- Generated character assets are not production-ready without a Blender and Unity validation pass.

## Out of scope now

- Final character production.
- Full city art replacement.
- Server or multiplayer systems.
- Open-world streaming.
- Steam upload or public release.
- Dynamic day/night or weather.
