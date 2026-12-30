# 大学城地图 · 中大东校园

从中山大学广州校区东校园的北门出发，步行穿过教学楼连廊，开车沿环岛路去广工，或驾驶直升机俯瞰小谷围岛。用支持 WebGL 2 的浏览器就能玩，单文件版可以断网运行。

**[下载游戏 HTML](https://github.com/denghf/university-town-map/releases/download/v1.0.0/university-town-map.html)**　·　**[游戏与分区导览](https://github.com/denghf/university-town-map/releases/download/v1.0.0/university-town-map-offline.zip)**　·　[Blender 工程](https://github.com/denghf/university-town-map/releases/download/v1.0.0/university-town-map.blend)　·　[全部发行文件](https://github.com/denghf/university-town-map/releases/tag/v1.0.0)

![从中大北门驾驶越野车进入逸仙大道](验收/实机/开车出发.jpg)

## 开始漫游

- **直接玩**　下载单个 HTML，在电脑浏览器中打开。按 `1` 开车、`2` 走路、`3` 驾驶直升机。用 `WASD` 移动，鼠标环顾。手机可用触控摇杆。
- **按地点逛**　解压「游戏与分区导览」，把两份 HTML 留在同一目录。打开 `中大东校园导览.html`，从 8 个分区的 33 张实机图中选一张，或直接搜房号，再点「在游戏中查看」。
- **进楼看细节**　东校园有 71 栋具名建筑、327 个可切换楼层和 1,533 个可检索地点。步行可以进楼，开车和飞行会定位到附近道路或上空。

| 谷河栈道 | 化材楼 B625 |
| --- | --- |
| ![站在谷河栈道望向钟楼](验收/实机/谷河栈道看钟楼.jpg) | ![化材楼会议室的蓝色座席](验收/实机/化材楼B625蓝色座席.jpg) |

## 第一次去哪里

| 想看的场景 | 地图里搜索 | 建议走法 |
| --- | --- | --- |
| 上下课的教学楼 | A206 教室 | 先步行进入二楼，穿过连廊，再往南走到 E 座 |
| 化材楼会议室 | B625 会议室 | 从蓝色座席中间走到讲台，出门看内院 |
| 图书馆 | 图书馆大堂 | 从服务台绕进内庭，再去三楼研讨室 |
| 河岸 | 谷河龙舟码头 | 走下木栈道，按 T 切换夕照 |
| 看台和雨棚 | 102 教材中心 | 从风雨跑道走到室外登上看台，按 Y 切换天气 |
| 飞行 | 中大东田径场停机坪 | 飞过中轴，到坪上按 X 降落，停稳后再按 X 离机 |

按 M 打开地图，按 H 查看操作帮助。选「指路」可自行沿路体验，直接前往会按出行方式选择室内、附近道路或上空。详细操作见[项目说明](campus-drive/README.md)。

## 本地构建

已用 Node.js 22.23.1 测试。仓库包含可直接构建的地图数据、模型和纹理。普通游戏构建无需安装 Blender 或 Python。

```sh
git clone https://github.com/denghf/university-town-map.git
cd university-town-map/campus-drive
npm ci
npm run build
npm run preview:web
```

浏览器访问 [http://127.0.0.1:8956/](http://127.0.0.1:8956/)。构建同时生成单文件 `dist/offline/index.html` 和静态网站 `dist/web/`。按 `Ctrl+C` 停止预览。运行 `npm test` 复测地点、路线与飞行，需要 Chrome，非 macOS 环境请设置 `CHROME` 为浏览器可执行文件的完整路径。

### 可下载的项目文件

| 文件 | 用法 |
| --- | --- |
| [网页版 ZIP](https://github.com/denghf/university-town-map/releases/download/v1.0.0/university-town-map-web.zip) | 解压并将 `web/` 目录中的文件发布到同一个静态站点。`index.html` 进入游戏，`guide.html` 打开导览 |
| [源码 ZIP](https://github.com/denghf/university-town-map/archive/refs/tags/v1.0.0.zip) | 包含脚本、地图数据、素材和测试。完整克隆仓库和下载此包任选其一 |
| [完整 Blender 场景](https://github.com/denghf/university-town-map/releases/download/v1.0.0/university-town-map.blend) | 用 Blender 5.2 打开。日间、夕照和夜间分别在第 1、91、181 帧，贴图已内嵌 |
| [Blender 重建底稿](https://github.com/denghf/university-town-map/releases/download/v1.0.0/university-town-map-blender-inputs.zip) | 需要从脚本组装全岛时，解压至新克隆的仓库根目录，参照[重建与验收](campus-drive/docs/重建与验收.md) |
| [SHA-256 校验清单](https://github.com/denghf/university-town-map/releases/download/v1.0.0/SHA256SUMS.txt) | 对应本版上传的五份发行文件。GitHub 自动归档的源码包另计 |

[架构与设计选择](PROJECT.md)　·　[项目状态](STATUS.md)　·　[验收报告](验收/测试报告.md)　·　[逐栋楼层](验收/测试记录/逐栋楼层.csv)　·　[中大地点表](验收/测试记录/中大地点.csv)

## 范围与许可

这是基于[广工漫游](https://github.com/denghf/gdut-drive)独立开发的非官方游戏。室内、地形、道路和停机坪含创作内容。宿舍只开放公共区域，施工区和受限设施未开放。请勿用于现实导航。详见[资料与还原范围](campus-drive/docs/校园资料与还原边界.md)。

原创代码按 [MIT](LICENSE) 开源。地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。第三方依赖、素材及上游版权声明见[来源和许可](THIRD_PARTY_NOTICES.md)。
