# 3:4 单行本节奏控制、画面细节与组件制作规范（Motion & Editing Spec）

本规范与最新版 `SKILL.md` 严格对齐，专为 **3:4 竖方单行本（`1080×1440`，锁死 `30fps`）** 设计，涵盖**节奏控制、画面细节、核心组件制作规范、3:4 版式安全区与音频混音参数**。

---

## 一、片子节奏控制（Pacing & Rhythm）

1. **高密度分镜节奏（加密标准）**：
   - 每 **100 秒** 成片目标原画量为 **30–36 张**；
   - 开篇与正文单张原画常规驻留 **`2.0–3.2s`**，硬红线 **`≤ 3.5s`**，确保信息切换干脆、画面无停滞感。
2. **开篇 Scene 0 节奏（前 3 秒抓人）**：
   - **0.00s → 0.46s（疾速冲出）**：双层分离前景透明主体 `p0_a_hero.png` 在 `0.46s` 内从深处冲出黑框（`easeOutCubic`，缩放 `0.42× → 1.06×`，偏移 `(-125, +140) → (+10, -8)`，倾角 `-9.5° → +1.2°`）；
   - **0.46s → 分屏前（缓动微放大悬停）**：顺滑微放大（`1.06× → 1.17×`）+ 轻微呼吸起伏（`sin((t - 0.46) * 5.0) * 4.5`）；
   - **超 26 字（或说话 > 4.5s）双格反差接力**：在语义转折点（约 `2.4–3.2s`）用 `0.34s` 压缩上格（透明主体同步平滑收拢回上格裁切区，缩放约 `0.56×`），滑入下半格 `16:9` 意外源头图，确保前 3 秒内完成强视觉切换；
   - **开篇聚光停顿**：开篇钩子句读完后留出 **`1.00s`** 戏剧停顿，触发黑屏聚光放大、红色斜切标题条与重击音效。
3. **正文转场与过场节奏**：
   - 分格切换过渡时长约 **`0.34s`**；每 **`2.0–3.2s`** 给一次新视觉节拍；
   - 切幕过场（`S1 ↓ S2 ↓ … ↓ SN`）：纵向条漫滑屏（拉远至 `0.76×` 顺滑上推，书缝居中配赤陶红 `↓` 路标）；
   - 句末停顿 `pauseAfter` 控制在 **`0.12s–0.48s`**。
4. **结尾收尾节奏**：
   - 因果公式（`XXX + XXX = XXX`）竖向三层圆角卡片依次弹入；
   - 播完结尾点题金句「你说这不是巧了吗？！」后留 **`0.6s–0.8s`** 笑点消化定格，**直接干净结束**（默认不加合书下期预告）。

---

## 二、画面细节规范（Visual Details）

1. **3:4 版面与安全区坐标（`1080×1440`，抖音底部 UI 避让版）**：
   - **顶部紧凑单行刊头**：`x: 44, y: 34, w: 992, h: 86`，放 `ISSUE #XX` 红标 + 当期钩子大标题 + 当前幕小标题；
   - **黄金竖方主舞台**：`x: 44..1036`（宽 `992px`），`y: 134..1186`（高 `1052px`，严禁向下拉高），画框底部角标条底边控制在 `y <= 1154px`；
   - **自适应多格布局**：严禁机械 50/50 对半切，按原图比例与叙事组合满屏（`992×1052`）、L 型、反 L 型、左右竖双联（`470×1052` / `486×1052`）、上下宽格（`992×514`）、上主下双、田字小格（`486×516`）与闪电斜切双格。
2. **生图比例与防切头铁律**：
   - **满屏主格 / 竖栏格**：生成 **`3:4` 竖图**，头顶预留标题安全区，眼睛落在上三分之一处；
   - **上下宽格（`992×514`，宽比约 `1.93:1`）**：必须生成 **`16:9` 宽图**并预留 `15%–20%` 头顶留白；
   - **L 型右侧小格 / 田字小格**：生成 **`4:3` 原画**；
   - **防切头缩放**：含人物头部的分格一律使用 `preserveAspectRatio="xMidYMin slice"` 顶对齐，缩放中心锚定在画框上部 `16%`（`y + h * 0.16`）。
3. **多人场景严禁撞脸**：出现 2 名及以上人物时，必须在提示词中显式区分每个配角/路人的性别、年龄、发型、胡须与体型，绝不克隆主角脸。
4. **物理贴合与零死角全活画**：
   - 便签纸、打字机纸张、黑板、看板、报纸上的手写/印刷动效，必须按原图实际像素坐标加 `rotate` / `skewX` 透视贴合，渲染真实文字，严禁粗黑线占位；
   - 终局大图（`p5_finale`）按实测头顶坐标微调 `panY`，确保人物头顶落在顶部大字下方 `35–65px` 安全间距处，不挡脸也不沉底露白。

---

## 三、各种组件制作细节（Component Specs）

1. **4 层视觉包装（字幕 + 章节标 + 进度条）**：
   - **字幕容器（`top: 1158px`）**：顶部绝对定位微压主舞台下沿 `28px`，`align-items: flex-start`，`padding: 10px 26px 12px`，`line-height: 1.20`，黑框顶边锁死零跳动。**单行优先铁律**：`48px` 字号在 `992px` 框内单排上限约 `18` 个汉字宽，超过 `18` 字优先按语义停顿拆分为多条短字幕；极个别不可拆句才用均衡双排（剥离句末普通标点，保留 `？！` 与引号，第二排 `≥ 5` 字，绝不劈开高亮词）。
   - **4 节高能剧情章节标（`y: 1326..1360`，高 `34px`）**：`x: 44..1036`（总宽 `992px`，`gap: 14px` 均分 4 枚圆角胶囊），每节 4–5 字强钩子短词；使用免版权 `ComicHeavy`（`Alibaba-PuHuiTi-Heavy`）；当前章节暖金底 + 红标 + 轻微呼吸弹跳，已播章节淡色变暗。
   - **36px 加粗四合一复古美漫进度条（`y: 1372..1408`，`barH: 36px`）**：
     - 红→黄→青三色渐变填充条 + 后 20% 蓄能斜向滚动高光条纹 + 右端脉动终局盾牌 + 右侧等宽 `XX.XXs/XX.XXs` 实时时间码铭牌（`184×40`，最后 15s 红底呼吸脉冲，播完变薄荷青）；
     - **当期专属定制游标 + 3 枚主题节点图标**：游标必须取当期核心物件手绘定制；在约 `22% / 54% / 78%` 处放置 3 枚与当期故事强关联的粗轮廓手绘矢量小图标（`r=18`，冲过时弹跳放大并绽放金环），严禁使用通用圆点/星形/圆靶占位，且精修版必须完整继承。
