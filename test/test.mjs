// Run with: node test/test.mjs
import fs from 'fs';
import assert from 'assert';
import { moveAccuracy, gameAccuracy, difficulty } from '../src/apex.js';
const v = JSON.parse(fs.readFileSync(new URL('./vectors.json', import.meta.url), 'utf8'));
for (const m of v.moves) assert.ok(Math.abs(moveAccuracy(m.before, m.after) - m.expected) < 1e-6, `move ${m.before} -> ${m.after}`);
for (const g of v.games) {
  const o = { bookPlies: g.bookPlies, difficulty: g.difficulty || null };
  assert.ok(Math.abs(gameAccuracy(g.evals, 'w', o) - g.expectedWhite) < 1e-6, g.name + ' white');
  assert.ok(Math.abs(gameAccuracy(g.evals, 'b', o) - g.expectedBlack) < 1e-6, g.name + ' black');
}
assert.strictEqual(moveAccuracy(0, -500, true), 100);
assert.strictEqual(gameAccuracy([0], 'w'), null);
assert.strictEqual(difficulty({ legalMoves: 1 }), 'x');
assert.strictEqual(difficulty({ legalMoves: 20, best: 300, second: -100, playedBest: true }), 'f');
assert.strictEqual(difficulty({ legalMoves: 20, best: 30, second: 20, playedBest: true }), '.');
console.log(`ok: ${v.moves.length} moves, ${v.games.length} games`);
