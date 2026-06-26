# TopLife 交接文档（H5 / 框架无关）

> 给 Codex / 开发者：本目录是 **设计参考**，用 HTML 做的高保真可交互原型，**不是直接上线的生产代码**。
> 任务是：在你选定的 H5 技术栈里，**按这些原型重建** 同样的界面、交互与状态逻辑。框架不限（原生 JS、Vue、React、Svelte 皆可），自行选最合适的。

---

## 1. 这是什么

TopLife 是面向**保险顾问**的内容社区 + 展业平台，移动端 H5（单页应用，手机视口）。包含：内容信息流（朋友圈 / 知识库 / 课程）、课程学习、活动报名、个人中心、金币经济（签到 / 充值 / 打赏 / 抽奖）、内容发布（朋友圈 / 知识库 / 卡片生成）等完整闭环。

保真度：**高保真（hifi）**。颜色、字号、间距、圆角、交互态都是最终稿，按像素还原即可，下面给了设计 token。

## 2. 目录内容

- `AGENTS.md` — **给 Codex 的构建任务书**：目标、技术栈约束、从哪读起、实现要求、验收标准。Codex 先读这个。
- `TopLife-standalone.html` — **可直接双击在浏览器打开的完整原型**，离线运行、所有交互都能点。先打开它把产品跑一遍最直观。
- `spec/` — 工程规格：
  - `tokens.css` + `tokens.json` — 设计 token（颜色/间距/圆角/字号/阴影/徽标），引一次全局用。
  - `types.ts` — 数据与全局状态的 TS 类型，直接 scaffold store / props。
  - `state-model.md` — 三层状态机（`tab`/`overlay`/`sheet`）+ 完整跳转表 + 金币经济逻辑。
  - `components.md` — 建议的可复用组件清单 + props。
- `data/` — 真实示例数据：`feed.json`（信息流）、`courses.json`、`activities.json`、`reference.json`（用户/金币/个人内容/汇率/海报/发布常量）。图片为 Unsplash 照片 id，URL 模式见 `types.ts` 顶部。
- `source/TopLife.dc.html` — 原型源码（单文件）。注意这是我们内部的组件格式（`<x-dc>` 模板 + `class Component` 逻辑 + `support.js` 运行时），**不要直接照搬这套语法**，把它当作"行为与样式的权威参考"读。
- `source/support.js` — 上面那套语法的运行时，仅为让源码可跑，**无需移植**。
- `icons/` — **全部 73 个图标**，已抽成独立 SVG 文件（`icon-NN-名称.svg`）+ 一个可视化清单页 `icons/index.html`（渲染 + 名称 + 可复制代码）。详见第 7 节。
- `screenshots/` — 各主要界面截图。

### 如何读源码 `source/TopLife.dc.html`
- 结构：`<x-dc>...</x-dc>` 是 HTML 模板；下方 `<script type="text/x-dc">` 里的 `class Component extends DCLogic` 是逻辑。
- `{{ x }}` 是数据占位（取自逻辑层 `renderVals()` 返回的同名值）。
- `<sc-if value="{{ flag }}">` = 条件渲染；`<sc-for list="{{ arr }}" as="item">` = 列表渲染。
- `onClick="{{ fn }}"` = 事件绑定。
- **所有样式都是内联 `style`，可直接抄到你的 CSS。** 所有交互逻辑集中在底部那个 class 里。

## 3. 信息架构 / 路由

整体是**单页 + 状态切屏**，建议在 H5 里用路由或一个全局视图状态机实现。三层：

**底部 Tab（主视图，`state.tab`）**
1. `home` 主页 — 内容信息流
2. `course` 课程 — 课程合集 / 我的学习
3. `activity` 活动 — 活动列表 / 报名
4. `profile` 我的 — 个人主页
- 中间有一个 **＋ 悬浮按钮**，打开"发布"选择浮层。

**全屏二级页（`state.overlay`，从主视图 push 出来）**
`momentDetail` 朋友圈详情 · `article` 文章详情 · `video` 视频详情 · `digest` 视频文稿 · `search` 搜索 · `pubMoment` 发布朋友圈 · `pubKnow` 发布知识库 · `cardGen` 文案卡片生成 · `create` 发布入口 · `actDetail` 活动详情 · `mineActs` 我的活动 · `coursePlay` 课程播放 · `author` 作者主页 · `assets` 我的资产 · `lottery` 抽奖 · `medals` 勋章/挂件 · `settings` 系统设置 · `toolbox` 工具箱 · `schedule` 日程 · `rate`/`rateDetail` 汇率 · `poster`/`posterDetail` 海报