2. **开篇双层透明主体破框组件**：
   - 背景层 `p0_a_bg.jpg`（3:4 纯空景，不含主题物件）+ 前景层 `p0_a_hero.png`（3:4 纯平品红 `#FF00FF` 底生成后，用 `ffmpeg chromakey=0x${bgHex}:0.22:0.08,format=rgba` 抠成真透明 PNG）；置于 `comicPanel` 之外并配硬落影 `drop-shadow(14px 20px 8px rgba(20,18,24,0.46))`。
3. **原画关键小物件抠出微放大 & 正文前冲透视破框**：
   - **原位微放大**：从原画精准抠出人物手持小物件或重点描写物品，画框与人物保持不动，抠出物在原位做轻柔缓动微放大（`1.00× → 1.08×–1.16×`）+ 克制呼吸起伏与贴合落影；
   - **正文前冲破框（每集 1–2 处）**：生图时前置 `dramatic foreshortening` 构图，抠出置于 `clipPath` 之外，前沿自然压过黑框边沿或跨过中缝。
4. **美漫三渲二 3D 关键道具（台球级精致标准）**：
   - 仅在能达到 4 阶美漫赛璐珞硬光影 + 冷暖暗部 + 手绘钢笔排线与网点 + 变粗细黑墨外轮廓 + 锐利窗格高光 + 双层分离阴影时使用；**严禁叠加多余说明标签牌**；**默认不加画报/纸张立体折起效果**。
5. **丁达尔体积光（God Rays）+ 透视前景遮挡**：
   - 统一用**独立离屏 2D Canvas 绘制多道带窗棂暗缝的渐变体积光柱与受光微尘 → 用 `destination-out` 按前景人物与物品实测轮廓精确挖除遮挡 → 用 `screen` 滤色叠加到主画布**；
   - 分格缩放/平移/分屏时必须 100% 同步跟随；**只保留纯粹空气光束与微尘，严禁沿人物边缘画轮廓描边线（Rim Light）**。
6. **抽帧火焰与柔化灯火呼吸发光**：
   - **12fps 抽帧三层火焰（`drawFlame`）**：外层暖金泪滴火舌（`#F4C44E` + `3px #141218` 描边）+ 内层亮奶白焰心（`#FFF7C8`）+ 底部蓝青焰根（`#2EC4B6`，`0.75`），按 12fps 抽帧摇曳（`sway = Math.sin(t12 * 19) * 4 * scale`）与拉伸（`stretch = 1 + Math.sin(t12 * 27) * 0.14`），配暖光晕与上升热气；
   - **柔化渐变呼吸发光**：对台灯/油灯/酒精灯/发光点，用归一化坐标 `(fx, fy, fr)` 注入原画 `<image>` 父级 `<g>`，多层径向渐变（`0% #FFFDE8 0.92` → `34% #FFE68A 0.52` → `70% #F4C44E 0.18` → `100% 透明`），`mix-blend-mode: screen` + 正弦呼吸透明度（`baseOp ± 0.10`，约 `5.2 rad/s`）。
7. **贴纸、印章、年份牌与震屏**：
   - 爆炸贴纸（`comicBurstCallout`）、印章（`rubberStamp`）、角标（`captionBox`）、翻页年份牌（`drawFlipYearPlaque`）**严禁遮挡人物眼睛、面部或帽檐**；
   - 显眼动效绑定音效与 `0.24s` 指数衰减微震屏；
   - 字体 100% 使用免版权字体（得意黑、阿里巴巴普惠体 Heavy/Bold、站酷庆科黄油体、站酷快乐体等）。

---

## 四、音频工程与混音参数（Audio Sync Spec）

1. **任意支持情绪控制的中文 TTS 配音工具情绪参数**：
   - 开篇钩子句：（惊讶/悬疑/轻快情绪参数，按所用 TTS 工具配置） + 强惊讶 `[#...]` 导演指令；
   - 结尾点题反问句：（惊讶/悬疑/轻快情绪参数，按所用 TTS 工具配置） + 满格反转 `[#...]` 导演指令与 `？！` 标点（读完留 `0.6s–0.8s` 定格即结束）。
2. **人声润色链**：`highpass=f=90,acompressor=threshold=-18dB:ratio=3:attack=10:release=100,volume=1.75,alimiter=limit=0.90`。
3. **BGM 选曲与混剪**：强节奏、鼓点干脆（Tech-House / Slap House / Trap / 808 / 复古 Funk），禁用柔和慢板氛围乐；开篇跳过空前奏直入 `activeStartSec`，悬疑段用 `acrossfade=d=0.6` 过渡，Hook 1s 聚光期间压低 `-18dB`，叠加 `lowpass=f=4500` 与 `sidechaincompress` 侧链闪避。
4. **高密度音效与三轨混音**：每 60 秒至少 25–45 个卡点 SFX（含年份必配 `clock_second_tick.wav`），最终经 `amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.92` 限幅输出，并做 `ffprobe` 与 `volumedetect` 校验。


---

## 五、全局色板、双尺寸封面与字体样式表（Color & Typography Tokens）

