# 状态模型 & 跳转表

整个应用是**单页 + 一个全局状态对象**驱动的视图状态机。完整类型见 `types.ts` 的 `AppState`。
三个正交维度决定"看到什么"：

| 维度 | 字段 | 取值 | 含义 |
|---|---|---|---|
| 主视图 | `tab` | home / course / activity / profile | 底部 Tab |
| 全屏二级页 | `overlay` | null + 21 种 | null=不显示；非空=盖在主视图上的整页 |
| 弹层/弹窗 | `sheet` | null + 18 种 | null=不显示；非空=浮在最上层的底部弹层或对话框 |

> 渲染优先级（从下到上）：主视图(`tab`) → 二级页(`overlay`) → 弹层(`sheet`) → toast。
> 未登录时（`authed=false`）整屏被启动/登录页覆盖。

## 关键跳转表（动作 → 状态变更）

### 导航
| 动作 | 变更 |
|---|---|
| 点底部 Tab | `{ tab: X, overlay: null }` |
| 点内容卡 | `{ overlay: 'momentDetail', mdPost: post, ...重置详情态 }` |
| 二级页返回 | `{ overlay: null }`（或返回上一级 overlay） |
| 弹层取消/遮罩 | `{ sheet: null }` |
| 中间 ＋ 按钮 | `{ overlay: 'create' }` |

### 登录
| 动作 | 变更 |
|---|---|
| 微信授权登录 / 手机号登录 | `{ authed: true }` + toast「登录成功」 |
| 退出登录 | `{ authed: false, tab:'home', overlay:null, sheet:null }` |

### 金币经济（核心业务逻辑）
所有扣费走统一闸门 `spend(cost, okMsg, after)`：
```
spend(cost):
  if coins < cost:  → { sheet:'lowcoin', gateCost:cost, gateAfter:after }   // 弹"余额不足"，可跳充值
  else:             → { coins: coins - cost }  + toast(okMsg)
```
| 动作 | 变更 |
|---|---|
| 签到 | 若今日已签 → toast「今日已签到」；否则 `{ signedToday:true, coins:+5, signStreak:+1 }` |
| 选充值档位 | `{ rechargeAmt: v }` |
| 确认充值 | `{ coins: coins + rechargeAmt, sheet:null }` + toast |
| 打赏（金币足） | `{ coins:-amt, mdCoinN:+amt, mdTipped:true, sheet:null }` |
| 打赏（金币不足） | `{ sheet:'lowcoin', gateCost:amt, gateAfter:'reward' }` |
| 余额不足 → 去充值 | `{ sheet:'recharge' }` |
| 抽奖（成本 10） | 金币足则随机命中奖池，命中金币即时入账；不足走 lowcoin |
| 开通 IIQE（成本 100） | 扣费成功 toast「已开通 IIQE 刷题权限」 |

### 社交态（按 key 的 toggle，map 存储）
| 动作 | 变更 |
|---|---|
| 关注/取关 | `follows[key] = !follows[key]` + toast |
| 点赞 | `likes[key] = !likes[key]`（详情页另有 mdLike + mdLikeN 计数） |
| 收藏 | `stars[key] = !stars[key]` + toast |
| 报名活动 | 点「立即报名」→ `{ sheet:'enroll' }`；确认 → `joins[actSel]=true` + toast「报名成功」 |

### 发布闭环
| 动作 | 变更 |
|---|---|
| 打开发布朋友圈 | `{ overlay:'pubMoment' }`（若有草稿则回填 draft） |
| 加图 | `pubImgs.push(...)`（上限 9，超出 toast） |
| 选分类/关联活动/隐私 | 各开对应 sheet：`cat`/`relAct`/`privacy` |
| 返回且有内容 | `{ sheet:'draftConfirm' }`（可存草稿 / 放弃） |
| 提交发布 | 新帖 unshift 进 `userPosts`，清空输入，`{ overlay:null, tab:'home', ch:'latest' }` + toast |
| 生成文案卡 | `{ overlay:'cardGen' }`，`pubCardTpl` 切模板 |
| 发布知识库 | `{ overlay:'pubKnow' }`，提交同样并入 userPosts |

### 设置
| 动作 | 变更 |
|---|---|
| 切开关 | `setNotif/setMsg/setNight = !` 对应值 |

## 频道派生（首页 `ch`）
内容一致，仅排序/筛选不同（见 `data/feed.json` 的 stat 字段，scoreOf = view + like×2 + coin×3 + comment×5 + share×10 + star×10）：
- `latest` 最新：原序
- `hot` 热门：按 score 倒序
- `follow` 关注：仅 `followAuthors=['言叔°','阿哲','青禾·子默']` 的内容，空态「您还没有关注的作者」
- `rec` 推荐：score≥60 的内容 + 必看课程
