// Generates test/vectors.json from the JavaScript reference implementation.
import fs from 'fs';
import { moveAccuracy, gameAccuracy } from '../src/apex.js';
const moves = [[20, 20], [20, -30], [30, -70], [0, -300], [800, 500], [-400, -900], [10000 - 3, 300], [50, 60]].map(([b, a]) => ({ before: b, after: a, expected: +moveAccuracy(b, a).toFixed(6) }));
const games = [
  { name: 'clean game', evals: [20, 25, 20, 30, 25, 28, 30, 35, 30, 32, 28], bookPlies: 4 },
  { name: 'one blunder', evals: [20, 25, 20, 30, 25, -280, -260, -270, -250, -300, -310], bookPlies: 2 },
  { name: 'decided endgame', evals: [600, 620, 900, 950, 700, 720, 1100, 1150, 800, 820, 1500], bookPlies: 0 },
];
for (const g of games) { g.expectedWhite = +gameAccuracy(g.evals, 'w', { bookPlies: g.bookPlies }).toFixed(6); g.expectedBlack = +gameAccuracy(g.evals, 'b', { bookPlies: g.bookPlies }).toFixed(6); }
fs.writeFileSync(new URL('./vectors.json', import.meta.url), JSON.stringify({ moves, games }, null, 2) + '\n');
console.log(JSON.stringify({ moves: moves.map((m) => m.expected), games: games.map((g) => [g.name, g.expectedWhite, g.expectedBlack]) }));
