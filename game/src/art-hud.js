// Readable festival HUD: lap plaque, position ribbon, leaderboard, speedometer, minimap, item slot, banners.
import { ITEM_META, PALETTE, TOTAL_LAPS, VIEW, WORLD } from './config.js';
import { drawItemIcon } from './art-karts.js';
import { PHASE_COUNTDOWN } from './world.js';

export function formatClock(seconds) {
  const s = Math.max(0, seconds);
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  const tenths = Math.floor((s * 10) % 10);
  return `${mins}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function ordinal(rank) {
  if (rank === 1) return '1st';
  if (rank === 2) return '2nd';
  if (rank === 3) return '3rd';
  return `${rank}th`;
}

function drawPanel(ctx, x, y, w, h, radius = 14) {
  ctx.fillStyle = PALETTE.panelBg;
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();
}

function drawTopLeftLap(ctx, state, player) {
  drawPanel(ctx, 22, 18, 196, 76);
  const currentLap = Math.min(TOTAL_LAPS, player.laps + 1);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`LAP ${currentLap}/${TOTAL_LAPS}`, 38, 28);

  const lapElapsed = state.phase === PHASE_COUNTDOWN ? 0 : state.raceTime - player.lapStartTime;
  ctx.fillStyle = PALETTE.creamSoft;
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`TIME ${formatClock(lapElapsed)}`, 38, 62);
}

function drawTopRightPos(ctx, state, player) {
  drawPanel(ctx, VIEW.width - 218, 18, 196, 76);
  ctx.fillStyle = player.rank === 1 ? PALETTE.gold : PALETTE.coral;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText(`${ordinal(player.rank)} / 4`, VIEW.width - 38, 26);

  ctx.fillStyle = PALETTE.creamSoft;
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`RACE ${formatClock(state.raceTime)}`, VIEW.width - 38, 62);
}

function drawLeaderboard(ctx, karts) {
  const ordered = [...karts].sort((a, b) => a.rank - b.rank);
  drawPanel(ctx, 22, 108, 176, 128, 12);
  for (let i = 0; i < ordered.length; i += 1) {
    const k = ordered[i];
    const ry = 118 + i * 28;
    if (k.isPlayer) {
      ctx.fillStyle = 'rgba(235, 94, 75, 0.34)';
      ctx.beginPath();
      ctx.roundRect(28, ry - 2, 164, 24, 6);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`P${k.rank}`, 36, ry + 10);

    // Color chip
    ctx.fillStyle = k.color;
    ctx.beginPath();
    ctx.arc(70, ry + 10, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = k.isPlayer ? '#ffffff' : PALETTE.creamSoft;
    ctx.font = k.isPlayer ? 'bold 14px sans-serif' : '14px sans-serif';
    ctx.fillText(k.name, 84, ry + 10);
  }
}

function drawSpeedometer(ctx, player) {
  const cx = 92;
  const cy = VIEW.height - 82;
  const r = 56;
  drawPanel(ctx, 22, VIEW.height - 150, 140, 130, 18);

  const kmh = Math.max(0, Math.round(player.speed * 0.24));
  const frac = Math.min(1, Math.max(0, player.speed / 500));

  // Gauge arc
  ctx.strokeStyle = 'rgba(246, 235, 216, 0.22)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12, Math.PI * 0.8, Math.PI * 2.2);
  ctx.stroke();

  ctx.strokeStyle = player.boostTimer > 0 ? PALETTE.amber : PALETTE.cyan;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * frac));
  ctx.stroke();

  // Needle
  const na = Math.PI * (0.8 + 1.4 * frac);
  ctx.strokeStyle = PALETTE.coral;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(na) * (r - 18), cy + Math.sin(na) * (r - 18));
  ctx.stroke();

  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(kmh), cx, cy + 16);
  ctx.fillStyle = PALETTE.creamSoft;
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('KM/H', cx, cy + 36);
}

function drawMinimap(ctx, state) {
  const mw = 190;
  const mh = 128;
  const mx = VIEW.width - mw - 22;
  const my = VIEW.height - mh - 20;
  drawPanel(ctx, mx, my, mw, mh, 14);

  const pad = 14;
  const sx = (mw - pad * 2) / WORLD.width;
  const sy = (mh - pad * 2) / WORLD.height;
  const scale = Math.min(sx, sy);
  const ox = mx + (mw - WORLD.width * scale) * 0.5;
  const oy = my + (mh - WORLD.height * scale) * 0.5;

  const pts = state.track.points;
  ctx.strokeStyle = PALETTE.creamSoft;
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i += 6) {
    const px = ox + pts[i].x * scale;
    const py = oy + pts[i].y * scale;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Gantry tick
  const s0 = state.track.sampleAt(0);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(ox + s0.x * scale - 2, oy + s0.y * scale - 5, 4, 10);

  // Kart dots
  for (let i = state.karts.length - 1; i >= 0; i -= 1) {
    const k = state.karts[i];
    const kx = ox + k.x * scale;
    const ky = oy + k.y * scale;
    ctx.fillStyle = k.color;
    ctx.beginPath();
    ctx.arc(kx, ky, k.isPlayer ? 5.5 : 4.2, 0, Math.PI * 2);
    ctx.fill();
    if (k.isPlayer) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

function drawItemSlot(ctx, state, player) {
  const w = 156;
  const h = 88;
  const x = (VIEW.width - w) * 0.5;
  const y = VIEW.height - h - 18;
  drawPanel(ctx, x, y, w, h, 16);

  if (player.heldItem) {
    const meta = ITEM_META[player.heldItem];
    drawItemIcon(ctx, player.heldItem, VIEW.width * 0.5, y + 34, 34);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.name, VIEW.width * 0.5, y + 68);
  } else {
    ctx.fillStyle = 'rgba(246, 235, 216, 0.35)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ITEM', VIEW.width * 0.5, y + 34);
    ctx.fillStyle = PALETTE.creamSoft;
    ctx.font = '12px sans-serif';
    ctx.fillText('E / SPACE', VIEW.width * 0.5, y + 62);
  }

  if (state.itemPopTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.itemPopTimer);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.itemPopName, VIEW.width * 0.5, y - 18);
    ctx.restore();
  }
}

function drawBanners(ctx, state, showTitleRibbon) {
  if (showTitleRibbon) {
    ctx.fillStyle = 'rgba(13, 29, 46, 0.9)';
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(VIEW.width * 0.5 - 240, 18, 480, 48, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LANTERN BAY GRAND PRIX', VIEW.width * 0.5, 42);
  }

  let text = '';
  let color = PALETTE.gold;
  if (state.phase === PHASE_COUNTDOWN) {
    text = String(state.countdownValue);
    color = PALETTE.coral;
  } else if (state.goBannerTimer > 0) {
    text = 'GO!';
    color = PALETTE.gold;
  } else if (state.finalLapTimer > 0) {
    text = 'FINAL LAP!';
    color = PALETTE.coral;
  }

  if (text) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = text.length > 2 ? 'bold 72px Georgia, serif' : 'bold 118px Georgia, serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeText(text, VIEW.width * 0.5, VIEW.height * 0.36);
    ctx.fillStyle = color;
    ctx.fillText(text, VIEW.width * 0.5, VIEW.height * 0.36);
    ctx.restore();
  }
}

export function drawConfetti(ctx, confetti) {
  for (let i = 0; i < confetti.length; i += 1) {
    const c = confetti[i];
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.size * 0.5, -c.size * 0.3, c.size, c.size * 0.6);
    ctx.restore();
  }
}

export function drawHUD(ctx, state, options = {}) {
  const player = state.karts[0];
  drawTopLeftLap(ctx, state, player);
  drawTopRightPos(ctx, state, player);
  drawLeaderboard(ctx, state.karts);
  drawSpeedometer(ctx, player);
  drawMinimap(ctx, state);
  drawItemSlot(ctx, state, player);
  drawBanners(ctx, state, Boolean(options.showTitleRibbon));

  if (options.showControlsHint && state.raceTime < 5) {
    ctx.fillStyle = 'rgba(13, 29, 46, 0.8)';
    ctx.beginPath();
    ctx.roundRect(VIEW.width * 0.5 - 230, 76, 460, 34, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WASD / Arrows: Drive   |   SPACE / E: Item   |   P: Pause', VIEW.width * 0.5, 93);
  }
}
