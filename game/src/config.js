// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** One round lasts 90 seconds; the board is 4 by 4 letters. */
export const ROUND_SECONDS = 90;
export const BOARD_ROWS = 4;
export const BOARD_COLS = 4;

/** A word needs at least 3 letters; the chain multiplier stops at x5. */
export const MIN_WORD = 3;
export const MAX_MULT = 5;

/** One hint per round. */
export const HINTS_PER_ROUND = 1;

/** How long a feedback line stays on screen, in seconds. */
export const FEEDBACK_SECONDS = 2.2;

/** The seed a fresh game starts from; each round after it uses the next seed, so the boards
 *  are a fixed sequence — no wall clock, no Math.random, and the same seed always gives the
 *  same board. */
export const SEED_DEFAULT = 20261203;

export const PALETTE = {
  backdrop: '#0e2a28',
  backdrop2: '#123836',
  panel: '#f7ead1',
  panelDark: '#e8d5ae',
  ink: '#1c2b2a',
  muted: '#5c6b68',
  accent: '#f2b705',
  accentDark: '#c78d00',
  cell: '#fff8e6',
  cellSel: '#f2b705',
  cellHint: '#7fd1b9',
  cellStart: '#ffd94d',
  good: '#2fa36b',
  bad: '#e5534b',
  timer: '#7fd1b9',
  timerLow: '#e5534b',
  text: '#f4efe2',
  textDim: '#9db8b2',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-chain-rush.best';
