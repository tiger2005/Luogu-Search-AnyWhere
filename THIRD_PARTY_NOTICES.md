# 图标来源与许可

## Carbon UI icons

本项目使用 [@carbon/icons 11.90.0](https://www.npmjs.com/package/@carbon/icons/v/11.90.0) 的 SVG。上游为 [IBM Carbon Design System](https://github.com/carbon-design-system/carbon/tree/main/packages/icons)。

Copyright 2015 IBM Corp.

这些 SVG 使用 [Apache License 2.0](licenses/carbon-icons-LICENSE.txt)。完整许可和版权声明从该版本 npm 发布包的 `LICENSE` 原样保留，构建时也会附在单文件用户脚本末尾。该包未附单独的 `NOTICE`。项目代码的 MIT 许可不替代图标的 Apache 许可。

`src/icons.js` 中保留了上游图形内容，修改了外层 SVG 的尺寸、颜色继承、无障碍属性和调用名称。用户脚本的 `@icon` 是同一个搜索图标的蓝色版本。预览工具栏采用相同方式设置尺寸与颜色。

| 用途 | 上游路径 `svg/<尺寸>/<名称>.svg` |
| --- | --- |
| 插件，16 px | `search`、`close--filled`、`settings`、`launch`、`arrow--right`、`warning--filled`、`checkmark--filled`、`misuse`、`star--filled`、`user--avatar`、`restart` |
| 插件，20 px | `time` |
| 插件，32 px | `checkmark`、`close`、`recently-viewed`、`subtract`、`document`、`catalog`、`notebook` |
| 预览工具栏 | `16/search`、`32/moon`、`32/sun`、`32/screen`、`32/mobile` |

可在本地解压对应版本的 npm 发布包，然后运行 `node test/carbon.mjs <解压后的package目录>`。脚本逐一核对 SVG 的 viewBox、内部图形和许可全文，常规构建无需安装 Carbon。

## 本项目绘制的图形

CCF 认证勾和 XCPC 气球按洛谷的标识含义独立绘制。该版本的 Carbon 图标包没有对应的气球。两枚认证图标、缺失图标的占位符、空状态插画和 CSS 进度环均为本项目绘制，适用项目的 MIT 许可。插件不打包洛谷站标、Font Awesome 路径或图标字体。
