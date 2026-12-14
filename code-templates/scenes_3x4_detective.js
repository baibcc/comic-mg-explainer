(function () {
  'use strict';

  /* ========================================================================
   * 第 12 期《不锈钢》（12-不锈钢-3x4，32组画面 / 34张原画加密高密版）
   * 规范：100% 免费商用字体 · 每100秒~31图高密快切(单图<=3.5s) · 16:9/4:3/3:4 严防卡头 · 多人防撞脸 · 开篇双层透明刀叉0.46s疾速破框冲出 · Ep05三层抽帧炉火 + Ep07柔化呼吸光 · 2处前冲透视破框(p2_e/p3_g) · 纯空气人物遮挡丁达尔体积光 · 定制不锈钢餐刀游标 + 坩埚/强酸烧杯/刀叉3节点 · 终局人物精准校准 · 无下期预告
   * ======================================================================== */

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(x) { const t = clamp01(x); return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(x) { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutBack(x) { const t = clamp01(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function step12(t) { return Math.floor(t * 12) / 12; }
  function frame12(t) { return Math.floor(t * 12); }
  function boil(t, seed, amp) {
    const a = amp === undefined ? 1.4 : amp;
    const f = frame12(t);
    const v = Math.sin(f * 12.9898 + (seed || 1) * 78.233) * 43758.5453;
    return ((v - Math.floor(v)) * 2 - 1) * a;
  }
  function isNegFlash(t, hitTime, dur) {
    const dt = t - hitTime;
    return dt >= 0 && dt < (dur || 0.072);
  }
  function textVisualLen(str) {
    let n = 0;
    for (const ch of String(str)) n += /[\u4e00-\u9fff\uff00-\uffef]/.test(ch) ? 30 : 17;
    return n;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function src(name) { return `assets/panels/${name}.jpg`; }

  /* ---------- 全片确定性动态模糊工具集（静止/慢推自动零滤镜，高速运动带方向性模糊） ---------- */
  function mbDir(uid, bx, by, innerSvg, padX, padY) {
    if (bx < 0.55 && by < 0.55) return innerSvg;
    const px = padX || 12, py = padY || 24;
    return `<defs><filter id="c12_mb_${uid}" x="-${px}%" y="-${py}%" width="${100 + px * 2}%" height="${100 + py * 2}%"><feGaussianBlur stdDeviation="${bx.toFixed(2)} ${by.toFixed(2)}" /></filter></defs><g filter="url(#c12_mb_${uid})">${innerSvg}</g>`;
  }

  function mbSlideY(uid, t, t0, dur, maxBy, innerSvg) {
    const u = clamp01((t - t0) / dur);
    if (u <= 0.005 || u >= 0.995) return innerSvg;
    const vel = 4 * u * (1 - u);
    return mbDir(uid, 0, maxBy * Math.pow(vel, 1.1), innerSvg, 6, 26);
  }

  function mbSlideX(uid, t, t0, dur, maxBx, innerSvg) {
    const u = clamp01((t - t0) / dur);
    if (u <= 0.005 || u >= 0.995) return innerSvg;
    const vel = 4 * u * (1 - u);
    return mbDir(uid, maxBx * Math.pow(vel, 1.1), 0, innerSvg, 26, 6);
  }

  function cardWhipIn(uid, t, t0, dur, mode, innerSvg) {
    const u = clamp01((t - t0) / dur);
    if (u >= 0.98) return innerSvg;
    const e = easeOutCubic(u);
    const spd = Math.pow(1 - u, 2);
    let xf = '', bx = 0, by = 0;
    if (mode === 'up') {
      const dy = lerp(140, 0, e);
      xf = `translate(0,${dy.toFixed(1)})`;
      by = 20 * spd;
    } else if (mode === 'left') {
      const dx = lerp(160, 0, e);
      xf = `translate(${dx.toFixed(1)},0)`;
      bx = 20 * spd;
    } else {
      const sc = lerp(1.10, 1.0, e);
      xf = `translate(540,660) scale(${sc.toFixed(4)}) translate(-540,-660)`;
      bx = 10 * spd;
      by = 10 * spd;
    }
    return mbDir(uid, bx, by, `<g transform="${xf}">${innerSvg}</g>`, 18, 22);
  }

  function renderHeroBlur(uid, imgTag, xformAtTs, localT, burstDur, travelX, travelY, extraBlurY) {
    const u = clamp01(localT / burstDur);
    const exBy = extraBlurY || 0;
    if ((u <= 0.001 || u >= 0.98) && exBy < 0.55) {
      return `<g transform="${xformAtTs(localT)}">${imgTag}</g>`;
    }
    if (u >= 0.98 && exBy >= 0.55) {
      return mbDir(uid + '_ex', 0, exBy, `<g transform="${xformAtTs(localT)}">${imgTag}</g>`, 14, 26);
    }
    const spd = Math.pow(1 - u, 1.85);
    const weights = [0.62, 0.28, 0.20, 0.14, 0.10];
    let layers = '';
    for (let k = 4; k >= 0; k--) {
      const dt = 0.055 * spd * (k / 4);
      const ts = Math.max(0, localT - dt);
      layers += `<g transform="${xformAtTs(ts)}" opacity="${weights[k]}">${imgTag}</g>`;
    }
    const bx = Math.min(16, (Math.abs(travelX) * 0.11 + 4.5) * spd);
    const by = Math.min(16, (Math.abs(travelY) * 0.11 + 4.5) * spd + exBy);
    return mbDir(uid, bx, by, layers, 22, 26);
  }

  /* ---------- 基础美漫矢量图元与原画贴合特效 ---------- */
  function comicStar4(cx, cy, r, fill, rot, sw) {
    return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${(rot || 0).toFixed(1)})">
      <polygon points="0,${-r} ${(r * 0.24).toFixed(1)},${(-r * 0.24).toFixed(1)} ${r},0 ${(r * 0.24).toFixed(1)},${(r * 0.24).toFixed(1)} 0,${r} ${(-r * 0.24).toFixed(1)},${(r * 0.24).toFixed(1)} ${-r},0 ${(-r * 0.24).toFixed(1)},${(-r * 0.24).toFixed(1)}"
        fill="${fill || '#F4C44E'}" stroke="#141218" stroke-width="${sw || 3}" stroke-linejoin="round" />
    </g>`;
  }

  function drawImpactRing(cx, cy, dt, color, maxR) {
    if (dt < 0 || dt > 0.48) return '';
    const p = easeOutCubic(dt / 0.48);
    const r = lerp(24, maxR || 240, p);
    const op = (1 - p) * 0.92;
    return `<g opacity="${op.toFixed(3)}">
      <circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="#141218" stroke-width="${(12 * (1 - p * 0.6)).toFixed(1)}" />
      <circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${color || '#F4C44E'}" stroke-width="${(6.5 * (1 - p * 0.6)).toFixed(1)}" />
    </g>`;
  }

  function drawEmberSparks(x, y, w, h, t, seed, count, color) {
    let out = '';
    const n = count || 18, s = (seed || 1) * 7919, col = color || '#F4C44E';
    for (let i = 0; i < n; i++) {
      const px = x + ((i * 173 + s + Math.sin(t * 2.1 + i * 1.4) * 34) % w + w) % w;
      const py = y + ((i * 113 + s - t * (55 + (i % 4) * 26)) % h + h) % h;
      const op = 0.35 + 0.60 * Math.abs(Math.sin(t * 5.2 + i * 1.7));
      const r = 3.5 + (i % 3) * 2.4;
      out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="${i % 3 === 0 ? '#FF6B35' : col}" stroke="#141218" stroke-width="1.2" opacity="${op.toFixed(2)}" />`;
    }
    return out;
  }

  function drawDustMotes(x, y, w, h, t, seed, count, color) {
    let out = '';
    const n = count || 14, s = (seed || 1) * 9301, col = color || '#FFF6C4';
    for (let i = 0; i < n; i++) {
      const px = x + ((i * 157 + s + Math.sin(t * 0.95 + i) * 22) % w + w) % w;
      const py = y + ((i * 97 + s - t * (18 + (i % 4) * 8)) % h + h) % h;
      const op = 0.25 + 0.50 * Math.abs(Math.sin(t * 2.1 + i * 1.3));
      const r = 3.0 + (i % 3) * 2.0;
      out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="${col}" stroke="#141218" stroke-width="1.0" opacity="${op.toFixed(2)}" />`;
    }
    return out;
  }

  function drawGlassGlintSweep(x, y, w, h, t, period) {
    const p = ((t % (period || 2.5)) / (period || 2.5));
    if (p > 0.36) return '';
    const u = p / 0.36;
    const sx = lerp(x - w * 0.35, x + w * 1.25, u);
    const op = Math.sin(u * Math.PI) * 0.42;
    return `<polygon points="${sx.toFixed(1)},${y} ${(sx + 85).toFixed(1)},${y} ${(sx - 125).toFixed(1)},${y + h} ${(sx - 210).toFixed(1)},${y + h}" fill="#FFFDF5" opacity="${op.toFixed(2)}" />`;
  }

  /* 第 05 期 6 秒标杆：12fps 抽帧手绘三层明火 + 暖光晕 + 上升 S 形热气/烟丝 */
  function drawFlame(cx, cy, scale, t) {
    const t12 = step12(t);
    const s = scale || 1;
    const sway = Math.sin(t12 * 19) * 4.5 * s;
    const stretch = 1 + Math.sin(t12 * 27) * 0.14;
    const glowOp = 0.55 + 0.20 * Math.sin(t12 * 17);
    const h = 76 * s * stretch;
    const w = 32 * s;
    return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">
      <circle cx="0" cy="${(-h * 0.45).toFixed(1)}" r="${(88 * s).toFixed(1)}" fill="url(#soft-lamp-glow)" style="mix-blend-mode:screen" opacity="${glowOp.toFixed(2)}" />
      <path d="M 0,0 C ${w.toFixed(1)},${(-h * 0.22).toFixed(1)} ${(w * 0.85 + sway).toFixed(1)},${(-h * 0.65).toFixed(1)} ${sway.toFixed(1)},${(-h).toFixed(1)} C ${(-w * 0.85 + sway).toFixed(1)},${(-h * 0.65).toFixed(1)} ${(-w).toFixed(1)},${(-h * 0.22).toFixed(1)} 0,0 Z"
        fill="#F4C44E" stroke="#141218" stroke-width="${(3.2 * s).toFixed(1)}" stroke-linejoin="round" />
      <path d="M 0,${(-6 * s).toFixed(1)} C ${(w * 0.56).toFixed(1)},${(-h * 0.25).toFixed(1)} ${(w * 0.44 + sway * 0.6).toFixed(1)},${(-h * 0.56).toFixed(1)} ${(sway * 0.5).toFixed(1)},${(-h * 0.74).toFixed(1)} C ${(-w * 0.44 + sway * 0.6).toFixed(1)},${(-h * 0.56).toFixed(1)} ${(-w * 0.56).toFixed(1)},${(-h * 0.25).toFixed(1)} 0,${(-6 * s).toFixed(1)} Z"
        fill="#FFF7C8" />
      <ellipse cx="0" cy="${(-10 * s).toFixed(1)}" rx="${(11 * s).toFixed(1)}" ry="${(14 * s).toFixed(1)}" fill="#2EC4B6" opacity="0.75" />
    </g>`;
  }

  function drawSteamWisp(cx, cy, scale, t, color) {
    const s = scale || 1;
    let out = '';
    for (let i = 0; i < 3; i++) {
      const p = ((t * 0.85 + i / 3) % 1);
      const y0 = cy - p * 140 * s;
      const sx = Math.sin(p * Math.PI * 2 + i * 1.4) * 16 * s;
      const op = Math.sin(p * Math.PI) * 0.58;
      if (op < 0.05) continue;
      out += `<path d="M ${(cx + sx).toFixed(1)},${y0.toFixed(1)} Q ${(cx - sx * 1.4).toFixed(1)},${(y0 - 36 * s).toFixed(1)} ${(cx + sx * 0.6).toFixed(1)},${(y0 - 72 * s).toFixed(1)}"
        fill="none" stroke="${color || '#FFFDF5'}" stroke-width="${(4.5 * s).toFixed(1)}" stroke-linecap="round" opacity="${op.toFixed(2)}" />`;
    }
    return out;
  }

  /* 强酸冒泡特效（用于 p2_d 普通碳钢腐蚀冒泡） */
  function drawAcidBubbles(x, y, w, h, t, count) {
    let out = '';
    const n = count || 14;
    for (let i = 0; i < n; i++) {
      const p = ((t * (1.2 + (i % 3) * 0.35) + i / n) % 1);
      const bx = x + ((i * 197 + Math.sin(t * 3.1 + i) * 24) % w + w) % w;
      const by = y + h * (1 - p * 0.92);
      const r = 10 + (i % 4) * 7 + p * 8;
      const op = Math.sin(p * Math.PI) * 0.78;
      if (op < 0.06) continue;
      out += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${r.toFixed(1)}" fill="#C5E86C" fill-opacity="0.62" stroke="#141218" stroke-width="2.4" opacity="${op.toFixed(2)}" />`;
    }
    return out;
  }

  /* 原画关键物件抠出：支持「原位缓动微放大(1.00x->1.14x)」与「前冲透视破框(压过黑框落影)」 */
  function drawCutoutPropLayer(uid, href, x, y, w, h, imgW, imgH, align, panX, panY, baseZoom, cx, cy, rx, ry, rotDeg, localT, opts) {
    const o = opts || {};
    const isYMin = Boolean(align && align.includes('YMin'));
    const isYMax = Boolean(align && align.includes('YMax'));
    const panelCx = x + w / 2;
    const panelCy = isYMin ? (y + h * 0.16) : (isYMax ? (y + h * 0.84) : (y + h / 2));
    const sc = Math.max(w / imgW, h / imgH);
    const rw = imgW * sc, rh = imgH * sc;
    const ox = x + (w - rw) / 2;
    const oy = isYMin ? y : (isYMax ? y + (h - rh) : y + (h - rh) / 2);

    const riseDur = o.riseDur || 0.42;
    const cutDt = localT - (o.delay || 0.10);
    const uCut = clamp01(cutDt / riseDur);
    const p = easeOutCubic(uCut);
    const maxScale = o.maxScale || 1.14;
    const slowGrow = (1 - Math.pow(1 - clamp01((localT - (o.delay || 0.10)) / 3.4), 1.6)) * 0.065;
    const propScale = lerp(1.0, maxScale, p) + slowGrow * p;
    const floatY = (o.lungeY || 0) * p;
    const floatX = (o.lungeX || 0) * p;
    const op = o.opacity !== undefined ? o.opacity : 1;
    if (op <= 0.01) return '';

    const clipId = `c12_cut_${uid}`;
    const shX = o.shadowX !== undefined ? o.shadowX : 22;
    const shY = o.shadowY !== undefined ? o.shadowY : 28;
    const shOp = (o.shadowOp !== undefined ? o.shadowOp : 0.44) * p;
    const glint = o.glint ? comicStar4(cx + rx * 0.42, cy - ry * 0.42, 36, '#FFFDF5', localT * 125, 2.8) : '';

    return `<g opacity="${op.toFixed(3)}" transform="translate(${(panelCx + (panX || 0)).toFixed(2)},${(panelCy + (panY || 0)).toFixed(2)}) scale(${(baseZoom || 1).toFixed(4)}) translate(${(-panelCx).toFixed(2)},${(-panelCy).toFixed(2)})">
      <g transform="translate(${ox.toFixed(2)},${oy.toFixed(2)}) scale(${sc.toFixed(5)})">
        <defs>
          <clipPath id="${clipId}">
            <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rotDeg} ${cx} ${cy})" />
          </clipPath>
        </defs>
        <ellipse cx="${(cx + shX * p + floatX).toFixed(1)}" cy="${(cy + shY * p + floatY).toFixed(1)}" rx="${(rx * propScale * 0.96).toFixed(1)}" ry="${(ry * propScale * 0.96).toFixed(1)}"
          transform="rotate(${rotDeg} ${(cx + shX * p + floatX).toFixed(1)} ${(cy + shY * p + floatY).toFixed(1)})"
          fill="#141218" opacity="${shOp.toFixed(3)}" />
        ${(() => {
          const cutSpd = (uCut > 0.01 && uCut < 0.96) ? Math.pow(1 - uCut, 1.8) : 0;
          const cbx = Math.min(12, (Math.abs(o.lungeX || 0) * 0.35 + 4.0) * cutSpd);
          const cby = Math.min(12, (Math.abs(o.lungeY || 0) * 0.35 + 4.0) * cutSpd);
          const propCore = `<g transform="translate(${(cx + floatX).toFixed(1)},${(cy + floatY).toFixed(1)}) scale(${propScale.toFixed(4)}) translate(${(-cx).toFixed(1)},${(-cy).toFixed(1)})">
            <g clip-path="url(#${clipId})">
              <image href="${href}" xlink:href="${href}" x="0" y="0" width="${imgW}" height="${imgH}" preserveAspectRatio="none" />
            </g>
            ${o.glowColor ? `<ellipse cx="${cx}" cy="${cy}" rx="${(rx * 0.88).toFixed(1)}" ry="${(ry * 0.88).toFixed(1)}" transform="rotate(${rotDeg} ${cx} ${cy})" fill="none" stroke="${o.glowColor}" stroke-width="10" opacity="${(0.26 + 0.16 * (0.5 + 0.5 * Math.sin(localT * 8.5))).toFixed(2)}" />` : ''}
            ${glint}
          </g>`;
          return mbDir(`cut_${uid}`, cbx, cby, propCore, 18, 18);
        })()}
      </g>
    </g>`;
  }

  function drawFastGlow(imgW, imgH, fx, fy, fr, t, baseOp, gradId, speed) {
    if (window.SOFT_GLOW_ENABLED === false) return '';
    const cx = imgW * fx, cy = imgH * fy;
    const spd = (speed || 11.0) * 0.74;
    const w1 = 0.5 + 0.5 * Math.sin(t * spd + fx * 13.7 + fy * 9.1);
    const w2 = 0.5 + 0.5 * Math.sin(t * (spd * 1.62) + fy * 17.3);
    const pulse = 0.68 * w1 + 0.32 * w2;
    const baseR = Math.min(imgW, imgH) * fr;
    const rOuter = baseR * (0.91 + 0.16 * pulse);
    const rInner = baseR * (0.36 + 0.10 * w1);
    const bOp = baseOp === undefined ? 0.58 : baseOp;
    const opOuter = clamp01(bOp * (0.64 + 0.38 * pulse));
    const opInner = clamp01(bOp * (0.58 + 0.36 * w1));
    const gid = gradId || 'soft-lamp-glow';
    return `<g style="mix-blend-mode:screen" pointer-events="none">
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rOuter.toFixed(1)}" fill="url(#${gid})" opacity="${opOuter.toFixed(3)}" />
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rInner.toFixed(1)}" fill="url(#${gid})" opacity="${opInner.toFixed(3)}" />
    </g>`;
  }

  function drawSoftLampGlow(imgW, imgH, fx, fy, fr, t, baseOp) {
    return drawFastGlow(imgW, imgH, fx, fy, fr, t, baseOp, 'soft-lamp-glow', 12.0);
  }

  function drawRadialSparks(cx, cy, t, count, maxR) {
    let out = '';
    const n = count || 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.15;
      const p = ((t * (1.2 + (i % 3) * 0.35) + i / n) % 1);
      const r1 = 80 + p * (maxR || 620);
      const r2 = r1 + 55 + (i % 2) * 35;
      const op = Math.sin(p * Math.PI) * 0.92;
      if (op < 0.08) continue;
      out += `<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy + Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}" stroke="${i % 2 === 0 ? '#FFE066' : '#80FFDB'}" stroke-width="7" stroke-linecap="round" opacity="${op.toFixed(2)}" />`;
    }
    return out;
  }

  function drawSpeedLinesAngle(x, y, w, h, angleDeg, t, count, color) {
    let out = '';
    const n = count || 12;
    const rad = (angleDeg * Math.PI) / 180;
    const dx = Math.cos(rad), dy = Math.sin(rad);
    for (let i = 0; i < n; i++) {
      const p = ((t * (1.8 + (i % 3) * 0.4) + i / n) % 1);
      const bx = x + ((i * 211) % w);
      const by = y + ((i * 137) % h);
      const sx = bx + dx * p * 320;
      const sy = by + dy * p * 320;
      const len = 90 + (i % 3) * 55;
      const op = Math.sin(p * Math.PI) * 0.65;
      if (op < 0.06) continue;
      out += `<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${(sx + dx * len).toFixed(1)}" y2="${(sy + dy * len).toFixed(1)}" stroke="${color || '#FFF6C4'}" stroke-width="${i % 2 === 0 ? 6 : 4}" stroke-linecap="round" opacity="${op.toFixed(2)}" />`;
    }
    return out;
  }

  function rubberStamp(x, y, text, rot, color, scale, dt) {
    const enter = dt !== undefined ? easeOutBack(clamp01(dt / 0.22)) : 1;
    const slamScale = dt !== undefined ? lerp(1.65, 1.0, easeOutCubic(clamp01(dt / 0.16))) : 1;
    const op = dt !== undefined ? clamp01(dt / 0.05) : 1;
    if (op <= 0.01) return '';
    const w = Math.max(195, textVisualLen(text) + 64);
    const s = (scale || 1) * slamScale * (0.94 + 0.06 * enter);
    const col = color || '#D64045';
    const stU = dt !== undefined ? clamp01(dt / 0.16) : 1;
    const stSpd = (stU > 0.01 && stU < 0.95) ? Math.pow(1 - stU, 1.8) : 0;
    const stampSvg = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot || -7}) scale(${s.toFixed(4)})" opacity="${op.toFixed(3)}">
      <rect x="${(-w / 2 + 7).toFixed(1)}" y="-27" width="${w}" height="56" rx="9" fill="#141218" opacity="0.90" />
      <rect x="${(-w / 2).toFixed(1)}" y="-31" width="${w}" height="56" rx="9" fill="#FFFDF5" fill-opacity="0.95" stroke="${col}" stroke-width="6.5" />
      <rect x="${(-w / 2 + 6).toFixed(1)}" y="-25" width="${w - 12}" height="44" rx="5" fill="none" stroke="${col}" stroke-width="2.2" stroke-dasharray="9 5" />
      <text x="0" y="7" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="27" fill="${col}" letter-spacing="1.5">${esc(text)}</text>
    </g>`;
    return mbDir(`rs_${Math.round(x)}_${Math.round(y)}`, 7 * stSpd, 7 * stSpd, stampSvg, 16, 16);
  }

  function captionBox(x, y, text, opts) {
    const o = opts || {};
    const dt = o.dt;
    const pop = dt !== undefined ? easeOutBack(clamp01(dt / 0.24)) : 1;
    const op = dt !== undefined ? clamp01(dt / 0.08) : 1;
    if (op <= 0.01) return '';
    const w = o.w || Math.max(200, textVisualLen(text) + 52), h = o.h || 52, fs = o.fs || 24;
    const fill = o.bg || '#F4C44E', fg = o.fg || '#141218';
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${o.rot || -1.5}) scale(${pop.toFixed(4)})" opacity="${op.toFixed(3)}">
      <rect x="6" y="6" width="${w}" height="${h}" rx="5" fill="#141218" />
      <rect x="0" y="0" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="#141218" stroke-width="4.5" />
      <text x="${(w / 2).toFixed(1)}" y="${(h * 0.68).toFixed(1)}" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="${fs}" fill="${fg}">${esc(text)}</text>
    </g>`;
  }

  function comicBurstCallout(x, y, text, dt, t, opts) {
    const o = opts || {};
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.22));
    const op = clamp01(dt / 0.06);
    const pulse = 1 + 0.038 * Math.sin(step12(t) * 9.5);
    const sc = (o.scale || 1) * pop * pulse;
    const w = Math.max(165, textVisualLen(text) * 1.12 + 72);
    const h = o.h || 84;
    const pts = `${-w / 2},${-h * 0.22} ${-w * 0.42},${-h * 0.56} ${-w * 0.20},${-h * 0.36} ${-w * 0.04},${-h * 0.66} ${w * 0.14},${-h * 0.34} ${w * 0.38},${-h * 0.54} ${w / 2},${-h * 0.14} ${w * 0.36},${h * 0.08} ${w * 0.48},${h * 0.48} ${w * 0.14},${h * 0.30} ${-w * 0.08},${h * 0.60} ${-w * 0.32},${h * 0.28} ${-w / 2},${h * 0.44} ${-w * 0.35},${h * 0.02}`;
    const bx = boil(t, 17, 1.6), by = boil(t, 29, 1.6);
    const fg = o.fg || '#FFFDF5';
    const isDarkFg = fg.toLowerCase() === '#141218' || fg.toLowerCase() === '#000000';
    const strokeCol = o.stroke || (isDarkFg ? '#FFFDF5' : '#141218');
    const cbU = clamp01(dt / 0.18);
    const cbSpd = (cbU > 0.01 && cbU < 0.95) ? Math.pow(1 - cbU, 1.8) : 0;
    const burstSvg = `<g transform="translate(${(x + bx).toFixed(1)},${(y + by).toFixed(1)}) rotate(${o.rot !== undefined ? o.rot : -7}) scale(${sc.toFixed(4)})" opacity="${op.toFixed(3)}">
      <polygon points="${pts}" transform="translate(8,8)" fill="#141218" />
      <polygon points="${pts}" fill="${o.bg || '#D64045'}" stroke="#141218" stroke-width="6.5" stroke-linejoin="round" />
      <text x="0" y="13" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="${o.fs || 38}" fill="${fg}" stroke="${strokeCol}" stroke-width="${isDarkFg ? 5.5 : 7.5}" paint-order="stroke">${esc(text)}</text>
    </g>`;
    return mbDir(`cb_${Math.round(x)}_${Math.round(y)}`, 8 * cbSpd, 8 * cbSpd, burstSvg, 18, 18);
  }

  function drawFlipYearPlaque(x, y, yearFrom, yearTo, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.25));
    const p = easeOutCubic(clamp01(dt / 1.1));
    const cur = Math.round(lerp(yearFrom, yearTo, p));
    const flipBar = (frame12(t) % 2 === 0 && p < 0.98) ? `<rect x="-102" y="-3" width="204" height="6" fill="#F4C44E" opacity="0.65" />` : '';
    return `<g transform="translate(${x},${y}) rotate(-2.5) scale(${pop.toFixed(4)})">
      <rect x="-108" y="-42" width="216" height="84" rx="10" fill="#141218" transform="translate(7,7)" />
      <rect x="-108" y="-42" width="216" height="84" rx="10" fill="#1C1A24" stroke="#F4C44E" stroke-width="5" />
      <circle cx="-62" cy="-42" r="7" fill="#F4C44E" stroke="#141218" stroke-width="3" />
      <circle cx="62" cy="-42" r="7" fill="#F4C44E" stroke="#141218" stroke-width="3" />
      <line x1="-104" y1="0" x2="104" y2="0" stroke="#000" stroke-width="3.6" />
      <text x="0" y="19" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="54" fill="#F4C44E" letter-spacing="3">${cur}</text>
      ${flipBar}
    </g>`;
  }

  /* 铬元素 13% 实验室指标徽章（置于空位角落，绝不挡脸） */
  function drawChromiumBadge(x, y, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.26));
    const op = clamp01(dt / 0.08);
    const val = Math.round(lerp(0, 13, easeOutCubic(clamp01(dt / 0.95))));
    return `<g transform="translate(${x},${y}) rotate(-2.5) scale(${pop.toFixed(4)})" opacity="${op.toFixed(3)}">
      <rect x="-78" y="-56" width="156" height="112" rx="12" fill="#141218" transform="translate(6,6)" />
      <rect x="-78" y="-56" width="156" height="112" rx="12" fill="#2A4D59" stroke="#F4C44E" stroke-width="5" />
      <text x="-58" y="-28" font-family="'ComicHeavy',sans-serif" font-size="18" fill="#80FFDB">24 · Cr</text>
      <text x="0" y="20" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="52" fill="#FFFDF5">${val}%</text>
      <text x="0" y="44" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="17" fill="#F4C44E">铬含量临界点</text>
      ${comicStar4(64, -44, 14, '#F4C44E', t * 120, 2.0)}
    </g>`;
  }


  /* 复古高温警戒仪表盘（用于 p1_c 枪管高温磨损右上暗墙空位） */
  function drawHeatGauge(x, y, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.24));
    const op = clamp01(dt / 0.08);
    const climb = easeOutCubic(clamp01(dt / 1.8));
    const jitter = Math.sin(t * 28) * 5.5;
    const deg = lerp(-125, 108, climb) + jitter;
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${pop.toFixed(4)})" opacity="${op.toFixed(3)}">
      <circle cx="6" cy="7" r="56" fill="#141218" opacity="0.88" />
      <circle cx="0" cy="0" r="56" fill="#2A4D59" stroke="#141218" stroke-width="5.2" />
      <circle cx="0" cy="0" r="44" fill="#FFFDF5" stroke="#141218" stroke-width="3.2" />
      <path d="M -32,16 A 36,36 0 0 1 6,-36" fill="none" stroke="#F4C44E" stroke-width="8" stroke-linecap="round" />
      <path d="M 10,-35 A 36,36 0 0 1 34,14" fill="none" stroke="#D64045" stroke-width="9" stroke-linecap="round" />
      <g transform="rotate(${deg.toFixed(1)})">
        <polygon points="-4,8 0,-36 4,8" fill="#D64045" stroke="#141218" stroke-width="2" />
      </g>
      <circle cx="0" cy="0" r="7" fill="#141218" />
      <circle cx="0" cy="0" r="3" fill="#F4C44E" />
      <rect x="-34" y="19" width="68" height="20" rx="4" fill="#D64045" stroke="#141218" stroke-width="1.8" />
      <text x="0" y="33.5" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="13" fill="#FFFDF5">1000°C+</text>
    </g>`;
  }

  /* 金属铬元素周期表复古卡片（用于 p1_d 右上青灰空墙，绝不挡脸） */
  function drawChromiumElementCard(x, y, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.26));
    const op = clamp01(dt / 0.08);
    const pulse = 1 + 0.025 * Math.sin(t * 7);
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(2.4) scale(${(pop * pulse).toFixed(4)})" opacity="${op.toFixed(3)}">
      <rect x="-72" y="-66" width="144" height="132" rx="12" fill="#141218" transform="translate(6,6)" />
      <rect x="-72" y="-66" width="144" height="132" rx="12" fill="#2A4D59" stroke="#F4C44E" stroke-width="5" />
      <rect x="-62" y="-56" width="124" height="112" rx="7" fill="none" stroke="#80FFDB" stroke-width="1.8" stroke-dasharray="6 4" opacity="0.65" />
      <text x="-52" y="-34" font-family="'ComicHeavy',sans-serif" font-size="18" fill="#80FFDB">24</text>
      <text x="52" y="-34" text-anchor="end" font-family="'ComicHeavy',sans-serif" font-size="16" fill="#F4C44E">金属铬</text>
      <text x="0" y="18" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="58" fill="#FFFDF5" stroke="#141218" stroke-width="5" paint-order="stroke">Cr</text>
      <rect x="-54" y="28" width="108" height="24" rx="5" fill="#D64045" stroke="#141218" stroke-width="2" />
      <text x="0" y="45" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="14" fill="#FFFDF5">熔点 1907°C</text>
      ${comicStar4(64, -56, 14, '#F4C44E', t * 120, 2.0)}
    </g>`;
  }

  /* 12fps 复古手绘亮灯泡灵感组件（用于 p2_i 左上实验墙空位，绝不挡脸） */
  function drawEurekaBulb(x, y, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.26));
    const op = clamp01(dt / 0.08);
    const t12 = step12(t);
    const pulse = 1 + 0.045 * Math.sin(t12 * 14);
    const bob = Math.sin(t * 4.5) * 5;
    let rays = '';
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * 0.92 + (i / 7) * Math.PI * 0.84;
      const r1 = 50 + (frame12(t) % 2) * 5;
      const r2 = 72 + (i % 2) * 11;
      rays += `<line x1="${(Math.cos(a) * r1).toFixed(1)}" y1="${(Math.sin(a) * r1 - 8).toFixed(1)}" x2="${(Math.cos(a) * r2).toFixed(1)}" y2="${(Math.sin(a) * r2 - 8).toFixed(1)}" stroke="#F4C44E" stroke-width="6" stroke-linecap="round" />`;
    }
    return `<g transform="translate(${x.toFixed(1)},${(y + bob).toFixed(1)}) rotate(${(Math.sin(t12 * 9) * 4).toFixed(1)}) scale(${(pop * pulse).toFixed(4)})" opacity="${op.toFixed(3)}">
      <circle cx="0" cy="-8" r="70" fill="url(#soft-lamp-glow)" style="mix-blend-mode:screen" opacity="0.72" />
      ${rays}
      <path d="M -28,-8 C -28,-40 28,-40 28,-8 C 28,10 16,19 14,30 L -14,30 C -16,19 -28,10 -28,-8 Z" transform="translate(5,5)" fill="#141218" />
      <path d="M -28,-8 C -28,-40 28,-40 28,-8 C 28,10 16,19 14,30 L -14,30 C -16,19 -28,10 -28,-8 Z" fill="#FFE066" stroke="#141218" stroke-width="5.2" stroke-linejoin="round" />
      <path d="M -11,-14 Q 0,-26 11,-14" fill="none" stroke="#FFFDF5" stroke-width="4.2" stroke-linecap="round" />
      <path d="M -6,26 L -6,4 L 0,-4 L 6,4 L 6,26" fill="none" stroke="#D64045" stroke-width="3.4" stroke-linejoin="round" />
      <rect x="-14" y="30" width="28" height="9" rx="3" fill="#2A4D59" stroke="#141218" stroke-width="3.8" />
      <rect x="-11" y="39" width="22" height="8" rx="3" fill="#8C816C" stroke="#141218" stroke-width="3.2" />
    </g>`;
  }

  /* 耐腐蚀三项全通勾选清单卡（用于 p2_g 醋和柠檬汁微距镜头左上角空位） */
  function drawAcidTestChecklist(x, y, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.24));
    const op = clamp01(dt / 0.08);
    const items = [
      { label: '硝酸强酸', res: '零锈斑', delay: 0.10 },
      { label: '麦芽陈醋', res: '依旧光亮', delay: 0.45 },
      { label: '鲜柠檬汁', res: '镜面如新', delay: 0.80 }
    ];
    let rows = '';
    items.forEach((it, idx) => {
      const ry = 46 + idx * 32;
      const cp = easeOutBack(clamp01((dt - it.delay) / 0.24));
      rows += `<g transform="translate(14,${ry})">
        <rect x="0" y="-14" width="20" height="20" rx="4" fill="${cp > 0.2 ? '#2EC4B6' : '#E8DAC0'}" stroke="#141218" stroke-width="2.5" />
        ${cp > 0.15 ? `<path d="M 4,-4 L 8.5,1 L 16,-9" fill="none" stroke="#141218" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp01(cp).toFixed(2)}" />` : ''}
        <text x="28" y="2" font-family="'ComicHeavy',sans-serif" font-size="17" fill="#141218">${it.label}</text>
        <text x="218" y="2" text-anchor="end" font-family="'ComicHeavy',sans-serif" font-size="16" fill="#2A4D59">${it.res}</text>
      </g>`;
    });
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(-1.6) scale(${pop.toFixed(4)})" opacity="${op.toFixed(3)}">
      <rect x="6" y="6" width="246" height="136" rx="10" fill="#141218" opacity="0.90" />
      <rect x="0" y="0" width="246" height="136" rx="10" fill="#FFFDF5" stroke="#141218" stroke-width="5" />
      <rect x="10" y="8" width="226" height="26" rx="5" fill="#2A4D59" />
      <text x="123" y="26.5" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="16" fill="#F4C44E">★ 耐腐蚀实测全通过</text>
      ${rows}
    </g>`;
  }

  /* 复古红金「英国大卖 ↑」趋势小卡片（用于 p3_h 顶部吊灯天花板空位，绝不挡顾客脸） */
  function drawSalesSurgeCard(x, y, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.24));
    const op = clamp01(dt / 0.08);
    const drawP = easeOutCubic(clamp01((dt - 0.12) / 0.85));
    const dashLen = 200;
    const dashOff = (1 - drawP) * dashLen;
    return `<g transform="translate(${(x + 94).toFixed(1)},${(y + 48).toFixed(1)}) rotate(-1.5) scale(${pop.toFixed(4)}) translate(-94,-48)" opacity="${op.toFixed(3)}">
      <rect x="5" y="5" width="188" height="96" rx="9" fill="#141218" opacity="0.90" />
      <rect x="0" y="0" width="188" height="96" rx="9" fill="#FFFDF5" stroke="#141218" stroke-width="4.5" />
      <rect x="9" y="8" width="170" height="25" rx="5" fill="#D64045" />
      <text x="94" y="26" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="16" fill="#FFFDF5" letter-spacing="1">英国热销飙升 ↑</text>
      <line x1="16" y1="82" x2="172" y2="82" stroke="#DFC48D" stroke-width="2.2" />
      <path d="M 22,78 L 58,68 L 86,72 L 122,52 L 162,42" fill="none" stroke="#D64045" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dashLen}" stroke-dashoffset="${dashOff.toFixed(1)}" />
      ${drawP > 0.78 ? `<polygon points="164,40 149,38 157,53" fill="#D64045" stroke="#141218" stroke-width="1.8" />` : ''}
      ${drawP > 0.85 ? comicStar4(168, 38, 12, '#F4C44E', t * 140, 1.8) : ''}
    </g>`;
  }

  /* 5 个复古实验室/工坊微件（无遮挡角落细节） */
  function drawSampleTagBadge(x, y, tag, sub, accentBg, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.22));
    const op = clamp01(dt / 0.06);
    const led = 0.5 + 0.5 * Math.sin(t * 11.5);
    const bg = accentBg || '#2A4D59';
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(-1.5) scale(${pop.toFixed(4)})" opacity="${op.toFixed(3)}">
      <rect x="5" y="5" width="218" height="74" rx="9" fill="#141218" opacity="0.88" />
      <rect x="0" y="0" width="218" height="74" rx="9" fill="#FFFDF5" stroke="#141218" stroke-width="4.5" />
      <rect x="8" y="8" width="202" height="24" rx="5" fill="${bg}" />
      <circle cx="22" cy="20" r="4.5" fill="#F4C44E" opacity="${(0.55 + 0.45 * led).toFixed(2)}" />
      <text x="115" y="25.5" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="14" fill="#FFFDF5" letter-spacing="0.8">${esc(tag)}</text>
      <text x="109" y="57" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="21" fill="#141218">${esc(sub)}</text>
    </g>`;
  }

  function drawAlloyMixMeter(x, y, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.24));
    const op = clamp01(dt / 0.08);
    const rows = [
      { label: '6% Cr', w: 54, col: '#8C816C', delay: 0.08 },
      { label: '10% Cr', w: 86, col: '#F49028', delay: 0.24 },
      { label: '13% ★', w: 118, col: '#2EC4B6', delay: 0.40 }
    ];
    let bars = '';
    rows.forEach((r, i) => {
      const ry = 38 + i * 20;
      const fillP = easeOutCubic(clamp01((dt - r.delay) / 0.45));
      const pulse = i === 2 ? (0.85 + 0.15 * Math.sin(t * 11)) : 1;
      bars += `<text x="10" y="${ry + 11}" font-family="'ComicHeavy',sans-serif" font-size="12.5" fill="#141218">${r.label}</text>
        <rect x="64" y="${ry}" width="120" height="13" rx="3" fill="#E8DAC0" stroke="#141218" stroke-width="1.8" />
        <rect x="64" y="${ry}" width="${(r.w * fillP).toFixed(1)}" height="13" rx="3" fill="${r.col}" opacity="${pulse.toFixed(2)}" />`;
    });
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(-1.4) scale(${pop.toFixed(4)})" opacity="${op.toFixed(3)}">
      <rect x="5" y="5" width="196" height="98" rx="9" fill="#141218" opacity="0.88" />
      <rect x="0" y="0" width="196" height="98" rx="9" fill="#FFFDF5" stroke="#141218" stroke-width="4.5" />
      <rect x="8" y="7" width="180" height="22" rx="4" fill="#2A4D59" />
      <text x="98" y="23" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="13.5" fill="#F4C44E">Fe + Cr 合金配比</text>
      ${bars}
    </g>`;
  }

  function drawHazardBadge(x, y, formula, label, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.22));
    const op = clamp01(dt / 0.06);
    const pulse = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(t * 13.0));
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(-2.2) scale(${pop.toFixed(4)})" opacity="${op.toFixed(3)}">
      <rect x="5" y="5" width="178" height="76" rx="9" fill="#141218" opacity="0.90" />
      <rect x="0" y="0" width="178" height="76" rx="9" fill="#F4C44E" stroke="#141218" stroke-width="4.5" />
      <polygon points="28,16 44,44 12,44" fill="#D64045" stroke="#141218" stroke-width="2.5" opacity="${pulse.toFixed(2)}" />
      <text x="28" y="40" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="16" fill="#FFFDF5">!</text>
      <text x="110" y="34" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="24" fill="#141218">${esc(formula)}</text>
      <rect x="12" y="48" width="154" height="20" rx="4" fill="#D64045" />
      <text x="89" y="62.5" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="13" fill="#FFFDF5">${esc(label)}</text>
    </g>`;
  }

  function drawMicroscopeHud(cx, cy, magText, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.24));
    const op = clamp01(dt / 0.08);
    const rot = (t * 28) % 360;
    const pulse = 0.55 + 0.45 * Math.sin(t * 11.5);
    return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${pop.toFixed(4)})" opacity="${op.toFixed(3)}">
      <circle cx="4" cy="5" r="52" fill="#141218" opacity="0.86" />
      <circle cx="0" cy="0" r="52" fill="#1C2830" stroke="#F4C44E" stroke-width="4.5" />
      <circle cx="0" cy="0" r="40" fill="none" stroke="#80FFDB" stroke-width="2.2" stroke-dasharray="10 6" transform="rotate(${rot.toFixed(1)})" opacity="0.85" />
      <line x1="-26" y1="0" x2="26" y2="0" stroke="#80FFDB" stroke-width="2" opacity="${pulse.toFixed(2)}" />
      <line x1="0" y1="-26" x2="0" y2="26" stroke="#80FFDB" stroke-width="2" opacity="${pulse.toFixed(2)}" />
      <text x="0" y="8" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="25" fill="#FFFDF5" stroke="#141218" stroke-width="4" paint-order="stroke">${esc(magText || '400x')}</text>
      <rect x="-32" y="21" width="64" height="17" rx="4" fill="#2EC4B6" stroke="#141218" stroke-width="1.8" />
      <text x="0" y="33.5" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="11.5" fill="#141218">金相显微</text>
    </g>`;
  }

  function drawCalendarPassBadge(x, y, topLabel, bigRes, dt, t) {
    if (dt < 0) return '';
    const pop = easeOutBack(clamp01(dt / 0.24));
    const op = clamp01(dt / 0.08);
    const pulse = 0.88 + 0.12 * Math.sin(t * 11.0);
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(-1.8) scale(${pop.toFixed(4)})" opacity="${op.toFixed(3)}">
      <rect x="5" y="5" width="186" height="86" rx="9" fill="#141218" opacity="0.88" />
      <rect x="0" y="0" width="186" height="86" rx="9" fill="#FFFDF5" stroke="#141218" stroke-width="4.5" />
      <rect x="8" y="8" width="170" height="24" rx="5" fill="#D64045" />
      <text x="93" y="24.5" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="14" fill="#FFFDF5">${esc(topLabel)}</text>
      <text x="93" y="64" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="28" fill="#2A4D59" opacity="${pulse.toFixed(2)}">${esc(bigRes)}</text>
    </g>`;
  }

  /* ---------- 3:4 紧凑复古美漫刊头 (y: 34..120) ---------- */
  function drawMasthead(subLabel) {
    return `<g transform="translate(44,34)">
      <rect x="6" y="6" width="992" height="86" rx="10" fill="#141218" />
      <rect x="0" y="0" width="992" height="86" rx="10" fill="#2A4D59" stroke="#141218" stroke-width="6" />
      <rect x="14" y="18" width="186" height="50" rx="6" fill="#D64045" stroke="#141218" stroke-width="4" />
      <text x="107" y="52" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="25" fill="#FFFDF5">ISSUE #12</text>
      <text x="218" y="57" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="42" fill="#F4C44E" stroke="#141218" stroke-width="6.5" paint-order="stroke" letter-spacing="1.5">炼枪管意外炼出不锈钢！</text>
      <text x="974" y="52" text-anchor="end" font-family="'ComicHeavy',sans-serif" font-size="22" fill="#80FFDB">${esc(subLabel || '谢菲尔德1913')}</text>
    </g>`;
  }

  function comicPanel(id, x, y, w, h, inner, borderW, opts) {
    const o = opts || {};
    const clipId = `c12_${id}`;
    const sh = o.shadow !== undefined ? o.shadow : 9;
    const dotsOp = o.dotsOp !== undefined ? o.dotsOp : 0.18;
    return `<g>
      <defs><clipPath id="${clipId}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="5" /></clipPath></defs>
      <rect x="${(x + sh).toFixed(1)}" y="${(y + sh).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="#141218" />
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${o.bg || '#DFC48D'}" />
      <g clip-path="url(#${clipId})">${inner}<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#dots-ink-sm)" opacity="${dotsOp}" /></g>
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="none" stroke="#141218" stroke-width="${borderW || 7}" />
    </g>`;
  }

  function panelImgWithFx(href, x, y, w, h, imgW, imgH, zoom, panX, panY, align, fxSvg, opts) {
    const isYMin = Boolean(align && align.includes('YMin'));
    const isYMax = Boolean(align && align.includes('YMax'));
    const cx = x + w / 2;
    // 人物顶对齐(YMin)时缩放中心锚定在画框上部16%，严防缩放或分屏压扁时把人物头顶推出上边框！
    const cy = isYMin ? (y + h * 0.16) : (isYMax ? (y + h * 0.84) : (y + h / 2));
    const z = zoom === undefined ? 1 : zoom;
    const sc = Math.max(w / imgW, h / imgH);
    const rw = imgW * sc, rh = imgH * sc;
    const ox = x + (w - rw) / 2;
    const oy = isYMin ? y : (isYMax ? y + (h - rh) : y + (h - rh) / 2);
    const o = opts || {};
    const sx = o.scaleX !== undefined ? o.scaleX * z : z;
    const sy = o.scaleY !== undefined ? o.scaleY * z : z;
    const filt = o.invertFlash ? ' filter="url(#filter-invert-flash)"' : '';
    return `<g${filt} transform="translate(${(cx + (panX || 0)).toFixed(2)},${(cy + (panY || 0)).toFixed(2)}) scale(${sx.toFixed(4)},${sy.toFixed(4)}) translate(${(-cx).toFixed(2)},${(-cy).toFixed(2)})">
      <image href="${href}" xlink:href="${href}" x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" preserveAspectRatio="none" />
      ${fxSvg ? `<g transform="translate(${ox.toFixed(2)},${oy.toFixed(2)}) scale(${sc.toFixed(5)})">${fxSvg}</g>` : ''}
    </g>`;
  }

  /* ========================================================================
   * SCENES 0..5 — 32 组高密快切自适应版式（主舞台 x:44..1036, w:992, y:134..1186, h:1052）
   * ======================================================================== */

  /* ========================================================================
   * 超清 4K 美漫大画桌 × 33 张零裁切叠压手稿卡 × 稳态 2.5D 景深 × 全量丁达尔光效 × 动态模糊 XXX+XXX=XXX
   * ======================================================================== */

  window.TABLETOP_OVERVIEW = false;
  const WORLD_W = 3600, WORLD_H = 4800;
  const CARD_WORLD_SCALE = 0.50;

  const CARD_SPEC = {
    '3:4':  { cw: 780, ch: 1040, iw: 732, ih: 936,  imgW: 1728, imgH: 2304, zoom: 1.96 },
    '16:9': { cw: 940, ch: 600,  iw: 892, ih: 502,  imgW: 2560, imgH: 1440, zoom: 1.98 },
    '4:3':  { cw: 820, ch: 670,  iw: 772, ih: 579,  imgW: 2304, imgH: 1728, zoom: 2.06 },
    'form': { cw: 960, ch: 1140, iw: 912, ih: 1036, imgW: 1728, imgH: 2304, zoom: 1.72 }
  };

  function buildCards(timeline) {
    const s = timeline.scenes;
    const s1 = s[1], s2 = s[2], s3 = s[3], s4 = s[4], s5 = s[5];
    const b0 = timeline.beats.find((b) => b.id === 's0_a');
    const relayT = b0 ? (b0.start + b0.duration * 0.46) : 3.20;
    const b5b = timeline.beats.find((b) => b.id === 's5_b');
    const c6 = b5b ? b5b.start - 0.45 : s5.start + 3.80;
    const d1 = Math.max(10, s1.duration), d2 = Math.max(12, s2.duration), d3 = Math.max(12, s3.duration), d4 = Math.max(8, s4.duration);

    const mk = (id, fig, img, ratio, cluster, cx, cy, rot, tStart, label, opts) => ({
      id, fig, img, ratio, cluster, cx, cy, rot, tStart, label, ...(opts || {})
    });

    return [
      // 簇 0（中上偏左 · 案头引子）
      mk('s0_a', 'FIG.01', 'p0_a', '3:4',  0, 1320, 1740, -4.5, 0.00,              '日常厨房标配', { layered: 'p0_a' }),
      mk('s0_b', 'FIG.02', 'p0_b', '16:9', 0, 1880, 1660,  3.2, relayT,            '竟源自枪管钢材'),

      // 簇 1（中上偏右 · 1913 谢菲尔德炼钢）
      mk('s1_a', 'FIG.03', 'p1_a', '3:4',  1, 2460, 1620, -3.6, s1.start,            '1913 谢菲尔德', { fly: true }),
      mk('s1_b', 'FIG.04', 'p1_b', '16:9', 1, 2880, 1620,  2.8, s1.start + d1*0.16,'枪管高温过热'),
      mk('s1_c', 'FIG.05', 'p1_c', '16:9', 1, 2920, 1980, -2.5, s1.start + d1*0.33,'连射急速磨损'),
      mk('s1_d', 'FIG.06', 'p1_d', '16:9', 1, 2460, 2060,  3.4, s1.start + d1*0.50,'想到金属铬'),
      mk('s1_e', 'FIG.07', 'p1_e', '16:9', 1, 1960, 2060, -3.0, s1.start + d1*0.67,'铁水加铬冶炼'),
      mk('s1_f', 'FIG.08', 'p1_f', '3:4',  1, 1480, 2240,  4.0, s1.start + d1*0.84,'大量合金样品'),

      // 簇 2（右中 · 强酸实验与 13% 铬钢奇迹）
      mk('s2_a', 'FIG.09', 'p2_a', '3:4',  2, 2940, 2380, -3.5, s2.start,            '打磨样品表面', { fly: true }),
      mk('s2_b', 'FIG.10', 'p2_b', '4:3',  2, 2960, 2760,  3.2, s2.start + d2*0.095,'硝酸强酸泼淋'),
      mk('s2_c', 'FIG.11', 'p2_c', '4:3',  2, 2500, 2500, -2.8, s2.start + d2*0.195,'显微镜观微观'),
      mk('s2_d', 'FIG.12', 'p2_d', '16:9', 2, 2520, 2860,  2.4, s2.start + d2*0.300,'其余钢冒泡腐蚀'),
      mk('s2_e', 'FIG.13', 'p2_e', '16:9', 2, 2920, 3140, -4.2, s2.start + d2*0.405,'13%铬钢毫无反应!', { slam: true, negFlash: true }),

      // 簇 3（右下 · 厨房刀叉灵感）
      mk('s2_f', 'FIG.14', 'p2_f', '16:9', 3, 2480, 3220,  3.1, s2.start + d2*0.520,'滴醋与柠檬汁', { fly: true }),
      mk('s2_g', 'FIG.15', 'p2_g', '16:9', 3, 2480, 3540, -3.4, s2.start + d2*0.620,'表面光亮如镜'),
      mk('s2_h', 'FIG.16', 'p2_h', '3:4',  3, 2940, 3520,  2.6, s2.start + d2*0.720,'放置数月零锈斑'),
      mk('s2_i', 'FIG.17', 'p2_i', '16:9', 3, 2040, 3440, -2.9, s2.start + d2*0.825,'灵感: 做厨房刀叉'),
      mk('s2_j', 'FIG.18', 'p2_j', '16:9', 3, 2000, 3100,  4.0, s2.start + d2*0.915,'镜面不锈钢餐具!', { slam: true, layered: 'p2_j' }),

      // 簇 4（中左 · 遭嘲讽逆袭大卖）
      mk('s3_a', 'FIG.19', 'p3_a', '16:9', 4, 1980, 2460, -3.2, s3.start,            '汇报却遭老板嘲讽', { fly: true }),
      mk('s3_b', 'FIG.20', 'p3_b', '16:9', 4, 1980, 2780,  2.8, s3.start + d3*0.11,'主营军工不看好'),
      mk('s3_c', 'FIG.21', 'p3_c', '16:9', 4, 1500, 2680, -2.4, s3.start + d3*0.22,'铁匠嫌硬拒收'),
      mk('s3_d', 'FIG.22', 'p3_d', '16:9', 4, 1500, 3020,  3.5, s3.start + d3*0.34,'私下自费买钢'),
      mk('s3_e', 'FIG.23', 'p3_e', '3:4',  4,  980, 2120, -3.8, s3.start + d3*0.46,'联手餐具厂试产'),
      mk('s3_f', 'FIG.24', 'p3_f', '4:3',  4,  980, 2560,  2.6, s3.start + d3*0.56,'耐腐蚀测试全过'),
      mk('s3_g', 'FIG.25', 'p3_g', '4:3',  4,  700, 2220, -4.4, s3.start + d3*0.67,'首批不锈餐刀出炉!', { slam: true, negFlash: true }),
      mk('s3_h', 'FIG.26', 'p3_h', '16:9', 4,  700, 2660,  2.2, s3.start + d3*0.78,'一经上市英国大卖'),
      mk('s3_i', 'FIG.27', 'p3_i', '16:9', 4, 1020, 2940, -3.0, s3.start + d3*0.89,'拍板定名「不锈钢」!', { slam: true }),

      // 簇 5（左下收官区 · 专利风波与传奇终局）
      mk('s4_a', 'FIG.28', 'p4_a', '16:9', 5,  720, 3060,  3.0, s4.start,            '旧东家争夺专利', { fly: true }),
      mk('s4_b', 'FIG.29', 'p4_b', '16:9', 5,  720, 3420, -3.4, s4.start + d4*0.33,'一怒之下选择辞职'),
      mk('s4_c', 'FIG.30', 'p4_c', '3:4',  5, 1180, 3440,  3.6, s4.start + d4*0.66,'谢菲尔德不锈钢之都', { layered: 'p4_c' }),
      mk('s5_formula', 'FIG.31', 'p5_a', 'form', 5, 1620, 3420, -1.6, s5.start,       '意外因果公式', { fly: false }),
      mk('s5_finale',  'FIG.32', 'p5_finale', '3:4', 5, 1800, 2720, 1.4, c6,           '战场钢材变厨房传奇!', { slam: true })
    ];
  }

  const smoothstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

  function drawRedPushpin(x, y, sc) {
    const s = sc || 1.0;
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(3)})">
      <ellipse cx="4" cy="6" rx="11" ry="8" fill="#0B0908" opacity="0.52" />
      <circle cx="0" cy="0" r="11" fill="#A61C28" stroke="#141218" stroke-width="2.8" />
      <circle cx="-2" cy="-2" r="6.5" fill="#EA3546" />
      <circle cx="-3.5" cy="-3.5" r="2.4" fill="#FFFDF5" opacity="0.90" />
    </g>`;
  }

  function drawDetectiveBoardUnderlay() {
    const note = (x, y, rot, tag, line1, bg) => `<g transform="translate(${x},${y}) rotate(${rot})">
      <rect x="6" y="8" width="230" height="84" rx="4" fill="#0B0908" opacity="0.46" />
      <rect x="0" y="0" width="230" height="84" rx="4" fill="${bg || '#F7E7B4'}" stroke="#141218" stroke-width="3.5" />
      <rect x="10" y="8" width="210" height="22" rx="3" fill="#2A4D59" />
      <text x="115" y="23.5" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="13" fill="#F4C44E">${tag}</text>
      <text x="115" y="61" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="20" fill="#141218">${line1}</text>
      ${drawRedPushpin(115, 2, 0.85)}
    </g>`;

    const chalk = `<g transform="translate(1800,2720) rotate(1.4)" opacity="0.72" pointer-events="none">
      <rect x="-235" y="-305" width="470" height="610" rx="14" fill="none" stroke="#F4C44E" stroke-width="5" stroke-dasharray="18 12" />
      <text x="0" y="-322" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="24" fill="#FFE68A" stroke="#141218" stroke-width="4.5" paint-order="stroke" letter-spacing="3">★ FINAL TRUTH · 终局档案 ★</text>
    </g>`;

    return `<g pointer-events="none">
      ${chalk}
      ${note(1500, 1345, -5.0, 'CLUE #01 · 源头', '枪管炸膛之谜?', '#F7E7B4')}
      ${note(2145, 2245,  4.2, 'CLUE #02 · 异常', '强酸泼下 0 锈斑!', '#FCE8B2')}
      ${note(1225, 2370, -4.0, 'CLUE #03 · 阻力', '全英国铁匠拒收!', '#F7E7B4')}
    </g>`;
  }

  function drawMysteryDossier(t, timeline) {
    const b5b = timeline.beats.find((b) => b.id === 's5_b');
    const c6 = b5b ? b5b.start - 0.45 : timeline.scenes[5].start + 3.80;
    const loopDur = 0.45;
    const loopStart = timeline.totalDuration - loopDur;
    let op = 0;
    if (t < c6) {
      op = 1.0;
    } else if (t >= loopStart) {
      const uLoop = clamp01((t - loopStart) / loopDur);
      op = smoothstep(0.20, 0.78, uLoop);
    }
    if (op <= 0.01) return '';
    const sp = CARD_SPEC['3:4'];
    const pulse = 0.88 + 0.12 * Math.sin(t * 4.5);
    return `<g transform="translate(1800,2720) rotate(1.4) scale(${CARD_WORLD_SCALE}) translate(${-sp.cw / 2},${-sp.ch / 2})" opacity="${op.toFixed(3)}">
      <rect x="14" y="18" width="${sp.cw}" height="${sp.ch}" rx="12" fill="#0B0908" opacity="0.68" />
      <rect x="0" y="0" width="${sp.cw}" height="${sp.ch}" rx="10" fill="#D5B47A" stroke="#141218" stroke-width="8" />
      <rect x="18" y="18" width="${sp.cw - 36}" height="${sp.ch - 36}" rx="6" fill="#C9A465" stroke="#141218" stroke-width="3.5" stroke-dasharray="14 8" />
      <rect x="-8" y="105" width="${sp.cw + 16}" height="44" fill="url(#caution-stripes)" stroke="#141218" stroke-width="4" opacity="0.88" />
      <rect x="-8" y="${sp.ch - 155}" width="${sp.cw + 16}" height="44" fill="url(#caution-stripes)" stroke="#141218" stroke-width="4" opacity="0.88" />
      <g transform="translate(${sp.cw / 2},270) rotate(-3)">
        <rect x="-250" y="-44" width="500" height="88" rx="12" fill="#D64045" stroke="#141218" stroke-width="6" />
        <text x="0" y="16" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="48" fill="#FFFDF5" letter-spacing="4">绝密终局 · 待揭晓</text>
      </g>
      <text x="${sp.cw / 2}" y="610" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="240" fill="#141218" opacity="${(0.86 * pulse).toFixed(2)}">？</text>
      <text x="${sp.cw / 2}" y="720" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="34" fill="#2A4D59" letter-spacing="2">CASE #12 · CLASSIFIED</text>
      ${drawRedPushpin(sp.cw / 2, 12, 1.35)}
    </g>`;
  }

  function getCardPinWorld(card) {
    const sp = CARD_SPEC[card.ratio];
    const rad = (card.rot * Math.PI) / 180;
    const ly = (-sp.ch / 2 - 2) * CARD_WORLD_SCALE;
    return {
      x: card.cx - Math.sin(rad) * ly,
      y: card.cy + Math.cos(rad) * ly
    };
  }

  function drawDetectiveRedStrings(t, cards, pose) {
    // 方案 A（固定样式）：永久压在所有照片底下的桌面底层红绳 + 两侧平滑渐变流光脉冲
    const segs = [
      // 上方桌面线索带（经过 CLUE #01）
      [1320, 1600, 1475, 1410, 1615, 1347],
      [1615, 1347, 1755, 1410, 1880, 1560],
      [1880, 1560, 2170, 1325, 2460, 1500],
      // 右侧木桌边缘走线（带 R1 / R2 图钉）
      [2880, 1620, 3160, 1810, 3210, 2060],
      [3210, 2060, 3140, 2240, 2940, 2380],
      [2940, 2380, 3180, 2750, 3220, 3120],
      [3220, 3120, 3150, 3360, 2940, 3520],
      // 下方木桌边缘走线
      [2940, 3520, 2500, 3695, 2040, 3440],
      [2040, 3440, 1610, 3685, 1180, 3440],
      // 左侧木桌边缘走线（带 L1 图钉）
      [720,  3420,  490, 2960,  475, 2440],
      [475,  2440,  560, 2180,  980, 2120],
      // 线索汇聚向中央 FINAL TRUTH 绝密档案
      [1615, 1347, 1675, 1960, 1800, 2520],
      [1960, 2060, 2110, 2150, 2260, 2247],
      [2260, 2247, 2060, 2490, 1800, 2720],
      [980,  2120, 1160, 2250, 1340, 2372],
      [1340, 2372, 1560, 2550, 1800, 2720],
      [1620, 3420, 1715, 3060, 1800, 2720]
    ];

    const wingSteps = [
      [190, 8.5, '#FF5964', 0.14],
      [136, 7.6, '#FF9238', 0.20],
      [94,  6.8, '#FFC947', 0.28],
      [60,  5.8, '#FFE47A', 0.36],
      [34,  4.8, '#FFF4B8', 0.46]
    ];

    let paths = '', flowWings = '', flowCores = '';
    for (let i = 0; i < segs.length; i++) {
      const [x0, y0, mx, my, x1, y1] = segs[i];
      const d = `M ${x0},${y0} Q ${mx},${my} ${x1},${y1}`;
      paths += `<path d="${d}" />`;

      const phase = ((t * 0.52 + i * 0.17) % 1 + 1) % 1;
      const env = Math.pow(Math.sin(phase * Math.PI), 1.3);
      if (env > 0.03) {
        const center = phase * 1000;
        const maxRoom = Math.min(center, 1000 - center) * 1.92;
        if (maxRoom > 8) {
          for (const [rawL, sw, col, op] of wingSteps) {
            const L = Math.min(rawL, maxRoom);
            const off = (1000 + L / 2 - center).toFixed(2);
            flowWings += `<path d="${d}" pathLength="1000" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${L.toFixed(1)} 2000" stroke-dashoffset="${off}" opacity="${(op * env).toFixed(3)}" />`;
          }
          const Lc = Math.min(15, maxRoom);
          const offc = (1000 + Lc / 2 - center).toFixed(2);
          flowCores += `<path d="${d}" pathLength="1000" fill="none" stroke="#FFFDF5" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${Lc.toFixed(1)} 2000" stroke-dashoffset="${offc}" opacity="${(0.72 * env).toFixed(3)}" />`;
        }
        const u = phase;
        const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1;
        const by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
        flowCores += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="28" fill="url(#glow-gold)" opacity="${(0.78 * env).toFixed(3)}" />`;
        flowCores += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="9" fill="url(#soft-lamp-glow)" opacity="${(0.92 * env).toFixed(3)}" />`;
      }
    }

    const tacks = [
      [3210, 2060],
      [3220, 3120],
      [475, 2440]
    ].map(([tx, ty]) => drawRedPushpin(tx, ty, 1.15)).join('');

    return `<g pointer-events="none">
      <g transform="translate(4,7)" fill="none" stroke="#090708" stroke-width="11" stroke-linecap="round" opacity="0.45">${paths}</g>
      <g fill="none" stroke="#6E1118" stroke-width="9.5" stroke-linecap="round">${paths}</g>
      <g fill="none" stroke="#DF2935" stroke-width="6.0" stroke-linecap="round">${paths}</g>
      <g fill="none" stroke="#FF858D" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="10 8" opacity="0.88">${paths}</g>
      <g filter="url(#rope-flow-blur)" style="mix-blend-mode:screen">${flowWings}</g>
      <g style="mix-blend-mode:screen">${flowCores}</g>
      ${tacks}
    </g>`;
  }

  function drawKitchenTriviaSticker(x, y, dt, t) {
    if (dt < 0) return '';
    const u = clamp01(dt / 0.24);
    const pop = easeOutBack(u);
    const op = clamp01(dt / 0.08);
    const spd = (u > 0.01 && u < 0.94) ? Math.pow(1 - u, 1.75) : 0;
    const pulse = 1 + 0.025 * Math.sin(t * 7.5);
    const card = `<g transform="translate(${(x + 239).toFixed(1)},${(y + 79).toFixed(1)}) rotate(-1.6) scale(${(pop * pulse).toFixed(4)}) translate(-239,-79)" opacity="${op.toFixed(3)}">
      <rect x="8" y="9" width="478" height="158" rx="14" fill="#141218" opacity="0.92" />
      <rect x="0" y="0" width="478" height="158" rx="14" fill="#FFFDF5" stroke="#141218" stroke-width="5.5" />
      <rect x="10" y="9" width="458" height="34" rx="7" fill="#2A4D59" />
      <text x="239" y="32" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="18.5" fill="#F4C44E" letter-spacing="0.8">★ 厨房冷知识 · 沿用至今 110+ 年</text>
      <text x="239" y="84" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="25.5" fill="#141218">直到今天，你家 <tspan fill="#D64045" font-size="34">90%</tspan> 不锈钢餐刀</text>
      <text x="239" y="132" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="25.5" fill="#141218">仍是当年这套 <tspan fill="#2A4D59" font-size="33">13% 铬</tspan> 配方！</text>
      ${comicStar4(462, 16, 15, '#F4C44E', t * 120, 2.2)}
    </g>`;
    return mbDir('tt_trivia90', 12 * spd, 8 * spd, card, 16, 16);
  }

  /* ---------- L0: 画室实景桌面（台灯 + 墙上手稿 + 笔筒文具 + 办公椅 + 局部木纹混合） ---------- */
  function drawTabletopBase(t) {
    const studioBg = window.STUDIO_DESK_READY
      ? `<image href="assets/panels/studio_desk_hd.jpg" xlink:href="assets/panels/studio_desk_hd.jpg" x="0" y="0" width="${WORLD_W}" height="${WORLD_H}" preserveAspectRatio="xMidYMid slice" />`
      : `<rect x="0" y="0" width="${WORLD_W}" height="${WORLD_H}" fill="#14181E" />`;

    const woodBlend = window.TABLETOP_WOOD_READY
      ? `<defs><pattern id="wood-tile-pat" width="900" height="672" patternUnits="userSpaceOnUse"><image href="assets/panels/tabletop_wood_4k.jpg" xlink:href="assets/panels/tabletop_wood_4k.jpg" x="0" y="0" width="900" height="672" preserveAspectRatio="xMidYMid slice" /></pattern></defs><g clip-path="url(#desk-wood-clip)" opacity="0.18" style="mix-blend-mode:soft-light"><rect x="0" y="1135" width="${WORLD_W}" height="2640" fill="url(#wood-tile-pat)" /></g>`
      : '';

    const prop = (name, x, y, w, h, rot) => `<g transform="translate(${x},${y}) rotate(${rot})">
      <rect x="${(-w * 0.42 + 6).toFixed(1)}" y="${(-h * 0.42 + 8).toFixed(1)}" width="${(w * 0.84).toFixed(1)}" height="${(h * 0.84).toFixed(1)}" rx="12" fill="#0B0908" opacity="0.34" />
      <image href="assets/panels/${name}.webp" xlink:href="assets/panels/${name}.webp" x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" />
    </g>`;

    const plaque = `<g transform="translate(1800,1245) rotate(-1.0) scale(0.70) translate(-380,-46)">
      <rect x="8" y="10" width="760" height="92" rx="10" fill="#0B0908" opacity="0.72" />
      <rect x="0" y="0" width="760" height="92" rx="10" fill="#2A4D59" stroke="#141218" stroke-width="6" />
      <rect x="10" y="10" width="740" height="72" rx="6" fill="none" stroke="#F4C44E" stroke-width="2.2" stroke-dasharray="10 6" opacity="0.65" />
      <circle cx="24" cy="46" r="7" fill="#F4C44E" stroke="#141218" stroke-width="2.5" />
      <circle cx="736" cy="46" r="7" fill="#F4C44E" stroke="#141218" stroke-width="2.5" />
      <rect x="46" y="21" width="144" height="50" rx="6" fill="#D64045" stroke="#141218" stroke-width="3.5" />
      <text x="118" y="54" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="23" fill="#FFFDF5">CASE #12</text>
      <text x="210" y="57" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="36" fill="#F4C44E" stroke="#141218" stroke-width="5.5" paint-order="stroke">炼枪管意外炼出不锈钢 · 1913</text>
    </g>`;

    return `<g>
      <rect x="-800" y="-800" width="${WORLD_W + 1600}" height="${WORLD_H + 1600}" fill="#0D1014" />
      ${studioBg}
      ${woodBlend}
      <circle cx="1800" cy="2350" r="1400" fill="url(#soft-lamp-glow)" opacity="0.18" />
      ${drawDetectiveBoardUnderlay()}
      ${plaque}
      ${prop('prop_compass',   620, 1620, 160, 130, -18)}
      ${prop('prop_ruler',    3060, 1520, 175, 140,  16)}
      ${prop('prop_magnifier',3120, 3480, 165, 135, -14)}
      ${prop('prop_ink',       620, 3560, 145, 120,  12)}
    </g>`;
  }

  /* ---------- 开篇台灯柔光锥 + 体积光束 + 浮尘光斑 ---------- */
  function renderStudioLampLight(t, zoom) {
    if (window.SOFT_GLOW_ENABLED === false) return '';
    const zFade = lerp(1.0, 0.28, clamp01((zoom - 0.50) / 1.00));
    const pulse = 0.92 + 0.08 * Math.sin(t * 1.9);
    const baseOp = zFade * pulse;
    if (baseOp <= 0.02) return '';

    const rays = [
      [1620, 760, 120,  620, 3580, 440, 0.18],
      [1690, 760, 130, 1220, 3660, 480, 0.22],
      [1760, 760, 150, 1840, 3680, 560, 0.24],
      [1820, 760, 130, 2460, 3620, 460, 0.20],
      [1880, 760, 110, 3020, 3500, 410, 0.16]
    ];
    let defs = `<linearGradient id="lamp-cone-grad" x1="1760" y1="740" x2="1760" y2="3680" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFCE6" stop-opacity="0.46" />
      <stop offset="28%" stop-color="#FFE89C" stop-opacity="0.28" />
      <stop offset="72%" stop-color="#F4C44E" stop-opacity="0.11" />
      <stop offset="100%" stop-color="#F4C44E" stop-opacity="0" />
    </linearGradient>`;

    let polys = '';
    rays.forEach(([x0, y0, w0, x1, y1, w1, op], i) => {
      const gid = `slamp_ray_${i}`;
      const sway = Math.sin(t * 0.85 + i * 1.4) * 26;
      defs += `<linearGradient id="${gid}" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFBE4" stop-opacity="${(op * 1.35).toFixed(3)}" />
        <stop offset="50%" stop-color="#FFE488" stop-opacity="${(op * 0.72).toFixed(3)}" />
        <stop offset="100%" stop-color="#F4C44E" stop-opacity="0" />
      </linearGradient>`;
      polys += `<polygon points="${(x0 - w0 / 2).toFixed(1)},${y0} ${(x0 + w0 / 2).toFixed(1)},${y0} ${(x1 + w1 / 2 + sway).toFixed(1)},${y1} ${(x1 - w1 / 2 + sway).toFixed(1)},${y1}" fill="url(#${gid})" />`;
    });

    let motes = '';
    for (let i = 0; i < 32; i++) {
      const frac = ((i * 0.618 + t * (0.018 + (i % 4) * 0.006)) % 1.0);
      const my = 960 + frac * 2450;
      const spread = 240 + frac * 1120;
      const mx = 1760 + Math.sin(i * 2.37 + t * 0.45) * spread * 0.85;
      const r = 3.5 + (i % 4) * 2.2;
      const mop = (0.28 + 0.44 * Math.abs(Math.sin(t * 2.1 + i * 1.1))) * (1 - frac * 0.55);
      motes += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="${r.toFixed(1)}" fill="#FFFCE6" opacity="${mop.toFixed(2)}" />`;
    }

    return `<defs>${defs}</defs>
      <g opacity="${baseOp.toFixed(3)}" style="mix-blend-mode:screen" pointer-events="none">
        <polygon points="1540,760 1940,760 3260,3650 340,3650" fill="url(#lamp-cone-grad)" filter="url(#lamp-cone-blur)" />
        <g filter="url(#lamp-cone-blur)">${polys}</g>
        ${motes}
      </g>`;
  }

  /* ---------- 卡内丁达尔体积光 + 终局 18 道旋转金色放射光芒（夹在背景与 Vision 前景之间） ---------- */
  function drawCardTyndallBeams(uid, px, py, iw, ih, beams, t, seed) {
    if (window.SOFT_GLOW_ENABLED === false) return '';
    let defs = '', polys = '', motes = '';
    beams.forEach((b, i) => {
      const gid = `tynd_${uid}_${i}`;
      const x0 = px + b[0] * iw, y0 = py + b[1] * ih, w0 = b[2] * iw;
      const x1 = px + b[3] * iw, y1 = py + b[4] * ih, w1 = b[5] * iw;
      const op = (b[6] || 0.32) * (0.90 + 0.10 * Math.sin(t * 1.8 + i * 1.1));
      const sway = Math.sin(t * 0.8 + i * 1.3) * 8;
      defs += `<linearGradient id="${gid}" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFBE0" stop-opacity="${(op * 1.25).toFixed(3)}" />
        <stop offset="48%" stop-color="#FFE68A" stop-opacity="${(op * 0.78).toFixed(3)}" />
        <stop offset="100%" stop-color="#F4C44E" stop-opacity="0" />
      </linearGradient>`;
      polys += `<polygon points="${(x0 - w0/2).toFixed(1)},${y0.toFixed(1)} ${(x0 + w0/2).toFixed(1)},${y0.toFixed(1)} ${(x1 + w1/2 + sway).toFixed(1)},${y1.toFixed(1)} ${(x1 - w1/2 + sway).toFixed(1)},${y1.toFixed(1)}" fill="url(#${gid})" />`;
    });
    for (let i = 0; i < 18; i++) {
      const mx = px + (((i * 173 + seed * 97 + Math.sin(t * 0.7 + i) * 18) % iw + iw) % iw);
      const my = py + (((i * 131 + seed * 53 - t * (14 + (i % 4) * 6)) % ih + ih) % ih);
      const mop = 0.30 + 0.45 * Math.abs(Math.sin(t * 2.2 + i));
      motes += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="${(1.8 + (i % 3) * 1.1).toFixed(1)}" fill="#FFFCE6" opacity="${mop.toFixed(2)}" />`;
    }
    return `<defs>${defs}</defs><g style="mix-blend-mode:screen" pointer-events="none"><g filter="url(#tyndall-soft)">${polys}</g>${motes}</g>`;
  }

  function drawCardFinaleSunburst(px, py, iw, ih, t) {
    if (window.SOFT_GLOW_ENABLED === false) return '';
    const ox = px + iw * 0.50, oy = py + ih * 0.44;
    const len = Math.max(iw, ih) * 0.95;
    const baseRot = t * 0.18;
    let rays = '', motes = '';
    for (let i = 0; i < 18; i++) {
      const a = baseRot + (i / 18) * Math.PI * 2;
      const spread = 0.075 + (i % 2) * 0.035;
      const op = 0.24 + 0.10 * Math.sin(t * 2.5 + i * 1.1);
      rays += `<polygon points="${ox.toFixed(1)},${oy.toFixed(1)} ${(ox + Math.cos(a - spread) * len).toFixed(1)},${(oy + Math.sin(a - spread) * len).toFixed(1)} ${(ox + Math.cos(a + spread) * len).toFixed(1)},${(oy + Math.sin(a + spread) * len).toFixed(1)}" fill="#FFE68A" opacity="${op.toFixed(3)}" />`;
    }
    for (let i = 0; i < 24; i++) {
      const mx = px + (((i * 193 + Math.sin(t * 0.8 + i) * 20) % iw + iw) % iw);
      const my = py + (((i * 107 - t * (16 + (i % 4) * 7)) % (ih * 0.68) + ih * 0.68) % (ih * 0.68));
      const mop = 0.35 + 0.45 * Math.abs(Math.sin(t * 2.6 + i));
      motes += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="${(2.0 + (i % 3) * 1.2).toFixed(1)}" fill="#FFFCE8" opacity="${mop.toFixed(2)}" />`;
    }
    return `<defs><radialGradient id="fin_sun_rad" cx="50%" cy="44%" r="60%"><stop offset="0%" stop-color="#FFFDE8" stop-opacity="0.72" /><stop offset="45%" stop-color="#FFE68A" stop-opacity="0.34" /><stop offset="100%" stop-color="#F4C44E" stop-opacity="0" /></radialGradient></defs>
      <g style="mix-blend-mode:screen" pointer-events="none">
        <circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="${(len * 0.65).toFixed(1)}" fill="url(#fin_sun_rad)" />
        <g filter="url(#tyndall-soft)">${rays}</g>
        ${motes}
      </g>`;
  }

  /* ---------- 按原图像素坐标系还原全部光效、抽帧火焰、蒸汽、破框与看板 ---------- */
  /* ---------- 32 张页卡全覆盖快速呼吸柔光（背光 + 前景不遮挡发光点） ---------- */
  function getCardGlowFx(card, t, px, py, iw, ih, imgW, imgH, mul) {
    if (window.SOFT_GLOW_ENABLED === false) return { backGlow: '', frontGlow: '' };
    const m = mul === undefined ? 1.0 : mul;
    const sc = Math.max(iw / imgW, ih / imgH);
    const ox = px + (iw - imgW * sc) / 2;
    const oy = card.ratio === '3:4' ? py : py + (ih - imgH * sc) / 2;
    const g = (fx, fy, fr, op, gid, spd) => drawFastGlow(imgW, imgH, fx, fy, fr, t, op * m, gid, spd);

    let bg = '', fg = '';
    switch (card.img) {
      case 'p0_a':
        bg = g(0.50, 0.80, 0.38, 0.70, 'glow-ember', 13.5);
        fg = g(0.50, 0.50, 0.32, 0.52, 'soft-lamp-glow', 14.5);
        break;
      case 'p0_b':
        bg = g(0.21, 0.62, 0.38, 0.72, 'glow-ember', 14.0);
        fg = g(0.36, 0.65, 0.20, 0.54, 'glow-ember', 15.5);
        break;
      case 'p1_a':
        bg = g(0.54, 0.68, 0.34, 0.66, 'glow-ember', 13.0);
        fg = g(0.38, 0.78, 0.22, 0.44, 'soft-lamp-glow', 11.5);
        break;
      case 'p1_b':
        bg = g(0.84, 0.48, 0.40, 0.74, 'glow-ember', 15.5);
        fg = g(0.62, 0.48, 0.24, 0.50, 'glow-red', 13.5);
        break;
      case 'p1_c':
        bg = g(0.32, 0.38, 0.38, 0.68, 'glow-ember', 14.5);
        fg = g(0.66, 0.62, 0.40, 0.62, 'glow-ember', 15.5);
        break;
      case 'p1_d':
        bg = g(0.24, 0.28, 0.36, 0.68, 'soft-lamp-glow', 12.0);
        fg = g(0.38, 0.48, 0.20, 0.48, 'glow-teal', 14.5);
        break;
      case 'p1_e':
        bg = g(0.15, 0.56, 0.36, 0.76, 'glow-ember', 14.0) + g(0.88, 0.64, 0.24, 0.56, 'glow-ember', 12.5);
        fg = g(0.36, 0.72, 0.36, 0.68, 'soft-lamp-glow', 15.5);
        break;
      case 'p1_f':
        bg = g(0.76, 0.12, 0.40, 0.64, 'soft-lamp-glow', 11.5);
        fg = g(0.56, 0.58, 0.28, 0.44, 'glow-teal', 13.5);
        break;
      case 'p2_a':
        fg = g(0.58, 0.68, 0.34, 0.72, 'glow-ember', 16.0) + g(0.76, 0.84, 0.30, 0.58, 'soft-lamp-glow', 14.5);
        break;
      case 'p2_b':
        bg = g(0.68, 0.36, 0.32, 0.64, 'glow-acid', 12.0);
        fg = g(0.56, 0.68, 0.38, 0.72, 'glow-acid', 14.0) + g(0.36, 0.32, 0.18, 0.48, 'soft-lamp-glow', 12.5);
        break;
      case 'p2_c':
        bg = g(0.18, 0.18, 0.38, 0.72, 'soft-lamp-glow', 12.5);
        fg = g(0.42, 0.72, 0.24, 0.54, 'glow-teal', 14.5);
        break;
      case 'p2_d':
        bg = g(0.50, 0.60, 0.42, 0.72, 'glow-acid', 14.0);
        fg = g(0.50, 0.50, 0.24, 0.48, 'glow-ember', 12.5);
        break;
      case 'p2_e':
        bg = g(0.52, 0.44, 0.40, 0.68, 'glow-teal', 14.5);
        fg = g(0.52, 0.38, 0.26, 0.60, 'soft-lamp-glow', 16.0);
        break;
      case 'p2_f':
        bg = g(0.50, 0.22, 0.34, 0.52, 'soft-lamp-glow', 11.5);
        fg = g(0.48, 0.78, 0.26, 0.56, 'glow-gold', 14.0) + g(0.80, 0.78, 0.22, 0.48, 'glow-gold', 13.0);
        break;
      case 'p2_g':
        bg = g(0.50, 0.56, 0.38, 0.56, 'soft-lamp-glow', 13.5);
        fg = g(0.76, 0.28, 0.28, 0.54, 'glow-gold', 14.5);
        break;
      case 'p2_h':
        bg = g(0.22, 0.08, 0.36, 0.64, 'soft-lamp-glow', 11.5);
        fg = g(0.56, 0.60, 0.34, 0.58, 'glow-teal', 14.5) + g(0.56, 0.60, 0.22, 0.54, 'soft-lamp-glow', 16.0);
        break;
      case 'p2_i':
        bg = g(0.50, 0.36, 0.44, 0.70, 'glow-gold', 14.0);
        fg = g(0.22, 0.54, 0.22, 0.52, 'glow-teal', 15.0);
        break;
      case 'p2_j':
        bg = g(0.74, 0.42, 0.36, 0.62, 'glow-teal', 13.5);
        fg = g(0.74, 0.42, 0.24, 0.54, 'soft-lamp-glow', 15.0);
        break;
      case 'p3_a':
        bg = g(0.94, 0.36, 0.30, 0.58, 'soft-lamp-glow', 12.0) + g(0.42, 0.46, 0.22, 0.42, 'soft-lamp-glow', 10.5);
        fg = g(0.68, 0.46, 0.15, 0.54, 'glow-ember', 16.0);
        break;
      case 'p3_b':
        bg = g(0.68, 0.58, 0.34, 0.68, 'glow-ember', 14.0) + g(0.58, 0.18, 0.26, 0.48, 'soft-lamp-glow', 11.0);
        break;
      case 'p3_c':
        bg = g(0.84, 0.56, 0.32, 0.66, 'glow-ember', 14.5);
        fg = g(0.64, 0.66, 0.20, 0.46, 'glow-teal', 13.5);
        break;
      case 'p3_d':
        bg = g(0.90, 0.34, 0.26, 0.56, 'soft-lamp-glow', 12.5) + g(0.10, 0.42, 0.22, 0.46, 'glow-ember', 11.5);
        fg = g(0.60, 0.72, 0.30, 0.68, 'soft-lamp-glow', 14.5);
        break;
      case 'p3_e':
        bg = g(0.88, 0.20, 0.38, 0.58, 'soft-lamp-glow', 11.5);
        fg = g(0.52, 0.90, 0.26, 0.46, 'glow-teal', 14.0);
        break;
      case 'p3_f':
        bg = g(0.86, 0.16, 0.36, 0.56, 'soft-lamp-glow', 11.5);
        fg = g(0.48, 0.56, 0.34, 0.52, 'glow-gold', 14.0);
        break;
      case 'p3_g':
        bg = g(0.44, 0.54, 0.40, 0.66, 'soft-lamp-glow', 15.0);
        fg = g(0.32, 0.64, 0.28, 0.56, 'glow-teal', 16.0);
        break;
      case 'p3_h':
        bg = g(0.58, 0.16, 0.36, 0.64, 'glow-gold', 13.5);
        fg = g(0.46, 0.82, 0.28, 0.52, 'soft-lamp-glow', 14.5);
        break;
      case 'p3_i':
        bg = g(0.70, 0.52, 0.38, 0.56, 'soft-lamp-glow', 13.0);
        fg = g(0.19, 0.56, 0.20, 0.48, 'glow-teal', 14.5);
        break;
      case 'p4_a':
        bg = g(0.48, 0.12, 0.38, 0.56, 'soft-lamp-glow', 12.0);
        fg = g(0.45, 0.76, 0.28, 0.44, 'glow-red', 15.0);
        break;
      case 'p4_b':
        bg = g(0.58, 0.34, 0.44, 0.66, 'glow-ember', 13.0);
        fg = g(0.52, 0.68, 0.30, 0.54, 'soft-lamp-glow', 14.0);
        break;
      case 'p4_c':
        bg = g(0.62, 0.18, 0.40, 0.68, 'glow-gold', 12.5);
        fg = g(0.50, 0.68, 0.36, 0.62, 'soft-lamp-glow', 14.5);
        break;
      case 'p5_finale':
        bg = g(0.50, 0.42, 0.44, 0.70, 'glow-gold', 14.0);
        fg = g(0.24, 0.36, 0.22, 0.48, 'glow-teal', 15.5) + g(0.50, 0.86, 0.32, 0.52, 'soft-lamp-glow', 13.5);
        break;
    }
    const wrap = (s) => s ? `<g transform="translate(${ox.toFixed(2)},${oy.toFixed(2)}) scale(${sc.toFixed(5)})">${s}</g>` : '';
    return { backGlow: wrap(bg), frontGlow: wrap(fg) };
  }

  function getCardImageFx(card, lt, t, px, py, iw, ih, imgW, imgH) {
    const sc = Math.max(iw / imgW, ih / imgH);
    const ox = px + (iw - imgW * sc) / 2;
    const oy = card.ratio === '3:4' ? py : py + (ih - imgH * sc) / 2;
    let fx = '';
    switch (card.img) {
      case 'p0_a':
        fx = `${drawSoftLampGlow(1728, 2304, 0.50, 0.72, 0.28, lt, 0.52)}${drawImpactRing(864, 1580, (lt % 1.4), '#F4C44E', 420)}${drawRadialSparks(864, 1580, lt, 14, 540)}${drawGlassGlintSweep(240, 620, 1240, 1180, lt, 2.2)}${comicStar4(1410, 1120, 38, '#FFFDF5', lt * 120, 3.0)}`;
        break;
      case 'p0_b':
        fx = `${drawSoftLampGlow(2560, 1440, 0.78, 0.55, 0.28, lt, 0.56)}${drawEmberSparks(1350, 420, 1080, 920, lt, 11, 16, '#F49028')}`;
        break;
      case 'p1_a':
        fx = `${drawEmberSparks(120, 1180, 1480, 960, lt, 12, 16, '#F49028')}${drawSteamWisp(520, 740, 1.8, lt, '#DFC48D')}`;
        break;
      case 'p1_b':
        fx = `${drawSoftLampGlow(2560, 1440, 0.78, 0.44, 0.28, lt, 0.62)}${drawFlame(1980, 660, 2.2, lt)}${drawSpeedLinesAngle(120, 140, 2300, 1100, -10, lt, 16, '#F4C44E')}`;
        break;
      case 'p1_c':
        fx = `${drawEmberSparks(220, 260, 2100, 920, lt * 1.4, 13, 20, '#F49028')}${drawImpactRing(1280, 720, (lt % 1.1), '#D64045', 380)}`;
        break;
      case 'p1_d':
        fx = `${drawSoftLampGlow(2560, 1440, 0.25, 0.29, 0.28, lt, 0.62)}${comicStar4(920, 540, 36, '#80FFDB', lt * 135, 2.8)}${comicStar4(985, 625, 26, '#FFFDF5', -lt * 120, 2.2)}`;
        break;
      case 'p1_e':
        fx = `${drawSoftLampGlow(2560, 1440, 0.52, 0.68, 0.34, lt, 0.66)}${drawFlame(1260, 1180, 2.3, lt)}${drawFlame(1480, 1210, 1.8, lt + 0.2)}${drawSteamWisp(1360, 960, 1.7, lt, '#FFF2B2')}${drawEmberSparks(480, 180, 1680, 1140, lt * 1.4, 15, 22, '#F4C44E')}`;
        break;
      case 'p1_f':
        fx = `${drawGlassGlintSweep(160, 420, 1420, 1480, lt, 2.0)}${drawDustMotes(200, 200, 1340, 1780, lt, 16, 18, '#FFF6C4')}${comicStar4(860, 1280, 40, '#FFFDF5', lt * 130, 2.8)}`;
        break;
      case 'p2_a':
        fx = `${drawEmberSparks(480, 1120, 1180, 960, lt * 1.5, 21, 22, '#F4C44E')}`;
        break;
      case 'p2_b':
        fx = `${drawSteamWisp(1152, 920, 1.6, lt, '#C5E86C')}${drawAcidBubbles(620, 760, 1060, 620, lt, 10)}`;
        break;
      case 'p2_c':
        fx = `${drawSoftLampGlow(2304, 1728, 0.21, 0.19, 0.32, lt, 0.66)}${comicStar4(950, 1310, 34, '#80FFDB', lt * 140, 2.4)}${drawDustMotes(220, 220, 1860, 1280, lt, 22, 12, '#FFF6C4')}`;
        break;
      case 'p2_d':
        fx = `${drawAcidBubbles(280, 320, 2000, 920, lt, 18)}${drawSteamWisp(1280, 720, 1.9, lt, '#C5E86C')}`;
        break;
      case 'p2_e':
        fx = `${drawSoftLampGlow(2560, 1440, 0.50, 0.48, 0.34, lt, 0.54)}${drawImpactRing(1280, 720, lt - 0.05, '#80FFDB', 520)}${drawRadialSparks(1280, 720, lt, 14, 620)}${drawGlassGlintSweep(320, 180, 1920, 1080, lt, 1.9)}`;
        break;
      case 'p2_f':
        fx = `${drawSoftLampGlow(2560, 1440, 0.72, 0.65, 0.24, lt, 0.48)}${comicStar4(1680, 980, 38, '#F4C44E', lt * 135, 2.8)}`;
        break;
      case 'p2_g':
        fx = `${drawGlassGlintSweep(220, 180, 2120, 1080, lt, 1.8)}${comicStar4(1040, 580, 42, '#FFFDF5', lt * 140, 3.0)}${comicStar4(1620, 860, 36, '#F4C44E', -lt * 125, 2.6)}`;
        break;
      case 'p2_h':
        fx = `${drawSoftLampGlow(1728, 2304, 0.50, 0.56, 0.28, lt, 0.56)}${drawDustMotes(220, 180, 1280, 1860, lt, 28, 18, '#FFF6C4')}${comicStar4(864, 1240, 46, '#FFFDF5', lt * 135, 3.0)}${comicStar4(1040, 1120, 34, '#80FFDB', -lt * 120, 2.6)}`;
        break;
      case 'p2_i':
        fx = `${drawSoftLampGlow(2560, 1440, 0.50, 0.35, 0.30, lt, 0.52)}${comicStar4(1880, 520, 38, '#F4C44E', lt * 130, 2.8)}`;
        break;
      case 'p2_j':
        fx = `${drawGlassGlintSweep(1260, 180, 1180, 1080, lt, 1.8)}${comicStar4(1920, 580, 42, '#FFFDF5', lt * 140, 3.0)}`;
        break;
      case 'p3_a':
        fx = `${drawSoftLampGlow(2560, 1440, 0.40, 0.50, 0.22, lt, 0.56)}${drawSoftLampGlow(2560, 1440, 0.98, 0.36, 0.24, lt, 0.56)}${drawSteamWisp(1705, 510, 1.6, lt, '#DFD3B8')}`;
        break;
      case 'p3_b':
        fx = `${drawDustMotes(220, 180, 2100, 1080, lt, 31, 14, '#E8DAC0')}`;
        break;
      case 'p3_c':
        fx = `${drawEmberSparks(180, 480, 2160, 860, lt, 32, 16, '#F49028')}`;
        break;
      case 'p3_d':
        fx = `${drawSoftLampGlow(2560, 1440, 0.78, 0.24, 0.28, lt, 0.62)}${drawDustMotes(220, 180, 2100, 1080, lt, 33, 14, '#FFF6C4')}`;
        break;
      case 'p3_f':
        fx = `${drawGlassGlintSweep(220, 180, 1860, 1280, lt, 1.9)}${comicStar4(1240, 620, 38, '#FFFDF5', lt * 135, 2.8)}`;
        break;
      case 'p3_g':
        fx = `${drawSoftLampGlow(2304, 1728, 0.50, 0.50, 0.34, lt, 0.54)}${drawImpactRing(1152, 864, lt - 0.05, '#F4C44E', 460)}${drawRadialSparks(1152, 864, lt, 12, 540)}`;
        break;
      case 'p3_h':
        fx = `${drawEmberSparks(180, 180, 2200, 1080, lt, 38, 18, '#F4C44E')}`;
        break;
      case 'p3_i': {
        const oldIn = easeOutCubic(clamp01(lt / 0.22));
        const slash1 = easeOutCubic(clamp01((lt - 0.26) / 0.20));
        const slash2 = easeOutCubic(clamp01((lt - 0.42) / 0.20));
        const ribIn = easeOutBack(clamp01((lt - 0.56) / 0.22));
        const stampDt = lt - 0.70;
        const stampPop = stampDt > 0 ? easeOutBack(clamp01(stampDt / 0.26)) : 0;
        const stampSlam = stampDt > 0 ? lerp(1.52, 1.0, easeOutCubic(clamp01(stampDt / 0.18))) : 1.52;
        const stampOp = clamp01(stampDt / 0.06);
        const stampPulse = stampDt > 0.28 ? (1 + 0.018 * Math.sin((stampDt - 0.28) * 7.5)) : 1;
        fx = `<g transform="translate(1774,762) rotate(-1.2) skewX(-3.6)">
          <rect x="-392" y="-448" width="784" height="896" rx="10" fill="none" stroke="#2A4D59" stroke-width="7" opacity="${(0.42 * oldIn).toFixed(2)}" />
          <rect x="-374" y="-430" width="748" height="860" rx="6" fill="none" stroke="#8C7A5B" stroke-width="3" stroke-dasharray="16 10" opacity="${(0.55 * oldIn).toFixed(2)}" />
          <g opacity="${oldIn.toFixed(2)}"><text x="0" y="-348" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="40" fill="#2A4D59" letter-spacing="6" opacity="0.88">★ 新品正式定名 ★</text></g>
          <g transform="translate(0,-188)" opacity="${oldIn.toFixed(2)}">
            <text x="0" y="34" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="162" fill="#5D564C" letter-spacing="18" opacity="${(1 - slash1 * 0.38).toFixed(2)}">无锈钢</text>
            ${slash1 > 0.01 ? `<line x1="-290" y1="-88" x2="${lerp(-290, 290, slash1).toFixed(1)}" y2="${lerp(-88, 72, slash1).toFixed(1)}" stroke="#D64045" stroke-width="26" stroke-linecap="round" opacity="0.92" />` : ''}
            ${slash2 > 0.01 ? `<line x1="290" y1="-92" x2="${lerp(290, -290, slash2).toFixed(1)}" y2="${lerp(-92, 76, slash2).toFixed(1)}" stroke="#D64045" stroke-width="26" stroke-linecap="round" opacity="0.92" />` : ''}
          </g>
          ${ribIn > 0.01 ? `<g transform="translate(0,-20) scale(${ribIn.toFixed(4)})"><rect x="-250" y="-34" width="500" height="68" rx="10" fill="#2A4D59" stroke="#141218" stroke-width="6" /><text x="0" y="14" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="38" fill="#F4C44E" letter-spacing="4">▼ 拍板更名为 ▼</text></g>` : ''}
          ${stampOp > 0.01 ? mbDir('tt_s3i_st', 11 * Math.pow(1 - clamp01(stampDt / 0.18), 1.8), 11 * Math.pow(1 - clamp01(stampDt / 0.18), 1.8), `<g transform="translate(0,222) rotate(-2.8) scale(${(stampPop * stampSlam * stampPulse).toFixed(4)})" opacity="${stampOp.toFixed(3)}">
            <rect x="-356" y="-134" width="712" height="268" rx="18" fill="#141218" transform="translate(12,12)" opacity="0.82" />
            <rect x="-356" y="-134" width="712" height="268" rx="18" fill="#D64045" stroke="#141218" stroke-width="11" />
            <rect x="-338" y="-116" width="676" height="232" rx="11" fill="none" stroke="#F4C44E" stroke-width="5" stroke-dasharray="18 10" />
            <text x="8" y="68" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="202" fill="#141218" stroke="#141218" stroke-width="24" paint-order="stroke" letter-spacing="14">不锈钢</text>
            <text x="0" y="60" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="202" fill="#FFE68A" stroke="#141218" stroke-width="14" paint-order="stroke" letter-spacing="14">不锈钢</text>
            ${comicStar4(-335, -112, 34, '#F4C44E', lt * 130, 3.2)}
            ${comicStar4(338, 108, 36, '#FFFDF5', -lt * 120, 3.2)}
          </g>`, 18, 18) : ''}
          ${stampDt > 0 ? drawImpactRing(0, 222, stampDt, '#F4C44E', 420) : ''}
          <text x="0" y="405" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="30" fill="#2A4D59" letter-spacing="5" opacity="${(0.75 * stampOp).toFixed(2)}">STAINLESS STEEL · 1913</text>
        </g>`;
        break;
      }
      case 'p4_a':
        fx = `${drawImpactRing(1150, 1110, lt - 0.15, '#D64045', 420)}${drawImpactRing(1150, 1110, lt - 0.28, '#F4C44E', 280)}`;
        break;
      case 'p4_b':
        fx = `${drawSoftLampGlow(2560, 1440, 0.28, 0.30, 0.30, lt, 0.56)}${drawDustMotes(220, 180, 2100, 1080, lt, 42, 14, '#FFF6C4')}`;
        break;
      case 'p4_c':
        fx = `${drawSoftLampGlow(1728, 2304, 0.50, 0.52, 0.36, lt, 0.52)}${drawGlassGlintSweep(160, 320, 1420, 1680, lt, 1.9)}${comicStar4(580, 1280, 42, '#FFFDF5', lt * 130, 3.0)}${comicStar4(1180, 1420, 38, '#F4C44E', -lt * 120, 2.8)}`;
        break;
      case 'p5_finale':
        fx = `${drawEmberSparks(120, 120, 1480, 460, lt, 99, 14, '#F4C44E')}`;
        break;
    }
    if (!fx) return '';
    return `<g transform="translate(${ox.toFixed(2)},${oy.toFixed(2)}) scale(${sc.toFixed(5)})">${fx}</g>`;
  }

  /* ---------- 计算任意时刻 t 的平稳两级变速摄像机位姿（去掉眼晕正弦摇摆） ---------- */
  function getCameraPoseAt(ts, cards, timeline) {
    if (window.TABLETOP_OVERVIEW) {
      return { cx: 1800, cy: 2400, zoom: 0.30, rot: 0, isMoving: false, isFlying: false, activeIdx: 0 };
    }
    const t = Math.max(0, Math.min(timeline.totalDuration, ts));
    const holdDur = 0.30;
    const diveDur = 0.55;
    const introEnd = holdDur + diveDur;

    if (t < holdDur) {
      const u = easeInOutCubic(clamp01(t / holdDur));
      return {
        cx: 1800,
        cy: lerp(2400, 2340, u),
        zoom: lerp(0.295, 0.315, u),
        rot: 0,
        isMoving: false,
        isFlying: false,
        activeIdx: 0
      };
    }

    if (t < introEnd) {
      const e = easeInOutCubic(clamp01((t - holdDur) / diveDur));
      const c0 = cards[0], sp0 = CARD_SPEC[c0.ratio];
      const z = Math.exp(Math.log(0.315) * (1 - e) + Math.log(sp0.zoom) * e);
      return { cx: lerp(1800, c0.cx, e), cy: lerp(2340, c0.cy, e), zoom: z, rot: lerp(0, c0.rot, e), isMoving: true, isFlying: true, activeIdx: 0 };
    }

    let idx = 0;
    for (let i = 0; i < cards.length; i++) {
      if (t >= cards[i].tStart) idx = i;
      else break;
    }

    const computeDwellPose = (cIdx, atT) => {
      const c = cards[cIdx], sp = CARD_SPEC[c.ratio];
      const cTrans = cIdx > 0 ? (c.fly ? 0.64 : 0.26) : 0;
      const dC = atT - c.tStart;
      const bEnv = cIdx === 0
        ? clamp01((atT - introEnd) / 0.38)
        : clamp01((dC - cTrans) / 0.30);
      let x = c.cx, y = c.cy, z = sp.zoom, r = c.rot;
      if (bEnv > 0.001) {
        const lt = Math.max(0, cIdx === 0 ? (atT - introEnd) : dC);
        const pPush = 1 - Math.pow(1 - clamp01(lt / 3.6), 1.6);
        x += (Math.sin(atT * 1.85 + cIdx * 1.7) * 3.8 + Math.sin(atT * 3.15 + cIdx * 0.9) * 1.45) * bEnv;
        y += (Math.cos(atT * 1.60 + cIdx * 2.3) * 3.3 + Math.sin(atT * 2.75 + cIdx * 1.4) * 1.30) * bEnv;
        r += (Math.sin(atT * 1.50 + cIdx * 1.3) * 0.34 + Math.cos(atT * 2.55 + cIdx * 2.1) * 0.12) * bEnv;
        z *= 1 + (0.0110 * Math.sin(atT * 2.05 + cIdx * 1.1) * bEnv) + (0.036 * pPush * bEnv);
      }
      return { cx: x, cy: y, zoom: z, rot: r };
    };

    const cur = cards[idx], spCur = CARD_SPEC[cur.ratio];
    let cx = cur.cx, cy = cur.cy, zoom = spCur.zoom, rot = cur.rot;
    let isMoving = false, isFlying = false;

    if (idx > 0) {
      const transDur = cur.fly ? 0.64 : 0.26;
      const dt = t - cur.tStart;
      if (dt >= 0 && dt < transDur) {
        // 从上一张卡在 cur.tStart 时刻的实际呼吸末位起飞，彻底消除第 1 帧回弹顿挫
        const prevEnd = computeDwellPose(idx - 1, cur.tStart);
        const u = clamp01(dt / transDur);
        const e = easeInOutCubic(u);
        isMoving = true;
        cx = lerp(prevEnd.cx, cur.cx, e);
        cy = lerp(prevEnd.cy, cur.cy, e);
        rot = lerp(prevEnd.rot, cur.rot, e);
        if (cur.fly) {
          isFlying = true;
          const bell = Math.sin(u * Math.PI);
          const baseZ = Math.exp(Math.log(prevEnd.zoom) * (1 - e) + Math.log(spCur.zoom) * e);
          zoom = Math.exp(Math.log(baseZ) * (1 - bell * 0.90) + Math.log(0.75) * (bell * 0.90));
          rot += bell * 3.5;
        } else {
          zoom = lerp(prevEnd.zoom, spCur.zoom, e) * (1 - 0.06 * Math.sin(u * Math.PI));
        }
      }
    }

    // 驻留期整体画面加有机呼吸感轻晃（2.5D 前景与卡片同步晃动，仅做缓慢单向放大）
    if (!isMoving) {
      const dwell = computeDwellPose(idx, t);
      cx = dwell.cx; cy = dwell.cy; zoom = dwell.zoom; rot = dwell.rot;
    }

    const loopDur = 0.45;
    const loopStart = timeline.totalDuration - loopDur;
    if (t >= loopStart) {
      const uLoop = clamp01((t - loopStart) / loopDur);
      const e = easeInOutCubic(uLoop);
      const z = Math.exp(Math.log(zoom) * (1 - e) + Math.log(0.295) * e);
      return {
        cx: lerp(cx, 1800, e),
        cy: lerp(cy, 2400, e),
        zoom: z,
        rot: lerp(rot, 0, e),
        isMoving: uLoop > 0.004 && uLoop < 0.994,
        isFlying: uLoop > 0.004 && uLoop < 0.994,
        isLooping: true,
        uLoop,
        activeIdx: idx
      };
    }

    return { cx, cy, zoom, rot, isMoving, isFlying, isLooping: false, uLoop: 0, activeIdx: idx };
  }

  /* ---------- 单张手稿卡渲染（稳态 2.5D + 全量光效/丁达尔光 + 动态模糊 XXX+XXX=XXX） ---------- */
  function renderSingleCard(card, idx, t, activeIdx, isLod, timeline, exitInfo) {
    if (card.slam && !window.TABLETOP_OVERVIEW && t < card.tStart) return '';

    const sp = CARD_SPEC[card.ratio];
    const isActive = idx === activeIdx && !window.TABLETOP_OVERVIEW;
    const isExiting = !!(exitInfo && idx === exitInfo.prevIdx && exitInfo.exitAlpha > 0.01 && !window.TABLETOP_OVERVIEW);
    const isRead = t >= card.tStart && !isActive;
    const dt = Math.max(0, t - card.tStart);

    let slamScale = 1, slamDx = 0, slamDy = 0, slamBlur = 0, slamSh = 14;
    let slamDust = '';
    if (card.slam && !window.TABLETOP_OVERVIEW && dt < 0.35) {
      const u = clamp01(dt / 0.22);
      const e = easeOutCubic(u);
      slamScale = lerp(1.58, 1.0, e);
      slamDx = lerp(42, 0, e);
      slamDy = lerp(-76, 0, e);
      slamSh = lerp(52, 14, e);
      slamBlur = u < 0.94 ? 14 * Math.pow(1 - u, 1.7) : 0;
      if (dt > 0.14 && dt < 0.45) {
        slamDust = drawImpactRing(card.cx, card.cy, dt - 0.14, '#F4C44E', Math.max(sp.cw, sp.ch) * 0.65);
      }
    }

    const px = 24, py = 24;
    const iw = sp.iw, ih = sp.ih;
    const align = card.ratio === '3:4' ? 'xMidYMin slice' : 'xMidYMid slice';

    const loopDurSc = 0.45;
    const loopStartSc = timeline ? (timeline.totalDuration - loopDurSc) : 9999;
    const uLoopSc = t >= loopStartSc ? clamp01((t - loopStartSc) / loopDurSc) : 0;
    const introBright = window.TABLETOP_OVERVIEW
      ? 1.0
      : Math.max(1 - easeInOutCubic(clamp01((t - 0.52) / 0.38)), easeInOutCubic(uLoopSc));
    const finaleLoopOp = card.id === 's5_finale' && uLoopSc > 0.01 ? (1 - smoothstep(0.12, 0.68, uLoopSc)) : 1.0;
    if (finaleLoopOp <= 0.01) return '';
    const lodTape = `<rect x="${(sp.cw / 2 - 64).toFixed(1)}" y="-14" width="128" height="28" rx="3" fill="#E8D8B0" fill-opacity="0.82" stroke="#141218" stroke-width="2.5" />${drawRedPushpin(sp.cw / 2, -2, 1.15)}`;
    if (isLod) {
      const baseCardOp = (window.TABLETOP_OVERVIEW || isRead || isActive) ? 0.96 : 0.65;
      const cardOpacity = lerp(baseCardOp, 1.0, introBright) * finaleLoopOp;
      const simpleImg = card.ratio === 'form'
        ? `<rect x="${px}" y="${py}" width="${iw}" height="${ih}" fill="#EADCBF" stroke="#141218" stroke-width="5" />
           <text x="${sp.cw / 2}" y="${sp.ch / 2}" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="54" fill="#141218">XXX + XXX = 不锈钢</text>`
        : `<image href="${src(card.img)}" xlink:href="${src(card.img)}" x="${px}" y="${py}" width="${iw}" height="${ih}" preserveAspectRatio="${align}" />
           <rect x="${px}" y="${py}" width="${iw}" height="${ih}" fill="none" stroke="#141218" stroke-width="5" />`;
      return `<g transform="translate(${card.cx},${card.cy}) rotate(${card.rot}) scale(${CARD_WORLD_SCALE}) translate(${-sp.cw / 2},${-sp.ch / 2})" opacity="${cardOpacity.toFixed(3)}">
        <rect x="12" y="14" width="${sp.cw}" height="${sp.ch}" rx="8" fill="#0B0908" opacity="0.65" />
        <rect x="0" y="0" width="${sp.cw}" height="${sp.ch}" rx="8" fill="#F4EBDC" stroke="#141218" stroke-width="6" />
        ${simpleImg}
        ${lodTape}
        <rect x="${px}" y="${sp.ch - 56}" width="108" height="36" rx="5" fill="#2A4D59" stroke="#141218" stroke-width="2.5" />
        <text x="${px + 54}" y="${sp.ch - 31}" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="18" fill="#FFFDF5">${card.fig}</text>
        <text x="${px + 124}" y="${sp.ch - 30}" font-family="'ComicHeavy',sans-serif" font-size="23" fill="#141218">${esc(card.label)}</text>
      </g>`;
    }

    const wake = isActive ? easeOutCubic(clamp01(dt / 0.18)) : 0;
    const baseImgOp = isActive ? lerp(0.62, 1.0, wake) : (isRead ? 0.92 : 0.56);
    const baseDimOp = isActive ? lerp(0.28, 0.0, wake) : (isRead ? 0.06 : 0.30);
    const imgOpacity = lerp(baseImgOp, 1.0, introBright);
    const dimOp = lerp(baseDimOp, 0.0, introBright);
    const lt = isActive ? dt : (isRead ? 2.0 : 0.0);

    let artInner = '';
    let breakOverlay = '';

    if (card.ratio === 'form') {
      // 经典 XXX + XXX = XXX 竖向三层卡片 + 居中圆形 + / = 徽章 + 显著动态模糊！
      const flt = lt;
      const t1 = easeOutBack(clamp01((flt - 0.08) / 0.26));
      const t2 = easeOutBack(clamp01((flt - 1.15) / 0.26));
      const t3 = easeOutBack(clamp01((flt - 2.25) / 0.26));

      const drawTier = (y, imgN, tag, title, desc, bg, pop, hitDt, dir) => {
        if (pop <= 0.01) return '';
        const u = clamp01(hitDt / 0.24);
        const e = easeOutCubic(u);
        const spd = (u > 0.01 && u < 0.94) ? Math.pow(1 - u, 1.75) : 0;
        let dx = 0, dy = 0, bx = 0, by = 0;
        if (dir === 'left')       { dx = lerp(-240, 0, e); bx = 22 * spd; }
        else if (dir === 'right') { dx = lerp(240, 0, e);  bx = 22 * spd; }
        else                      { dy = lerp(160, 0, e);  by = 22 * spd; }
        const tierSvg = `<g transform="translate(${(px + iw / 2 + dx).toFixed(1)},${(py + y + 107 + dy).toFixed(1)}) scale(${pop.toFixed(4)}) translate(-420,-107)">
          <rect x="10" y="10" width="840" height="214" rx="22" fill="#141218" />
          <rect x="0" y="0" width="840" height="214" rx="22" fill="#FFFDF5" stroke="#141218" stroke-width="7" />
          <defs><clipPath id="tt_ft_${imgN}"><rect x="16" y="16" width="260" height="182" rx="14" /></clipPath></defs>
          <g clip-path="url(#tt_ft_${imgN})"><image href="${src(imgN)}" x="16" y="16" width="260" height="182" preserveAspectRatio="xMidYMid slice" /></g>
          <rect x="16" y="16" width="260" height="182" rx="14" fill="none" stroke="#141218" stroke-width="5" />
          <rect x="302" y="26" width="160" height="38" rx="8" fill="${bg}" stroke="#141218" stroke-width="3.5" />
          <text x="382" y="53" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="21" fill="#FFFDF5">${tag}</text>
          <text x="302" y="122" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="48" fill="#141218">${title}</text>
          <text x="302" y="174" font-family="'ComicBold',sans-serif" font-size="24" fill="#4E6B75">${desc}</text>
          ${comicStar4(818, 20, 18, bg, t * 110, 2.5)}
        </g>`;
        return mbDir(`ft_${imgN}`, bx, by, tierSvg, 28, 22) + drawImpactRing(px + iw / 2, py + y + 107, hitDt, bg, 260);
      };

      const drawBdg = (cy, sym, bg, pop, hitDt) => {
        if (pop <= 0.01) return '';
        const u = clamp01(hitDt / 0.20);
        const sb = (u > 0.01 && u < 0.94) ? 10 * Math.pow(1 - u, 1.8) : 0;
        const pulse = 1 + 0.05 * Math.sin(t * 9);
        const bSvg = `<g transform="translate(${px + iw / 2},${py + cy}) scale(${(pop * pulse).toFixed(4)})">
          <circle cx="5" cy="5" r="38" fill="#141218" />
          <circle cx="0" cy="0" r="38" fill="${bg}" stroke="#141218" stroke-width="6" />
          <text x="0" y="17" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="54" fill="#FFFDF5">${sym}</text>
        </g>`;
        return mbDir(`fb_${sym}`, sb, sb, bSvg, 16, 16);
      };

      const fGlow = window.SOFT_GLOW_ENABLED === false ? '' : `
        ${drawFastGlow(iw, ih, 0.50, 0.32, 0.24, t, t2 * 0.55, 'glow-red', 13.0)}
        ${drawFastGlow(iw, ih, 0.50, 0.65, 0.26, t, t3 * 0.62, 'glow-gold', 14.0)}
        ${drawFastGlow(iw, ih, 0.16, 0.16, 0.18, t, t1 * 0.42, 'soft-lamp-glow', 12.5)}
        ${drawFastGlow(iw, ih, 0.16, 0.49, 0.18, t, t2 * 0.44, 'glow-teal', 13.5)}
        ${drawFastGlow(iw, ih, 0.16, 0.82, 0.20, t, t3 * 0.50, 'soft-lamp-glow', 14.5)}
      `;
      artInner = `<rect x="${px}" y="${py}" width="${iw}" height="${ih}" rx="6" fill="#EADCBF" stroke="#141218" stroke-width="6" />
        <rect x="${px}" y="${py}" width="${iw}" height="${ih}" rx="6" fill="url(#dots-gold)" opacity="0.55" />
        ${fGlow}
        <g transform="translate(${(px + iw / 2).toFixed(1)},${(py + 28).toFixed(1)})">
          <rect x="-156" y="-17" width="312" height="32" rx="8" fill="#2A4D59" stroke="#141218" stroke-width="3.5" />
          <text x="0" y="5" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="17" fill="#F4C44E" letter-spacing="2">★ 意外发明因果链 ★</text>
        </g>
        ${drawTier(56,  'p5_a', 'STEP 01', '为战场炼枪管钢', '1913年谢菲尔德铁水加入13%金属铬', '#D64045', t1, flt - 0.08, 'left')}
        ${drawBdg(332, '+', '#D64045', t2, flt - 1.15)}
        ${drawTier(396, 'p2_e', 'STEP 02', '强酸泼上去零锈斑', '醋和柠檬汁久置数月依旧光亮如镜', '#F49028', t2, flt - 1.15, 'right')}
        ${drawBdg(672, '=', '#F4C44E', t3, flt - 2.25)}
        ${drawTier(736, 'p4_c', 'RESULT',  '不锈钢填满万家厨房', '餐刀英国大卖定名·成就世界钢都', '#2A4D59', t3, flt - 2.25, 'up')}`;
    } else {
      // 同步 2.5D：前景人物/主体与整卡呼吸晃动 100% 锁步，内部只做顺滑单向缓动放大
      const hasFg = window.FG_READY_SET && window.FG_READY_SET.has(card.img);
      const pHold = isActive ? (1 - Math.pow(1 - clamp01(lt / 3.8), 1.65)) : (isRead ? 1 : 0);
      const bgHref = card.layered === 'p0_a' && window.P0A_LAYERED_READY ? 'assets/panels/p0_a_bg.jpg'
        : (card.layered === 'p2_j' && window.P2J_LAYERED_READY ? 'assets/panels/p2_j_bg.jpg'
        : (card.layered === 'p4_c' && window.P4C_LAYERED_READY ? 'assets/panels/p4_c_bg.jpg' : src(card.img)));

      const bgZ = hasFg ? lerp(1.018, 1.042, pHold) : lerp(1.005, 1.052, pHold);
      const filt = (isActive && card.negFlash && isNegFlash(t, card.tStart + 0.04, 0.068)) ? ' filter="url(#filter-invert-flash)"' : '';

      const bgImg = `<g transform="translate(${(px + iw / 2).toFixed(1)},${(py + ih / 2).toFixed(1)}) scale(${bgZ.toFixed(4)}) translate(${-(px + iw / 2)},${-(py + ih / 2)})">
        <image href="${bgHref}" xlink:href="${bgHref}" x="${px}" y="${py}" width="${iw}" height="${ih}" preserveAspectRatio="${align}" />
      </g>`;

      const glowParts = getCardGlowFx(card, t, px, py, iw, ih, sp.imgW, sp.imgH, isActive ? 1.0 : 0.55);

      // 中层光效、抽帧火焰、看板 & 卡内丁达尔体积光（夹在背景与 Vision 前景人物之间！）
      let midFx = glowParts.backGlow;
      let topGlowFx = glowParts.frontGlow;
      if (isActive) {
        midFx += getCardImageFx(card, lt, t, px, py, iw, ih, sp.imgW, sp.imgH);
        if (card.img === 'p1_a') midFx += drawCardTyndallBeams('p1a', px, py, iw, ih, [[0.14,0,0.16,0.58,1,0.34,0.28]], t, 11);
        if (card.img === 'p1_f') midFx += drawCardTyndallBeams('p1f', px, py, iw, ih, [[0.14,0,0.16,0.68,1,0.34,0.30],[0.34,0,0.16,0.92,1,0.36,0.32]], t, 12);
        if (card.img === 'p2_c') midFx += drawCardTyndallBeams('p2c', px, py, iw, ih, [[0.12,0,0.18,0.65,1,0.38,0.28]], t, 23);
        if (card.img === 'p2_f') midFx += drawCardTyndallBeams('p2f', px, py, iw, ih, [[0.78,0,0.16,0.35,1,0.34,0.26]], t, 26);
        if (card.img === 'p2_h') midFx += drawCardTyndallBeams('p2h', px, py, iw, ih, [[0.18,0,0.16,0.68,0.96,0.36,0.34],[0.35,0,0.12,0.94,0.90,0.28,0.24]], t, 28);
        if (card.img === 'p3_d') midFx += drawCardTyndallBeams('p3d', px, py, iw, ih, [[0.74,0,0.16,0.48,1,0.36,0.28]], t, 34);
        if (card.img === 'p3_e') midFx += drawCardTyndallBeams('p3e', px, py, iw, ih, [[0.15,0,0.18,0.70,1,0.38,0.28]], t, 35);
        if (card.img === 'p4_a') midFx += drawCardTyndallBeams('p4a', px, py, iw, ih, [[0.46,0,0.22,0.52,1,0.44,0.34]], t, 41);
        if (card.img === 'p4_b') midFx += drawCardTyndallBeams('p4b', px, py, iw, ih, [[0.24,0.05,0.18,0.72,1,0.38,0.32],[0.42,0.08,0.15,0.92,1,0.32,0.25]], t, 42);
        if (card.img === 'p5_finale') midFx += drawCardFinaleSunburst(px, py, iw, ih, t);
      }

      let fgLayer = '';
      if (hasFg) {
        const fgZ = lerp(1.000, 1.096, pHold);
        const fgDy = lerp(0, -6.0, pHold);
        fgLayer = `<g transform="translate(${(px + iw / 2).toFixed(1)},${(py + ih / 2 + fgDy).toFixed(1)}) scale(${fgZ.toFixed(4)}) translate(${-(px + iw / 2)},${-(py + ih / 2)})" style="filter: drop-shadow(8px 10px 6px rgba(14,12,16,0.42));">
          <image href="assets/panels/fg_${card.img}.webp" xlink:href="assets/panels/fg_${card.img}.webp" x="${px}" y="${py}" width="${iw}" height="${ih}" preserveAspectRatio="${align}" />
        </g>`;
      }

      const clipId = `ttc_${card.id}`;
      artInner = `<defs><clipPath id="${clipId}"><rect x="${px}" y="${py}" width="${iw}" height="${ih}" rx="3" /></clipPath></defs>
        <g${filt} clip-path="url(#${clipId})">${bgImg}${midFx}${fgLayer}${topGlowFx}</g>
        <rect x="${px}" y="${py}" width="${iw}" height="${ih}" fill="url(#dots-ink-sm)" opacity="0.14" pointer-events="none" />
        <rect x="${px}" y="${py}" width="${iw}" height="${ih}" fill="none" stroke="#141218" stroke-width="5" />`;

      if (isActive || isExiting) {
        if (card.layered === 'p0_a' && window.P0A_LAYERED_READY) {
          const heroLt = Math.max(0, lt - 0.72);
          const hOp = clamp01(heroLt / 0.08);
          if (hOp > 0.01) {
            const xf = (ts) => {
              const pb = easeOutCubic(clamp01(ts / 0.46)), pd = 1 - Math.pow(1 - clamp01((ts - 0.46) / 3.2), 1.6);
              const sc = lerp(0.36, 0.78, pb) + lerp(0, 0.11, pd);
              return `translate(${(sp.cw / 2 + lerp(-90, 12, pb)).toFixed(1)},${(sp.ch * 0.50 + lerp(110, -8, pb)).toFixed(1)}) rotate(${lerp(-9, 1.2, pb).toFixed(2)}) scale(${sc.toFixed(4)})`;
            };
            const img = `<image href="assets/panels/p0_a_hero.png" xlink:href="assets/panels/p0_a_hero.png" x="-470" y="-626" width="940" height="1253" preserveAspectRatio="xMidYMid meet" />`;
            breakOverlay += `<g opacity="${hOp.toFixed(3)}" style="filter: drop-shadow(12px 18px 8px rgba(20,18,24,0.48));">${renderHeroBlur('v2_p0h', img, xf, heroLt, 0.46, 102, -118, 0)}</g>`;
          }
        }
        if (card.layered === 'p2_j' && window.P2J_LAYERED_READY) {
          const xf = (ts) => {
            const pb = easeOutCubic(clamp01(ts / 0.44)), pd = 1 - Math.pow(1 - clamp01((ts - 0.44) / 3.2), 1.6);
            const sc = lerp(0.46, 0.92, pb) + lerp(0, 0.10, pd);
            return `translate(${(sp.cw / 2 + lerp(70, 0, pb)).toFixed(1)},${(sp.ch * 0.48 + lerp(55, -8, pb)).toFixed(1)}) rotate(${lerp(-6, 1, pb).toFixed(2)}) scale(${sc.toFixed(4)})`;
          };
          const img = `<image href="assets/panels/p2_j_hero.png" xlink:href="assets/panels/p2_j_hero.png" x="-496" y="-279" width="992" height="558" preserveAspectRatio="xMidYMid meet" />`;
          breakOverlay += `<g style="filter: drop-shadow(12px 16px 7px rgba(20,18,24,0.46));">${renderHeroBlur('v2_p2jh', img, xf, lt, 0.44, -70, -63, 0)}</g>`;
        }
        if (card.layered === 'p4_c' && window.P4C_LAYERED_READY) {
          const xf = (ts) => {
            const pb = easeOutCubic(clamp01(ts / 0.44)), pd = 1 - Math.pow(1 - clamp01((ts - 0.44) / 3.2), 1.6);
            const sc = lerp(0.40, 0.78, pb) + lerp(0, 0.10, pd);
            return `translate(${(sp.cw / 2 + lerp(-75, 6, pb)).toFixed(1)},${(sp.ch * 0.50 + lerp(90, -6, pb)).toFixed(1)}) rotate(${lerp(-7, 1, pb).toFixed(2)}) scale(${sc.toFixed(4)})`;
          };
          const img = `<image href="assets/panels/p4_c_hero.png" xlink:href="assets/panels/p4_c_hero.png" x="-470" y="-626" width="940" height="1253" preserveAspectRatio="xMidYMid meet" />`;
          breakOverlay += `<g style="filter: drop-shadow(12px 18px 8px rgba(20,18,24,0.46));">${renderHeroBlur('v2_p4ch', img, xf, lt, 0.44, 81, -96, 0)}</g>`;
        }
        // 原画关键物体前冲破框层（p2_e 13% 铬钢块 & p3_g 首把不锈餐刀）
        if (card.img === 'p2_e') {
          breakOverlay += drawCutoutPropLayer('tt_p2e_cut', src('p2_e'), px, py, iw, ih, 2560, 1440, 'xMidYMid slice', 0, 0, 1.02,
            1280, 740, 640, 470, -6, lt, { maxScale: 1.15, lungeY: -14, floatAmp: -8, shadowX: 20, shadowY: 26, shadowOp: 0.46, glowColor: '#80FFDB', glint: true });
        }
        if (card.img === 'p3_g') {
          breakOverlay += drawCutoutPropLayer('tt_p3g_cut', src('p3_g'), px, py, iw, ih, 2304, 1728, 'xMidYMid slice', 0, 0, 1.02,
            1152, 864, 780, 420, -24, lt, { maxScale: 1.16, lungeX: -14, lungeY: -14, floatAmp: -8, shadowX: 20, shadowY: 26, shadowOp: 0.48, glowColor: '#FFFDF5', glint: true });
        }
        if (card.img === 'p0_a') breakOverlay += captionBox(44, 46, '★ 家家户户厨房标配', { w: 300, h: 46, fs: 21, bg: '#2A4D59', fg: '#F4C44E', rot: -1.5, dt: lt - 0.82 });
        if (card.img === 'p0_b') breakOverlay += drawSampleTagBadge(42, 40, 'ORIGIN · 意外起源', '竟源自枪管钢材!', '#D64045', lt - 0.08, t);
        if (card.img === 'p1_a') breakOverlay += drawFlipYearPlaque(152, 108, 1908, 1913, lt - 0.08, t) + drawSampleTagBadge(sp.cw - 258, 42, 'SHEFFIELD · 军工', '高强度枪管任务', '#2A4D59', lt - 0.18, t);
        if (card.img === 'p1_b') breakOverlay += drawHeatGauge(sp.cw - 92, 92, lt - 0.08, t) + captionBox(44, 44, '连续射击 · 枪管高温过热!', { w: 350, h: 44, fs: 20, bg: '#D64045', fg: '#FFFDF5', rot: -1.2, dt: lt - 0.10 });
        if (card.img === 'p1_c') breakOverlay += drawHeatGauge(sp.cw - 92, 92, lt - 0.08, t) + comicBurstCallout(180, sp.ch - 130, '高温磨损!!', lt - 0.12, t, { bg: '#D64045', fg: '#FFFDF5', fs: 30, rot: -5 });
        if (card.img === 'p1_d') breakOverlay += drawChromiumElementCard(sp.cw - 102, 106, lt - 0.08, t) + captionBox(44, 44, '金属铬 · 熔点极高!', { w: 280, h: 44, fs: 20, bg: '#F4C44E', fg: '#141218', rot: -1.2, dt: lt - 0.10 });
        if (card.img === 'p1_e') breakOverlay += drawAlloyMixMeter(sp.cw - 234, 40, lt - 0.08, t) + captionBox(44, 44, '铁水加铬 · 高温熔炼', { w: 280, h: 44, fs: 20, bg: '#F49028', fg: '#141218', rot: -1.2, dt: lt - 0.10 });
        if (card.img === 'p1_f') breakOverlay += drawSampleTagBadge(42, 42, 'BATCH · 合金样品', 'Cr 6%~16% 阵列', '#2A4D59', lt - 0.08, t) + drawAlloyMixMeter(sp.cw - 234, 42, lt - 0.16, t);
        if (card.img === 'p2_a') breakOverlay += drawSampleTagBadge(42, 42, 'STEP 01 · 预处理', '砂轮打磨抛光', '#F49028', lt - 0.08, t);
        if (card.img === 'p2_b') breakOverlay += drawHazardBadge(sp.cw - 216, 40, 'HNO₃', '浓硝酸强酸腐蚀', lt - 0.08, t) + captionBox(44, sp.ch - 118, '强酸泼淋测试!', { w: 240, h: 42, fs: 20, bg: '#D64045', fg: '#FFFDF5', rot: -1.4, dt: lt - 0.12 });
        if (card.img === 'p2_c') breakOverlay += drawMicroscopeHud(96, sp.ch - 146, '400x', lt - 0.08, t) + drawSampleTagBadge(42, 40, 'STEP 03 · 观察', '微观金相结构', '#2A4D59', lt - 0.14, t);
        if (card.img === 'p2_d') breakOverlay += drawHazardBadge(42, 40, 'RUST!', '其余钢冒泡腐蚀', lt - 0.08, t) + rubberStamp(sp.cw - 170, sp.ch - 122, '严重腐蚀!', -5, '#D64045', 0.82, lt - 0.14);
        if (card.img === 'p2_e') breakOverlay += drawChromiumBadge(120, 108, lt - 0.08, t) + comicBurstCallout(sp.cw - 135, sp.ch - 130, '毫无反应!!', lt - 0.12, t, { bg: '#2EC4B6', fg: '#141218', fs: 34, rot: 7 });
        if (card.img === 'p2_f') breakOverlay += drawHazardBadge(42, 40, 'pH 2.2', '醋 + 柠檬汁实测', lt - 0.08, t);
        if (card.img === 'p2_g') breakOverlay += drawAcidTestChecklist(44, 44, lt - 0.08, t) + rubberStamp(sp.cw - 160, sp.ch - 120, '光亮如镜!', -5, '#2A4D59', 0.86, lt - 0.12);
        if (card.img === 'p2_h') breakOverlay += drawCalendarPassBadge(sp.cw - 224, 42, '数月风吹雨淋', '0% 锈蚀 ✓', lt - 0.08, t) + captionBox(44, sp.ch - 122, '周边全锈唯独它零锈斑!', { w: 340, h: 44, fs: 20, bg: '#2EC4B6', fg: '#141218', rot: -1.2, dt: lt - 0.12 });
        if (card.img === 'p2_i') breakOverlay += drawEurekaBulb(106, 102, lt - 0.08, t) + comicBurstCallout(sp.cw - 140, 102, '做厨房刀叉!!', lt - 0.12, t, { bg: '#F4C44E', fg: '#141218', fs: 30, rot: 6 });
        if (card.img === 'p2_j') breakOverlay += drawSampleTagBadge(42, 40, 'MIRROR · 不锈餐具', '告别易锈旧铁器', '#2A4D59', lt - 0.08, t);
        if (card.img === 'p3_a') breakOverlay += rubberStamp(sp.cw - 170, 96, '不看好餐具!', -5, '#D64045', 0.80, lt - 0.12);
        if (card.img === 'p3_b') breakOverlay += drawSampleTagBadge(42, 40, 'FACTORY · 军工优先', '拒绝转向民用市场', '#2A4D59', lt - 0.08, t);
        if (card.img === 'p3_c') breakOverlay += drawSampleTagBadge(42, 40, 'BLACKSMITH · 拒收', '硬度太高难打磨', '#F49028', lt - 0.08, t) + rubberStamp(sp.cw - 170, 96, '太硬拒收!', -4, '#D64045', 0.80, lt - 0.16);
        if (card.img === 'p3_d') breakOverlay += drawSampleTagBadge(42, 40, 'SELF-FUNDED · 坚持', '私下自费买下钢材', '#2A4D59', lt - 0.08, t);
        if (card.img === 'p3_e') breakOverlay += drawSampleTagBadge(42, 42, 'PARTNER · 联手试产', '餐具厂朋友力挺', '#2EC4B6', lt - 0.08, t);
        if (card.img === 'p3_f') breakOverlay += rubberStamp(sp.cw - 170, 96, '耐腐蚀通过!', -5, '#2A4D59', 0.80, lt - 0.12) + drawAcidTestChecklist(40, 40, lt - 0.08, t);
        if (card.img === 'p3_g') breakOverlay += comicBurstCallout(sp.cw - 150, sp.ch - 125, '首批不锈餐刀!!', lt - 0.12, t, { bg: '#D64045', fg: '#FFFDF5', fs: 30, rot: -5 });
        if (card.img === 'p3_h') breakOverlay += drawSalesSurgeCard(sp.cw - 220, 38, lt - 0.10, t);
        if (card.img === 'p3_i') breakOverlay += rubberStamp(sp.cw - 172, 92, '正式定名不锈钢!', -4, '#2A4D59', 0.82, lt - 0.12);
        if (card.img === 'p4_a') breakOverlay += rubberStamp(sp.cw - 170, 96, '专利争夺战!', -4, '#D64045', 0.82, lt - 0.12);
        if (card.img === 'p4_b') breakOverlay += rubberStamp(sp.cw - 180, sp.ch - 120, '一怒辞职!', -5, '#D64045', 0.86, lt - 0.12) + drawSampleTagBadge(42, 40, 'DEPARTURE · 1915', '离开旧东家自立', '#D64045', lt - 0.08, t);
        if (card.img === 'p4_c') breakOverlay += drawSampleTagBadge(42, 42, 'SHEFFIELD · 传奇', '世界不锈钢之都', '#2A4D59', lt - 0.08, t);
        if (card.img === 'p5_finale') {
          const t12 = step12(t);
          const tp = easeOutBack(clamp01((lt - 0.06) / 0.24));
          breakOverlay += `<g transform="translate(${sp.cw / 2},82) rotate(-1.6) scale(${tp.toFixed(4)})">
            <text x="0" y="18" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="60" fill="#F4C44E" stroke="#141218" stroke-width="11" paint-order="stroke">战场钢材变身厨房传奇！</text>
            ${comicStar4(-320, -6, 20, '#D64045', t12 * 95, 2.5)}
            ${comicStar4(320, -10, 22, '#2EC4B6', -t12 * 105, 2.5)}
          </g>`;
          if (lt >= 0.40) {
            breakOverlay += comicBurstCallout(150, sp.ch - 156, '太巧了吧!!', lt - 0.40, t, { bg: '#D64045', fg: '#FFFDF5', fs: 31, rot: -6 });
            breakOverlay += drawKitchenTriviaSticker(278, sp.ch - 232, lt - 0.40, t);
          }
        }
      }
    }

    const tape = lodTape;
    const glowOp = isActive ? (0.85 * wake) : (isExiting ? 0.85 * exitInfo.exitAlpha : 0);
    const activeGlow = glowOp > 0.01 ? `<rect x="-4" y="-4" width="${sp.cw + 8}" height="${sp.ch + 8}" rx="11" fill="none" stroke="#F4C44E" stroke-width="5" opacity="${glowOp.toFixed(2)}" />` : '';
    const overlayWrapped = breakOverlay
      ? (isExiting ? `<g opacity="${exitInfo.exitAlpha.toFixed(3)}">${breakOverlay}</g>` : breakOverlay)
      : '';

    const cardSvg = `<g opacity="${finaleLoopOp.toFixed(3)}" transform="translate(${(card.cx + slamDx).toFixed(1)},${(card.cy + slamDy).toFixed(1)}) rotate(${card.rot}) scale(${(slamScale * CARD_WORLD_SCALE).toFixed(4)}) translate(${-sp.cw / 2},${-sp.ch / 2})">
      <rect x="${slamSh.toFixed(1)}" y="${(slamSh + 4).toFixed(1)}" width="${sp.cw}" height="${sp.ch}" rx="9" fill="#0B0908" opacity="0.62" />
      <rect x="0" y="0" width="${sp.cw}" height="${sp.ch}" rx="8" fill="#F4EBDC" stroke="#141218" stroke-width="6" />
      <g opacity="${imgOpacity.toFixed(3)}">${artInner}</g>
      ${dimOp > 0.02 ? `<rect x="${px}" y="${py}" width="${iw}" height="${ih}" fill="#1A1510" opacity="${dimOp.toFixed(3)}" pointer-events="none" />` : ''}
      ${tape}
      <rect x="${px}" y="${sp.ch - 56}" width="108" height="36" rx="5" fill="#2A4D59" stroke="#141218" stroke-width="2.5" />
      <text x="${px + 54}" y="${sp.ch - 31}" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="18" fill="#FFFDF5">${card.fig}</text>
      <text x="${px + 124}" y="${sp.ch - 30}" font-family="'ComicHeavy',sans-serif" font-size="23" fill="#141218">${esc(card.label)}</text>
      ${activeGlow}
      ${overlayWrapped}
    </g>`;

    return slamDust + mbDir(`sl_${card.id}`, slamBlur, slamBlur, cardSvg, 20, 20);
  }

  function renderAirParallaxLayer(pose, t) {
    const el = document.getElementById('air-parallax-layer');
    if (!el) return;
    if (window.TABLETOP_OVERVIEW || window.SOFT_GLOW_ENABLED === false) { el.innerHTML = ''; return; }
    let out = '';
    for (let i = 0; i < 14; i++) {
      const px = (((i * 217 - pose.cx * 1.48 + Math.sin(t * 0.9 + i) * 32) % 1080) + 1080) % 1080;
      const py = (((i * 163 - pose.cy * 1.48 - t * (22 + (i % 4) * 10)) % 1440) + 1440) % 1440;
      const r = 3.2 + (i % 4) * 2.2;
      const op = 0.20 + 0.35 * Math.abs(Math.sin(t * 2.2 + i * 1.3));
      out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="${i % 3 === 0 ? '#F49028' : '#FFE68A'}" opacity="${op.toFixed(2)}" />`;
    }
    el.innerHTML = out;
  }

  function renderTabletopWorld(t, timeline) {
    const cards = buildCards(timeline);
    const pose = getCameraPoseAt(t, cards, timeline);
    renderAirParallaxLayer(pose, t);

    const isLod = window.TABLETOP_OVERVIEW || pose.zoom < 0.72;
    const halfW = (540 / pose.zoom) + 600;
    const halfH = (720 / pose.zoom) + 600;
    const exitInfo = (pose.isMoving && !pose.isLooping && pose.activeIdx > 0)
      ? { prevIdx: pose.activeIdx - 1, exitAlpha: 1 - easeOutCubic(clamp01((t - cards[pose.activeIdx].tStart) / 0.16)) }
      : null;

    let bgCards = '', fgCard = '';
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (!window.TABLETOP_OVERVIEW && (Math.abs(c.cx - pose.cx) > halfW || Math.abs(c.cy - pose.cy) > halfH)) continue;
      const svg = renderSingleCard(c, i, t, pose.activeIdx, isLod, timeline, exitInfo);
      if (i === pose.activeIdx && !window.TABLETOP_OVERVIEW) fgCard += svg;
      else bgCards += svg;
    }

    const loopDurW = 0.45, loopStartW = timeline.totalDuration - loopDurW;
    const tAmb = t >= loopStartW ? lerp(t, 0, smoothstep(0.60, 1.0, clamp01((t - loopStartW) / loopDurW))) : t;
    const redStrings = drawDetectiveRedStrings(tAmb, cards, pose);
    const dossier = drawMysteryDossier(t, timeline);
    const world = `<g id="tt_world">${drawTabletopBase(tAmb)}${redStrings}${bgCards}${dossier}${fgCard}${renderStudioLampLight(tAmb, pose.zoom)}</g>`;
    const camXf = (p) => {
      const sy = window.TABLETOP_OVERVIEW ? 720 : lerp(720, 590, clamp01((p.zoom - 0.35) / 0.85));
      return `translate(540,${sy.toFixed(1)}) rotate(${(-p.rot).toFixed(3)}) scale(${p.zoom.toFixed(5)}) translate(${(-p.cx).toFixed(2)},${(-p.cy).toFixed(2)})`;
    };

    // 网页实时预览轻量化（跳过 7~9 遍全画桌快门重绘保 60fps），离线 ?render=1 出片保留完整电影级快门拖影
    if (window.TABLETOP_OVERVIEW || !pose.isMoving || !window.IS_RENDER_MODE) {
      return `<g transform="${camXf(pose)}">${world}</g>`;
    }

    const shutter = 1 / 24;
    const prevPose = getCameraPoseAt(Math.max(0, t - shutter), cards, timeline);
    const movePx = Math.hypot((pose.cx - prevPose.cx) * pose.zoom, (pose.cy - prevPose.cy) * pose.zoom) + Math.abs(pose.zoom - prevPose.zoom) * 800;
    if (movePx < 4) return `<g transform="${camXf(pose)}">${world}</g>`;

    const N = pose.isLooping ? 9 : 7;
    let uses = '';
    for (let i = 0; i < N; i++) {
      const ts = Math.max(0, t - shutter * (i / (N - 1)));
      uses += `<use href="#tt_world" xlink:href="#tt_world" transform="${camXf(getCameraPoseAt(ts, cards, timeline))}" opacity="${(1 / (i + 1)).toFixed(4)}" />`;
    }
    const core = `<g><defs>${world}</defs>${uses}</g>`;
    if (pose.isLooping) {
      const mbAmt = 2.2 * Math.sin(pose.uLoop * Math.PI);
      return mbDir('tt_loop_mb', mbAmt, mbAmt, core, 6, 6);
    }
    return pose.isFlying ? mbDir('tt_fly_soft', 1.4, 1.4, core, 4, 4) : core;
  }

  window.TABLETOP_GET_PAGE_TIME = (clusterIdx, timeline) => {
    const cards = buildCards(timeline);
    const hit = cards.find((c) => c.cluster === clusterIdx);
    return hit ? hit.tStart + 0.08 : 0;
  };
  function renderHookSpotlight(t, timeline) {
    if (!timeline || !timeline.hookSpotlight) return { sceneTransform: '', spotlightHtml: '', hookTransitionHtml: '' };
    const h = timeline.hookSpotlight, dur = h.duration || 1, transDur = h.transDur || 0.30;
    const fx = 540, fy = 620, maxZoom = 1.13, dt = t - h.start;
    if (dt < 0 || dt >= dur + transDur) return { sceneTransform: '', spotlightHtml: '', hookTransitionHtml: '' };
    const titleStr = h.banner || '竟是炼枪管钢材意外得来！';
    const tagStr = h.subTag || '谢菲尔德1913';

    const peaks = [
      { t: 0.06, a: 0.62, w: 0.055 }, { t: 0.21, a: 1, w: 0.07 }, { t: 0.30, a: 0.85, w: 0.06 },
      { t: 0.45, a: 0.92, w: 0.065 }, { t: 0.54, a: 0.48, w: 0.05 }, { t: 0.69, a: 0.52, w: 0.055 }
    ];
    function flicker(ld) {
      let v = 0;
      for (const pk of peaks) {
        const d = ld - pk.t;
        if (d >= -0.015 && d < pk.w * 2.4) v = Math.max(v, pk.a * (d < 0 ? clamp01((d + 0.015) / 0.015) : Math.exp(-d / (pk.w * 0.55))));
      }
      return clamp01(v + Math.max(0, 0.06 * Math.sin(ld * 88) + 0.04 * Math.cos(ld * 143)));
    }
    function banner(ld, flk, op) {
      const ty = 1015, bw = 940, bh = 136, skew = 20, hw = bw / 2, hh = bh / 2;
      const pop = easeOutBack(clamp01(ld / 0.18));
      const sc = lerp(0.58, 1, pop) * lerp(1, 1.045, clamp01(ld / dur));
      const top = clamp01(ld / 0.05) * op;
      const jx = flk > 0.45 ? Math.sin(ld * 190) * 2.4 : 0, jr = flk > 0.45 ? Math.cos(ld * 160) * 0.5 : 0;
      const pts = `${-hw + skew},${-hh} ${hw + skew},${-hh} ${hw - skew},${hh} ${-hw - skew},${hh}`;
      return `<defs>
          <linearGradient id="c12hook-title-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFDF5" /><stop offset="52%" stop-color="#FFE066" /><stop offset="100%" stop-color="#F4B428" />
          </linearGradient>
        </defs>
        <g transform="translate(${(540 + jx).toFixed(1)},${ty}) rotate(${(-2.2 + jr).toFixed(2)}) scale(${sc.toFixed(4)})" opacity="${top.toFixed(3)}">
          <polygon points="${pts}" transform="translate(10,11)" fill="#141218" />
          <polygon points="${pts}" fill="#D64045" stroke="#141218" stroke-width="7" stroke-linejoin="round" />
          <g transform="translate(-250,${-hh - 20}) rotate(-1.5)"><rect x="-125" y="-20" width="250" height="44" rx="5" fill="#141218" transform="translate(5,5)" /><rect x="-125" y="-20" width="250" height="44" rx="5" fill="#F4C44E" stroke="#141218" stroke-width="4.5" /><text x="0" y="10" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="24" fill="#141218">${esc(tagStr)}</text></g>
          <text x="6" y="30" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="68" fill="#141218" stroke="#141218" stroke-width="15" paint-order="stroke">${esc(titleStr)}</text>
          <text x="0" y="24" text-anchor="middle" font-family="'ComicDisplay','ComicHeavy',sans-serif" font-size="68" fill="url(#c12hook-title-grad)" stroke="#141218" stroke-width="10" paint-order="stroke">${esc(titleStr)}</text>
          ${comicStar4(-hw - 20, hh - 14, 24 + flk * 6, '#F4C44E', ld * 95)}${comicStar4(hw + 22, -hh + 12, 26 + flk * 6, '#F49028', -ld * 115)}
        </g>`;
    }

    let sceneTransform = '', spotlightHtml = '', hookTransitionHtml = '';
    if (dt < dur) {
      const enter = clamp01(dt / 0.045), zoom = lerp(1, maxZoom, easeOutCubic(dt / dur));
      sceneTransform = `translate(${fx},${fy}) scale(${zoom.toFixed(4)}) translate(${-fx},${-fy})`;
      const flk = flicker(dt), ir = (22 + flk * 12).toFixed(1), mr = (48 + flk * 9).toFixed(1);
      spotlightHtml = `<defs><radialGradient id="c12hook-vignette" cx="50%" cy="44%" r="64%">
          <stop offset="0%" stop-color="#000" stop-opacity="0" /><stop offset="${ir}%" stop-color="#000" stop-opacity="0" />
          <stop offset="${mr}%" stop-color="#000" stop-opacity="${((0.56 - flk * 0.2) * enter).toFixed(3)}" />
          <stop offset="76%" stop-color="#000" stop-opacity="${((0.94 - flk * 0.14) * enter).toFixed(3)}" />
          <stop offset="100%" stop-color="#000" stop-opacity="${((0.98 - flk * 0.08) * enter).toFixed(3)}" />
        </radialGradient></defs>
        <rect x="0" y="0" width="1080" height="1440" fill="url(#c12hook-vignette)" />${banner(dt, flk, 1)}`;
    } else {
      const p = clamp01((dt - dur) / transDur);
      if (p < 0.42) {
        sceneTransform = `translate(${fx},${fy}) scale(${maxZoom}) translate(${-fx},${-fy})`;
        const fade = 1 - p / 0.42;
        spotlightHtml = `<rect x="0" y="0" width="1080" height="1440" fill="#000" opacity="${(0.88 * fade).toFixed(3)}" />${banner(dur, 0, fade)}`;
      }
      const off = lerp(-1500, 1400, easeInOutCubic(p));
      const wipeBlur = Math.sin(p * Math.PI);
      hookTransitionHtml = mbDir('hook_wipe', 34 * wipeBlur, 4 * wipeBlur, `<g transform="translate(${off.toFixed(1)},0)">
        <polygon points="0,0 520,0 260,1440 -260,1440" fill="#F4C44E" stroke="#141218" stroke-width="8" />
        <polygon points="360,0 640,0 380,1440 100,1440" fill="#D64045" stroke="#141218" stroke-width="8" />
        <polygon points="580,0 700,0 440,1440 320,1440" fill="#2A4D59" stroke="#141218" stroke-width="7" />
      </g>`, 28, 6);
    }
    return { sceneTransform, spotlightHtml, hookTransitionHtml };
  }

  /* ---------- 第 12 期专属定制：闪耀不锈钢主厨刀游标 + 熔炉坩埚/强酸烧杯/交叉刀叉 3 枚主题节点 + 4 节合规章节标 ---------- */
  function drawProgKnifeCursor(cx, cy, t) {
    const tilt = -12 + Math.sin(t * 7.5) * 4.5;
    let glints = '';
    for (let i = 0; i < 3; i++) {
      const p = ((t * 2.6 + i / 3) % 1);
      const gx = -26 - p * 32, gy = Math.sin(p * Math.PI * 2 + i) * 6;
      const op = Math.sin(p * Math.PI) * 0.92;
      if (op > 0.08) {
        glints += `<g opacity="${op.toFixed(2)}">${comicStar4(gx, gy, 5.5 + (1 - p) * 3.5, i % 2 === 0 ? '#FFFDF5' : '#80FFDB', t * 180 + i * 40, 1.2)}</g>`;
      }
    }
    return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">
      ${glints}
      <g transform="rotate(${tilt.toFixed(1)})">
        <!-- 硬投影 -->
        <g transform="translate(2.5,3)">
          <path d="M -22,-3 L -8,-3 L -6,-10 L 24,-7 Q 22,8 -6,9 L -8,4 L -22,4 Z" fill="#141218" />
        </g>
        <!-- 木质铆钉刀柄 -->
        <rect x="-23" y="-4" width="16" height="8" rx="2.5" fill="#7A4428" stroke="#141218" stroke-width="2.6" />
        <circle cx="-18" cy="0" r="1.4" fill="#F4C44E" />
        <circle cx="-12" cy="0" r="1.4" fill="#F4C44E" />
        <!-- 镜面不锈钢刀身 -->
        <path d="M -7,-10 L 24,-7 Q 21,9 -7,9 Z" fill="#E8F1F5" stroke="#141218" stroke-width="3.0" stroke-linejoin="round" />
        <path d="M -4,-6.5 L 18,-4.5 Q 15,2 -4,2 Z" fill="#FFFDF5" opacity="0.88" />
        <line x1="-5" y1="6" x2="17" y2="2" stroke="#80FFDB" stroke-width="1.8" opacity="0.8" />
      </g>
    </g>`;
  }

  function drawProgMilestoneIcon(cx, cy, kind, reached, hitDt) {
    const pop = reached ? (1 + 0.28 * Math.sin(clamp01(hitDt / 0.35) * Math.PI)) : 0.94;
    const bg = reached ? (kind === 'crucible' ? '#F49028' : (kind === 'acid' ? '#2EC4B6' : '#F4C44E')) : '#C7BBA4';
    let glyph = '';
    if (kind === 'crucible') {
      // 熔炉坩埚 + 铁水火光
      glyph = `<path d="M -8,-3 L 8,-3 L 5.5,8.5 L -5.5,8.5 Z" fill="${reached ? '#2A4D59' : '#6A635A'}" stroke="#141218" stroke-width="2.1" stroke-linejoin="round" />
        <path d="M -6,-3 Q 0,-11 6,-3 Z" fill="${reached ? '#FFF2B2' : '#9B9284'}" stroke="#141218" stroke-width="1.8" />
        <line x1="-10" y1="-3" x2="10" y2="-3" stroke="#141218" stroke-width="2.4" stroke-linecap="round" />`;
    } else if (kind === 'acid') {
      // 硝酸烧杯与液滴
      glyph = `<path d="M -3.5,-9 L 3.5,-9 L 3.5,-3.5 L 8.5,8 L -8.5,8 L -3.5,-3.5 Z" fill="${reached ? '#FFFDF5' : '#6A635A'}" stroke="#141218" stroke-width="2.0" stroke-linejoin="round" />
        <path d="M -6,2.5 L 6,2.5 L 7.5,7 L -7.5,7 Z" fill="${reached ? '#C5E86C' : '#9B9284'}" />`;
    } else {
      // 交叉不锈刀叉
      glyph = `<g stroke="#141218" stroke-width="2.1" stroke-linecap="round">
        <line x1="-7" y1="-8" x2="7" y2="8" stroke="${reached ? '#FFFDF5' : '#6A635A'}" stroke-width="3.2" />
        <line x1="7" y1="-8" x2="-7" y2="8" stroke="${reached ? '#FFFDF5' : '#6A635A'}" stroke-width="3.2" />
        <line x1="-7" y1="-8" x2="7" y2="8" />
        <line x1="7" y1="-8" x2="-7" y2="8" />
      </g>`;
    }
    const burst = (reached && hitDt >= 0 && hitDt < 0.45)
      ? `<circle cx="0" cy="0" r="${lerp(18, 44, easeOutCubic(hitDt / 0.45)).toFixed(1)}" fill="none" stroke="#F4C44E" stroke-width="3.8" opacity="${(1 - hitDt / 0.45).toFixed(2)}" />`
      : '';
    return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${pop.toFixed(3)})">
      ${burst}
      <circle cx="2.2" cy="2.2" r="18" fill="#141218" />
      <circle cx="0" cy="0" r="18" fill="${bg}" stroke="#141218" stroke-width="3.8" />
      ${glyph}
    </g>`;
  }

  function renderChapterStrip(t, timeline) {
    if (!timeline || !timeline.scenes || timeline.scenes.length < 5) return '';
    const s = timeline.scenes;
    const chapters = [
      { idx: '01', label: '枪管炼钢记', start: 0,          end: s[2].start },
      { idx: '02', label: '强酸零锈斑', start: s[2].start, end: s[3].start },
      { idx: '03', label: '餐刀大热卖', start: s[3].start, end: s[4].start },
      { idx: '04', label: '钢铁之都魂', start: s[4].start, end: timeline.totalDuration + 1 }
    ];
    const y = 1262, h = 34, gap = 14, totalW = 992;
    const pillW = (totalW - gap * (chapters.length - 1)) / chapters.length;
    let out = '';
    chapters.forEach((ch, i) => {
      const x = 44 + i * (pillW + gap);
      const isActive = t >= ch.start && t < ch.end;
      const isDone = t >= ch.end;
      const bg = isActive ? '#F4C44E' : (isDone ? '#EFE4CA' : '#DFD3B8');
      const borderCol = isActive ? '#141218' : (isDone ? '#2A4D59' : '#8C816C');
      const idxBg = isActive ? '#D64045' : (isDone ? '#2A4D59' : '#8C816C');
      const fg = isActive ? '#141218' : (isDone ? '#2A4D59' : '#6A635A');
      const pulse = isActive ? (1 + 0.018 * Math.sin(t * 9)) : 1;
      const cx = x + pillW / 2, cy = y + h / 2;
      out += `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${pulse.toFixed(4)}) translate(${(-pillW / 2).toFixed(1)},${(-h / 2).toFixed(1)})">
        ${isActive ? `<rect x="4" y="4" width="${pillW.toFixed(1)}" height="${h}" rx="7" fill="#141218" />` : ''}
        <rect x="0" y="0" width="${pillW.toFixed(1)}" height="${h}" rx="7" fill="${bg}" stroke="${borderCol}" stroke-width="${isActive ? 3.6 : 2.4}" />
        <rect x="7" y="6" width="38" height="22" rx="4" fill="${idxBg}" />
        <text x="26" y="22.5" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="16" fill="#FFFDF5">${ch.idx}</text>
        <text x="${(48 + (pillW - 52) / 2).toFixed(1)}" y="24" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="21" fill="${fg}">${esc(ch.label)}</text>
      </g>`;
    });
    return out;
  }

  function renderComicProgressBar(t, timeline) {
    if (!timeline || !timeline.totalDuration) return '';
    const total = timeline.totalDuration;
    const prog = clamp01(t / total);
    const barX = 44, barY = 1308, barW = 784, barH = 36;
    const fillW = Math.max(0, barW * prog);
    const curSec = Math.min(total, Math.max(0, t));
    const remSec = Math.max(0, Math.ceil(total - t));
    const isOverdrive = prog >= 0.80;
    const isUrgent = remSec <= 15 && remSec > 0;

    let overdriveStripes = '';
    if (isOverdrive && fillW > 20) {
      const off = (t * 140) % 44;
      for (let sx = -44; sx < fillW + 44; sx += 44) {
        const x0 = barX + sx + off;
        overdriveStripes += `<polygon points="${x0.toFixed(1)},${barY} ${(x0 + 20).toFixed(1)},${barY} ${(x0 + 4).toFixed(1)},${barY + barH} ${(x0 - 16).toFixed(1)},${barY + barH}" fill="#FFFDF5" opacity="0.28" />`;
      }
    }

    const milestones = [
      { ratio: 0.22, kind: 'crucible' },
      { ratio: 0.54, kind: 'acid' },
      { ratio: 0.78, kind: 'cutlery' }
    ];
    let msSvg = '';
    milestones.forEach((m) => {
      msSvg += drawProgMilestoneIcon(barX + barW * m.ratio, barY + barH / 2, m.kind, prog >= m.ratio, t - total * m.ratio);
    });

    const shieldX = barX + barW, shieldY = barY + barH / 2;
    const shieldLit = prog >= 0.97;
    const shieldScale = shieldLit ? 1.14 : (isOverdrive ? (1 + 0.10 * Math.abs(Math.sin(t * 10))) : 1.0);
    const shieldSvg = `<g transform="translate(${shieldX},${shieldY}) scale(${shieldScale.toFixed(3)})">
      ${(isOverdrive || shieldLit) ? `<circle cx="0" cy="0" r="32" fill="url(#glow-gold)" opacity="${shieldLit ? 0.95 : 0.65}" />` : ''}
      <path d="M 0 -22 L 19 -14 L 16 5.5 Q 12 18 0 24 Q -12 18 -16 5.5 L -19 -14 Z" transform="translate(2.5,2.5)" fill="#141218" />
      <path d="M 0 -22 L 19 -14 L 16 5.5 Q 12 18 0 24 Q -12 18 -16 5.5 L -19 -14 Z" fill="${shieldLit ? '#2EC4B6' : (isOverdrive ? '#F4C44E' : '#DFC48D')}" stroke="#141218" stroke-width="4" stroke-linejoin="round" />
      ${shieldLit ? comicStar4(-20, -15, 12, '#F4C44E', t * 120, 1.9) + comicStar4(20, 11, 11, '#FFFDF5', -t * 110, 1.9) : ''}
    </g>`;

    const fmtSec = (v) => v.toFixed(2).padStart(5, '0');
    const badgeLabel = `${fmtSec(curSec)}s/${fmtSec(total)}s`;
    const badgePulse = isUrgent ? (1 + 0.035 * Math.abs(Math.sin(t * 8))) : 1;
    const badgeBg = prog >= 0.99 ? '#2EC4B6' : (isUrgent ? '#D64045' : '#141218');
    const badgeFg = prog >= 0.99 ? '#141218' : (isUrgent ? '#FFFDF5' : '#F4C44E');

    return `<g>
      <defs>
        <linearGradient id="c12comic-prog-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#D64045" />
          <stop offset="52%" stop-color="#F4C44E" />
          <stop offset="100%" stop-color="#2EC4B6" />
        </linearGradient>
        <clipPath id="c12prog-fill-clip">
          <rect x="${barX + 3}" y="${barY + 3}" width="${Math.max(0, fillW - 6).toFixed(1)}" height="${barH - 6}" rx="5" />
        </clipPath>
      </defs>
      ${renderChapterStrip(t, timeline)}
      <rect x="${barX + 5.5}" y="${barY + 5.5}" width="${barW}" height="${barH}" rx="8.5" fill="#141218" />
      <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="8.5" fill="#E8DAC0" stroke="#141218" stroke-width="5.2" />
      <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="8.5" fill="url(#hatch-diag)" opacity="0.55" />
      ${fillW > 3 ? `<g clip-path="url(#c12prog-fill-clip)">
        <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" fill="url(#c12comic-prog-grad)" />
        <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" fill="url(#dots-ink-sm)" opacity="0.30" />
        ${overdriveStripes}
        <rect x="${barX + 7}" y="${barY + 5.5}" width="${Math.max(0, fillW - 14).toFixed(1)}" height="7.5" rx="3.5" fill="#FFFDF5" opacity="0.40" />
      </g>` : ''}
      <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="8.5" fill="none" stroke="#141218" stroke-width="5.2" />
      ${msSvg}
      ${shieldSvg}
      ${drawProgKnifeCursor(barX + fillW, barY + barH / 2, t)}
      <g transform="translate(${barX + barW + 24 + 92},${barY + barH / 2}) scale(${badgePulse.toFixed(3)}) translate(-92,-20)">
        <rect x="4.5" y="4.5" width="184" height="40" rx="8" fill="#141218" />
        <rect x="0" y="0" width="184" height="40" rx="8" fill="${badgeBg}" stroke="#F4C44E" stroke-width="3.4" />
        <text x="92" y="27.5" text-anchor="middle" font-family="'ComicHeavy',sans-serif" font-size="20" fill="${badgeFg}" style="font-variant-numeric: tabular-nums;">${badgeLabel}</text>
      </g>
    </g>`;
  }

  function render(sceneLayer, transitionLayer, scene, prevScene, t, timeline, spotlightLayer, hookTransitionLayer, renderMode) {
    if (!scene) return;
    if ((renderMode || 'roam') === 'roam') {
      sceneLayer.innerHTML = renderRoamWorld(scene, t, timeline);
      transitionLayer.innerHTML = '';
    } else {
      sceneLayer.innerHTML = renderSceneById(scene.id, t, timeline);
      transitionLayer.innerHTML = '';
    }
    const pb = document.getElementById('progress-bar-layer');
    if (pb) pb.innerHTML = renderComicProgressBar(t, timeline);
    const hs = renderHookSpotlight(t, timeline);
    if (hs.sceneTransform) sceneLayer.setAttribute('transform', hs.sceneTransform);
    else sceneLayer.removeAttribute('transform');
    const sp = spotlightLayer || document.getElementById('spotlight-layer');
    const ht = hookTransitionLayer || document.getElementById('hook-transition-layer');
    if (sp) sp.innerHTML = hs.spotlightHtml;
    if (ht) ht.innerHTML = hs.hookTransitionHtml;
    renderVolumetricGodRays(scene, t, timeline);
  }

  /* ---------- 纯空气前景人物遮挡丁达尔体积光（离屏Canvas + destination-out精准人物遮挡 + 无轮廓描边线 + 跟随分屏缩放） ---------- */
  let volOff = null, volOffCtx = null;
  function drawVolBeamsOnOffscreen(ctx, panelRect, rays, motesSeed, t, occluderPolys, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.clearRect(0, 0, 1080, 1440);
    ctx.beginPath();
    ctx.rect(panelRect.x, panelRect.y, panelRect.w, panelRect.h);
    ctx.clip();

    for (let i = 0; i < rays.length; i++) {
      const r = rays[i];
      const sway = Math.sin(t * 0.9 + i * 1.3) * 10;
      const g = ctx.createLinearGradient(r.x0, r.y0, r.x1, r.y1);
      const op = (r.op || 0.24) * alpha * (0.90 + 0.10 * Math.sin(t * 2.1 + i));
      g.addColorStop(0.0, `rgba(255, 250, 215, ${(op * 1.15).toFixed(3)})`);
      g.addColorStop(0.45, `rgba(255, 232, 152, ${(op * 0.72).toFixed(3)})`);
      g.addColorStop(1.0, 'rgba(244, 196, 78, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(r.x0 - r.w0 / 2, r.y0);
      ctx.lineTo(r.x0 + r.w0 / 2, r.y0);
      ctx.lineTo(r.x1 + r.w1 / 2 + sway, r.y1);
      ctx.lineTo(r.x1 - r.w1 / 2 + sway, r.y1);
      ctx.closePath();
      ctx.fill();
    }

    for (let i = 0; i < 24; i++) {
      const px = panelRect.x + (((i * 173 + motesSeed * 97 + Math.sin(t * 0.8 + i) * 26) % panelRect.w) + panelRect.w) % panelRect.w;
      const py = panelRect.y + (((i * 131 + motesSeed * 53 - t * (16 + (i % 4) * 7)) % panelRect.h) + panelRect.h) % panelRect.h;
      const rad = 1.6 + (i % 3) * 1.1;
      const mop = (0.35 + 0.45 * Math.abs(Math.sin(t * 2.4 + i))) * alpha;
      ctx.fillStyle = `rgba(255, 252, 224, ${mop.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    if (occluderPolys && occluderPolys.length) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      for (const poly of occluderPolys) {
        ctx.beginPath();
        poly.forEach((pt, idx) => {
          const sx = panelRect.x + pt[0] * panelRect.w;
          const sy = panelRect.y + pt[1] * panelRect.h;
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  }

  function render(sceneLayer, transitionLayer, scene, prevScene, t, timeline, spotlightLayer, hookTransitionLayer) {
    if (!scene) return;
    sceneLayer.innerHTML = renderTabletopWorld(t, timeline);
    transitionLayer.innerHTML = '';

    const pb = document.getElementById('progress-bar-layer');
    if (pb) pb.innerHTML = window.TABLETOP_OVERVIEW ? '' : renderComicProgressBar(t, timeline);

    if (!window.TABLETOP_OVERVIEW) {
      const hs = renderHookSpotlight(t, timeline);
      if (hs.sceneTransform) sceneLayer.setAttribute('transform', hs.sceneTransform);
      else sceneLayer.removeAttribute('transform');
      const sp = spotlightLayer || document.getElementById('spotlight-layer');
      const ht = hookTransitionLayer || document.getElementById('hook-transition-layer');
      let climaxInhale = '';
      if (timeline && timeline.scenes && timeline.scenes[2]) {
        const s2 = timeline.scenes[2];
        const p2eStart = s2.start + Math.max(12, s2.duration) * 0.405;
        const inhaleDur = 0.20;
        if (t >= p2eStart - inhaleDur && t < p2eStart) {
          const u = easeInOutCubic(clamp01((t - (p2eStart - inhaleDur)) / inhaleDur));
          const opOuter = (0.64 * u).toFixed(3);
          const opMid = (0.28 * u).toFixed(3);
          climaxInhale = `<defs><radialGradient id="c12_inhale_vig" cx="50%" cy="46%" r="62%">
            <stop offset="0%" stop-color="#0A090D" stop-opacity="0" />
            <stop offset="42%" stop-color="#0A090D" stop-opacity="${opMid}" />
            <stop offset="100%" stop-color="#0A090D" stop-opacity="${opOuter}" />
          </radialGradient></defs><rect x="0" y="0" width="1080" height="1440" fill="url(#c12_inhale_vig)" pointer-events="none" />`;
        }
      }
      if (sp) sp.innerHTML = hs.spotlightHtml + climaxInhale;
      if (ht) ht.innerHTML = hs.hookTransitionHtml;
    } else {
      sceneLayer.removeAttribute('transform');
      if (spotlightLayer) spotlightLayer.innerHTML = '';
      if (hookTransitionLayer) hookTransitionLayer.innerHTML = '';
    }
  }

  window.ComicScenes = { render };
})();
