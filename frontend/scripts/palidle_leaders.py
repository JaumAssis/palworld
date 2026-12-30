"""Gera os retratos dos Líderes e as chaves deles, em pixel art.

Uso: python scripts/palidle_leaders.py src/idle/leaders      (de frontend/; precisa de pillow e numpy)

Os retratos saem de todos/bosses_torres; Zenara não tem um, e o jogo mostra o personagem dela no lugar. As chaves são arte
própria. As duas folhas ficam em fila, na ordem de LEADERS em leaderRules.js.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance

from palidle_icons import BLOOD, GOLD, GREEN, STEEL, Icon, ramp
from palidle_items import ROOT, shrink

FACE = 48
KEY = 48
VIOLET = ramp('#3c1f66', '#5a3192', '#7d4bc0', '#a77ce0', '#d8bcff')
NIGHT = ramp('#20203a', '#34345a', '#50507e', '#7878a8', '#b0b0d8')
FLAME = ramp('#8a2010', '#c44018', '#f07a28', '#ffb84a', '#fff0a8')
FROST = ramp('#3c6c98', '#5c9cc8', '#8cccec', '#c0ecfc', '#ffffff')
WATER = ramp('#1c4c8c', '#2c74c0', '#48a4e8', '#8cd4fc', '#dcf8ff')
SUN = ramp('#a87818', '#d8a820', '#fcd840', '#fff08c', '#ffffff')
PINK = ramp('#7a2050', '#b03878', '#e068a0', '#f8a0c4', '#ffdcec')


def bolt(i):
    i.part(i.poly((17.6, 4.6), (11.8, 11.6), (15.2, 11.8), (13.4, 17.4), (20.4, 9.8), (16.8, 9.6)), SUN, tone=3)


def leaf(i):
    i.part(i.poly((16, 4), (20, 7.4), (20.6, 11.4), (16, 17.4), (11.4, 11.4), (12, 7.4)), GREEN, tone=3)
    i.flat(i.line((16, 6), (16, 16), w=0.9), GREEN[0])


def eye(i):
    i.part(i.poly((9.8, 10.8), (16, 5.8), (22.2, 10.8), (16, 15.8)), VIOLET, tone=3)
    i.flat(i.ell(16, 10.8, 1.9, 3.2), NIGHT[0])


def flame(i):
    i.part(i.poly((16.4, 3.6), (20.6, 9.4), (20.2, 14), (16, 16.8), (11.8, 14), (11.4, 9.8), (13.6, 10.4)), FLAME, tone=2)
    i.body(i.poly((16.2, 9), (18.2, 12.4), (16, 15.6), (13.8, 12.6)), FLAME, tone=4, rim=False)


def moon(i):
    i.part(i.ell(15.4, 10.8, 6) & ~i.ell(18.4, 9.2, 4.9), SUN, tone=3)


def flake(i):
    lines = i.line((16, 4.6), (16, 17), w=1.7) | i.line((10.6, 7.7), (21.4, 13.9), w=1.7) | i.line((21.4, 7.7), (10.6, 13.9), w=1.7)
    i.part(lines, FROST, tone=3)


def drop(i):
    i.part(i.poly((16, 3.8), (20.4, 10.4), (11.6, 10.4)) | i.ell(16, 12, 4.6), WATER, 'ball')


def fang(i):
    i.part(i.poly((11.2, 5.4), (20.8, 5.4), (19.6, 11.4), (16, 17.4), (12.4, 11.4)), SUN, tone=2)
    i.flat(i.line((16, 7), (16, 14), w=0.9), SUN[0])


# O metal e o emblema de cada chave.
KEYS = {
    'zoe': (PINK, bolt), 'lily': (STEEL, leaf), 'axel': (GOLD, fang), 'marcus': (BLOOD, flame),
    'victor': (NIGHT, eye), 'saya': (VIOLET, moon), 'bjorn': (STEEL, flake), 'auri': (GOLD, drop),
}
# Quem tem retrato, na ordem.
FACES = list(KEYS)


def key(metal, emblem):
    """Chave antiga: argola com pontas em volta do emblema, haste e dois dentes."""
    i = Icon(KEY)
    for x, y in ((16, 1.6), (6.8, 10.8), (25.2, 10.8)):
        i.part(i.ell(x, y, 1.5), metal, 'ball')
    i.part(i.rect(14.3, 18, 17.7, 30.8, 1), metal, tone=3)
    i.part(i.rect(17.4, 22.6, 21.8, 24.8), metal)
    i.part(i.rect(17.4, 26.8, 23, 29.6), metal)
    i.part(i.rect(11.8, 18.4, 20.2, 20.8, 1), metal, tone=3)
    outer = i.ell(16, 10.8, 8.8)
    i.part(outer, metal, 'ball')
    hole = i.ell(16, 10.8, 6.9)
    i.flat(hole, metal[0] // 2)
    emblem(i)
    return i.done()


def main():
    out = Path(sys.argv[1])
    out.mkdir(exist_ok=True)
    folders = sorted((ROOT / 'todos/bosses_torres').glob('[0-9]*'))
    faces = Image.new('RGBA', (FACE * len(FACES), FACE))
    for n, folder in enumerate(folders[:len(FACES)]):
        # shrink clareia, o que serve aos itens mas estoura a pele: escurece antes.
        art = shrink(ImageEnhance.Brightness(Image.open(folder / 'lider_rosto.png').convert('RGBA')).enhance(0.8), FACE, colors=26, outline=False)
        faces.paste(art, (n * FACE + (FACE - art.width) // 2, FACE - art.height))
    faces.save(out / 'faces.png', optimize=True)
    Image.fromarray(np.concatenate([key(*parts) for parts in KEYS.values()], 1)).save(out / 'keys.png', optimize=True)


if __name__ == '__main__':
    main()
