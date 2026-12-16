# TAR UMT · The Campus After

这是基于公开地图和校方/建筑项目照片的独立校园诠释，不是校方导览、不是真实测绘，也不是铁路场景。只开放部分有路线的楼层；宿舍房间和未核实的私密空间不开放。图里的距离是游戏距离，整体布局有压缩；见[校园距离与比例](校园距离与比例.md)。

## 直接玩
把单独提供的试玩 HTML 下载到本机，用启用 WebGL 2 的 Chrome 或 Edge 打开，不联网、不安装。点击 Enter Gate 1。
- 电脑：WASD 走，鼠标看，G 开地图，T 切换时间线，P 暂停。支持完整画质的电脑可在暂停页切换 Detailed clouds。
- 手机和平板：左摇杆走，拖动画面看；Map 开地图，Shift 切换时间线。
- 先走 Gate 1 → Bayu Walk。切换可比较正常白天和这一段的雨后暮色；不是整个校园一键变黑。还可以去 Library 地面层、Yum Yum、DTAR、Block H 和 Rimba；Block B 只看旧外观，具体开放范围见兴趣点。
- Yum Yum 在 Block L，不是 Red Bricks。选 **Yum Yum** 到咖啡店和小卖店旁；选 **Yum Yum · Rimba route** 到西侧梯口。这两个落点在同一层。
- 地图是示意图。在地点列表点「Teleport」可直接到达；「Return to last spot」带你回到传送前的位置，「Resume」原地继续。电脑按 Esc 会先暂停。Arena 屋顶和部分教室楼层有单独的落点。

## 快速验收高低差

**图书馆**：G → Library，从东侧下广场走上两段各八阶的楼梯，经玻璃门至 i CHILL / Sunnydae，再往里到 G 层书区与服务台。从原路走下楼梯可回下广场。

1. **Red Bricks**：在地图选主入口的 Red Bricks，不选直接落在下方的 garden stairs。穿过食堂向南，下两段楼梯到花园，再走回上面。
2. **Yum Yum**：选 **Before the slope**，过路后下坡到咖啡店，左转经过餐厅进食堂。另一条直梯下 7 级后直行到圆形用餐区，不必再上坡。要去 Rimba，从食堂西侧下两段有盖楼梯，过完马路再转向 Block C。
3. **CITC / Arena**：CITC 可实走到电脑室和上层。要直接看屋顶操场，从 Bayu Walk 的地图条目选 Sky Field · Arena L6。

## 编辑和重建
在 ZIP 解压后的 game 目录，用 Node 22+：
```sh
npm ci
npm test
npm run build
npm run pack
```
离线单文件在 release/TAR-UMT-The-Campus-After.html。npm ci 只在开发者初装依赖时需要网络，玩单文件不需要。QA 文件的调试钩子不会被打进分发版。渲染是实时 Three.js/WebGL 2；离线光照表在运行时被采样，不是用照片贴屏幕。

全量光照复算（可选，需要 C++17 编译器及 Node）：`node lighting/verify-surface-scene.mjs` 严格检查当前取光场景和包内散列；`--assets-only` 只检查烘焙文件的完整性，不会把旧光照当成新版场景。图中近处和远处有不同细节层级；硬件帧率取决于设备，本轮未用真实手机或 Apple Silicon 测定。无视频、无自动发布。
