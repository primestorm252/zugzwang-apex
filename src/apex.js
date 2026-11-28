/**
 * APEX – Analysis of Precision & Execution
 * An open, data-calibrated accuracy score for chess games.
 *
 * Copyright (c) 2026 Zugzwang (https://4zugzwang.com)
 * MIT License, see LICENSE. Please keep this notice and credit "APEX by Zugzwang".
 */

/** Model parameters (version 1.0). */
export const APEX = Object.freeze({
  version: '1.0.0',
  CAP: 1363, // evaluations are capped at ±CAP centipawns
  T: 160, // above |eval| = T a position counts as (partly) decided
  S: 1004, // how fast losses are damped in decided positions
  L: 107.7, // scale: loss (centipawns) at which a move drops to ~37 %
  Q: 1.266, // shape: small slips are treated mildly, big mistakes hard
  P: 0.411, // power mean exponent for the game (< 1: mistakes weigh more)
});

const cap = (cp) => Math.max(-APEX.CAP, Math.min(APEX.CAP, cp));

/**
 * Accuracy of a single move, 0–100.
 * @param {number} before evaluation before the move (best play), centipawns, from the mover's point of view
 * @param {number} after evaluation after the move played, centipawns, from the mover's point of view
 * @param {boolean} [book=false] book move from opening theory (always 100)
 * Mate scores: pass large values, e.g. ±(10000 − moves to mate); they are capped anyway.
 */
export function moveAccuracy(before, after, book = false) {
  if (book) return 100;
  const b = cap(before), a = cap(after);
  const decided = Math.max(0, Math.abs(b) - APEX.T);
  const loss = Math.max(0, b - a) * Math.exp(-decided / APEX.S);
  return loss <= 0 ? 100 : 100 * Math.exp(-((loss / APEX.L) ** APEX.Q));
}

/**
 * Combines move accuracies into the game accuracy (power mean, every move at least 1).
 * @param {number[]} moveAccuracies
 * @returns {number|null}
 */
export function combine(moveAccuracies) {
  if (!moveAccuracies.length) return null;
  const s = moveAccuracies.reduce((t, a) => t + Math.max(1, a) ** APEX.P, 0);
  return (s / moveAccuracies.length) ** (1 / APEX.P);
}

/**
 * Accuracy of one player for a whole game.
 * @param {number[]} evals evaluation of every position from WHITE's point of view, in centipawns,
 *   starting with the start position (n moves → n + 1 values). Mate: ±(10000 − moves to mate).
 * @param {'w'|'b'} color the player to score
 * @param {object} [opts]
 * @param {number} [opts.bookPlies=0] number of half-moves from the start that are book moves
 * @param {'w'|'b'} [opts.firstMover='w'] side to move in the start position
 * @returns {number|null} accuracy 0–100, or null if the player made no move
 */
export function gameAccuracy(evals, color, { bookPlies = 0, firstMover = 'w' } = {}) {
  const sign = color === 'w' ? 1 : -1;
  const accs = [];
  for (let i = 0; i + 1 < evals.length; i++) {
    const mover = i % 2 === 0 ? firstMover : firstMover === 'w' ? 'b' : 'w';
    if (mover !== color) continue;
    accs.push(moveAccuracy(sign * evals[i], sign * evals[i + 1], i < bookPlies));
  }
  return combine(accs);
}

export default { APEX, moveAccuracy, combine, gameAccuracy };
