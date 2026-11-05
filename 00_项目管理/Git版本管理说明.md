# Palimoria Git 版本管理说明

## 仓库范围

本仓库保存 Palimoria 的产品文档、Unity 源工程、美术设计资产以及测试记录。
Unity 工程位于：

`05_Unity项目/PalimoriaDemo`

首发目标为 Steam Windows x86-64，当前开发编辑器版本以
`05_Unity项目/PalimoriaDemo/ProjectSettings/ProjectVersion.txt` 为准。

## 不进入仓库的内容

以下内容由 Unity 或本地开发环境生成，不应提交：

- `Library/`、`Temp/`、`Obj/`、`Logs/`、`UserSettings/`
- IDE 工程文件和个人配置
- 本地 Windows 构建产物
- `steam_appid.txt`
- 密钥、访问令牌和本机专用配置

## Git LFS

模型源文件、音视频、压缩包、图片、HDR/EXR 和 PDF 使用 Git LFS 管理。
首次克隆后应确认已安装 Git LFS：

```bash
git lfs install
git lfs pull
```

## 提交建议

- 修改前先执行 `git status`，避免覆盖其他人的未提交修改。
- Unity 场景、Prefab、材质和 ScriptableObject 保持文本序列化。
- 场景修改应连同对应 `.meta` 文件一起提交。
- 灰盒、玩法和资产变更尽量分开提交，便于回滚和审查。
- 只有通过编译与实际 Play 验证的内容，才在节点记录中标记为已完成。

## 当前阶段

当前重点是第一章地区“停滞钟城”的 Demo 世界灰盒与核心玩法验证，
不提前建设大型开放世界流式框架、服务器或未确认的完整玩法系统。
