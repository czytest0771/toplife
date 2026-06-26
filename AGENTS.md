# AGENTS.md — TopLife H5 复刻任务书（给 Codex）

## 目标
把本目录里的设计原型 **TopLife**（面向保险顾问的内容社区 + 展业平台，移动端）在 **H5** 里完整复刻。框架自选（原生 JS / Vue / React / Svelte 皆可，无强制要求），用你选定栈的惯用工程结构落地。

## 这是什么 / 不是什么
- 本目录是**设计参考**，不是可直接上线的代码。
- `source/TopLife.dc.html` 是原型源码，但用的是内部组件格式（`<x-dc>` 模板 + `support.js` 运行时），**别照抄它的语法**，把它当"样式 + 交互的权威参考"读。
- 任务是**重建**这些界面与交互逻辑，不是搬运 HTML。

## 保真度
**高保真**：颜色/字号/间距/圆角/交互态都是最终稿，按 `spec/tokens.*` 像素级还原。

## 从哪读起（按顺序）
1. `README.md` — 总览：信息架构、各界面、设计系统、还原顺序。
2. **跑 `TopLife-standalone.html`** — 离线打开，把整个产品点一遍（先点「微信授权登录」）。这是行为的最终裁判。
3. `spec/state-model.md` — 三层状态机（`tab` / `overlay` / `sheet`）+ 完整跳转表 + 金币经济逻辑。**这是架构核心，先吃透。**
4. `spec/types.ts` — 数据与状态的 TS 类型，直接拿去 scaffold store / props。
5. `spec/tokens.css` + `tokens.json` — 设计 token，引一次全局用。
6. `spec/components.md` — 建议的组件拆分 + props。
7. `data/*.json` — 真实示例数据（信息流/课程/活动/个人/常量），直接接入。
8. `icons/index.html` + `icons/*.svg` — 73 个矢量图标，按需取用（已统一 currentColor）。
9. `screenshots/*.png` — 各主界面视觉参考。

## 拿到「像素级渲染 HTML」的办法
源码是模板，但 standalone 跑起来后 DOM 就是纯 HTML+内联样式。需要某个屏幕/浮层的精确结构时，按 **README 第 8 节** 的一行脚本，在 standalone 控制台里导出当前屏的去噪 HTML（比静态文件更新鲜）。这是把视觉翻译成代码最快的途径。

## 实现要求
- **状态优先**：先把 `AppState`（types.ts）和三层视图状态机搭出来，再填界面。`tab` 决定主视图，`overlay`（null=无）决定全屏二级页，`sheet`（null=无）决定弹层。三者正交。
- **数据驱动**：界面从 `data/*.json` 渲染，不要把内容写死在模板里。
- **金币经济**走统一 `spend(cost, okMsg, after)` 闸门（见 state-model.md），余额不足统一弹 `lowcoin` 引导充值。
- **社交态**用 `{ [key]: boolean }` map 存（follows/likes/stars/joins）。
- **样式**用 `tokens` 变量；移动端 H5 用 `100vw/100vh` 自适应，设计基准 412×862。点击区 ≥44px。
- **字体** Noto Sans SC（Google Fonts），回退 PingFang SC / system。
- **图片**原型是 Unsplash 占位图（在线 URL，模式见 types.ts 顶部注释），真实项目替换为自有 CDN。
- 图标用 `icons/` 里的内联 SVG，改色设父级 `color` 或替换 `currentColor`。

## 建议的还原顺序
1. 应用壳：手机视口 + 底部 Tab + `tab/overlay/sheet` 状态机。
2. 首页信息流（瀑布流卡片 + 频道/视图切换）——复用度最高，先做 `FeedCard`。
3. 朋友圈详情 + 评论/打赏（带出金币经济）。
4. 课程、活动两个 Tab + 详情/报名/播放。
5. 我的 + 资产/签到/充值/抽奖/勋章/设置。
6. 发布闭环（朋友圈/知识库/卡片/草稿）。
7. 各类弹层、筛选、分享、搜索补齐。

## 验收标准
- 4 个底部 Tab + 登录闸门可正常切换。
- 首页 4 频道（最新/热门/关注/推荐）+ 瀑布流/列表切换生效。
- 金币闭环可走通：签到加币、充值、打赏（余额不足引导充值）。
- 发布朋友圈可提交并出现在首页"最新"。
- 视觉与 `screenshots/` 和 standalone 一致（颜色/间距/圆角对照 tokens）。
- 有疑问一律以 `TopLife-standalone.html` 实际表现为准。
