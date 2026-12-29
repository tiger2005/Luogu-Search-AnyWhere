# 洛谷搜索接口核对

2026-12-29 核对了洛谷主站的匿名 JSON 响应，以及已登录 Edge 中列表页面内嵌的 `lentille-context` 数据和实际显示。记录对应 [洛谷配置](https://www.luogu.com.cn/_lfe/config) 版本 `2ba07924549cb2e9` 和 [主站前端](https://fecdn.luogu.com.cn/columba/loader.20261229-2417.js) 版本 `20261229-2417`。这些接口供主站页面使用，字段可能随版本改变。

## 用户名与认证

[用户搜索](https://www.luogu.com.cn/api/user/search?keyword=Limit) 使用 `GET /api/user/search?keyword=…`，结果在 `users`。主站支持用户名和 UID。题单作者 `provider` 也带有用户信息。

- 名称加粗。`isBanned` 为真时加删除线，`#SUSPENDED#` 显示为“封禁用户”。
- 名称后最多一块牌子。`color = Cheater` 时显示“作弊者”，其余用户优先使用 `badge`，没有牌子的管理员显示“管理员”。
- 牌子后依次显示 [OI 认证](https://help.luogu.com.cn/manual/luogu/account/award-certify)（`ccfLevel`，勾）与 [ICPC/CCPC 认证](https://help.luogu.com.cn/manual/luogu/account/award-certify-cpc)（`xcpcLevel`，气球）。两项各自取一个等级，低于 3 隐藏，3–5 绿色，6–7 蓝色，8 及以上金色。实测 `Limit` 同时有 7 级勾和 8 级气球。

## 题库和配色

[题库](https://www.luogu.com.cn/problem/list?keyword=P3372&page=1&type=all) 使用 `type=all`。列表请求带 `x-lentille-request: content-only` 和 `x-luogu-type: content-only`，读取 `data.problems.result` 及总量 `count`。登录后逐行对照了同一页的 50 道题，三种状态均与[主站的状态图标逻辑](https://fecdn.luogu.com.cn/columba/columba~d212aea0755a62d0.js)一致。

| `submitted` | `accepted` | 插件显示 |
| --- | --- | --- |
| `true` | `true` | 已通过，绿色勾 |
| `true` | `false` | 未通过，红色叉 |
| `false` | `false` | 未提交，横线 |
| 未提供 | 未提供 | 题目图标，不推断个人状态 |

登录样本均有 `fullScore`，未见个人 `score`。满分字段不能作为个人得分。若接口额外给出数值型 `score`，插件会在未通过的提示中保留该分数。

| `difficulty` | `ProblemDifficulty.name` | 洛谷颜色 |
| --- | --- | --- |
| 0 | 暂无评定 | `grey-3` |
| 1 | 入门 | `pink-3` |
| 2 | 普及− | `orange-3` |
| 3 | 普及 | `gold-3` |
| 4 | 普及+/提高− | `green-3` |
| 5 | 提高 | `cyan-3` |
| 6 | 提高+/省选− | `blue-3` |
| 7 | 省选/NOI− | `purple-3` |
| 8 | NOI/NOI+/CTS | `lapis-4` |

插件内置上表，未知编号按“暂无评定”显示。主题优先读取 `html[data-lcolor-theme]`，跟随页面实时切换。页面未指定时使用系统偏好。基础色取自洛谷的 `--lfe-color--*` 变量，缺失时使用内置的深浅色值。为保持 Carbon 标签和文字的可读性，前景和背景分别调节明度。

## 题单

[精选题单](https://www.luogu.com.cn/training/list?type=select&keyword=树) 支持 `type=select&keyword=…`，返回 `data.trainings.result`。[题单广场](https://fecdn.luogu.com.cn/columba/columba~f879b8db0f14a69c.js)根据登录状态和题单类别显示进度。

| 顶层 `user` | `data.acCounts` | 插件显示 |
| --- | --- | --- |
| 已登录 | 以题单 ID 为键的对象 | 查 `acCounts[id]`，缺少该键为 0 |
| 已登录 | `[]` | 该组均为 0，显示 `0 / 总题数` |
| 游客 | `[]` | 只显示题数 |
| 任意 | `null`，如精选用户题单 | 只显示题数 |

官方题单的分母是 `problemCount`。实际核对了有部分通过记录的分组和[全部为零的分组](https://www.luogu.com.cn/training/list?type=contest.gesp)，页面的零进度不一定有对应的数值键。

[官方题单](https://www.luogu.com.cn/training/list) 以 `data.categories` 列出分组。实测 `type=official` 会回退到默认分组 `srqc-jc`，带上无匹配关键词仍返回 18 条。插件通过分组键读取目录，在本地匹配题单名、编号及分组名，按题单编号去重。实测“树”命中 7 条。

首次搜索官方题单（含“全部”）会加载当前 12 个分组，每次并发最多 2 个分组。其他结果可以先操作。同一标签页在 `sessionStorage` 缓存公开分组、题单编号和标题 30 分钟。换页或重新打开搜索面板后，按命中的分组刷新进度，个人进度不会写入存储。

## 本地复核

运行 `npm test` 重新打包并验证接口样例。打开 [交互预览](preview/index.html)，切换“登录后进度”“未登录”“用户名与认证”“全部难度”和深浅色。预览与测试使用模拟数据，不包含实际账户的做题记录。
