// Twilight bay water, harbor quays, planked track ribbon, curbs, start line, gantry, tide pads, lighthouse, and stalls.
import { PALETTE, TRACK, WORLD } from './config.js';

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
  // Twilight bay water gradient
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.28, PALETTE.skyMid);
  grad.addColorStop(0.65, PALETTE.waterDeep);
  grad.addColorStop(1, '#091f2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Subtle bay depth rings
  ctx.fillStyle = 'rgba(20, 61, 82, 0.45)';
  ctx.beginPath();
  ctx.ellipse(1420, 880, 780, 420, 0, 0, Math.PI * 2);
  ctx.fill();

  // North quay & western market district landmass
  ctx.fillStyle = PALETTE.sandWarm;
  ctx.beginPath();
  ctx.moveTo(140, 120);
  ctx.lineTo(2340, 140);
  ctx.quadraticCurveTo(2460, 460, 2410, 980);
  ctx.quadraticCurveTo(2360, 1520, 1780, 1560);
  ctx.lineTo(280, 1540);
  ctx.quadraticCurveTo(130, 1420, 160, 960);
  ctx.closePath();
  ctx.fill();

  // Inner harbor basin (open water inside the circuit)
  ctx.fillStyle = PALETTE.waterDeep;
  ctx.beginPath();
  ctx.moveTo(890, 510);
  ctx.lineTo(1760, 510);
  ctx.quadraticCurveTo(2050, 610, 1980, 930);
  ctx.quadraticCurveTo(1890, 1200, 1420, 1230);
  ctx.quadraticCurveTo(930, 1230, 820, 1080);
  ctx.quadraticCurveTo(930, 870, 760, 680);
  ctx.closePath();
  ctx.fill();

  // Harbor stone quay rim around the inner basin
  ctx.strokeStyle = PALETTE.quayStone;
  ctx.lineWidth = 22;
  ctx.stroke();
  ctx.strokeStyle = '#4f6274';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Central lantern island in the inner bay
  ctx.fillStyle = '#2d454e';
  ctx.beginPath();
  ctx.ellipse(1420, 875, 220, 130, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#496670';
  ctx.lineWidth = 6;
  ctx.stroke();
}

function drawTrackSurface(ctx, track) {
  const pts = track.points;

  // Outer drop shadow & stone apron
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  traceSpline(ctx, pts);
  ctx.strokeStyle = 'rgba(8, 17, 28, 0.55)';
  ctx.lineWidth = TRACK.width + 42;
  ctx.stroke();

  // Red & cream painted curbs along outer edges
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

  // Warm terracotta-gold boardwalk surface
  traceSpline(ctx, pts);
  ctx.strokeStyle = PALETTE.boardBase;
  ctx.lineWidth = TRACK.width;
  ctx.stroke();

  // Subtle sunlit inner crown
  traceSpline(ctx, pts);
  ctx.strokeStyle = PALETTE.boardLight;
  ctx.lineWidth = TRACK.width - 34;
  ctx.globalAlpha = 0.35;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Plank seams across the track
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

  // Cream edge stripes
  for (const side of [-1, 1]) {
    traceSpline(ctx, pts, side * (TRACK.halfWidth - 4));
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  // Subtle dashed center racing guide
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
      ctx.fillRect(
        -cellW + r * cellW,
        -(TRACK.halfWidth - 6) + c * cellH,
        cellW,
        cellH + 0.5,
      );
    }
  }
  ctx.restore();
}

function drawMarketStall(ctx, x, y, angle, stripeA, stripeB) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Shadow
  ctx.fillStyle = 'rgba(8, 16, 26, 0.45)';
  ctx.fillRect(-34, -18, 74, 44);
  // Timber counter
  ctx.fillStyle = '#5c3823';
  ctx.fillRect(-34, -18, 68, 36);
  // Striped awning
  const stripes = 5;
  const sw = 68 / stripes;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.fillRect(-34 + i * sw, -20, sw + 0.5, 32);
  }
  // Scalloped front edge
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.beginPath();
    ctx.arc(-34 + (i + 0.5) * sw, 12, sw * 0.5, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(-34, -20, 68, 32);
  ctx.restore();
}

