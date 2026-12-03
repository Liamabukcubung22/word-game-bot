// Everything the player sees: the title screen with the rules, the round in progress, and the
// results screen. All drawing is canvas 2D on a fixed 1280x720 logical field, scaled to the
// window, so the screenshots read the same at any size.
import { BOARD_COLS, BOARD_ROWS, FIELD, FONT, PALETTE } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, bestWord, currentWord } from './chain.js';

/** Board geometry: 4x4 cells of 110 px with 12 px gaps, starting at (60, 150). */
export const BOARD_X = 60;
export const BOARD_Y = 150;
export const CELL = 110;
export const GAP = 12;

/** The right-hand panel and its buttons. */
const PANEL_X = 600;
const PANEL_Y = 150;
const PANEL_W = 620;
const PANEL_H = 476;
const BTN_H = 54;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function cellRect(index) {
  const row = Math.floor(index / BOARD_COLS);
  const col = index % BOARD_COLS;
  return {
    x: BOARD_X + col * (CELL + GAP),
    y: BOARD_Y + row * (CELL + GAP),
    w: CELL,
    h: CELL,
    cx: BOARD_X + col * (CELL + GAP) + CELL / 2,
    cy: BOARD_Y + row * (CELL + GAP) + CELL / 2,
  };
}

/** Which board cell (if any) sits under canvas coordinates x, y. */
export function cellAt(x, y) {
  for (let index = 0; index < BOARD_ROWS * BOARD_COLS; index += 1) {
    const r = cellRect(index);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return index;
  }
  return null;
}

/** Button hit areas, shared with input: submit, clear, hint. */
export function buttonAt(x, y) {
  const buttons = [
    { id: 'submit', x: PANEL_X + 24, y: PANEL_Y + PANEL_H - 78, w: 180, h: BTN_H },
    { id: 'clear', x: PANEL_X + 220, y: PANEL_Y + PANEL_H - 78, w: 150, h: BTN_H },
    { id: 'hint', x: PANEL_X + 386, y: PANEL_Y + PANEL_H - 78, w: 210, h: BTN_H },
  ];
  for (const b of buttons) {
    if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return b.id;
  }
  return null;
}

function drawBackground(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, PALETTE.backdrop2);
  grad.addColorStop(1, PALETTE.backdrop);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let x = 40; x < FIELD.width; x += 80) {
    for (let y = 40; y < FIELD.height; y += 80) {
      ctx.font = 'bold 44px ' + FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('W', x, y);
    }
  }
}

function drawHeader(ctx, game) {
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '900 34px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillText('WORD CHAIN RUSH', 60, 62);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '600 20px ' + FONT;
  ctx.fillText('link words letter to letter', 60, 92);
  // Score, centre.
  ctx.fillStyle = PALETTE.text;
  ctx.font = '900 30px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 560, 52);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '900 44px ' + FONT;
  ctx.fillText(String(game.score), 560, 94);
  // Timer bar, right.
  const seconds = Math.ceil(game.timeLeft);
  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, '0');
  const low = game.timeLeft <= 10;
  ctx.fillStyle = low ? PALETTE.timerLow : PALETTE.timer;
  ctx.font = '900 44px ' + FONT;
  ctx.textAlign = 'right';
  ctx.fillText(`${mm}:${ss}`, 1220, 62);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  rr(ctx, 980, 78, 240, 14, 7);
  ctx.fill();
  ctx.fillStyle = low ? PALETTE.timerLow : PALETTE.timer;
  rr(ctx, 980, 78, 240 * Math.max(0, game.timeLeft / 90), 14, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '600 18px ' + FONT;
  ctx.textAlign = 'right';
  ctx.fillText(low ? 'HURRY!' : 'TIME LEFT', 1220, 116);
  // Chain multiplier badge, between the score and the timer.
  const mult = game.multiplier;
  ctx.fillStyle = mult >= 3 ? PALETTE.accent : 'rgba(255,255,255,0.14)';
  rr(ctx, 740, 104, 220, 34, 17);
  ctx.fill();
  ctx.fillStyle = mult >= 3 ? PALETTE.ink : PALETTE.text;
  ctx.font = '900 20px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(`CHAIN x${mult}  ·  ${game.chain} LINK${game.chain === 1 ? '' : 'S'}`, 850, 128);
}

