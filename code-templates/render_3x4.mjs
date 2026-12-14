// 第 12 期《不锈钢》（12-不锈钢-3x4，32组画面 / 34张原画加密高密版）3:4 单行本渲染、双尺寸封面与 14 帧 QA 导出脚本
// 用法:
//   node render_3x4.mjs --covers (导出 1200x1600 3:4 与 1600x1200 4:3 两张大字居中封面 PNG，复用 p0_a.jpg)
//   node render_3x4.mjs --qa     (导出 14 张 3:4 QA 关键帧到 ./qa_3x4/)
//   node render_3x4.mjs          (渲染 1080x1440 @ 30fps 成片 12-不锈钢-3x4.mp4 并执行校验)

import fs from "node:fs";
import path from "node:path";
import { spawn, execSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  const pwCandidates = [
    process.env.PLAYWRIGHT_PATH,
    "playwright",
    path.join(process.cwd(), "node_modules", "playwright"),
  ].filter(Boolean);
  const pwPath = pwCandidates.find((p) => fs.existsSync(p));
  if (!pwPath) throw new Error("未找到 Playwright，请先安装 playwright 或检查路径。");
  ({ chromium } = require(pwPath));
}

const DIR = path.resolve(".");
const isDetective = process.argv.includes("--detective");
const isTabletop = process.argv.includes("--tabletop") || isDetective;
const isDeskArg = process.argv.includes("--desk") || isTabletop;
const isTtArg = process.argv.includes("--tabletop");
const tlFile = (isDetective && fs.existsSync(path.join(DIR, "timeline_detective.json"))) ? "timeline_detective.json" : ((isTtArg && fs.existsSync(path.join(DIR, "timeline_tabletop.json"))) ? "timeline_tabletop.json" : ((isDeskArg && fs.existsSync(path.join(DIR, "timeline_desk.json"))) ? "timeline_desk.json" : "timeline.json"));
const timeline = JSON.parse(fs.readFileSync(path.join(DIR, tlFile), "utf8"));
const hs = timeline.hookSpotlight;
const s = timeline.scenes;

const QA_POINTS = [
  { name: "kf_01_s0_hook_burst.png",      t: 0.90 },
  { name: "kf_02_s0_dual_relay.png",      t: 3.60 },
  { name: "kf_03_s0_spotlight.png",       t: hs.start + 0.48 },
  { name: "kf_04_s1_sheffield_1913.png",  t: s[1].start + 1.20 },
  { name: "kf_05_s1_molten_foundry.png",  t: s[1].start + s[1].duration * 0.74 },
  { name: "kf_06_s2_lgrid_acid.png",      t: s[2].start + s[2].duration * 0.25 },
  { name: "kf_07_s2_13pct_hero_break.png",t: s[2].start + s[2].duration * 0.46 },
  { name: "kf_08_s2_months_no_rust.png",  t: s[2].start + s[2].duration * 0.76 },
  { name: "kf_09_s3_boss_mockery.png",    t: s[3].start + s[3].duration * 0.14 },
  { name: "kf_10_s3_knife_hero_break.png",t: s[3].start + s[3].duration * 0.72 },
  { name: "kf_11_s3_naming_stainless.png",t: s[3].end - 1.10 },
  { name: "kf_12_s4_patent_resign.png",   t: s[4].start + s[4].duration * 0.50 },
  { name: "kf_13_s5_causal_formula.png",  t: s[5].start + 2.65 },
  { name: "kf_14_s5_punchline_end.png",   t: timeline.totalDuration - 0.35 }
];

const isCovers = process.argv.includes("--covers");
const isQa = process.argv.includes("--qa");
const isDesk = process.argv.includes("--desk");
const untilIdx = process.argv.indexOf("--until");
const untilSec = untilIdx > 0 ? parseFloat(process.argv[untilIdx + 1]) : null;
const HTML_NAME = isDetective ? "12-不锈钢-3x4-侦探画桌完播增强版.html" : (isTabletop ? "12-不锈钢-3x4-大画桌漫游实验版.html" : (isDesk ? "12-不锈钢-3x4-画桌推镜版.html" : "12-不锈钢-3x4.html"));
const QA_DIR = isDetective ? "qa_3x4_detective" : (isTabletop ? "qa_3x4_tabletop" : (isDesk ? "qa_3x4_desk" : "qa_3x4"));
const DESK_QA = [0.00, 0.24, 0.40, 0.52, 0.68, 0.84, 0.96, 1.20, 1.60].map((tt) => ({ name: `desk_${String(Math.round(tt * 100)).padStart(3, "0")}_t${tt.toFixed(2)}.png`, t: tt }));
const QA_LIST = isDesk ? [...DESK_QA, ...QA_POINTS] : QA_POINTS;
const browser = await chromium.launch({ headless: true });

