# Palimoria current implementation plan

Status: 🟡 Active
Updated: 2026-12-19

## Current outcome

继续制作“停滞钟城 3D 探索世界”。当前主项目在浏览器中运行，以 Three.js / Vite 实现第三人称探索，以 Blender 制作场景、建筑、模型并导出 GLB。Unity 3D 路线已经停止，旧 Unity 工程只保留为历史参考。

## Current source of truth

- 主工程：`Stagnant-Clock-City`
- 实现源：`Stagnant-Clock-City/src`
- Blender 源文件与导出工具：`Stagnant-Clock-City/blender`
- 浏览器资产：`Stagnant-Clock-City/public`
- 设计与验证依据：`Stagnant-Clock-City/design`
- 新电脑交接：`PROJECT_HANDOFF.md`
- 历史 Unity 工程：`05_Unity项目/PalimoriaDemo`（已停用，不作为继续开发入口）

## Verified baseline

- 🟡 已形成可运行的浏览器 3D 停滞钟城原型。
- 🟡 已覆盖东门、维修街、积水庭院、交错桥、塔前庭与旧擒纵室等主要探索空间。
- 🟡 已具备第三人称移动、第一/第三人称切换、地图、摄影、观察、交互提示和复位等基础能力。
- 🟡 Blender 中保留全城静态场景、巨钟塔、分区模型与导出脚本。
- 🔵 已有路线、控制、画面、截图和性能验证脚本及记录，仍需要持续人工试玩验收。
- ✅ 浏览器生产构建可成功生成。

## Active work

1. 🟡 继续“制作停滞钟城3D探索世界”对话中的五区空间与视觉完善。
2. 🔵 完整人工步行评审东门至塔前庭，确认镜头、路线宽度、转折识别和地标重获。
3. 🟡 根据评审证据修改 Blender 场景/导出物与浏览器实现。
4. 🔵 复核现有路线、控制、截图与性能测试在新电脑上的可重复性。
5. ⬜ 统一 Blender 源、GLB 导出物、`src` 场景组织和设计文档之间的版本关系。
6. ⬜ 五区空间体验通过验收后，再确定战斗接入和下一阶段内容；当前不扩展第二地区。

## Working rules

- 浏览器是当前运行、试玩和验证环境；Blender 是主要 3D 制作环境。
- 修改静态城市或钟塔时，保留可编辑 Blender 源和可重复导出流程，不只提交最终 GLB。
- 修改浏览器项目后至少执行 `npm run build`；行为或路线变化需运行对应自动验证并进行人工试玩。
- 不把旧 Unity 任务、MCP 工具或 EditMode 测试当作当前阻塞项。
- 不把 Demo 扩大为完整开放世界，不提前制作第二地区、服务器或多人系统。

## Current acceptance conditions

- 新电脑可通过 `npm ci` 与 `npm run dev` 启动项目，并可通过 `npm run build` 生成生产构建。
- 玩家能连续走通当前主要路线，无阻断碰撞、严重卡死或不可接受的镜头问题。
- 五区在空间轮廓、地标与路径节奏上可辨认，停滞钟城主题清晰。
- Blender 源文件和导出流程可在目标 Blender 版本中复现关键资产。
- 自动验证结果与人工试玩结论均有记录；未完成验证的内容不得标记为 ✅。

## Out of scope now

- 恢复 Unity 3D 开发路线。
- 第二地区或完整世界制作。
- 完整战斗系统接入。
- 服务器、多人和开放世界流送。
- Steam 上传或公开发布。
- 动态昼夜和动态天气。
