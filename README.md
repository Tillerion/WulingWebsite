# Skrch · 再入武陵

[走进武陵](https://tillerion.github.io/WulingWebsite/) · [建站手记](https://tillerion.github.io/WulingWebsite/#notes/wuling) · [个人档案](https://tillerion.github.io/WulingWebsite/#profile) · [English](README.en.md)

![湖面上的巡检艇与远处的武陵城](images/home.webp)

我喜欢在《明日方舟：终末地》里沿着水走，走到旧坝，回头看山里的城。这个网站把那一眼留了下来。你可以在湖边等巡检艇，也可以点远处的主塔，穿过水雾，绕着塔心看一圈玉龙。

## 从湖边出发

点「开始探索」打开转盘。拖动外环、滚动滚轮或按左右键切换栏目，点圆心进入。按 Esc 逐层返回。首页也有直达各栏的文字入口。

| [项目](https://tillerion.github.io/WulingWebsite/#projects/exam/0) | [随笔](https://tillerion.github.io/WulingWebsite/#notes) | [影像](https://tillerion.github.io/WulingWebsite/#photos) |
| --- | --- | --- |
| ![软件展示台](images/projects.webp) | ![书斋悬签](images/notes.webp) | ![光幕取景器](images/photos.webp) |
| ExamNotebook 与 Code Palette | 从写软件到搭建武陵 | 四组旅途相册 |

点右上角头像拉下通行证，展开后可以查看动态、收藏和游戏账号。顶部播放器收录四首曲目，点击后播放。设置里可以分别调整音乐、环境音、交互音效和动效。

<details>
<summary>转盘、城景、主塔和通行证</summary>

![转盘](images/wheel.webp)
![入城](images/city.webp)
![盘龙](images/dragon.webp)
![档案](images/pass.webp)

</details>

## 在本地运行

下载仓库，在根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，打开 [本地站点](http://127.0.0.1:8000/)。无需构建。建议用支持 WebGL 的桌面浏览器。

- [内容目录](content/catalog.js) 提供公开条目、媒体索引、档案和曲目。修改后随静态站点重新部署。
- [湖畔场景](src/home.js) 使用 Blender 预渲染图层和 WebGL 水面。[入城](src/journey.js) 按需加载运镜视频和 Three.js 主塔。
- 修改访客站脚本或样式后，用 Node.js 22 或更高版本运行 `node tests/version-assets.mjs --write` 更新首页引用。只更换相册内容时无需执行这一步。
- 运行 `node --test tests/catalog.test.mjs tests/warm.test.mjs` 检查内容引用、资源版本和后台加载。

## 致谢

这是非官方个人作品。交互设计受到 [YHMX](https://yhmx6.github.io/YHMX/) 启发。游戏画面来自《明日方舟：终末地》。音乐与封面来自铁痕电台 MSR 发行的原声专辑，曲目和作者见播放器。游戏、美术、音乐及封面权利归各自权利人所有。

第三方许可见 [Three.js](assets/world/LICENSES.txt)、[Outfit](assets/ui/OFL.txt)、[Lucide](src/lib/lucide-LICENSE.txt)、[markdown-it](src/lib/markdown-it-LICENSE.txt) 和 [highlight.js](src/lib/LICENSE)。
