// Deterministic AI driving, racing-line selection, avoidance, and item usage.
import { ITEM_KINDS } from './config.js';
import { findSplashTarget } from './items.js';
import { kartProgress } from './kart.js';

function forwardDist(fromS, toS, totalLength) {
  let d = toS - fromS;
  if (d < 0) d += totalLength;
  return d;
}

export function computeAIDrive(kart, karts, pickups, pads, track, dt, playerProgress) {
  let targetD = kart.preferredLine;

  // Seek nearby active pickup when holding nothing, or tide pad when close
  if (kart.heldItem === null) {
    let bestBoxDist = 260;
    for (let i = 0; i < pickups.length; i += 1) {
      const box = pickups[i];
      if (!box.active) continue;
      const ahead = forwardDist(kart.s, box.s, track.totalLength);
      if (ahead > 12 && ahead < bestBoxDist) {
        bestBoxDist = ahead;
        targetD = box.d;
      }
    }
  } else {
    for (let i = 0; i < pads.length; i += 1) {
      const pad = pads[i];
      const ahead = forwardDist(kart.s, pad.s, track.totalLength);
      if (ahead > 10 && ahead < 210) {
        targetD = pad.d;
        break;
      }
    }
  }

  // Gentle lateral avoidance of nearby karts
  for (let i = 0; i < karts.length; i += 1) {
    const other = karts[i];
    if (other === kart) continue;
    const ahead = forwardDist(kart.s, other.s, track.totalLength);
    if (ahead < 65 || ahead > track.totalLength - 45) {
      const dd = kart.d - other.d;
      if (Math.abs(dd) < 34) {
        targetD += dd >= 0 ? 22 : -22;
      }
    }
  }

  const limit = track.maxLateral();
  if (targetD < -limit) targetD = -limit;
  if (targetD > limit) targetD = limit;

  const diffD = targetD - kart.d;
  const steer = Math.abs(diffD) < 3 ? 0 : Math.max(-1, Math.min(1, diffD / 24));

  // Look ahead for sharp corners to ease throttle slightly
  const aheadSample = track.sampleAt(kart.s + 115);
  const throttle = aheadSample.curvature > 0.0048 && kart.speed > 280 ? 0.72 : 1.0;

  // Light rubber-banding keeps the pack competitive
  const myProgress = kartProgress(kart, track.totalLength);
  const gap = playerProgress - myProgress;
  const rubber = Math.max(0.92, Math.min(1.015, 1 + gap / 2600));
  const topSpeedScale = kart.aiSpeedFactor * rubber;

  // Decide whether to use held item
  let useHeldItem = false;
  if (kart.heldItem !== null) {
    kart.aiItemDelay -= dt;
    if (kart.aiItemDelay <= 0) {
      if (kart.heldItem === ITEM_KINDS.BOOST && aheadSample.curvature < 0.0032) {
        useHeldItem = true;
      } else if (kart.heldItem === ITEM_KINDS.SHIELD) {
        useHeldItem = true;
      } else if (kart.heldItem === ITEM_KINDS.SPLASH && findSplashTarget(kart, karts, track)) {
        useHeldItem = true;
      }
    }
  } else {
    kart.aiItemDelay = 0.55;
  }

  return {
    controls: { throttle, brake: 0, steer },
    topSpeedScale,
    useHeldItem,
  };
}
