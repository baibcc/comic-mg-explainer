# 参与开发 · Contributing

欢迎用中文或英文提交 Issue。请附操作系统、浏览器或 Node.js 版本、最少复现步骤、预期与实际结果。画面问题请标明时间点和尺寸，提交截图前移除私密信息。

Please include the environment, reproduction steps, expected and actual results. For visual changes, attach a before/after pair at the same timestamp. Only submit assets with documented redistribution rights.

## 本地检查 · Local checks

从仓库根目录运行以下命令。只使用 Node.js 内置模块。Run from the repository root with Node.js 20 or newer.

```sh
node scripts/check.mjs
```

检查技能名、文档相对链接、模板 JS 语法和示例翻页。再打开 preview.html，检查窄屏文字、方向键和首尾循环。完整视频需要另外验证画面与音频同步。

The smoke test covers local links, skill name, JavaScript syntax and preview navigation. Check the layout and keyboard controls in a browser separately.

## v1.0.0 发布前计划 · Proposed milestones

- [ ] 补充最小时间轴及配套样式，验证干净环境可导出短片。Add a reproducible short render fixture.
- [ ] 将单集文件名和取样点移入配置。Make filenames and QA times configurable.
- [ ] 逐项记录字体、音效和图像来源与授权，替换授权不明的素材。Document asset provenance and replace unverified files.
