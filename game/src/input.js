// Keyboard, mouse and touch, turned into game intents: jump (held and pressed), duck (held),
// confirm, pause and mute, plus the pointer position in canvas coordinates for the menu buttons.
import { VIEW } from './config.js';

const JUMP_KEYS = new Set(['ArrowUp', 'KeyW', 'Space']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const CONFIRM_KEYS = new Set(['Enter', 'Space', 'KeyR']);

export function createInput(canvas) {
  const keys = new Set();
  const state = {
    jumpHeld: false,
    duckHeld: false,
    pointer: { x: -1, y: -1 },
    /** One-shot events, cleared by consume() every frame. */
    pressed: { jump: false, confirm: false, pause: false, mute: false, click: null },
  };
  let mouseJump = false;
  let mouseDuck = false;
  let touchDuckUntil = 0;
  let touchStart = null;

  const refresh = () => {
    state.jumpHeld = mouseJump || [...JUMP_KEYS].some((k) => keys.has(k));
    state.duckHeld = mouseDuck || performance.now() < touchDuckUntil || [...DUCK_KEYS].some((k) => keys.has(k));
  };

  const toCanvas = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    return { x: ((clientX - rect.left) / rect.width) * VIEW.width, y: ((clientY - rect.top) / rect.height) * VIEW.height };
  };

  window.addEventListener('keydown', (event) => {
    if (JUMP_KEYS.has(event.code) || DUCK_KEYS.has(event.code) || event.code === 'Space') event.preventDefault();
    if (event.repeat) return;
    keys.add(event.code);
    if (JUMP_KEYS.has(event.code)) state.pressed.jump = true;
    if (CONFIRM_KEYS.has(event.code)) state.pressed.confirm = true;
    if (event.code === 'KeyP' || event.code === 'Escape') state.pressed.pause = true;
    if (event.code === 'KeyM') state.pressed.mute = true;
    refresh();
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    refresh();
  });
  window.addEventListener('blur', () => {
    keys.clear();
    mouseJump = mouseDuck = false;
    state.pressed.pause = true;
    refresh();
  });

  // Mouse: left button jumps (hold to float), right button ducks; clicks also press menu buttons.
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('mousemove', (event) => {
    state.pointer = toCanvas(event.clientX, event.clientY);
  });
  canvas.addEventListener('mousedown', (event) => {
    state.pointer = toCanvas(event.clientX, event.clientY);
    if (event.button === 2) mouseDuck = true;
    if (event.button === 0) {
      mouseJump = true;
      state.pressed.jump = true;
      state.pressed.click = { ...state.pointer };
    }
    refresh();
  });
  window.addEventListener('mouseup', (event) => {
    if (event.button === 2) mouseDuck = false;
    if (event.button === 0) mouseJump = false;
    refresh();
  });

  // Touch: tap or swipe up jumps, swipe down ducks for a moment.
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
    state.pointer = toCanvas(touch.clientX, touch.clientY);
  }, { passive: false });
  canvas.addEventListener('touchend', (event) => {
    event.preventDefault();
    const touch = event.changedTouches[0];
    if (!touchStart) return;
    const dy = touch.clientY - touchStart.y;
    if (dy > 40) touchDuckUntil = performance.now() + 650;
    else {
      state.pressed.jump = true;
      state.pressed.click = toCanvas(touch.clientX, touch.clientY);
    }
    touchStart = null;
    refresh();
  }, { passive: false });

  return {
    state,
    /** Clear the one-shot events once a frame has read them. */
    consume() {
      state.pressed = { jump: false, confirm: false, pause: false, mute: false, click: null };
      refresh();
    },
  };
}
