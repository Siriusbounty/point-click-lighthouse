// The painter: every pixel of the game is drawn here in code — night sky, sea, cliff,
// lighthouse, keeper, ghost gull, lamp room, inventory strip and dialogue bar. No image
// file is ever loaded. The stage is a fixed 1280x480 and is scaled to fit the window.
import { CLIFF_HOTSPOTS, DIALOGUE_Y, H, ITEMS, LAMP_HOTSPOTS, PALETTE, STRIP_Y, W } from './config.js';
import { NIGHT_SECONDS, SCENE_CLIFF, SCREEN_FAIL, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const TITLE_FONT = 'Georgia, "Times New Roman", serif';

/** Linear blend of two #rrggbb colours. */
function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A four-point sparkle, the mark of something that answers a click. */
function sparkle(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = PALETTE.sparkle;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(canvas.width / W, canvas.height / H);
    const ox = (canvas.width - W * scale) / 2;
    const oy = (canvas.height - H * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
  }

  function sky(state, t) {
    const dawn = state.dawn;
    const g = ctx.createLinearGradient(0, 0, 0, 340);
    g.addColorStop(0, mix(PALETTE.skyTop, '#3a2a5e', dawn));
    g.addColorStop(0.55, mix(PALETTE.skyMid, '#8a4a52', dawn));
    g.addColorStop(0.85, mix(PALETTE.skyLow, '#e08a4a', dawn));
    g.addColorStop(1, mix(PALETTE.horizon, '#ffd98a', dawn));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 340);
    // Stars fade as the dawn comes up.
    for (const s of state.stars) {
      const a = (0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + s.tw))) * (1 - dawn * 0.9);
      if (a <= 0.03) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = '#f2ead0';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A low moon, pale over the water.
    const mx = 210;
    const my = 92;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 60);
    mg.addColorStop(0, 'rgba(240, 230, 200, 0.85)');
    mg.addColorStop(0.35, 'rgba(240, 230, 200, 0.28)');
    mg.addColorStop(1, 'rgba(240, 230, 200, 0)');
    ctx.fillStyle = mg;
    ctx.fillRect(mx - 60, my - 60, 120, 120);
    ctx.fillStyle = '#efe3c2';
    ctx.beginPath();
    ctx.arc(mx, my, 22, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = 'rgba(190, 175, 140, 0.7)';
    ctx.beginPath();
    ctx.arc(mx - 6, my - 4, 4, 0, 6.2832);
    ctx.arc(mx + 7, my + 6, 3, 0, 6.2832);
    ctx.fill();
  }

  function sea(state, t) {
    const dawn = state.dawn;
    const g = ctx.createLinearGradient(0, 330, 0, STRIP_Y);
    g.addColorStop(0, mix(PALETTE.seaLight, '#4a5a7a', dawn));
    g.addColorStop(1, mix(PALETTE.seaDeep, '#1a2a4a', dawn));
    ctx.fillStyle = g;
    ctx.fillRect(0, 330, W, STRIP_Y - 330);
    ctx.strokeStyle = 'rgba(210, 225, 245, 0.35)';
    ctx.lineWidth = 1.5;
    for (const wv of state.waves) {
      const bob = Math.sin(t * 0.9 + wv.ph) * 2;
      ctx.beginPath();
      ctx.moveTo(wv.x, wv.y + bob);
      ctx.quadraticCurveTo(wv.x + wv.len / 2, wv.y + bob - 4, wv.x + wv.len, wv.y + bob);
      ctx.stroke();
    }
    // The horizon glints where the sun will rise.
    if (dawn > 0.05) {
      ctx.fillStyle = `rgba(255, 200, 110, ${0.25 * dawn})`;
      ctx.fillRect(0, 332, W, 3);
    }
  }

  function cliffGround() {
    ctx.fillStyle = PALETTE.rock;
    ctx.beginPath();
    ctx.moveTo(0, STRIP_Y);
    ctx.lineTo(0, 392);
    ctx.quadraticCurveTo(180, 372, 330, 386);
    ctx.quadraticCurveTo(520, 400, 700, 384);
    ctx.quadraticCurveTo(880, 368, 1000, 388);
    ctx.lineTo(1280, 378);
    ctx.lineTo(1280, STRIP_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.rockLight;
    ctx.beginPath();
    ctx.moveTo(0, 402);
    ctx.quadraticCurveTo(240, 388, 470, 400);
    ctx.quadraticCurveTo(700, 412, 900, 398);
    ctx.lineTo(1280, 392);
    ctx.lineTo(1280, STRIP_Y);
    ctx.closePath();
    ctx.fill();
    // Grass tufts on the cliff edge.
    ctx.strokeStyle = PALETTE.grass;
    ctx.lineWidth = 2;
    for (let x = 30; x < 1240; x += 47) {
      const y = 388 + ((x * 7) % 13) - 6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y - 9);
      ctx.moveTo(x + 3, y);
      ctx.lineTo(x + 5, y - 8);
      ctx.moveTo(x + 7, y);
      ctx.lineTo(x + 9, y - 6);
      ctx.stroke();
    }
  }

  function lighthouse(state, t) {
    const lit = state.flags.lampLit;
    // The beam sweeps the sea once the lamp is lit.
    if (lit) {
      const bx = 965;
      const by = 66;
      const ang = state.beamAngle;
      const len = 900;
      const spread = 0.16;
      const g = ctx.createLinearGradient(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
      g.addColorStop(0, 'rgba(255, 220, 140, 0.45)');
      g.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(ang - spread) * len, by + Math.sin(ang - spread) * len);
      ctx.lineTo(bx + Math.cos(ang + spread) * len, by + Math.sin(ang + spread) * len);
      ctx.closePath();
      ctx.fill();
    }
    // Tapered tower with two red bands.
    ctx.fillStyle = PALETTE.towerWhite;
    ctx.beginPath();
    ctx.moveTo(905, 410);
    ctx.lineTo(930, 96);
    ctx.lineTo(1000, 96);
    ctx.lineTo(1025, 410);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.beginPath();
    ctx.moveTo(985, 96);
    ctx.lineTo(1000, 96);
    ctx.lineTo(1025, 410);
    ctx.lineTo(995, 410);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.towerRed;
    ctx.fillRect(916, 250, 98, 34);
    ctx.fillRect(924, 150, 82, 30);
    // Gallery + lamp room.
    ctx.fillStyle = '#2a2118';
    ctx.fillRect(918, 88, 94, 10);
    ctx.fillStyle = lit ? PALETTE.lampGlow : '#3a3f5e';
    ctx.fillRect(932, 52, 66, 38);
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 3;
    ctx.strokeRect(932, 52, 66, 38);
    ctx.beginPath();
    ctx.moveTo(932, 52);
    ctx.lineTo(940, 52);
    ctx.moveTo(954, 52);
    ctx.lineTo(954, 90);
    ctx.moveTo(976, 52);
    ctx.lineTo(976, 90);
    ctx.stroke();
    if (lit) {
      const lg = ctx.createRadialGradient(965, 70, 4, 965, 70, 90);
      lg.addColorStop(0, 'rgba(255, 220, 140, 0.75)');
      lg.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(875, -20, 180, 180);
    }
    // Roof.
    ctx.fillStyle = '#2a2118';
    ctx.beginPath();
    ctx.moveTo(926, 52);
    ctx.lineTo(965, 26);
    ctx.lineTo(1004, 52);
    ctx.closePath();
    ctx.fill();
    // Arched door at the base, and the brass key's hook beside it.
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.moveTo(912, 410);
    ctx.lineTo(912, 330);
    ctx.quadraticCurveTo(944, 296, 976, 330);
    ctx.lineTo(976, 410);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(944, 356, 5, 0, 6.2832);
    ctx.stroke();
    if (!state.flags.keyTaken) {
      ctx.strokeStyle = PALETTE.brassLight;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(1000, 300, 6, 0, 6.2832);
      ctx.moveTo(1006, 300);
      ctx.lineTo(1014, 300);
      ctx.moveTo(1011, 300);
      ctx.lineTo(1011, 306);
      ctx.moveTo(1011, 300);
      ctx.lineTo(1011, 294);
      ctx.stroke();
      sparkle(ctx, 1000, 288, 7 + Math.sin(t * 3) * 2, 0.9);
    }
  }

  function keeper(state, t) {
    const bob = Math.sin(t * 1.2) * 1.5;
    ctx.save();
    ctx.translate(860, 412);
    ctx.scale(1.45, 1.45);
    ctx.translate(0, bob * 0.7);
    // Local coordinates: feet at (0, 0), head near (0, -80). A tall, readable silhouette.
    ctx.fillStyle = '#1d2436';
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(-12, -64);
    ctx.lineTo(12, -64);
    ctx.lineTo(17, 0);
    ctx.closePath();
    ctx.fill();
    // Shoulders + head.
    ctx.fillStyle = '#1d2436';
    ctx.beginPath();
    ctx.arc(0, -68, 13, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#d9b48a';
    ctx.beginPath();
    ctx.arc(0, -80, 10, 0, 6.2832);
    ctx.fill();
    // White beard and cap.
    ctx.fillStyle = '#e8e4d8';
    ctx.beginPath();
    ctx.moveTo(-8, -76);
    ctx.quadraticCurveTo(0, -62, 8, -76);
    ctx.quadraticCurveTo(0, -69, -8, -76);
    ctx.fill();
    ctx.fillStyle = '#141a2c';
    ctx.beginPath();
    ctx.arc(0, -86, 11, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-13, -88, 26, 3);
    // Lantern in his left hand, warm and low.
    const lg = ctx.createRadialGradient(-26, -32, 2, -26, -32, 28);
    lg.addColorStop(0, 'rgba(255, 205, 120, 0.8)');
    lg.addColorStop(1, 'rgba(255, 205, 120, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(-54, -60, 56, 56);
    ctx.fillStyle = '#2a2118';
    ctx.fillRect(-31, -40, 11, 17);
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.fillRect(-29, -37, 7, 11);
    ctx.restore();
  }

  function gull(state, t) {
    const bob = Math.sin(t * 0.8 + 2) * 2;
    ctx.save();
    ctx.translate(342, 318);
    ctx.scale(1.25, 1.25);
    ctx.translate(0, bob * 0.8);
    // Local coordinates: perched on a rock at (0, 0).
    const x = 0;
    const y = 0;
    ctx.globalAlpha = 0.92;
    const gg = ctx.createRadialGradient(x, y - 14, 2, x, y - 14, 46);
    gg.addColorStop(0, 'rgba(200, 210, 240, 0.30)');
    gg.addColorStop(1, 'rgba(200, 210, 240, 0)');
    ctx.fillStyle = gg;
    ctx.fillRect(x - 46, y - 60, 92, 92);
    // Perch rock.
    ctx.fillStyle = PALETTE.rockLight;
    ctx.beginPath();
    ctx.moveTo(x - 26, y + 8);
    ctx.quadraticCurveTo(x - 20, y - 12, x, y - 10);
    ctx.quadraticCurveTo(x + 22, y - 12, x + 26, y + 8);
    ctx.closePath();
    ctx.fill();
    // Body, wing, head, beak.
    ctx.fillStyle = '#f4f2ea';
    ctx.beginPath();
    ctx.ellipse(x, y - 16, 22, 13, -0.15, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#b9bec9';
    ctx.beginPath();
    ctx.ellipse(x - 4, y - 18, 16, 8, -0.35, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#f4f2ea';
    ctx.beginPath();
    ctx.arc(x + 18, y - 32, 8, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#d98a2b';
    ctx.beginPath();
    ctx.moveTo(x + 25, y - 33);
    ctx.lineTo(x + 33, y - 30);
    ctx.lineTo(x + 25, y - 29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#14141e';
    ctx.beginPath();
    ctx.arc(x + 20, y - 34, 1.8, 0, 6.2832);
    ctx.fill();
    ctx.restore();
  }

  function shed(state) {
    ctx.fillStyle = PALETTE.wood;
    ctx.beginPath();
    ctx.moveTo(118, 410);
    ctx.lineTo(118, 310);
    ctx.lineTo(193, 272);
    ctx.lineTo(268, 310);
    ctx.lineTo(268, 410);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.woodLight;
    ctx.beginPath();
    ctx.moveTo(108, 314);
    ctx.lineTo(193, 268);
    ctx.lineTo(278, 314);
    ctx.lineTo(268, 324);
    ctx.lineTo(118, 324);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.fillRect(168, 340, 50, 70);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(210, 376, 4, 0, 6.2832);
    ctx.stroke();
    if (!state.flags.oilTaken) {
      ctx.fillStyle = '#8a94b8';
      ctx.beginPath();
      ctx.moveTo(236, 398);
      ctx.lineTo(236, 372);
      ctx.lineTo(252, 372);
      ctx.lineTo(258, 398);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(248, 366, 8, 8);
    }
  }

  function drawCliff(state, t) {
    sky(state, t);
    sea(state, t);
    cliffGround();
    shed(state);
    gull(state, t);
    keeper(state, t);
    lighthouse(state, t);
  }

  function drawLampRoom(state, t) {
    const lit = state.flags.lampLit;
    // Stone walls and wooden floor.
    ctx.fillStyle = '#3a3048';
    ctx.fillRect(0, 0, W, STRIP_Y);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = 2;
    for (let y = 54; y < STRIP_Y; y += 54) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (let y = 0; y < STRIP_Y; y += 54) {
      for (let x = ((y / 54) % 2) * 60; x < W; x += 120) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 54);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(0, 372, W, STRIP_Y - 372);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    for (let x = 0; x < W; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 372);
      ctx.lineTo(x, STRIP_Y);
      ctx.stroke();
    }
    // Storm window: night sea outside.
    ctx.fillStyle = '#0a1a30';
    ctx.fillRect(60, 60, 190, 170);
    ctx.fillStyle = '#c97a3f';
    ctx.fillRect(60, 200, 190, 6);
    ctx.fillStyle = '#16385c';
    ctx.fillRect(60, 206, 190, 24);
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 6;
    ctx.strokeRect(60, 60, 190, 170);
    ctx.beginPath();
    ctx.moveTo(155, 60);
    ctx.lineTo(155, 230);
    ctx.moveTo(60, 145);
    ctx.lineTo(250, 145);
    ctx.stroke();
    ctx.fillStyle = '#efe3c2';
    ctx.beginPath();
    ctx.arc(210, 96, 12, 0, 6.2832);
    ctx.fill();
    // The great Fresnel lens: concentric prisms in brass.
    const cx = 650;
    const cy = 175;
    ctx.fillStyle = '#2a2118';
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, 6.2832);
    ctx.fill();
    const lensDirty = !state.flags.lensClean;
    const lg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 112);
    if (lit) {
      lg.addColorStop(0, 'rgba(255, 230, 160, 0.98)');
      lg.addColorStop(0.6, 'rgba(255, 205, 110, 0.75)');
      lg.addColorStop(1, 'rgba(255, 190, 90, 0.45)');
    } else if (lensDirty) {
      lg.addColorStop(0, 'rgba(190, 195, 205, 0.75)');
      lg.addColorStop(1, 'rgba(140, 145, 160, 0.55)');
    } else {
      lg.addColorStop(0, 'rgba(215, 225, 240, 0.9)');
      lg.addColorStop(1, 'rgba(150, 165, 195, 0.65)');
    }
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(cx, cy, 108, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = lensDirty ? 'rgba(120, 118, 100, 0.8)' : 'rgba(255, 240, 200, 0.7)';
    ctx.lineWidth = 2;
    for (const r of [24, 48, 72, 94]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, 6.2832);
      ctx.stroke();
    }
    for (let a = 0; a < 12; a += 1) {
      const ang = (a / 12) * 6.2832;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 24, cy + Math.sin(ang) * 24);
      ctx.lineTo(cx + Math.cos(ang) * 106, cy + Math.sin(ang) * 106);
      ctx.stroke();
    }
    if (lensDirty) {
      ctx.fillStyle = 'rgba(200, 198, 180, 0.35)';
      ctx.beginPath();
      ctx.arc(cx - 32, cy - 36, 28, 0, 6.2832);
      ctx.arc(cx + 42, cy + 28, 33, 0, 6.2832);
      ctx.fill();
    }
    // Burner beneath the lens.
    ctx.fillStyle = '#6b4a2e';
    ctx.fillRect(606, 282, 88, 60);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(626, 268, 48, 16);
    if (lit) {
      const fg = ctx.createRadialGradient(650, 264, 2, 650, 264, 34);
      fg.addColorStop(0, 'rgba(255, 230, 150, 0.95)');
      fg.addColorStop(1, 'rgba(255, 180, 80, 0)');
      ctx.fillStyle = fg;
      ctx.fillRect(616, 230, 68, 68);
      ctx.fillStyle = '#fff2c0';
      ctx.beginPath();
      ctx.ellipse(650, 258, 7, 13, 0, 0, 6.2832);
      ctx.fill();
    }
    // Oil tank, left.
    ctx.fillStyle = '#3d4450';
    rr(ctx, 150, 232, 150, 118, 10);
    ctx.fill();
    ctx.fillStyle = '#2c313c';
    ctx.fillRect(150, 232, 150, 18);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(215, 210, 20, 24);
    if (state.flags.oilFilled) {
      ctx.fillStyle = '#1e2a18';
      ctx.fillRect(162, 262, 126, 12);
      ctx.fillStyle = '#7a8a5a';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('FULL', 200, 272);
    } else {
      ctx.fillStyle = '#b8a888';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('EMPTY', 196, 272);
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('OIL TANK', 186, 330);
    // Table with the matchbox, right.
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(880, 300, 130, 12);
    ctx.fillRect(894, 312, 12, 30);
    ctx.fillRect(984, 312, 12, 30);
    if (!state.flags.matchesTaken) {
      ctx.fillStyle = '#8a2f22';
      rr(ctx, 918, 276, 46, 24, 3);
      ctx.fill();
      ctx.fillStyle = '#f2e8d0';
      ctx.fillRect(918, 282, 46, 4);
      ctx.fillStyle = '#2a2118';
      ctx.font = '11px Georgia, serif';
      ctx.fillText('MATCHES', 920, 296);
    }
    // Stairs down: an arched doorway, steps falling away into the dark.
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.moveTo(1080, 410);
    ctx.lineTo(1080, 310);
    ctx.quadraticCurveTo(1140, 268, 1200, 310);
    ctx.lineTo(1200, 410);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 151, 63, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1080, 410);
    ctx.lineTo(1080, 310);
    ctx.quadraticCurveTo(1140, 268, 1200, 310);
    ctx.lineTo(1200, 410);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242, 232, 208, 0.35)';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(1092, 392 - i * 18);
      ctx.lineTo(1188, 392 - i * 18);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('STAIRS DOWN', 1080, 258);
    // Warm wash once the lamp burns.
    if (lit) {
      const wg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 480);
      wg.addColorStop(0, 'rgba(255, 205, 110, 0.20)');
      wg.addColorStop(1, 'rgba(255, 205, 110, 0)');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, W, STRIP_Y);
    }
  }

  function drawItemIcon(ctx2, itemId, x, y, size) {
    const s = size / 40;
    ctx2.save();
    ctx2.translate(x, y);
    ctx2.scale(s, s);
    if (itemId === 'key') {
      ctx2.strokeStyle = PALETTE.brassLight;
      ctx2.lineWidth = 3;
      ctx2.beginPath();
      ctx2.arc(10, 14, 7, 0, 6.2832);
      ctx2.moveTo(17, 14);
      ctx2.lineTo(34, 14);
      ctx2.moveTo(30, 14);
      ctx2.lineTo(30, 20);
      ctx2.moveTo(34, 14);
      ctx2.lineTo(34, 19);
      ctx2.stroke();
    } else if (itemId === 'oil') {
      ctx2.fillStyle = '#8a94b8';
      ctx2.beginPath();
      ctx2.moveTo(8, 34);
      ctx2.lineTo(8, 14);
      ctx2.lineTo(20, 8);
      ctx2.lineTo(30, 8);
      ctx2.lineTo(34, 14);
      ctx2.lineTo(34, 34);
      ctx2.closePath();
      ctx2.fill();
      ctx2.fillStyle = '#aab4cc';
      ctx2.fillRect(11, 12, 5, 20);
      ctx2.fillStyle = PALETTE.brass;
      ctx2.fillRect(24, 4, 8, 6);
      ctx2.fillRect(30, 8, 6, 4);
    } else if (itemId === 'cloth') {
      ctx2.fillStyle = '#eef3fa';
      ctx2.beginPath();
      ctx2.moveTo(6, 10);
      ctx2.quadraticCurveTo(20, 4, 34, 10);
      ctx2.quadraticCurveTo(30, 22, 34, 32);
      ctx2.quadraticCurveTo(20, 28, 6, 32);
      ctx2.quadraticCurveTo(10, 20, 6, 10);
      ctx2.fill();
      ctx2.strokeStyle = '#7a90b0';
      ctx2.lineWidth = 1.5;
      ctx2.beginPath();
      ctx2.moveTo(8, 16);
      ctx2.lineTo(32, 14);
      ctx2.moveTo(8, 24);
      ctx2.lineTo(32, 22);
      ctx2.stroke();
      ctx2.fillStyle = PALETTE.brass;
      ctx2.beginPath();
      ctx2.arc(20, 19, 2.5, 0, 6.2832);
      ctx2.fill();
    } else if (itemId === 'matches') {
      ctx2.fillStyle = '#8a2f22';
      ctx2.fillRect(6, 12, 28, 16);
      ctx2.fillStyle = '#f2e8d0';
      ctx2.fillRect(6, 17, 28, 3);
      ctx2.strokeStyle = '#d9c9a0';
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      ctx2.moveTo(12, 12);
      ctx2.lineTo(16, 4);
      ctx2.moveTo(20, 12);
      ctx2.lineTo(24, 4);
      ctx2.moveTo(28, 12);
      ctx2.lineTo(32, 5);
      ctx2.stroke();
    }
    ctx2.restore();
  }

  function drawStrip(state) {
    const g = ctx.createLinearGradient(0, STRIP_Y, 0, H);
    g.addColorStop(0, '#241a12');
    g.addColorStop(1, '#120d08');
    ctx.fillStyle = g;
    ctx.fillRect(0, STRIP_Y, W, H - STRIP_Y);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(0, STRIP_Y, W, 2);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = PALETTE.dimText;
    ctx.fillText('INVENTORY', 24, STRIP_Y + 14);
    for (let i = 0; i < 4; i += 1) {
      const x = 24 + i * 92;
      const y = STRIP_Y + 18;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      rr(ctx, x, y, 76, 30, 5);
      ctx.fill();
      ctx.strokeStyle = state.selected && state.inventory[i] === state.selected ? PALETTE.brassLight : 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = state.selected && state.inventory[i] === state.selected ? 2.5 : 1;
      rr(ctx, x, y, 76, 30, 5);
      ctx.stroke();
      if (state.inventory[i]) drawItemIcon(ctx, state.inventory[i], x + 20, y + 1, 32);
    }
    // Right side: the night's clock, progress and the hint.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.text;
    ctx.font = '14px Georgia, serif';
    const done = ['keyTaken', 'oilTaken', 'clothTaken', 'matchesTaken', 'doorUnlocked', 'lensClean', 'oilFilled', 'lampLit'].filter((k) => state.flags[k]).length;
    const left = Math.max(0, NIGHT_SECONDS - state.elapsed);
    const clock = state.flags.lampLit
      ? 'Dawn breaking…'
      : `Dawn in ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
    ctx.fillText(`${clock}   ·   The night's work: ${done} of 8   ·   Steps: ${state.steps}`, W - 24, STRIP_Y + 24);
    ctx.fillStyle = PALETTE.dimText;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(state.selected ? `${ITEMS[state.selected].name} selected — click where to use it` : 'Click an object to pick it up · click an item, then where to use it', W - 24, STRIP_Y + 42);
    ctx.textAlign = 'left';
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    if (!d) return;
    // Narrow on purpose: the bar ends where Elias stands, so the keeper and the
    // lamp-room door stay fully visible beside it.
    const bw = 780;
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 40, DIALOGUE_Y, bw, 76, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    rr(ctx, 40, DIALOGUE_Y, bw, 76, 10);
    ctx.stroke();
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = PALETTE.brassLight;
    if (d.speaker) ctx.fillText(d.speaker.toUpperCase(), 62, DIALOGUE_Y + 24);
    ctx.font = '19px Georgia, serif';
    ctx.fillStyle = PALETTE.text;
    const lines = wrapText(ctx, d.text, bw - 80);
    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, 62, DIALOGUE_Y + (d.speaker ? 48 : 34) + i * 22);
    });
  }

  function drawHotspots(state, t) {
    if (state.screen !== 'play') return;
    const list = state.scene === SCENE_CLIFF ? CLIFF_HOTSPOTS : LAMP_HOTSPOTS;
    for (const h of list) {
      // Skip the key's sparkle once taken; skip matches once taken.
      if (h.id === 'hook' && state.flags.keyTaken) continue;
      if (h.id === 'matches' && state.flags.matchesTaken) continue;
      const pulse = 0.45 + 0.4 * Math.sin(t * 2.4 + h.x);
      sparkle(ctx, h.spark[0], h.spark[1], 6 + Math.sin(t * 2.4 + h.x) * 1.5, pulse);
      if (state.hover === h.id) {
        ctx.strokeStyle = 'rgba(255, 215, 106, 0.85)';
        ctx.lineWidth = 2;
        rr(ctx, h.x, h.y, h.w, h.h, 8);
        ctx.stroke();
      }
    }
    // The hovered hotspot's name, near the cursor.
    if (state.hover && state.mouse) {
      const hot = list.find((h) => h.id === state.hover);
      if (hot) {
        ctx.font = '14px Georgia, serif';
        const tw = ctx.measureText(hot.label).width;
        const lx = Math.min(Math.max(state.mouse.x + 14, 8), W - tw - 28);
        const ly = Math.max(state.mouse.y - 30, 8);
        ctx.fillStyle = 'rgba(10, 10, 26, 0.9)';
        rr(ctx, lx, ly, tw + 20, 24, 6);
        ctx.fill();
        ctx.strokeStyle = PALETTE.panelEdge;
        ctx.lineWidth = 1;
        rr(ctx, lx, ly, tw + 20, 24, 6);
        ctx.stroke();
        ctx.fillStyle = PALETTE.text;
        ctx.fillText(hot.label, lx + 10, ly + 17);
      }
    }
  }

  function drawTitle(state, t) {
    drawCliff(state, t);
    ctx.fillStyle = 'rgba(6, 8, 24, 0.55)';
    ctx.fillRect(0, 0, W, STRIP_Y);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = '54px Georgia, serif';
    ctx.fillText('THE GULL WHO LIT THE DAWN', W / 2, 150);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('Mira the ghost gull kept one last cloth dry for forty years. Tonight she lights the dawn.', W / 2, 190);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = PALETTE.dimText;
    ctx.fillText('A point-and-click tale in two scenes — cliff and lamp room.', W / 2, 222);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '20px Georgia, serif';
    const blink = 0.75 + 0.25 * Math.sin(t * 2.5);
    ctx.globalAlpha = blink;
    ctx.fillText('— Click anywhere to begin —', W / 2, 300);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function drawWin(state, t) {
    // Dawn sky over the sea, the lamp still turning.
    const g = ctx.createLinearGradient(0, 0, 0, STRIP_Y);
    g.addColorStop(0, '#5a4a8a');
    g.addColorStop(0.5, '#c96a4a');
    g.addColorStop(1, '#ffd98a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, STRIP_Y);
    ctx.fillStyle = '#fff2c0';
    ctx.beginPath();
    ctx.arc(640, 330, 34, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#e08a4a';
    ctx.fillRect(0, 336, W, 4);
    const sg = ctx.createLinearGradient(0, 340, 0, STRIP_Y);
    sg.addColorStop(0, '#7a5a6a');
    sg.addColorStop(1, '#2a3a5a');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 340, W, STRIP_Y - 340);
    // The lighthouse, small against the dawn, beam still sweeping.
    ctx.save();
    ctx.translate(980, 60);
    ctx.scale(0.62, 0.62);
    ctx.translate(-965, -26);
    lighthouse(state, t);
    ctx.restore();
    ctx.fillStyle = 'rgba(6, 8, 24, 0.45)';
    ctx.fillRect(0, 0, W, STRIP_Y);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff2c0';
    ctx.font = '46px Georgia, serif';
    ctx.fillText('THE LIGHT IS LIT', W / 2, 140);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('Dawn breaks over the black water — Mira\'s light turns, and the ships can see home.', W / 2, 180);
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`The night's work: 8 of 8  ·  Steps: ${state.steps}  ·  Time: ${mins}:${String(secs).padStart(2, '0')}`, W / 2, 224);
    ctx.font = '20px Georgia, serif';
    const blink = 0.75 + 0.25 * Math.sin(t * 2.5);
    ctx.globalAlpha = blink;
    ctx.fillText('— Click anywhere to play again —', W / 2, 300);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function drawFail(state, t) {
    // A dawn that arrived too soon: the sea still dark, the lamp still cold.
    const g = ctx.createLinearGradient(0, 0, 0, STRIP_Y);
    g.addColorStop(0, '#0a0e2a');
    g.addColorStop(0.6, '#3a2a44');
    g.addColorStop(1, '#6a3a34');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, STRIP_Y);
    ctx.fillStyle = '#8a94b8';
    ctx.beginPath();
    ctx.arc(640, 330, 30, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#5a4a52';
    ctx.fillRect(0, 336, W, 4);
    const sg = ctx.createLinearGradient(0, 340, 0, STRIP_Y);
    sg.addColorStop(0, '#1a2233');
    sg.addColorStop(1, '#0a1220');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 340, W, STRIP_Y - 340);
    // The lighthouse, small and dark against the grey dawn.
    ctx.save();
    ctx.translate(980, 60);
    ctx.scale(0.62, 0.62);
    ctx.translate(-965, -26);
    lighthouse(state, t);
    ctx.restore();
    ctx.fillStyle = 'rgba(6, 8, 24, 0.5)';
    ctx.fillRect(0, 0, W, STRIP_Y);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d9c9a0';
    ctx.font = '46px Georgia, serif';
    ctx.fillText('THE DAWN CAME TOO SOON', W / 2, 140);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('Dawn breaks over a dark sea. The light never lit — the ships turn back.', W / 2, 180);
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`The night's work: ${['keyTaken', 'oilTaken', 'clothTaken', 'matchesTaken', 'doorUnlocked', 'lensClean', 'oilFilled', 'lampLit'].filter((k) => state.flags[k]).length} of 8  ·  Steps: ${state.steps}  ·  Night lasted: ${mins}:${String(secs).padStart(2, '0')}`, W / 2, 224);
    ctx.font = '20px Georgia, serif';
    const blink = 0.75 + 0.25 * Math.sin(t * 2.5);
    ctx.globalAlpha = blink;
    ctx.fillText('— Click anywhere to try the night again —', W / 2, 300);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  /** Paint one frame. `time` is seconds; shots pass a fixed time so frames are exact. */
  function draw(state, time) {
    fit();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a0e2a';
    ctx.fillRect(0, 0, W, H);
    if (state.screen === SCREEN_TITLE) {
      drawTitle(state, time);
    } else if (state.screen === SCREEN_WIN) {
      drawWin(state, time);
    } else if (state.screen === SCREEN_FAIL) {
      drawFail(state, time);
    } else if (state.scene === SCENE_CLIFF) {
      drawCliff(state, time);
    } else {
      drawLampRoom(state, time);
    }
    if (state.screen !== SCREEN_TITLE && state.screen !== SCREEN_WIN && state.screen !== SCREEN_FAIL) {
      drawHotspots(state, time);
      drawDialogue(state);
    }
    if (state.screen !== SCREEN_TITLE) drawStrip(state);
    // Vignette.
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  return { draw };
}
