# 美式漫画 · 侦探大画桌完播增强版技能包（脱敏完整版）

本技能包已**彻底去除所有 API Key、Token、第三方付费接口调用参数与本机私人路径**，完整保留了复古美式图像小说 + 2.5D 侦探大画桌漫游科普动画的全部视觉规范、图形运动物理、光影美感算法、15+ 复古小组件绘制源码、通用真 4K 底图与透明道具、5 款免费可商用字体及 49 类音效。

## 目录结构

- `SKILL.md`：完整端到端制作规范（3:4 竖方 `1080×1440` 30fps 主力版，含侦探线索墙、零回弹顺滑转场、单行优先字幕与 QA 门禁）。
- `references/`
  - `art-style-bible.md`：复古美漫视觉圣经、角色圣经与绝对无字生图规范。
  - `motion-and-editing.md`：3:4 版式、运动物理、MG 特效、音频分层混音规范。
  - `widgets-and-motion-code-guide.md`：**64 个图形运动、光影美感与小组件绘制函数速查手册**。
  - `portable-ai-prompt.md`：可发给任意 AI 的通用复刻提示词。
  - `hook-keywords.md`：开篇聚光大字与角标参考。
- `code-templates/`（100% 纯前端 SVG/HTML/Canvas 确定性引擎，零外部密钥）
  - `detective-tabletop-template.html`：3:4 侦探画桌主舞台模板。
  - `engine_3x4_detective.js`：30fps 引擎、9 档震屏耦合、单行优先字幕、`IS_RENDER_MODE` 双模式切换。
  - `scenes_3x4_detective.js`：完整图形运动、流光红绳、红图钉、绝密档案、丁达尔体积光、12fps 抽帧明火、15+ 复古实验室小组件、定制进度条源码。
  - `cover_3x4.html` / `cover_4x3.html`：双尺寸封面模板。
  - `render_3x4.mjs`：Playwright + FFmpeg 离线 30fps 逐帧渲染脚本（已脱敏）。
- `resources/`
  - `tabletop/`：通用真 4K 画室大画桌底图（`studio_desk_4k.jpg` `3086×4114`）、宽景参考底图（`comic_desk_bg.jpg`）、1:1 平铺木纹（`tabletop_wood_4k.jpg`）及 6 件透明文具道具（圆规/直尺/放大镜/墨水/钢笔/铅笔）。
  - `style-refs/`：人物与道具两张核心画风参考图。
  - `fonts/`：5 款免费可商用字体（阿里巴巴普惠体 Bold/Heavy、得意黑、站酷快乐体、站酷庆科黄油体）。
  - `sfx/`：49 类短视频卡点 WAV 音效与用法清单。
- `scripts/extract-25d-vision.swift`：macOS 原生 Vision 前景 2.5D 抠图脚本（纯本地运行，零密钥）。
- `demo/`：成品演示样片（见下）。

## 成品演示（Demo）

第 13 期《降落伞》—— 用本技能包端到端产出的 81 秒成片（3:4 竖方 `1080×1440`，30fps），完整演示「侦探大画桌漫游 + 流光红绳线索墙 + 复古美漫原画 + 丁达尔体积光」的最终效果。

- 成片：[`demo/13-降落伞/13-降落伞-3x4-侦探画桌完播增强版.mp4`](demo/13-降落伞/13-降落伞-3x4-侦探画桌完播增强版.mp4)
- 关键帧（14 张分镜截图）：[`demo/13-降落伞/keyframes/`](demo/13-降落伞/keyframes/)

| 开篇 · 画桌全貌 | 破框主角冲击 | 张伞瞬间 |
|---|---|---|
| ![画桌全貌](demo/13-降落伞/keyframes/kf_01_desk_overview.png) | ![主角破框](demo/13-降落伞/keyframes/kf_02_s0_hero_burst.png) | ![张伞瞬间](demo/13-降落伞/keyframes/kf_03_s0_snap_open.png) |

| 因果公式 | 结尾金句 |
|---|---|
| ![因果公式](demo/13-降落伞/keyframes/kf_13_s4_causal_formula.png) | ![结尾金句](demo/13-降落伞/keyframes/kf_14_s4_finale_trivia.png) |
