# Comic MG Explainer

作者 **[@黑脸老白](https://github.com/baibcc)**

**把一段科普讲稿，拆成一桌能看懂的漫画线索。** [English guide](README.en.md)

这是一个面向 Codex 的中文创作技能包。它把复古美漫分镜、侦探画桌运镜、SVG 图解和逐帧导出流程放在同一个项目里。默认成片规格为 1080 × 1440，30 fps。

[观看《降落伞》81 秒成片](https://github.com/baibcc/comic-mg-explainer/blob/main/demo/13-降落伞/13-降落伞-3x4-侦探画桌完播增强版.mp4) · [浏览 14 张关键帧](https://github.com/baibcc/comic-mg-explainer/tree/main/demo/13-降落伞/keyframes) · [离线示例源码](preview.html)

| ① 建立空间 | ② 主角破框 | ③ 伞面展开 |
|:---:|:---:|:---:|
| ![画桌](https://raw.githubusercontent.com/baibcc/comic-mg-explainer/main/demo/13-降落伞/keyframes/kf_01_desk_overview.png) | ![破框](https://raw.githubusercontent.com/baibcc/comic-mg-explainer/main/demo/13-降落伞/keyframes/kf_02_s0_hero_burst.png) | ![开伞](https://raw.githubusercontent.com/baibcc/comic-mg-explainer/main/demo/13-降落伞/keyframes/kf_03_s0_snap_open.png) |

## 先看一个能改的例子

下载并解压整个项目，双击根目录的 [preview.html](preview.html)。用左右方向键切换蛾眉月、上弦月和满月。无需联网、API 密钥或安装依赖。

试着编辑文件末尾的 `cards` 数组。每张卡第一项是月面亮区的 SVG 路径，第二项是解说词。保存并刷新浏览器即可看到变化。这个小例子演示分镜与图解的对应关系，不包含音轨或视频导出。

## 在 Codex 中使用

在 Codex 中打开解压后的目录，新建对话并粘贴下面的请求。也可以将整个技能目录放在项目的 `.agents/skills/comic-mg-explainer/` 下，保留 [SKILL.md](SKILL.md) 和所有子目录。

> 请阅读 SKILL.md，以“为什么会有月相”为题，先做 3 张分镜。每张列出时长、旁白、主体位置、镜头运动和需要验证的科学事实。参考 preview.html，把结果写入新文件 storyboard.md，保留原模板。本轮只做分镜。

核对解说后，再让 Codex 按 [美术规范](references/art-style-bible.md) 准备图层，按 [运动规范](references/motion-and-editing.md) 编排镜头，并从 [图解函数手册](references/widgets-and-motion-code-guide.md) 选取适合主题的组件。

## 从分镜到成片

| 阶段 | 入口 | 需要准备 |
|---|---|---|
| 美术 | [桌面与道具](resources/tabletop/README.md) | 当期原画、透明前景和背景 |
| 舞台 | [画桌模板](code-templates/detective-tabletop-template.html) | 当期样式、时间轴和素材路径 |
| 动效 | [场景](code-templates/scenes_3x4_detective.js) · [引擎](code-templates/engine_3x4_detective.js) | 对齐画面、字幕与旁白 |
| 导出 | [渲染脚本](code-templates/render_3x4.mjs) | Node.js、Playwright、Chromium、FFmpeg 和混音音轨 |

**模板范围**　渲染脚本沿用第 12 期《不锈钢》的文件名与取样时间。第 13 期《降落伞》提供成片和截图。仓库没有这两期的完整工程。

在新工作目录复制模板，补齐 `style_3x4.css`、`timeline_data_female_detective.js`、`timeline_detective.json` 和原画。同步修改脚本里的 HTML、输出文件名与 QA 取样点，准备 `build/master_audio_detective.wav`。在该目录运行 `node render_3x4.mjs --detective --qa` 检查关键帧，再去掉 `--qa` 导出。缺少时间轴时，请先准备当期数据。

## 参与和授权

[贡献指南与发布计划](CONTRIBUTING.md) · [MIT 许可](LICENSE) · [音效清单](resources/sfx/README.md)

第三方字体、音效及图像的再分发授权尚未逐项核实。打包或商用前请核对各自许可，必要时换成自己有权使用的素材。