**底部弹层 / 弹窗（`state.sheet`，浮在当前页之上）**
`recharge` 充值 · `lowcoin` 余额不足引导 · `reward` 打赏 · `rewardGate` 打赏解锁内容 · `tipList` 打赏榜 · `share` 分享 · `enroll` 报名确认 · `relAct` 关联活动选择 · `cat` 分类选择 · `dl` 下载/打赏设置 · `privacy` 隐私设置 · `comments` 评论列表 · `script` 讲解稿 · `reply` 回复输入 · `commentMenu` 评论长按菜单 · `postMenu` 帖子菜单 · `delPost` 删除确认 · `draftConfirm` 草稿保存确认

> 模型很清晰：**`tab` 决定主视图，`overlay` 决定全屏二级页（null = 不显示），`sheet` 决定弹层（null = 不显示）**。三者基本正交，建议在状态里就这么存。

## 4. 各主界面说明

### 启动 / 登录闸门（`authed === false`）
- 全屏青绿渐变启动页，居中 Logo「TopLife」+ 标语「保险顾问的内容社区与展业平台 / 学习·分享·活动·工具，一站集成」。
- 底部两个按钮：**微信授权登录**（主，青绿实心）、**手机号登录**（次，描边）。
- 点登录 → `authed = true`，进入主页并 toast「登录成功」。未登录时点需要登录的操作会弹此闸门。
- 截图：`screenshots/01-login.png`

### 主页 Home（`tab=home`）
- 顶部青绿渐变 header：Logo、搜索/消息/日程图标（带小红点）、右上胶囊（小程序风格胶囊按钮占位）。
- 频道 Tab（`state.ch`）：**最新 / 热门 / 关注 / 推荐**，选中字号略大 + 白色下划线。
- 右侧：**瀑布流/列表** 视图切换（`feedView`: grid/list）+ 筛选漏斗图标（开筛选面板 `filterOpen`）。
- 内容区：双列瀑布流卡片（`wfColA`/`wfColB` 两列）。卡片类型有 **课程 / 知识库 / 朋友圈**，左上角彩色类型徽标；带封面图、标题、标签 chip、作者头像+名、点赞数。"优质创作者"带 ★ 标。
- 截图：`screenshots/02-home.png`

### 课程 Course（`tab=course`）
- 顶部搜索框「搜索课程」+ 横向分类 Tab（全部 / 保司培训 / 财经晨报 / 入职培训 / 新人…）+ 漏斗筛选。
- 入口行：**课程合集 ▸ / 我的学习 ▸**。
- 双列课程卡：封面带 ▶ 播放量、💬 评论数、右下时长徽标；标题、作者。
- 点卡片进 `coursePlay` 课程播放页（含章节列表 `chapterRows`、切章）。
- 截图：`screenshots/03-course.png`

### 活动 Activity（`tab=activity`）
- 顶部搜索框「搜索活动」+ 横向分类 Tab（全部 / 平台活动 / 外部活动 / 团队活动 / 医疗探访…）+ 漏斗筛选（`actFilterOpen`，可按 时间/地区/费用/状态 筛）。
- 筛选 chip 行：所有活动 / 线上活动 / 线下活动 …… 右侧「我的活动 ▸」（`mineActs`）。
- 活动卡：封面带「报名中」角标 + "N人已报"头像叠加；右侧标题、线上/线下+平台/外部 标签、📅 日期、📍 地点、费用（免费/¥199）、**立即报名 / ✓已报名** 按钮；底部主办人 + 「已报X/限N ▸」。
- 点「立即报名」→ `enroll` 报名确认弹层 → 确认后 `joins[id]=true`。
- 截图：`screenshots/04-activity.png`

### 我的 Profile（`tab=profile`）
- 青绿渐变头部：头像、姓名 + 团队徽章（如「星耀团队」）、签名、「内勤」标、「优质创作者」、「N枚勋章 ▸」、右上**签到**按钮（签到后变「已签到」+5金币、连签累加）、设置/通知图标。
- 数据行：关注 / 粉丝 / 获赞 / 金币（4 个数字）。
- 快捷宫格：我的日程 / 我的勋章 / 账户充值 / 金币商城。
- 内容 Tab（`profTab`）：动态 / 评论 / 收藏 / 点赞 / 打赏；下面再有子筛选 chip（全部 / 朋友圈 / 知识库）。下方按所选 Tab 显示瀑布流或评论列表。
- 截图：`screenshots/05-profile.png`

