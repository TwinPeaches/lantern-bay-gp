// Tiny procedural WebAudio synthesizer: countdown chime, pickup, boost, splash, lap, finish fanfare.
// Safely no-ops if WebAudio is unavailable or before a user gesture.

export function createAudio() {
  let ctx = null;
  let unlocked = false;

  function unlock() {
    if (unlocked) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      unlocked = true;
    } catch {
      ctx = null;
    }
  }

  function tone(freq, duration, type = 'triangle', gainVal = 0.08, delay = 0) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playCountdown(isGo) {
    if (isGo) tone(784, 0.28, 'triangle', 0.11);
    else tone(440, 0.16, 'sine', 0.08);
  }

  function playPickup() {
    tone(523.25, 0.1, 'triangle', 0.08, 0);
    tone(659.25, 0.14, 'triangle', 0.08, 0.07);
  }

  function playBoost() {
    tone(330, 0.22, 'sawtooth', 0.05, 0);
    tone(520, 0.24, 'triangle', 0.07, 0.05);
  }

  function playSplash() {
    tone(260, 0.18, 'square', 0.05, 0);
  }

  function playLap() {
    tone(587.33, 0.12, 'triangle', 0.08, 0);
    tone(880, 0.2, 'triangle', 0.09, 0.09);
  }

  function playFinish() {
    tone(523.25, 0.14, 'triangle', 0.09, 0);
    tone(659.25, 0.14, 'triangle', 0.09, 0.11);
    tone(783.99, 0.16, 'triangle', 0.1, 0.22);
    tone(1046.5, 0.36, 'triangle', 0.11, 0.34);
  }

  return {
    unlock,
    playCountdown,
    playPickup,
    playBoost,
    playSplash,
    playLap,
    playFinish,
  };
}
