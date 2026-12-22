// Frame composition, smooth north-up chase camera, vignette, grain, and responsive scaling.
import { PALETTE, VIEW, WORLD } from './config.js';
import { createGrainPattern } from './random.js';
import {
  buildStaticTrackCanvas,
  drawLighthouseBeam,
  drawStartGantry,
  drawTidePads,
  drawWaterShimmer,
} from './art-track.js';
import {
  drawBoats,
  drawFireflies,
  drawLanternStrings,
  drawParticles,
  drawTreesAndSpectators,
} from './art-props.js';
import { drawKart, drawPickupBoxes } from './art-karts.js';
import { drawConfetti, drawHUD } from './art-hud.js';
import { drawPauseOverlay, drawResultsOverlay, drawTitleOverlay } from './art-overlays.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_RESULTS = 'results';

export function createRenderer(canvas, track) {
  const ctx = canvas.getContext('2d');
  const staticWorld = buildStaticTrackCanvas(track);
  const grain = createGrainPattern(ctx, 29);

  const cam = {
    x: 1200,
    y: 380,
    zoom: 1.5,
    initialized: false,
  };

  function resetCamera(state) {
    const p = state.karts[0];
    const look = 40 + Math.min(40, p.speed * 0.08);
    cam.x = p.x + Math.cos(p.heading) * look;
    cam.y = p.y + Math.sin(p.heading) * look;
    cam.zoom = p.boostTimer > 0 ? 1.42 : 1.5;
    cam.initialized = true;
  }

  function updateCamera(state) {
    const p = state.karts[0];
    if (!cam.initialized) {
      resetCamera(state);
      return;
    }
    const look = 40 + Math.min(40, p.speed * 0.08);
    const tx = p.x + Math.cos(p.heading) * look;
    const ty = p.y + Math.sin(p.heading) * look;
    cam.x += (tx - cam.x) * 0.14;
    cam.y += (ty - cam.y) * 0.14;

    const targetZoom = p.boostTimer > 0 ? 1.42 : 1.5;
    cam.zoom += (targetZoom - cam.zoom) * 0.08;

    const halfW = (VIEW.width * 0.5) / cam.zoom;
    const halfH = (VIEW.height * 0.5) / cam.zoom;
    cam.x = Math.max(halfW, Math.min(WORLD.width - halfW, cam.x));
    cam.y = Math.max(halfH, Math.min(WORLD.height - halfH, cam.y));
  }

  function drawSpeedLines(player, time) {
    if (player.boostTimer <= 0) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 224, 150, 0.36)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 14; i += 1) {
      const angle = (i / 14) * Math.PI * 2 + Math.sin(time * 8 + i) * 0.08;
      const r1 = 360 + ((i * 53 + time * 420) % 140);
      const r2 = r1 + 95;
      ctx.beginPath();
      ctx.moveTo(VIEW.width * 0.5 + Math.cos(angle) * r1, VIEW.height * 0.5 + Math.sin(angle) * r1 * 0.62);
      ctx.lineTo(VIEW.width * 0.5 + Math.cos(angle) * r2, VIEW.height * 0.5 + Math.sin(angle) * r2 * 0.62);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawVignetteAndGrain() {
    const vig = ctx.createRadialGradient(
      VIEW.width * 0.5,
      VIEW.height * 0.5,
      VIEW.height * 0.36,
      VIEW.width * 0.5,
      VIEW.height * 0.5,
      VIEW.width * 0.72,
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(7, 15, 26, 0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);

    if (grain) {
      ctx.save();
      ctx.fillStyle = grain;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.restore();
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const ch = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
  }

  function draw(state, screen, options = {}) {
    resizeCanvas();
    if (options.snapCamera) resetCamera(state);
    else updateCamera(state);

    ctx.save();
    ctx.fillStyle = PALETTE.skyTop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    const ox = (canvas.width - VIEW.width * scale) * 0.5;
    const oy = (canvas.height - VIEW.height * scale) * 0.5;
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    ctx.beginPath();
    ctx.rect(0, 0, VIEW.width, VIEW.height);
    ctx.clip();

    // World space
    ctx.save();
    ctx.translate(VIEW.width * 0.5, VIEW.height * 0.5);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    ctx.drawImage(staticWorld, 0, 0);
    drawWaterShimmer(ctx, state.time);
    drawLighthouseBeam(ctx, state.time);
    drawTidePads(ctx, state.pads, state.time);
    drawBoats(ctx, state.time);
    drawTreesAndSpectators(ctx, state.time);
    drawPickupBoxes(ctx, state.pickups, state.time);
    drawParticles(ctx, state.particles);

    // Draw karts sorted slightly by y for clean overlap
    const sortedKarts = [...state.karts].sort((a, b) => a.y - b.y);
    for (let i = 0; i < sortedKarts.length; i += 1) {
      drawKart(ctx, sortedKarts[i], state.time);
    }

    drawLanternStrings(ctx, state.track, state.time);
    drawStartGantry(ctx, state.track, state.time);
    drawFireflies(ctx, state.fireflies, state.time);
    ctx.restore();

    // Screen space effects & HUD
    drawSpeedLines(state.karts[0], state.time);
    drawVignetteAndGrain();

    if (screen === SCREEN_RESULTS) {
      drawConfetti(ctx, state.confetti);
      drawHUD(ctx, state, options);
      drawResultsOverlay(ctx, state);
    } else if (screen === SCREEN_TITLE) {
      drawTitleOverlay(ctx);
    } else if (screen === SCREEN_PAUSED) {
      drawHUD(ctx, state, options);
      drawPauseOverlay(ctx);
    } else {
      drawHUD(ctx, state, options);
    }

    ctx.restore();
  }

  return { draw, resetCamera };
}
