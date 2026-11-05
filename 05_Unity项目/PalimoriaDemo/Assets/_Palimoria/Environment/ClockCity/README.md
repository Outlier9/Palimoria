# Clock City Blockout

该目录包含停滞钟城第一阶段灰盒生成器，不会自动替换或启动现有战斗 Demo。

## 创建场景

1. 使用 Unity 6.3 LTS 打开 `PalimoriaDemo`。
2. 等待脚本编译完成。
3. 执行菜单 `Palimoria > Clock City > Create or Replace Blockout Scene`。
4. 打开生成的 `Scenes/ClockCity_Blockout.unity`。
5. 检查 Console 无编译错误，再保存场景。

生成内容：

- Z01–Z05 五个区域的基础地面和建筑体块。
- 主路径与Z02短回环支路。
- Z03浅水与排水塔代理体。
- Z04两段主桥、回望平台和道路悖论结构。
- Z05前庭和巨钟塔代理体。
- V01–V06六个固定评审点。
- 日间与暴雨黄昏两套基础光照参数。
- 2米玩家比例代理体和60°评审相机。
- `WASD`移动、`Shift`加速、鼠标旋转的独立走查控制器。
- 玩家出生点到Z05停止线的连续碰撞路面与临边防护。
- 第三人称相机球形检测，降低门洞、转角和桥下穿墙。

## 切换光照

选中 `ClockCity_Blockout_Root`，在 `ClockCityBlockoutBuilder` 组件菜单执行：

- `Use Day Lighting`
- `Use Storm Dusk Lighting`

## 输出验收媒体

执行菜单 `Palimoria > Clock City > Capture Validation Media`。工具会输出：

- 日间 V01–V06 六张 1920×1080 PNG。
- 黄昏 V01、V04、V05、V06 四张 1920×1080 PNG。
- 按主路径与 7 m/s 走查速度生成的 1280×720 PNG 帧。
- 路线长度、总步行时间和五区分段时间。

输出位置：`10_测试与反馈/停滞钟城/2026-11-05_阶段1灰盒验收/`。视频帧需要在 Unity 外使用 ffmpeg 编码为 MP4。

## 边界

- 生成器是设计灰盒，不是正式生产场景。
- 当前机器未发现可调用的 Unity Editor，因此脚本尚未经过编辑器编译和实际走查。
- 不要在生成节点内部进行需要保留的手工编辑；重新生成会替换 `GENERATED_CLOCK_CITY`。
- 正式资产制作时应按设计文档拆为模块Prefab与Additive Scene。