function drawBoard(ctx, game) {
  const letters = game.board || [];
  for (let index = 0; index < BOARD_ROWS * BOARD_COLS; index += 1) {
    const r = cellRect(index);
    const letter = letters[index] || '';
    const selectedAt = game.selected.indexOf(index);
    const isHint = game.hint !== null && game.hint.path.includes(index);
    const isStart = game.requiredStart !== null && game.selected.length === 0 && letter === game.requiredStart;
    ctx.fillStyle = selectedAt !== -1 ? PALETTE.cellSel : isHint ? PALETTE.cellHint : isStart ? PALETTE.cellStart : PALETTE.cell;
    rr(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.fill();
    ctx.lineWidth = selectedAt !== -1 ? 4 : 2;
    ctx.strokeStyle = selectedAt !== -1 ? PALETTE.accentDark : 'rgba(0,0,0,0.18)';
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 62px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, r.cx, r.cy + 2);
    if (selectedAt !== -1) {
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '900 20px ' + FONT;
      ctx.textAlign = 'right';
      ctx.fillText(String(selectedAt + 1), r.x + r.w - 10, r.y + 24);
    }
  }
  // The traced path, drawn over the cells.
  if (game.selected.length > 1) {
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    game.selected.forEach((index, i) => {
      const r = cellRect(index);
      if (i === 0) ctx.moveTo(r.cx, r.cy);
      else ctx.lineTo(r.cx, r.cy);
    });
    ctx.stroke();
  }
  ctx.textBaseline = 'alphabetic';
  // Floating +points, under the board where nothing else sits.
  for (const f of game.floating) {
    const age = 1.1 - (f.until - game.elapsed);
    const alpha = Math.max(0, 1 - age / 1.1);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = PALETTE.good;
    ctx.font = '900 40px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText(f.text, 60, 668 - age * 30);
    ctx.globalAlpha = 1;
  }
}

