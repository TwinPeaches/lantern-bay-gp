// Closed Catmull-Rom circuit spline, arc-length lookup tables, normals, and corner sharpness.
import { TRACK } from './config.js';

// 14 control points clockwise around Lantern Bay:
// Start/finish straight along the north quay (heading East), sweeping seaside right-hander,
// southern waterfront into lighthouse hairpin, and western market chicane back to the quay.
const CONTROL_POINTS = [
  { x: 1260, y: 360 }, // 0: Start/finish gantry
  { x: 1620, y: 360 }, // 1: End of front straight
  { x: 2040, y: 420 }, // 2: Seaside entry
  { x: 2240, y: 690 }, // 3: Sweeping seaside right-hander
  { x: 2140, y: 1050 }, // 4: Bay curve exit
  { x: 1840, y: 1320 }, // 5: Harbor boardwalk
  { x: 1360, y: 1390 }, // 6: South pier straight
  { x: 860, y: 1380 }, // 7: Approach to lighthouse
  { x: 430, y: 1340 }, // 8: Lighthouse hairpin entry
  { x: 320, y: 1120 }, // 9: Lighthouse hairpin apex
  { x: 640, y: 970 }, // 10: Market chicane south
  { x: 540, y: 740 }, // 11: Market chicane mid
  { x: 440, y: 500 }, // 12: Market chicane north
  { x: 780, y: 360 }, // 13: Back onto front straight
];

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x:
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * t +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y:
      0.5 *
      (2 * p1.y +
        (-p0.y + p2.y) * t +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}

export function createTrack() {
  const count = CONTROL_POINTS.length;
  const rawSamples = TRACK.samples * 2;
  const raw = [];
  for (let i = 0; i < rawSamples; i += 1) {
    const u = (i / rawSamples) * count;
    const idx = Math.floor(u);
    const t = u - idx;
    const p0 = CONTROL_POINTS[(idx - 1 + count) % count];
    const p1 = CONTROL_POINTS[idx % count];
    const p2 = CONTROL_POINTS[(idx + 1) % count];
    const p3 = CONTROL_POINTS[(idx + 2) % count];
    raw.push(catmullRom(p0, p1, p2, p3, t));
  }

  // Compute cumulative arc length
  const cum = [0];
  let totalLength = 0;
  for (let i = 1; i <= rawSamples; i += 1) {
    const prev = raw[i - 1];
    const curr = raw[i % rawSamples];
    totalLength += Math.hypot(curr.x - prev.x, curr.y - prev.y);
    cum.push(totalLength);
  }

  // Resample uniformly by arc length
  const n = TRACK.samples;
  const points = [];
  let rIdx = 0;
  for (let i = 0; i < n; i += 1) {
    const target = (i / n) * totalLength;
    while (rIdx < rawSamples - 1 && cum[rIdx + 1] < target) rIdx += 1;
    const segLen = cum[rIdx + 1] - cum[rIdx] || 1;
    const alpha = (target - cum[rIdx]) / segLen;
    const a = raw[rIdx];
    const b = raw[(rIdx + 1) % rawSamples];
    points.push({
      s: target,
      x: a.x + (b.x - a.x) * alpha,
      y: a.y + (b.y - a.y) * alpha,
      tx: 1,
      ty: 0,
      nx: 0,
      ny: 1,
      angle: 0,
      curvature: 0,
    });
  }

  // Tangents, right-hand normals, heading angle, and smoothed curvature
  for (let i = 0; i < n; i += 1) {
    const prev = points[(i - 1 + n) % n];
    const next = points[(i + 1) % n];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    points[i].tx = tx;
    points[i].ty = ty;
    // Right-hand normal (positive d moves to the right of travel direction)
    points[i].nx = -ty;
    points[i].ny = tx;
    points[i].angle = Math.atan2(ty, tx);
  }

  const ds = totalLength / n;
  for (let i = 0; i < n; i += 1) {
    const prev = points[(i - 4 + n) % n];
    const next = points[(i + 4) % n];
    let da = next.angle - prev.angle;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    points[i].curvature = Math.abs(da) / (8 * ds);
  }

  function wrapS(s) {
    let m = s % totalLength;
    if (m < 0) m += totalLength;
    return m;
  }

  function sampleAt(s) {
    const ws = wrapS(s);
    const fIdx = (ws / totalLength) * n;
    const i0 = Math.floor(fIdx) % n;
    const i1 = (i0 + 1) % n;
    const t = fIdx - Math.floor(fIdx);
    const a = points[i0];
    const b = points[i1];
    const tx = a.tx + (b.tx - a.tx) * t;
    const ty = a.ty + (b.ty - a.ty) * t;
    const tLen = Math.hypot(tx, ty) || 1;
    const ux = tx / tLen;
    const uy = ty / tLen;
    return {
      s: ws,
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      tx: ux,
      ty: uy,
      nx: -uy,
      ny: ux,
      angle: Math.atan2(uy, ux),
      curvature: a.curvature + (b.curvature - a.curvature) * t,
    };
  }

  function toWorld(s, d) {
    const pt = sampleAt(s);
    return {
      x: pt.x + pt.nx * d,
      y: pt.y + pt.ny * d,
      angle: pt.angle,
      curvature: pt.curvature,
      tx: pt.tx,
      ty: pt.ty,
      nx: pt.nx,
      ny: pt.ny,
    };
  }

  function maxLateral() {
    return TRACK.halfWidth - TRACK.kartMargin;
  }

  return {
    points,
    totalLength,
    wrapS,
    sampleAt,
    toWorld,
    maxLateral,
  };
}
