// Harbor props: moored boats, toy trees, spectators, overhead lantern strings, fireflies, and particles.
import { PALETTE, TRACK } from './config.js';

const BOATS = [
  { x: 1120, y: 740, angle: 0.35, color: PALETTE.cream },
  { x: 1680, y: 700, angle: -0.45, color: PALETTE.coral },
  { x: 1740, y: 1050, angle: 0.15, color: PALETTE.mint },
  { x: 1120, y: 1090, angle: -0.25, color: PALETTE.marigold },
];

const TREES = [
  { x: 1310, y: 845, r: 24, color: '#2b6b5d' },
  { x: 1370, y: 890, r: 20, color: '#37806f' },
  { x: 1475, y: 855, r: 26, color: '#286053' },
  { x: 1525, y: 900, r: 19, color: '#37806f' },
  { x: 630, y: 230, r: 22, color: '#2b6b5d' },
  { x: 1770, y: 235, r: 24, color: '#37806f' },
  { x: 2390, y: 540, r: 25, color: '#2b6b5d' },
  { x: 2370, y: 980, r: 22, color: '#37806f' },
  { x: 1650, y: 1520, r: 24, color: '#2b6b5d' },
  { x: 960, y: 1520, r: 22, color: '#37806f' },
];

const LANTERN_SPANS = [0.06, 0.18, 0.36, 0.48, 0.64, 0.80, 0.93];

export function drawBoats(ctx, time) {
  for (let i = 0; i < BOATS.length; i += 1) {
    const b = BOATS[i];
    const bob = Math.sin(time * 1.6 + i * 1.7) * 2.5;
    ctx.save();
    ctx.translate(b.x, b.y + bob);
    ctx.rotate(b.angle + Math.sin(time * 1.2 + i) * 0.04);

    // Water ripple
    ctx.strokeStyle = 'rgba(130, 212, 232, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 16, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Hull
    ctx.fillStyle = b.color;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.quadraticCurveTo(10, 13, -22, 10);
    ctx.lineTo(-22, -10);
    ctx.quadraticCurveTo(10, -13, 26, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cabin & warm lamp
    ctx.fillStyle = '#5c3823';
    ctx.fillRect(-10, -6, 16, 12);
    const glow = ctx.createRadialGradient(12, 0, 1, 12, 0, 20);
    glow.addColorStop(0, 'rgba(246, 185, 69, 0.85)');
    glow.addColorStop(1, 'rgba(246, 185, 69, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(12, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(12, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export function drawTreesAndSpectators(ctx, time) {
  // Toy trees
  for (let i = 0; i < TREES.length; i += 1) {
    const t = TREES[i];
    ctx.fillStyle = 'rgba(8, 16, 26, 0.35)';
    ctx.beginPath();
    ctx.arc(t.x + 6, t.y + 6, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(134, 212, 178, 0.28)';
    ctx.beginPath();
    ctx.arc(t.x - 5, t.y - 5, t.r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Spectator silhouettes behind north quay & south pier barriers
  const crowdSpots = [
    { x: 960, y: 270, count: 6, dx: 22 },
    { x: 1320, y: 270, count: 6, dx: 22 },
    { x: 1280, y: 1482, count: 7, dx: 24 },
  ];
  const shirtColors = [PALETTE.coral, PALETTE.marigold, PALETTE.mint, PALETTE.cream, PALETTE.violet];
  for (let g = 0; g < crowdSpots.length; g += 1) {
    const grp = crowdSpots[g];
    for (let i = 0; i < grp.count; i += 1) {
      const sx = grp.x + i * grp.dx;
      const bounce = Math.abs(Math.sin(time * 4.2 + i * 0.9 + g)) * 2.5;
      ctx.fillStyle = shirtColors[(i + g) % shirtColors.length];
      ctx.beginPath();
      ctx.arc(sx, grp.y - bounce, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.creamSoft;
      ctx.beginPath();
      ctx.arc(sx, grp.y - 7 - bounce, 4.2, 0, Math.PI * 2);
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

    // Poles
    ctx.fillStyle = '#472a1c';
    ctx.beginPath();
    ctx.arc(x1, y1, 5, 0, Math.PI * 2);
    ctx.arc(x2, y2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Wire
    ctx.strokeStyle = 'rgba(21, 34, 50, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // 5 glowing paper lanterns along the span
    const count = 5;
    for (let b = 1; b <= count; b += 1) {
      const t = b / (count + 1);
      const sway = Math.sin(time * 2.2 + i + b) * 1.8;
      const lx = x1 + (x2 - x1) * t + sample.tx * sway;
      const ly = y1 + (y2 - y1) * t + sample.ty * sway;
      const pulse = 0.78 + 0.22 * Math.sin(time * 3.1 + i * 1.7 + b);

      const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 19 * pulse);
      glow.addColorStop(0, 'rgba(255, 196, 86, 0.55)');
      glow.addColorStop(1, 'rgba(255, 150, 54, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 19 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = bulbColors[(i + b) % bulbColors.length];
      ctx.beginPath();
      ctx.arc(lx, ly, 5.2, 0, Math.PI * 2);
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
