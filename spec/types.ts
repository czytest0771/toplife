// TopLife 数据 & 状态 类型定义（框架无关，纯 TS 类型，供 Codex scaffold store / props 用）
// 图片说明：原型用 Unsplash 占位图。下面 *.json 里 photo 字段是 unsplash 照片 id，
//   封面 URL = `https://images.unsplash.com/photo-${id}?w=600&h=450&fit=crop&q=75`
//   头像 URL = `https://images.unsplash.com/photo-${id}?w=160&h=160&fit=crop&crop=faces&q=75`
// 真实项目替换为自有 CDN。

/* ───────────── 内容 / 信息流 ───────────── */
export type BadgeKind = 'boss' | 'teal' | 'tealSoft' | 'orange' | 'gold' | 'mint';
export interface Badge { text: string; kind: BadgeKind; }

export interface PostStat { like: number; coin: number; star: number; comment: number; view: number; share: number; }

/** 朋友圈 / 知识库 / 课程 统一帖子模型 */
export interface FeedPost {
  name: string;            // 作者
  avatar: string;          // 头像 photo id
  badges: Badge[];         // 职务 + 奖牌 + 发布属性，混在一起，渲染时再分层（见 components.md BadgeRow）
  time: string;            // "27分钟前"
  text: string;            // 正文（含 #话题# 文本）
  cat: string;             // 分类标签，可能为空
  stat: PostStat;
  // 三选一形态：
  isSingle?: boolean;      // 单图
  isGrid?: boolean;        // 九宫格
  cover?: string;          // 单图封面 photo id
  images?: string[];       // 九宫格 photo id 列表
  // 否则为纯文字卡（text-only）
  stamp?: boolean;         // 是否带印章装饰
}

/** 瀑布流卡片（由 FeedPost 派生，首页双列） */
export interface WaterfallCard {
  kind: 'course' | 'know' | 'moment' | 'text';
  title?: string; text?: string;   // 图文卡用 title，纯文字卡用 text
  cover?: string;                   // photo id（text 卡无）
  bg?: string;                      // 纯文字卡渐变底
  tag: string; meta?: string;
  name: string; face: string; likes: number | string;
  badge: string;                    // 左上类型徽标文案：课程/知识库/朋友圈
  verified: boolean;                // 作者是否"优质创作者"
}

/* ───────────── 课程 / 活动 ───────────── */
export interface Course {
  tag: string; title: string; author: string; face: string; cover: string;
  views: string; comments: number; duration: string;  // "42:30"
}
export interface CourseChapter { t: string; d: string; done: boolean; }

export interface Activity {
  cat: string;                 // 平台活动/团队活动/外部活动/医疗探访/家庭…
  online: boolean;             // 线上/线下
  st: '报名中' | '进行中' | '已结束';
  free: boolean; priceLabel?: string;  // 收费时 "¥199"
  joined: number; quota: string;       // "已报66/限100"
  big: string; wd: string; clk: string; // 日期块 "06.26" / "周四" / "14:00"
  tags: string[]; title: string; time: string; place: string; host: string;
  cover: string; mine?: boolean;       // mine=我主办/参与
}

/* ───────────── 个人主页 ───────────── */
export interface ProfileItem {
  type: '朋友圈' | '知识库' | '课程';
  cover?: string; isText?: boolean; bg?: string; text?: string;
  title?: string; tag: string; likes: number | string; isCourse?: boolean;
}
export interface User {
  name: string; avatar: string; team: string;        // "星耀团队"
  signature: string; tags: string[];                 // ["内勤","优质创作者"]
  follows: number; fans: number; praised: string; coins: number;
  medalCount: number;
}

/* ───────────── 金币经济 / 资产 ───────────── */
export interface Medal { e: string; n: string; got: boolean; }  // emoji + 名称 + 是否已获得
export interface RewardTier { v: number; }                      // 充值/打赏档位金额

/* ───────────── 全局状态（单页状态机，见 state-model.md） ───────────── */
export type Tab = 'home' | 'course' | 'activity' | 'profile';
export type Channel = 'latest' | 'follow' | 'hot' | 'rec';
export type FeedView = 'grid' | 'list';

export type Overlay = null
  | 'momentDetail' | 'article' | 'video' | 'digest' | 'search'
  | 'pubMoment' | 'pubKnow' | 'cardGen' | 'create'
  | 'actDetail' | 'mineActs' | 'coursePlay' | 'author' | 'assets'
  | 'lottery' | 'medals' | 'settings' | 'toolbox' | 'schedule'
  | 'rate' | 'rateDetail' | 'poster' | 'posterDetail';

export type Sheet = null
  | 'recharge' | 'lowcoin' | 'reward' | 'rewardGate' | 'tipList'
  | 'share' | 'enroll' | 'relAct' | 'cat' | 'dl' | 'privacy'
  | 'comments' | 'script' | 'reply' | 'commentMenu' | 'postMenu'
  | 'delPost' | 'draftConfirm';

export interface AppState {
  authed: boolean;            // 登录闸门：false 显示启动/登录页
  tab: Tab;                   // 当前主视图
  ch: Channel;                // 首页频道
  feedView: FeedView;         // 瀑布流/列表
  overlay: Overlay;           // 全屏二级页（null=无）
  sheet: Sheet;               // 底部弹层/弹窗（null=无）
  toast: string;              // flash 提示，1.4s 后清空

  // 金币经济
  coins: number;              // 余额（初始 128）
  signedToday: boolean; signStreak: number;
  rechargeAmt: number;        // 选中的充值档位
  gateCost: number; gateAfter: string | null;  // 余额不足闸门上下文

  // 社交态（按 key 记录的开关 map）
  follows: Record<string, boolean>;
  likes: Record<string, boolean>;
  stars: Record<string, boolean>;
  joins: Record<string | number, boolean>;

  // 发布·受控输入
  momentText: string; pubImgs: string[]; cat: string | null;
  pubAct: string; privacy: 'all' | 'self'; pubCardTpl: number;
  draft: unknown | null; userPosts: FeedPost[];
  knowTitle: string; knowIntro: string; knowBody: string;

  // 详情上下文
  actSel: number; authorSel: string; playChapter: number;

  // 朋友圈详情态
  mdPost: FeedPost | null; mdLike: boolean; mdStar: boolean;
  mdLikeN: number; mdStarN: number; mdShareN: number; mdCoinN: number;
  mdComments: Comment[]; mdTipped: boolean;

  // 设置开关
  setNotif: boolean; setMsg: boolean; setNight: boolean;
  profTab: '动态' | '评论' | '收藏' | '点赞' | '打赏'; profSub: string;
}

export interface Comment { id: string | number; name: string; text: string; mine?: boolean; }
