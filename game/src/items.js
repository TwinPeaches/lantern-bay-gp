// Gift-box item pickups, active item effects (Pepper Boost, Moon Shield, Splash Pop), and tide pads.
import { ITEM_KINDS, ITEM_LIST, ITEM_META } from './config.js';

const BOX_SLOTS = [
  { frac: 0.14, d: -18 },
  { frac: 0.25, d: 18 },
  { frac: 0.48, d: -6 },
  { frac: 0.70, d: -20 },
  { frac: 0.87, d: 18 },
];

const PAD_SLOTS = [
  { frac: 0.23, d: -14 },
  { frac: 0.77, d: -14 },
];

export function createPickups(track) {
  return BOX_SLOTS.map((slot, index) => {
    const s = track.wrapS(slot.frac * track.totalLength);
    const pos = track.toWorld(s, slot.d);
    return {
      index,
      s,
      d: slot.d,
      x: pos.x,
      y: pos.y,
      angle: pos.angle,
      active: true,
      respawn: 0,
      bobOffset: index * 1.1,
    };
  });
}

export function createTidePads(track) {
  return PAD_SLOTS.map((slot, index) => {
    const s = track.wrapS(slot.frac * track.totalLength);
    const pos = track.toWorld(s, slot.d);
    return {
      index,
      s,
      d: slot.d,
      x: pos.x,
      y: pos.y,
      angle: pos.angle,
    };
  });
}

function wrapDeltaS(a, b, totalLength) {
  let diff = a - b;
  if (diff > totalLength * 0.5) diff -= totalLength;
  if (diff < -totalLength * 0.5) diff += totalLength;
  return diff;
}

export function updatePickups(pickups, karts, dt, track, rng) {
  const events = [];
  for (let i = 0; i < pickups.length; i += 1) {
    const box = pickups[i];
    if (!box.active) {
      box.respawn -= dt;
      if (box.respawn <= 0) {
        box.active = true;
        box.respawn = 0;
      }
      continue;
    }
    for (let k = 0; k < karts.length; k += 1) {
      const kart = karts[k];
      if (kart.finished) continue;
      const ds = Math.abs(wrapDeltaS(kart.s, box.s, track.totalLength));
      const dd = Math.abs(kart.d - box.d);
      if (ds < 28 && dd < 28) {
        box.active = false;
        box.respawn = 3.0;
        if (kart.heldItem === null) {
          const kind = rng.pick(ITEM_LIST);
          kart.heldItem = kind;
          events.push({ kart, kind });
        }
        break;
      }
    }
  }
  return events;
}

export function updateTidePads(pads, karts, track) {
  const triggered = [];
  for (let i = 0; i < pads.length; i += 1) {
    const pad = pads[i];
    for (let k = 0; k < karts.length; k += 1) {
      const kart = karts[k];
      if (kart.finished) continue;
      const ds = Math.abs(wrapDeltaS(kart.s, pad.s, track.totalLength));
      const dd = Math.abs(kart.d - pad.d);
      if (ds < 34 && dd < 24) {
        if (kart.tideTimer < 0.8) triggered.push(kart);
        kart.tideTimer = 1.2;
      }
    }
  }
  return triggered;
}

export function findSplashTarget(user, karts, track) {
  let best = null;
  let bestDist = ITEM_META[ITEM_KINDS.SPLASH].range + 1;
  for (let i = 0; i < karts.length; i += 1) {
    const rival = karts[i];
    if (rival === user || rival.finished) continue;
    let ahead = rival.s - user.s;
    if (ahead < 0) ahead += track.totalLength;
    if (ahead > 10 && ahead <= ITEM_META[ITEM_KINDS.SPLASH].range && ahead < bestDist) {
      best = rival;
      bestDist = ahead;
    }
  }
  return best;
}

export function useItem(kart, karts, track) {
  const kind = kart.heldItem;
  if (!kind) return null;
  kart.heldItem = null;
  kart.itemsUsed += 1;

  if (kind === ITEM_KINDS.BOOST) {
    kart.boostTimer = ITEM_META[ITEM_KINDS.BOOST].duration;
    return { kind, target: null };
  }
  if (kind === ITEM_KINDS.SHIELD) {
    kart.shieldTimer = ITEM_META[ITEM_KINDS.SHIELD].duration;
    return { kind, target: null };
  }
  const target = findSplashTarget(kart, karts, track);
  if (target && target.shieldTimer <= 0) {
    target.splashTimer = ITEM_META[ITEM_KINDS.SPLASH].duration;
  }
  return { kind, target };
}