function drawLighthouseBase(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Rocky headland
  ctx.fillStyle = '#334652';
  ctx.beginPath();
  ctx.ellipse(0, 6, 58, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tower shadow
  ctx.fillStyle = 'rgba(8, 16, 26, 0.4)';
  ctx.beginPath();
  ctx.ellipse(12, 12, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Striped tower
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
  // Lantern room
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
  drawTrackSurface(ctx, track);
  drawStartLine(ctx, track);

  // Market stalls flanking the western chicane & north promenade
  drawMarketStall(ctx, 275, 620, 0.28, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 265, 770, -0.15, PALETTE.mint, PALETTE.cream);
  drawMarketStall(ctx, 735, 735, 0.45, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 645, 535, -0.35, PALETTE.mint, PALETTE.cream);
  drawMarketStall(ctx, 980, 235, 0, PALETTE.curbRed, PALETTE.cream);
  drawMarketStall(ctx, 1100, 235, 0, PALETTE.mint, PALETTE.cream);
  drawMarketStall(ctx, 1420, 235, 0, PALETTE.curbRed, PALETTE.cream);

  // Striped lighthouse on the southwest headland
  drawLighthouseBase(ctx, 240, 1340);

  return canvas;
}

export function drawWaterShimmer(ctx, time) {
  ctx.save();
  for (let i = 0; i < 28; i += 1) {
    const x = 960 + ((i * 193) % 920);
    const y = 590 + ((i * 137) % 560);
    const len = 18 + Math.sin(time * 2.1 + i) * 10;
    const alpha = 0.16 + 0.12 * Math.sin(time * 1.7 + i * 1.3);
    ctx.strokeStyle = i % 3 === 0 ? PALETTE.gold : '#63b7cf';
    ctx.globalAlpha = Math.max(0.05, alpha);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - len, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLighthouseBeam(ctx, time) {
  const lx = 240;
  const ly = 1340;
  const angle = -0.7 + Math.sin(time * 0.55) * 0.65;
  ctx.save();
  ctx.translate(lx, ly);
  ctx.rotate(angle);
  const grad = ctx.createLinearGradient(0, 0, 520, 0);
  grad.addColorStop(0, 'rgba(246, 185, 69, 0.34)');
  grad.addColorStop(1, 'rgba(246, 185, 69, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(520, -110);
  ctx.lineTo(520, 110);
  ctx.lineTo(0, 8);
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
    // Glowing cyan pad base
    ctx.fillStyle = 'rgba(20, 62, 74, 0.78)';
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-28, -20, 56, 40, 8);
    ctx.fill();
    ctx.stroke();

    // Animated chevrons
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
  ctx.rotate(s0.angle);

  // Two lantern-topped posts
  for (const side of [-1, 1]) {
    const py = side * hw;
    ctx.fillStyle = '#472a1c';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, py, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lantern glow on post
    const glow = ctx.createRadialGradient(0, py, 2, 0, py, 28);
    glow.addColorStop(0, 'rgba(255, 196, 86, 0.85)');
    glow.addColorStop(1, 'rgba(255, 150, 54, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, py, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(0, py, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Overhead checkered & titled banner
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-16, -hw, 32, hw * 2);
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 2;
  ctx.strokeRect(-16, -hw, 32, hw * 2);

  // Checkered trim strips
  const cells = 12;
  const ch = (hw * 2) / cells;
  for (let i = 0; i < cells; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.cream : PALETTE.curbRed;
    ctx.fillRect(-15, -hw + i * ch, 5, ch);
    ctx.fillRect(10, -hw + i * ch, 5, ch);
  }

  // Banner lettering rotated along gantry
  ctx.save();
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LANTERN BAY GRAND PRIX', 0, 0);
  ctx.restore();

  // Gentle breathing lantern bulbs along gantry
  const pulse = 0.7 + 0.3 * Math.sin(time * 3.2);
  ctx.fillStyle = `rgba(255, 208, 102, ${pulse})`;
  for (let b = -3; b <= 3; b += 1) {
    ctx.beginPath();
    ctx.arc(-18, b * 22, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
