// Deterministic screenshot staging (?shot=grid|pack|boost|finish) through the real world rules and autopilot.
import { ITEM_KINDS, PHYSICS, STEP } from './config.js';
import { PHASE_FINISHED } from './world.js';
import { SCREEN_PLAY, SCREEN_RESULTS } from './render.js';
import { computeAIDrive } from './ai.js';
import { kartProgress } from './kart.js';

function autopilotDrive(world, targetLineOffset = 0, useItemNow = false) {
  const state = world.state;
  const player = state.karts[0];
  const track = state.track;
  const ai = computeAIDrive(
    player,
    state.karts,
    state.pickups,
    state.pads,
    track,
    STEP,
    kartProgress(player, track.totalLength),
  );
  // Blend toward clean racing line
  const desiredD = Math.max(-track.maxLateral(), Math.min(track.maxLateral(), targetLineOffset));
  const diff = desiredD - player.d;
  const steer = Math.abs(diff) < 3 ? ai.controls.steer * 0.4 : Math.max(-1, Math.min(1, diff / 22));

  return {
    controls: { throttle: 1.0, brake: 0, steer },
    useItem: useItemNow || (ai.useHeldItem && player.heldItem !== null),
  };
}

function advanceCountdown(world) {
  const steps = Math.ceil((PHYSICS.countdownStep * 3 + 0.05) / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP, { throttle: 0, brake: 0, steer: 0 }, false);
  }
}

export function stageShot(name, world) {
  world.reset();

  if (name === 'grid') {
    for (let i = 0; i < 12; i += 1) {
      world.step(STEP, { throttle: 0, brake: 0, steer: 0 }, false);
    }
    return {
      screen: SCREEN_PLAY,
      options: { showTitleRibbon: true, snapCamera: true },
    };
  }

  advanceCountdown(world);

  if (name === 'pack') {
    // ~5.1s of racing into the eastern seaside curve with lighthouse, boats, tide pad, and item box ahead
    const steps = Math.round(5.1 / STEP);
    for (let i = 0; i < steps; i += 1) {
      const pilot = autopilotDrive(world, -6, false);
      world.step(STEP, pilot.controls, false);
    }
    const player = world.state.karts[0];
    if (!player.heldItem) player.heldItem = ITEM_KINDS.SHIELD;
    return {
      screen: SCREEN_PLAY,
      options: { snapCamera: true },
    };
  }

  if (name === 'boost') {
    // ~33.4s of racing into lap 2/3 market chicane with stalls on both sides, firing Pepper Boost
    const steps = Math.round(33.4 / STEP);
    for (let i = 0; i < steps; i += 1) {
      const isFireFrame = i === steps - 52;
      const pilot = autopilotDrive(world, 0, i > 180 && i < steps - 60);
      if (isFireFrame) {
        const player = world.state.karts[0];
        player.heldItem = ITEM_KINDS.BOOST;
        world.step(STEP, pilot.controls, true);
        world.state.itemPopTimer = 0;
        const rival = [...world.state.karts].find((k) => !k.isPlayer && k.rank <= 2) || world.state.karts[1];
        if (rival) rival.splashTimer = 1.6;
      } else {
        world.step(STEP, pilot.controls, pilot.useItem);
      }
    }
    world.state.karts[0].heldItem = null;
    world.state.itemPopTimer = 0;
    return {
      screen: SCREEN_PLAY,
      options: { snapCamera: true },
    };
  }

  // 'finish': run full 3-lap race to completion with player winning
  const maxSteps = Math.round(240 / STEP);
  for (let i = 0; i < maxSteps; i += 1) {
    const pilot = autopilotDrive(world, 0, true);
    world.step(STEP, pilot.controls, pilot.useItem);
    if (world.state.phase === PHASE_FINISHED) break;
  }
  for (let i = 0; i < 18; i += 1) {
    world.step(STEP, { throttle: 0, brake: 0, steer: 0 }, false, true);
  }
  return {
    screen: SCREEN_RESULTS,
    options: { snapCamera: true },
  };
}
