"""APEX - Analysis of Precision & Execution.

An open, data-calibrated accuracy score for chess games.

Copyright (c) 2026 Zugzwang (https://4zugzwang.com)
MIT License, see LICENSE. Please keep this notice and credit "APEX by Zugzwang".
"""
from __future__ import annotations

import math
from typing import Iterable, Optional, Sequence

VERSION = "1.0.0"
CAP = 1363     # evaluations are capped at +/-CAP centipawns
T = 160        # above |eval| = T a position counts as (partly) decided
S = 1004       # how fast losses are damped in decided positions
L = 107.7      # scale: loss (centipawns) at which a move drops to ~37 %
Q = 1.266      # shape: small slips are treated mildly, big mistakes hard
P = 0.411      # power mean exponent for the game (< 1: mistakes weigh more)


def _cap(cp: float) -> float:
    return max(-CAP, min(CAP, cp))


def move_accuracy(before: float, after: float, book: bool = False) -> float:
    """Accuracy of a single move, 0-100.

    before / after: evaluations in centipawns from the MOVER's point of view
    (before = best play, after = the move played). Mate: pass +/-(10000 - moves).
    """
    if book:
        return 100.0
    b, a = _cap(before), _cap(after)
    decided = max(0.0, abs(b) - T)
    loss = max(0.0, b - a) * math.exp(-decided / S)
    return 100.0 if loss <= 0 else 100.0 * math.exp(-((loss / L) ** Q))


def combine(move_accuracies: Iterable[float]) -> Optional[float]:
    """Power mean of the move accuracies (each at least 1)."""
    accs = [max(1.0, a) for a in move_accuracies]
    if not accs:
        return None
    return (sum(a ** P for a in accs) / len(accs)) ** (1.0 / P)


def game_accuracy(evals: Sequence[float], color: str, book_plies: int = 0, first_mover: str = "w") -> Optional[float]:
    """Accuracy of one player for a whole game.

    evals: evaluation of every position from WHITE's point of view in centipawns,
    starting with the start position (n moves -> n + 1 values).
    color: 'w' or 'b'. book_plies: half-moves from the start that are book moves.
    """
    sign = 1 if color == "w" else -1
    accs = []
    for i in range(len(evals) - 1):
        mover = first_mover if i % 2 == 0 else ("b" if first_mover == "w" else "w")
        if mover != color:
            continue
        accs.append(move_accuracy(sign * evals[i], sign * evals[i + 1], i < book_plies))
    return combine(accs)
