# 组件清单（建议的可复用组件 + props）

按原型实测整理。可作为 Codex 拆组件的蓝本；样式值见 `tokens.css`，更精确的内联样式可用 README 第 8 节脚本从 standalone 导出。

## 布局壳
| 组件 | 说明 | props |
|---|---|---|
| `AppShell` | 手机视口容器(412×862,圆角30)，承载 主视图/overlay/sheet 三层 | — |
| `BottomNav` | 底部 Tab 栏(高76)，4 项 + 中间凸起 ＋ FAB | `active: Tab`, `onChange`, `onCreate` |
| `Header` | 顶部青绿渐变头(home/course/activity 通用) | `title?`, `right?: ReactNode`, 装饰圆形若干 |
| `SubPage` | 全屏二级页壳：白底 + 返回箭头 + 居中标题 | `title`, `onBack`, `right?` |
| `BottomSheet` | 底部弹层：遮罩 + 上滑卡片 + 圆角顶 | `open`, `onClose`, `title?`, `children` |
| `Dialog` | 居中弹窗(删除确认/余额不足等) | `open`, `onClose`, `children` |
| `Toast` | flash 顶/中提示，1.4s 自动消失 | `text` |

## 内容
| 组件 | 说明 | props |
|---|---|---|
| `WaterfallFeed` | 双列瀑布流(奇偶分列) | `items: WaterfallCard[]`, `onOpen` |
| `FeedCard` | 瀑布流卡：封面/纯文字两态，标题+标签+作者行 | `card: WaterfallCard`, `onClick` |
| `ChannelTabs` | 最新/热门/关注/推荐，选中字号大+下划线 | `value: Channel`, `onChange` |
| `ViewToggle` | 瀑布流/列表切换段控 | `value: FeedView`, `onChange` |
| `AuthorRow` | 头像 + 昵称 + 优质创作者徽标 + 点赞数 | `name`, `face`, `verified`, `likes` |
| `Badge` | 通用徽标，6 种 kind(见 tokens.badgeKinds) | `text`, `kind: BadgeKind` |
| `BadgeRow` | 帖子徽章分层：职务(头像下,唯一)/奖牌(昵称后,可多)/发布属性(第二行) | `badges: Badge[]` |
| `Chip` | 分类/筛选 chip，选中态浅青底 | `label`, `active`, `onClick` |
| `TagPill` | 内容标签(浅青底深青字) | `text` |

## 课程 / 活动
| 组件 | 说明 | props |
|---|---|---|
| `CourseCard` | 封面+播放量/评论/时长徽标+标题+作者 | `course: Course`, `onPlay` |
| `CoursePlayer` | 课程播放页：视频区 + 章节列表 | `course`, `chapters: CourseChapter[]`, `current`, `onPick` |
| `ActivityCard` | 活动卡：封面角标+报名人头像叠加+信息+报名按钮 | `activity: Activity`, `joined`, `onJoin` |
| `CatScroller` | 顶部横向分类 Tab(可滚) | `cats: string[]`, `value`, `onChange` |
| `FilterPanel` | 抽屉/底部筛选(时间/地区/费用/状态) | `open`, `filters`, `onApply`, `onReset` |

## 个人 / 资产
| 组件 | 说明 | props |
|---|---|---|
| `ProfileHeader` | 渐变头：头像+团队徽章+签名+数据行+签到 | `user: User`, `signed`, `onSignIn` |
| `QuickGrid` | 快捷宫格(日程/勋章/充值/商城) | `items: {icon,label,onClick}[]` |
| `SwitchRow` | 设置项 + 自定义开关(track 46×26,knob 22) | `label`, `on`, `onToggle` |
| `CoinTier` | 充值/打赏档位卡(选中描边青绿) | `value`, `active`, `onPick` |
| `MedalGrid` | 勋章/挂件墙(已得高亮,未得灰) | `items: Medal[]` |
| `LotteryWheel` | 抽奖(成本10金币) | `prizes: string[]`, `result`, `onDraw` |

## 详情 / 互动
| 组件 | 说明 | props |
|---|---|---|
| `MomentDetail` | 朋友圈详情：作者+正文(#话题#高亮)+图片+互动栏+评论 | `post: FeedPost`, 互动态 |
| `InteractBar` | 点赞/评论/收藏/打赏，实时计数 | `like/star/coin/comment` 状态 + handlers |
| `CommentList` | 评论列表(点赞/回复/长按菜单) | `comments: Comment[]`, handlers |
| `Composer` | 评论/回复输入条(+表情) | `value`, `onChange`, `onSend`, `placeholder` |
| `ShareSheet` | 分享面板(朋友圈/多图/文章 等场景) | `kind`, handlers |
| `CardGen` | 文案卡生成(多模板切换) | `templates`, `index`, `text`, `onPick` |

## 发布
| 组件 | 说明 | props |
|---|---|---|
| `PubMoment` | 发布朋友圈：文本域+9宫格图+话题选择+属性行(分类/活动/隐私) | 受控 state |
| `PubKnow` | 发布知识库：标题/简介/正文 | 受控 state |
| `ImageGrid9` | 最多 9 张可删图栅格 + 加号 | `images`, `onAdd`, `onRemove` |
| `TopicPicker` | #话题# 选择/搜索/新建 | `keyword`, `results`, `onPick`, `onCreate` |
