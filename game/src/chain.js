// The rules of Word Chain Rush, as pure state: selection, the chain, scoring, the timer.
// No drawing and no input here, so the same rules run in the browser and in a headless test.
import { FEEDBACK_SECONDS, HINTS_PER_ROUND, MAX_MULT, MIN_WORD, ROUND_SECONDS } from './config.js';
import { areAdjacent, findAnyWord, findWordStartingWith, generateBoard, wordAtPath } from './board.js';
import { WORD_SET } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A fresh round on the given seed. */
export function createGame(seed, best) {
  return {
    screen: SCREEN_TITLE,
    seed,
    best: best || 0,
    board: null,
    formable: [],
    selected: [],
    requiredStart: null,
    chain: 0,
    bestChain: 0,
    multiplier: 1,
    score: 0,
    found: [],
    foundWords: new Set(),
    longestWord: '',
    timeLeft: ROUND_SECONDS,
    feedback: { text: '', kind: 'info', until: 0 },
    hint: null,
    hintsLeft: HINTS_PER_ROUND,
    elapsed: 0,
    floating: [],
  };
}

function setFeedback(game, text, kind) {
  game.feedback = { text, kind, until: game.elapsed + FEEDBACK_SECONDS };
}

/** Start (or restart) a round: a fresh board from the game's seed. */
export function startRound(game, random) {
  const { letters, formable } = generateBoard(random);
  game.board = letters;
  game.formable = formable;
  game.selected = [];
  game.requiredStart = null;
  game.chain = 0;
  game.multiplier = 1;
  game.score = 0;
  game.found = [];
  game.foundWords = new Set();
  game.longestWord = '';
  game.timeLeft = ROUND_SECONDS;
  game.hint = null;
  game.hintsLeft = HINTS_PER_ROUND;
  game.elapsed = 0;
  game.floating = [];
  game.screen = SCREEN_PLAY;
  setFeedback(game, 'Find a word — tap touching letters!', 'info');
}

/** Tap a board cell: extend the path, backtrack, or refuse with a reason. */
export function selectCell(game, index) {
  if (game.screen !== SCREEN_PLAY || game.board === null) return;
  const at = game.selected.indexOf(index);
  if (at !== -1) {
    // Tapping a cell already in the path backtracks to it.
    game.selected = game.selected.slice(0, at + 1);
    game.hint = null;
    return;
  }
  if (game.selected.length === 0 && game.requiredStart !== null) {
    const letter = game.board[index];
    if (letter !== game.requiredStart) {
      setFeedback(game, `Chain! The next word must start with ${game.requiredStart}.`, 'err');
      return;
    }
  }
  if (game.selected.length > 0) {
    const last = game.selected[game.selected.length - 1];
    if (!areAdjacent(last, index)) {
      setFeedback(game, 'Letters must touch — 8 directions count.', 'err');
      return;
    }
  }
  game.selected.push(index);
  game.hint = null;
}

/** The word the player has traced so far. */
export function currentWord(game) {
  if (game.board === null) return '';
  return wordAtPath(game.board, game.selected);
}

function pointsFor(word, multiplier) {
  return word.length * 10 * multiplier;
}

/** Submit the traced word: score it, grow the chain, or refuse with a reason. */
export function submitWord(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  const word = currentWord(game);
  if (game.selected.length < MIN_WORD) {
    setFeedback(game, `Too short — words need ${MIN_WORD}+ letters.`, 'err');
    return false;
  }
  if (!WORD_SET.has(word)) {
    setFeedback(game, `"${word.toUpperCase()}" is not in the word list.`, 'err');
    game.selected = [];
    return false;
  }
  if (game.foundWords.has(word)) {
    setFeedback(game, `"${word.toUpperCase()}" already found this round.`, 'err');
    game.selected = [];
    return false;
  }
  const points = pointsFor(word, game.multiplier);
  game.score += points;
  game.found.push({ word, points, chain: game.chain + 1 });
  game.foundWords.add(word);
  if (word.length > game.longestWord.length) game.longestWord = word;
  game.chain += 1;
  if (game.chain > game.bestChain) game.bestChain = game.chain;
  game.multiplier = Math.min(game.chain, MAX_MULT);
  const lastLetter = word[word.length - 1].toUpperCase();
  game.floating.push({ text: `+${points}`, until: game.elapsed + 1.1 });
  game.selected = [];
  // The chain only continues when another word can start with the last letter.
  const next = findWordStartingWith(game.formable, lastLetter, game.foundWords);
  if (next === null) {
    game.requiredStart = null;
    game.chain = 0;
    game.multiplier = 1;
    setFeedback(game, `No word starts with ${lastLetter} — chain reset, start fresh!`, 'info');
  } else {
    game.requiredStart = lastLetter;
    setFeedback(game, `"${word.toUpperCase()}" +${points} — next word starts with ${lastLetter}!`, 'ok');
  }
  return true;
}

/** Clear the traced path without submitting. */
export function clearSelection(game) {
  game.selected = [];
  game.hint = null;
}

/** Spend the round's hint: light up one word the board holds. */
export function useHint(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  if (game.hintsLeft <= 0) {
    setFeedback(game, 'No hints left this round.', 'err');
    return false;
  }
  const entry = game.requiredStart !== null
    ? findWordStartingWith(game.formable, game.requiredStart, game.foundWords)
    : findAnyWord(game.formable, game.foundWords);
  if (entry === null) {
    setFeedback(game, 'No hint — no word left on this board.', 'err');
    return false;
  }
  game.hintsLeft -= 1;
  game.hint = { path: entry.path.slice(), until: game.elapsed + 4 };
  setFeedback(game, `Hint: a ${entry.word.length}-letter word is lit up!`, 'info');
  return true;
}

/** Advance the clock; when time runs out the round ends. Returns true on game over. */
export function tick(game, dt) {
  if (game.screen !== SCREEN_PLAY) return false;
  game.elapsed += dt;
  game.timeLeft -= dt;
  if (game.hint !== null && game.elapsed > game.hint.until) game.hint = null;
  if (game.feedback.text !== '' && game.elapsed > game.feedback.until) game.feedback.text = '';
  game.floating = game.floating.filter((f) => game.elapsed <= f.until);
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.screen = SCREEN_OVER;
    if (game.score > game.best) game.best = game.score;
    return true;
  }
  return false;
}

/** The best word found this round (most points), or null. */
export function bestWord(game) {
  let best = null;
  for (const entry of game.found) {
    if (best === null || entry.points > best.points) best = entry;
  }
  return best;
}
