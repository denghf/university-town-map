# 代码、地图与素材来源

大学城地图从 [GDUT Drive](https://github.com/denghf/gdut-drive) 的广工漫游工程独立开发。原创程序代码使用 [MIT 许可证](https://github.com/denghf/university-town-map/blob/v1.0.0/LICENSE)，保留了广工漫游的版权声明。地图数据库及第三方素材遵循各自的条款。使用模型、渲染图和打包后的游戏时，请同时保留相关署名。

## 地图数据

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。项目对[中山大学东校园](https://www.openstreetmap.org/relation/13970366)、[广东工业大学](https://www.openstreetmap.org/relation/13970407)和周边道路、水岸做了提取、投影、简化和游戏化调整。相关数据库按 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。

- [大学城地图 v1.0.0 源码与数据](https://github.com/denghf/university-town-map/archive/refs/tags/v1.0.0.zip)含 `参考与建模/中大/sysu-public.osm`、`campus-drive/data/` 中的地图衍生数据，及 `campus-drive/src/` 中 `cityPlaces.js`、`islandEdge.js`、`sysu/originalRegion.js` 的地图摘录。
- 离线提取文件保留游戏建模需要的坐标、轮廓、关系和标签，省略编辑者账号、编辑历史和联系方式。投影与生成代码见 [art/sysu](https://github.com/denghf/university-town-map/tree/v1.0.0/campus-drive/art/sysu)。广工和全岛部分另见[原始数据与处理说明](https://github.com/denghf/gdut-drive/blob/v5.2/THIRD_PARTY_NOTICES.md)。
- [校园资料与还原边界](https://github.com/denghf/university-town-map/blob/v1.0.0/campus-drive/docs/校园资料与还原边界.md)列出校园地图、公示资料和照片的参考出处。参考网站的原图、网页存档及 PDF 未随项目分发。

## 运行时代码

| 组件 | 来源与许可 |
| --- | --- |
| [Three.js](https://github.com/mrdoob/three.js) | [MIT](https://github.com/denghf/university-town-map/blob/v1.0.0/campus-drive/THREE-LICENSE.txt)，Three.js authors |
| [Kontra.js](https://github.com/straker/kontra) | [MIT](https://github.com/denghf/university-town-map/blob/v1.0.0/campus-drive/KONTRA-LICENSE.txt)，Steven Lambert |
| [Basis Universal](https://github.com/BinomialLLC/basis_universal) | [Apache License 2.0](https://github.com/denghf/university-town-map/blob/v1.0.0/campus-drive/BASIS-LICENSE.txt)，Binomial LLC，使用随 Three.js 提供的 WebAssembly 纹理解码器及 JavaScript 包装代码 |

单文件版和网页版的游戏 HTML 均附带许可文本。开发工具的版本和许可证记录在 [npm 锁文件](https://github.com/denghf/university-town-map/blob/v1.0.0/campus-drive/package-lock.json)中。

## 美术资产

- 地面、树皮、混凝土与天空来自 [Poly Haven](https://polyhaven.com/license)，按 CC0 提供。包括 Grass Ground、Leafy Grass、Asphalt 02、04、05、Clean Asphalt、Bark Brown 02、Concrete Pavement 02、Concrete Wall 004、Kloofendal 38d Partly Cloudy 与 Qwantani Late Afternoon。详见[素材索引](https://github.com/denghf/gdut-drive/blob/v5.2/gdut-drive/README.md#资源与使用)。
- 游戏的着衣角色使用 MakeHuman Community 的基础几何、形态目标和蒙皮权重。参见[原始生成脚本](https://github.com/denghf/gdut-drive/blob/v5.2/gdut-drive/art/hero.py)、[MPFB 许可](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md)与[模型使用说明](https://static.makehumancommunity.org/mpfb/faq/can_i_sell_models.html)。
- 树冠图集由图像生成工具制作，见[原工程提示词](https://github.com/denghf/gdut-drive/blob/v5.2/gdut-drive/art/tree-atlas-prompt.txt)。牌坊题字为场景中的固定笔画几何，项目不附带系统字体文件。
