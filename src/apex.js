/**
 * APEX – Analysis of Precision & Execution
 * An open, data-calibrated accuracy score for chess games.
 *
 * Copyright (c) 2026 Zugzwang (https://4zugzwang.com)
 * MIT License, see LICENSE. Please keep this notice and credit "APEX by Zugzwang".
 */

/** Model parameters (version 1.1). */
export const APEX = Object.freeze({
  version: '1.1.0',
  K: 0.00309, // slope of the winning-chance curve (centipawns → winning chance)
  L: 7.35, // scale: loss in winning-chance points at which a move drops to ~37 %
  Q: 1.388, // shape: small slips are treated mildly, big mistakes hard
  P: 0.439, // power mean exponent for the game (< 1: mistakes weigh more)
  F: 1.15, // weight of a found "only good move" (difficulty)
  CRITICAL: 15, // best move ahead of the second best by this many winning-chance points = only good move
});

/** Winning chance 0–100 of the side whose evaluation (centipawns) is given. Mate: ±(10000 − moves). */
export const winChance = (cp) => 50 + 50 * (2 / (1 + Math.exp(-APEX.K * Math.max(-4000, Math.min(4000, cp)))) - 1);

/**
 * Accuracy of a single move, 0–100.
 * @param {number} before evaluation before the move (best play), centipawns, from the mover's point of view
 * @param {number} after evaluation after the move played, centipawns, from the mover's point of view
 * @param {boolean} [book=false] book move from opening theory (always 100)
 */
export function moveAccuracy(before, after, book = false) {
  if (book) return 100;
  const loss = Math.max(0, winChance(before) - winChance(after));
  return loss <= 0 ? 100 : 100 * Math.exp(-((loss / APEX.L) ** APEX.Q));
}

/**
 * Difficulty class of a move for the game score.
 * @param {object} p
 * @param {number} p.legalMoves number of legal moves in the position
 * @param {number} [p.best] evaluation of the best move (mover's view, centipawns)
 * @param {number} [p.second] evaluation of the second-best move (mover's view, centipawns)
 * @param {boolean} [p.playedBest] whether the move played was the engine's best move
 * @returns {'x'|'f'|'.'} x = only legal move (not counted), f = only good move found, . = normal
 */
export function difficulty({ legalMoves, best, second, playedBest }) {
  if (legalMoves <= 1) return 'x';
  if (best != null && second != null && playedBest && winChance(best) - winChance(second) >= APEX.CRITICAL) return 'f';
  return '.';
}

/**
 * Combines move accuracies into the game accuracy (weighted power mean, every move at least 1).
 * @param {number[]} moveAccuracies
 * @param {number[]} [weights] one weight per move (default 1)
 * @returns {number|null}
 */
export function combine(moveAccuracies, weights = null) {
  let s = 0, n = 0;
  moveAccuracies.forEach((a, i) => { const w = weights ? weights[i] : 1; if (!w) return; s += w * Math.max(1, a) ** APEX.P; n += w; });
  return n ? (s / n) ** (1 / APEX.P) : null;
}

/**
 * Accuracy of one player for a whole game.
 * @param {number[]} evals evaluation of every position from WHITE's point of view, in centipawns,
 *   starting with the start position (n moves → n + 1 values). Mate: ±(10000 − moves to mate).
 * @param {'w'|'b'} color the player to score
 * @param {object} [opts]
 * @param {number} [opts.bookPlies=0] number of half-moves from the start that are book moves
 * @param {'w'|'b'} [opts.firstMover='w'] side to move in the start position
 * @param {string} [opts.difficulty] one character per half-move from difficulty(): 'x', 'f' or '.'
 * @returns {number|null} accuracy 0–100, or null if the player made no move
 */
export function gameAccuracy(evals, color, { bookPlies = 0, firstMover = 'w', difficulty: dif = null } = {}) {
  const sign = color === 'w' ? 1 : -1;
  const accs = [], ws = [];
  for (let i = 0; i + 1 < evals.length; i++) {
    const mover = i % 2 === 0 ? firstMover : firstMover === 'w' ? 'b' : 'w';
    if (mover !== color) continue;
    const d = dif ? dif[i] : '.';
    accs.push(moveAccuracy(sign * evals[i], sign * evals[i + 1], i < bookPlies));
    ws.push(d === 'x' ? 0 : d === 'f' ? APEX.F : 1);
  }
  return combine(accs, ws);
}

export default { APEX, winChance, moveAccuracy, difficulty, combine, gameAccuracy };
