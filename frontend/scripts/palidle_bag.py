"""Gera a arte dos bolsos da mochila do Palidle (arte própria).

Uso: python scripts/palidle_bag.py src/idle/bag      (precisa de pillow e numpy)

Mesma técnica dos mapas: contorno de 1 px, poucos tons por material e luz de cima à esquerda.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 88, 64
INK = (13, 13, 27)
LIGHT = np.array([-0.55, -0.65, 0.52])


def ramp(*colors):
    return np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in colors], np.uint8)


BARK = ramp('#3a2230', '#5c3a38', '#825444', '#ac7a58')
CUT = ramp('#a87850', '#d0a06c', '#f0cc94')
STONE = ramp('#46445c', '#6a6a80', '#9496a4', '#bcbec4', '#e4e4dc')
ORE = ramp('#2c2a3e', '#454258', '#5f5c72', '#7f7d90')
RUST = ramp('#8c4a30', '#c8743c', '#f0ac64', '#ffdca0')
STEEL = ramp('#4c5878', '#7886a4', '#a8b6cc', '#d8e2ec', '#ffffff')
WOOD = ramp('#5a3428', '#8a5438', '#b87c4c', '#dca86c')
MOSS = ramp('#44543c', '#66784a', '#8a9a5c')
BLUE = ramp('#10265a', '#1a418c', '#2f6cc0', '#5ca0e8')
GOLD = ramp('#8a4a1e', '#c87c28', '#f0ac3c', '#ffe08a')
rng = np.random.default_rng(7)
YY, XX = np.mgrid[0:H, 0:W]


def smooth(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), float) / 255


def poly(points):
    im = Image.new('L', (W * 4, H * 4))
    ImageDraw.Draw(im).polygon([(x * 4, y * 4) for x, y in points], fill=255)
    return np.asarray(im.resize((W, H), Image.BOX)) > 127


def ellipse(cx, cy, a, b, angle=0.0):
    c, s = np.cos(angle), np.sin(angle)
    dx, dy = XX - cx, YY - cy
    return ((dx * c + dy * s) / a) ** 2 + ((-dx * s + dy * c) / b) ** 2 <= 1


def line(points, width=1):
    im = Image.new('L', (W, H))
    ImageDraw.Draw(im).line(points, fill=255, width=width)
    return np.asarray(im) > 0


def edge(mask):
    p = np.pad(mask, 1)
    return (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~mask


def volume(mask, r=3.0, depth=7.0, rough=0.0):
    """Luz de um objeto arredondado, de 0 a 1."""
    h = smooth(mask, r) * depth + (smooth(rng.random((H, W)), 1.1) * rough if rough else 0)
    gy, gx = np.gradient(h)
    n = np.stack([-gx, -gy, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return np.clip(n @ LIGHT * 0.75 + 0.3, 0, 1)


class Art:
    def __init__(self):
        self.px = np.zeros((H, W, 4), np.uint8)

    def flat(self, mask, color):
        self.px[mask] = (*color, 255)

    def fill(self, mask, colors, light=None, outline=True):
        if light is None:
            light = volume(mask)
        tone = np.clip((light * len(colors)).astype(int), 0, len(colors) - 1)
        self.px[mask, :3] = colors[tone[mask]]
        self.px[mask, 3] = 255
        if outline:
            self.flat(edge(mask), INK)

    def save(self, path):
        Image.fromarray(self.px).save(path, optimize=True)


def rock(art, points, colors, facets=()):
    mask = poly(points)
    light = volume(mask, 2.6, 7, 2)
    for shape, delta in facets:
        light = np.where(poly(shape), light + delta, light)
    art.fill(mask, colors, np.clip(light, 0, 0.99))
    return mask


def items():
    a = Art()
    # picareta, atrás de tudo
    a.fill(poly([(37, 50), (41, 53), (66, 14), (62, 11)]), WOOD)
    a.fill(poly([(40, 9), (48, 4), (59, 3), (69, 8), (77, 17), (81, 29), (76, 25), (69, 18), (61, 13), (52, 10)]), STEEL)
    a.fill(poly([(58, 6), (65, 4), (71, 12), (65, 18), (59, 13)]), STEEL[:4])
    # tronco
    body = poly([(9, 27), (48, 20), (52, 38), (12, 47)]) | ellipse(10.5, 37, 5, 10, 0.12)
    light = volume(body, 4, 11)
    a.fill(body, BARK, light)
    for y0, x0, x1 in ((29, 14, 26), (33, 22, 40), (36, 12, 24), (39, 28, 44), (31, 34, 46), (42, 14, 22)):
        a.flat(line([(x0, y0 + 1), (x1, y0 - 1)]) & body, BARK[0])
    end = ellipse(49.5, 29, 6, 9.6, 0.12)
    a.fill(end, CUT, np.full((H, W), 0.5))
    a.flat(ellipse(49.5, 29, 6, 9.6, 0.12) & ~ellipse(49.8, 29, 4.9, 8.4, 0.12), BARK[2])
    a.flat(ellipse(49.8, 29, 3.4, 6, 0.12) & ~ellipse(49.8, 29, 2.5, 4.9, 0.12), CUT[0])
    a.flat(ellipse(49.8, 29, 1.1, 2, 0.12), CUT[0])
    a.flat(ellipse(48.6, 23.5, 1.6, 1.4), CUT[2])
    # pedras
    rock(a, [(23, 44), (30, 37), (39, 38), (45, 46), (44, 57), (27, 58)], STONE, [([(30, 37), (39, 38), (36, 45), (28, 45)], 0.2), ([(36, 45), (45, 46), (44, 57), (37, 58)], -0.22)])
    rock(a, [(3, 53), (8, 46), (17, 44), (25, 50), (27, 59), (5, 60)], STONE, [([(8, 46), (17, 44), (16, 51), (7, 52)], 0.2), ([(16, 51), (25, 50), (27, 59), (18, 60)], -0.2)])
    # minério de ferro
    ore = rock(a, [(46, 50), (51, 41), (62, 36), (74, 39), (82, 48), (81, 59), (50, 60)], ORE, [([(51, 41), (62, 36), (62, 45), (52, 48)], 0.2), ([(69, 47), (82, 48), (81, 59), (68, 60)], -0.2)])
    for cx, cy, r in ((56, 46, 3.4), (67, 42, 3.8), (74, 51, 3.6), (62, 54, 3.8), (52, 55, 2.2)):
        nugget = ellipse(cx, cy, r, r * 0.8, 0.5) & ore
        a.fill(nugget, RUST, volume(nugget, 1.2, 5), outline=False)
        a.flat(edge(nugget) & ore, ORE[0])
        a.flat(ellipse(cx - 1, cy - 1, 0.8, 0.8) & nugget, RUST[3])
    return a


# Brilho do ovo: a cor de cada ponto é a do centro mais próximo (x, y, cor), em coordenadas do desenho.
SHEEN = [
    (470, 60, '#b424d0'), (330, 30, '#a850b8'), (230, 150, '#c49a9c'), (120, 270, '#a87c90'), (550, 300, '#b88498'), (40, 380, '#6c3498'),
    (390, 215, '#f4ffff'), (400, 300, '#a4d8e0'), (330, 170, '#c8b4c0'), (440, 390, '#6c90d4'), (300, 360, '#a068cc'),
    (200, 490, '#b424d0'), (380, 540, '#b424d0'), (540, 500, '#8418a4'), (90, 540, '#6420a0'), (180, 640, '#3c50b8'), (330, 670, '#3c50b8'), (450, 640, '#7018a0'),
]


def dragon_egg(a):
    """Ovo iridescente com manchas prateadas, traçado sobre uma referência de 590 x 680."""
    k, ox, oy = 0.0512, 28.2, 13.1
    at = lambda pts: [(ox + x * k, oy + y * k) for x, y in pts]
    X, Y = (XX + 0.5 - ox) / k, (YY + 0.5 - oy) / k
    egg = poly(at([(340, 15), (420, 18), (480, 45), (540, 100), (580, 190), (602, 300), (602, 400), (575, 490), (520, 570), (450, 640), (380, 675), (310, 684), (230, 670), (140, 620), (70, 550), (28, 480), (20, 410), (35, 310), (75, 220), (140, 125), (230, 55)]))
    a.flat(egg, INK)
    near = np.argmin([(X - x) ** 2 + (Y - y) ** 2 for x, y, _ in SHEEN], axis=0)
    colors = ramp(*[c for _, _, c in SHEEN])
    a.px[egg, :3] = colors[near[egg]]
    # prata: anéis de 1 px e manchas
    silver = np.zeros((H, W), bool)
    for pts in ([(125, 215), (165, 190), (195, 225), (180, 265), (140, 300), (150, 350), (215, 350), (225, 400), (130, 400), (95, 432), (60, 410), (62, 355), (110, 300)],
                [(425, 90), (470, 105), (490, 150), (545, 140), (590, 220), (530, 200), (490, 238), (445, 225), (430, 180)],
                [(530, 405), (585, 380), (585, 430), (540, 490), (500, 525), (490, 490)],
                [(145, 595), (180, 585), (228, 625), (215, 645), (160, 630)]):
        silver |= poly(at(pts))
    for cx, cy, r in ((298, 355, 82), (400, 66, 40), (446, 550, 56)):
        silver |= abs(np.hypot(X - cx, Y - cy) - r) < 0.55 / k
    silver &= egg
    shadow = np.roll(silver, 1, 0) & egg & ~silver
    a.px[shadow, :3] = (a.px[shadow, :3] * 0.62).astype(np.uint8)
    a.flat(silver, ramp('#d4e6ea')[0])
    a.flat(silver & (X + 1.2 * Y > 900), ramp('#a8c2d0')[0])
    a.flat(edge(~egg) & egg & (X < 330) & (Y < 300) & (X + Y < 420), ramp('#ffffff')[0])
    a.flat(edge(egg), INK)


def hatchery():
    a = Art()
    # mangueiras
    for pts in ([(22, 52), (13, 49), (10, 36), (13, 20), (23, 8)], [(66, 52), (75, 49), (78, 36), (75, 20), (65, 8)]):
        hose = line(pts, 4)
        a.fill(hose, STEEL[:3], volume(hose, 1.2, 5))
    glass = poly([(24, 10), (64, 10), (64, 50), (24, 50)])
    a.fill(glass, ramp('#12355c', '#1b5a80', '#2a80a0', '#48a8b8'), 0.2 + (YY - 10) / 60, True)
    for r, c in ((18, '#3c98ac'), (15.5, '#5cb8c4')):
        a.flat(ellipse(44, 31, r, r * 1.2) & glass, ramp(c)[0])
    shine = poly([(26, 11), (29, 11), (29, 48), (26, 48)]) & (YY % 13 != 9)
    a.px[shine, :3] = (a.px[shine, :3] * 0.45 + np.array([232, 255, 252]) * 0.55).astype(np.uint8)
    dragon_egg(a)
    # bolhas e reflexos do vidro
    for x, y in ((32, 45), (32, 15), (60, 43), (60, 14), (57, 47)):
        a.flat((abs(XX - x) + abs(YY - y) <= 1) & (XX + YY != x + y), ramp('#b8f0ee')[0])
    # tampa e base
    top = poly([(28, 3), (60, 3), (67, 7), (67, 11), (21, 11), (21, 7)])
    a.fill(top, STEEL, 0.95 - (YY - 3) / 11)
    a.fill(poly([(38, 1), (50, 1), (50, 3), (38, 3)]), GOLD, np.where(XX < 44, 0.8, 0.5))
    base = poly([(23, 49), (65, 49), (70, 54), (70, 62), (18, 62), (18, 54)])
    a.fill(base, STEEL, 0.95 - (YY - 48) / 17)
    a.flat(poly([(33, 53), (55, 53), (55, 60), (33, 60)]), INK)
    a.flat(poly([(34, 54), (54, 54), (54, 59), (34, 59)]), BLUE[0])
    pulse = line([(35, 57), (39, 57), (41, 55), (43, 58), (45, 55), (47, 57), (53, 57)])
    a.flat(pulse, ramp('#7ee89a')[0])
    for x, c in ((24, '#ee5c4c'), (28, '#ffd23f'), (60, '#5fc46a'), (64, '#5ce0e6')):
        a.flat((abs(XX - x) <= 1) & (abs(YY - 57) <= 1), INK)
        a.flat((XX == x) & (abs(YY - 57) <= 1) | (YY == 57) & (abs(XX - x) <= 1), ramp(c)[0])
    return a


GLYPHS = {'X': ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'], 'P': ['###.', '#..#', '#..#', '###.', '#...', '#...', '#...']}


def sacrifice():
    a = Art()
    # cutelo inclinado
    def spin(points, angle=-0.62, cx=31, cy=32):
        c, s = np.cos(angle), np.sin(angle)
        k = 0.82
        return [(cx - 1 + k * ((x - cx) * c - (y - cy) * s), cy - 4 + k * ((x - cx) * s + (y - cy) * c)) for x, y in points]
    handle = poly(spin([(26, 47), (36, 47), (37, 70), (34, 73), (28, 73), (25, 70)], cy=30))
    a.fill(handle, WOOD, volume(handle, 2, 7))
    a.fill(poly(spin([(24, 43), (38, 43), (38, 48), (24, 48)], cy=30)), GOLD)
    blade = poly(spin([(16, 6), (20, 3), (39, 3), (39, 43), (20, 43), (16, 39)], cy=30))
    a.fill(blade, STEEL, np.full((H, W), 0.5))
    a.fill(blade & poly(spin([(16, 6), (20, 3), (22, 3), (22, 43), (20, 43), (16, 39)], cy=30)), STEEL, np.full((H, W), 0.99), outline=False)
    a.flat(blade & poly(spin([(35, 3), (39, 3), (39, 43), (35, 43)], cy=30)), STEEL[1])
    a.flat(blade & poly(spin([(24, 8), (26, 8), (33, 30), (31, 30)], cy=30)), STEEL[3])
    hole = poly(spin([(31, 7), (35, 7), (35, 11), (31, 11)], cy=30))
    a.flat(hole, INK)
    # medalha de XP
    cx, cy = 66, 34
    a.fill(ellipse(cx, cy, 18.5, 18.5), GOLD, np.clip(0.95 - ((XX - cx) + (YY - cy) + 26) / 62, 0, 0.99))
    a.flat(ellipse(cx, cy, 15.5, 15.5), INK)
    a.fill(ellipse(cx, cy, 14.5, 14.5), BLUE, np.clip(0.9 - ((XX - cx) + (YY - cy) + 20) / 50, 0, 0.8), outline=False)
    x0 = cx - 10
    for letter in 'XP':
        for y, row in enumerate(GLYPHS[letter]):
            for x, c in enumerate(row):
                if c == '#':
                    X, Y = x0 + x * 2, cy - 7 + y * 2
                    a.px[Y + 1:Y + 3, X + 1:X + 3] = (*INK, 255)
        for y, row in enumerate(GLYPHS[letter]):
            for x, c in enumerate(row):
                if c == '#':
                    X, Y = x0 + x * 2, cy - 7 + y * 2
                    a.px[Y:Y + 2, X:X + 2] = (*(GOLD[3] if y < 4 else GOLD[2]), 255)
        x0 += 12
    for x, y in ((46, 12), (84, 11), (85, 55)):
        a.flat(((XX == x) & (abs(YY - y) <= 2)) | ((YY == y) & (abs(XX - x) <= 2)), GOLD[3])
        a.flat((XX == x) & (YY == y), ramp('#ffffff')[0])
    return a


def bless():
    a = Art()
    P = lambda pts: poly([(x / 13.2 + 12, y / 13.2 + 3) for x, y in pts])
    mottled = smooth(rng.random((H, W)), 0.9)
    mottled = (mottled - mottled.mean()) / mottled.std()

    def stone(mask, r=3.0, depth=11.0, shift=0.0, moss=None):
        light = np.clip(volume(mask, r, depth) + shift + mottled * 0.055, 0, 0.99)
        a.fill(mask, STONE, light)
        if moss is not None:
            spots = mask & moss & (mottled > 0.1)
            a.fill(spots, MOSS, light * 0.95, outline=False)

    stone(P([(662, 12), (695, 38), (702, 210), (695, 270), (712, 330), (716, 430), (690, 400), (622, 285), (645, 140)]), 2, 7, -0.08, YY > 16)
    stone(P([(572, 590), (596, 600), (584, 705)]), 1.2, 4, -0.15)
    neck = P([(0, 800), (60, 745), (120, 725), (122, 640), (135, 540), (175, 420), (240, 330), (320, 270), (385, 246), (500, 245), (520, 400), (430, 425), (395, 425), (350, 465), (325, 530), (330, 620), (355, 680), (400, 725), (500, 800)])
    stone(neck, 4.5, 17)
    a.flat(P([(385, 330), (470, 380), (430, 425), (395, 425), (350, 465), (335, 500), (330, 440)]) & neck & (mottled > -0.6), STONE[1])
    stone(P([(435, 420), (490, 480), (478, 530), (450, 580), (432, 660), (413, 655), (416, 540)]), 1.8, 6, -0.04)
    head = P([(470, 243), (560, 256), (640, 300), (690, 350), (712, 430), (720, 510), (704, 600), (684, 648), (600, 620), (520, 567), (470, 520), (430, 450), (440, 380)])
    stone(head, 4.5, 15, 0.04)
    jaw = head & P([(430, 400), (520, 405), (590, 505), (640, 568), (710, 590), (690, 660), (590, 630), (430, 520)])
    a.fill(jaw, STONE[:4], np.clip(volume(head, 4, 13) - 0.12 + mottled * 0.05, 0, 0.99), outline=False)
    mouth = line([(x / 13.2 + 12, y / 13.2 + 3) for x, y in ((520, 412), (560, 455), (592, 510), (640, 566), (704, 584))])
    a.flat(mouth & head, INK)
    stone(P([(303, 48), (340, 80), (415, 125), (485, 240), (530, 330), (545, 405), (515, 408), (450, 378), (410, 300), (350, 150)]), 2, 8, 0.02, XX + YY > 56)
    return a


def chest():
    """Baú de madeira com cintas de ferro, traçado sobre uma referência de 512 x 512."""
    a = Art()
    at = lambda pts: poly([(x * 0.172 - 0.6, y * 0.172 - 15.6) for x, y in pts])
    seam = lambda x0, y0, x1, y1: line([(round(x0 * 0.172 - 0.6), round(y0 * 0.172 - 15.6)), (round(x1 * 0.172 - 0.6), round(y1 * 0.172 - 15.6))])
    grain = smooth(rng.random((H, W)), 0.8)
    grain = (grain - grain.mean()) / grain.std()
    wood = ramp('#4a2a22', '#744430', '#98623c', '#bc8450', '#dcac70')
    iron = ramp('#15121c', '#292533', '#474253', '#76707e')

    def face(pts, colors, tone, rough=0.09):
        mask = at(pts)
        a.fill(mask, colors, np.clip(tone + grain * rough, 0, 0.99), outline=False)
        return mask

    # frente, lado e pés
    front = face([(80, 215), (302, 310), (302, 412), (80, 320)], wood, 0.55)
    side = face([(302, 310), (441, 228), (441, 330), (302, 412)], wood, 0.36)
    for k in (26, 52, 78):
        a.flat(seam(80, 215 + k, 302, 310 + k) & front, wood[1])
        a.flat(seam(302, 310 + k, 441, 228 + k) & side, wood[0])
    for x in (80, 148, 208, 276):
        y = 215 + (x - 80) * 0.428
        face([(x, y), (x + 28, y + 12), (x + 28, y + 108), (x, y + 96)], iron, 0.42, 0.13)
        a.flat(seam(x + 4, y, x + 4, y + 94) & front, iron[2])
    face([(302, 310), (326, 296), (326, 398), (302, 412)], iron, 0.28, 0.12)
    face([(418, 242), (441, 228), (441, 330), (418, 344)], iron, 0.28, 0.12)
    face([(342, 318), (400, 284), (400, 298), (342, 332)], iron, 0.2, 0.1)
    face([(76, 306), (302, 402), (302, 446), (268, 432), (268, 416), (116, 352), (116, 358), (76, 341)], wood, 0.72)
    face([(302, 402), (443, 320), (443, 353), (412, 371), (412, 360), (334, 406), (334, 428), (302, 446)], wood, 0.46)
    a.flat(seam(76, 304, 302, 400), wood[0])
    a.flat(seam(302, 400, 443, 318), wood[0])
    # borda de madeira e tampa
    face([(70, 194), (302, 290), (302, 322), (70, 226)], wood, 0.76)
    face([(302, 290), (450, 204), (450, 236), (302, 322)], wood, 0.5)
    a.flat(seam(76, 228, 302, 324), wood[0])
    a.flat(seam(302, 324, 446, 238), wood[0])
    face([(74, 182), (302, 272), (302, 294), (74, 202)], iron, 0.38, 0.12)
    face([(302, 272), (446, 190), (446, 210), (302, 294)], iron, 0.22, 0.1)
    face([(220, 105), (446, 192), (302, 274), (74, 183)], iron, 0.55, 0.16)
    top = face([(221, 126), (404, 194), (300, 254), (118, 183)], wood, 0.82)
    for x, y in ((170, 154), (187, 146)):
        a.flat(seam(x, y, x + 184, y + 70) & top, wood[2])
    a.flat(seam(118, 183, 300, 254), wood[1])
    for x in (0, 68):
        face([(262 + x, 145 + x * 0.38), (288 + x, 155 + x * 0.38), (194 + x, 210 + x * 0.38), (168 + x, 200 + x * 0.38)], iron, 0.45, 0.14)
    # fecho
    lock = at([(168, 228), (202, 242), (202, 272), (168, 258)])
    a.fill(lock, STEEL[:4], np.where(YY + XX < 57, 0.8, 0.4))
    a.flat(edge(a.px[..., 3] > 0), INK)
    return a


def wardrobe():
    """Guarda-roupa aberto, com roupas no cabide."""
    a = Art()
    full = lambda tone: np.full((H, W), tone)
    dark = ramp('#1c1420', '#2c1e28', '#3e2a30')
    a.fill(poly([(23, 6), (65, 6), (65, 58), (23, 58)]), WOOD, full(0.55))
    a.fill(poly([(26, 11), (62, 11), (62, 52), (26, 52)]), dark, full(0.4))
    a.fill(poly([(20, 3), (68, 3), (66, 9), (22, 9)]), WOOD, full(0.85))
    a.fill(poly([(25, 53), (63, 53), (63, 57), (25, 57)]), WOOD, full(0.3))
    a.flat(line([(26, 15), (61, 15)]), STEEL[3])
    a.flat(line([(26, 16), (61, 16)]), STEEL[1])
    black, white = ramp('#14141e', '#2a2a38', '#44445a', '#66667c'), ramp('#8a96b4', '#c4cede', '#eef2f8', '#ffffff')
    clothes = [(31, ramp('#1a418c', '#2f6cc0', '#5ca0e8', '#9ccaf8'), None), (44, black, white), (57, ramp('#8a4a1e', '#c87c28', '#f0ac3c', '#ffe08a'), None)]
    for x, colors, apron in clothes:
        a.flat(line([(x, 14), (x, 19)]), STEEL[2])
        wide = 7 if apron is not None else 5
        a.fill(poly([(x - 5, 21), (x, 18), (x + 5, 21), (x + 4, 30), (x + wide, 46), (x - wide, 46), (x - 4, 30)]), colors)
        if apron is not None:
            a.fill(poly([(x - 2, 23), (x + 3, 23), (x + 4, 41), (x - 3, 41)]), apron, full(0.8))
            a.flat(line([(x - 6, 45), (x + 6, 45)]), apron[3])
            a.flat(ellipse(x, 21, 2.4, 1.4), (210, 70, 76))
    for s in (-1, 1):
        x0, x1 = 44 + s * 21, 44 + s * 37
        a.fill(poly([(x0, 7), (x1, 3), (x1, 62), (x0, 58)]), WOOD, full(0.62 if s < 0 else 0.4))
        for top, low in ((11, 30), (35, 54)):
            a.flat(edge(poly([(x0 + s * 3, top), (x1 - s * 3, top - 2), (x1 - s * 3, low + 1), (x0 + s * 3, low)])), WOOD[0])
        a.fill(ellipse(x1 - s * 3.4, 33, 1.7, 1.7), GOLD, full(0.8))
    a.flat(edge(a.px[..., 3] > 0), INK)
    return a


if __name__ == '__main__':
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for name, draw in dict(items=items, hatchery=hatchery, sacrifice=sacrifice, bless=bless, chest=chest, wardrobe=wardrobe).items():
        draw().save(out / f'{name}.png')
