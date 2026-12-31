"""Gera a Arena da semana em pixel art: o tabuleiro visto de cima e a faixa da janela, vista da areia.

Uso: python scripts/palidle_colosseum.py src/idle/colosseum      (de frontend/; precisa de pillow e numpy)

board.png tem as mesmas medidas do tabuleiro do PvP (palidle_raid.py), porque duelDraw.js põe os Pals nos mesmos lugares.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from palidle_icons import BLUE, GOLD, RED, ramp
from palidle_raid import BOARD, CELL, Piece

MARBLE = ramp('#8d7a6a', '#b9a48c', '#d8c6a8', '#eee0c4', '#fff8e6')
STAND = ramp('#5a4038', '#7c5a48', '#9e775c', '#c09a76', '#dcbc94')
BRICK = ramp('#6b4a3c', '#8f6750', '#b38a68', '#d3ac84', '#ecd0a6')
SHIRTS = [(210, 70, 76), (63, 123, 208), (84, 171, 88), (255, 210, 87), (246, 238, 220), (150, 118, 204), (236, 143, 48)]
SKINS = [(255, 216, 174), (239, 182, 135), (156, 90, 62), (205, 138, 94)]
HAIRS = [(43, 27, 36), (113, 63, 44), (192, 128, 74), (88, 92, 110)]
SAND = (222, 184, 124)


def grains(i, mask, seed, many):
    """Areia: riscos curtos, mais claros e mais escuros."""
    r = np.random.default_rng(seed)
    h, w = mask.shape
    for _ in range(many):
        x, y = r.integers(0, w - 5), r.integers(0, h)
        line = np.zeros_like(mask)
        line[y, x:x + r.integers(1, 5)] = True
        i.flat(line & mask, (196, 154, 98) if r.random() < 0.55 else (240, 208, 152))


def person(i, x, y, r, mask):
    """Alguém da plateia: 5 x 6 pontos, de braço para cima ou não."""
    def dot(x0, y0, x1, y1, color):
        spot = np.zeros_like(mask)
        spot[max(0, y0):max(0, y1), max(0, x0):max(0, x1)] = True
        i.flat(spot & mask, color)
    shirt, skin, hair = (options[r.integers(len(options))] for options in (SHIRTS, SKINS, HAIRS))
    dot(x, y + 4, x + 5, y + 7, shirt)
    dot(x + 1, y + 1, x + 4, y + 4, skin)
    dot(x + 1, y, x + 4, y + 2, hair)
    if r.random() < 0.3:
        dot(x + (4 if r.random() < 0.5 else 0), y, x + (5 if r.random() < 0.5 else 1), y + 4, skin)


def crowd(i, mask, seed, high=9, full=0.86):
    """Degraus de pedra com gente em cima."""
    r = np.random.default_rng(seed)
    ys = np.nonzero(mask.any(1))[0]
    for n, y in enumerate(range(ys.min(), ys.max() + 1, high)):
        row = np.zeros_like(mask)
        row[y:y + high] = True
        i.flat(row & mask, STAND[1 + n % 2])
        row[y + 2:] = False
        i.flat(row & mask, STAND[3])
        for x in range(n % 2 * 3, mask.shape[1] - 6, 6):
            if r.random() < full:
                person(i, x, y + 1, r, mask)


def laurel(i, cx, cy, size, colors=GOLD):
    """Uma coroa de louros, aberta em cima."""
    for side in (-1, 1):
        for n in range(7):
            a = np.radians(80 - n * 22)
            x, y = cx + side * np.cos(a) * size, cy + np.sin(a) * size
            tilt = a - np.pi / 2.6
            dx, dy = side * np.cos(tilt) * size * 0.3, np.sin(tilt) * size * 0.3
            i.body(i.poly((x - dx, y - dy), (x + dy * 0.45, y - dx * 0.45), (x + dx, y + dy), (x - dy * 0.45, y + dx * 0.45)), colors, tone=2 + n % 2)


def board():
    """De cima: a plateia em volta, o muro baixo, a areia e as lajes de mármore, vermelhas do outro lado e azuis do seu."""
    i = Piece(480)
    area = np.zeros((480, 480), bool)
    area[:360] = True
    sand = i.rect(40, 28, 440, 340, r=22)
    crowd(i, area & ~i.rect(34, 22, 446, 346, r=26), 5)
    i.part(i.rect(32, 20, 448, 348, r=28) & ~sand, MARBLE, tone=3)
    for x in range(56, 424, 16):  # o friso do muro
        for y in (23, 343):
            i.flat(i.rect(x, y, x + 8, y + 2), RED[2] if y < 100 else BLUE[2])
    i.flat(sand, SAND)
    grains(i, sand, 8, 1700)
    i.flat(sand & ~i.rect(43, 31, 446, 346, r=20), (176, 136, 88))
    r = np.random.default_rng(4)
    yy, xx = np.mgrid[0:480, 0:480]
    for row in range(7):
        if row == 3:
            continue
        for column in range(5):
            x, y = BOARD[0] + column * CELL[0], BOARD[1] + row * CELL[1]
            team = RED if row < 3 else BLUE
            i.flat(i.rect(x + 3, y + 5, x + CELL[0] - 3, y + CELL[1], r=5), team[0])
            slab = i.rect(x + 3, y + 2, x + CELL[0] - 3, y + CELL[1] - 3, r=5)
            i.flat(slab, team[2 if (row + column) % 2 else 1])
            i.flat(slab & (yy < y + 4), team[3])
            inner = i.rect(x + 7, y + 6, x + CELL[0] - 7, y + CELL[1] - 7, r=3)
            i.flat(inner, MARBLE[2 if (row + column) % 2 else 1])
            i.flat(inner & ((yy < y + 8) | (xx < x + 9)), MARBLE[3])
            for _ in range(5):  # veios do mármore
                cx, cy = r.integers(x + 12, x + CELL[0] - 18), r.integers(y + 10, y + CELL[1] - 12)
                for step in range(r.integers(3, 8)):
                    i.px[cy + step // 2, cx + step] = (*MARBLE[0 if r.random() < 0.4 else 4], 255)
    # A faixa do meio: ouro no chão e a coroa.
    y = BOARD[1] + 3 * CELL[1] + CELL[1] // 2
    for x0, x1 in ((BOARD[0] + 4, 208), (272, 476 - BOARD[0])):
        i.part(i.rect(x0, y - 1, x1, y + 3), GOLD, tone=2)
        for x in range(x0 + 12, x1 - 6, 24):
            i.part(i.poly((x, y + 1), (x + 5, y - 5), (x + 10, y + 1), (x + 5, y + 7)), GOLD, tone=3)
    laurel(i, 240, y, 14)
    i.part(i.poly((240, y - 8), (243, y - 2), (249, y - 1), (244, y + 3), (246, y + 9), (240, y + 5), (234, y + 9), (236, y + 3), (231, y - 1), (237, y - 2)), GOLD, tone=3)
    return Image.fromarray(i.px[:360]).convert('RGB')


def banner():
    """Da areia: a plateia cheia, os arcos, os estandartes e o portão com a coroa."""
    w, h = 480, 150
    i = Piece(480)
    yy, xx = np.mgrid[0:480, 0:480]
    area = yy < h
    sky = ramp('#3f7bd0', '#63a0e4', '#8ec4f2', '#bfe4ff', '#e6f6ff')
    for n in range(5):
        i.flat(area & (yy >= n * 8), sky[n])
    for x, y, s in ((60, 12, 9), (180, 8, 7), (392, 13, 10)):
        i.flat((i.ell(x, y, s * 2, s * 0.45) | i.ell(x - 4, y - 3, s, s * 0.6)) & area, (255, 255, 255))
    bowl = lambda top, dip: (yy >= top + dip * (1 - ((xx - 240) / 240.0) ** 2)) & area
    # a coroa do estádio: um muro com arcos, contra o céu
    rim = bowl(12, 14)
    i.part(rim, BRICK, tone=2, slope=0.2)
    for n in range(24):
        x = 10 + n * 20
        y = 21 + 14 * (1 - ((x - 240) / 240) ** 2)
        hole = i.rect(x - 5, y + 2, x + 5, y + 13) | i.ell(x, y + 3, 5)
        i.flat(hole, BRICK[0])
        i.flat(hole & (xx > x + 1), (62, 40, 48))
    stands = bowl(38, 12)
    i.flat(bowl(35, 13), BRICK[4])
    crowd(i, stands, 21, high=9)
    wall = bowl(98, 6)
    i.part(wall, MARBLE, tone=2, slope=0.3)
    i.flat(bowl(98, 6) & ~bowl(101, 6), MARBLE[4])
    floor = bowl(121, 5)
    i.flat(floor, SAND)
    grains(i, floor, 9, 700)
    i.flat(floor & ~bowl(124, 5), (176, 136, 88))
    # o portão
    i.part(i.rect(204, 66, 276, 128, r=3), MARBLE, tone=3)
    gate = i.rect(218, 92, 262, 128) | i.ell(240, 93, 22)
    i.part(gate, ramp('#1f1220', '#2a1830', '#3a2338', '#4a2e44', '#5c3b50'), tone=1)
    for x in range(222, 262, 8):
        i.flat(i.rect(x, 70, x + 2, 128) & gate, (111, 126, 156))
    for y in (88, 102, 116):
        i.flat(i.rect(214, y, 266, y + 2) & gate, (157, 172, 198))
    i.part(i.rect(198, 60, 282, 68, r=2), GOLD, tone=3)
    laurel(i, 240, 42, 15)
    i.part(i.poly((240, 32), (243, 39), (250, 40), (245, 45), (247, 52), (240, 48), (233, 52), (235, 45), (230, 40), (237, 39)), GOLD, tone=3)
    # os estandartes: um lado vermelho, o outro azul
    for x, colors in ((66, RED), (142, RED), (338, BLUE), (414, BLUE)):
        i.part(i.rect(x - 15, 76, x + 15, 80), GOLD, tone=3)
        flag = i.part(i.poly((x - 12, 80), (x + 12, 80), (x + 12, 116), (x, 108), (x - 12, 116)), colors, tone=2)
        i.flat(i.rect(x - 9, 80, x - 7, 112) & flag, GOLD[3])
        i.flat(i.rect(x + 7, 80, x + 9, 112) & flag, GOLD[2])
        i.flat(i.poly((x, 86), (x + 5, 93), (x, 100), (x - 5, 93)), GOLD[3])
    # as tochas do portão
    for x in (188, 292):
        i.part(i.rect(x - 2, 98, x + 3, 128), BRICK, tone=1)
        i.part(i.rect(x - 6, 92, x + 7, 99, r=2), GOLD, tone=2)
        i.part(i.poly((x - 6, 92), (x - 5, 82), (x, 72), (x + 5, 82), (x + 6, 92)), ramp('#a82e40', '#d2464c', '#ec8f30', '#ffbb5a', '#ffe3a0'), tone=2)
        i.flat(i.poly((x - 3, 92), (x, 82), (x + 3, 92)), (255, 243, 176))
    return Image.fromarray(i.px[:h, :w]).convert('RGB')


def main():
    out = Path(sys.argv[1])
    out.mkdir(exist_ok=True)
    board().quantize(96, dither=Image.Dither.NONE).save(out / 'board.png', optimize=True)
    banner().quantize(96, dither=Image.Dither.NONE).save(out / 'banner.png', optimize=True)


if __name__ == '__main__':
    main()
