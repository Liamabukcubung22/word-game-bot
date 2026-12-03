// Boot and the one loop: input is read every frame, the game advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between three screens: title, play and game over.
//
// ?seed=N fixes the board. ?shot=cover|play|chain|end (with &seed=N) stages that scene instead
// of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, SEED_DEFAULT, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, clearSelection, selectCell, startRound, submitWord, tick, useHint } from './chain.js';
import { ACTION_CLEAR, ACTION_CONFIRM, ACTION_HINT, ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SEED_DEFAULT;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const game = createGame(seed, readBest());
  const scene = stageShot(name, game, createRandom(seed));
  let painted = 0;
  function paint() {
    renderer.draw(game, game.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let round = 0;
  let game = createGame(seed, readBest());
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    round += 1;
    startRound(game, createRandom(seed + round));
    screen = SCREEN_PLAY;
    announce('Playing. 90 seconds. Find a word on the board.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    audio.over();
    if (game.score > game.best) saveBest(game.score);
    announce(`Time is up. Score ${game.score}. Best ${game.best}.`);
  }

  function handleTaps() {
    if (screen !== SCREEN_PLAY) return;
    for (const tap of input.takeTaps()) {
      if (tap.kind === 'cell') {
        selectCell(game, tap.index);
        audio.click();
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions === 0) return;
    audio.unlock();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (actions & ACTION_CONFIRM) {
      const ok = submitWord(game);
      if (ok) {
        if (game.chain >= 3) audio.chain();
        else audio.good();
      } else if (game.selected.length === 0) audio.bad();
    } else if (actions & ACTION_CLEAR) {
      clearSelection(game);
    } else if (actions & ACTION_HINT) {
      if (useHint(game)) audio.hint();
    } else if (actions & ACTION_RESTART) {
      startGame();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleTaps();
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        if (tick(game, STEP)) endGame();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game, game.best);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      announce('Paused. The clock keeps running — come back!');
    }
  });

  announce('Word Chain Rush. Press Space or click to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
