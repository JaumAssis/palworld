"""Gera o mapa da base do Palidle, com a bancada de medicina, o baú do depósito, o armário de recursos (arte própria, sobre uma
referência), a bancada de criação e a incubadora (as duas reduzidas de todos/base/).

Uso: python scripts/palidle_base.py src/idle/map      (precisa de pillow e numpy)

Usa as peças de palidle_map.py em um mapa menor: um pátio de terra cercado de mata.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance

import palidle_bag as bag
import palidle_map as pm
from palidle_items import ROOT, shrink
from palidle_bag import H as AH, W as AW, Art, chest, ellipse, line, poly, ramp

# Iguais ao BASE de engine.js.
SIZE = (1200, 800)
YARD = (250, 190, 640, 440)
BENCH = (640, 330)
CHEST = (490, 315)
CABINET = (790, 315)
CRAFTER = (578, 505)
INCUBATOR = (338, 258)
CHEST_FOOT = [(31, -1), (-7, 17), (-31, 1), (7, -17)]  # cantos do pé, a partir do centro dele
CABINET_FOOT = [(-27, -7), (6, 8), (27, -6), (-6, -21)]
CRAFTER_FOOT = [(-48, -11), (25, 26), (48, 11), (-25, -26)]
INCUBATOR_FOOT = [(54, -1), (-27, 27), (-54, 1), (27, -27)]

WOOD = ramp('#2c1c1e', '#4a2f2a', '#6b4636', '#8a5f44', '#a87a56')
GREEN = ramp('#0c5a34', '#17a24a', '#4ce070', '#c4ffc0')
BLUE = ramp('#0e3f7c', '#1f7cd0', '#54baf4', '#d0f2ff')
PINK = ramp('#8c1c6c', '#d63aa8', '#ff7ad4', '#ffd0f0')
BONE = ramp('#8a7c72', '#c4b6a4', '#ece2d0', '#fffbf0')
HERB = ramp('#2c4a24', '#4c7a30', '#7ca844', '#c4d870')
BOOK = ramp('#12301f', '#1f5034', '#2f7048')
CORK = ramp('#7c5230', '#b07c48', '#d8a86c')
PLATE = ramp('#14141c', '#22242e', '#363a46', '#525866', '#7c8492')
PAINT = ramp('#7a3c1c', '#b8611c', '#e88a1c', '#ffae24', '#ffd060')
WORN = ramp('#8a4c34', '#bc7448', '#dc9a68', '#f0b888')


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


def cabinet(rng, theme):
    """Armário de metal alto, de duas portas e tampo laranja, virado para a esquerda. Traçado sobre uma referência."""
    size = bag.W, bag.H
    bag.W, bag.H = 72, 104  # mais alto que a tela dos outros objetos
    bag.YY, bag.XX = np.mgrid[0:bag.H, 0:bag.W]
    try:
        return pm.crop(draw_cabinet(), 86)
    finally:
        bag.W, bag.H = size
        bag.YY, bag.XX = np.mgrid[0:bag.H, 0:bag.W]


def draw_cabinet():
    a = Art()
    put = lambda x, y: ((x - 340) * 0.146 + 36, (y - 64) * 0.146 + 8)
    grain = bag.smooth(bag.rng.random((bag.H, bag.W)), 0.8)
    grain = (grain - grain.mean()) / grain.std()

    def face(pts, colors, tone, rough=0.08):
        mask = poly([put(*p) for p in pts])
        a.fill(mask, colors, np.clip(tone + grain * rough, 0, 0.99), outline=False)
        return mask

    def seam(*pts):
        return line([tuple(round(v) for v in put(*p)) for p in pts])

    # rodapé, corpo e lateral com a faixa laranja
    face([(153, 524), (382, 618), (382, 648), (153, 546)], PAINT, 0.42, 0.14)
    face([(382, 618), (526, 536), (526, 556), (382, 648)], PLATE, 0.62, 0.12)
    a.flat(seam((388, 640), (522, 556)), PAINT[1])
    face([(160, 508), (382, 600), (382, 620), (153, 526)], PLATE, 0.72)
    face([(382, 600), (518, 520), (526, 538), (382, 620)], PLATE, 0.52)
    front = face([(166, 160), (382, 250), (382, 606), (166, 516)], PLATE, 0.6)
    side = face([(382, 250), (514, 176), (514, 528), (382, 606)], PLATE, 0.26)
    stripe = face([(418, 226), (474, 196), (474, 552), (418, 584)], WORN, 0.62, 0.12)
    a.flat(seam((474, 196), (474, 552)) & side, PAINT[3])
    a.flat(seam((418, 226), (418, 584)) & side, PAINT[1])
    a.flat(seam((418, 408), (474, 376)) & stripe, WORN[0])
    # portas: três painéis fundos em cada, com as travessas em diagonal
    for pts in (
        [(188, 184), (260, 214), (260, 292), (188, 286)],
        [(188, 320), (260, 322), (260, 440), (188, 386)],
        [(188, 424), (260, 476), (260, 544), (188, 512)],
        [(292, 228), (366, 260), (366, 366), (292, 302)],
        [(292, 338), (366, 400), (366, 456), (292, 446)],
        [(292, 482), (366, 494), (366, 588), (292, 558)],
    ):
        panel = face(pts, PLATE, 0.32, 0.1) & front
        a.flat(seam(pts[0], pts[1]) & panel, PLATE[0])
        a.flat(seam(pts[0], pts[3]) & panel, PLATE[0])
        a.flat(seam(pts[3], pts[2]) & front, PLATE[4])
    a.flat(seam((276, 208), (276, 560)) & front, PLATE[0])
    a.flat(seam((268, 204), (268, 556)) & front, PLATE[3])
    a.flat(seam((274, 366), (274, 404)), PLATE[4])
    a.flat(seam((382, 256), (382, 606)), PLATE[3])
    a.flat(seam((170, 166), (170, 514)) & front, PLATE[3])
    for x, y in ((174, 256), (177, 430), (376, 336), (376, 514)):  # dobradiças
        px, py = (round(v) for v in put(x, y))
        a.px[py - 1:py + 2, px - 1:px + 1] = (*PAINT[3], 255)
        a.px[py + 1, px - 1:px + 1] = (*PAINT[1], 255)
    # tampo
    face([(154, 150), (382, 246), (382, 264), (162, 170)], PLATE, 0.3)
    face([(382, 246), (524, 160), (516, 182), (382, 264)], PLATE, 0.2)
    face([(148, 138), (383, 236), (383, 252), (148, 154)], PAINT, 0.36, 0.12)
    face([(383, 236), (529, 148), (529, 164), (383, 252)], PLATE, 0.45)
    top = face([(297, 64), (529, 148), (383, 238), (148, 138)], PAINT, 0.7, 0.05)
    rust = bag.smooth(top, 3.4) + bag.smooth(bag.rng.random((bag.H, bag.W)), 2.2) * 0.5  # gasto nas beiradas
    a.fill(top & (rust < 0.92), WORN, np.clip(0.55 + grain * 0.14, 0, 0.99), outline=False)
    a.flat(seam((148, 138), (383, 236), (529, 148)), PAINT[4])
    for x, y in ((298, 92), (208, 134), (468, 152), (378, 200)):  # parafusos
        px, py = (round(v) for v in put(x, y))
        a.px[py, px - 1:px + 2] = (*PAINT[0], 255)
        a.px[py - 1, px] = (*PAINT[4], 255)
    solid = a.px[..., 3] > 0
    a.flat(bag.edge(solid), np.array(bag.INK, np.uint8))
    return a.px


def crafter(rng, theme):
    """A bancada de criação, com a âncora no centro do pé."""
    px = np.asarray(shrink(ROOT / 'todos/base/bancada_criacao.png', 116, 26))
    return px, (63, 70)


def incubator(rng, theme):
    """A incubadora, do mesmo jeito, espelhada para o vidro ficar virado para a direita. Escurecida antes, porque shrink clareia e o branco perderia os detalhes."""
    art = ImageEnhance.Brightness(Image.open(ROOT / 'todos/base/incubadora.png')).enhance(0.84)
    px = np.asarray(shrink(art, 112, 30))[:, ::-1]
    return px, (px.shape[1] - 1 - 57, 78)


def foot_shadow(ground, center, foot, dx, dy):
    """Baú e armário estão em diagonal: a sombra segue o pé deles, deslocada em (dx, dy), e não uma oval."""
    im = Image.new('L', SIZE)
    corners = [(center[0] + dx + x * 1.12, center[1] + dy + y * 1.12) for x, y in foot]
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
    items = [('bench', *BENCH), ('chest', *CHEST), ('cabinet', *CABINET), ('crafter', *CRAFTER), ('incubator', *INCUBATOR)]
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
    pm.MAKERS['chest'], pm.SHADOW['chest'] = (chest_prop, 1), (CHEST, CHEST_FOOT, 6, 1)
    pm.MAKERS['cabinet'], pm.SHADOW['cabinet'] = (cabinet, 1), (CABINET, CABINET_FOOT, -1, 5)  # para a frente, encostada no rodapé
    pm.MAKERS['crafter'], pm.SHADOW['crafter'] = (crafter, 1), (CRAFTER, CRAFTER_FOOT, 2, 3)
    pm.MAKERS['incubator'], pm.SHADOW['incubator'] = (incubator, 1), (INCUBATOR, INCUBATOR_FOOT, 2, 3)
    oval = pm.shade
    pm.shade = lambda ground, x, y, *size: foot_shadow(ground, *size) if size[0] in (CHEST, CABINET, CRAFTER, INCUBATOR) else oval(ground, x, y, *size)
    pm.THEMES['base'] = {**pm.THEMES['meadow'], 'seed': 29, 'mix': dict(round=1, pine=1, bush=1, rock=1, stump=1, bench=1, chest=1, cabinet=1, crafter=1, incubator=1)}
    index = target / 'maps.json'
    data = json.loads(index.read_text())
    data['base'] = pm.build('base', target)
    index.write_text(json.dumps(data, separators=(',', ':')))
