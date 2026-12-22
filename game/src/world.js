// Pure race simulation: grid, countdown, physics, contacts, laps, positions, and events.
import { DRIVERS, ITEM_KINDS, ITEM_META, PHYSICS, TOTAL_LAPS, WORLD } from './config.js';
import { createTrack } from './track.js';
import { createKart, kartProgress, stepKart, syncKartPose } from './kart.js';
import { createPickups, createTidePads, updatePickups, updateTidePads, useItem } from './items.js';
import { computeAIDrive } from './ai.js';

export const EVENT_COUNTDOWN = 1;
export const EVENT_GO = 2;
export const EVENT_PICKUP = 4;
export const EVENT_BOOST = 8;
export const EVENT_SPLASH = 16;
export const EVENT_LAP = 32;
export const EVENT_FINISH = 64;

export const PHASE_COUNTDOWN = 'countdown';
export const PHASE_RACING = 'racing';
export const PHASE_FINISHED = 'finished';

export function createWorld(rng) {
  const track = createTrack();

  // Pre-seeded decorative fireflies and water glints
  const fireflies = [];
  for (let i = 0; i < 42; i += 1) {
    fireflies.push({
      x: rng.range(120, WORLD.width - 120),
      y: rng.range(140, WORLD.height - 120),
      phase: rng.range(0, Math.PI * 2),
      speed: rng.range(0.7, 1.5),
      radius: rng.range(2.0, 3.6),
    });
  }

  const state = {
    track,
    phase: PHASE_COUNTDOWN,
    time: 0,
    raceTime: 0,
    countdownTimer: PHYSICS.countdownStep,
    countdownValue: 3,
    goBannerTimer: 0,
    finalLapTimer: 0,
    itemPopTimer: 0,
    itemPopName: '',
    karts: [],
    pickups: [],
    pads: [],
    particles: [],
    confetti: [],
    fireflies,
    finishOrder: [],
    playerFinished: false,
  };

  function setupGrid() {
    state.phase = PHASE_COUNTDOWN;
    state.time = 0;
    state.raceTime = 0;
    state.countdownTimer = PHYSICS.countdownStep;
    state.countdownValue = 3;
    state.goBannerTimer = 0;
    state.finalLapTimer = 0;
    state.itemPopTimer = 0;
    state.itemPopName = '';
    state.particles = [];
    state.confetti = [];
    state.finishOrder = [];
    state.playerFinished = false;

    // 2x2 grid behind s=0: Pip back-left (-105, -22), Moss front-left (-55, -22),
    // Sol front-right (-55, +22), Nyx back-right (-105, +22)
    const slots = [
      { s: track.wrapS(-105), d: -22 },
      { s: track.wrapS(-55), d: -22 },
      { s: track.wrapS(-55), d: 22 },
      { s: track.wrapS(-105), d: 22 },
    ];
    state.karts = DRIVERS.map((driver, i) => createKart(driver, i, slots[i].s, slots[i].d, track));
    state.pickups = createPickups(track);
    state.pads = createTidePads(track);
    updateRanks();
  }

  function spawnParticle(x, y, vx, vy, life, size, color) {
    if (state.particles.length > 220) return;
    state.particles.push({ x, y, vx, vy, life, maxLife: life, size, color });
  }

  function spawnConfettiBurst() {
    const colors = ['#eb5e4b', '#f6b945', '#5ec99b', '#9474d6', '#fbf3e4', '#4be2d4'];
    for (let i = 0; i < 64; i += 1) {
      state.confetti.push({
        x: rng.range(180, 1100),
        y: rng.range(-40, 140),
        vx: rng.range(-55, 55),
        vy: rng.range(60, 145),
        rot: rng.range(0, Math.PI * 2),
        vrot: rng.range(-6, 6),
        size: rng.range(5, 10),
        color: colors[i % colors.length],
      });
    }
  }

  function updateRanks() {
    const ordered = [...state.karts].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished !== b.finished) return a.finished ? -1 : 1;
      const pa = kartProgress(a, track.totalLength);
      const pb = kartProgress(b, track.totalLength);
      if (Math.abs(pb - pa) > 1) return pb - pa;
      return a.d - b.d;
    });
    for (let i = 0; i < ordered.length; i += 1) {
      ordered[i].rank = i + 1;
    }
  }

  function resolveContacts() {
    const karts = state.karts;
    const limit = track.maxLateral();
    for (let i = 0; i < karts.length; i += 1) {
      for (let j = i + 1; j < karts.length; j += 1) {
        const a = karts[i];
        const b = karts[j];
        let ds = a.s - b.s;
        if (ds > track.totalLength * 0.5) ds -= track.totalLength;
        if (ds < -track.totalLength * 0.5) ds += track.totalLength;
        const dd = a.d - b.d;
        if (Math.abs(ds) < 34 && Math.abs(dd) < 26) {
          const sign = dd >= 0 ? 1 : -1;
          const aShield = a.shieldTimer > 0;
          const bShield = b.shieldTimer > 0;
          if (aShield && !bShield) {
            b.d = Math.max(-limit, Math.min(limit, b.d - sign * PHYSICS.contactPush));
            b.speed *= PHYSICS.contactSpeedLoss;
          } else if (bShield && !aShield) {
            a.d = Math.max(-limit, Math.min(limit, a.d + sign * PHYSICS.contactPush));
            a.speed *= PHYSICS.contactSpeedLoss;
          } else {
            const half = PHYSICS.contactPush * 0.55;
            a.d = Math.max(-limit, Math.min(limit, a.d + sign * half));
            b.d = Math.max(-limit, Math.min(limit, b.d - sign * half));
            a.speed *= 0.94;
            b.speed *= 0.94;
          }
          syncKartPose(a, track);
          syncKartPose(b, track);
        }
      }
    }
  }

  function emitKartEffects(kart) {
    const backX = kart.x - Math.cos(kart.heading) * 18;
    const backY = kart.y - Math.sin(kart.heading) * 18;
    if (kart.boostTimer > 0 || kart.tideTimer > 0) {
      const color = kart.boostTimer > 0 ? '#ff7b36' : '#4be2d4';
      spawnParticle(
        backX + rng.range(-5, 5),
        backY + rng.range(-5, 5),
        -Math.cos(kart.heading) * rng.range(70, 140) + rng.range(-25, 25),
        -Math.sin(kart.heading) * rng.range(70, 140) + rng.range(-25, 25),
        rng.range(0.22, 0.38),
        rng.range(4, 7),
        color,
      );
    } else if (kart.speed > 170 && rng.next() < 0.35) {
      spawnParticle(
        backX + rng.range(-6, 6),
        backY + rng.range(-6, 6),
        rng.range(-18, 18),
        rng.range(-18, 18),
        0.28,
        3.2,
        'rgba(246, 235, 216, 0.45)',
      );
    }
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.confetti.length - 1; i >= 0; i -= 1) {
      const c = state.confetti[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      if (c.y > 760) {
        c.y = -20;
        c.x = rng.range(80, 1200);
      }
    }
  }

  function step(dt, playerControls, useItemPressed, idlePreview = false) {
    let events = 0;
    state.time += dt;
    state.goBannerTimer = Math.max(0, state.goBannerTimer - dt);
    state.finalLapTimer = Math.max(0, state.finalLapTimer - dt);
    state.itemPopTimer = Math.max(0, state.itemPopTimer - dt);
    updateParticles(dt);

    if (idlePreview) return events;

    if (state.phase === PHASE_COUNTDOWN) {
      state.countdownTimer -= dt;
      if (state.countdownTimer <= 0) {
        state.countdownValue -= 1;
        if (state.countdownValue > 0) {
          state.countdownTimer += PHYSICS.countdownStep;
          events |= EVENT_COUNTDOWN;
        } else {
          state.phase = PHASE_RACING;
          state.goBannerTimer = 1.0;
          events |= EVENT_GO;
        }
      }
      return events;
    }

    state.raceTime += dt;
    const player = state.karts[0];
    const playerProgress = kartProgress(player, track.totalLength);

    for (let i = 0; i < state.karts.length; i += 1) {
      const kart = state.karts[i];
      let controls;
      let speedScale = 1.0;
      let wantItem = false;

      if (kart.isPlayer && !kart.finished) {
        controls = playerControls;
        wantItem = useItemPressed;
      } else {
        const ai = computeAIDrive(kart, state.karts, state.pickups, state.pads, track, dt, playerProgress);
        controls = ai.controls;
        speedScale = kart.finished ? 0.68 : ai.topSpeedScale;
        wantItem = !kart.finished && ai.useHeldItem;
      }

      if (wantItem && kart.heldItem) {
        const res = useItem(kart, state.karts, track);
        if (res) {
          if (res.kind === ITEM_KINDS.BOOST) events |= EVENT_BOOST;
          if (res.kind === ITEM_KINDS.SPLASH) {
            events |= EVENT_SPLASH;
            if (res.target) {
              for (let s = 0; s < 14; s += 1) {
                spawnParticle(
                  res.target.x,
                  res.target.y,
                  rng.range(-90, 90),
                  rng.range(-90, 90),
                  0.45,
                  rng.range(5, 9),
                  '#ff5eb8',
                );
              }
            }
          }
        }
      }

      const crossedLap = stepKart(kart, controls, dt, track, state.raceTime, speedScale);
      if (crossedLap && !kart.finished) {
        if (kart.isPlayer) {
          events |= EVENT_LAP;
          if (kart.laps === TOTAL_LAPS - 1) {
            state.finalLapTimer = 1.8;
          }
        }
        if (kart.laps >= TOTAL_LAPS) {
          kart.finished = true;
          kart.finishTime = state.raceTime;
          state.finishOrder.push(kart);
          if (kart.isPlayer) {
            state.playerFinished = true;
            state.phase = PHASE_FINISHED;
            spawnConfettiBurst();
            events |= EVENT_FINISH;
          }
        }
      }
      emitKartEffects(kart);
    }

    resolveContacts();

    const picked = updatePickups(state.pickups, state.karts, dt, track, rng);
    for (let i = 0; i < picked.length; i += 1) {
      if (picked[i].kart.isPlayer) {
        events |= EVENT_PICKUP;
        state.itemPopName = ITEM_META[picked[i].kind].name;
        state.itemPopTimer = 1.4;
      }
    }

    const padded = updateTidePads(state.pads, state.karts, track);
    for (let i = 0; i < padded.length; i += 1) {
      if (padded[i].isPlayer) events |= EVENT_BOOST;
    }

    updateRanks();
    return events;
  }

  setupGrid();

  return {
    state,
    reset: setupGrid,
    step,
  };
}
