// Bigger, closer harbor props: 1.45x boat clusters with 30x140 reflections, 1.4x spectators with flags, 20 lantern strings.
import { PALETTE, TRACK } from './config.js';
import { drawAmberReflection } from './art-track.js';

const BOATS = [
  // North pier cluster (visible in grid & finish)
  { x: 1065, y: 555, angle: 0.22, color: PALETTE.cream },
  { x: 1140, y: 585, angle: -0.15, color: PALETTE.coral },
  { x: 1320, y: 545, angle: 0.08, color: PALETTE.mint },
  { x: 1525, y: 560, angle: -0.3, color: PALETTE.coral },
  { x: 1605, y: 590, angle: 0.18, color: PALETTE.marigold },
  // East seaside cluster (3+ boats in frame for pack shot)
  { x: 1855, y: 670, angle: 0.55, color: PALETTE.mint },
  { x: 1885, y: 745, angle: 0.2, color: PALETTE.cream },
  { x: 1855, y: 895, angle: -0.4, color: PALETTE.marigold },
  // South harbor cluster
  { x: 1620, y: 1120, angle: 0.15, color: PALETTE.cream },
  { x: 1550, y: 1145, angle: -0.25, color: PALETTE.coral },
  { x: 1140, y: 1125, angle: -0.2, color: PALETTE.coral },
  { x: 1070, y: 1135, angle: 0.3, color: PALETTE.mint },
  // West bay cluster (visible in boost chicane)
  { x: 905, y: 940, angle: 0.55, color: PALETTE.mint },
  { x: 895, y: 865, angle: 0.15, color: PALETTE.coral },
  { x: 910, y: 720, angle: -0.45, color: PALETTE.marigold },
];

const LANTERN_SPANS = Array.from({ length: 20 }, (_, i) => (i + 0.5) / 20);