### 朋友圈详情（`overlay=momentDetail`）
- 顶部返回 + 「朋友圈详情」+ 分享。作者头像/角色徽标（★BOSS 等）/ +关注按钮。
- 正文（含 #话题# 高亮）、图片（单图/九宫格）、点赞/评论/收藏/打赏互动栏（实时数字）、评论列表（可点赞、回复、长按菜单）。
- 打赏走金币：余额不足触发 `lowcoin` 引导充值；打赏后进打赏榜。
- 截图：`screenshots/06-moment-detail.png`

## 5. 交互与行为要点

- **导航**：底 Tab 切 `tab` 且清空 `overlay`；卡片点击 push `overlay`；二级页返回箭头清 `overlay`；弹层点遮罩/取消清 `sheet`。
- **Toast**：`flash(msg)` 显示约 1.4s 后自动消失（`state.toast`）。大量"演示原型"操作只弹 toast 占位，真实项目里接对应接口。
- **金币经济（重点业务逻辑）**：
  - `coins` 余额（初始 128）。`signIn()` 每日签到 +5、连签 `signStreak` 累加，当日重复签到提示「今日已签到」。
  - 充值档位 `[6,30,68,128,328,648]`，`confirmRecharge` 加余额。
  - **扣费统一走 `spend(cost, okMsg, after)`**：余额够则扣费+提示；不够则弹 `lowcoin`（记录 `gateCost`/`gateAfter`），可一键跳充值。打赏、开通 IIQE 刷题（100）、抽奖（10）都走这套校验。
  - 抽奖 `drawLottery` 从奖池随机，命中金币奖励即时入账。
- **社交态用 key-map 存**：`follows{}` / `likes{}` / `stars{}` / `joins{}`，点击 toggle 并 toast。还原时建议同样用 `{ [id]: boolean }`。
- **发布闭环**：
  - 发朋友圈 `pubMoment`：受控文本、最多 9 张图、话题选择器、分类/关联活动/隐私设置（各自弹层）、**草稿**（返回时若有内容弹 `draftConfirm`，可存草稿 `draft`）。
  - 卡片生成 `cardGen`：多套模板 chip 切换，生成文案卡。
  - 发知识库 `pubKnow`：标题/简介/正文。
  - 提交后把新帖 unshift 进 `userPosts`，跳回主页最新频道。
- **设置**：通知/私信/夜间模式等开关（`setNotif`/`setMsg`/`setNight`…），自定义 toggle 开关样式见 `switchTrack`/`switchKnob`。
- **筛选面板**：主页 `filterOpen`、课程 `courseFilterOpen`、活动 `actFilterOpen`，多为底部/抽屉式条件筛选。

## 6. 设计 Token

**字体**：`Noto Sans SC`（中文，权重 400/500/700/900），回退 `-apple-system, sans-serif`。Logo「Top」白 +「Life」半透明白。

**主色 / 品牌**
- 主青绿 `#00b7ae`（强调、选中、按钮）
- Header 渐变 `linear-gradient(140deg, #2dd4cc 0%, #00b7ae 56%, #03b4ae 100%)`
- 浅青底 `#e9faff`（选中态底）、深青字 `#038e88`
- 青绿按钮渐变 `linear-gradient(135deg, #2dd4cc, #00b7ae)`

**中性色**
- 页面底 `#f8fafc` / `#f4f6f8`，分隔/描边 `#e2e8f0`
- 主文字 `#1f2937`，次文字 `#6b7280` / `#475569`，弱文字 `#94a3b8` / `#9aa4ae`

**强调 / 状态色**
- 橙（活动/提示）`#fb8743`，红（费用/警示/红点）`#e0524b` / `#ff5a3c`
- 金（勋章）底 `#f7eedb` 字 `#8a6d3b`
- BOSS 黑徽标底 `#16181c`

**徽标体系（`badge(text, kind)`）**：`boss` 黑 / `teal` 青实心 / `tealSoft` 浅青 / `orange` 橙 / `gold` 金 / `mint` 薄荷。徽标字号 9px、圆角 7px、padding 1px 7px。

**圆角**：卡片 14px，弹层/按钮 ~12–16px，chip 16px，小徽标 7–9px，手机外框 30px。

**阴影**：卡片 `0 1px 8px rgba(20,40,55,0.06)`；浮层/手机 `0 24px 70px rgba(15,40,55,0.28)`。

