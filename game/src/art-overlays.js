// Title card, pause overlay, and post-race results card.
import { DRIVERS, PALETTE, VIEW } from './config.js';
import { formatClock } from './art-hud.js';

function placeLabel(rank) {
  if (rank === 1) return '1st Place!';
  if (rank === 2) return '2nd Place';
  if (rank === 3) return '3rd Place';
  return '4th Place';
}

export function drawTitleOverlay(ctx) {
  ctx.fillStyle = 'rgba(9, 20, 34, 0.56)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  const w = 680;
  const h = 410;
  const x = (VIEW.width - w) * 0.5;
  const y = (VIEW.height - h) * 0.5;

  ctx.fillStyle = 'rgba(13, 29, 46, 0.94)';
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.fill();
  ctx.stroke();

  // Decorative lantern badge at top
  ctx.fillStyle = PALETTE.coral;
  ctx.beginPath();
  ctx.arc(VIEW.width * 0.5, y + 42, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(VIEW.width * 0.5, y + 42, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LANTERN BAY GRAND PRIX', VIEW.width * 0.5, y + 96);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('Three laps. Four karts. One lantern-lit harbor.', VIEW.width * 0.5, y + 138);

  // Driver lineup chips
  const cardW = 140;
  const gap = 14;
  const rowX = VIEW.width * 0.5 - (cardW * 4 + gap * 3) * 0.5;
  for (let i = 0; i < DRIVERS.length; i += 1) {
    const d = DRIVERS[i];
    const cx = rowX + i * (cardW + gap);
    const cy = y + 174;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.strokeStyle = d.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cardW, 88, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(cx + cardW * 0.5, cy + 28, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(d.name, cx + cardW * 0.5, cy + 56);
    ctx.fillStyle = PALETTE.creamSoft;
    ctx.font = '12px sans-serif';
    ctx.fillText(d.title, cx + cardW * 0.5, cy + 74);
  }

  // Start button
  const btnW = 330;
  const btnH = 54;
  const btnX = (VIEW.width - btnW) * 0.5;
  const btnY = y + 290;
  ctx.fillStyle = PALETTE.coral;
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(btnX, btnY, btnW, btnH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Click or press ENTER to race', VIEW.width * 0.5, btnY + 27);

  ctx.fillStyle = PALETTE.creamSoft;
  ctx.font = '14px sans-serif';
  ctx.fillText('WASD / Arrows: Drive   |   SPACE / E: Use Item   |   P: Pause', VIEW.width * 0.5, y + 376);
}

export function drawPauseOverlay(ctx) {
  ctx.fillStyle = 'rgba(9, 20, 34, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  const w = 360;
  const h = 170;
  const x = (VIEW.width - w) * 0.5;
  const y = (VIEW.height - h) * 0.5;

  ctx.fillStyle = 'rgba(13, 29, 46, 0.94)';
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', VIEW.width * 0.5, y + 58);

  ctx.fillStyle = PALETTE.creamSoft;
  ctx.font = '16px sans-serif';
  ctx.fillText('Press P, ESC, or ENTER to resume', VIEW.width * 0.5, y + 114);
}

export function drawResultsOverlay(ctx, state) {
  const player = state.karts[0];
  const ordered = [...state.karts].sort((a, b) => a.rank - b.rank);

  ctx.fillStyle = 'rgba(9, 20, 34, 0.54)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  const w = 590;
  const h = 440;
  const x = (VIEW.width - w) * 0.5;
  const y = (VIEW.height - h) * 0.5;

  ctx.fillStyle = 'rgba(13, 29, 46, 0.95)';
  ctx.strokeStyle = player.rank === 1 ? PALETTE.gold : PALETTE.coral;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = player.rank === 1 ? PALETTE.gold : PALETTE.coral;
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(placeLabel(player.rank), VIEW.width * 0.5, y + 52);

  const subtitle =
    player.rank === 1
      ? 'Harbor champion! The lantern gantry is yours.'
      : 'A spirited twilight run around Lantern Bay!';
  ctx.fillStyle = PALETTE.creamSoft;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(subtitle, VIEW.width * 0.5, y + 92);

  // Player stats row
  const bestStr = Number.isFinite(player.bestLap) ? formatClock(player.bestLap) : '--';
  const finishStr = formatClock(player.finishTime || state.raceTime);
  const stats = [
    { label: 'FINISH', value: finishStr },
    { label: 'BEST LAP', value: bestStr },
    { label: 'ITEMS USED', value: String(player.itemsUsed) },
  ];
  for (let i = 0; i < stats.length; i += 1) {
    const sx = x + 48 + i * 172;
    const sy = y + 122;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.roundRect(sx, sy, 150, 56, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.creamSoft;
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(stats[i].label, sx + 75, sy + 18);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 18px monospace';
    ctx.fillText(stats[i].value, sx + 75, sy + 40);
  }

  // Standings table
  for (let i = 0; i < ordered.length; i += 1) {
    const k = ordered[i];
    const ry = y + 200 + i * 38;
    if (k.isPlayer) {
      ctx.fillStyle = 'rgba(235, 94, 75, 0.28)';
      ctx.beginPath();
      ctx.roundRect(x + 44, ry, w - 88, 32, 8);
      ctx.fill();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`#${k.rank}`, x + 62, ry + 16);

    ctx.fillStyle = k.color;
    ctx.beginPath();
    ctx.arc(x + 114, ry + 16, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.cream;
    ctx.font = k.isPlayer ? 'bold 16px sans-serif' : '15px sans-serif';
    ctx.fillText(`${k.name} — ${k.title}`, x + 134, ry + 16);

    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.creamSoft;
    ctx.font = 'bold 15px monospace';
    const timeText = k.finished ? formatClock(k.finishTime) : 'Racing';
    ctx.fillText(timeText, x + w - 60, ry + 16);
  }

  // Race again button
  const btnW = 240;
  const btnH = 48;
  const btnX = (VIEW.width - btnW) * 0.5;
  const btnY = y + 368;
  ctx.fillStyle = PALETTE.coral;
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(btnX, btnY, btnW, btnH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Race again', VIEW.width * 0.5, btnY + 24);
}
