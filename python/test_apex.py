"""Run with: python -m pytest python  (or: python python/test_apex.py)"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from apex import move_accuracy, game_accuracy  # noqa: E402

V = json.loads((pathlib.Path(__file__).parent.parent / "test" / "vectors.json").read_text())


def test_moves():
    for m in V["moves"]:
        assert abs(move_accuracy(m["before"], m["after"]) - m["expected"]) < 1e-6


def test_games():
    for g in V["games"]:
        d = g.get("difficulty")
        assert abs(game_accuracy(g["evals"], "w", g["bookPlies"], dif=d) - g["expectedWhite"]) < 1e-6
        assert abs(game_accuracy(g["evals"], "b", g["bookPlies"], dif=d) - g["expectedBlack"]) < 1e-6


def test_edge_cases():
    assert move_accuracy(0, -500, book=True) == 100
    assert game_accuracy([0], "w") is None


if __name__ == "__main__":
    test_moves(); test_games(); test_edge_cases()
    print("ok")
