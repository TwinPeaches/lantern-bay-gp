// Boot, fixed-step 60 Hz simulation loop, input/audio routing, and ?shot= screenshot mode.
import { STEP, TOTAL_LAPS } from './config.js';
import { createRandom } from './random.js';
import { ACTION_CONFIRM, ACTION_ITEM, ACTION_PAUSE, createInput } from './input.js';
import {
  createWorld,
  EVENT_BOOST,
  EVENT_COUNTDOWN,
  EVENT_FINISH,
  EVENT_GO,
  EVENT_LAP,
  EVENT_PICKUP,
  EVENT_SPLASH,
  PHASE_COUNTDOWN,
} from './world.js';
import {
  createRenderer,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_RESULTS,
  SCREEN_TITLE,
} from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const fallbackSeed = (Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0;
const seed = Number.isInteger(seedParam) ? seedParam : fallbackSeed;

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas, world.state.track);
const audio = createAudio();

function announce(message) {
  if (statusEl) statusEl.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.options);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function startRace() {
    audio.unlock();
    world.reset();
    renderer.resetCamera(world.state);
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Race starting. 3, 2, 1!');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      if (screen === SCREEN_TITLE || screen === SCREEN_RESULTS) {
        startRace();
        return false;
      }
      if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Race resumed.');
        return false;
      }
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
        return false;
      }
      if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Race resumed.');
        return false;
      }
    }
    return Boolean(actions & ACTION_ITEM);
  }

  function handleEvents(events) {
    if (events & EVENT_COUNTDOWN) audio.playCountdown(false);
    if (events & EVENT_GO) {
      audio.playCountdown(true);
      announce('Go!');
    }
    if (events & EVENT_PICKUP) audio.playPickup();
    if (events & EVENT_BOOST) audio.playBoost();
    if (events & EVENT_SPLASH) audio.playSplash();
    if (events & EVENT_LAP) {
      audio.playLap();
      const lap = Math.min(TOTAL_LAPS, world.state.karts[0].laps + 1);
      announce(`Lap ${lap} of ${TOTAL_LAPS}.`);
    }
    if (events & EVENT_FINISH) {
      audio.playFinish();
      screen = SCREEN_RESULTS;
      announce(`Finished in position ${world.state.karts[0].rank}.`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    const itemPressed = handleActions();
    let useItemQueued = itemPressed;

    if (screen === SCREEN_TITLE) {
      while (accumulator >= STEP) {
        world.step(STEP, { throttle: 0, brake: 0, steer: 0 }, false, true);
        accumulator -= STEP;
      }
    } else if (screen === SCREEN_PLAY) {
      const drive = world.state.phase === PHASE_COUNTDOWN
        ? { throttle: 0, brake: 0, steer: 0 }
        : input.readDrive();
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        const events = world.step(STEP, drive, useItemQueued, false);
        useItemQueued = false;
        handleEvents(events);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }

    renderer.draw(world.state, screen, { showControlsHint: screen === SCREEN_PLAY });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Lantern Bay Grand Prix. Press Enter or click to race.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