| 用途 | 推荐色值 / 数值 | 说明 |
| :--- | :--- | :--- |
| **漫画黑墨线 / 边框** | `#141218` | 分镜框 `7px`、字幕框 `5px`、组件描边 `3–4px` |
| **暖米纸底色** | `#F4EFE4` / `#EFE8D8` | 舞台背景与卡片底色，可叠加 `opacity: 0.06` 印刷网点 |
| **刊头红标 / 赤陶红** | `#D93B2B` | `ISSUE #XX` 标签、过场 `↓` 路标、印章主色 |
| **高亮暖金 / 聚光金** | `#F4C44E` / `#FFE68A` | 字幕关键词高亮、章节标当前激活底色、灯火核心 |
| **薄荷青 / 节点青** | `#2EC4B6` | 进度条终段渐变、播完时间码胶囊、火焰焰根 |
| **硬阴影偏移** | `dx: 8px, dy: 10px` | 纯黑 `#141218` 硬边投影（不模糊） |
| **字幕样式** | `48px`、`#FFFFFF`、高亮 `#F4C44E` | 顶边 `top: 1158px`，黑底 `rgba(20,18,24,0.92)`，微倾 `-0.4deg` |
| **双尺寸封面** | 4:3 `156–168px` / 3:4 `146–164px` | 垂直 `30%–65%` 安全带；`Alibaba-PuHuiTi-Heavy`；`8px #141218` 外描边 + `10px 12px` 硬阴影 + `linear-gradient(#FFFDF5, #F4C44E)` 金白渐变；副标条红底 `#D93B2B` 配白字 `42–48px` |

---

## 六、确定性混合动画引擎最小骨架（Deterministic Engine Boilerplate）

严禁使用 `Math.random()` 或不受控的 CSS `animation` / `setInterval`，所有画面必须由时间 `t`（秒）与固定种子纯函数确定性算出：

```js
// 1. 固定种子伪随机（用于微尘、抖动、网点等）
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 2. 常用数学与缓动
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);

// 3. 引擎标准生命周期接口（供 Playwright / 预览页调用）
let TIMELINE = null;
window.setTimeline = (data) => { TIMELINE = data; };
window.preloadAssets = async () => {
  const imgs = Array.from(document.querySelectorAll('img'));
  await Promise.all(imgs.map((img) => img.decode().catch(() => {})));
};
window.renderFrame = (t) => {
  // 根据 t 更新：Scene 0 双层破框 -> 分格切换 -> 字幕 -> 章节标 -> 36px 进度条 -> 离屏 Canvas 体积光
};
```

---

## 七、高频场景 ↔ 推荐 SFX 音效映射表（均为 `resources/sfx/` 内真实存在的文件）

| 场景 / 动作 | 推荐触发时机 | 推荐 SFX 文件 |
| :--- | :--- | :--- |
| **画桌推镜（镜头推下去）** | `t = 0.00s` | `whoosh_fast.wav` |
| **开篇透明主体冲出** | 推镜落位（`DESK_PUSH.dur`）起；无画桌版为 `t = 0.00s` | `whoosh_fast.wav` / `sfx_swish_shua.wav` |
| **开篇 1s 黑屏聚光** | 钩子句读完后 | `hook_spotlight_stinger.wav` / `vine_boom.wav` |
| **分格切换 / 滑屏过场** | 每次 `0.34s` 切格 | `sfx_swish_shua.wav` / `paper_flip.wav` |
| **年份 / 年代数字跳动** | 出现年份时 | `clock_second_tick.wav` |
| **爆炸贴纸弹出** | 组件入场帧 | `pop_bubble.wav` / `comic_boing.wav` |
| **盖章** | 印章落下帧 | `stamp_thud.wav` |
| **因果公式卡片弹入** | 结尾三层依次弹入 | `sfx_pop_bo1.wav` × 3 + `tada_chime.wav` / `ding_sparkle.wav` |

---

## 八、工程模块化结构、分轨交付与「画桌推镜版」规范（对标第 12 期最新工程）

1. **模块化工程文件拆分**：
   - 根目录平铺：`期号-标题-3x4.html`、`engine_3x4.js`、`scenes_3x4.js`、`style_3x4.css`、`timeline_data_female.js`、`timeline.json`、`cover_4x3.html`、`cover_3x4.html`、`render_3x4.mjs`、`build_audio.mjs`、`gen_panels_XX.mjs`；
   - 配套三个一键快捷脚本：`期号-标题-一键配音.command`、`期号-标题-一键生图.command`、`期号-标题-3x4-一键出片.command`。
2. **分轨音频与字幕根目录平铺交付**：
   - 除合成 `build/master_audio.wav` 外，根目录同步导出 `期号_标题_旁白轨.wav`、`期号_标题_BGM轨.wav`、`期号_标题_音效轨.wav` 与 `期号_标题_字幕.srt`，方便导入剪映 / PR 二次精修。
