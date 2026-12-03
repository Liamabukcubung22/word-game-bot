// The letter board: seeded generation, adjacency, and which words of the list the board holds.
// A board is 16 letters; a word is formable when its letters can be traced through touching
// cells (8 directions), each cell used at most once per word.
import { BOARD_COLS, BOARD_ROWS } from './config.js';
import { WORDS } from './words.js';
import { createRandom, randomInt } from './random.js';

/** Letters weighted by how often they appear in English, so boards hold real words. */
const BAG = 'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

/** How many formable words a board must hold before it is good enough to play. */
const MIN_FORMABLE = 15;

/** How long a chain of linked words a board must support (each next word starts with the
 *  last letter of the previous one), so the chain twist always has room to run. */
const MIN_CHAIN = 4;

export function cellCount() {
  return BOARD_ROWS * BOARD_COLS;
}

/** The 8 neighbours of a cell (row, col), as cell indices. */
export function neighboursOf(index) {
  const row = Math.floor(index / BOARD_COLS);
  const col = index % BOARD_COLS;
  const out = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < BOARD_ROWS && c >= 0 && c < BOARD_COLS) out.push(r * BOARD_COLS + c);
    }
  }
  return out;
}

export function areAdjacent(a, b) {
  return neighboursOf(a).includes(b);
}

export function wordAtPath(letters, path) {
  return path.map((i) => letters[i]).join('').toLowerCase();
}

/** Depth-first trace of one word over the board; returns the cell path or null. */
export function traceWord(letters, word) {
  const upper = word.toUpperCase();
  const used = new Array(letters.length).fill(false);
  const path = [];
  function walk(pos, index) {
    if (letters[index] !== upper[pos]) return false;
    if (used[index]) return false;
    used[index] = true;
    path.push(index);
    if (pos === upper.length - 1) return true;
    for (const next of neighboursOf(index)) {
      if (walk(pos + 1, next)) return true;
    }
    path.pop();
    used[index] = false;
    return false;
  }
  for (let start = 0; start < letters.length; start += 1) {
    if (letters[start] !== upper[0]) continue;
    if (walk(0, start)) return path.slice();
    path.length = 0;
    used.fill(false);
  }
  return null;
}

/** Every word of the list this board holds, with one path each, longest first. */
export function findFormable(letters) {
  const out = [];
  for (const word of WORDS) {
    const path = traceWord(letters, word);
    if (path !== null) out.push({ word, path });
  }
  out.sort((a, b) => b.word.length - a.word.length || (a.word < b.word ? -1 : 1));
  return out;
}

/** Longest chain of linked words the board holds: each next word starts with the last letter
 *  of the previous one, no word used twice. */
export function longestChainLength(formable) {
  const byStart = new Map();
  for (const entry of formable) {
    const key = entry.word[0];
    if (!byStart.has(key)) byStart.set(key, []);
    byStart.get(key).push(entry);
  }
  let best = 0;
  function dfs(word, used, len) {
    if (len > best) best = len;
    if (best >= 6) return;
    const last = word[word.length - 1];
    for (const next of byStart.get(last) || []) {
      if (used.has(next.word)) continue;
      used.add(next.word);
      dfs(next.word, used, len + 1);
      used.delete(next.word);
    }
  }
  for (const entry of formable) {
    dfs(entry.word, new Set([entry.word]), 1);
    if (best >= 6) break;
  }
  return best;
}

/**
 * Roll a board from the seeded random source until it holds at least MIN_FORMABLE words and a
 * chain of at least MIN_CHAIN linked words. Deterministic: the same seed always gives the
 * same board.
 */
export function generateBoard(random) {
  let letters = null;
  let formable = [];
  for (let attempt = 0; attempt < 500; attempt += 1) {
    letters = [];
    for (let i = 0; i < BOARD_ROWS * BOARD_COLS; i += 1) {
      letters.push(BAG[randomInt(random, BAG.length)]);
    }
    formable = findFormable(letters);
    if (formable.length >= MIN_FORMABLE && longestChainLength(formable) >= MIN_CHAIN) {
      return { letters, formable };
    }
  }
  return { letters, formable };
}

/** The longest not-yet-found word on the board that starts with `letter`, or null. */
export function findWordStartingWith(formable, letter, foundWords) {
  const start = letter.toLowerCase();
  for (const entry of formable) {
    if (entry.word[0] === start && !foundWords.has(entry.word)) return entry;
  }
  return null;
}

/** Any not-yet-found word on the board, longest first, or null. */
export function findAnyWord(formable, foundWords) {
  for (const entry of formable) {
    if (!foundWords.has(entry.word)) return entry;
  }
  return null;
}

export { createRandom };
