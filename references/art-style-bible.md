# 视觉圣经：复古美式图像小说风格（Art Style Bible）

本风格融合了 **复古美式图像小说 / 独立漫画（Vintage American Graphic Novel / Indie Comic）** 与 **清晰线稿写实主义（Ligne-Claire Realism）**，在写实人物比例之上保留强烈的手绘墨线与平面印刷力量感。

---

## 一、五大核心视觉支柱

1. **变粗细黑墨线与交叉排线（Varying-Weight Ink & Cross-Hatching）**
   - 主体轮廓使用 `4px–7px` 粗黑墨线，衣物褶皱、木纹刮痕、墙面裂纹与结构转折使用 `1px–2.5px` 细墨线与短排线（hatching）。
2. **硬边纯黑投影（Solid-Black Cast Shadows）**
   - 摒弃高斯模糊阴影！桌面器物、人体手臂、门框、画框均投射实心纯黑（`#141218`）硬边阴影。
3. **生活化做旧磨损与印刷网点（Tactile Scuffs & Ben-Day Halftones）**
   - 桌面、窗台、实验器材边缘带有微小的掉漆、刮痕与污渍细节（参考 `style-ref-props.jpg`），画面叠加极轻的半调网点（`dots-ink-sm`）提升印刷质感。
4. **严格受控的复古色板（Controlled Vintage Palette）**
   - 报纸底纸：`#F3E9D2`（暖米黄纸感）
   - 墨线与硬投影：`#141218`
   - 高光与标题黄：`#F4C44E` / 暖赭黄 `#DFC48D`
   - 实验室暗部与环境青：`#4E6B75` / 灰青蓝 `#5C8691`
   - 强调红与爆炸贴纸：`#D64045`（赤陶红）
   - 关键科技/治愈高光：`#2EC4B6` / `#80FFDB`（薄荷青绿）
   - 暗黑回忆专场底色：`#1E1B22` + 低透明赤红网点
5. **绝对无字生图铁律（Strict NO-TEXT Rule）**
   - 所有 AI 生成的原画**严禁**包含任何中文/英文/数字/标签字样/拟声词/气泡/水印。一切文字（印章、标题、气泡、爆炸字、字幕）全部交由外层 SVG 矢量引擎渲染，确保文字锐利可读且可随时修改。

---

## 二、人物设定圣经模板（Character Bible Template）

在跨分镜生成同一主角时，**必须在每一条生图 Prompt 中完整复制同一份 Character Bible**（仅替换表情与动作）：

```text
Character Bible ([主角名]):
Mid-40s [身份/国籍], realistic graphic-novel proportions matching Reference 2,
square jaw, expressive eyebrows, [发型与发色, e.g., wavy reddish-brown hair],
[标志性配饰, e.g., thick black-rimmed vintage glasses / dark sunglasses],
wearing [服装分层, e.g., detailed ivory-white lab coat with realistic ink fabric folds
over a dark slate vest, crisp collar, and burgundy bow tie].
```

---

## 三、5 类标准分镜生图 Prompt 模板

每次调用图像生成时，均附带参考图 `style-ref-props.jpg` 与 `style-ref-character.jpg`，并按场景选择对应模板：

### 1. 开篇卷首反差 Hook 大图（16:9 Cold Open Splash，每期必配）
> Dramatic vintage American graphic-novel cold-open cover splash matching both Reference 1 and Reference 2: crisp varying-weight black ink linework, subtle cross-hatching, solid-black cast shadows, subtle Ben-Day halftone paper grain on a warm cream-ochre comic aesthetic (`#F3E9D2` / `#DFC48D` / `#4E6B75` / `#D64045`).
> Aspect ratio: 16:9.
> Subject: High-contrast visual juxtaposition showing [左/前景：观众日常熟悉的成品神物特写，色彩明亮、细节饱满] boldly colliding with [右/背景：它最初离谱/失败/意想不到的实验室或荒诞源头，色调压暗且戏剧化]. Keep the main visual subjects framed cleanly in the upper 65%–70% and leave a relatively calm, uncluttered lower-third (`bottom 28–32%`) for an animated headline banner.
> STRICT RULE: NO text, NO letters, NO numbers, NO labels, NO speech bubbles, NO watermarks anywhere in the image.

### 2. 人物叙事/工作/震惊格（3:4 或 4:3）
> Generate an image matching the exact graphic-novel illustration style of the two reference images: crisp black ink linework with varying line weights and subtle cross-hatching, solid-black cast shadows, warm ochre sunlit highlights and dusty slate-teal shadows.
> Aspect ratio: [3:4 / 4:3].
> Character Bible: [粘贴固定角色圣经].
> Subject: [描述人物站位、动作、视线朝向，并明确指出“Leave clean breathing room in the upper-right / upper-left area for an overlay callout”].
> STRICT RULE: NO text, NO letters, NO numbers, NO labels with words, NO speech bubbles, NO watermarks anywhere in the image.

### 3. 器物特写/静物隐喻格（4:3 或 16:9，重度匹配 Ref 1）
> Generate an image matching the exact graphic-novel illustration style of the two reference images, heavily matching Reference 1's tactile worn surface scuffs, fine ink linework, and dramatic solid-black cast shadows under warm afternoon ochre sunlight and dusty slate-teal shadows.
> Aspect ratio: [4:3 / 16:9].
> Subject: [描述核心道具与桌面环境，例如半开盖的培养皿、旧皮箱、日光窗台、药瓶等].
> STRICT RULE: NO text, NO letters, NO numbers, NO sticky notes with words, NO labels with words, NO watermarks anywhere in the image.

### 4. 暗黑回忆危机格（4:3 Noir）
> Moody vintage American graphic-novel noir illustration matching the linework and heavy solid-black cast shadows of the reference images, shifted to muted sepia-charcoal, dusty slate, and deep crimson accents with fine cross-hatching.
> Aspect ratio: 4:3.
> Subject: [描述危机/困境意象].
> STRICT RULE: NO text, NO letters, NO numbers, NO watermarks anywhere in the image.

### 5. 结尾王炸定格大跨页（16:9 Splash）
> Heroic comedic vintage American graphic-novel splash illustration matching both reference images.
> Aspect ratio: 16:9.
> Character Bible: [粘贴固定角色圣经，切换为墨镜+自信笑容].
> Subject: [主角居中偏下]，holding [关键道具] against a warm golden-ochre and cream retro comic sunburst background. IMPORTANT: Leave generous, clean, uncluttered sunburst space across the ENTIRE top 38% of the frame above the character's head for headline typography.
> STRICT RULE: NO text, NO letters, NO numbers, NO comic title, NO watermarks anywhere in the image.
