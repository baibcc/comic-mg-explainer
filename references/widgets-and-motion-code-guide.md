# 图形运动、光影美感与小组件绘制方式指南（源码索引）

本指南对应 `code-templates/engine_3x4_detective.js` 与 `code-templates/scenes_3x4_detective.js` 中的全部核心绘制函数，全部采用**纯确定性 SVG + HTML + Canvas 渲染**（由时间戳 `t` 与固定随机种子驱动，无外部 API 依赖）。

---

## 一、核心运动物理与零回弹摄像机（Motion & Camera Physics）

| 能力模块 | 所在文件 / 函数 | 核心参数与美学要点 |
|---|---|---|
| **缓动与 12fps 抽帧** | `scenes_3x4_detective.js`<br>`easeOutCubic` / `easeInOutCubic` / `easeOutBack` / `step12` / `boil` | 矢量手绘微抖 `boil(t, seed, amp)` 锁死 12fps 抽帧，保留复古赛璐珞手工质感。 |
| **9 档电影级震屏耦合** | `engine_3x4_detective.js`<br>`SHAKE_MAP` + `computeShake(t)` | `epic_slam`（28px + 3.6% 瞬冲）、`mid_jolt`（23px + 1.35° + 2.8% 瞬冲，每 2 卡稳态中段必震）、`punchline_boing`、`comic_slam` 等 9 档，**`0.55×`** 联动底部字幕与进度条 HUD。 |
| **两级变速无回弹运镜** | `scenes_3x4_detective.js`<br>`getCameraPoseAt` + `computeDwellPose` | 开场 `0.30s` 全桌 100% 亮俯瞰 → `0.55s` 对数俯冲（`0.85s` 落位）；簇内平推 `0.26s`，跨簇抛物线飞镜 `0.64s`（拉高至 `zoom=0.75` + 轻旋 `3.5°`）；起飞直接衔接上一卡 `computeDwellPose` 呼吸末位，**彻底消除第 1 帧回弹顿挫**。 |
| **网页 60fps 预览 / 出片满血快门模糊** | `engine_3x4_detective.js` (`IS_RENDER_MODE`) + `renderTabletopWorld` | 离线 `?render=1` 逐帧出片保留 **7 帧（结尾循环 9 帧）** `1/24s` `<use href="#tt_world">` 快门残影 + `mbDir` 方向性柔化模糊；网页实时预览走单层轻量化保 60fps。 |
| **方向性动态模糊 & 破框残影** | `mbDir` / `mbSlideX` / `mbSlideY` / `cardWhipIn` / `renderHeroBlur` | 卡片三向飞入与双层透明前景物件（`*_hero.png`）的 5 层残影破框冲出。 |
| **0.45s 首尾无缝循环拉远** | `getCameraPoseAt` + `renderTabletopWorld` | 片尾最后 `0.45s` 拉回开场全桌机位（`zoom → 0.295`），终局卡渐隐、桌心绝密档案重现、手稿恢复全亮，实现短视频高复播闭环。 |

---

## 二、侦探大画桌、光影与 2.5D 美感绘制（Tabletop & Lighting Aesthetics）

| 视觉元素 | 函数名 | 绘制方式与视觉层次 |
|---|---|---|
| **真 4K 画室大桌底层** | `drawTabletopBase(t)` | `3600×4800` 世界坐标，复用 `resources/tabletop/studio_desk_4k.jpg` + `900×672` `tabletop_wood_4k.jpg` 1:1 `<pattern>` 软光叠加（`opacity: 0.18, soft-light`）+ 顶部铆钉铭牌 + 四周 4 件透明文具道具。 |
| **侦探线索墙底层** | `drawDetectiveBoardUnderlay()` | 3 张带红图钉的复古便签（`CLUE #01/#02/#03`）+ 桌心虚线粉笔框 `★ FINAL TRUTH · 终局档案 ★`。 |
| **压底流光红绳网** | `drawDetectiveRedStrings(t, cards, pose)` + `getCardPinWorld` | 17 段贝塞尔红绳永久压在手稿卡底下，每条绳带 5 层橙金渐变 + 白芯光斑流光脉冲（`rope-flow-blur`）。 |
| **立体红图钉 & 胶带** | `drawRedPushpin(x, y, sc)` + `lodTape` | 每张手稿卡顶部半透明米黄美纹纸胶带中央配立体渐变红图钉；LOD 简版同步保留，穿过 `zoom=0.72` 零闪烁。 |
| **桌心绝密终局档案** | `drawMysteryDossier(t, timeline)` | 终局卡拍桌前，桌心一直摆放黄黑警戒条 + 大问号牛皮纸绝密档案，俯瞰与跨簇飞镜经过中心时吊住完播欲。 |
| **台灯光锥与浮尘** | `renderStudioLampLight(t, zoom)` | 顶部暖黄台灯 `feGaussianBlur(28)` 锥形光束 + 5 道柔和体积光 + 32 颗缓慢飘浮光斑。 |
| **2.5D 三明治景深 + 夹层丁达尔光** | `renderSingleCard` + `drawCardTyndallBeams` + `drawCardFinaleSunburst` | 背景层缓推 `1.018×→1.042×`，夹层丁达尔体积光 / 终局 18 道旋转金色光芒置于中间层，`fg_*.webp` 透明前景同步缓推 `1.000×→1.096×`（自然遮挡光线、零人物描边线）。 |
| **全卡双频快速呼吸柔光** | `getCardGlowFx` + `drawFastGlow` + `drawSoftLampGlow` | 按每张原画真实光源坐标配置 `backGlow`/`frontGlow` 双频呼吸（`screen` 混合），配合 `#air-parallax-layer`（`1.48×` 空气视差光斑）与 `#cinema-vignette` 暗角。 |
| **12fps 抽帧明火与粒子** | `drawFlame` / `drawEmberSparks` / `drawSteamWisp` / `drawAcidBubbles` / `drawGlassGlintSweep` / `drawImpactRing` / `drawRadialSparks` / `drawSpeedLinesAngle` | 三层嵌套抽帧火焰、火星飞溅、热蒸汽、耐酸气泡、金属扫光、砸卡冲击波环与漫画速度线。 |

