# Methodology (APEX 1.1)

## Goal

A single, interpretable formula that turns engine evaluations into a game accuracy which agrees as closely as possible with an established reference accuracy, while staying simple (five parameters) and fully reproducible.

## Data

- **1,096 games, 2,192 player values.** Publicly available game records that contain a reference accuracy for both players: the 623 games used for APEX 1.0 plus 473 games collected for 1.1 through a public chess API, deliberately weighted towards beginners and intermediate players. Daily/correspondence games were excluded, as were games with fewer than 16 half-moves, more than 150 half-moves or a non-standard start position.
- **Rating range** 100 to 3486 (median 1213): 679 values below 800, 387 from 800–1199, 349 from 1200–1599, 297 from 1600–1999, 480 from 2000.
- **Time controls:** 266 bullet, 822 blitz, 1,104 rapid values.

The game records themselves are not included in this repository; they belong to their respective authors.

## Engine evaluation

Every position was evaluated the same way as in the Zugzwang web app:

- Stockfish 18, lite NNUE (WebAssembly build), one thread, MultiPV 2
- depth 14, at most 450 ms per position
- positions next to a move that lost 4 % winning chance or more were re-checked at depth 19 (at most 1300 ms)
- mate scores as ±(10000 − moves to mate)
- book moves: the longest prefix of the game that matches the opening database used by Zugzwang

For the 623 games from version 1.0, the second-best evaluation (needed for the difficulty weight) was added with a separate MultiPV 2 search at depth 11.

## Model

Per move, from the mover's point of view (see README for the formulas): convert both evaluations into a winning chance, take the lost winning chance, map it to 0–100 with a stretched exponential. Per game: weighted power mean, where a found "only good move" weighs more and a move without alternative does not count.

Several variants were compared on the same data (mean deviation, 5-fold cross-validation, 2,192 values):

| Variant | Parameters | Mean deviation |
|---|---|---|
| APEX 1.0, unchanged | 6 | 5.01 |
| APEX 1.0 structure, refitted on the new data | 6 | 4.80 |
| Loss in winning chance, fitted slope | 4 | 4.63 |
| **+ difficulty: found only good moves, forced moves (APEX 1.1)** | **5** | **4.57** |
| + separate weight for missed only good moves and easy recaptures | 7 | 4.58 |
| + rating-dependent scale | 6 | 4.55 |
| + minimum per move / harsher mean for many mistakes (tested on the 623 original games) | 6–7 | no improvement |

Most of the gain comes from measuring the loss in winning chance with a fitted curve: it treats decided positions and mate scores naturally, without the cap and damping of version 1.0. The difficulty weight adds a smaller, consistent gain in every group. The rating-dependent variant was again not adopted: the gain is small and it would need the players' ratings as an extra input.

## Fitting and validation

- Parameters fitted with Nelder–Mead on a robust loss (Huber, δ = 6 points), which keeps a few extreme reference values from dominating.
- **5-fold cross-validation, split by game** (both players of a game are always in the same fold). Every value below is a prediction for a game the parameters were not fitted on.

## Results (5-fold cross-validation)

| Group | Values | Mean | Median | Within 5 points | Bias | APEX 1.0 mean |
|---|---|---|---|---|---|---|
| **All** | 2192 | 4.57 | 2.68 | 75 % | +1.13 | 5.01 |
| Rating < 800 | 679 | 6.50 | 3.64 | 63 % | +2.37 | 7.16 |
| Rating 800–1199 | 387 | 4.39 | 2.83 | 73 % | +1.11 | 4.96 |
| Rating 1200–1599 | 349 | 3.91 | 2.34 | 78 % | +0.79 | 4.30 |
| Rating 1600–1999 | 297 | 4.56 | 2.41 | 79 % | +1.38 | 4.76 |
| Rating 2000+ | 480 | 2.48 | 2.03 | 87 % | −0.52 | 2.67 |
| Bullet | 266 | 4.63 | 2.98 | 73 % | +0.80 | 5.24 |
| Blitz | 822 | 4.10 | 2.69 | 76 % | +0.70 | 4.44 |
| Rapid | 1104 | 4.91 | 2.63 | 74 % | +1.53 | 5.38 |

Deviations are in percentage points; bias = APEX minus reference (positive: APEX is higher). The APEX 1.0 column uses the published 1.0 parameters on the same values (for the 623 original games these parameters were fitted on the data itself, which favours 1.0).

The overall "within 5 points" share is lower than the 79 % reported for 1.0 because the new data contains many more beginner games, which are harder to match. On identical data, 1.1 is better in every group.

## Limitations

- Agreement is weakest for beginners (below 800). About 100 of the 2,192 reference values are below 50 % while every APEX variant gives clearly more; these are games with very many large mistakes, where the reference seems to use a much harsher aggregation. Attempts to model this (minimum per move, harsher mean, a penalty for the share of blunders) did not improve the overall agreement.
- Results depend on the engine and depth. Much deeper analysis finds more small inaccuracies and tends to give slightly lower values.
- APEX measures closeness to engine play, not playing strength. A single game says little; averages over many games are more meaningful.

## Versions

| Version | Date | Change |
|---|---|---|
| 1.1.0 | 2026-12-19 | Loss measured in winning chance, difficulty weight, fitted on 1,096 games |
| 1.0.0 | 2026-11-28 | First public version, fitted on 623 games |