3. **「画桌推镜版」片头规范（不生新图；页面平贴桌面 + 刚体推镜 + 多采样动态模糊）**：
   - **素材**：共享画桌底图 `公共素材/comic_desk_bg.jpg`（896×1200 台灯画桌），工程内复制一份到 `assets/panels/comic_desk_bg.jpg`；配套 `engine_3x4_desk.js`（自动加载并设置 `window.DESK_BG_SRC`）与 `scenes_3x4_desk.js`。
   - **画面逻辑**：Scene 0 整页（含刊头、框线、画面）**平贴在桌上**——世界坐标中心 `(560,800)`、缩放 `0.36`、倾角 `-5°`，只有固定小偏移接触阴影，台灯暗部渐变随推镜落位淡出；然后**镜头作为刚体整体推下去**，直到漫画页正好铺满 `1080×1440`。**严禁**页面单独弹起/旋转/放大、严禁阴影随时间变大、严禁闪电。
   - **相机公式（`DESK_PUSH.dur = 0.96s`）**：
     ```js
     const e = easeInOutCubic(clamp01(ts / dur));
     const z = Math.exp(Math.log(1 / pageScale) * e);          // 对数缩放，匀感推镜
     const cx = pageCx - (1 - e) * (pageCx - 540) / z;         // 页面中心在屏幕上直线收向中心
     const cy = pageCy - (1 - e) * (pageCy - 720) / z;
     const rot = pageRot * e;                                   // 推镜同时滚转摆正
     camera = `translate(540,720) rotate(${-rot}) scale(${z}) translate(${-cx},${-cy})`;
     ```
   - **动态模糊（真多采样）**：整个「桌子 + 页面」世界层只在 `<defs>` 定义一份，再用 `N = 7` 个 `<use>` 以不同时刻 `ts = t - shutter * i/(N-1)`（`shutter = 1/30s`）的相机变换叠加，第 `i` 层透明度 `1/(i+1)`（等价于各采样等权平均），得到放射状推镜拖影；落位后（`t > dur + shutter`）自动退出，恢复清晰单帧。
   - **防露黑**：画桌底图 overscan（`translate(-30,-40) scale(1.0556)`）+ 世界层外铺 `#17130F` 暗底。
   - **hero 破框时序**：透明主体 `p0_a_hero.png` 与角标在**推镜落位后**（`burstStart = DESK_PUSH.dur`）才开始 `0.46s` 冲出；冲出阶段同样做 4 采样动态模糊（`drop-shadow` 只包外层一次，不放进每个采样）。
   - **渲染入口**：`node render_3x4.mjs --desk --qa`（导出 `qa_3x4_desk/` 推镜关键帧 + 全片关键帧）、`node render_3x4.mjs --desk`（成片）、`--until N` 仅渲染前 N 秒预览；一键脚本 `期号-标题-3x4-画桌推镜版-一键出片.command`。


---

## 九、全片动态模糊（Motion Blur）与画桌推镜底层实现指南（跨大模型通用规范）

为了让任意大模型（ChatGPT / Claude / Gemini 等）都能一次性写出**浏览器 60fps 流畅、高速运动带真实拖影、静止落位 100% 锐利**的动效代码，全片按运动性质分为三类模糊方案，**严禁对常规 2–3 秒慢推（Ken Burns）、字幕、章节标与进度条加模糊**，且**所有运动结束（`u >= 0.98`）后必须立即退化为无滤镜原生 SVG**。

### 9.1 动态模糊适用边界表

| 运动类型 | 时长 | 模糊方案 | 关键参数 |
| :--- | :--- | :--- | :--- |
| **画桌推镜（相机刚体下推）** | `0.96s` | 方案 A：`<defs>` + `9` 个 `<use>` 快门积分 | `shutter = 1/24s`，`opacity = 1/(i+1)` |
| **纵向条漫切幕甩镜（S1→S5）** | `0.58s` | 方案 B：方向性 `<feGaussianBlur>` | `bx = 3.2*vBell, by = 26*vBell` |
| **漫画分格卡片切换（滑入/快切）** | `0.28–0.34s` | 方案 B：速度包络方向模糊 | 上下滑 `maxBy=20`，左右滑 `maxBx=20`，缩放 `10` |
| **透明 PNG 主体弹出 / 收拢** | `0.44–0.46s` | 方案 C：5 层由尾到头残影 + 方向模糊 | 权重 `[0.10, 0.14, 0.20, 0.28, 0.62]`，外层单次投影 |
| **原画抠图前冲破框** | `0.42s` | 方案 B：方向性 `<feGaussianBlur>` | `bx/by <= 12`，随 `(1-u)^1.8` 衰减 |
| **印章砸落 / 爆炸贴纸 / 因果卡弹入** | `0.16–0.22s` | 方案 B：瞬时冲击模糊 | 峰值 `7–14px`，落定归零 |
| **开篇聚光三色斜切扫屏条** | `0.30s` | 方案 B：横向高速模糊 | `bx = 34*sin(p*π), by = 4*sin(p*π)` |

---

### 9.2 方案 A：画桌推镜与 `<defs>` + `<use>` 多采样快门积分

1. **核心原则**：漫画整页平贴桌面（`pageCx=560, pageCy=800, pageScale=0.36, pageRot=-5°`），接触阴影固定小偏移（`+10,+14` 与 `+4,+6`），台灯暗部渐变随落位淡至 0；相机作为刚体整体推下去直到铺满 `1080×1440`。底图四周加 overscan（`translate(-30,-40) scale(1.0556)`）和 `#17130F` 暗底防露黑。
2. **等权平均的透明度数学推导**：如果第 `0..N-1` 个 `<use>` 依次叠加，只要令第 `i` 层（0-based）的 `opacity = 1 / (i + 1)`，则第 0 层占 `1`，第 1 层占 `1/2` 把第 0 层混成 `1/2`，第 2 层占 `1/3` 把前两层各混成 `1/3`……最终 `N` 个时刻采样在屏幕上的权重严格相等（各占 `1/N`），无需 Canvas 即可零内存开销输出真实放射状相机拖影！
3. **三段式配套音效（`build_audio.mjs`）**：
   - `t = 0.02s`：`whoosh_fast.wav`（推镜破空）；
   - `t = 0.88s`：`paper_flip.wav`（纸页铺满锁位）；
   - `t = 1.00s`（`DESK_PUSH.dur + 0.04s`）：`sfx_dagger_slice.wav`（`type: "comic_slam"`），同步触发透明主体破框与微震屏（严禁在推镜期间提前震屏）。

