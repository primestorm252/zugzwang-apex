# APEX – Analysis of Precision & Execution

**Eine offene, an Daten abgestimmte Genauigkeitswertung für Schachpartien.**
Entwickelt von [Zugzwang](https://4zugzwang.com) · MIT-Lizenz · [English](README.md)

APEX macht aus Engine-Bewertungen eine Zahl pro Spieler: Wie nahe lagen deine Züge an den besten Zügen? Die Formel ist in einer Minute verstanden und in wenigen Zeilen umgesetzt. Ihre Werte wurden aber nicht von Hand festgelegt, sondern an echten Partien mit bekannter Referenzgenauigkeit abgestimmt.

## Die Formel

Alle Bewertungen in Zentibauern (100 = ein Bauer), **aus Sicht des Spielers, der zieht**. Matt wird als ±(10000 − Züge bis Matt) übergeben.

**1. Gewinnchance.** Jede Bewertung wird zu einer Gewinnchance zwischen 0 und 100:

$$W(e) = 50 + 50 \cdot \left(\frac{2}{1 + e^{-0{,}00309\, e}} - 1\right)$$

**2. Verlust des Zuges:** wie viel Gewinnchance der Zug verschenkt. In entschiedenen Stellungen ist die Kurve flach, eine Ungenauigkeit kostet dort wenig, und Mattwerte brauchen keine Sonderbehandlung:

$$\ell = \max\left(0,\ W(e_\text{vor}) - W(e_\text{nach})\right)$$

**3. Genauigkeit des Zuges** (Buchzüge zählen immer 100):

$$a = 100 \cdot \exp\left(-\left(\frac{\ell}{7{,}35}\right)^{1{,}388}\right)$$

**4. Genauigkeit der Partie,** ein gewichtetes Potenzmittel über die Züge des Spielers (jeder mindestens 1):

$$A = \left(\frac{\sum_i w_i\, a_i^{\,p}}{\sum_i w_i}\right)^{1/p}, \qquad p = 0{,}439$$

**Schwierigkeit.** Ein gefundener Zug in einer Stellung mit nur einem guten Zug (der beste Zug liegt mindestens 15 Punkte Gewinnchance vor dem zweitbesten) zählt $w = 1{,}15$. Ein Zug ohne Alternative (nur ein legaler Zug) zählt nicht ($w = 0$). Alle anderen Züge zählen $w = 1$. Ohne zweitbeste Bewertung einfach überall $w = 1$ verwenden.

Weil $p < 1$ ist, ziehen Fehler das Ergebnis stärker nach unten, als gute Züge es nach oben ziehen. Neun perfekte Züge und ein grober Fehler ergeben etwa 81 % statt der 90 % eines normalen Durchschnitts.

| Verlust aus ausgeglichener Stellung | Zuggenauigkeit |
|---|---|
| 0 | 100 % |
| halber Bauer (50) | ≈ 66 % |
| ein Bauer (100) | ≈ 35 % |
| drei Bauern (300) | ≈ 1 % |

## Wie gut funktioniert sie?

Die Werte wurden an **1'096 öffentlich verfügbaren Partien (2'192 Spielerwerte)** mit bekannter Referenzgenauigkeit angepasst, vom Anfänger bis zum Grossmeister, in Bullet, Blitz und Schnellschach. Alle Zahlen stammen aus einer 5-fachen Kreuzvalidierung, also aus Partien, die die Formel beim Anpassen **nicht** gesehen hat.

| | Mittlere Abweichung | Median | Innerhalb 5 Punkte |
|---|---|---|---|
| **Alle Partien** | 4,6 | 2,7 | 75 % |
| Wertung unter 800 | 6,5 | 3,6 | 63 % |
| Wertung 1200–1599 | 3,9 | 2,3 | 78 % |
| Wertung 2000+ | 2,5 | 2,0 | 87 % |
| Blitz | 4,1 | 2,7 | 76 % |

Auf denselben 2'192 Werten lag APEX 1.0 bei einer mittleren Abweichung von 5,0 (innerhalb 5 Punkte: 71 %). Alle Details stehen in [METHODOLOGY.md](METHODOLOGY.md).

## Verwendung

Siehe [README.md](README.md#usage): JavaScript (`src/apex.js`) und Python (`python/apex.py`) mit identischen Ergebnissen, geprüft durch gemeinsame Testwerte.

## Quellenangabe

APEX ist frei nutzbar, auch kommerziell, unter der MIT-Lizenz. Bitte behalte den Urheberhinweis und nenne die Quelle, zum Beispiel:

> Genauigkeit: APEX von Zugzwang (4zugzwang.com)

Die Grundidee, jeden Zug zu bewerten und die Werte zusammenzufassen, orientiert sich an bekannten Ansätzen wie der Genauigkeitsmetrik von Lichess. Die Formel, die Gewichtung nach Schwierigkeit und alle Werte sind eigene Entwicklungen und wurden an Daten angepasst. APEX ist mit keiner Schachplattform verbunden.

---

© 2026 [Zugzwang](https://4zugzwang.com) · MIT-Lizenz
