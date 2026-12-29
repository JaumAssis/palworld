"""Gera o mapa da base do Palidle, com a bancada de medicina e o baú do depósito (arte própria, sobre uma referência).

Uso: python scripts/palidle_base.py src/idle/map      (precisa de pillow e numpy)

Usa as peças de palidle_map.py em um mapa menor: um pátio de terra cercado de mata.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

import palidle_map as pm
from palidle_bag import H as AH, W as AW, Art, chest, ellipse, line, poly, ramp

# Iguais ao BASE de engine.js.
SIZE = (1200, 800)
YARD = (250, 190, 640, 440)
BENCH = (640, 330)
CHEST = (490, 315)
CHEST_FOOT = [(31, -1), (-7, 17), (-31, 1), (7, -17)]  # cantos do pé, a partir do centro dele

WOOD = ramp('#2c1c1e', '#4a2f2a', '#6b4636', '#8a5f44', '#a87a56')
GREEN = ramp('#0c5a34', '#17a24a', '#4ce070', '#c4ffc0')
BLUE = ramp('#0e3f7c', '#1f7cd0', '#54baf4', '#d0f2ff')
PINK = ramp('#8c1c6c', '#d63aa8', '#ff7ad4', '#ffd0f0')
BONE = ramp('#8a7c72', '#c4b6a4', '#ece2d0', '#fffbf0')
HERB = ramp('#2c4a24', '#4c7a30', '#7ca844', '#c4d870')
BOOK = ramp('#12301f', '#1f5034', '#2f7048')
CORK = ramp('#7c5230', '#b07c48', '#d8a86c')


def bottle(a, x, y, colors):
    a.fill(ellipse(x, y, 5.4, 5), colors)
    a.fill(poly([(x - 1.6, y - 11), (x + 1.6, y - 11), (x + 1.6, y - 4), (x - 1.6, y - 4)]), ramp('#1c2430', '#34445a', '#5c7088'))
    a.fill(poly([(x - 1.6, y - 14), (x + 1.6, y - 14), (x + 1.6, y - 11), (x - 1.6, y - 11)]), CORK)
    a.flat(ellipse(x - 2, y - 1.6, 1.2, 1.2), colors[3])


def bench(rng, theme):
    """Mesa rústica vista de cima e de frente: tábuas no tampo, travessa em X e os remédios."""
    a = Art()
    for x in (13, 68):  # pés de trás
        a.fill(poly([(x, 30), (x + 6, 30), (x + 6, 52), (x, 52)]), WOOD[:3])
    a.fill(poly([(12, 52), (16, 55), (72, 38), (69, 34)]), WOOD[:4])
    a.fill(poly([(12, 38), (16, 34), (72, 51), (69, 55)]), WOOD[:4])
    for x in (5, 75):
        a.fill(poly([(x, 36), (x + 8, 36), (x + 8, 62), (x, 62)]), WOOD)
        a.flat(line([(x + 5, 42), (x + 5, 58)]), WOOD[0])
    top = poly([(12, 17), (76, 17), (85, 35), (3, 35)])
    a.fill(top, WOOD, np.full((AH, AW), 0.66))
    for k in (0.2, 0.4, 0.6, 0.8):  # tábuas
        a.flat(line([(12 + 64 * k, 17), (3 + 82 * k, 35)]) & top, WOOD[0])
        a.flat(line([(13 + 64 * k, 17), (4 + 82 * k, 35)]) & top, WOOD[4])
    for x0, x1, y in ((10, 15, 24), (26, 31, 32), (44, 50, 28), (60, 66, 33), (70, 74, 22)):
        a.flat(line([(x0, y), (x1, y)]) & top, WOOD[2])
    a.fill(poly([(2, 35), (86, 35), (86, 41), (2, 41)]), WOOD, np.full((AH, AW), 0.45))
    a.flat(line([(3, 35), (85, 35)]), WOOD[4])
    a.flat(line([(6, 38), (40, 38)]) | line([(50, 39), (80, 39)]), WOOD[1])
    bottle(a, 30, 18, GREEN)
    bottle(a, 46, 16, BLUE)
    # livros
    for n, (x, y) in enumerate(((61, 24), (63, 19), (60, 14))):
        a.fill(poly([(x, y), (x + 17, y), (x + 17, y + 4), (x, y + 4)]), BONE[:3], np.full((AH, AW), 0.7))
        a.fill(poly([(x, y - 1), (x + 17, y - 1), (x + 17, y + 0.6), (x, y + 0.6)]), BOOK, np.full((AH, AW), 0.6), outline=False)
        a.flat(line([(x, y), (x, y + 4)]), BOOK[1])
    a.fill(poly([(62, 9), (76, 9), (77, 13), (60, 13)]), BOOK, np.full((AH, AW), 0.8))
    a.flat(line([(66, 11), (71, 11)]), ramp('#ecc044')[0])
    # pilão, tigela rosa e ervas
    a.fill(poly([(9, 22), (21, 22), (19, 30), (11, 30)]), BONE)
    a.fill(ellipse(15, 22, 6, 1.8), BONE[:2])
    a.fill(poly([(16, 21), (22, 13), (24, 14), (18, 22)]), WOOD)
    a.fill(poly([(34, 24), (44, 24), (42, 29), (36, 29)]), PINK[:3])
    a.fill(ellipse(39, 24, 5, 1.6), PINK[1:])
    a.fill(ellipse(50, 31, 9, 4), CORK)
    a.fill(ellipse(50, 30, 7.4, 2.8), HERB, outline=False)
    for x, y in ((45, 30), (48, 29), (52, 31), (55, 29), (50, 28)):
        a.px[y, x] = (*HERB[3], 255)
        a.px[y + 1, x + 1] = (*HERB[0], 255)
    return pm.crop(a.px, 62)


def chest_prop(rng, theme):
    """O mesmo baú do bolso Pals da mochila, virado para a direita e apoiado no centro do pé."""
    return pm.crop(chest().px[:, ::-1], 44)


def chest_shadow(ground):
    """Ele está em diagonal: a sombra segue o pé dele, um pouco para a direita, e não uma oval."""
    im = Image.new('L', SIZE)
    corners = [(CHEST[0] + 6 + x * 1.12, CHEST[1] + 1 + y * 1.12) for x, y in CHEST_FOOT]
    ImageDraw.Draw(im).polygon(corners, fill=255)
    mask = np.asarray(im) > 0
    ground[mask] = (ground[mask] * np.array([0.58, 0.64, 0.78])).astype(np.uint8)


def yard_paths(rng, count):
    """No lugar das trilhas soltas: um terreiro no meio e uma trilha que sai pela mata de baixo."""
    w, h = SIZE
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    x, y, yw, yh = YARD
    cx, cy = x + yw / 2 + 20, y + yh / 2 - 10
    clearing = (np.hypot((xx - cx) / 1.55, yy - cy) - 105).clip(0)
    trail = np.where(yy > cy, np.abs(xx - (cx - 60 + 34 * np.sin(yy / 70))) + 6, 1e4)
    return np.minimum(clearing, trail)


def yard_place(rng, t, kinds, mask):
    w, h = SIZE
    x0, y0, yw, yh = YARD
    x1, y1 = x0 + yw, y0 + yh
    items = [('bench', *BENCH), ('chest', *CHEST)]
    trees = ['round'] * 6 + ['pine']
    for row, y in enumerate(range(20, h + 70, 38)):
        for x in range(-10 + (row % 2) * 24, w + 40, 48):
            px, py = x + int(rng.integers(-9, 10)), y + int(rng.integers(-8, 9))
            # Embaixo a folga é maior: a copa sobe e cobriria quem anda no pátio.
            if x0 - 44 < px < x1 + 44 and y0 - 34 < py < y1 + 96:
                continue
            items.append((trees[rng.integers(len(trees))], px, py))
    # Moitas e pedras fazem a cerca, fora de onde se anda.
    small = ['bush', 'bush', 'bush', 'rock', 'stump']
    for x in range(x0 - 20, x1 + 30, 44):
        items.append((small[rng.integers(5)], x + int(rng.integers(-8, 9)), y0 - 26 + int(rng.integers(-5, 4))))
        items.append((small[rng.integers(5)], x + int(rng.integers(-8, 9)), y1 + 42 + int(rng.integers(-4, 8))))
    for y in range(y0, y1 + 40, 40):
        for x in (x0 - 36, x1 + 36):
            items.append((small[rng.integers(5)], x + int(rng.integers(-5, 6)), y + int(rng.integers(-6, 7))))
    return sorted(((k, int(x), int(y)) for k, x, y in items), key=lambda i: i[2])


if __name__ == '__main__':
    target = Path(sys.argv[1])
    pm.W, pm.H = SIZE
    pm.FIELD = (40, 60, SIZE[0] - 80, SIZE[1] - 100)
    pm.paint_paths, pm.place = yard_paths, yard_place
    pm.MAKERS['bench'], pm.SHADOW['bench'] = (bench, 1), (44, 9)
    pm.MAKERS['chest'], pm.SHADOW['chest'] = (chest_prop, 1), ()
    oval = pm.shade
    pm.shade = lambda ground, x, y, *size: oval(ground, x, y, *size) if size else chest_shadow(ground)
    pm.THEMES['base'] = {**pm.THEMES['meadow'], 'seed': 29, 'mix': dict(round=1, pine=1, bush=1, rock=1, stump=1, bench=1, chest=1)}
    index = target / 'maps.json'
    data = json.loads(index.read_text())
    data['base'] = pm.build('base', target)
    index.write_text(json.dumps(data, separators=(',', ':')))
