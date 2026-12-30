"""Gera os cenários da Invasão e do PvP, em pixel art: a paisagem vista da altura do chão, a torre, a paliçada e a arena.

Uso: python scripts/palidle_raid.py src/idle/raid      (de frontend/; precisa de pillow e numpy)

field.png é a paisagem, com FIELD pontos. fort.png tem, em cima, as torres e, embaixo, os muros: uma coluna por material (madeira, pedra e
metal, a ordem de TIERS em raidRules.js) e, nos muros, também uma por estado (inteiro, rachado e caído).
board.png é a arena: 5 colunas e 7 fileiras de lajes, a do meio vazia. duelDraw.js sabe onde fica cada uma.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from palidle_icons import GOLD, INK, RED, STEEL, WOOD, Icon, ramp

FIELD = (480, 270)
HORIZON = 168
TOWER = (112, 200)
WALL = (96, 144)
BOARD, CELL = (50, 36), (76, 42)
STONE = ramp('#454a5c', '#646a80', '#878fa4', '#adb5c4', '#d8dee6')
BARK = ramp('#3e2420', '#5e3828', '#825034', '#a87048', '#d09c68')
IRON = ramp('#2c3448', '#465068', '#667490', '#93a2ba', '#cfdae8')
rng = np.random.default_rng(12)


class Piece(Icon):
    """Um desenho de lado n em que a conta já é em pontos."""
    def __init__(self, n):
        super().__init__(n)
        self.k = 1

    def grain(self, mask, color, chance):
        """Riscos soltos, para a madeira e a pedra não ficarem lisas."""
        ys, xs = np.nonzero(mask)
        for at in np.nonzero(rng.random(len(ys)) < chance)[0]:
            y, x = ys[at], xs[at]
            for step in range(rng.integers(2, 7)):
                if y + step < self.n and mask[y + step, x]:
                    self.px[y + step, x] = (*color, 255)


def noise(width, rough, seed):
    """Uma linha de morros, que emenda suave."""
    r = np.random.default_rng(seed)
    x = np.arange(width)
    return sum(np.sin(x * 2 * np.pi / (width / r.uniform(1, 9)) + r.uniform(0, 7)) * rough / (n + 1) for n in range(6))


def dither(top, bottom, height, width):
    """Faixas de cor com a borda pontilhada, como nas paisagens de 16 bits."""
    grid = np.array([[0, 2], [3, 1]]) / 4
    steps = 9
    yy, xx = np.mgrid[0:height, 0:width]
    level = np.floor(yy / height * steps + grid[yy % 2, xx % 2] * 0.55) / steps
    return (np.array(top) * (1 - level[..., None]) + np.array(bottom) * level[..., None]).astype(np.uint8)


def field():
    w, h = FIELD
    px = np.zeros((h, w, 3), np.uint8)
    px[:HORIZON + 6] = dither((74, 142, 206), (214, 236, 238), HORIZON + 6, w)
    yy, xx = np.mgrid[0:h, 0:w]
    for cx, cy, size in ((92, 38, 26), (120, 44, 20), (300, 26, 22), (326, 31, 28), (352, 36, 17), (440, 62, 19)):
        cloud = ((xx - cx) / size) ** 2 + ((yy - cy) / (size * 0.42)) ** 2 < 1
        px[cloud & (yy < cy + size * 0.18)] = (250, 252, 250)
        px[cloud & (yy >= cy + size * 0.18)] = (206, 224, 236)
    for base, rough, color, light, seed in ((112, 20, (122, 158, 186), (156, 188, 206), 4), (138, 13, (88, 136, 140), (112, 160, 152), 9)):
        line = base + noise(w, rough, seed)
        hill = yy > line[None, :]
        px[hill & (yy < HORIZON + 6)] = color
        px[hill & (yy < line[None, :] + 3) & (yy < HORIZON + 6)] = light
    # A mata ao fundo: copas em três planos.
    for y0, size, color, light, seed in ((150, 11, (46, 104, 84), (70, 132, 96), 1), (160, 13, (36, 88, 66), (60, 120, 78), 2)):
        r = np.random.default_rng(seed)
        for x in range(-8, w + 8, 9):
            cx, cy, s = x + r.integers(-3, 4), y0 + r.integers(-5, 5), size + r.integers(-3, 4)
            crown = (xx - cx) ** 2 + ((yy - cy) * 1.1) ** 2 < s * s
            px[crown] = color
            px[crown & ((xx - cx + 3) ** 2 + (yy - cy + 4) ** 2 < (s * 0.55) ** 2)] = light
            px[(abs(xx - cx) < 2) & (yy > cy) & (yy < HORIZON + 4)] = (62, 46, 44)
    px[HORIZON:] = dither((92, 158, 74), (58, 118, 60), h - HORIZON, w)
    # O caminho de terra até a base, que se abre perto da câmera.
    edge = noise(w, 2.4, 21)
    top, bottom = 196 + edge, 246 + edge[::-1]
    road = (yy > top[None, :]) & (yy < bottom[None, :])
    px[road] = (176, 134, 88)
    px[road & (yy < top[None, :] + 3)] = (134, 98, 66)
    px[road & (yy > bottom[None, :] - 3)] = (206, 166, 114)
    r = np.random.default_rng(5)
    for _ in range(420):
        x, y = r.integers(2, w - 4), r.integers(HORIZON + 4, h - 2)
        if road[y, x]:
            px[y, x:x + r.integers(2, 4)] = (150, 112, 74) if r.random() < 0.6 else (204, 164, 116)
        else:
            size = 1 + (y - HORIZON) // 34
            shade = (44, 98, 52) if r.random() < 0.6 else (132, 194, 92)
            px[y - size:y + 1, x] = shade
            px[y - size + 1:y + 1, min(w - 1, x + 2)] = shade
    for _ in range(16):
        x, y = r.integers(4, w - 6), r.integers(HORIZON + 10, 192)
        px[y - 1:y + 2, x], px[y, x - 1:x + 2] = (250, 240, 214), (250, 240, 214)
        px[y, x] = (240, 184, 60)
    return Image.fromarray(px)


def blocks(i, x0, y0, x1, y1, colors, high=13, wide=20):
    """Pedra em fiadas desencontradas."""
    for n, y in enumerate(range(y0, y1, high)):
        for x in range(x0 - (n % 2) * wide // 2, x1, wide):
            box = i.rect(max(x, x0), y, min(x + wide, x1), min(y + high, y1), r=2)
            i.body(box, colors, tone=2 + int(rng.integers(-1, 2)) * 0.5)
            i.edge(box, tuple(colors[0]))


def flag(i, x, y):
    i.part(i.rect(x, y, x + 3, y + 34), WOOD)
    i.part(i.poly((x + 3, y + 2), (x + 27, y + 7), (x + 19, y + 11), (x + 27, y + 17), (x + 3, y + 18)), RED, tone=2)


def tower(tier):
    i = Piece(200)
    flag(i, 55, 18 if tier else 2)
    if tier == 0:
        i.part(i.poly((18, 60), (56, 28), (94, 60)), BARK, tone=2)
        for x in (24, 40, 56, 72, 88):
            i.flat(i.line((56, 30), (x, 58), w=1), BARK[0])
        for x in (26, 80):
            i.part(i.rect(x, 58, x + 6, 84), WOOD)
        i.part(i.rect(16, 80, 96, 94, r=2), WOOD, tone=3)
        for x in range(26, 96, 12):
            i.flat(i.rect(x, 81, x + 1, 93), WOOD[0])
        i.part(i.poly((26, 94), (37, 94), (31, 198), (18, 198)), WOOD, tone=2)
        i.part(i.poly((75, 94), (86, 94), (94, 198), (81, 198)), WOOD, tone=1)
        for a, b in (((30, 104), (84, 146)), ((82, 104), (28, 146)), ((28, 148), (88, 192)), ((84, 148), (24, 192))):
            i.part(i.line(a, b, w=5), BARK, tone=3)
        i.part(i.rect(24, 142, 90, 150), WOOD, tone=3)
        i.grain(i.px[..., 3] > 0, tuple(WOOD[1]), 0.012)
    else:
        colors = STONE if tier == 1 else IRON
        body = i.poly((26, 84), (86, 84), (94, 198), (18, 198))
        i.part(body, colors)
        blocks(i, 18, 86, 94, 198, colors)
        i.px[~body & (np.mgrid[0:200, 0:200][0] >= 95)] = 0
        i.edge(body)
        i.part(i.rect(14, 62, 98, 88, r=2), colors, tone=3)
        for x in (14, 36, 58, 80):
            i.part(i.rect(x, 48, x + 18, 66, r=1), colors, tone=3)
        i.part(i.rect(48, 108, 64, 134, r=7), np.array([INK] * 5, np.uint8), tone=0, rim=False)
        i.flat(i.rect(51, 112, 61, 134, r=5), (250, 196, 84))
        i.part(i.rect(44, 160, 68, 199, r=9), BARK, tone=2)
        for x in (52, 60):
            i.flat(i.rect(x, 164, x + 1, 198), BARK[0])
        if tier == 2:
            for y in (92, 146):
                i.part(i.rect(20, y, 92, y + 8), GOLD, tone=2)
                for x in range(26, 92, 12):
                    i.flat(i.ell(x, y + 4, 2), GOLD[4])
    # O canhão, apontado para quem chega.
    i.part(i.ell(66, 68 if tier else 78, 9), IRON, 'ball')
    y = 58 if tier else 68
    i.part(i.poly((62, y), (98, y - 6), (100, y + 5), (64, y + 13)), IRON, tone=2)
    i.part(i.rect(95, y - 9, 102, y + 7, r=1), IRON, tone=3)
    return i.done()[:, :TOWER[0]]


def wall(tier, state):
    """Seis estacas, cada uma na sua altura. Com o muro caído ficam só os tocos e as lascas."""
    i = Piece(144)
    tops = (34, 16, 26, 8, 22, 30)
    if state == 2:
        for n, x in enumerate(range(6, 90, 14)):
            y = 122 - (n * 7) % 13
            i.part(i.poly((x, y + 4), (x + 5, y - 5), (x + 8, y + 5), (x + 15, y - 1), (x + 15, 142), (x, 142)), (BARK, STONE, IRON)[tier], tone=2)
        for a, b in (((4, 134), (40, 122)), ((46, 138), (92, 128))):
            i.part(i.line(a, b, w=7), (WOOD, STONE, IRON)[tier], tone=3)
        return i.done()[:, :WALL[0]]
    colors = (WOOD, STONE, IRON)[tier]
    for n, (x, y) in enumerate(zip(range(4, 88, 14), tops)):
        base = 138 + n % 2 * 4
        log = i.poly((x, y + 16), (x + 7.5, y), (x + 15, y + 16), (x + 15, base), (x, base))
        i.part(log, colors, tone=2 + n % 2, slope=0.5)
        i.flat(i.rect(x + 3, y + 18, x + 5, base - 4) & log, colors[4 if n % 2 else 3])
        i.flat(i.rect(x + 12, y + 16, x + 14, base - 2) & log, colors[1])
        if tier == 0:
            i.grain(log, tuple(WOOD[1]), 0.02)
            i.body(i.poly((x + 2, y + 15), (x + 7.5, y + 2), (x + 13, y + 15)), ramp('#a87048', '#c89060', '#e6b884', '#f8dcae', '#fff0d0'), tone=3)
        elif tier == 1:
            for y1 in range(y + 28 + n % 2 * 8, base - 4, 17):
                i.flat(i.rect(x + 1, y1, x + 14, y1 + 1.4), colors[0])
        else:
            i.body(i.poly((x + 2, y + 15), (x + 7.5, y + 2), (x + 13, y + 15)), GOLD, tone=3)
    for y in (58, 108):
        band = i.part(i.rect(2, y, 92, y + 9, r=2), (BARK, BARK, STEEL)[tier], tone=2)
        for x in range(11, 92, 14):
            i.flat(i.ell(x, y + 4.5, 2) & band, (GOLD if tier else STEEL)[4])
    if state == 1:
        gone = i.poly((30, 0), (48, 0), (46, 44), (36, 52), (30, 36)) | i.poly((74, 0), (92, 0), (92, 50), (80, 58), (74, 40))
        i.px[gone] = 0
        for points in (((12, 44), (20, 66), (13, 84), (22, 104)), ((58, 34), (52, 54), (60, 72), (54, 92), (62, 116)), ((80, 70), (74, 90), (84, 122))):
            crack = i.line(*points, w=2.4) & (i.px[..., 3] > 0)
            i.flat(crack, INK)
    return i.done()[:, :WALL[0]]


def board():
    """A arena vista de cima: areia com lajes, frias do lado de quem joga e quentes do outro, e um muro de pedra em volta."""
    i = Piece(480)
    r = np.random.default_rng(3)
    yy, xx = np.mgrid[0:480, 0:480]
    i.flat(np.ones((480, 480), bool), (206, 170, 118))
    for _ in range(1500):
        x, y = r.integers(0, 476), r.integers(0, 360)
        i.px[y, x:x + r.integers(1, 4)] = (*((184, 146, 98) if r.random() < 0.55 else (224, 192, 142)), 255)
    cold, warm = ramp('#3c6470', '#4f8288', '#669c9c', '#84b6b0', '#a8d2c8'), ramp('#7c4438', '#a05e48', '#bc785a', '#d29672', '#e8ba94')
    for row in range(7):
        for column in range(5):
            x, y = BOARD[0] + column * CELL[0], BOARD[1] + row * CELL[1]
            if row == 3:
                continue
            colors = warm if row < 3 else cold
            slab = i.rect(x + 3, y + 2, x + CELL[0] - 3, y + CELL[1] - 3, r=5)
            i.flat(i.rect(x + 3, y + 5, x + CELL[0] - 3, y + CELL[1], r=5), colors[0])
            i.flat(slab, colors[2 if (row + column) % 2 else 1])
            i.flat(slab & (yy < y + 4), colors[4])
            i.flat(slab & (xx < x + 5) & (yy < y + CELL[1] - 8), colors[3])
            for _ in range(9):  # lascas e gretas
                cx, cy = r.integers(x + 8, x + CELL[0] - 12), r.integers(y + 7, y + CELL[1] - 8)
                i.px[cy, cx:cx + r.integers(2, 6)] = (*colors[0 if r.random() < 0.5 else 3], 255)
    # A faixa do meio: um friso com a pegada.
    y = BOARD[1] + 3 * CELL[1] + CELL[1] // 2
    for x0, x1 in ((BOARD[0] + 4, 212), (268, 476 - BOARD[0])):
        i.flat(i.rect(x0, y - 1, x1, y + 2), (150, 112, 74))
        for x in range(x0 + 4, x1, 16):
            i.flat(i.poly((x, y), (x + 4, y - 4), (x + 8, y), (x + 4, y + 4)), (150, 112, 74))
    for x, high, a, b in ((240, 6, 10, 7), (227, -3, 4, 5), (235, -9, 4, 5), (245, -9, 4, 5), (253, -3, 4, 5)):
        i.flat(i.ell(x, y + high, a, b), (150, 112, 74))
    # O muro, com tochas nos cantos.
    ring = ~i.rect(22, 20, 458, 346, r=26) & (yy < 360)
    i.flat(~i.rect(22, 24, 458, 352, r=26) & (yy < 360), (150, 112, 74))
    keep = i.px.copy()
    blocks(i, 0, 0, 480, 360, STONE, high=12, wide=24)
    i.px[~ring] = keep[~ring]
    i.edge(ring)
    for x in (30, 450):
        for y in (40, 326):
            i.part(i.rect(x - 5, y - 6, x + 5, y + 14, r=2), IRON, tone=2)
            i.part(i.poly((x - 7, y - 6), (x, y - 26), (x + 7, y - 6)), GOLD, tone=2)
            i.flat(i.poly((x - 3, y - 7), (x, y - 17), (x + 3, y - 7)), GOLD[4])
    return Image.fromarray(i.px[:360]).convert('RGB')


def main():
    out = Path(sys.argv[1])
    out.mkdir(exist_ok=True)
    field().quantize(96, dither=Image.Dither.NONE).save(out / 'field.png', optimize=True)
    sheet = np.zeros((TOWER[1] + WALL[1], WALL[0] * 9, 4), np.uint8)
    for tier in range(3):
        sheet[:TOWER[1], tier * TOWER[0]:(tier + 1) * TOWER[0]] = tower(tier)
        for state in range(3):
            x = (tier * 3 + state) * WALL[0]
            sheet[TOWER[1]:, x:x + WALL[0]] = wall(tier, state)[:WALL[1]]
    Image.fromarray(sheet).save(out / 'fort.png', optimize=True)
    board().quantize(64, dither=Image.Dither.NONE).save(out / 'board.png', optimize=True)


if __name__ == '__main__':
    main()