```js
const DESK_PUSH = { dur: 0.96, pageCx: 560, pageCy: 800, pageScale: 0.36, pageRot: -5, samples: 9, shutter: 1 / 24 };
function deskCamAt(ts) {
  const P = DESK_PUSH, e = easeInOutCubic(clamp01(ts / P.dur));
  const z = Math.exp(Math.log(1 / P.pageScale) * e);
  const cx = P.pageCx - (1 - e) * (P.pageCx - 540) / z;
  const cy = P.pageCy - (1 - e) * (P.pageCy - 720) / z;
  const rot = P.pageRot * e;
  return `translate(540,720) rotate(${(-rot).toFixed(3)}) scale(${z.toFixed(5)}) translate(${(-cx).toFixed(2)},${(-cy).toFixed(2)})`;
}
function renderDeskPush(t, pageOut) {
  const P = DESK_PUSH, shadeOp = 0.42 * (1 - easeInOutCubic(clamp01(t / P.dur)));
  const world = `<g id="desk_world">
    <rect x="-300" y="-300" width="1680" height="2040" fill="#17130F" />
    <g transform="translate(-30,-40) scale(1.0556)"><image href="${window.DESK_BG_SRC}" x="0" y="0" width="1080" height="1440" preserveAspectRatio="xMidYMid slice" /></g>
    <g transform="translate(${P.pageCx},${P.pageCy}) rotate(${P.pageRot}) scale(${P.pageScale}) translate(-540,-720)">
      <rect x="10" y="14" width="1080" height="1440" fill="#141218" opacity="0.30" />
      <rect x="0" y="0" width="1080" height="1440" fill="#F3E9D2" />
      ${pageOut}
      <rect x="14" y="14" width="1052" height="1412" fill="none" stroke="#141218" stroke-width="8" />
      ${shadeOp > 0.01 ? `<rect x="0" y="0" width="1080" height="1440" fill="#140E08" opacity="${(shadeOp * 0.45).toFixed(3)}" />` : ''}
    </g>
  </g>`;
  if (t <= 0.001) return `<g transform="${deskCamAt(0)}">${world}</g>`;
  let uses = '';
  for (let i = 0; i < P.samples; i++) {
    const ts = Math.max(0, t - P.shutter * (i / (P.samples - 1)));
    uses += `<use href="#desk_world" transform="${deskCamAt(ts)}" opacity="${(1 / (i + 1)).toFixed(4)}" />`;
  }
  return `<g><defs>${world}</defs>${uses}</g>`;
}
```

---

### 9.3 方案 B：漫画卡片切换与条漫甩镜的方向性速度模糊

SVG `<filter>` 默认边界只有 `[-10%, -10%, 120%, 120%]`，高速模糊极易在卡片边缘出现硬裁切矩形边，因此**必须显式扩大 `x/y/width/height`**；同时静止时直接返回 `innerSvg` 不挂滤镜：

```js
function mbDir(uid, bx, by, innerSvg, padX = 12, padY = 24) {
  if (bx < 0.55 && by < 0.55) return innerSvg;
  return `<defs><filter id="mb_${uid}" x="-${padX}%" y="-${padY}%" width="${100 + padX * 2}%" height="${100 + padY * 2}%"><feGaussianBlur stdDeviation="${bx.toFixed(2)} ${by.toFixed(2)}" /></filter></defs><g filter="url(#mb_${uid})">${innerSvg}</g>`;
}
// 滑入分格（easeInOutCubic 速度包络 4*u*(1-u)）
function mbSlideY(uid, t, t0, dur, maxBy, innerSvg) {
  const u = clamp01((t - t0) / dur);
  if (u <= 0.005 || u >= 0.995) return innerSvg;
  return mbDir(uid, 0, maxBy * Math.pow(4 * u * (1 - u), 1.1), innerSvg, 6, 26);
}
// 全屏/主格快切推入（0.28s 物理位移 + 模糊，取代纯淡入）
function cardWhipIn(uid, t, t0, dur, mode, innerSvg) {
  const u = clamp01((t - t0) / dur);
  if (u >= 0.98) return innerSvg;
  const e = easeOutCubic(u), spd = Math.pow(1 - u, 2);
  let xf = '', bx = 0, by = 0;
  if (mode === 'up') { xf = `translate(0,${lerp(140, 0, e).toFixed(1)})`; by = 20 * spd; }
  else if (mode === 'left') { xf = `translate(${lerp(160, 0, e).toFixed(1)},0)`; bx = 20 * spd; }
  else { xf = `translate(540,660) scale(${lerp(1.10, 1.0, e).toFixed(4)}) translate(-540,-660)`; bx = 10 * spd; by = 10 * spd; }
  return mbDir(uid, bx, by, `<g transform="${xf}">${innerSvg}</g>`, 18, 22);
}
```

---

### 9.4 方案 C：透明 PNG 主体弹出混合动态模糊（解决前缘硬边）

**常见坑**：透明抠图如果像方案 A 那样正序叠加，最上层 `k=0` 的 `opacity: 1` 会把底下的拖影遮成死硬白边！**正确做法**：由尾到头（`k = 4` 最早采样 → `k = 0` 当前帧）绘制 `5` 层递减透明残影，且外层包一层随位移方向 `(travelX, travelY)` 自适应的 `mbDir` 柔化前缘，**`drop-shadow` 只在最外层包一次**（绝不放进每个采样里）：

```js
function renderHeroBlur(uid, imgTag, xformAtTs, localT, burstDur, travelX, travelY, extraBlurY = 0) {
  const u = clamp01(localT / burstDur);
  if ((u <= 0.001 || u >= 0.98) && extraBlurY < 0.55) return `<g transform="${xformAtTs(localT)}">${imgTag}</g>`;
  if (u >= 0.98 && extraBlurY >= 0.55) return mbDir(uid + '_ex', 0, extraBlurY, `<g transform="${xformAtTs(localT)}">${imgTag}</g>`, 14, 26);
  const spd = Math.pow(1 - u, 1.85);
  const weights = [0.62, 0.28, 0.20, 0.14, 0.10];
  let layers = '';
  for (let k = 4; k >= 0; k--) {
    const ts = Math.max(0, localT - 0.055 * spd * (k / 4));
    layers += `<g transform="${xformAtTs(ts)}" opacity="${weights[k]}">${imgTag}</g>`;
  }
  const bx = Math.min(16, (Math.abs(travelX) * 0.11 + 4.5) * spd);
  const by = Math.min(16, (Math.abs(travelY) * 0.11 + 4.5) * spd + extraBlurY);
  return mbDir(uid, bx, by, layers, 22, 26);
}
```


---

