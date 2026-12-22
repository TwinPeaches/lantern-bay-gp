// Harbor props: 8+ moored boats with masts/lamps, toy trees, spectators, denser lantern strings + bunting, fireflies, particles.
import { PALETTE, TRACK } from './config.js';

const BOATS = [
  { x: 1080, y: 585, angle: 0.25, color: PALETTE.cream },
  { x: 1525, y: 590, angle: -0.3, color: PALETTE.coral },
  { x: 1810, y: 700, angle: 0.55, color: PALETTE.mint },
  { x: 1820, y: 920, angle: -0.4, color: PALETTE.marigold },
  { x: 1620, y: 1110, angle: 0.15, color: PALETTE.cream },
  { x: 1140, y: 1115, angle: -0.2, color: PALETTE.coral },
  { x: 960, y: 960, angle: 0.65, color: PALETTE.mint },
  { x: 1340, y: 690, angle: -0.1, color: PALETTE.marigold },
  { x: 2440, y: 820, angle: 1.4, color: PALETTE.cream },
];

const TREES = [
  { x: 1230, y: 845, r: 22, color: '#2b6b5d' },
  { x: 1300, y: 890, r: 19, color: '#37806f' },
  { x: 1415, y: 855, r: 24, color: '#286053' },
  { x: 1465, y: 900, r: 18, color: '#37806f' },
  { x: 560, y: 240, r: 22, color: '#2b6b5d' },
  { x: 1980, y: 255, r: 24, color: '#37806f' },
  { x: 2390, y: 540, r: 25, color: '#2b6b5d' },
  { x: 2370, y: 1020, r: 22, color: '#37806f' },
  { x: 1650, y: 1520, r: 24, color: '#2b6b5d' },
  { x: 960, y: 1520, r: 22, color: '#37806f' },
];

// 13 lantern strings (~every 420 world units around the ~5500-unit circuit)
const LANTERN_SPANS = [
  0.04, 0.11, 0.18, 0.26, 0.34, 0.42, 0.50, 0.58, 0.66, 0.74, 0.81, 0.88, 0.95,
];

export function drawBoats(ctx, time) {
  for (let i = 0; i < BOATS.length; i += 1) {
    const b = BOATS[i];
    const bob = Math.sin(time * 1.6 + i * 1.7) * 2.5;
    ctx.save();
    ctx.translate(b.x, b.y + bob);
    ctx.rotate(b.angle + Math.sin(time * 1.2 + i) * 0.04);

    // Water ripple
    ctx.strokeStyle = 'rgba(130, 212, 232, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 17, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Hull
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

    // Cabin, mast & warm lamp
    ctx.fillStyle = '#5c3823';
    ctx.fillRect(-11, -6, 16, 12);
    ctx.fillStyle = '#e8dcc7';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    const glow = ctx.createRadialGradient(13, 0, 1, 13, 0, 24);
    glow.addColorStop(0, 'rgba(246, 185, 69, 0.9)');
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

  // Spectator clusters behind barriers with warm rim highlight
  const crowdSpots = [
    { x: 940, y: 274, count: 6, dx: 22 },
    { x: 1320, y: 274, count: 6, dx: 22 },
    { x: 1965, y: 540, count: 5, dx: 18 },
    { x: 1260, y: 1480, count: 7, dx: 24 },
    { x: 640, y: 660, count: 4, dx: 20 },
  ];
  const shirtColors = [PALETTE.coral, PALETTE.marigold, PALETTE.mint, PALETTE.cream, PALETTE.violet];
  for (let g = 0; g < crowdSpots.length; g += 1) {
    const grp = crowdSpots[g];
    for (let i = 0; i < grp.count; i += 1) {
      const sx = grp.x + i * grp.dx;
      const bounce = Math.abs(Math.sin(time * 4.2 + i * 0.9 + g)) * 2.5;
      // Warm rim halo
      ctx.fillStyle = 'rgba(246, 185, 69, 0.28)';
      ctx.beginPath();
      ctx.arc(sx, grp.y - 2 - bounce, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = shirtColors[(i + g) % shirtColors.length];
      ctx.beginPath();
      ctx.arc(sx, grp.y - bounce, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.creamSoft;
      ctx.beginPath();
      ctx.arc(sx, grp.y - 8 - bounce, 4.8, 0, Math.PI * 2);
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
    ctx.arc(x1, y1, 5.5, 0, Math.PI * 2);
    ctx.arc(x2, y2, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Wire
    ctx.strokeStyle = 'rgba(21, 34, 50, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Bunting pennants & glowing paper lanterns with tassels
    const count = 6;
    for (let b = 1; b <= count; b += 1) {
      const t = b / (count + 1);
      const sway = Math.sin(time * 2.2 + i + b) * 1.8;
      const lx = x1 + (x2 - x1) * t + sample.tx * sway;
      const ly = y1 + (y2 - y1) * t + sample.ty * sway;
      const pulse = 0.82 + 0.18 * Math.sin(time * 3.1 + i * 1.7 + b);

      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 24 * pulse);
      glow.addColorStop(0, 'rgba(255, 196, 86, 0.65)');
      glow.addColorStop(1, 'rgba(255, 150, 54, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 24 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Tassel
      ctx.strokeStyle = PALETTE.coral;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lx, ly + 4);
      ctx.lineTo(lx, ly + 9);
      ctx.stroke();

      ctx.fillStyle = bulbColors[(i + b) % bulbColors.length];
      ctx.beginPath();
      ctx.arc(lx, ly, 6, 0, Math.PI * 2);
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
