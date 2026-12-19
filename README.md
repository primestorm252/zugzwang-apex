# APEX – Analysis of Precision & Execution

**An open, data-calibrated accuracy score for chess games.**
Developed by [Zugzwang](https://4zugzwang.com) · MIT License · [Deutsch](README.de.md)

APEX turns engine evaluations into one number per player: how close were your moves to the best moves? It is simple enough to understand in a minute and to implement in a few lines, yet it was tuned on real games with known reference accuracy instead of being set by hand.

```
APEX 87  –  you played close to the engine's best moves, with one or two slips
```

## The formula

All evaluations are in centipawns (100 = one pawn) **from the point of view of the player who moves**. Mate scores are passed as ±(10000 − moves to mate).

**1. Winning chance.** Each evaluation becomes a winning chance between 0 and 100:

$$W(e) = 50 + 50 \cdot \left(\frac{2}{1 + e^{-0.00309\, e}} - 1\right)$$

**2. Loss of the move:** how much winning chance the move gave away. In decided positions the curve is flat, so an inaccuracy there costs little, and mate scores need no special handling:

$$\ell = \max\left(0,\ W(e_\text{before}) - W(e_\text{after})\right)$$

**3. Accuracy of the move** (book moves always count 100):

$$a = 100 \cdot \exp\left(-\left(\frac{\ell}{7.35}\right)^{1.388}\right)$$

**4. Accuracy of the game,** a weighted power mean over the player's moves (each at least 1):

$$A = \left(\frac{\sum_i w_i\, a_i^{\,p}}{\sum_i w_i}\right)^{1/p}, \qquad p = 0.439$$

**Difficulty.** A move in a position with only one good move (the best move is at least 15 points of winning chance ahead of the second best) that the player found counts $w = 1.15$. A move without alternative (only one legal move) does not count ($w = 0$). All other moves count $w = 1$. Without second-best evaluations, simply use $w = 1$ everywhere.

Because $p < 1$, mistakes pull the result down more than good moves push it up. Nine perfect moves and one blunder give about 81 % instead of the 90 % of a plain average.

| Loss from a balanced position | Move accuracy |
|---|---|
| 0 | 100 % |
| half a pawn (50) | ≈ 66 % |
| one pawn (100) | ≈ 35 % |
| three pawns (300) | ≈ 1 % |

### Parameters

| | Value | Meaning |
|---|---|---|
| K | 0.00309 | slope of the winning-chance curve |
| L | 7.35 | scale: how fast accuracy falls with the loss |
| Q | 1.388 | shape: mild for small slips, hard for big mistakes |
| p | 0.439 | how strongly mistakes weigh in the game result |
| F | 1.15 | weight of a found only good move |

## How well does it work?

The parameters were fitted on **1,096 publicly available games (2,192 player values)** with a known reference accuracy, from beginners to grandmasters, in bullet, blitz and rapid. Every number below comes from 5-fold cross-validation, i.e. from games the formula did **not** see while it was fitted.

| | Mean deviation | Median deviation | Within 5 points |
|---|---|---|---|
| **All games** | 4.6 | 2.7 | 75 % |
| Rating below 800 | 6.5 | 3.6 | 63 % |
| Rating 1200–1599 | 3.9 | 2.3 | 78 % |
| Rating 2000+ | 2.5 | 2.0 | 87 % |
| Blitz | 4.1 | 2.7 | 76 % |

On the same 2,192 values, APEX 1.0 had a mean deviation of 5.0 (within 5 points: 71 %). Details are in [METHODOLOGY.md](METHODOLOGY.md).

## Usage

### JavaScript

```js
import { gameAccuracy, moveAccuracy, difficulty } from './src/apex.js';

// evaluation of every position from White's point of view, start position first
const evals = [20, 25, 20, 30, 25, -280, -260, -270, -250, -300, -310];
gameAccuracy(evals, 'w', { bookPlies: 2 }); // ≈ 59.7
gameAccuracy(evals, 'b', { bookPlies: 2 }); // ≈ 96.4

moveAccuracy(30, -70); // one pawn lost → ≈ 34.4

// optional difficulty per half-move: 'f' = only good move found, 'x' = only legal move
difficulty({ legalMoves: 31, best: 280, second: -40, playedBest: true }); // 'f'
```

### Python

```python
from apex import game_accuracy, move_accuracy

game_accuracy(evals, "w", book_plies=2)
move_accuracy(30, -70)
```

### Tests

```
node test/test.mjs
python python/test_apex.py
```

Both implementations are checked against the same reference values in `test/vectors.json`.

## Recommended engine settings

APEX was calibrated with **Stockfish 18 (lite NNUE)** at **depth 14** (at most 450 ms per position, MultiPV 2 for the second-best move), with positions around a loss of 4 % winning chance or more re-checked at depth 19. Deeper or shallower analysis works too, but values can shift slightly.

## Credit

APEX is free to use, also commercially, under the MIT License. Please keep the copyright notice and credit it, for example:

> Accuracy: APEX by Zugzwang (4zugzwang.com)

While the core concept of rating individual moves and aggregating them builds on known methods like Lichess's accuracy metric, our specific formula, difficulty weighting and fitted parameters are entirely original. APEX operates independently and has no affiliation with any chess platform.

## Roadmap

APEX is improved as more reference data becomes available. Changes to the parameters are versioned (`APEX.version`), so results stay reproducible.

---

© 2026 [Zugzwang](https://4zugzwang.com) · MIT License
