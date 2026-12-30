"""Gera os emblemas dos tiers do PvP, em pixel art: um escudo com a pegada, mais enfeitado a cada tier.

Uso: python scripts/palidle_tiers.py src/idle/raid      (de frontend/; precisa de pillow e numpy)

tiers.png tem uma fila de emblemas de SIZE pontos, na ordem de RANKS em arenaRules.js.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from palidle_icons import GOLD, RED, Icon, ramp

SIZE = 48
BRONZE = ramp('#5a2e1e', '#8a4a2a', '#b86c3c', '#de9a5e', '#f8cc98')
SILVER = ramp('#4c556c', '#76829a', '#a4b0c4', '#d2dae6', '#ffffff')
GOLDEN = ramp('#8a4a14', '#c47c1c', '#eeb034', '#ffd968', '#fff6c4')
PLATINUM = ramp('#1e5a5c', '#30888a', '#58b8b0', '#98e2d4', '#e2fff6')
DIAMOND = ramp('#23408e', '#3a6cd0', '#62a2f4', '#a4d4ff', '#f0fbff')
MASTER = ramp('#4a1a6c', '#7830a4', '#aa54d8', '#d890f8', '#f8dcff')
TIERS = (BRONZE, SILVER, GOLDEN, PLATINUM, DIAMOND, MASTER)


def shield(i, grow=0.0):
    a, b = 8 - grow, 24 + grow
    return i.poly((a, 7 - grow), (12, 7.6 - grow), (16, 5.4 - grow), (20, 7.6 - grow), (b, 7 - grow), (b, 17), (22.6 + grow * 0.6, 22), (16, 28 + grow), (9.4 - grow * 0.6, 22), (a, 17))


def wing(i, side, feathers, colors):
    """Penas de um lado, da de baixo para a de cima."""
    x = lambda v: 16 + side * v
    for n in range(feathers):
        y = 19 - n * 4.2
        i.part(i.poly((x(7), y + 1), (x(12.4 + n * 0.9), y - 3.6 - n * 1.1), (x(14.4 + n * 0.5), y - 5.6 - n * 1.2), (x(13.2 + n * 0.4), y - 0.6 - n * 0.6), (x(7), y + 4)), colors, tone=2 + n * 0.4)


def emblem(tier):
    i = Icon(SIZE)
    colors = TIERS[tier]
    if tier >= 2:
        for side in (-1, 1):
            wing(i, side, tier - 1 if tier < 5 else 3, colors if tier != 5 else GOLD)
    if tier >= 1:
        # Fitas embaixo do escudo.
        for side in (-1, 1):
            x = lambda v: 16 + side * v
            i.part(i.poly((x(1), 22), (x(6), 20), (x(9), 29), (x(6), 28), (x(4), 31)), RED if tier != 5 else colors, tone=2)
    i.part(shield(i, 1.4), GOLD if tier == 5 else colors, tone=1.4)
    i.part(shield(i, -0.8), colors, tone=2.2)
    field = shield(i, -2.2)
    i.edge(field, tuple(colors[0]))
    i.body(field, colors, tone=1.2, rim=False)
    # Um brilho atravessado e a pegada.
    i.flat(field & i.poly((8, 18), (18, 6), (21, 6), (9, 21)), tuple(colors[2]))
    for x, y, a, b in ((16, 18.6, 3.7, 2.9), (11.9, 15, 1.35, 1.75), (14.6, 12.4, 1.35, 1.85), (17.4, 12.4, 1.35, 1.85), (20.1, 15, 1.35, 1.75)):
        i.flat(i.ell(x, y, a, b), tuple(colors[4]))
    if tier in (3, 4):
        # Uma gema no alto.
        gem = PLATINUM if tier == 3 else DIAMOND
        i.part(i.poly((16, 0.6), (19.4, 3.6), (16, 8), (12.6, 3.6)), gem, tone=3)
        i.flat(i.poly((16, 1.6), (16, 6), (13.6, 3.6)), tuple(gem[4]))
    if tier == 5:
        i.part(i.poly((9.6, 6.6), (8.4, 0.6), (12.6, 3.2), (16, -0.4), (19.4, 3.2), (23.6, 0.6), (22.4, 6.6)), GOLD, tone=3)
        for x in (12, 16, 20):
            i.flat(i.ell(x, 5, 0.8), RED[3])
    return i.done()


if __name__ == '__main__':
    out = Path(sys.argv[1])
    Image.fromarray(np.concatenate([emblem(n) for n in range(len(TIERS))], axis=1)).save(out / 'tiers.png', optimize=True)
