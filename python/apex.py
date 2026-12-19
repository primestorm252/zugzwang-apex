"""APEX - Analysis of Precision & Execution.

An open, data-calibrated accuracy score for chess games.

Copyright (c) 2026 Zugzwang (https://4zugzwang.com)
MIT License, see LICENSE. Please keep this notice and credit "APEX by Zugzwang".
"""
from __future__ import annotations

import math
from typing import Iterable, Optional, Sequence

VERSION = "1.1.0"
K = 0.00309     # slope of the winning-chance curve (centipawns -> winning chance)
L = 7.35        # scale: loss in winning-chance points at which a move drops to ~37 %
Q = 1.388       # shape: small slips are treated mildly, big mistakes hard
P = 0.439       # power mean exponent for the game (< 1: mistakes weigh more)
F = 1.15        # weight of a found "only good move" (difficulty)
CRITICAL = 15   # best move ahead of the second best by this many points = only good move


def win_chance(cp: float) -> float:
    """Winning chance 0-100 of the side whose evaluation (centipawns) is given."""
    cp = max(-4000.0, min(4000.0, cp))
    return 50 + 50 * (2 / (1 + math.exp(-K * cp)) - 1)


def move_accuracy(before: float, after: float, book: bool = False) -> float:
    """Accuracy of a single move, 0-100 (evaluations from the MOVER's point of view)."""
    if book:
        return 100.0
    loss = max(0.0, win_chance(before) - win_chance(after))
    return 100.0 if loss <= 0 else 100.0 * math.exp(-((loss / L) ** Q))


def difficulty(legal_moves: int, best: Optional[float] = None, second: Optional[float] = None, played_best: bool = False) -> str:
    """'x' = only legal move (not counted), 'f' = only good move found, '.' = normal."""
    if legal_moves <= 1:
        return "x"
    if best is not None and second is not None and played_best and win_chance(best) - win_chance(second) >= CRITICAL:
        return "f"
    return "."


def combine(move_accuracies: Iterable[float], weights: Optional[Sequence[float]] = None) -> Optional[float]:
    """Weighted power mean of the move accuracies (each at least 1)."""
    s = n = 0.0
    for i, a in enumerate(move_accuracies):
        w = 1.0 if weights is None else weights[i]
        if not w:
            continue
        s += w * max(1.0, a) ** P
        n += w
    return (s / n) ** (1.0 / P) if n else None


def game_accuracy(evals: Sequence[float], color: str, book_plies: int = 0, first_mover: str = "w", dif: Optional[str] = None) -> Optional[float]:
    """Accuracy of one player for a whole game.

    evals: evaluation of every position from WHITE's point of view in centipawns,
    starting with the start position (n moves -> n + 1 values).
    dif: optional string with one character per half-move from difficulty().
    """
    sign = 1 if color == "w" else -1
    accs, ws = [], []
    for i in range(len(evals) - 1):
        mover = first_mover if i % 2 == 0 else ("b" if first_mover == "w" else "w")
        if mover != color:
            continue
        d = dif[i] if dif else "."
        accs.append(move_accuracy(sign * evals[i], sign * evals[i + 1], i < book_plies))
        ws.append(0.0 if d == "x" else F if d == "f" else 1.0)
    return combine(accs, ws)