## 十、《3:4 画室大画桌漫游旗舰版（Studio Tabletop Roam v6）》完整工程与代码手册（跨大模型通用）

本节沉淀自第 12 期《不锈钢》最终定版方案，提供可直接复用的世界坐标、摄像机公式、7 采样快门动态模糊、稳态 2.5D 管线、全卡双层呼吸柔光、角落微件库与全屏重击抖动实现，供任意大模型 1:1 复刻。

### 10.1 世界空间、画室底图与 6 簇单图散落排布

1. **画布与缩放基准**：`WORLD_W = 3600, WORLD_H = 4800`（3:4 竖屏画室），`CARD_WORLD_SCALE = 0.50`。
2. **SVG `<defs>` 必备滤镜与渐变**：
   ```xml
   <filter id="lamp-cone-blur" x="-30%" y="-20%" width="160%" height="150%">
     <feGaussianBlur stdDeviation="28" />
   </filter>
   <clipPath id="desk-wood-clip">
     <rect x="0" y="1135" width="3600" height="2640" />
   </clipPath>
   <radialGradient id="glow-acid" cx="50%" cy="50%" r="50%">
     <stop offset="0%" stop-color="#F4FFC8" stop-opacity="0.92" />
     <stop offset="45%" stop-color="#B9E84A" stop-opacity="0.52" />
     <stop offset="100%" stop-color="#6DB328" stop-opacity="0" />
   </radialGradient>
   ```
3. **四类页卡特写缩放基准（`CARD_SPEC`）**：
   ```js
   const CARD_SPEC = {
     '3:4':  { cw: 780, ch: 1040, iw: 732, ih: 936,  imgW: 1728, imgH: 2304, zoom: 1.96 },
     '16:9': { cw: 940, ch: 600,  iw: 892, ih: 502,  imgW: 2560, imgH: 1440, zoom: 1.98 },
     '4:3':  { cw: 820, ch: 670,  iw: 772, ih: 579,  imgW: 2304, imgH: 1728, zoom: 2.06 },
     'form': { cw: 960, ch: 1140, iw: 912, ih: 1036, imgW: 1728, imgH: 2304, zoom: 1.72 }
   };
   ```
4. **桌面安全排布区与 6 簇分组**：所有卡片中心点必须落在 **`x ∈ [680, 2960], y ∈ [1480, 3540]`**，从而把顶部台灯（`y < 1000`）、墙上手稿、左右笔筒与底部办公椅（`y > 3780`）完整让出。黄铜铭牌放在 `(1800, 1245)` 缩放 `0.70`；4 件缩小版画具（`prop_compass`、`prop_ruler`、`prop_magnifier`、`prop_ink`）分置桌面四角外缘。

---

### 10.2 开篇台灯柔光锥与两段式开场 + 全片摄像机位姿

1. **台灯柔光锥（`renderStudioLampLight(t, zoom)`，置于 `#tt_world` 卡片层之上）**：
   - 从灯罩光源 `(1740, 760)` 向下投射 `#lamp-cone-blur` 柔光多边形 `1540,760 1940,760 3260,3650 340,3650` + 5 道微摇体积光束 + 32 颗暖色浮尘光斑；
   - 随特写放大平滑衰减：`zFade = lerp(1.0, 0.28, clamp01((zoom - 0.50) / 1.00))`。
2. **摄像机位姿函数（`getCameraPoseAt`）**：
   ```js
   function getCameraPoseAt(ts, cards, timeline) {
     if (window.TABLETOP_OVERVIEW) {
       return { cx: 1800, cy: 2400, zoom: 0.30, rot: 0, isMoving: false, isFlying: false, activeIdx: 0 };
     }
     const t = Math.max(0, Math.min(timeline.totalDuration, ts));
     const holdDur = 0.42, diveDur = 0.88, introEnd = holdDur + diveDur;

     // 阶段 1 (0.00..0.42s): 全景画室桌微推展示台灯光束（无模糊）
     if (t < holdDur) {
       const u = easeInOutCubic(clamp01(t / holdDur));
       return { cx: 1800, cy: lerp(2400, 2340, u), zoom: lerp(0.295, 0.315, u), rot: 0, isMoving: false, isFlying: false, activeIdx: 0 };
     }
     // 阶段 2 (0.42..1.30s): 对数缩放俯冲飞入 FIG.01（触发 7 采样快门动态模糊）
     if (t < introEnd) {
       const e = easeInOutCubic(clamp01((t - holdDur) / diveDur));
       const c0 = cards[0], sp0 = CARD_SPEC[c0.ratio];
       const z = Math.exp(Math.log(0.315) * (1 - e) + Math.log(sp0.zoom) * e);
       return { cx: lerp(1800, c0.cx, e), cy: lerp(2340, c0.cy, e), zoom: z, rot: lerp(0, c0.rot, e), isMoving: true, isFlying: true, activeIdx: 0 };
     }

     let idx = 0;
     for (let i = 0; i < cards.length; i++) { if (t >= cards[i].tStart) idx = i; else break; }
     const cur = cards[idx], spCur = CARD_SPEC[cur.ratio];
     let cx = cur.cx, cy = cur.cy, zoom = spCur.zoom, rot = cur.rot;
     let isMoving = false, isFlying = false;

     if (idx > 0) {
       const prev = cards[idx - 1], spPrev = CARD_SPEC[prev.ratio];
       const transDur = cur.fly ? 0.64 : 0.26;
       const dt = t - cur.tStart;
       if (dt >= 0 && dt < transDur) {
         const u = clamp01(dt / transDur), e = easeInOutCubic(u);
         isMoving = true;
         cx = lerp(prev.cx, cur.cx, e);
         cy = lerp(prev.cy, cur.cy, e);
         rot = lerp(prev.rot, cur.rot, e);
         if (cur.fly) {
           isFlying = true;
           const bell = Math.sin(u * Math.PI);
           const baseZ = Math.exp(Math.log(spPrev.zoom) * (1 - e) + Math.log(spCur.zoom) * e);
           zoom = Math.exp(Math.log(baseZ) * (1 - bell * 0.90) + Math.log(0.75) * (bell * 0.90));
           rot += bell * 3.5;
         } else {
           zoom = lerp(spPrev.zoom, spCur.zoom, e) * (1 - 0.06 * Math.sin(u * Math.PI));
         }
       }
     }

     // 阶段 3: 驻留期克制低幅手持呼吸晃动（2.5D 锁步跟随）
     const curTransDur = idx > 0 ? (cur.fly ? 0.64 : 0.26) : 0;
     const dtCur = t - cur.tStart;
     const breatheEnv = idx === 0 ? clamp01((t - introEnd) / 0.38) : (isMoving ? 0 : clamp01((dtCur - curTransDur) / 0.30));
     if (breatheEnv > 0.001) {
       const lt = Math.max(0, idx === 0 ? (t - introEnd) : dtCur);
       const pPush = 1 - Math.pow(1 - clamp01(lt / 3.6), 1.6);
       cx += (Math.sin(t * 1.55 + idx * 1.7) * 2.2 + Math.sin(t * 2.75 + idx * 0.9) * 0.85) * breatheEnv;
       cy += (Math.cos(t * 1.35 + idx * 2.3) * 1.9 + Math.sin(t * 2.35 + idx * 1.4) * 0.75) * breatheEnv;
       rot += (Math.sin(t * 1.25 + idx * 1.3) * 0.18 + Math.cos(t * 2.15 + idx * 2.1) * 0.06) * breatheEnv;
       zoom *= 1 + (0.0055 * Math.sin(t * 1.70 + idx * 1.1) * breatheEnv) + (0.024 * pPush * breatheEnv);
     }
     return { cx, cy, zoom, rot, isMoving, isFlying, activeIdx: idx };
   }
   ```

