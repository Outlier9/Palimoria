# Hi3D 角色资产技术评估 v0.1

日期：2026-11-06  
状态：🔵 待技术验证

## 结论

Hi3D 可用于生成角色、同行者、服装和道具的高模原型，但当前生成结果不能直接作为 Palimoria 的正式可动画角色导入 Unity。

右侧高清面部结果可作为脸部比例、五官和材质方向参考；左侧全身结果可用于验证轮廓、服装分层和配色。两者不能直接拼接，必须在统一的完整多视图角色设计上重新生成或人工建模。

## 已确认能力

- 官方 API/MCP 支持单图和 2–4 张多视图生成。
- 支持 OBJ、GLB、FBX、STL、USDZ、3MF 输出。
- 支持 PBR 纹理、目标面数和 v3.0 Quality/Master。
- 网页端提供 None、A-Pose、T-Pose 选项。
- 当前 Codex 配置已存在 `hi3d` MCP，地址为 `https://agent.hi3d.cn/mcp`，状态为 enabled/OAuth；本会话尚未暴露 Hi3D 工具，预计需要完成 OAuth 或重启 Codex 后重新发现工具。

## 当前结果为什么不像目标动漫角色

1. 单图输入无法稳定确定侧面、背面、发型体积和衣物层次。
2. 自动生成更偏高密度重建网格，不天然满足关节环线、面部表情和布料变形拓扑。
3. 眼睛、睫毛、眉毛、头发需要独立游戏资产和专用材质，不能只依赖一张烘焙贴图。
4. “原神式”观感来自统一比例、精修模型、法线/阴影控制、分层头发、面部光照与 Toon Shader，不是单纯增加面数或纹理分辨率。

## 建议生产流程

1. 美术先提供同一角色的完整正面、侧面、背面和 T-Pose/A-Pose，保证服装和发型结构一致。
2. Hi3D 使用 v3.0 Quality/Master、多视图、T-Pose、PBR，生成高模基底；不要一次生成多个不一致的角色视图后拼接。
3. Blender 中完成重拓扑、对称、UV、眼球/睫毛/头发拆分、服装穿插处理和烘焙。
4. 使用统一 Humanoid 骨架规范完成 Rig、蒙皮与基础表情；先验证 Idle、Run、Turn、Attack 四类动作。
5. Unity 中导入 FBX，配置 Humanoid Avatar、材质和碰撞体，并用项目专用 Toon Shader 做风格验证。

## Demo 最小验证范围

- 只选一位同行者或主角替身。
- 目标为单套服装、单骨架、一个基础发型。
- 先做 30k–80k 三角面的游戏模型测试，不追求最终面数。
- 先验证 2K 贴图、面部读感、共享骨架和动画变形。
- 未通过 Unity 转身、跑步和近景面部测试前，不批量生成其他角色。

## 验收清单

- [ ] 正/侧/背/T-Pose 结构一致。
- [ ] 网格无明显洞、粘连、漂浮面和左右不对称错误。
- [ ] 肩、肘、膝、胯具有可变形环线。
- [ ] 眼球、睫毛、头发和主体可分别控制材质。
- [ ] Unity Humanoid Avatar 配置通过。
- [ ] Idle/Run/Turn/Attack 无明显穿插和塌陷。
- [ ] Toon Shader 下的面部、头发和衣物层级符合项目视觉基线。

## 参考

- Hi3D API 概览：https://docs.hi3d.ai/en/api/api-reference/overview
- Hi3D API FAQ：https://docs.hi3d.ai/en/api/getting-started/faq
- Hi3D MCP：https://agent.hi3d.cn/mcp
