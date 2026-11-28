# APEX – Analysis of Precision & Execution

**Eine offene, an Daten abgestimmte Genauigkeitswertung für Schachpartien.**
Entwickelt von [Zugzwang](https://4zugzwang.com) · MIT-Lizenz · [English](README.md)

APEX macht aus Engine-Bewertungen eine Zahl pro Spieler: Wie nahe lagen deine Züge an den besten Zügen? Die Formel ist in einer Minute verstanden und in wenigen Zeilen umgesetzt. Ihre Werte wurden aber nicht von Hand festgelegt, sondern an echten Partien mit bekannter Referenzgenauigkeit abgestimmt.

## Die Formel

Alle Bewertungen in Zentibauern (100 = ein Bauer), **aus Sicht des Spielers, der zieht**, begrenzt auf ±1363. Matt wird als ±(10000 − Züge bis Matt) übergeben.

**1. Entschiedene Stellungen.** Wie weit über einem klaren Vorteil lag die Stellung schon?

$$d = \max\left(0,\ |e_\text{vor}| - 160\right)$$

**2. Verlust des Zuges,** gedämpft, wenn die Partie schon entschieden war:

$$\ell' = \max\left(0,\ e_\text{vor} - e_\text{nach}\right) \cdot \exp\left(-\frac{d}{1004}\right)$$

**3. Genauigkeit des Zuges** (Buchzüge zählen immer 100):

$$a = 100 \cdot \exp\left(-\left(\frac{\ell'}{107{,}7}\right)^{1{,}266}\right)$$

**4. Genauigkeit der Partie,** ein Potenzmittel über die N Züge des Spielers (jeder mindestens 1):

$$A = \left(\frac{1}{N}\sum_{i=1}^{N} a_i^{\,p}\right)^{1/p}, \qquad p = 0{,}411$$

Weil $p < 1$ ist, ziehen Fehler das Ergebnis stärker nach unten, als gute Züge es nach oben ziehen. Neun perfekte Züge und ein grober Fehler ergeben etwa 81 % statt der 90 % eines normalen Durchschnitts.

| Verlust (ausgeglichene Stellung) | Zuggenauigkeit |
|---|---|
| 0 | 100 % |
| halber Bauer (50) | ≈ 68 % |
| ein Bauer (100) | ≈ 40 % |
| drei Bauern (300) | ≈ 3 % |

## Wie gut funktioniert sie?

Die sechs Werte wurden an **623 öffentlich verfügbaren Partien (1'246 Spielerwerte)** mit bekannter Referenzgenauigkeit angepasst, vom Anfänger bis zum Grossmeister, in Bullet, Blitz und Schnellschach. Alle Zahlen stammen aus einer 5-fachen Kreuzvalidierung, also aus Partien, die die Formel beim Anpassen **nicht** gesehen hat.

| | Mittlere Abweichung | Median | Innerhalb 5 Punkte |
|---|---|---|---|
| **Alle Partien** | 4,5 | 2,5 | 79 % |
| Wertung 1200–1599 | 3,9 | 2,4 | 82 % |
| Wertung 2000+ | 2,3 | 1,9 | 90 % |
| Blitz | 3,5 | 2,4 | 83 % |

Alle Details, auch zu den schwächeren Gruppen (Anfänger unter 800, Bullet), stehen in [METHODOLOGY.md](METHODOLOGY.md).

## Verwendung

Siehe [README.md](README.md#usage): JavaScript (`src/apex.js`) und Python (`python/apex.py`) mit identischen Ergebnissen, geprüft durch gemeinsame Testwerte.

## Quellenangabe

APEX ist frei nutzbar, auch kommerziell, unter der MIT-Lizenz. Bitte behalte den Urheberhinweis und nenne die Quelle, zum Beispiel:

> Genauigkeit: APEX von Zugzwang (4zugzwang.com)

Die Grundidee, jeden Zug zu bewerten und die Werte zusammenzufassen, orientiert sich an bekannten Ansätzen wie der Genauigkeitsmetrik von Lichess. Die Formel, die Dämpfung entschiedener Stellungen und alle Werte sind eigene Entwicklungen und wurden an Daten angepasst. APEX ist mit keiner Schachplattform verbunden.

---

© 2026 [Zugzwang](https://4zugzwang.com) · MIT-Lizenz
