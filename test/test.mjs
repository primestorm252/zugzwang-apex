// Run with: node test/test.mjs
import fs from 'fs';
import assert from 'assert';
import { moveAccuracy, gameAccuracy } from '../src/apex.js';
const v = JSON.parse(fs.readFileSync(new URL('./vectors.json', import.meta.url), 'utf8'));
for (const m of v.moves) assert.ok(Math.abs(moveAccuracy(m.before, m.after) - m.expected) < 1e-6, `move ${m.before} -> ${m.after}`);
for (const g of v.games) {
  assert.ok(Math.abs(gameAccuracy(g.evals, 'w', { bookPlies: g.bookPlies }) - g.expectedWhite) < 1e-6, g.name + ' white');
  assert.ok(Math.abs(gameAccuracy(g.evals, 'b', { bookPlies: g.bookPlies }) - g.expectedBlack) < 1e-6, g.name + ' black');
}
assert.strictEqual(moveAccuracy(0, -500, true), 100);
assert.strictEqual(gameAccuracy([0], 'w'), null);
console.log(`ok: ${v.moves.length} moves, ${v.games.length} games`);
