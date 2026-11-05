# 停滞钟城 Unity 场景与 Prefab 交付规范 v0.1

日期：2026-11-05  
目标：让Unity开发可以搭建、替换、测试和审查钟城世界，而不依赖玩法内容先行。

## 1. 场景拆分

```text
ClockCity_Master
├── ClockCity_Global
├── ClockCity_Z01_EastGate
├── ClockCity_Z02_RepairQuarter
├── ClockCity_Z03_WaterCourt
├── ClockCity_Z04_CrossedBridges
└── ClockCity_Z05_ClockForecourt
```

- Master只保存全局光照、天空、雾、玩家出生点、区域场景引用和调试工具。
- 五区作为Additive Scene独立编辑，区域原点与总平面世界坐标一致。
- 钟塔归Z05；跨区远景轮廓归Global，避免重复加载。
- 第一版生成器可以先在单场景生成完整世界；手工生产阶段再拆为Additive Scene。

## 2. 根节点规范

每个区域统一：

```text
Z##_ZoneName
├── GEO_Blockout
├── GEO_Production
├── COL
├── PROPS
├── LIGHTS
├── VFX
├── NAV
├── AUDIO
├── DEBUG
└── SOCKETS
```

- 灰盒与正式模型可同时存在，但一次只激活一套。
- 碰撞体与可见网格分离，方便替换和排错。
- `SOCKETS`保存出口、支路、灯具、旗帜、未来任务与相邻区连接点。

## 3. Prefab 层级

- `Module Prefab`：最小建筑积木，如墙、拱、桥段。
- `Assembly Prefab`：由模块组成的门楼、街角、桥台。
- `Zone Prefab`：只用于灰盒生成或预览，不作为正式单体资产反复嵌套。
- `Hero Prefab`：巨钟塔、排水塔、悖论遮挡塔。

Prefab Variant只用于材质、破损和少量结构差异，不用Variant保存完全不同尺寸。

## 4. Layer 与 Tag 建议

| Layer | 用途 |
| --- | --- |
| Environment | 正式可见环境 |
| EnvironmentBlockout | 灰盒环境 |
| EnvironmentCollision | 独立碰撞 |
| DistantEnvironment | 无碰撞远景 |
| Water | 水面 |
| VFX | 雾雨与环境特效 |
| Player | 玩家 |

Tag建议保留：`ClockCityZone`、`TraversalSocket`、`ReviewViewpoint`。若项目已有全局Layer规划，应映射而不是重复创建。

## 5. 区域 Bounds 与加载

- 每区根节点保存一个Box Collider或自定义Bounds组件，设为Trigger／仅调试。
- Z01：52 × 42 m；Z02：72 × 86 m；Z03：56 × 50 m；Z04：96 × 128 m；Z05：68 × 58 m。
- 相邻区边界至少重叠8–12米，避免加载缝隙。
- 第一阶段可全量加载五区；只有性能数据证明必要后再做流式加载。

## 6. 固定评审点

每个评审点使用空物体，命名 `VP_CC_V##_Description`：

- V01 东门首次揭示。
- V02 Z02主动遮挡。
- V03 巷口重新获得巨钟。
- V04 Z03庭院与上行路线。
- V05 Z04主桥与悖论成立点。
- V06 Z05钟塔前庭。

空物体记录Position和Rotation；截图工具或人工移动相机均使用同一组点。

## 7. 灰盒完成检查

- 玩家从Z01出生点连续走到Z05停止线。
- 所有主路径有实体地面与边界碰撞。
- 预留支路有世界内封闭物，不依赖空气墙。
- 入口、出口、楼梯和桥面满足尺度规范。
- 巨钟代理体在五个必要观察点可辨。
- Z04悖论从标准点成立且左右3米不穿帮。
- 日间与黄昏Profile可以一键切换。
- 走查视频不包含任务、敌人或玩法要求。

## 8. 交付内容

- Unity场景或生成器代码。
- 所有灰盒Prefab／代理体。
- 固定评审点。
- 日间与黄昏Profile。
- 一段从Z01到Z05的标准走查视频。
- 一组V01–V06截图。
- 已知问题与偏离设计图的说明。

