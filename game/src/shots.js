// The screenshot scenes behind ?shot=cover|play|chain|end. Each one plays the real rules
// forward from a fresh round with a simple autopilot (take the longest word the board holds,
// then the longest word that chains from it), so the frame is what a short game really looks
// like and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, selectCell, startRound, submitWord, tick } from './chain.js';
import { findAnyWord, findWordStartingWith } from './board.js';
import { STEP } from './config.js';

/** How long a chain starting with `first` runs if the pilot always takes the longest follow-up. */
function chainLengthFrom(game, first) {
  const used = new Set([first.word, ...game.foundWords]);
  let last = first.word[first.word.length - 1];
  let len = 1;
  while (true) {
    const next = findWordStartingWith(game.formable, last, used);
    if (next === null) break;
    used.add(next.word);
    last = next.word[next.word.length - 1];
    len += 1;
  }
  return len;
}

/**
 * Play one word with the autopilot: trace its path, then submit. When `preferChain` is set,
 * take the word that starts the longest chain instead of the longest word, so the chain
 * scene shows the multiplier growing instead of stalling on a dead end.
 */
function playWord(game, preferChain) {
  let entry = null;
  if (preferChain) {
    let bestLen = 0;
    for (const candidate of game.formable) {
      if (game.foundWords.has(candidate.word)) continue;
      if (game.requiredStart !== null && candidate.word[0] !== game.requiredStart.toLowerCase()) continue;
      const len = chainLengthFrom(game, candidate);
      if (len > bestLen) {
        bestLen = len;
        entry = candidate;
      }
    }
  } else {
    entry = game.requiredStart !== null
      ? findWordStartingWith(game.formable, game.requiredStart, game.foundWords)
      : findAnyWord(game.formable, game.foundWords);
  }
  if (entry === null) return false;
  for (const index of entry.path) selectCell(game, index);
  return submitWord(game);
}

/**
 * Set `game` to the named scene (cover, play, chain or end) and return the screen to draw.
 * `random` is the seeded source the round draws its board from.
 */
export function stageShot(name, game, random) {
  if (name !== 'play' && name !== 'chain' && name !== 'end') {
    return { screen: SCREEN_TITLE };
  }
  startRound(game, random);
  if (name === 'play') {
    playWord(game);
    playWord(game);
    game.timeLeft = 62;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'chain') {
    // Keep playing until the chain reaches 3 live links (multiplier x3), or the board runs
    // dry. Stop at 3 on purpose: submitWord resets the chain to 0 the moment a word's last
    // letter has no follow-up, so a 4-link chain usually ends in a reset state — 3 links is
    // the shot that still shows the multiplier alive, with the next letter waiting.
    let played = 0;
    while (game.chain < 3 && played < 12) {
      if (!playWord(game, true)) break;
      played += 1;
    }
    game.timeLeft = 41;
    return { screen: SCREEN_PLAY };
  }
  // end: play the whole 90-second round, a word every second or so, until time runs out.
  // The loop runs past 90 s on purpose: the clock is a float, so 90 s of 1/60 s steps lands a
  // hair above zero and one extra step is needed to cross it.
  let sinceWord = 0;
  for (let step = 0; step < 120 / STEP; step += 1) {
    sinceWord += STEP;
    if (sinceWord >= 1.0) {
      sinceWord = 0;
      playWord(game);
    }
    if (tick(game, STEP)) break;
  }
  return { screen: game.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY };
}
