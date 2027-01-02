# TAR UMT 校园材质与光照评估

以 Gate 1 步行、3D 总览、雨天和夜景为准。优先让近处的地砖接缝、鞋底接地、湿面反光和窗户深度看起来自然。转头时要给学生动画、车辆和手机操作留出渲染时间。

Three.js 的 [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html) 已经使用金属度和粗糙度控制 PBR 材质。玻璃和车漆局部用了 [MeshPhysicalMaterial](https://threejs.org/docs/pages/MeshPhysicalMaterial.html)。校徽、地图文字和手机屏幕仍应保持清晰，避免套用建筑材质。

## 已用或这次已改

| 技术 | 校园里的用途与取舍 |
|---|---|
| 1 · Procedural Noise 程序噪声 | 在生成地砖时一次性加入细颗粒，每块砖有固定色差。转头时颗粒跟着地面，不随屏幕漂移。 |
| 2 · Normal Mapping 法线贴图 | Gate 1 红、灰铺砖新增共用的砖边法线。侧光能表现凹缝，无需细分几何体。泳池也有局部法线。 |
| 3 · Roughness Mapping 粗糙度贴图 | 新增砖面和砂浆的粗糙度差异。16:30 雨天降低表面粗糙度，回晴恢复。红砖、灰砖共享数据，分别适配各自的 UV。 |
| 4 · Ambient Occlusion 环境遮蔽 | 保留人物接触阴影、车厢局部遮蔽与电影模式的深度遮蔽。下一步可把墙根、长椅和花槽底的暗部烘焙进静态材质。 |
| 5 · Soft Directional Shadows 柔化方向光阴影 | 硬件渲染已有 PCF 过滤。重点检查树荫、柱脚是否悬空。软件渲染沿用基础阴影。 |
| 7 · Planar Reflections 平面反射 | 门口水洼共用反射画面，厕所镜子近距离才启用。避免给每片玻璃都加一台相机。 |
| 8 · Water Caustics 水下焦散 | 泳池已有随时间变化的水底光纹。薄积水只需倒影和微小涟漪。 |
| 9 · Fresnel Effect 菲涅耳效应 | 保留泳池、车窗和湿路面在低角度下更强的反射。 |
| 11 · Emissive Bloom 发光泛光 | 保留夜灯局部光晕和电影模式泛光。检查校牌小字、车灯和白色 UI 是否过曝。 |
| 12 · ACES Filmic Tone Mapping 电影色调映射 | 主渲染器已开启。以正午白墙和傍晚高光调曝光，避免重复色调映射。 |
| 17 · Image Based Lighting 基于图像的照明 | 车漆、玻璃和水面已有局部天空环境贴图。后续可对照白天和夜间的环境色，避免运行时每帧重拍整个环境。 |

## 适合小范围试验，尚未新增

| 技术 | 建议先试的位置与限制 |
|---|---|
| 6 · Subsurface Scattering 次表面散射 | 先给雨树逆光叶片加少量透光。人物通常较小，全屏皮肤散射的收益很有限。 |
| 10 · Volumetric Fog 体积雾 | 目前是 FogExp2 距离雾。只建议在雨夜路灯附近试局部薄雾，避免全屏逐像素多步采样。 |
| 15 · Texture Splatting 纹理混合 | Rimba 草地、裸土和路肩最值得试。先用静态遮罩混合两层，保留人行道笔直边界。 |
| 16 · Rayleigh Scattering 瑞利散射 | 晨昏远景可用预计算的天空色表。先核对它和现有天空、KL 天际线及日夜切换的颜色是否协调。 |
| 18 · Crepuscular Rays 斜射光束 | 雨后夕阳透过树冠时可试低分辨率遮罩。只有太阳在画面内且有遮挡时才需要。 |
| 20 · Interior Mapping 虚拟室内映射 | 值得优先尝试在远处无法进入的教学楼窗户里模拟教室深度。可进入的楼层保留真实室内和门窗。 |

## 当前不建议引入

| 技术 | 原因 |
|---|---|
| 13 · Hydraulic Erosion 水力侵蚀 | 校园坡度与道路、入口、碰撞和导航需要对齐。若要表现山坡冲刷，仅在外围离线制作。 |
| 14 · Geometry Clipmaps 地形分层网格 | 当前地图范围有限。先测量地形是否真的是瓶颈，再考虑重建地形系统。 |
| 19 · Wavefunction Collapse 程序布局生成 | 校园楼宇、食堂、校门和道路位置有实际依据。只适合将来生成不影响通行的小摆设。 |

## Gate 1 验证

- 对照机位为 x = -14.28，z = 64，yaw = 0.479，pitch = -0.54。白天、1280 × 800、同一台电脑的无头 Chrome，每版各 90 帧。
- 修改前后中位帧间隔均约 13.9 ms。渲染器几何体计数均为 704，纹理计数从 218 增至 220。单帧绘制调用为 311 和 320，场景里有移动人物。此对照用于检查铺砖改动，不代表整局或真机的最低帧率。
- 复测时走到 Gate 1 近看砖缝，切换 16:30 KL Rain 再回 Day。查看倾斜角度下的反光，检查横向砖带是否错位、闪烁或出现明显拼缝。
- 关键代码见 `src/gate-paving.mjs`、`src/gate.mjs`、`src/sandbox/rain.mjs`、`src/campus-materials.mjs`、`src/campus-packs/pool-water.mjs`、`src/film.mjs` 与 `src/main.mjs`。
