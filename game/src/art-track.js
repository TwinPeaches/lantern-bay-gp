// High-contrast twilight water bands, continuous shoreline, 30x140 reflections, 1.5x town & quay props close to curbs.
import { PALETTE, TRACK, WORLD } from './config.js';
import { hash2D } from './random.js';

export const LIGHTHOUSE_POS = Object.freeze({ x: 1920, y: 800 });
export const BEACON_POS = Object.freeze({ x: 1340, y: 875 });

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

function drawWaterTextures(ctx) {
  // Lighter mid-teal base so bands and highlights read at 30% thumbnail scale
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  grad.addColorStop(0, '#1b5873');
  grad.addColorStop(0.38, '#236e8a');
  grad.addColorStop(0.72, '#1f647e');
  grad.addColorStop(1, '#164d64');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Broad soft tonal pools across sea & harbor bay
  for (let i = 0; i < 20; i += 1) {
    const bx = hash2D(i, 1, 7) * WORLD.width;
    const by = hash2D(i, 2, 7) * WORLD.height;
    const rx = 240 + hash2D(i, 3, 7) * 240;
    const ry = 100 + hash2D(i, 4, 7) * 100;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(66, 160, 184, 0.28)' : 'rgba(18, 62, 84, 0.26)';
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, hash2D(i, 5, 7) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Short thick wave crests (>= 24 world units) with lighter edge
  ctx.lineCap = 'round';
  for (let i = 0; i < 160; i += 1) {
    const x = hash2D(i, 11, 13) * WORLD.width;
    const y = hash2D(i, 12, 13) * WORLD.height;
    const len = 24 + hash2D(i, 13, 13) * 26;
    ctx.strokeStyle = 'rgba(22, 76, 98, 0.45)';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(x - len * 0.5, y + 2);
    ctx.lineTo(x + len * 0.5, y + 2);
    ctx.stroke();

    ctx.strokeStyle = i % 2 === 0 ? 'rgba(155, 227, 245, 0.36)' : 'rgba(104, 194, 218, 0.34)';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(x - len * 0.5, y);
    ctx.lineTo(x + len * 0.5, y);
    ctx.stroke();
  }
}

function drawShorelinePath(ctx, traceFn) {
  // Bright shallow-water rim
  traceFn();
  ctx.strokeStyle = 'rgba(64, 172, 188, 0.5)';
  ctx.lineWidth = 58;
  ctx.stroke();

  // Cream foam edge
  traceFn();
  ctx.strokeStyle = 'rgba(228, 246, 248, 0.5)';
  ctx.lineWidth = 32;
  ctx.stroke();

  // Warm sand strip
  traceFn();
  ctx.strokeStyle = '#9e8564';
  ctx.lineWidth = 24;
  ctx.stroke();

  // Wet-rock stone quay edge
  traceFn();
  ctx.strokeStyle = '#4a5c6c';
  ctx.lineWidth = 12;
  ctx.stroke();
}

function drawSandbarsRocksKelp(ctx) {
  const shoals = [
    { x: 1030, y: 690, rx: 95, ry: 42 },
    { x: 1680, y: 650, rx: 105, ry: 44 },
    { x: 1700, y: 1070, rx: 100, ry: 42 },
    { x: 1050, y: 1060, rx: 90, ry: 38 },
  ];
  for (let i = 0; i < shoals.length; i += 1) {
    const s = shoals[i];
    ctx.fillStyle = 'rgba(68, 172, 188, 0.42)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.rx + 26, s.ry + 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(176, 152, 114, 0.48)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.rx, s.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 40; i += 1) {
    const rx = 860 + hash2D(i, 21, 5) * 1120;
    const ry = 530 + hash2D(i, 22, 5) * 670;
    if (i % 3 === 0) {
      ctx.strokeStyle = 'rgba(68, 156, 118, 0.6)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(rx - 18, ry);
      ctx.quadraticCurveTo(rx, ry - 9, rx + 18, ry + 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#4a6270';
      ctx.beginPath();
      ctx.arc(rx, ry, 8 + (i % 4), 0, Math.PI * 2);
      ctx.arc(rx + 9, ry + 4, 6 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawLandmasses(ctx) {
  drawWaterTextures(ctx);

  const traceOuter = () => {
    ctx.beginPath();
    ctx.moveTo(110, 80);
    ctx.lineTo(2400, 95);
    ctx.quadraticCurveTo(2510, 460, 2450, 1040);
    ctx.quadraticCurveTo(2390, 1560, 1790, 1600);
    ctx.lineTo(240, 1580);
    ctx.quadraticCurveTo(100, 1420, 120, 940);
    ctx.closePath();
  };
  drawShorelinePath(ctx, traceOuter);
  traceOuter();
  ctx.fillStyle = '#334a58';
  ctx.fill();

  for (let i = 0; i < 48; i += 1) {
    const px = 200 + hash2D(i, 31, 9) * 2160;
    const py = 130 + hash2D(i, 32, 9) * 1400;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(72, 98, 110, 0.35)' : 'rgba(42, 62, 74, 0.35)';
    ctx.beginPath();
    ctx.ellipse(px, py, 75 + (i % 5) * 20, 48 + (i % 4) * 14, (i % 3) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const traceInnerBay = () => {
    ctx.beginPath();
    ctx.moveTo(880, 500);
    ctx.lineTo(1760, 500);
    ctx.quadraticCurveTo(2060, 600, 1990, 930);
    ctx.quadraticCurveTo(1900, 1210, 1420, 1240);
    ctx.quadraticCurveTo(920, 1240, 810, 1080);
    ctx.quadraticCurveTo(920, 870, 750, 670);
    ctx.closePath();
  };
  traceInnerBay();
  ctx.fillStyle = '#1b5a74';
  ctx.fill();
  drawShorelinePath(ctx, traceInnerBay);

  drawSandbarsRocksKelp(ctx);

  // Central lantern island with bright shallow rim & sand edge
  const traceIsland = () => {
    ctx.beginPath();
    ctx.ellipse(1340, 875, 200, 115, -0.06, 0, Math.PI * 2);
  };
  drawShorelinePath(ctx, traceIsland);
  traceIsland();
  ctx.fillStyle = '#3a5e66';
  ctx.fill();
}

export function drawAmberReflection(ctx, x, y, width = 30, height = 140) {
  const head = ctx.createRadialGradient(x, y, 2, x, y, width * 0.9);
  head.addColorStop(0, 'rgba(255, 224, 124, 0.72)');
  head.addColorStop(1, 'rgba(255, 196, 86, 0)');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.arc(x, y, width * 0.9, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createLinearGradient(x, y, x, y + height);
  grad.addColorStop(0, 'rgba(255, 204, 92, 0.56)');
  grad.addColorStop(0.5, 'rgba(255, 154, 64, 0.28)');
  grad.addColorStop(1, 'rgba(255, 154, 64, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, y + height * 0.45, width * 0.5, height * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHouse(ctx, x, y, w, h, roofColor, wallColor, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(8, 16, 26, 0.5)';
  ctx.fillRect(-w * 0.5 + 7, -h * 0.5 + 8, w, h);
  ctx.fillStyle = wallColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.4;
  ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
  ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);

  ctx.fillStyle = roofColor;
  ctx.fillRect(-w * 0.5 - 4, -h * 0.5 - 4, w + 8, h * 0.68);
  ctx.strokeRect(-w * 0.5 - 4, -h * 0.5 - 4, w + 8, h * 0.68);
  ctx.strokeStyle = 'rgba(251, 243, 228, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.16);
  ctx.lineTo(w * 0.5, -h * 0.16);
  ctx.stroke();

  // Chimney
  ctx.fillStyle = '#5c3828';
  ctx.fillRect(w * 0.22, -h * 0.46, 14, 14);
  // Bright lit windows
  ctx.fillStyle = '#ffd26a';
  ctx.fillRect(-w * 0.34, h * 0.18, 18, 13);
  ctx.fillRect(w * 0.12, h * 0.18, 18, 13);
  ctx.restore();
}

function drawPalmOrHedge(ctx, x, y, isPalm) {
  ctx.save();
  ctx.translate(x, y);
  if (isPalm) {
    ctx.fillStyle = 'rgba(8, 16, 26, 0.38)';
    ctx.beginPath();
    ctx.arc(6, 7, 25, 0, Math.PI * 2);
    ctx.fill();
    for (let f = 0; f < 5; f += 1) {
      const a = (f / 5) * Math.PI * 2 + 0.3;
      ctx.fillStyle = f % 2 === 0 ? '#2f7a64' : '#409c7e';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 14, Math.sin(a) * 14, 17, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#73492c';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2d7560';
    ctx.beginPath();
    ctx.arc(-9, 0, 13, 0, Math.PI * 2);
    ctx.arc(7, -3, 14, 0, Math.PI * 2);
    ctx.arc(3, 8, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMarketStall(ctx, x, y, angle, stripeA, stripeB) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(8, 16, 26, 0.48)';
  ctx.fillRect(-46, -24, 98, 56);
  ctx.fillStyle = '#5c3823';
  ctx.fillRect(-46, -24, 92, 48);

  const stripes = 5;
  const sw = 92 / stripes;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.fillRect(-46 + i * sw, -26, sw + 0.5, 42);
    ctx.beginPath();
    ctx.arc(-46 + (i + 0.5) * sw, 16, sw * 0.5, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(-46, -26, 92, 42);

  ctx.fillStyle = '#b37844';
  ctx.fillRect(-58, 2, 13, 13);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(52, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTownAndQuays(ctx, track) {
  // Continuous 1.5x inland town ribbon 55-85 units from the outer curb (d = -138)
  const roofs = ['#b84a39', '#466c7a', '#c76c3b'];
  const walls = ['#e6d5bc', '#d9c4a9', '#eedec5'];
  for (let i = 0; i < 28; i += 1) {
    const frac = (i + 0.35) / 28;
    // Leave space around start gantry & chicane stalls
    if (frac < 0.03 || frac > 0.96 || (frac > 0.68 && frac < 0.86)) continue;
    const pose = track.toWorld(frac * track.totalLength, -138);
    drawHouse(ctx, pose.x, pose.y, 98, 66, roofs[i % 3], walls[i % 3], pose.angle);

    // Garden wall & hedge between houses
    const nextPose = track.toWorld(((i + 0.85) / 28) * track.totalLength, -124);
    drawPalmOrHedge(ctx, nextPose.x, nextPose.y, i % 2 === 0);

    // Lamp post with warm halo
    const lampPose = track.toWorld(((i + 0.65) / 28) * track.totalLength, -104);
    const glow = ctx.createRadialGradient(lampPose.x, lampPose.y, 2, lampPose.x, lampPose.y, 24);
    glow.addColorStop(0, 'rgba(255, 208, 102, 0.75)');
    glow.addColorStop(1, 'rgba(255, 160, 64, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lampPose.x, lampPose.y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(lampPose.x, lampPose.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Extra houses directly behind north start straight & south promenade
  drawHouse(ctx, 740, 215, 104, 68, '#b84a39', '#e6d5bc');
  drawHouse(ctx, 860, 210, 98, 66, '#466c7a', '#d9c4a9');
  drawHouse(ctx, 1630, 212, 102, 68, '#c76c3b', '#e6d5bc');
  drawHouse(ctx, 1750, 215, 96, 66, '#b84a39', '#d9c4a9');

  // Market stalls flanking BOTH sides of the western chicane & north straight
  drawMarketStall(ctx, 290, 560, 0.25, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 325, 760, -0.18, PALETTE.mint, PALETTE.cream);
  drawMarketStall(ctx, 430, 920, 0.32, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 735, 735, 0.42, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 645, 530, -0.35, PALETTE.mint, PALETTE.cream);
  drawMarketStall(ctx, 810, 910, -0.22, PALETTE.mint, PALETTE.cream);
  drawMarketStall(ctx, 985, 242, 0, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 1105, 242, 0, PALETTE.mint, PALETTE.cream);
  drawMarketStall(ctx, 1435, 242, 0, PALETTE.curbRed, PALETTE.cream);

  // Working wooden piers (1.4x larger) jutting into the harbor bay with 30x140 amber reflections
  const piers = [
    { x: 1080, y: 492, w: 46, h: 86 },
    { x: 1320, y: 492, w: 44, h: 80 },
    { x: 1540, y: 492, w: 46, h: 88 },
    { x: 1920, y: 800, w: 88, h: 48, horiz: true },
    { x: 1790, y: 1120, w: 44, h: 80 },
    { x: 1560, y: 1180, w: 46, h: 84 },
    { x: 1140, y: 1185, w: 46, h: 84 },
    { x: 930, y: 1060, w: 72, h: 42, horiz: true },
  ];
  for (let i = 0; i < piers.length; i += 1) {
    const p = piers[i];
    const px = p.x - p.w * 0.5;
    const py = p.horiz ? p.y - p.h * 0.5 : p.y;
    ctx.fillStyle = '#7b4e30';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.fillRect(px, py, p.w, p.h);
    ctx.strokeRect(px, py, p.w, p.h);

    // Pier lantern & 30x140 amber water reflection
    const lx = p.horiz ? px + p.w - 6 : p.x;
    const ly = p.horiz ? p.y : py + p.h - 6;
    drawAmberReflection(ctx, lx, ly + 8, 32, 140);
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(lx, ly, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Harbor buoys
  const buoys = [
    { x: 980, y: 630 },
    { x: 1790, y: 620 },
    { x: 1760, y: 1080 },
    { x: 1020, y: 1090 },
    { x: 1450, y: 615 },
    { x: 1220, y: 1125 },
  ];
  for (let i = 0; i < buoys.length; i += 1) {
    const b = buoys[i];
    ctx.fillStyle = PALETTE.curbRed;
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 9, 0, Math.PI * 2);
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
  ctx.strokeStyle = '#d48954';
  ctx.lineWidth = TRACK.width;
  ctx.stroke();

  traceSpline(ctx, pts);
  ctx.strokeStyle = '#e5a16a';
  ctx.lineWidth = TRACK.width - 34;
  ctx.globalAlpha = 0.42;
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

function drawLighthouseBase(ctx, x, y, radius = 34) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3c5360';
  ctx.beginPath();
  ctx.ellipse(0, 4, radius * 1.8, radius * 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(8, 16, 26, 0.45)';
  ctx.beginPath();
  ctx.ellipse(8, 8, radius * 1.05, radius * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.curbRed;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function buildStaticTrackCanvas(track) {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext('2d');

  drawLandmasses(ctx);
  drawTownAndQuays(ctx, track);
  drawTrackSurface(ctx, track);
  drawStartLine(ctx, track);

  drawLighthouseBase(ctx, LIGHTHOUSE_POS.x, LIGHTHOUSE_POS.y, 34);
  drawLighthouseBase(ctx, BEACON_POS.x, BEACON_POS.y, 22);

  return canvas;
}

export function drawWaterShimmer(ctx, time) {
  ctx.save();
  for (let i = 0; i < 52; i += 1) {
    const x = 880 + ((i * 179) % 1080);
    const y = 540 + ((i * 131) % 640);
    const len = 26 + Math.sin(time * 2.1 + i) * 12;
    const alpha = 0.24 + 0.14 * Math.sin(time * 1.7 + i * 1.3);
    ctx.strokeStyle = i % 2 === 0 ? PALETTE.gold : '#8be0f5';
    ctx.globalAlpha = Math.max(0.1, alpha);
    ctx.lineWidth = i % 2 === 0 ? 4.2 : 3.0;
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
  grad.addColorStop(0, 'rgba(246, 185, 69, 0.45)');
  grad.addColorStop(1, 'rgba(246, 185, 69, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(440, -110);
  ctx.lineTo(440, 110);
  ctx.lineTo(0, 12);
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

  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-5, -hw, 10, hw * 2);
  const cells = 14;
  const ch = (hw * 2) / cells;
  for (let i = 0; i < cells; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.cream : PALETTE.curbRed;
    ctx.fillRect(-4, -hw + i * ch, 8, ch);
  }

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

  const bw = 270;
  const bh = 36;
  const bx = -bw * 0.5;
  const by = -hw - 42;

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