function drawPanel(ctx, game) {
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, PANEL_X, PANEL_Y, PANEL_W, PANEL_H, 18);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // The chain rule, always visible: which letter the next word must start with.
  if (game.requiredStart !== null) {
    ctx.font = '800 21px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('NEXT WORD MUST START WITH', PANEL_X + 24, PANEL_Y + 38);
    ctx.fillStyle = PALETTE.accent;
    rr(ctx, PANEL_X + 24, PANEL_Y + 54, 84, 84, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 64px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(game.requiredStart, PANEL_X + 66, PANEL_Y + 98);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  } else {
    ctx.font = '800 21px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('START THE CHAIN — ANY LETTER', PANEL_X + 24, PANEL_Y + 38);
    ctx.fillStyle = PALETTE.good;
    rr(ctx, PANEL_X + 24, PANEL_Y + 54, 84, 84, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 64px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', PANEL_X + 66, PANEL_Y + 98);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }
  // The word being traced, right of the tile.
  const word = currentWord(game);
  ctx.font = '800 20px ' + FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('YOUR WORD', PANEL_X + 140, PANEL_Y + 76);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 40px ' + FONT;
  ctx.fillText(word === '' ? '— tap letters —' : word.toUpperCase(), PANEL_X + 140, PANEL_Y + 122);
  // Feedback line.
  if (game.feedback.text !== '') {
    ctx.fillStyle = game.feedback.kind === 'ok' ? PALETTE.good : game.feedback.kind === 'err' ? PALETTE.bad : PALETTE.muted;
    ctx.font = '700 21px ' + FONT;
    ctx.fillText(game.feedback.text, PANEL_X + 24, PANEL_Y + 176);
  }
  // Words found so far (the last five — six would reach the buttons).
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '800 20px ' + FONT;
  ctx.fillText(`WORDS FOUND  (${game.found.length})`, PANEL_X + 24, PANEL_Y + 216);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 22px ' + FONT;
  const shown = game.found.slice(-5);
  shown.forEach((entry, i) => {
    const y = PANEL_Y + 248 + i * 30;
    ctx.fillText(`${entry.word.toUpperCase()}`, PANEL_X + 24, y);
    ctx.textAlign = 'right';
    ctx.fillText(`+${entry.points}`, PANEL_X + PANEL_W - 24, y);
    ctx.textAlign = 'left';
  });
  // Buttons.
  const buttons = [
    { id: 'submit', label: 'SUBMIT  ⏎', x: PANEL_X + 24, w: 180, bg: PALETTE.good, fg: '#ffffff' },
    { id: 'clear', label: 'CLEAR  ⌫', x: PANEL_X + 220, w: 150, bg: '#cfc3a5', fg: PALETTE.ink },
    { id: 'hint', label: `HINT  (${game.hintsLeft} left)`, x: PANEL_X + 386, w: 210, bg: PALETTE.accent, fg: PALETTE.ink },
  ];
  for (const b of buttons) {
    ctx.fillStyle = b.bg;
    rr(ctx, b.x, PANEL_Y + PANEL_H - 78, b.w, BTN_H, 12);
    ctx.fill();
    ctx.fillStyle = b.fg;
    ctx.font = '900 22px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, PANEL_Y + PANEL_H - 78 + BTN_H / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }
  // Controls reminder at the panel's foot.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 18px ' + FONT;
  ctx.fillText('Click letters · Enter submit · Backspace clear · H hint', PANEL_X + 24, PANEL_Y + PANEL_H - 14);
}

function drawTitle(ctx, game, best) {
  // A demo board behind the rules, with the word CHAIN lit up.
  const demo = ['C', 'H', 'A', 'I', 'Q', 'R', 'T', 'E', 'S', 'U', 'N', 'D', 'L', 'M', 'O', 'P'];
  const demoPath = [0, 1, 2, 3];
  ctx.globalAlpha = 0.92;
  for (let index = 0; index < 16; index += 1) {
    const r = cellRect(index);
    const lit = demoPath.includes(index);
    ctx.fillStyle = lit ? PALETTE.cellSel : 'rgba(255,248,230,0.16)';
    rr(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.fill();
    ctx.fillStyle = lit ? PALETTE.ink : 'rgba(244,239,226,0.5)';
    ctx.font = '900 62px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(demo[index], r.cx, r.cy + 2);
  }
  ctx.globalAlpha = 1;
  ctx.textBaseline = 'alphabetic';
  // The rules panel.
  const x = 600;
  const y = 130;
  const w = 620;
  const h = 496;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.font = '900 52px ' + FONT;
  ctx.fillText('WORD CHAIN', x + 28, y + 78);
  ctx.fillStyle = PALETTE.accentDark;
  ctx.fillText('RUSH', x + 28, y + 132);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 21px ' + FONT;
  ctx.fillText('A Boggle board with a chain twist.', x + 28, y + 168);
  const rules = [
    ['1', 'Tap touching letters to spell a word — 3+ letters.'],
    ['2', "Your word's LAST letter starts the NEXT word."],
    ['3', 'Chain words to raise the multiplier: x1 → x2 → x3…'],
    ['4', 'Score = letters × 10 × multiplier. 90 seconds, 1 hint.'],
    ['5', 'No word with that letter? The chain resets.'],
  ];
  ctx.font = '700 19px ' + FONT;
  rules.forEach(([n, text], i) => {
    const ry = y + 210 + i * 42;
    ctx.fillStyle = PALETTE.accent;
    ctx.beginPath();
    ctx.arc(x + 46, ry - 7, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 20px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(n, x + 46, ry);
    ctx.textAlign = 'left';
    ctx.font = '700 19px ' + FONT;
    ctx.fillText(text, x + 72, ry);
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 18px ' + FONT;
  ctx.fillText('Click letters · Enter submit · Backspace clear · H hint', x + 28, y + 440);
  if (best > 0) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 24px ' + FONT;
    ctx.fillText(`BEST SCORE: ${best}`, x + 28, y + 478);
  }
  // The start prompt, under the board.
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, 60, 640, 476, 56, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 26px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CLICK OR PRESS SPACE TO PLAY', 298, 669);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
}

function drawOver(ctx, game, best) {
  const x = 200;
  const y = 90;
  const w = 880;
  const h = 540;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 54px ' + FONT;
  ctx.fillText("TIME'S UP!", 640, y + 84);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '800 22px ' + FONT;
  ctx.fillText('FINAL SCORE', 640, y + 126);
  ctx.fillStyle = PALETTE.accentDark;
  ctx.font = '900 96px ' + FONT;
  ctx.fillText(String(game.score), 640, y + 222);
  const bw = bestWord(game);
  const stats = [
    ['WORDS FOUND', String(game.found.length)],
    ['LONGEST WORD', game.longestWord === '' ? '—' : game.longestWord.toUpperCase()],
    ['LONGEST CHAIN', `${game.bestChain} link${game.bestChain === 1 ? '' : 's'}`],
    ['BEST WORD', bw === null ? '—' : `${bw.word.toUpperCase()} +${bw.points}`],
  ];
  ctx.textAlign = 'left';
  stats.forEach(([label, value], i) => {
    const sy = y + 268 + i * 44;
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '800 21px ' + FONT;
    ctx.fillText(label, x + 60, sy);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 26px ' + FONT;
    ctx.textAlign = 'right';
    ctx.fillText(value, x + w - 60, sy);
    ctx.textAlign = 'left';
  });
  const words = game.found.map((e) => e.word.toUpperCase()).join('  ·  ');
  const wordsLine = words.length > 64 ? words.slice(0, 64) + ' …' : words;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 20px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(words === '' ? 'No words found — try again!' : wordsLine, 640, y + 466);
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, 440, y + 486, 400, 52, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 24px ' + FONT;
  ctx.textBaseline = 'middle';
  ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', 640, y + 513);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  if (game.score > 0 && game.score >= best) {
    ctx.fillStyle = PALETTE.good;
    ctx.font = '900 26px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('NEW BEST!', 640, y + 40);
    ctx.textAlign = 'left';
  }
}

/** The renderer: draws the game state on the canvas, scaled to the window. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(game, best) {
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    drawBackground(ctx);
    if (game.screen === SCREEN_TITLE) drawTitle(ctx, game, best);
    else if (game.screen === SCREEN_PLAY) {
      drawHeader(ctx, game);
      drawBoard(ctx, game);
      drawPanel(ctx, game);
    } else if (game.screen === SCREEN_OVER) drawOver(ctx, game, best);
  }
  return { draw };
}
