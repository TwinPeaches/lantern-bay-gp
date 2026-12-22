// Layered twilight water, sandbars, reflections, continuous town ribbon, working quays, planked track, horizontal gantry, lighthouses, and stalls.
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
  // Lifted layered twilight water
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  grad.addColorStop(0, '#14314a');
  grad.addColorStop(0.35, '#194561');
  grad.addColorStop(0.7, '#174f68');
  grad.addColorStop(1, '#10354b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Broad soft tonal bands across the sea & bay
  for (let i = 0; i < 16; i += 1) {
    const bx = hash2D(i, 1, 7) * WORLD.width;
    const by = hash2D(i, 2, 7) * WORLD.height;
    const rx = 180 + hash2D(i, 3, 7) * 240;
    const ry = 70 + hash2D(i, 4, 7) * 90;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(42, 114, 140, 0.22)' : 'rgba(14, 42, 64, 0.24)';
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, hash2D(i, 5, 7) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Long horizontal ripple dashes & small wave crests across open water
  ctx.lineCap = 'round';
  for (let i = 0; i < 240; i += 1) {
    const x = hash2D(i, 11, 13) * WORLD.width;
    const y = hash2D(i, 12, 13) * WORLD.height;
    const len = 18 + hash2D(i, 13, 13) * 34;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(130, 212, 235, 0.2)' : 'rgba(72, 152, 180, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - len * 0.5, y);
    ctx.lineTo(x + len * 0.5, y);
    ctx.stroke();
  }
}

function drawSandbarsRocksKelp(ctx) {
  // Sandbars & shallow shoals in outer sea & inner bay
  const shoals = [
    { x: 1030, y: 690, rx: 85, ry: 34 },
    { x: 1680, y: 650, rx: 95, ry: 38 },
    { x: 1700, y: 1070, rx: 90, ry: 36 },
    { x: 1050, y: 1060, rx: 80, ry: 32 },
    { x: 2470, y: 420, rx: 75, ry: 120 },
    { x: 2480, y: 1120, rx: 85, ry: 140 },
    { x: 120, y: 800, rx: 65, ry: 150 },
  ];
  for (let i = 0; i < shoals.length; i += 1) {
    const s = shoals[i];
    ctx.fillStyle = 'rgba(54, 132, 146, 0.34)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.rx + 22, s.ry + 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(116, 148, 134, 0.35)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.rx, s.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Scattered rock clusters & floating kelp/foam
  for (let i = 0; i < 36; i += 1) {
    const rx = 860 + hash2D(i, 21, 5) * 1120;
    const ry = 530 + hash2D(i, 22, 5) * 670;
    if (i % 3 === 0) {
      // Kelp ribbon
      ctx.strokeStyle = 'rgba(56, 126, 98, 0.55)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(rx - 14, ry);
      ctx.quadraticCurveTo(rx, ry - 7, rx + 14, ry + 2);
      ctx.stroke();
    } else {
      // Small rock cluster
      ctx.fillStyle = '#3c5360';
      ctx.beginPath();
      ctx.arc(rx, ry, 6 + (i % 4), 0, Math.PI * 2);
      ctx.arc(rx + 7, ry + 3, 4 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawLandmasses(ctx) {
  drawWaterTextures(ctx);

  // Outer warm harbor ground landmass with subtle tonal courtyard patches
  ctx.fillStyle = '#2d414f';
  ctx.beginPath();
  ctx.moveTo(110, 80);
  ctx.lineTo(2400, 95);
  ctx.quadraticCurveTo(2510, 460, 2450, 1040);
  ctx.quadraticCurveTo(2390, 1560, 1790, 1600);
  ctx.lineTo(240, 1580);
  ctx.quadraticCurveTo(100, 1420, 120, 940);
  ctx.closePath();
  ctx.fill();

  // Shallow-water turquoise glow ring around outer peninsula
  ctx.strokeStyle = 'rgba(58, 146, 162, 0.35)';
  ctx.lineWidth = 26;
  ctx.stroke();

  // Textured ground patches on the peninsula
  for (let i = 0; i < 42; i += 1) {
    const px = 220 + hash2D(i, 31, 9) * 2120;
    const py = 140 + hash2D(i, 32, 9) * 1380;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(62, 86, 98, 0.32)' : 'rgba(36, 54, 66, 0.32)';
    ctx.beginPath();
    ctx.ellipse(px, py, 65 + (i % 5) * 18, 42 + (i % 4) * 12, (i % 3) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner harbor bay water
  ctx.fillStyle = '#14445c';
  ctx.beginPath();
  ctx.moveTo(880, 500);
  ctx.lineTo(1760, 500);
  ctx.quadraticCurveTo(2060, 600, 1990, 930);
  ctx.quadraticCurveTo(1900, 1210, 1420, 1240);
  ctx.quadraticCurveTo(920, 1240, 810, 1080);
  ctx.quadraticCurveTo(920, 870, 750, 670);
  ctx.closePath();
  ctx.fill();

  // Shallow-water glow ring around inner quay
  ctx.strokeStyle = 'rgba(64, 154, 170, 0.45)';
  ctx.lineWidth = 44;
  ctx.stroke();

  // Stone quay rim around the inner basin
  ctx.strokeStyle = '#3f5060';
  ctx.lineWidth = 24;
  ctx.stroke();
  ctx.strokeStyle = '#688096';
  ctx.lineWidth = 4;
  ctx.stroke();

  drawSandbarsRocksKelp(ctx);

  // Central lantern island in the inner bay with shallow-water ring
  ctx.fillStyle = 'rgba(64, 154, 170, 0.38)';
  ctx.beginPath();
  ctx.ellipse(1340, 875, 226, 136, -0.06, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#33525b';
  ctx.beginPath();
  ctx.ellipse(1340, 875, 200, 115, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5d828e';
  ctx.lineWidth = 6;
  ctx.stroke();
}

function drawAmberReflection(ctx, x, y, width = 18, height = 64) {
  const grad = ctx.createLinearGradient(x, y, x, y + height);
  grad.addColorStop(0, 'rgba(255, 198, 86, 0.48)');
  grad.addColorStop(0.55, 'rgba(255, 154, 64, 0.22)');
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
  ctx.fillStyle = 'rgba(8, 16, 26, 0.48)';
  ctx.fillRect(-w * 0.5 + 5, -h * 0.5 + 6, w, h);
  ctx.fillStyle = wallColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
  ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);

  ctx.fillStyle = roofColor;
  ctx.fillRect(-w * 0.5 - 3, -h * 0.5 - 3, w + 6, h * 0.68);
  ctx.strokeRect(-w * 0.5 - 3, -h * 0.5 - 3, w + 6, h * 0.68);
  ctx.strokeStyle = 'rgba(251, 243, 228, 0.35)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.16);
  ctx.lineTo(w * 0.5, -h * 0.16);
  ctx.stroke();

  ctx.fillStyle = '#5c3828';
  ctx.fillRect(w * 0.2, -h * 0.45, 10, 10);
  ctx.fillStyle = '#ffcf66';
  ctx.fillRect(-w * 0.32, h * 0.22, 12, 9);
  ctx.fillRect(w * 0.12, h * 0.22, 12, 9);
  ctx.restore();
}

function drawPalmOrHedge(ctx, x, y, isPalm) {
  ctx.save();
  ctx.translate(x, y);
  if (isPalm) {
    ctx.fillStyle = 'rgba(8, 16, 26, 0.35)';
    ctx.beginPath();
    ctx.arc(5, 6, 18, 0, Math.PI * 2);
    ctx.fill();
    for (let f = 0; f < 5; f += 1) {
      const a = (f / 5) * Math.PI * 2 + 0.3;
      ctx.fillStyle = f % 2 === 0 ? '#2f7a64' : '#3d9478';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 10, Math.sin(a) * 10, 12, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#73492c';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2b6b59';
    ctx.beginPath();
    ctx.arc(-6, 0, 9, 0, Math.PI * 2);
    ctx.arc(5, -2, 10, 0, Math.PI * 2);
    ctx.arc(2, 6, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBicycleOrSign(ctx, x, y, isBike) {
  ctx.save();
  ctx.translate(x, y);
  if (isBike) {
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-5, 0, 4, 0, Math.PI * 2);
    ctx.arc(6, 0, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(1, -4);
    ctx.lineTo(6, 0);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#5c3823';
    ctx.fillRect(-2, -2, 4, 12);
    ctx.fillStyle = PALETTE.cream;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.fillRect(-10, -8, 20, 9);
    ctx.strokeRect(-10, -8, 20, 9);
  }
  ctx.restore();
}

function drawTownAndQuays(ctx) {
  // Continuous inland town ribbon around the whole circuit
  const houses = [
    // North quay town row
    { x: 480, y: 195, w: 68, h: 46, roof: '#b84a39', wall: '#e6d5bc' },
    { x: 580, y: 185, w: 72, h: 48, roof: '#466c7a', wall: '#d9c4a9' },
    { x: 685, y: 180, w: 68, h: 46, roof: '#c76c3b', wall: '#e6d5bc' },
    { x: 790, y: 176, w: 74, h: 50, roof: '#b84a39', wall: '#d4be9e' },
    { x: 895, y: 182, w: 64, h: 44, roof: '#466c7a', wall: '#e6d5bc' },
    { x: 1555, y: 180, w: 72, h: 48, roof: '#b84a39', wall: '#e6d5bc' },
    { x: 1660, y: 176, w: 66, h: 46, roof: '#466c7a', wall: '#d9c4a9' },
    { x: 1765, y: 184, w: 70, h: 48, roof: '#c76c3b', wall: '#e6d5bc' },
    { x: 1875, y: 192, w: 64, h: 44, roof: '#b84a39', wall: '#d4be9e' },
    { x: 1985, y: 215, w: 68, h: 46, roof: '#466c7a', wall: '#e6d5bc', a: 0.2 },
    // East seaside cottages
    { x: 2365, y: 480, w: 64, h: 46, roof: '#b84a39', wall: '#e6d5bc', a: 0.18 },
    { x: 2395, y: 630, w: 68, h: 48, roof: '#c76c3b', wall: '#d9c4a9', a: 0.05 },
    { x: 2385, y: 780, w: 66, h: 46, roof: '#466c7a', wall: '#e6d5bc', a: -0.08 },
    { x: 2355, y: 940, w: 68, h: 48, roof: '#b84a39', wall: '#d4be9e', a: -0.18 },
    { x: 2295, y: 1120, w: 66, h: 46, roof: '#c76c3b', wall: '#e6d5bc', a: -0.3 },
    // South promenade town row
    { x: 1980, y: 1475, w: 70, h: 46, roof: '#466c7a', wall: '#e6d5bc', a: -0.2 },
    { x: 1780, y: 1515, w: 74, h: 48, roof: '#b84a39', wall: '#d9c4a9' },
    { x: 1580, y: 1528, w: 68, h: 46, roof: '#c76c3b', wall: '#e6d5bc' },
    { x: 1380, y: 1530, w: 74, h: 48, roof: '#466c7a', wall: '#e6d5bc' },
    { x: 1180, y: 1526, w: 72, h: 48, roof: '#b84a39', wall: '#d9c4a9' },
    { x: 980, y: 1525, w: 70, h: 46, roof: '#c76c3b', wall: '#e6d5bc' },
    { x: 780, y: 1522, w: 68, h: 46, roof: '#466c7a', wall: '#d4be9e' },
    // West market town edge
    { x: 215, y: 450, w: 64, h: 46, roof: '#466c7a', wall: '#e6d5bc', a: 0.14 },
    { x: 195, y: 610, w: 66, h: 46, roof: '#b84a39', wall: '#d9c4a9', a: 0.05 },
    { x: 190, y: 770, w: 64, h: 48, roof: '#c76c3b', wall: '#e6d5bc', a: -0.05 },
    { x: 195, y: 950, w: 66, h: 48, roof: '#466c7a', wall: '#d4be9e', a: -0.1 },
    { x: 205, y: 1140, w: 64, h: 46, roof: '#b84a39', wall: '#e6d5bc', a: 0.08 },
    // Inner bay town cottages (east of chicane)
    { x: 790, y: 640, w: 58, h: 40, roof: '#c76c3b', wall: '#e6d5bc', a: 0.15 },
    { x: 870, y: 800, w: 58, h: 40, roof: '#466c7a', wall: '#d9c4a9', a: -0.1 },
  ];
  for (let i = 0; i < houses.length; i += 1) {
    const h = houses[i];
    drawHouse(ctx, h.x, h.y, h.w, h.h, h.roof, h.wall, h.a || 0);
  }

  // Festoon lights between town houses
  ctx.strokeStyle = 'rgba(255, 206, 102, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(480, 215);
  ctx.lineTo(895, 205);
  ctx.moveTo(1555, 204);
  ctx.lineTo(1985, 232);
  ctx.moveTo(980, 1502);
  ctx.lineTo(1580, 1504);
  ctx.stroke();
  for (let lx = 490; lx <= 890; lx += 24) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(lx, 210, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let lx = 1565; lx <= 1975; lx += 24) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(lx, 212, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Palm trees & hedge clusters along town edges
  const greens = [
    { x: 540, y: 245, palm: true },
    { x: 1030, y: 215, palm: false },
    { x: 1495, y: 215, palm: false },
    { x: 2055, y: 265, palm: true },
    { x: 2350, y: 560, palm: true },
    { x: 2345, y: 860, palm: false },
    { x: 2245, y: 1210, palm: true },
    { x: 1680, y: 1515, palm: true },
    { x: 1080, y: 1515, palm: false },
    { x: 580, y: 1490, palm: true },
    { x: 225, y: 860, palm: false },
    { x: 245, y: 520, palm: true },
  ];
  for (let i = 0; i < greens.length; i += 1) {
    drawPalmOrHedge(ctx, greens[i].x, greens[i].y, greens[i].palm);
  }

  // Working wooden piers, pilings, fishing nets, crates, barrels, bicycles, signposts
  const piers = [
    { x: 1080, y: 495, w: 36, h: 72 },
    { x: 1320, y: 495, w: 32, h: 64 },
    { x: 1540, y: 495, w: 36, h: 74 },
    { x: 1920, y: 800, w: 76, h: 40, horiz: true },
    { x: 1790, y: 1120, w: 34, h: 66 },
    { x: 1560, y: 1180, w: 36, h: 68 },
    { x: 1140, y: 1185, w: 36, h: 68 },
    { x: 930, y: 1060, w: 58, h: 32, horiz: true },
  ];
  for (let i = 0; i < piers.length; i += 1) {
    const p = piers[i];
    const px = p.x - p.w * 0.5;
    const py = p.horiz ? p.y - p.h * 0.5 : p.y;
    ctx.fillStyle = '#7b4e30';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.fillRect(px, py, p.w, p.h);
    ctx.strokeRect(px, py, p.w, p.h);
    // Pilings
    ctx.fillStyle = '#472a1c';
    ctx.beginPath();
    ctx.arc(px + 4, py + 4, 3.5, 0, Math.PI * 2);
    ctx.arc(px + p.w - 4, py + p.h - 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm amber water reflections under piers & quays
  const refSpots = [
    { x: 1080, y: 565 },
    { x: 1320, y: 558 },
    { x: 1540, y: 568 },
    { x: 1920, y: 830 },
    { x: 1790, y: 1185 },
    { x: 1560, y: 1245 },
    { x: 1140, y: 1250 },
    { x: 930, y: 1090 },
  ];
  for (let i = 0; i < refSpots.length; i += 1) {
    drawAmberReflection(ctx, refSpots[i].x, refSpots[i].y, 24, 68);
  }

  // Crates, barrels, bicycles, signposts
  const props = [
    { x: 1068, y: 515, t: 'crate' },
    { x: 1094, y: 518, t: 'barrel' },
    { x: 1312, y: 515, t: 'crate' },
    { x: 1528, y: 520, t: 'crate' },
    { x: 1895, y: 790, t: 'barrel' },
    { x: 1608, y: 1205, t: 'crate' },
    { x: 915, y: 245, t: 'bike' },
    { x: 1485, y: 245, t: 'sign' },
    { x: 645, y: 600, t: 'bike' },
    { x: 350, y: 675, t: 'barrel' },
    { x: 730, y: 810, t: 'sign' },
  ];
  for (let i = 0; i < props.length; i += 1) {
    const pr = props[i];
    if (pr.t === 'crate') {
      ctx.fillStyle = '#b37844';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.5;
      ctx.fillRect(pr.x - 6, pr.y - 6, 12, 12);
      ctx.strokeRect(pr.x - 6, pr.y - 6, 12, 12);
    } else if (pr.t === 'barrel') {
      ctx.fillStyle = '#8c532e';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      drawBicycleOrSign(ctx, pr.x, pr.y, pr.t === 'bike');
    }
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
  ctx.strokeStyle = '#cf844f';
  ctx.lineWidth = TRACK.width;
  ctx.stroke();

  traceSpline(ctx, pts);
  ctx.strokeStyle = '#e09b63';
  ctx.lineWidth = TRACK.width - 34;
  ctx.globalAlpha = 0.4;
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

  ctx.fillStyle = '#a86f3e';
  ctx.fillRect(-44, 2, 10, 10);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(38, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLighthouseBase(ctx, x, y, radius = 28) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#334652';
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
  ctx.lineWidth = 2.5;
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

  // Main striped lighthouse on eastern seaside pier + second harbor beacon on central island
  drawLighthouseBase(ctx, LIGHTHOUSE_POS.x, LIGHTHOUSE_POS.y, 28);
  drawLighthouseBase(ctx, BEACON_POS.x, BEACON_POS.y, 18);

  return canvas;
}

export function drawWaterShimmer(ctx, time) {
  ctx.save();
  for (let i = 0; i < 48; i += 1) {
    const x = 900 + ((i * 179) % 1060);
    const y = 540 + ((i * 131) % 640);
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