export function drawBoats(ctx, time) {
  for (let i = 0; i < BOATS.length; i += 1) {
    const b = BOATS[i];
    const bob = Math.sin(time * 1.6 + i * 1.7) * 2.5;

    // Wide 30x140 warm amber reflection streak below boat lamp
    drawAmberReflection(ctx, b.x, b.y + 8, 30, 120);

    ctx.save();
    ctx.translate(b.x, b.y + bob);
    ctx.rotate(b.angle + Math.sin(time * 1.2 + i) * 0.04);
    ctx.scale(1.42, 1.42);

    ctx.strokeStyle = 'rgba(155, 227, 245, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 17, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = b.color;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.quadraticCurveTo(10, 14, -22, 10);
    ctx.lineTo(-22, -10);
    ctx.quadraticCurveTo(10, -14, 28, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5c3823';
    ctx.fillRect(-11, -6, 16, 12);
    ctx.fillStyle = '#e8dcc7';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    const glow = ctx.createRadialGradient(13, 0, 1, 13, 0, 24);
    glow.addColorStop(0, 'rgba(246, 185, 69, 0.92)');
    glow.addColorStop(1, 'rgba(246, 185, 69, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(13, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(13, 0, 3.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export function drawTreesAndSpectators(ctx, time) {
  // Dense 1.4x spectator clusters close behind barriers at straights & every corner
  const crowdSpots = [
    { x: 930, y: 278, count: 6, dx: 24 },
    { x: 1320, y: 278, count: 6, dx: 24 },
    { x: 1965, y: 540, count: 5, dx: 22 },
    { x: 2045, y: 890, count: 5, dx: 22 },
    { x: 1260, y: 1478, count: 7, dx: 24 },
    { x: 655, y: 675, count: 5, dx: 22 },
    { x: 430, y: 720, count: 4, dx: 22 },
    { x: 640, y: 850, count: 5, dx: 22 },
  ];
  const shirtColors = [PALETTE.coral, PALETTE.marigold, PALETTE.mint, PALETTE.cream, PALETTE.violet];
  for (let g = 0; g < crowdSpots.length; g += 1) {
    const grp = crowdSpots[g];
    for (let i = 0; i < grp.count; i += 1) {
      const sx = grp.x + i * grp.dx;
      const bounce = Math.abs(Math.sin(time * 4.2 + i * 0.9 + g)) * 2.5;

      ctx.fillStyle = 'rgba(246, 185, 69, 0.36)';
      ctx.beginPath();
      ctx.arc(sx, grp.y - 3 - bounce, 14, 0, Math.PI * 2);
      ctx.fill();

      if ((i + g) % 2 === 0) {
        const wave = Math.sin(time * 7 + i) * 3;
        ctx.strokeStyle = PALETTE.creamSoft;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(sx + 6, grp.y - 4 - bounce);
        ctx.lineTo(sx + 13, grp.y - 14 - bounce + wave);
        ctx.stroke();
        if ((i + g) % 4 === 0) {
          ctx.fillStyle = PALETTE.coral;
          ctx.fillRect(sx + 12, grp.y - 19 - bounce + wave, 8, 5);
        }
      }

      ctx.fillStyle = shirtColors[(i + g) % shirtColors.length];
      ctx.beginPath();
      ctx.arc(sx, grp.y - bounce, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.creamSoft;
      ctx.beginPath();
      ctx.arc(sx, grp.y - 10 - bounce, 6.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawLanternStrings(ctx, track, time) {
  const hw = TRACK.halfWidth + 24;
  const bulbColors = [PALETTE.gold, PALETTE.coral, PALETTE.amber, PALETTE.cream];

  for (let i = 0; i < LANTERN_SPANS.length; i += 1) {
    const sample = track.sampleAt(LANTERN_SPANS[i] * track.totalLength);
    const x1 = sample.x - sample.nx * hw;
    const y1 = sample.y - sample.ny * hw;
    const x2 = sample.x + sample.nx * hw;
    const y2 = sample.y + sample.ny * hw;

    ctx.fillStyle = '#472a1c';
    ctx.beginPath();
    ctx.arc(x1, y1, 6, 0, Math.PI * 2);
    ctx.arc(x2, y2, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(21, 34, 50, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const count = 6;
    for (let b = 1; b <= count; b += 1) {
      const t = b / (count + 1);
      const sway = Math.sin(time * 2.2 + i + b) * 1.8;
      const lx = x1 + (x2 - x1) * t + sample.tx * sway;
      const ly = y1 + (y2 - y1) * t + sample.ty * sway;
      const pulse = 0.82 + 0.18 * Math.sin(time * 3.1 + i * 1.7 + b);

      ctx.fillStyle = b % 2 === 0 ? PALETTE.coral : PALETTE.mint;
      ctx.beginPath();
      ctx.moveTo(lx - 4.5, ly - 2);
      ctx.lineTo(lx + 4.5, ly - 2);
      ctx.lineTo(lx, ly + 7);
      ctx.closePath();
      ctx.fill();

      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26 * pulse);
      glow.addColorStop(0, 'rgba(255, 200, 92, 0.72)');
      glow.addColorStop(1, 'rgba(255, 150, 54, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = PALETTE.coral;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(lx, ly + 4);
      ctx.lineTo(lx, ly + 11);
      ctx.stroke();

      ctx.fillStyle = bulbColors[(i + b) % bulbColors.length];
      ctx.beginPath();
      ctx.arc(lx, ly, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawFireflies(ctx, fireflies, time) {
  for (let i = 0; i < fireflies.length; i += 1) {
    const f = fireflies[i];
    const x = f.x + Math.sin(time * f.speed + f.phase) * 14;
    const y = f.y + Math.cos(time * f.speed * 0.8 + f.phase) * 10;
    const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.6 + f.phase));
    ctx.fillStyle = `rgba(255, 224, 130, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, f.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawParticles(ctx, particles) {
  for (let i = 0; i < particles.length; i += 1) {
    const p = particles[i];
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