**视口 / 容器**：手机画布 **412 × 862px**（设计基准；做 H5 用 `100vw/100vh` 自适应即可）。底部 Tab 栏高 76px。

**字号梯度**：频道标题 16–17px，正文 13–14px，次要 12px，标签/小字 9–11px，姓名/标题加粗 700。命中目标 ≥ 44px。

**图片**：原型里的**照片**用 Unsplash 占位图（在线 URL，仅占位，真实项目替换为自有 CDN）。**图标**全是内联 SVG 矢量图，已整理在 `icons/`（见第 7 节）。

## 7. 图标与切图说明（重要）

**这个原型没有位图切图，所有图标都是内联 SVG 矢量图——对 Codex 复刻来说这比切图更好**：可直接把 SVG 代码抄进项目、无限缩放不糊、改色只改一个词、不用管理一堆图片资源。

已为你整理好：
- `icons/index.html` — 打开即看 **73 个图标的可视化清单**：每个图标有渲染图、编号 `icon-NN`、推测用途名、可直接复制的 SVG 代码。
- `icons/icon-NN-名称.svg` — 每个图标的**独立 SVG 文件**，已统一为线性风格、`viewBox="0 0 24 24"`、颜色改成 `currentColor`。

**用法**：Codex 既可以直接内联这些 SVG，也可以做成一套 icon 组件 / SVG sprite。改色只需给父元素设 `color`，或把 `currentColor` 换成目标色；线宽用 `stroke-width`（原型多为 1.8–2.4）。
- 命名是按用途的推测（如 `search`/`bell`/`heart`），**以渲染图为准**；少数没把握的用 `icon-NN.svg`。
- 如需位图格式（PNG/iconfont）再说，但矢量通常是更优解，不建议转成切图。

> 照片类素材（信息流封面、头像）原型用的是 Unsplash 在线占位图，**不属于需要切图的图标**，真实项目直接换自有图源即可。

## 8. 拿到「渲染后纯 HTML」最快的办法（给 Codex）

源码是 `{{}}` 模板，但 `TopLife-standalone.html` 跑起来后，DOM 就是**纯 HTML + 内联样式**——这是最适合直接翻译的形态。让 Codex 这样自取任意屏幕/浮层的干净 HTML：

1. 浏览器打开 `TopLife-standalone.html`，点「微信授权登录」进入，导航到目标界面（切 Tab / 打开详情 / 弹层都行）。
2. F12 控制台粘贴运行下面这段，会把当前手机屏幕的**去噪 HTML**复制到剪贴板：

```js
(() => {
  const frame = [...document.querySelectorAll('div')]
    .find(d => { const r = d.getBoundingClientRect(); return Math.abs(r.width-412)<2 && r.height>800; });
  const c = frame.cloneNode(true);
  c.querySelectorAll('*').forEach(n => { n.removeAttribute('data-dc-tpl'); n.removeAttribute('data-om-id'); });
  c.querySelectorAll('span.sc-interp').forEach(s => { const p=s.parentNode; while(s.firstChild)p.insertBefore(s.firstChild,s); p.removeChild(s); });
  c.removeAttribute('data-dc-tpl'); c.removeAttribute('data-om-id');
  const html = c.outerHTML.replace(/>\s+</g,'><');
  copy(html);            // 已复制到剪贴板（也可 console.log(html)）
  return html.length + ' chars copied';
})()
```

3. 粘进任意 `.html`，外面套 `<body style="font-family:'Noto Sans SC'">` 即可独立预览。每个屏幕/浮层都可这样导一份，得到像素级准确的 HTML/CSS 参考再翻译进你的技术栈。

> 颜色会是 `rgb(...)` 形式（浏览器计算值），对照第 6 节的十六进制即可。`cursor:pointer` 的元素就是可点/可交互节点。

## 9. 建议的还原顺序

1. 搭壳：手机视口 + 底 Tab + `tab/overlay/sheet` 三层视图状态机。
2. 主页信息流（瀑布流卡片 + 频道/视图切换）——复用度最高的卡片组件先做。
3. 朋友圈详情 + 评论/打赏（带出金币经济）。
4. 课程、活动两个 Tab + 各自详情/报名/播放。
5. 我的 + 资产/签到/充值/抽奖/勋章/设置。
6. 发布闭环（朋友圈/知识库/卡片/草稿）。
7. 各类弹层、筛选、分享、搜索补齐。

---
有疑问以 `TopLife-standalone.html` 的实际表现为准。
