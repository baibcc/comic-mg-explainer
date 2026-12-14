# Comic MG Explainer

By **[@黑脸老白](https://github.com/baibcc)**

[中文首页](README.md) · [Watch Parachute](https://github.com/baibcc/comic-mg-explainer/blob/main/demo/13-降落伞/13-降落伞-3x4-侦探画桌完播增强版.mp4) · [14 storyboard frames](https://github.com/baibcc/comic-mg-explainer/tree/main/demo/13-降落伞/keyframes)

A Chinese-language Codex skill for science explainers. Arrange illustrated cards on a detective’s desk, connect them with camera moves, and use SVG diagrams to explain what changes between shots. The production templates target 1080 × 1440 at 30 fps.

## Try the three-card example

Download and extract the repository. Open [preview.html](preview.html) locally and use the arrow keys to move from a crescent to a first-quarter moon and then a full moon. Edit the second item in each entry of `cards` to change the narration. Refresh to see your edits. The preview works offline without dependencies and has no audio or export step.

## Start a storyboard in Codex

Open the extracted folder in Codex or copy it to `.agents/skills/comic-mg-explainer/` in your project. Try this prompt.

> Read SKILL.md and preview.html. Write a three-shot storyboard in English about lunar phases. Include timing, narration, composition, camera movement and one fact to check per shot. Save storyboard.md without changing the templates. Stop before rendering.

Use the [art guide](references/art-style-bible.md), [motion guide](references/motion-and-editing.md) and [widget reference](references/widgets-and-motion-code-guide.md) to plan the layers and transitions.

## Production requirements

The [renderer](code-templates/render_3x4.mjs) contains episode 12 filenames and sampling times. Episode 13 is a finished showcase. Neither includes a complete production workspace.

Copy the templates to a separate directory. Supply artwork, style_3x4.css, timeline_data_female_detective.js, timeline_detective.json and build/master_audio_detective.wav. Match the HTML filename and QA timestamps to your episode. With Node.js, Playwright, Chromium and FFmpeg available, run `node render_3x4.mjs --detective --qa` there. Inspect the frames before running without `--qa`.

[Contributing](CONTRIBUTING.md) · [MIT license](LICENSE). Verify third-party font, image and audio rights independently before redistribution or commercial use.
