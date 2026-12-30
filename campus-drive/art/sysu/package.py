"""Produce local, verified source and static-site archives after a release build.
Run with Python 3.9+ in campus-drive. No calls to the network.
"""
from pathlib import Path
import hashlib, zipfile
import argparse

project = Path(__file__).resolve().parents[2]
base = project.parent
target = base / "交付"
licenses = ["THREE-LICENSE.txt", "KONTRA-LICENSE.txt", "BASIS-LICENSE.txt"]
inputs = ["art", "assets", "src", "tests", "data", "docs", ".gitignore", "README.md",
          "package-lock.json", "package.json", "eslint.config.mjs", "build.mjs",
          "build-game.mjs", "build-page.mjs", "build-web-assets.mjs", "build-web.mjs",
          "serve.mjs", "serve-web.mjs", *licenses]
notices = ["LICENSE", "THIRD_PARTY_NOTICES.md"]
extras = ["参考与建模/中大/sysu-public.osm", *notices]
ignore = {".DS_Store", "__pycache__", ".cache", ".git", "node_modules"}
brief = """大学城地图 · 中山大学广州校区东校园
进入 campus-drive 阅读 README.md。用 Node.js 22.23.1 和 npm ci 安装依赖，执行 npm run build。
请保留根目录的许可文件和参考与建模目录。构建游戏无需下载 Blender 底稿。
重建 Blender 时把 university-town-map-blender-inputs.zip 解压到此目录。
https://github.com/denghf/university-town-map/releases/tag/v1.0.0
地图数据 © OpenStreetMap 贡献者，ODbL 1.0。https://www.openstreetmap.org/copyright
"""
notice = """大学城地图 · 中山大学广州校区东校园
将 web 目录内所有内容原样放到静态服务中，保留各级相对路径和带哈希的文件名。
在浏览器中打开对应目录的 HTTP 地址。主页为 index.html，导览为 guide.html。不需要连接第三方地图服务。
直接双击试玩请使用单独交付的《大学城地图.html》。
地图数据 © OpenStreetMap 贡献者，ODbL 1.0。https://www.openstreetmap.org/copyright
"""

def files(root):
    if root.is_symlink():
        raise ValueError(root)
    if root.is_file():
        yield root
    elif root.is_dir():
        for f in sorted(root.iterdir()):
            if f.name in ignore or f.suffix in {".pyc", ".tmp", ".log"} or f.suffix.startswith(".blend"):
                continue
            if f.name.startswith(".") and f.name != ".gitignore":
                raise ValueError(f)
            yield from files(f)
    else:
        raise FileNotFoundError(root)

def digest(p):
    h = hashlib.sha256()
    with p.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1048576), b""):
            h.update(chunk)
    return h.hexdigest()

def source():
    for root in [*(project / i for i in inputs), *(base / i for i in extras)]:
        for f in files(root):
            yield f, f.relative_to(base).as_posix()

def web():
    root = project / "dist/web"
    assert (root / "index.html").is_file() and (root / "guide.html").is_file()
    for f in files(root):
        yield f, f.relative_to(root.parent).as_posix()
    for i in licenses:
        yield project / i, "licenses/" + i
    for i in notices:
        yield base / i, "licenses/" + i

def archive(path, items, description):
    temp = path.with_suffix(".tmp")
    checks = {}
    with zipfile.ZipFile(temp, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=5) as bundle:
        bundle.writestr("打开说明.txt", description)
        for p, dest in items:
            if dest in checks:
                raise ValueError(dest)
            checks[dest] = digest(p)
            bundle.write(p, dest)
        bundle.writestr("校验.sha256", "".join(f"{value}  {key}\n" for key, value in checks.items()))
    with zipfile.ZipFile(temp) as test:
        assert test.testzip() is None
        for f, h in checks.items():
            if hashlib.sha256(test.read(f)).hexdigest() != h:
                raise ValueError("File changed while archiving: " + f)
    temp.replace(path)
    print(path.name, len(checks), "verified inputs", path.stat().st_size, flush=True)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-only", action="store_true")
    opts = parser.parse_args()
    target.mkdir(exist_ok=True)
    code = target / "大学城地图-源码.zip"
    release = target / "大学城地图-网页版.zip"
    offline = target / "大学城地图.html"
    scene = target / "大学城地图.blend"
    guide = target / "中大东校园导览.html"
    archive(code, source(), brief)
    if opts.source_only:
        return
    archive(release, web(), notice)
    if digest(project / "dist/offline/index.html") != digest(offline):
        raise ValueError("Offline file differs from tested build")
    manifest = "".join(f"{digest(p)}  {p.name}\n" for p in [offline, scene, code, release, guide])
    (target / "校验.tmp").write_text(manifest, encoding="utf8")
    (target / "校验.tmp").replace(target / "校验.sha256")
    print(manifest)

if __name__ == "__main__":
    main()
