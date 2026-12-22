// Keyboard and pointer input state for driving, items, confirm, and pause.

export const ACTION_CONFIRM = 1;
export const ACTION_ITEM = 2;
export const ACTION_PAUSE = 4;

export function createInput(canvas) {
  const held = new Set();
  let actions = 0;
  let pointerSteer = 0;
  let pointerThrottle = false;

  function onKeyDown(event) {
    const code = event.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      event.preventDefault();
    }
    if (!event.repeat) {
      if (code === 'Enter') actions |= ACTION_CONFIRM;
      if (code === 'Space' || code === 'KeyE') actions |= ACTION_ITEM;
      if (code === 'KeyP' || code === 'Escape') actions |= ACTION_PAUSE;
    }
    held.add(code);
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onBlur() {
    held.clear();
    pointerSteer = 0;
    pointerThrottle = false;
  }

  function updatePointer(event) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerSteer = Math.abs(nx) < 0.14 ? 0 : Math.max(-1, Math.min(1, nx * 1.4));
  }

  function onPointerDown(event) {
    actions |= ACTION_CONFIRM;
    pointerThrottle = true;
    updatePointer(event);
  }

  function onPointerMove(event) {
    if (pointerThrottle) updatePointer(event);
  }

  function onPointerUp() {
    pointerThrottle = false;
    pointerSteer = 0;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  function readDrive() {
    const throttle = held.has('KeyW') || held.has('ArrowUp') || pointerThrottle ? 1 : 0;
    const brake = held.has('KeyS') || held.has('ArrowDown') ? 1 : 0;
    let steer = 0;
    if (held.has('KeyA') || held.has('ArrowLeft')) steer -= 1;
    if (held.has('KeyD') || held.has('ArrowRight')) steer += 1;
    if (steer === 0 && pointerThrottle) steer = pointerSteer;
    return { throttle, brake, steer };
  }

  function takeActions() {
    const current = actions;
    actions = 0;
    return current;
  }

  function destroy() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
  }

  return { readDrive, takeActions, destroy };
}