---

### 10.3 屏幕锚点上移、视锥剔除与 7 采样快门动态模糊

- **HUD 上移 64px（避让抖音/视频号底部 UI）**：`#subtitle-wrap { top: 1094px !important; }`、章节条 `y = 1262`、进度条 `barY = 1308`。
- **屏幕垂直锚点联动**：`const sy = window.TABLETOP_OVERVIEW ? 720 : lerp(720, 590, clamp01((p.zoom - 0.35) / 0.85));`
- **视锥剔除与 LOD**：`isLod = window.TABLETOP_OVERVIEW || pose.zoom < 0.72`；仅渲染 `|c.cx - pose.cx| <= 540/pose.zoom + 600` 且 `|c.cy - pose.cy| <= 720/pose.zoom + 600` 内的可见页卡，确保浏览器 60fps 与极速导出。
- **动态模糊切换**：当 `pose.isMoving && movePx >= 4` 时，用 `<defs>${world}</defs>` + `N = 7` 个 `<use>`（`shutter = 1/24s`，`opacity = 1/(i+1)`）；飞跃期 `pose.isFlying` 外包轻量 `mbDir('tt_fly_soft', 1.4, 1.4, core, 4, 4)`；驻留期直接输出 `<g transform="${camXf(pose)}">${world}</g>`，零滤镜保锐利。

---

### 10.4 三层式稳态 2.5D 管线（macOS Vision + 防眼晕铁律）

1. **提取命令**：在每期生图完成后执行 `swift scripts/extract-25d-vision.swift ./assets/panels`，自动筛选前景占比 `7%–86%` 的画面导出 `fg_<name>.webp`。
2. **卡内四明治遮挡层级**：
   ```xml
   <g clip-path="url(#ttc_cardId)">
     ${bgImg}      <!-- bgZ: 1.018 -> 1.042 -->
     ${midFx}      <!-- backGlow + 火焰/火花 + 卡内丁达尔光/终局 18 道放射金光 -->
     ${fgLayer}    <!-- fg_*.webp (fgZ: 1.000 -> 1.096, fgDy: 0 -> -6.0px + drop-shadow) -->
     ${topGlowFx}  <!-- frontGlow 补光在人物/道具表面高光区 -->
   </g>
   ```
3. **防眼晕死规矩**：严禁给 `fgLayer`、`drawCutoutPropLayer` 或 `p0_a/p2_j/p4_c` 破框英雄层加任何独立的 `Math.sin` 左右/上下晃动，2.5D 层在卡内**只能做纯单向缓动微放大**。

---

### 10.5 全卡双层呼吸柔光（`drawFastGlow`）与因果公式卡

