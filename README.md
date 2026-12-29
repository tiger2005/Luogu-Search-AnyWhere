# Luogu Search AnyWhere

在洛谷任意页面按 <kbd>Ctrl</kbd> + <kbd>;</kbd> 打开搜索，一次查找题目、用户、官方题单和精选用户题单。也可以点击页面右下角的搜索按钮。

[从 Greasy Fork 安装或更新](https://greasyfork.org/zh-CN/scripts/442416-luogu-search-anywhere) · [GitHub Releases](https://github.com/tiger2005/Luogu-Search-AnyWhere/releases) · [反馈问题](https://github.com/tiger2005/Luogu-Search-AnyWhere/issues)

![深色模式下，标题后跟随题号，右侧显示难度](docs/desktop.jpg)

## 开始使用

1. 安装支持用户脚本的浏览器扩展，例如 Tampermonkey 或 Violentmonkey。
2. 在 Greasy Fork 页面点击安装。已安装同名脚本时，直接更新即可。
3. 刷新 [洛谷](https://www.luogu.com.cn/)，打开搜索面板，试试 `P3372`、`线段树` 或用户 UID。

搜索结果跟随洛谷的深浅色设置。题名在前，题号紧随其后，手机上题号移到下一行。登录后，题目左侧显示提交状态，官方题单显示通过数和总题数。洛谷未提供进度时只显示题数。

<details>
<summary>查看手机布局</summary>

<img src="docs/mobile.jpg" width="390" alt="手机上题号位于标题下方">

</details>

## 键盘操作

| 按键 | 操作 |
| --- | --- |
| <kbd>Ctrl</kbd> + <kbd>;</kbd> 或 <kbd>⌘</kbd> + <kbd>;</kbd> | 打开或关闭面板 |
| <kbd>←</kbd> / <kbd>→</kbd> | 在分类之间切换，切换后可继续输入。编辑关键词时，光标到达对应边界才切换 |
| <kbd>↑</kbd> / <kbd>↓</kbd> | 选择上一条或下一条结果 |
| <kbd>Enter</kbd> | 打开选中的结果 |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | 在面板控件之间移动焦点 |
| <kbd>Esc</kbd> | 退出设置、清空关键词或关闭空面板 |

## 数据与设置

- 搜索请求发给洛谷。设置与最多八条最近搜索保存在洛谷站点的本地存储中，可在面板右下角的「搜索设置」关闭记录或清除历史。
- 官方题单目录在当前标签页缓存 30 分钟。缓存只含公开的分组、题单编号和标题，不保存个人进度。详见[洛谷接口说明](LUOGU_API.md)。
- 脚本通过 jsDelivr 加载 IBM Plex Sans SC 字体样式和所需字形，加载失败时使用系统字体。

## 本地开发

使用 Node.js 18 或更高版本，无需安装 npm 依赖。

```sh
npm test
npm run preview
npm run build
```

`npm test` 会先构建再运行测试。`npm run preview` 使用模拟数据，支持切换主题、手机布局和搜索场景。也可以在构建后直接打开 [preview/index.html](preview/index.html)。

发布版本号取自 [package.json](package.json)，构建产物为 [dist/luogu-search-anywhere.user.js](dist/luogu-search-anywhere.user.js)。

## 许可

项目代码使用 [MIT 许可](LICENSE)。Carbon 图标使用 [Apache 2.0 许可](licenses/carbon-icons-LICENSE.txt)，具体来源和修改见[第三方声明](THIRD_PARTY_NOTICES.md)。
