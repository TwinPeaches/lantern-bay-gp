// Twilight bay water, harbor town houses, working quays, planked track, horizontal gantry, lighthouse, and stalls.
import { PALETTE, TRACK, WORLD } from './config.js';

export const LIGHTHOUSE_POS = Object.freeze({ x: 1920, y: 800 });

function traceSpline(ctx, points, offsetD = 0) {
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 1) {
    const p = points[i];
    const x = p.x + p.nx * offsetD;
    const y = p.y + p.ny * offsetD;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawLandmasses(ctx) {
  // Warmer layered twilight bay water
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  grad.addColorStop(0, '#0f2338');
  grad.addColorStop(0.35, '#13334c');
  grad.addColorStop(0.7, '#113a4f');
  grad.addColorStop(1, '#0b2536');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Outer warm harbor ground landmass
  ctx.fillStyle = '#283946';
  ctx.beginPath();
  ctx.moveTo(130, 100);
  ctx.lineTo(2380, 110);
  ctx.quadraticCurveTo(2490, 460, 2440, 1020);
  ctx.quadraticCurveTo(2380, 1540, 1790, 1580);
  ctx.lineTo(260, 1560);
  ctx.quadraticCurveTo(120, 1420, 140, 940);
  ctx.closePath();
  ctx.fill();

  // Inner harbor bay water
  ctx.fillStyle = '#0f3447';
  ctx.beginPath();
  ctx.moveTo(880, 500);
  ctx.lineTo(1760, 500);
  ctx.quadraticCurveTo(2060, 600, 1990, 930);
  ctx.quadraticCurveTo(1900, 1210, 1420, 1240);
  ctx.quadraticCurveTo(920, 1240, 810, 1080);
  ctx.quadraticCurveTo(920, 870, 750, 670);
  ctx.closePath();
  ctx.fill();

  // Warmer shallow water band along inner quay
  ctx.strokeStyle = 'rgba(38, 104, 126, 0.45)';
  ctx.lineWidth = 42;
  ctx.stroke();

  // Stone quay rim around the inner basin
  ctx.strokeStyle = PALETTE.quayStone;
  ctx.lineWidth = 22;
  ctx.stroke();
  ctx.strokeStyle = '#5a7084';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Central lantern island in the inner bay
  ctx.fillStyle = '#2c4750';
  ctx.beginPath();
  ctx.ellipse(1340, 875, 200, 115, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4e6f7a';
  ctx.lineWidth = 6;
  ctx.stroke();
}

function drawHouse(ctx, x, y, w, h, roofColor, wallColor, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Shadow
  ctx.fillStyle = 'rgba(8, 16, 26, 0.48)';
  ctx.fillRect(-w * 0.5 + 5, -h * 0.5 + 6, w, h);
  // Walls
  ctx.fillStyle = wallColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
  ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
  // Pitched roof
  ctx.fillStyle = roofColor;
  ctx.fillRect(-w * 0.5 - 3, -h * 0.5 - 3, w + 6, h * 0.68);
  ctx.strokeRect(-w * 0.5 - 3, -h * 0.5 - 3, w + 6, h * 0.68);
  // Roof ridge
  ctx.strokeStyle = 'rgba(251, 243, 228, 0.35)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.16);
  ctx.lineTo(w * 0.5, -h * 0.16);
  ctx.stroke();
  // Chimney
  ctx.fillStyle = '#5c3828';
  ctx.fillRect(w * 0.2, -h * 0.45, 10, 10);
  // Lit warm windows
  ctx.fillStyle = '#ffcf66';
  ctx.fillRect(-w * 0.32, h * 0.22, 12, 9);
  ctx.fillRect(w * 0.12, h * 0.22, 12, 9);
  ctx.restore();
}

function drawTownAndQuays(ctx) {
  // North town row behind start/finish straight
  const northHouses = [
    { x: 640, y: 180, w: 68, h: 46, roof: '#b84a39', wall: '#d9c4a9' },
    { x: 740, y: 175, w: 74, h: 50, roof: '#466c7a', wall: '#e6d5bc' },
    { x: 845, y: 182, w: 64, h: 44, roof: '#c76c3b', wall: '#d4be9e' },
    { x: 1555, y: 180, w: 72, h: 48, roof: '#b84a39', wall: '#e6d5bc' },
    { x: 1660, y: 176, w: 66, h: 46, roof: '#466c7a', wall: '#d9c4a9' },
    { x: 1765, y: 184, w: 70, h: 48, roof: '#c76c3b', wall: '#e6d5bc' },
    { x: 1875, y: 190, w: 64, h: 44, roof: '#b84a39', wall: '#d4be9e' },
  ];
  for (let i = 0; i < northHouses.length; i += 1) {
    const h = northHouses[i];
    drawHouse(ctx, h.x, h.y, h.w, h.h, h.roof, h.wall);
  }

  // Festoon lights between north town houses
  ctx.strokeStyle = 'rgba(255, 206, 102, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(640, 204);
  ctx.lineTo(845, 204);
  ctx.moveTo(1555, 204);
  ctx.lineTo(1875, 212);
  ctx.stroke();
  for (let lx = 650; lx <= 840; lx += 24) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(lx, 205, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let lx = 1565; lx <= 1870; lx += 24) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(lx, 206, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // South & west town cottages
  drawHouse(ctx, 1180, 1525, 76, 48, '#b84a39', '#e6d5bc');
  drawHouse(ctx, 1290, 1528, 70, 46, '#466c7a', '#d9c4a9');
  drawHouse(ctx, 1400, 1524, 72, 48, '#c76c3b', '#e6d5bc');
  drawHouse(ctx, 205, 480, 62, 46, '#466c7a', '#e6d5bc', 0.12);
  drawHouse(ctx, 200, 960, 64, 48, '#b84a39', '#d9c4a9', -0.08);
  drawHouse(ctx, 2380, 680, 62, 46, '#c76c3b', '#e6d5bc', 0.1);

  // Working wooden piers jutting into the inner harbor bay
  const piers = [
    { x: 1080, y: 500, w: 34, h: 68 },
    { x: 1520, y: 500, w: 34, h: 72 },
    { x: 1920, y: 800, w: 72, h: 38, horiz: true },
    { x: 1620, y: 1170, w: 34, h: 66 },
    { x: 1140, y: 1180, w: 34, h: 66 },
  ];
  for (let i = 0; i < piers.length; i += 1) {
    const p = piers[i];
    ctx.fillStyle = '#73492c';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.fillRect(p.x - p.w * 0.5, p.y - (p.horiz ? p.h * 0.5 : 0), p.w, p.h);
    ctx.strokeRect(p.x - p.w * 0.5, p.y - (p.horiz ? p.h * 0.5 : 0), p.w, p.h);
  }

  // Crates, rope coils, and buoys near quays
  const crates = [
    { x: 1068, y: 515 },
    { x: 1094, y: 518 },
    { x: 1508, y: 520 },
    { x: 1895, y: 790 },
    { x: 1608, y: 1205 },
  ];
  for (let i = 0; i < crates.length; i += 1) {
    const c = crates[i];
    ctx.fillStyle = '#a86f3e';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.fillRect(c.x - 6, c.y - 6, 12, 12);
    ctx.strokeRect(c.x - 6, c.y - 6, 12, 12);
  }

  // Harbor buoys
  const buoys = [
    { x: 980, y: 630 },
    { x: 1790, y: 620 },
    { x: 1760, y: 1080 },
    { x: 1020, y: 1090 },
  ];
  for (let i = 0; i < buoys.length; i += 1) {
    const b = buoys[i];
    ctx.fillStyle = PALETTE.curbRed;
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawTrackSurface(ctx, track) {
  const pts = track.points;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  traceSpline(ctx, pts);
  ctx.strokeStyle = 'rgba(8, 17, 28, 0.55)';
  ctx.lineWidth = TRACK.width + 42;
  ctx.stroke();

  traceSpline(ctx, pts);
  ctx.strokeStyle = PALETTE.curbCream;
  ctx.lineWidth = TRACK.width + TRACK.curbWidth * 2;
  ctx.stroke();

  traceSpline(ctx, pts);
  ctx.setLineDash([28, 28]);
  ctx.strokeStyle = PALETTE.curbRed;
  ctx.lineWidth = TRACK.width + TRACK.curbWidth * 2;
  ctx.stroke();
  ctx.setLineDash([]);

  traceSpline(ctx, pts);
  ctx.strokeStyle = PALETTE.boardBase;
  ctx.lineWidth = TRACK.width;
  ctx.stroke();

  traceSpline(ctx, pts);
  ctx.strokeStyle = PALETTE.boardLight;
  ctx.lineWidth = TRACK.width - 34;
  ctx.globalAlpha = 0.35;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = PALETTE.boardSeam;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.32;
  const hw = TRACK.halfWidth - 4;
  for (let i = 0; i < pts.length; i += 6) {
    const p = pts[i];
    ctx.beginPath();
    ctx.moveTo(p.x - p.nx * hw, p.y - p.ny * hw);
    ctx.lineTo(p.x + p.nx * hw, p.y + p.ny * hw);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (const side of [-1, 1]) {
    traceSpline(ctx, pts, side * (TRACK.halfWidth - 4));
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  traceSpline(ctx, pts);
  ctx.setLineDash([18, 26]);
  ctx.strokeStyle = 'rgba(251, 243, 228, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawStartLine(ctx, track) {
  const s0 = track.sampleAt(0);
  ctx.save();
  ctx.translate(s0.x, s0.y);
  ctx.rotate(s0.angle);
  const rows = 2;
  const cols = 10;
  const cellW = 10;
  const cellH = (TRACK.width - 12) / cols;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      ctx.fillStyle = (r + c) % 2 === 0 ? PALETTE.cream : PALETTE.ink;
      ctx.fillRect(-cellW + r * cellW, -(TRACK.halfWidth - 6) + c * cellH, cellW, cellH + 0.5);
    }
  }
  ctx.restore();
}

function drawMarketStall(ctx, x, y, angle, stripeA, stripeB) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(8, 16, 26, 0.45)';
  ctx.fillRect(-34, -18, 74, 44);
  ctx.fillStyle = '#5c3823';
  ctx.fillRect(-34, -18, 68, 36);

  const stripes = 5;
  const sw = 68 / stripes;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.fillRect(-34 + i * sw, -20, sw + 0.5, 32);
    ctx.beginPath();
    ctx.arc(-34 + (i + 0.5) * sw, 12, sw * 0.5, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(-34, -20, 68, 32);

  // Crate and glowing lantern beside stall
  ctx.fillStyle = '#a86f3e';
  ctx.fillRect(-44, 2, 10, 10);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(38, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLighthouseBase(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#334652';
  ctx.beginPath();
  ctx.ellipse(0, 4, 52, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(8, 16, 26, 0.45)';
  ctx.beginPath();
  ctx.ellipse(10, 10, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.curbRed;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function buildStaticTrackCanvas(track) {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext('2d');

  drawLandmasses(ctx);
  drawTownAndQuays(ctx);
  drawTrackSurface(ctx, track);
  drawStartLine(ctx, track);

  // Market stalls flanking both sides of the western chicane & north promenade
  drawMarketStall(ctx, 295, 580, 0.25, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 325, 760, -0.18, PALETTE.mint, PALETTE.cream);
  drawMarketStall(ctx, 430, 910, 0.32, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 730, 735, 0.42, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 645, 535, -0.35, PALETTE.mint, PALETTE.cream);
  drawMarketStall(ctx, 815, 920, -0.22, PALETTE.mint, PALETTE.cream);

  // North promenade stalls
  drawMarketStall(ctx, 975, 240, 0, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 1085, 240, 0, PALETTE.mint, PALETTE.cream);
  drawMarketStall(ctx, 1435, 240, 0, PALETTE.curbRed, PALETTE.cream);

  // Striped lighthouse on the eastern seaside pier (in frame for pack shot)
  drawLighthouseBase(ctx, LIGHTHOUSE_POS.x, LIGHTHOUSE_POS.y);

  return canvas;
}

export function drawWaterShimmer(ctx, time) {
  ctx.save();
  // Ripples & warm lantern reflection ribbons in the bay
  for (let i = 0; i < 36; i += 1) {
    const x = 920 + ((i * 179) % 1020);
    const y = 550 + ((i * 131) % 620);
    const len = 24 + Math.sin(time * 2.1 + i) * 12;
    const alpha = 0.22 + 0.14 * Math.sin(time * 1.7 + i * 1.3);
    ctx.strokeStyle = i % 2 === 0 ? PALETTE.gold : '#6fd2eb';
    ctx.globalAlpha = Math.max(0.08, alpha);
    ctx.lineWidth = i % 2 === 0 ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.moveTo(x - len, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLighthouseBeam(ctx, time) {
  const { x: lx, y: ly } = LIGHTHOUSE_POS;
  const angle = 0.35 + Math.sin(time * 0.65) * 0.55;
  ctx.save();
  ctx.translate(lx, ly);
  ctx.rotate(angle);
  const grad = ctx.createLinearGradient(0, 0, 440, 0);
  grad.addColorStop(0, 'rgba(246, 185, 69, 0.42)');
  grad.addColorStop(1, 'rgba(246, 185, 69, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(440, -105);
  ctx.lineTo(440, 105);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawTidePads(ctx, pads, time) {
  for (let i = 0; i < pads.length; i += 1) {
    const pad = pads[i];
    ctx.save();
    ctx.translate(pad.x, pad.y);
    ctx.rotate(pad.angle);
    ctx.fillStyle = 'rgba(20, 62, 74, 0.85)';
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-28, -20, 56, 40, 8);
    ctx.fill();
    ctx.stroke();

    const pulse = (time * 3) % 1;
    for (let c = -1; c <= 1; c += 1) {
      const cx = c * 14 + pulse * 6 - 3;
      ctx.strokeStyle = c === 1 ? '#ffffff' : PALETTE.cyan;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 6, -11);
      ctx.lineTo(cx + 4, 0);
      ctx.lineTo(cx - 6, 11);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawStartGantry(ctx, track, time) {
  const s0 = track.sampleAt(0);
  const hw = TRACK.halfWidth + 20;

  ctx.save();
  ctx.translate(s0.x, s0.y);

  // Checkered overhead arch wire across the track (vertical in world space, no sideways text)
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-5, -hw, 10, hw * 2);
  const cells = 14;
  const ch = (hw * 2) / cells;
  for (let i = 0; i < cells; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.cream : PALETTE.curbRed;
    ctx.fillRect(-4, -hw + i * ch, 8, ch);
  }

  // Two lantern-topped posts
  for (const side of [-1, 1]) {
    const py = side * hw;
    ctx.fillStyle = '#472a1c';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, py, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const glow = ctx.createRadialGradient(0, py, 2, 0, py, 32);
    glow.addColorStop(0, 'rgba(255, 196, 86, 0.9)');
    glow.addColorStop(1, 'rgba(255, 150, 54, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, py, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(0, py, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Horizontal cream banner with coral border reading left-to-right across the top beam
  const bw = 270;
  const bh = 36;
  const bx = -bw * 0.5;
  const by = -hw - 42;

  // Support struts from top post to banner
  ctx.strokeStyle = '#472a1c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-40, -hw);
  ctx.lineTo(-40, by + bh);
  ctx.moveTo(40, -hw);
  ctx.lineTo(40, by + bh);
  ctx.stroke();

  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.coral;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LANTERN BAY GRAND PRIX', 0, by + bh * 0.5 + 1);

  const pulse = 0.72 + 0.28 * Math.sin(time * 3.2);
  ctx.fillStyle = `rgba(255, 208, 102, ${pulse})`;
  for (let b = -3; b <= 3; b += 1) {
    ctx.beginPath();
    ctx.arc(b * 36, by - 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
