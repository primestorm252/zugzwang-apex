# APEX – Analysis of Precision & Execution

**An open, data-calibrated accuracy score for chess games.**
Developed by [Zugzwang](https://4zugzwang.com) · MIT License · [Deutsch](README.de.md)

APEX turns engine evaluations into one number per player: how close were your moves to the best moves? It is simple enough to understand in a minute and to implement in a few lines, yet it was tuned on real games with known reference accuracy instead of being set by hand.

```
APEX 87  –  you played close to the engine's best moves, with one or two slips
```

## The formula

All evaluations are in centipawns (100 = one pawn) **from the point of view of the player who moves**, capped at ±1363. Mate scores are passed as ±(10000 − moves to mate).

**1. Decided positions.** How far beyond a clear advantage was the position already?

$$d = \max\left(0,\ |e_\text{before}| - 160\right)$$

**2. Loss of the move,** damped when the game was already decided:

$$\ell' = \max\left(0,\ e_\text{before} - e_\text{after}\right) \cdot \exp\left(-\frac{d}{1004}\right)$$

**3. Accuracy of the move** (book moves always count 100):

$$a = 100 \cdot \exp\left(-\left(\frac{\ell'}{107.7}\right)^{1.266}\right)$$

**4. Accuracy of the game,** a power mean over the player's N moves (each at least 1):

$$A = \left(\frac{1}{N}\sum_{i=1}^{N} a_i^{\,p}\right)^{1/p}, \qquad p = 0.411$$

Because $p < 1$, mistakes pull the result down more than good moves push it up. Nine perfect moves and one blunder give about 81 % instead of the 90 % of a plain average.

| Loss in a balanced position | Move accuracy |
|---|---|
| 0 | 100 % |
| half a pawn (50) | ≈ 68 % |
| one pawn (100) | ≈ 40 % |
| three pawns (300) | ≈ 3 % |

### Parameters

| | Value | Meaning |
|---|---|---|
| CAP | 1363 | evaluations are capped at ±CAP |
| T | 160 | above this the position counts as decided |
| S | 1004 | how strongly decided positions are damped |
| L | 107.7 | scale: how fast accuracy falls with the loss |
| Q | 1.266 | shape: mild for small slips, hard for big mistakes |
| p | 0.411 | how strongly mistakes weigh in the game result |

## How well does it work?

The six parameters were fitted on **623 publicly available games (1,246 player values)** with a known reference accuracy, from beginners to grandmasters, in bullet, blitz and rapid. Every number below comes from 5-fold cross-validation, i.e. from games the formula did **not** see while it was fitted.

| | Mean deviation | Median deviation | Within 5 points |
|---|---|---|---|
| **All games** | 4.5 | 2.5 | 79 % |
| Rating 1200–1599 | 3.9 | 2.4 | 82 % |
| Rating 2000+ | 2.3 | 1.9 | 90 % |
| Blitz | 3.5 | 2.4 | 83 % |

Details, including the weaker groups (beginners below 800, bullet), are in [METHODOLOGY.md](METHODOLOGY.md).

## Usage

### JavaScript

```js
import { gameAccuracy, moveAccuracy } from './src/apex.js';

// evaluation of every position from White's point of view, start position first
const evals = [20, 25, 20, 30, 25, -280, -260, -270, -250, -300, -310];
gameAccuracy(evals, 'w', { bookPlies: 2 }); // ≈ 60.5
gameAccuracy(evals, 'b', { bookPlies: 2 }); // ≈ 96.0

moveAccuracy(30, -70); // one pawn lost → ≈ 40.2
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

APEX was calibrated with **Stockfish 18 (lite NNUE)** at **depth 14** (at most 450 ms per position), with positions around a loss of 4 % winning chance or more re-checked at depth 19. Deeper or shallower analysis works too, but values can shift slightly.

## Credit

APEX is free to use, also commercially, under the MIT License. Please keep the copyright notice and credit it, for example:

> Accuracy: APEX by Zugzwang (4zugzwang.com)

While the core concept of rating individual moves and aggregating them builds on known methods like Lichess's accuracy metric, our specific formula, weighting of already decided positions, and fitted parameters are entirely original. APEX operates independently and has no affiliation with any chess platform.

## Roadmap

APEX is improved as more reference data becomes available. Changes to the parameters are versioned (`APEX.version`), so results stay reproducible.

---

© 2026 [Zugzwang](https://4zugzwang.com) · MIT License
