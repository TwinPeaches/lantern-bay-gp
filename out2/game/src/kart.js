// Pure kart model, movement, steering, and lap-counting rules.
import { PHYSICS } from './config.js';

export function createKart(driver, index, startS, startD, track) {
  const pos = track.toWorld(startS, startD);
  return {
    id: driver.id,
    name: driver.name,
    title: driver.title,
    color: driver.color,
    trim: driver.trim,
    accent: driver.accent,
    isPlayer: driver.isPlayer,
    preferredLine: driver.preferredLine,
    aiSpeedFactor: driver.aiSpeedFactor,
    index,
    s: startS,
    d: startD,
    speed: 0,
    steerAngle: 0,
    x: pos.x,
    y: pos.y,
    heading: pos.angle,
    laps: 0,
    passedHalfway: false,
    finished: false,
    finishTime: 0,
    lapStartTime: 0,
    bestLap: Infinity,
    heldItem: null,
    boostTimer: 0,
    shieldTimer: 0,
    splashTimer: 0,
    tideTimer: 0,
    wobblePhase: index * 1.4,
    itemsUsed: 0,
    rank: index + 1,
    aiItemDelay: 0.4 + index * 0.25,
  };
}

export function syncKartPose(kart, track) {
  const pose = track.toWorld(kart.s, kart.d);
  const wobble = kart.splashTimer > 0 ? Math.sin(kart.wobblePhase * 18) * 0.28 : 0;
  kart.x = pose.x;
  kart.y = pose.y;
  kart.heading = pose.angle + kart.steerAngle + wobble;
}

export function kartProgress(kart, trackLength) {
  return kart.laps * trackLength + kart.s;
}

export function stepKart(kart, controls, dt, track, raceTime, topSpeedScale) {
  kart.boostTimer = Math.max(0, kart.boostTimer - dt);
  kart.shieldTimer = Math.max(0, kart.shieldTimer - dt);
  kart.splashTimer = Math.max(0, kart.splashTimer - dt);
  kart.tideTimer = Math.max(0, kart.tideTimer - dt);
  kart.wobblePhase += dt;

  const sample = track.sampleAt(kart.s);
  const cornerScale = 1 - Math.min(PHYSICS.cornerPenalty, sample.curvature * 165);

  let maxSpeed = PHYSICS.baseTopSpeed * topSpeedScale * cornerScale;
  if (kart.boostTimer > 0) maxSpeed += PHYSICS.boostSpeedBonus;
  if (kart.tideTimer > 0) maxSpeed += PHYSICS.tideSpeedBonus;
  if (kart.splashTimer > 0) maxSpeed *= PHYSICS.splashSpeedScale;

  const throttle = controls.throttle || 0;
  const brake = controls.brake || 0;
  const steer = controls.steer || 0;

  if (throttle > 0) {
    const boostAccel = kart.boostTimer > 0 ? 1.45 : 1.0;
    kart.speed += PHYSICS.accel * throttle * boostAccel * dt;
  }
  if (brake > 0) {
    kart.speed -= PHYSICS.brake * brake * dt;
  }

  const dragFactor = throttle > 0 ? 0.22 : 0.9;
  kart.speed -= kart.speed * PHYSICS.drag * dragFactor * dt;

  if (kart.speed > maxSpeed) {
    kart.speed -= (kart.speed - maxSpeed) * Math.min(1, dt * 4.5);
  }
  if (kart.speed < -PHYSICS.reverseMax) {
    kart.speed = -PHYSICS.reverseMax;
  }

  const steerScale = Math.min(1, Math.abs(kart.speed) / 145 + 0.24);
  kart.d += steer * PHYSICS.steerSpeed * steerScale * dt;
  const limit = track.maxLateral();
  if (kart.d < -limit) kart.d = -limit;
  if (kart.d > limit) kart.d = limit;

  const targetSteerAngle = steer * 0.24 * steerScale;
  kart.steerAngle += (targetSteerAngle - kart.steerAngle) * Math.min(1, dt * 11);

  const prevS = kart.s;
  const rawS = prevS + kart.speed * dt;
  kart.s = track.wrapS(rawS);

  if (kart.s > track.totalLength * 0.42 && kart.s < track.totalLength * 0.68) {
    kart.passedHalfway = true;
  }

  let crossedLap = false;
  if (kart.speed > 0 && prevS > track.totalLength * 0.78 && rawS >= track.totalLength && kart.passedHalfway) {
    kart.laps += 1;
    kart.passedHalfway = false;
    const lapTime = raceTime - kart.lapStartTime;
    if (lapTime > 1 && lapTime < kart.bestLap) {
      kart.bestLap = lapTime;
    }
    kart.lapStartTime = raceTime;
    crossedLap = true;
  }

  syncKartPose(kart, track);
  return crossedLap;
}
