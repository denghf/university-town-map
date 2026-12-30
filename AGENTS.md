# 大学城地图维护约定

- [README.md](README.md) 面向玩家，保留下载入口与最短试玩步骤。[PROJECT.md](PROJECT.md) 说明范围与架构，[STATUS.md](STATUS.md) 记录当前进度、验证和限制。功能边界变化时同步对应文档，历史版本保留在 Git 和发行说明中。
- 应用位于 `campus-drive/`。先读[开发说明](campus-drive/README.md)。游戏、场景数据与存储键均独立于广工漫游，避免改动上游或覆盖手工编辑的 Blender 文件。
- 在 `campus-drive/` 用 Node.js 22 和 `npm ci` 安装依赖。提交前按改动范围运行 `npm run format:check`、`npm run lint`、`npm run build` 和 `npm test`。浏览器检查使用本机 Chrome，可通过 `CHROME` 设置可执行文件。正式发行构建另跑 `node tests/release.mjs`。
- 调整通行空间、楼层或室内定位时，参照[重建与验收](campus-drive/docs/重建与验收.md)顺序更新地图、道路和飞行净空。导览和网页版一起改动时检查离线文件及静态子目录的跳转。测试页带调试接口，发行使用 `dist/` 的正式输出。
- 提交前核对暂存列表和相对链接。原工程备份、下载的参考资料、依赖、缓存、凭证及带本机路径的文件不进入版本库。大型 Blender 工程和发行包通过 Releases 分发，保留[署名与许可](THIRD_PARTY_NOTICES.md)，核对 SHA-256、贴图和干净环境构建结果。
