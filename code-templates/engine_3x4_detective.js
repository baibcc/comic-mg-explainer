(function () {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const RENDER_MODE = params.get('render') === '1';
  window.IS_RENDER_MODE = RENDER_MODE;
  if (params.get('overview') === '1') window.TABLETOP_OVERVIEW = true;
  let sceneRenderMode = params.get('mode') === 'standard' ? 'standard' : 'roam';
  window.SOFT_GLOW_ENABLED = params.get('glow') !== '0';
  if (RENDER_MODE) {
    document.body.classList.add('render-mode');
  }

  const viewport = document.getElementById('viewport');
  const cameraRoot = document.getElementById('camera-root');
  const sceneLayer = document.getElementById('scene-layer');
  const transitionLayer = document.getElementById('transition-layer');
  const spotlightLayer = document.getElementById('spotlight-layer');
  const hookTransitionLayer = document.getElementById('hook-transition-layer');
  const subtitleBox = document.getElementById('subtitle-box');
  const playBtn = document.getElementById('play-btn');
  const glowToggleBtn = document.getElementById('glow-toggle-btn');
  const loopToggleBtn = document.getElementById('loop-toggle-btn');
  window.AUTO_LOOP_ENABLED = true;
  const overviewBtn = document.getElementById('overview-btn');
  const scrubber = document.getElementById('scrubber');
  const timecodeEl = document.getElementById('timecode');
  const sceneJumps = document.getElementById('scene-jumps');

  let timeline = window.TIMELINE_DATA || null;
  let currentT = 0;
  let isPlaying = false;
  let audioEl = null;
  let rafId = null;
  let lastWallMs = 0;
  let lastBeatId = null;

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function easeOutBack(x) {
    const t = clamp01(x);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function highlightLineHtml(line, highlights) {
    if (!highlights || highlights.length === 0) return escapeHtml(line);
    const sorted = [...highlights].sort((a, b) => b.length - a.length);
    const escapedTokens = sorted.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(${escapedTokens.join('|')})`, 'g');
    return line.split(re).map((part) => (sorted.includes(part) ? `<span class="hl">${escapeHtml(part)}</span>` : escapeHtml(part))).join('');
  }

  function visualCharUnits(str) {
    let u = 0;
    for (const ch of String(str)) {
      if (/[0-9A-Za-z]/.test(ch)) u += 0.56;
      else if (/[，。：；、“”‘’？！（）%\s]/.test(ch)) u += 0.62;
      else u += 1.0;
    }
    return u;
  }

  function splitBalancedTwoLines(rawText, highlights) {
    const text = String(rawText || '').trim().replace(/[，。：；、]+$/g, '');
    const hlExtra = (highlights && highlights.length ? highlights.length * 0.25 : 0);
    const MAX_SINGLE_UNITS = 18.8;
    if (visualCharUnits(text) + hlExtra <= MAX_SINGLE_UNITS) return [text];

    const forbidden = new Set();
    if (highlights && highlights.length) {
      for (const kw of highlights) {
        if (!kw || kw.length < 2) continue;
        let idx = text.indexOf(kw);
        while (idx !== -1) {
          for (let k = idx + 1; k < idx + kw.length; k++) forbidden.add(k);
          idx = text.indexOf(kw, idx + 1);
        }
      }
    }

    const len = text.length;
    const mid = Math.ceil(len / 2);
    const minLine = 5;
    const punctBreak = /[，。：；、]/;
    const softAfter = /[的了过着后时在把将对为与和或但而让使被给到向于]/;
    const noLine2Start = /[，。：；、”’）》？！的了过着吗呢吧啊地得]/;
    const keepTogether = /(不锈钢|无锈钢|枪管钢材|1913年|谢菲尔德|炼钢实验室|军工任务|高温气体|快速磨损|合金钢|金属铬|不同比例|大量样品|微观结构|打磨钢材|硝酸强酸|显微镜|生锈腐蚀|13%|没有任何反应|柠檬汁|依旧光亮|不会产生锈斑|不怕锈蚀|厨房刀叉|钢厂老板|遭到嘲讽|餐具市场|当地铁匠|硬度太高|新材料|合作试产|耐腐蚀测试|不锈餐刀|英国大卖|餐具厂老板|商业前景|钢厂东家|争夺专利|选择辞职|不锈钢产业中心|为战场研发|千家万户的厨房)/g;
    let km;
    while ((km = keepTogether.exec(text)) !== null) {
      for (let k = km.index + 1; k < km.index + km[0].length; k++) forbidden.add(k);
    }

    let bestPos = -1;
    let bestScore = Infinity;
    for (let pos = minLine; pos <= len - minLine; pos++) {
      if (forbidden.has(pos)) continue;
      if (noLine2Start.test(text[pos])) continue;
      const dist = Math.abs(pos - mid);
      const prevCh = text[pos - 1];
      let score = dist * 2.2;
      if (punctBreak.test(prevCh)) score -= 20.0;
      else if (softAfter.test(prevCh)) score -= 2.6;
      if (pos < len - pos) score += 0.3;
      if (score < bestScore) {
        bestScore = score;
        bestPos = pos;
      }
    }
    if (bestPos === -1) bestPos = mid;

    const line1 = text.slice(0, bestPos).replace(/[，：；、]+$/g, '').trim();
    const line2 = text.slice(bestPos).replace(/^[，：；、]+/g, '').trim();
    if (!line2) return [line1];
    return [line1, line2];
  }

  function formatSubtitleHtml(text, highlights) {
    const lines = splitBalancedTwoLines(text, highlights);
    return lines.map((ln) => highlightLineHtml(ln, highlights)).join('<br>');
  }

  function getActiveScene(t) {
    if (!timeline || !timeline.scenes.length) return { scene: null, idx: -1 };
    for (let i = 0; i < timeline.scenes.length; i++) {
      const s = timeline.scenes[i];
      if (t >= s.start && t < s.end) return { scene: s, idx: i };
    }
    const lastIdx = timeline.scenes.length - 1;
    return { scene: timeline.scenes[lastIdx], idx: lastIdx };
  }

  function getActiveBeat(t) {
    if (!timeline) return null;
    const cues = (timeline.subtitleCues && timeline.subtitleCues.length) ? timeline.subtitleCues : timeline.beats;
    if (!cues || !cues.length) return null;
    if (timeline.hookSpotlight) {
      const hs = timeline.hookSpotlight;
      const holdEnd = hs.start + (hs.duration || 1.0) + 0.08;
      if (t >= hs.start - 0.02 && t <= holdEnd) {
        let closest = cues[0];
        for (const c of cues) if (c.end <= hs.start + 0.05) closest = c;
        return closest;
      }
    }
    for (let i = 0; i < cues.length; i++) {
      const b = cues[i];
      const nextStart = i + 1 < cues.length ? cues[i + 1].start : timeline.totalDuration + 1;
      const intraSplit = b.pauseAfter <= 0.05 && i < cues.length - 1;
      const visibleEnd = i === cues.length - 1
        ? (timeline.totalDuration - 0.26)
        : (intraSplit ? nextStart : Math.min(nextStart - 0.02, b.end + Math.max(0.24, b.pauseAfter * 0.85)));
      if (intraSplit ? (t >= b.start - 0.02 && t < visibleEnd) : (t >= b.start - 0.02 && t <= visibleEnd)) {
        return b;
      }
    }
    return null;
  }

  const SHAKE_MAP = {
    epic_slam:       { mag: 28, rot: 1.65, zoom: 0.036, dur: 0.38, decay: 8.2 },
    punchline_boing: { mag: 24, rot: 1.45, zoom: 0.032, dur: 0.36, decay: 8.6 },
    spotlight:       { mag: 22, rot: 1.25, zoom: 0.028, dur: 0.34, decay: 9.0 },
    mid_jolt:        { mag: 23, rot: 1.35, zoom: 0.028, dur: 0.36, decay: 8.4 },
    comic_slam:      { mag: 20, rot: 1.15, zoom: 0.025, dur: 0.32, decay: 9.4 },
    surprise:        { mag: 18, rot: 1.00, zoom: 0.022, dur: 0.28, decay: 9.8 },
    hero:            { mag: 15, rot: 0.85, zoom: 0.018, dur: 0.28, decay: 10.2 },
    zap:             { mag: 12, rot: 0.65, zoom: 0.014, dur: 0.22, decay: 11.5 },
    flash:           { mag: 10, rot: 0.50, zoom: 0.012, dur: 0.20, decay: 12.0 }
  };

  function computeCameraShake(t) {
    if (!timeline || !timeline.sfxEvents || window.TABLETOP_OVERVIEW) return { x: 0, y: 0, rot: 0, zoom: 0 };
    let x = 0, y = 0, rot = 0, zoom = 0;
    for (let i = 0; i < timeline.sfxEvents.length; i++) {
      const ev = timeline.sfxEvents[i];
      const cfg = SHAKE_MAP[ev.type];
      if (!cfg) continue;
      const dt = t - ev.time;
      if (dt >= 0 && dt < cfg.dur) {
        const env = Math.exp(-dt * cfg.decay) * (1 - dt / cfg.dur);
        const kick = Math.exp(-dt * 24);
        const ph = i * 2.17;
        x += (Math.sin(dt * 96 + ph) * 0.76 + Math.cos(dt * 152 + ph) * 0.24) * cfg.mag * env;
        y += (Math.cos(dt * 114 + ph) * 0.68 - kick * 0.52) * cfg.mag * env;
        rot += Math.sin(dt * 82 + ph) * cfg.rot * env;
        zoom += cfg.zoom * kick;
      }
    }
    return { x, y, rot, zoom };
  }

  function updateSubtitle(t) {
    const beat = getActiveBeat(t);
    if (!beat) {
      subtitleBox.style.opacity = '0';
      lastBeatId = null;
      return;
    }
    if (beat.id !== lastBeatId) {
      subtitleBox.innerHTML = formatSubtitleHtml(beat.text, beat.highlight);
      lastBeatId = beat.id;
    }
    const dt = Math.max(0, t - beat.start);
    const pop = easeOutBack(clamp01(dt / 0.16));
    const scale = 0.9 + 0.1 * pop;
    const endFade = timeline && t >= timeline.totalDuration - 0.44
      ? clamp01((timeline.totalDuration - 0.26 - t) / 0.18)
      : 1.0;
    subtitleBox.style.opacity = String(clamp01(dt / 0.08 + 0.35) * endFade);
    subtitleBox.style.transform = `rotate(-0.4deg) scale(${scale.toFixed(4)})`;
  }

  function renderFrame(t) {
    if (!timeline || !window.ComicScenes) return;
    const clampedT = Math.max(0, Math.min(timeline.totalDuration, t));
    currentT = clampedT;
    const { scene, idx } = getActiveScene(clampedT);
    const prevScene = idx > 0 ? timeline.scenes[idx - 1] : null;
    window.ComicScenes.render(sceneLayer, transitionLayer, scene, prevScene, clampedT, timeline, spotlightLayer, hookTransitionLayer, sceneRenderMode);
    if (window.TABLETOP_OVERVIEW) { subtitleBox.style.opacity = '0'; } else { updateSubtitle(clampedT); }
    const shake = computeCameraShake(clampedT);
    const sZoom = 1 + (shake.zoom || 0);
    cameraRoot.setAttribute(
      'transform',
      `translate(${(540 + shake.x).toFixed(2)}, ${(720 + shake.y).toFixed(2)}) rotate(${shake.rot.toFixed(3)}) scale(${sZoom.toFixed(4)}) translate(-540, -720)`
    );
    const hudXf = (Math.abs(shake.x) > 0.05 || Math.abs(shake.y) > 0.05)
      ? `translate(${(shake.x * 0.55).toFixed(2)}, ${(shake.y * 0.55).toFixed(2)})`
      : '';
    const pbEl = document.getElementById('progress-bar-layer');
    if (pbEl) {
      if (hudXf) pbEl.setAttribute('transform', hudXf);
      else pbEl.removeAttribute('transform');
    }
    if (spotlightLayer) {
      if (hudXf) spotlightLayer.setAttribute('transform', hudXf);
      else spotlightLayer.removeAttribute('transform');
    }
    const subWrap = document.getElementById('subtitle-wrap');
    if (subWrap) {
      subWrap.style.transform = hudXf ? `translate(${(shake.x * 0.55).toFixed(1)}px, ${(shake.y * 0.55).toFixed(1)}px)` : '';
    }
    if (!RENDER_MODE && scrubber && timecodeEl) {
      scrubber.value = clampedT.toFixed(2);
      timecodeEl.textContent = `${clampedT.toFixed(2)}s / ${timeline.totalDuration.toFixed(2)}s`;
      sceneJumps.querySelectorAll('.scene-btn').forEach((btn, bIdx) => btn.classList.toggle('active', bIdx === idx));
    }
  }

  function setTimeline(data) {
    timeline = data;
    if (!RENDER_MODE && timeline) {
      scrubber.max = timeline.totalDuration.toFixed(2);
      buildSceneButtons();
    }
    renderFrame(currentT);
  }

  function setRenderMode(mode) {
    sceneRenderMode = mode === 'standard' ? 'standard' : 'roam';
    renderFrame(currentT);
  }

  function fitViewport() {
    if (RENDER_MODE) return;
    const scale = Math.min((window.innerWidth - 16) / 1080, (window.innerHeight - 88) / 1440, 1);
    viewport.style.transform = `scale(${scale.toFixed(4)})`;
  }

  function buildSceneButtons() {
    if (!sceneJumps || !timeline) return;
    sceneJumps.innerHTML = '';
    const nPages = 6;
    for (let i = 0; i < nPages; i++) {
      const btn = document.createElement('button');
      btn.className = 'scene-btn';
      btn.textContent = `C${i}`;
      btn.title = `跳到第 ${i} 簇手稿`;
      btn.addEventListener('click', () => {
        window.TABLETOP_OVERVIEW = false;
        if (overviewBtn) overviewBtn.textContent = '🗺️ 俯瞰全桌';
        const pt = window.TABLETOP_GET_PAGE_TIME ? window.TABLETOP_GET_PAGE_TIME(i, timeline) : 0;
        seekTo(pt);
      });
      sceneJumps.appendChild(btn);
    }
  }

  function seekTo(t) {
    currentT = Math.max(0, Math.min(timeline ? timeline.totalDuration : 0, t));
    if (audioEl && !isNaN(audioEl.duration)) audioEl.currentTime = currentT;
    renderFrame(currentT);
  }

  function tick(nowMs) {
    if (!isPlaying) return;
    if (audioEl && !audioEl.paused && !audioEl.ended) currentT = audioEl.currentTime;
    else currentT += (nowMs - lastWallMs) / 1000;
    lastWallMs = nowMs;
    if (timeline && currentT >= timeline.totalDuration) {
      if (window.AUTO_LOOP_ENABLED !== false) {
        currentT = 0;
        if (audioEl) {
          audioEl.currentTime = 0;
          if (audioEl.paused) audioEl.play().catch(() => {});
        }
        renderFrame(0);
        rafId = requestAnimationFrame(tick);
        return;
      }
      currentT = timeline.totalDuration;
      isPlaying = false;
      if (audioEl) audioEl.pause();
      renderFrame(currentT);
      return;
    }
    renderFrame(currentT);
    rafId = requestAnimationFrame(tick);
  }

  function togglePlay() {
    if (!timeline) return;
    if (isPlaying) {
      isPlaying = false;
      if (audioEl) audioEl.pause();
      if (rafId) cancelAnimationFrame(rafId);
    } else {
      if (currentT >= timeline.totalDuration - 0.05) {
        currentT = 0;
        if (audioEl) audioEl.currentTime = 0;
      }
      isPlaying = true;
      lastWallMs = performance.now();
      if (audioEl) { audioEl.currentTime = currentT; audioEl.play().catch(() => {}); }
      rafId = requestAnimationFrame(tick);
    }
  }

  const PANEL_ASSETS = [
    'assets/panels/p0_a.jpg', 'assets/panels/p0_a_bg.jpg', 'assets/panels/p0_a_hero.png', 'assets/panels/p0_b.jpg',
    'assets/panels/p1_a.jpg', 'assets/panels/p1_b.jpg', 'assets/panels/p1_c.jpg', 'assets/panels/p1_d.jpg', 'assets/panels/p1_e.jpg', 'assets/panels/p1_f.jpg',
    'assets/panels/p2_a.jpg', 'assets/panels/p2_b.jpg', 'assets/panels/p2_c.jpg', 'assets/panels/p2_d.jpg', 'assets/panels/p2_e.jpg',
    'assets/panels/p2_f.jpg', 'assets/panels/p2_g.jpg', 'assets/panels/p2_h.jpg', 'assets/panels/p2_i.jpg',
    'assets/panels/p2_j.jpg', 'assets/panels/p2_j_bg.jpg', 'assets/panels/p2_j_hero.png',
    'assets/panels/p3_a.jpg', 'assets/panels/p3_b.jpg', 'assets/panels/p3_c.jpg', 'assets/panels/p3_d.jpg', 'assets/panels/p3_e.jpg',
    'assets/panels/p3_f.jpg', 'assets/panels/p3_g.jpg', 'assets/panels/p3_h.jpg', 'assets/panels/p3_i.jpg',
    'assets/panels/p4_a.jpg', 'assets/panels/p4_b.jpg',
    'assets/panels/p4_c.jpg', 'assets/panels/p4_c_bg.jpg', 'assets/panels/p4_c_hero.png',
    'assets/panels/p5_a.jpg', 'assets/panels/p5_finale.jpg'
  ];

  window.P0A_LAYERED_READY = false;
  window.P2J_LAYERED_READY = false;
  window.P4C_LAYERED_READY = false;
  window.DESK_BG_SRC = null;

  async function preloadAssets() {
    const loadedSet = new Set();
    const fgNames = ['p0_b','p1_b','p1_d','p1_e','p2_a','p2_b','p2_c','p2_f','p2_i','p3_a','p3_c','p3_e','p3_h','p4_a','p4_b','p5_finale'];
    const extraAssets = [
      'assets/panels/studio_desk_hd.jpg',
      'assets/panels/tabletop_wood_4k.jpg',
      'assets/panels/prop_pencil.webp', 'assets/panels/prop_pen.webp', 'assets/panels/prop_ink.webp',
      'assets/panels/prop_compass.webp', 'assets/panels/prop_ruler.webp', 'assets/panels/prop_magnifier.webp',
      ...fgNames.map((n) => `assets/panels/fg_${n}.webp`)
    ];
    const deskCandidates = ['assets/panels/comic_desk_bg.jpg', '../../公共素材/comic_desk_bg.jpg'];
    const allToLoad = [...PANEL_ASSETS, ...extraAssets, ...deskCandidates];
    await Promise.all(
      allToLoad.map((src) => new Promise((resolve) => {
        const img = new Image();
        img.onload = async () => {
          try { if (img.decode) await img.decode(); } catch (_) {}
          if (img.naturalWidth > 0) loadedSet.add(src);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      }))
    );
    window.P0A_LAYERED_READY = loadedSet.has('assets/panels/p0_a_bg.jpg') && loadedSet.has('assets/panels/p0_a_hero.png');
    window.P2J_LAYERED_READY = loadedSet.has('assets/panels/p2_j_bg.jpg') && loadedSet.has('assets/panels/p2_j_hero.png');
    window.P4C_LAYERED_READY = loadedSet.has('assets/panels/p4_c_bg.jpg') && loadedSet.has('assets/panels/p4_c_hero.png');
    window.DESK_BG_SRC = deskCandidates.find((c) => loadedSet.has(c)) || null;
    window.TABLETOP_WOOD_READY = loadedSet.has('assets/panels/tabletop_wood_4k.jpg');
    window.STUDIO_DESK_READY = loadedSet.has('assets/panels/studio_desk_hd.jpg');
    window.FG_READY_SET = new Set(fgNames.filter((n) => loadedSet.has(`assets/panels/fg_${n}.webp`)));
    if ((window.P0A_LAYERED_READY || window.P2J_LAYERED_READY || window.P4C_LAYERED_READY || window.DESK_BG_SRC) && !RENDER_MODE) renderFrame(currentT);
  }

  window.setTimeline = setTimeline;
  window.setRenderMode = setRenderMode;
  window.renderFrame = renderFrame;
  window.preloadAssets = preloadAssets;

  if (!RENDER_MODE) {
    preloadAssets();
    window.addEventListener('resize', fitViewport);
    fitViewport();
    audioEl = new Audio('build/master_audio_detective.wav');
    audioEl.addEventListener('error', () => {
      if (!audioEl.src.endsWith('build/master_audio_tabletop.wav')) audioEl.src = 'build/master_audio_tabletop.wav';
    }, { once: true });
    audioEl.preload = 'auto';
    playBtn.addEventListener('click', togglePlay);
    if (overviewBtn) {
      overviewBtn.addEventListener('click', () => {
        window.TABLETOP_OVERVIEW = !window.TABLETOP_OVERVIEW;
        overviewBtn.textContent = window.TABLETOP_OVERVIEW ? '🎬 跟拍漫游' : '🗺️ 俯瞰全桌';
        renderFrame(currentT);
      });
    }
    if (glowToggleBtn) {
      glowToggleBtn.addEventListener('click', () => {
        window.SOFT_GLOW_ENABLED = !window.SOFT_GLOW_ENABLED;
        glowToggleBtn.textContent = window.SOFT_GLOW_ENABLED ? '💡 柔光: 开' : '💡 柔光: 关';
        renderFrame(currentT);
      });
    }
    if (loopToggleBtn) {
      loopToggleBtn.addEventListener('click', () => {
        window.AUTO_LOOP_ENABLED = !window.AUTO_LOOP_ENABLED;
        loopToggleBtn.textContent = window.AUTO_LOOP_ENABLED ? '🔁 循环: 开' : '🔁 循环: 关';
      });
    }
    scrubber.addEventListener('input', () => seekTo(parseFloat(scrubber.value)));
    window.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); togglePlay(); } });
    if (!timeline) {
      fetch('timeline_detective.json').then((r) => (r.ok ? r.json() : fetch('timeline.json').then((r2) => r2.json()))).then((data) => setTimeline(data)).catch(() => {});
    } else {
      setTimeline(timeline);
    }
  }
})();
