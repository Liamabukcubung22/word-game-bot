// Mouse and keyboard input: clicks on the board and buttons, plus the keys the panel lists.
// The canvas is scaled to the window, so clicks are mapped back into the 1280x720 field.
import { FIELD } from './config.js';
import { buttonAt, cellAt } from './render.js';

export const ACTION_CONFIRM = 1;
export const ACTION_CLEAR = 2;
export const ACTION_HINT = 4;
export const ACTION_RESTART = 8;

export function createInput(canvas) {
  let actions = 0;
  const taps = [];

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  canvas.addEventListener('contextmenu', (event) => {
    // A long press on the board must not open the browser menu mid-round.
    event.preventDefault();
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const p = toField(event);
    const cell = cellAt(p.x, p.y);
    if (cell !== null) {
      taps.push({ kind: 'cell', index: cell });
      return;
    }
    const button = buttonAt(p.x, p.y);
    if (button === 'submit') actions |= ACTION_CONFIRM;
    else if (button === 'clear') actions |= ACTION_CLEAR;
    else if (button === 'hint') actions |= ACTION_HINT;
    else actions |= ACTION_CONFIRM;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'Backspace' || event.code === 'Escape') {
      actions |= ACTION_CLEAR;
      event.preventDefault();
    } else if (event.code === 'KeyH') {
      actions |= ACTION_HINT;
    } else if (event.code === 'KeyR') {
      actions |= ACTION_RESTART;
    }
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeTaps() {
      return taps.splice(0, taps.length);
    },
  };
}