if (isCovers) {
  for (const cfg of [
    { html: "cover_3x4.html", out: "12_不锈钢_封面_3x4.png", w: 1200, h: 1600 },
    { html: "cover_4x3.html", out: "12_不锈钢_封面_4x3.png", w: 1600, h: 1200 }
  ]) {
    const p = await browser.newPage({ viewport: { width: cfg.w, height: cfg.h } });
    await p.goto(`file://${path.join(DIR, cfg.html)}`, { waitUntil: "load" });
    await p.evaluate(async () => {
      await Promise.all([
        document.fonts.load("900 156px ComicDisplay"),
        document.fonts.load("900 48px ComicHeavy")
      ]);
      await document.fonts.ready;
    });
    await p.waitForTimeout(100);
    await p.screenshot({ path: path.join(DIR, cfg.out), type: "png" });
    console.log(`✅ 封面导出完成: ${cfg.out} (${cfg.w}x${cfg.h})`);
    await p.close();
  }
  await browser.close();
  process.exit(0);
}

const page = await browser.newPage({ viewport: { width: 1080, height: 1440 } });
await page.goto(`file://${path.join(DIR, HTML_NAME)}?render=1&mode=roam`, { waitUntil: "load" });
await page.evaluate(async (tl) => {
  await Promise.all([
    document.fonts.load("900 48px ComicDisplay"),
    document.fonts.load("900 40px ComicHeavy"),
    document.fonts.load("700 28px ComicBold"),
    document.fonts.load("400 28px ZCOOLHuangYou"),
    document.fonts.load("400 28px ZCOOLKuaiLe")
  ]);
  await document.fonts.ready;
  window.setTimeline(tl);
  await window.preloadAssets();
}, timeline);

if (isQa) {
  fs.mkdirSync(path.join(DIR, QA_DIR), { recursive: true });
  for (let i = 0; i < QA_LIST.length; i++) {
    const pt = QA_LIST[i];
    await page.evaluate((t) => window.renderFrame(t), pt.t);
    await page.waitForTimeout(60);
    await page.screenshot({ path: path.join(DIR, QA_DIR, pt.name), type: "png" });
    console.log(`3:4 QA ${i + 1}/${QA_LIST.length} -> ${pt.name} (t=${pt.t.toFixed(2)}s)`);
  }
  console.log(`✅ ${QA_LIST.length} 张 3:4 QA 关键帧已导出到 ./${QA_DIR}/`);
} else {
  const detAudio = path.join(DIR, "build", "master_audio_detective.wav");
  const ttAudio = path.join(DIR, "build", "master_audio_tabletop.wav");
  const deskAudio = path.join(DIR, "build", "master_audio_desk.wav");
  const audioPath = (isDetective && fs.existsSync(detAudio)) ? detAudio : ((isTabletop && fs.existsSync(ttAudio)) ? ttAudio : ((isDesk && fs.existsSync(deskAudio)) ? deskAudio : path.join(DIR, "build", "master_audio.wav")));
  if (!fs.existsSync(audioPath)) {
    throw new Error("未找到 build/master_audio.wav，请先双击运行 12-不锈钢-一键配音.command 或 node build_audio.mjs。");
  }
  const baseOut = isDetective ? "12-不锈钢-3x4-侦探画桌完播增强版" : (isTabletop ? "12-不锈钢-3x4-大画桌漫游实验版" : (isDesk ? "12-不锈钢-3x4-画桌推镜版" : "12-不锈钢-3x4"));
  const outMp4 = path.join(DIR, baseOut + (untilSec ? `-预览前${untilSec}s` : "") + ".mp4");
  const fps = timeline.fps || 30;
  let totalFrames = timeline.totalFrames || Math.ceil(timeline.totalDuration * fps);
  if (untilSec) totalFrames = Math.min(totalFrames, Math.ceil(untilSec * fps));
  const ff = spawn("ffmpeg", [
    "-y", "-f", "image2pipe", "-vcodec", "png", "-r", String(fps), "-i", "-",
    "-i", audioPath,
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-ac", "2",
    "-shortest", "-movflags", "+faststart", outMp4
  ], { stdio: ["pipe", "inherit", "inherit"] });

  const t0 = Date.now();
  for (let f = 0; f < totalFrames; f++) {
    await page.evaluate((t) => window.renderFrame(t), f / fps);
    const buf = await page.screenshot({ type: "png" });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if ((f + 1) % 300 === 0 || f === totalFrames - 1) {
      console.log(`Rendering 3:4 frame ${f + 1}/${totalFrames} (${(((f + 1) / totalFrames) * 100).toFixed(1)}%) - ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    }
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on("close", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exit ${c}`)))));
  console.log("✅ 3:4 成片渲染完成:", outMp4);

  try {
    execSync(`ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,codec_name -of default=noprint_wrappers=1 "${outMp4}"`, { stdio: "inherit" });
    execSync(`ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate,channels,codec_name -of default=noprint_wrappers=1 "${outMp4}"`, { stdio: "inherit" });
    execSync(`ffmpeg -i "${outMp4}" -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"`, { stdio: "inherit" });
  } catch (e) {
    console.warn("校验提示:", e.message);
  }
}
await browser.close();