```js
function drawFastGlow(imgW, imgH, fx, fy, fr, t, baseOp, gradId, speed) {
  if (window.SOFT_GLOW_ENABLED === false) return '';
  const cx = imgW * fx, cy = imgH * fy;
  const spd = (speed || 11.0) * 0.74;
  const w1 = 0.5 + 0.5 * Math.sin(t * spd + fx * 13.7 + fy * 9.1);
  const w2 = 0.5 + 0.5 * Math.sin(t * (spd * 1.62) + fy * 17.3);
  const pulse = 0.68 * w1 + 0.32 * w2;
  const baseR = Math.min(imgW, imgH) * fr;
  const rOuter = baseR * (0.91 + 0.16 * pulse), rInner = baseR * (0.36 + 0.10 * w1);
  const bOp = baseOp === undefined ? 0.58 : baseOp;
  const gid = gradId || 'soft-lamp-glow';
  return `<g style="mix-blend-mode:screen" pointer-events="none">
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rOuter.toFixed(1)}" fill="url(#${gid})" opacity="${clamp01(bOp * (0.64 + 0.38 * pulse)).toFixed(3)}" />
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rInner.toFixed(1)}" fill="url(#${gid})" opacity="${clamp01(bOp * (0.58 + 0.36 * w1)).toFixed(3)}" />
  </g>`;
}
```
- **邻卡余晖**：当前激活卡传 `mul = 1.0`，桌面其他可见非 LOD 卡片传 `mul = 0.55`。
- **因果公式卡（`s5_formula`）**：顶部加 `★ 意外发明因果链 ★` 标牌，三层分别从 `left (-240→0)`、`right (+240→0)`、`up (+160→0)` 带 `22px` 方向动态模糊弹入，并在 `+` / `=` 徽章与缩略图背后叠加 `drawFastGlow`。

---

### 10.6 全卡角落细节微件库（Zero-Face-Overlap）

每张卡片在非人脸角落挂载对应主题微件（底边严格 `y <= sp.ch - 64` 避让 `FIG.XX` 铭牌）：
- `drawSampleTagBadge(x, y, tag, sub, accentBg, dt, t)`：带脉动状态灯的实验室/工坊标签卡（`218×74`）；
- `drawAlloyMixMeter(x, y, dt, t)`：多组配比动画柱状进度条卡（`196×98`）；
- `drawHazardBadge(x, y, formula, label, dt, t)`：黄红警戒三角化学试剂/危险提示牌（`178×76`）；
- `drawMicroscopeHud(cx, cy, magText, dt, t)`：旋转刻度圈 + 脉冲准星圆环 HUD（`r=52`）；
- `drawCalendarPassBadge(x, y, topLabel, bigRes, dt, t)`：时间/耐久实测通过印章卡（`186×86`）。

---

### 10.7 关键位置全屏整体抖动与精简重音音效

1. **全屏整体抖动（`engine_3x4*.js`）**：
   ```js
   const SHAKE_MAP = {
     epic_slam:       { mag: 28, rot: 1.65, zoom: 0.036, dur: 0.38, decay: 8.2 },
     punchline_boing: { mag: 24, rot: 1.45, zoom: 0.032, dur: 0.36, decay: 8.6 },
     spotlight:       { mag: 22, rot: 1.25, zoom: 0.028, dur: 0.34, decay: 9.0 },
     comic_slam:      { mag: 20, rot: 1.15, zoom: 0.025, dur: 0.32, decay: 9.4 },
     surprise:        { mag: 18, rot: 1.00, zoom: 0.022, dur: 0.28, decay: 9.8 },
     hero:            { mag: 15, rot: 0.85, zoom: 0.018, dur: 0.28, decay: 10.2 }
   };
   ```
   `renderFrame(t)` 中将 `shake` 同步作用于 `#camera-root`（`1.0×` 位移+旋转+瞬时放大），以及 `#progress-bar-layer`、`#spotlight-layer`、`#subtitle-wrap`（`0.55×` 联动位移）。
2. **精简高命中音效原则**：只给真正有运动、视觉爆发或叙事强转折的位置配音效（约 25–38 个精确节点），平铺直叙的过渡句不塞多余音效；每次调整视觉破框/盖章时机后，必须同步对齐 `build_*_audio.mjs` 中的 `sfxEvents` 时间戳并重新混出 `master_audio_tabletop.wav`。


---

### 10.8 红绳侦探推理板（方案 A 桌面底层固定样式 + 流光脉冲）+ 终局冷知识角标 + 0.45s 首尾无缝闭环

1. **图层顺序铁律（方案 A）**：`#tt_world` 内固定顺序为 `${drawTabletopBase(tAmb)}${redStrings}${bgCards}${dossier}${fgCard}${renderStudioLampLight(tAmb, pose.zoom)}`。红绳永久位于所有照片卡下方，绝不挡图、绝不掉层瞬跳。
2. **红绳 4 层固定样式 + 两侧平滑渐变流光脉冲（`drawDetectiveRedStrings`）**：
   - `<defs>` 增加 `#rope-flow-blur`（`stdDeviation="3.4"`），严禁使用硬边实线或黑描边圆珠：
   ```js
   // segs 为桌面走道与线索便签间的二次贝塞尔路径 [x0, y0, mx, my, x1, y1]
   // t 传 tAmb（结尾 0.45s Loop Cut 时平滑回零以对齐 0.00s 首帧）
   const wingSteps = [
     [190, 8.5, '#FF5964', 0.14], [136, 7.6, '#FF9238', 0.20],
     [94,  6.8, '#FFC947', 0.28], [60,  5.8, '#FFE47A', 0.36],
     [34,  4.8, '#FFF4B8', 0.46]
   ];
   const phase = ((t * 0.52 + i * 0.17) % 1 + 1) % 1;
   const env = Math.pow(Math.sin(phase * Math.PI), 1.3);
   const center = phase * 1000, maxRoom = Math.min(center, 1000 - center) * 1.92;
   // 1) 4 层固定红绳质感（shadow + #6E1118 + #DF2935 + #FF858D "10 8"）
   // 2) 对称渐变流光翼（filter="url(#rope-flow-blur)" style="mix-blend-mode:screen"）：
   //    pathLength="1000", L=Math.min(rawL, maxRoom), dasharray=`${L} 2000`, dashoffset=`${1000 + L/2 - center}`
   // 3) 中心亮丝 + 无描边径向光晕（style="mix-blend-mode:screen"）：
   //    中心白丝 L=15 w=3.4 #FFFDF5 + url(#glow-gold) r=28 + url(#soft-lamp-glow) r=9
   ```
3. **绝密终局档案（`drawMysteryDossier`）与切身冷知识角标**：终局卡揭晓前在中央放置牛皮纸 `绝密终局 · 待揭晓 ？` 封条档案，结尾 `0.45s` 拉回期间在 `uLoop ∈ [0.20, 0.78]` 重新合上；终局卡同步弹出高信息量冷知识数字角标提升完播。
4. **0.45s 首尾无缝闭环（Loop Cut）**：
   - 最后 `0.45s`（`totalDuration - 0.45` 起）从终局特写对数拉回 `(1800, 2400, zoom: 0.295, rot: 0)`，用 `9` 采样 `<use>` + `mbDir('tt_loop_mb', 2.2*sin(u*π), ...)`，在 `uLoop >= 0.994` 清零模糊；
   - 末句字幕在 `[totalDuration - 0.44, totalDuration - 0.26]` 淡出为 0，且不再在首尾叠加穿镜大字，保证尾帧与 `0.00s` 首帧像素级无缝衔接。