---

## 三、全套复古漫画 & 实验室小组件绘制库（Widgets Library）

所有小组件均遵循**绝对零挡脸铁律**（摆放前需核对人物头脸象限，仅放空位角落），支持 `easeOutBack` 弹入与切卡前 `0.16s` 平滑淡出：

| 小组件名称 | 函数名 | 适用场景 |
|---|---|---|
| **漫画爆炸大字贴纸** | `comicBurstCallout(x, y, text, dt, t, opts)` | 情绪惊叹、反转词、强语气词（带多角星锯齿底与粗黑描边）。 |
| **复古橡胶印章** | `rubberStamp(x, y, text, rot, color, scale, dt)` | 盖章定性（如「已报废」「绝密」「验证通过」），带砸落缩放与双边框。 |
| **漫画解说标题条** | `captionBox(x, y, text, opts)` | 时间/地点/旁白补充信息条。 |
| **翻页年份牌** | `drawFlipYearPlaque(x, y, yearFrom, yearTo, dt, t)` | 年代跨度推进（如 `1913 → 1915` 机械翻牌感）。 |
| **高温表盘** | `drawHeatGauge(x, y, dt, t)` | 熔炉、高温实验、工业锻造场景。 |
| **元素周期表卡** | `drawChromiumElementCard(x, y, dt, t)` / `drawChromiumBadge` | 化学元素/配方成分科普（可按需替换元素符号与原子序数）。 |
| **12fps 灵感灯泡** | `drawEurekaBulb(x, y, dt, t)` | 顿悟、突发奇想、重大发现时刻（带抽帧放射光芒）。 |
| **耐酸/实验勾选清单** | `drawAcidTestChecklist(x, y, dt, t)` | 逐项验证、排除法测试、对比实验打勾。 |
| **热销/增长折线卡** | `drawSalesSurgeCard(x, y, dt, t)` | 市场爆发、销量飙升、数据趋势上升。 |
| **实验样品挂签** | `drawSampleTagBadge(x, y, tag, sub, accentBg, dt, t)` | 编号样本、专利号、实验批次标识。 |
| **合金/成分配比条** | `drawAlloyMixMeter(x, y, dt, t)` | 百分比配方、成分占比可视化进度条。 |
| **危化/警告警示牌** | `drawHazardBadge(x, y, formula, label, dt, t)` | 强酸、有毒、高温、危险反应提示。 |
| **显微镜十字准星 HUD** | `drawMicroscopeHud(cx, cy, magText, dt, t)` | 微观结构、放大观察、精密检测镜头。 |
| **历时验证日历牌** | `drawCalendarPassBadge(x, y, topLabel, bigRes, dt, t)` | 长时间放置/耐久性验证结果。 |
| **结尾冷知识彩蛋贴纸** | `drawKitchenTriviaSticker(x, y, dt, t)` | 终局卡旁补充「沿用至今」的现实冷知识，强化转发与评论欲。 |
| **开篇聚光闪动特写** | `renderHookSpotlight(t, timeline)` | 开篇 1 秒黑底聚光 + 多层大字闪烁钩子。 |
| **底部 4 节章节标 + 36px 定制进度条** | `renderChapterStrip` / `renderComicProgressBar` / `drawProgKnifeCursor` / `drawProgMilestoneIcon` | 上移防抖音遮挡坐标（字幕 `top: 1094px`、章节标 `y: 1262`、进度条 `y: 1308`），每期可替换专属游标与 3 枚里程碑图标。 |
