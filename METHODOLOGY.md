# Methodology (APEX 1.0)

## Goal

A single, interpretable formula that turns engine evaluations into a game accuracy which agrees as closely as possible with an established reference accuracy, while staying simple (six parameters) and fully reproducible.

## Data

- **623 games, 1,246 player values.** Publicly available game records that contain a reference accuracy for both players. Daily/correspondence games were excluded, as were games with fewer than 16 half-moves, more than 150 half-moves or a non-standard start position.
- **Rating range** 198 to 3486 (median 1264): 374 values below 800, 172 from 800–1199, 206 from 1200–1599, 144 from 1600–1999, 350 from 2000.
- **Time controls:** 136 bullet, 508 blitz, 602 rapid values.

The game records themselves are not included in this repository; they belong to their respective authors.

## Engine evaluation

Every position was evaluated the same way as in the Zugzwang web app:

- Stockfish 18, lite NNUE (WebAssembly build), one thread
- depth 14, at most 450 ms per position
- positions next to a move that lost 4 % winning chance or more were re-checked at depth 19 (at most 1300 ms)
- mate scores as ±(10000 − moves to mate), evaluations capped at ±3000
- book moves: the longest prefix of the game that matches the opening database used by Zugzwang

## Model

Per move, from the mover's point of view (see README for the formulas): cap the evaluations, take the centipawn loss, damp it in decided positions, map it to 0–100 with a stretched exponential. Per game: power mean.

Several variants were compared on the same data:

| Variant | Parameters | Mean deviation (CV) |
|---|---|---|
| Basic form (cap, scale, shape, power mean) | 4 | 4.76 |
| **+ damping in decided positions (APEX 1.0)** | **6** | **4.53** |
| + rating-dependent scale | 7 | 4.48 |
| + separate factors per time control | 8 | no improvement |

The rating-dependent variant was not adopted: the gain is small and it would need the players' ratings as an extra input.

## Fitting and validation

- Parameters fitted with Nelder–Mead on a robust loss (Huber, δ = 6 points), which keeps a few extreme reference values from dominating.
- **5-fold cross-validation, split by game** (both players of a game are always in the same fold). Every value below is a prediction for a game the parameters were not fitted on.

## Results (5-fold cross-validation)

| Group | Values | Mean | Median | Within 5 points | Bias |
|---|---|---|---|---|---|
| **All** | 1246 | 4.53 | 2.48 | 79 % | +1.47 |
| Rating < 800 | 374 | 7.02 | 3.40 | 66 % | +3.55 |
| Rating 800–1199 | 172 | 4.41 | 2.81 | 77 % | +1.18 |
| Rating 1200–1599 | 206 | 3.86 | 2.41 | 82 % | +1.07 |
| Rating 1600–1999 | 144 | 4.49 | 1.90 | 86 % | +1.72 |
| Rating 2000+ | 350 | 2.33 | 1.88 | 90 % | −0.48 |
| Bullet | 136 | 5.30 | 2.85 | 76 % | +1.90 |
| Blitz | 508 | 3.47 | 2.44 | 83 % | +0.58 |
| Rapid | 602 | 5.24 | 2.42 | 77 % | +2.12 |

Deviations are in percentage points; bias = APEX minus reference (positive: APEX is higher).

## Limitations

- Agreement is weakest for beginners (below 800) and in bullet, where single games often contain long phases with large swings.
- Results depend on the engine and depth. Much deeper analysis finds more small inaccuracies and tends to give slightly lower values.
- APEX measures closeness to engine play, not playing strength. A single game says little; averages over many games are more meaningful.

## Versions

| Version | Date | Change |
|---|---|---|
| 1.0.0 | 2026-11-28 | First public version, fitted on 623 games |
