// Hand-crafted vector karts, all four drivers (Pip, Moss, Sol, Nyx), item boxes, and item icons.
import { ITEM_KINDS, PALETTE } from './config.js';

export function drawItemIcon(ctx, kind, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 24;
  ctx.scale(s, s);

  if (kind === ITEM_KINDS.BOOST) {
    // Pepper Boost: chili/flame icon
    ctx.fillStyle = '#ff6f3c';
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.quadraticCurveTo(-2, -12, 10, -10);
    ctx.quadraticCurveTo(10, 4, -8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = PALETTE.mint;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(8, -9);
    ctx.quadraticCurveTo(12, -14, 15, -11);
    ctx.stroke();
  } else if (kind === ITEM_KINDS.SHIELD) {
    // Moon Shield: glowing crescent & bubble ring
    ctx.strokeStyle = '#9ee8ff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e4f8ff';
    ctx.beginPath();
    ctx.arc(-1, 0, 7.5, 0.4, Math.PI * 2 - 0.4);
    ctx.arc(3, 0, 6, Math.PI * 2 - 0.6, 0.6, true);
    ctx.closePath();
    ctx.fill();
  } else if (kind === ITEM_KINDS.SPLASH) {
    // Splash Pop: bright paint splat
    ctx.fillStyle = '#ff5eb8';
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const r = i % 2 === 0 ? 12 : 6;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawPickupBoxes(ctx, pickups, time) {
  for (let i = 0; i < pickups.length; i += 1) {
    const box = pickups[i];
    if (!box.active) continue;
    const bob = Math.sin(time * 3.5 + box.bobOffset) * 3;
    ctx.save();
    ctx.translate(box.x, box.y + bob);

    // Warm halo
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    glow.addColorStop(0, 'rgba(246, 185, 69, 0.65)');
    glow.addColorStop(1, 'rgba(246, 185, 69, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    // Parcel box
    ctx.rotate(Math.sin(time * 2 + box.bobOffset) * 0.14);
    ctx.fillStyle = PALETTE.gold;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-11, -11, 22, 22, 5);
    ctx.fill();
    ctx.stroke();

    // Ribbon cross
    ctx.fillStyle = PALETTE.coral;
    ctx.fillRect(-2.5, -11, 5, 22);
    ctx.fillRect(-11, -2.5, 22, 5);

    // Bow knot
    ctx.fillStyle = PALETTE.cream;
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawDriverHead(ctx, kart, time) {
  const id = kart.id;
  if (id === 'pip') {
    // Mouse ears + goggles
    ctx.fillStyle = '#d8b4a0';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-4, -8, 4.5, 0, Math.PI * 2);
    ctx.arc(-4, 8, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#ecd5c5';
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Round goggles
    ctx.fillStyle = '#6fe3f2';
    ctx.beginPath();
    ctx.arc(4, -3, 2.8, 0, Math.PI * 2);
    ctx.arc(4, 3, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (id === 'moss') {
    // Trailing red scarf
    const wave = Math.sin(time * 8 + kart.wobblePhase) * 2.5;
    ctx.strokeStyle = PALETTE.curbRed;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.quadraticCurveTo(-13, 5 + wave, -21, 3 - wave);
    ctx.stroke();

    // Turtle head
    ctx.fillStyle = '#7ad6a8';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (id === 'sol') {
    // Cat ears
    ctx.fillStyle = '#f8c86a';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(-7, -11);
    ctx.lineTo(2, -7);
    ctx.moveTo(-2, 6);
    ctx.lineTo(-7, 11);
    ctx.lineTo(2, 7);
    ctx.fill();
    ctx.stroke();

    // Straw sunhat brim
    ctx.fillStyle = '#f7e1a0';
    ctx.beginPath();
    ctx.arc(0, 0, 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = PALETTE.coral;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Nyx: violet owl + round glasses
    ctx.fillStyle = '#b49be8';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff5d6';
    ctx.beginPath();
    ctx.arc(3.5, -3.2, 2.8, 0, Math.PI * 2);
    ctx.arc(3.5, 3.2, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawKart(ctx, kart, time) {
  const bounce = kart.speed > 30 ? Math.sin(kart.wobblePhase * 16) * 0.7 : 0;

  ctx.save();
  ctx.translate(kart.x, kart.y);

  // Richer ground shadow
  ctx.save();
  ctx.translate(4, 6);
  ctx.rotate(kart.heading);
  ctx.fillStyle = 'rgba(6, 13, 22, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.rotate(kart.heading);
  ctx.translate(0, bounce);

  // Tire motion streaks when moving fast
  if (kart.speed > 130) {
    const streakLen = Math.min(26, (kart.speed - 110) * 0.09);
    ctx.strokeStyle = 'rgba(251, 243, 228, 0.25)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, -11);
    ctx.lineTo(-16 - streakLen, -11);
    ctx.moveTo(-16, 11);
    ctx.lineTo(-16 - streakLen, 11);
    ctx.stroke();
  }

  // Boost flame cone behind exhaust
  if (kart.boostTimer > 0 || kart.tideTimer > 0) {
    const flen = 22 + Math.sin(time * 36) * 6;
    ctx.fillStyle = kart.boostTimer > 0 ? '#ff6f3c' : PALETTE.cyan;
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.lineTo(-20 - flen, 0);
    ctx.lineTo(-20, 6);
    ctx.closePath();
    ctx.fill();
  }

  // Little exhaust pipe
  ctx.fillStyle = '#8b99a8';
  ctx.fillRect(-22, -3.5, 7, 7);

  // 4 chunky dark balloon tires with bright rims
  const wheelCoords = [
    [-15, -16],
    [-15, 8],
    [10, -16],
    [10, 8],
  ];
  for (let i = 0; i < wheelCoords.length; i += 1) {
    const [wx, wy] = wheelCoords[i];
    ctx.fillStyle = '#141b24';
    ctx.beginPath();
    ctx.roundRect(wx, wy, 11, 8, 3.5);
    ctx.fill();
    ctx.fillStyle = '#c8d4e0';
    ctx.fillRect(wx + 3, wy + 2.5, 5, 3);
  }

  // Soapbox kart body with rim highlight
  ctx.fillStyle = kart.color;
  ctx.strokeStyle = kart.trim;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-20, -12, 42, 24, 10);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Contrasting front bumper stripe
  ctx.fillStyle = kart.trim;
  ctx.beginPath();
  ctx.roundRect(12, -9, 9, 18, 4.5);
  ctx.fill();
  ctx.fillStyle = kart.accent;
  ctx.fillRect(13, -7, 3, 14);

  // Number plate on hood
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.roundRect(3, -5, 9, 10, 2.5);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(kart.index + 1), 7.5, 0.5);

  // Player star on nose
  if (kart.isPlayer) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(17.5, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Seat + driver head
  ctx.fillStyle = '#253545';
  ctx.beginPath();
  ctx.arc(-2, 0, 8.5, 0, Math.PI * 2);
  ctx.fill();

  drawDriverHead(ctx, kart, time);

  // Splash Pop paint splat on kart when slowed
  if (kart.splashTimer > 0) {
    ctx.fillStyle = 'rgba(255, 94, 184, 0.85)';
    ctx.beginPath();
    ctx.arc(4, -4, 6, 0, Math.PI * 2);
    ctx.arc(-5, 5, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Moon Shield bubble
  if (kart.shieldTimer > 0) {
    const pulse = 1 + Math.sin(time * 8) * 0.05;
    ctx.save();
    ctx.translate(kart.x, kart.y);
    ctx.fillStyle = 'rgba(158, 232, 255, 0.24)';
    ctx.strokeStyle = 'rgba(220, 248, 255, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 27 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
