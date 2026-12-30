"""Gera a arte das poções do Palidle (arte própria, sobre referências de poções verdes).

Uso: python scripts/palidle_potions.py src/idle/potions      (precisa de pillow e numpy)

Mesma técnica e ferramentas de palidle_bag.py. Cada poção é simétrica em volta de CX.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from palidle_bag import H, INK, W, XX, YY, Art, edge, ellipse, line, poly, ramp, volume

CX = 44
CROP = (CX - 20, 3, CX + 20, 61)  # 40 x 58
EMERALD = ramp('#04432f', '#066a45', '#0a9358', '#16bd6c', '#4be08f')
LIME = ramp('#0d4a1c', '#157a26', '#25a52c', '#58cc2e', '#b4ec3c')
GOLD = ramp('#4e2c12', '#875217', '#c08a24', '#ecc044', '#fff0a0')
BRONZE = ramp('#3e1f14', '#74401f', '#ac6a34', '#dca05c', '#ffdca0')
COPPER = ramp('#4a2016', '#7e3c22', '#b46236', '#e09a5e')
GLASS = ramp('#3e4a50', '#6e7e82', '#a2b2b2', '#d2dedc', '#ffffff')
AMBER = ramp('#6a2c08', '#a8540c', '#dc8a14', '#f8bc30', '#ffec84')
PEWTER = ramp('#2c2a2c', '#56524c', '#8c867a', '#c0baa8', '#f0ecdc')
GEM = ramp('#1a7c9c', '#46c8e0', '#c8fbff')


def sym(*points):
    """Contorno simétrico: pares (meia largura, y), de cima para baixo."""
    return poly([(CX + w, y) for w, y in points] + [(CX - w, y) for w, y in reversed(points)])


def at(x0, x1, y0, y1):
    return (XX >= CX + x0) & (XX <= CX + x1) & (YY >= y0) & (YY <= y1)


def dots(a, points, color, mask=None):
    for x, y in points:
        if mask is None or mask[y, CX + x]:
            a.px[y, CX + x] = (*color, 255)


def shade(mask, lift=0.0):
    """Luz de vidro cheio: borda escura, clarão embaixo à direita."""
    light = volume(mask, 3.2, 9)
    glow = np.clip(1 - np.hypot((XX - CX - 4) / 11, (YY - 48) / 11), 0, 1) * 0.35
    return np.clip(light * 0.82 + glow + lift, 0, 0.99)


def royal_neck(a, y=4):
    """Tampa pontuda, anel de vidro e gargalo dourado com duas gemas: poções 1 e 3."""
    a.fill(sym((4.5, y + 7), (5.5, y + 9), (5.5, y + 12), (4.5, y + 13)), EMERALD)
    a.fill(sym((0.6, y), (1.6, y + 2), (1.2, y + 4), (3, y + 5), (6, y + 7), (6.4, y + 9), (0, y + 9)), GOLD)
    neck = sym((4.6, y + 13), (4.6, y + 25), (6.5, y + 28), (0, y + 28))
    a.fill(neck, GOLD)
    for r in (15, 19, 23):
        a.flat(at(-5, 5, y + r, y + r) & neck, GOLD[1])
    clip = poly([(CX - 7, y + 12), (CX - 5, y + 11), (CX - 5, y + 21), (CX - 7, y + 22)])
    a.fill(clip, EMERALD[:3])
    for r in (17, 22):
        gem = ellipse(CX, y + r, 1.7, 1.7)
        a.fill(gem, GEM, np.where(XX + YY < CX + y + r, 0.99, 0.4), outline=False)
        a.flat(edge(gem), GOLD[0])


def collar(a, body, y0, y1):
    """Faixa dourada no ombro, com triângulos vazados mostrando o líquido."""
    band = body & (YY >= y0) & (YY <= y1)
    teeth = band & (YY > y1 - 3) & ((XX - CX) % 6 >= 3 - (y1 - YY)) & ((XX - CX) % 6 <= 3 + (y1 - YY))
    band = (body & (YY >= y0) & (YY <= y1 - 3)) | teeth
    a.fill(band, GOLD, volume(body, 3, 8), outline=False)
    for x in (-9, -3, 3, 9):
        hole = poly([(CX + x - 1.6, y1 - 4), (CX + x + 2.6, y1 - 4), (CX + x + 0.5, y1 - 7)]) & band
        a.flat(hole, EMERALD[1])
    a.flat(edge(band) & body & (YY > y0), EMERALD[0])


def amphora():
    a = Art()
    a.fill(sym((5, 55), (8, 56), (8, 58), (6, 59)), COPPER)
    body = sym((6, 28), (10, 30), (13.5, 34), (14, 38), (12.5, 45), (9, 51), (6, 56))
    a.fill(body, EMERALD, shade(body))
    a.flat(line([(CX - 11, 41), (CX - 9, 46), (CX - 7, 50)]) & body, EMERALD[4])
    a.flat(line([(CX + 11, 41), (CX + 9, 47)]) & body, EMERALD[4])
    dots(a, [(-3, 44), (2, 47), (5, 43), (-1, 50), (-6, 42)], EMERALD[4])
    royal_neck(a, 3)
    collar(a, body, 28, 37)
    return a


def flask():
    a = Art()
    a.fill(sym((3.5, 52), (4.5, 54), (9.5, 56), (10, 58), (8, 59)), GLASS)
    glass = sym((4.5, 15), (4.5, 24), (7, 28), (12, 33), (15.5, 39), (15.5, 45), (12, 50), (6, 54))
    a.fill(glass, GLASS, volume(glass, 3, 8))
    inner = sym((3, 23), (5.5, 28), (10.5, 33.5), (14, 39.5), (14, 44.5), (11, 49), (5, 52.5))
    light = np.clip(shade(inner) * 0.7 + (YY - 30) / 60, 0, 0.99)
    a.fill(inner, LIME, light, outline=False)
    a.flat(at(-3, 2, 23, 23), LIME[4])
    dots(a, [(-2, 34), (3, 37), (-5, 39), (1, 41), (6, 42), (-3, 44), (4, 46), (0, 48), (-7, 43), (2, 31), (8, 39)], ramp('#e8ff8c')[0], inner)
    dots(a, [(4, 37), (1, 42), (-3, 45), (5, 46)], LIME[4], inner)
    a.flat(line([(CX - 11, 39), (CX - 11, 44)]) & inner, ramp('#f0ffd0')[0])
    a.flat(line([(CX - 10, 36), (CX - 8, 34)]) & inner, ramp('#f0ffd0')[0])
    a.fill(sym((7, 13), (7.5, 14), (7.5, 16), (6, 17)), GLASS)
    a.fill(ellipse(CX - 0.5, 10, 4, 3.6), GLASS[:4])
    petals = poly([(CX - 8, 9), (CX - 5, 5), (CX - 1, 4), (CX + 4, 5), (CX + 8, 9), (CX + 4, 8), (CX + 2, 10), (CX, 8), (CX - 3, 10), (CX - 4, 8)])
    a.fill(petals, GOLD)
    a.fill(ellipse(CX - 0.5, 4.4, 1.6, 1.4), GOLD[1:])
    return a


def lotus():
    a = Art()
    body = sym((6, 28), (9, 32), (14, 41), (16, 48), (14, 54), (8, 57))
    a.fill(body, EMERALD, shade(body))
    a.flat(line([(CX - 8, 38), (CX - 11, 45)]) & body, EMERALD[4])
    dots(a, [(-2, 41), (3, 44), (-5, 45), (6, 40), (1, 48), (-1, 38), (8, 46)], EMERALD[4])
    a.fill(sym((8, 56), (9, 58), (6, 60)), GOLD[:3])
    for s in (-1, 1):
        a.fill(poly([(CX + s * w, y) for w, y in ((19, 41), (18.5, 50), (14, 57), (6, 58.5), (11, 52), (15, 47))]), GOLD)
    for s in (-1, 1):
        a.fill(poly([(CX + s * w, y) for w, y in ((11, 45), (13, 51), (9, 58), (1, 59), (3, 53))]), GOLD)
    a.fill(poly([(CX, 47), (CX + 5, 53), (CX + 3, 59), (CX - 3, 59), (CX - 5, 53)]), GOLD)
    a.flat(line([(CX, 50), (CX, 57)]), GOLD[1])
    royal_neck(a, 3)
    collar(a, body, 28, 37)
    return a


def crown():
    a = Art()
    a.fill(sym((9, 55), (11, 57), (10, 59)), BRONZE[:4])
    glass = sym((7, 24), (12, 28), (17, 34), (18.5, 41), (17, 49), (12, 55), (9, 57))
    a.fill(glass, ramp('#14282a', '#22423c', '#3a6656', '#7eae98'), volume(glass, 3, 8))
    inner = ellipse(CX - 0.5, 42, 16.5, 14.2) & (YY >= 35)
    a.fill(inner, LIME, np.clip(shade(inner), 0, 0.99), outline=False)
    a.flat(inner & (YY == 35), LIME[4])
    dots(a, [(-2, 42), (3, 44), (-5, 46), (1, 48), (6, 41), (-8, 42), (5, 49), (-3, 51), (9, 46), (0, 45), (2, 39)], ramp('#eaff8c')[0], inner)
    dots(a, [(4, 44), (-4, 46), (1, 49), (7, 41)], LIME[4], inner)
    a.flat(line([(CX - 15, 37), (CX - 15, 45)]) & glass, ramp('#dcffd8')[0])
    a.flat(line([(CX - 14, 47), (CX - 12, 50)]) & inner, LIME[4])
    a.flat(line([(CX + 15, 38), (CX + 15, 46)]) & glass, LIME[4])
    a.fill(sym((5, 15), (4.6, 23), (7, 26), (0, 26)), BRONZE)
    a.flat(at(-5, 4, 19, 19), BRONZE[0])
    a.fill(sym((6.5, 13), (7, 15), (5.5, 17)), BRONZE)
    # chifres
    horn = [(1, 12), (6, 10), (9.5, 6), (8.5, 2.6), (6.5, 6.5), (3, 8.4), (0, 8.6)]
    a.fill(poly([(CX + w, y) for w, y in horn] + [(CX - w, y) for w, y in reversed(horn)]) | ellipse(CX - 0.5, 11, 3, 2.6), BRONZE)
    # gola com pontas e coração
    for s in (-1, 1):
        a.fill(poly([(CX + s * w, y) for w, y in ((6, 23), (11, 25), (18, 33), (14, 33), (13, 37), (9, 32), (6, 32))]), BRONZE)
        a.flat(line([(CX + s * 8, 27), (CX + s * 13, 31)]), BRONZE[0])
    heart = poly([(CX, 25), (CX + 4, 23.5), (CX + 7, 27), (CX + 5.5, 32), (CX, 40), (CX - 5.5, 32), (CX - 7, 27), (CX - 4, 23.5)])
    a.fill(heart, BRONZE)
    core = poly([(CX, 28), (CX + 3, 27.5), (CX + 3.5, 30), (CX, 35), (CX - 3.5, 30), (CX - 3, 27.5)])
    a.flat(core, BRONZE[1])
    a.flat(ellipse(CX - 0.5, 30, 1.3, 1.3), BRONZE[4])
    return a


def tilt(x, y, angle=0.42):
    """Um ponto da garrafa em pé, já com ela tombada para a direita em volta do bojo."""
    c, s = np.cos(angle), np.sin(angle)
    dx, dy = x * 0.93, (y - 40) * 0.93
    return CX - 4 + dx * c - dy * s, 41 + dx * s + dy * c


def sins():
    """Poção dos pecados: garrafa tombada, líquido âmbar com brilhos e tampa com uma flor dourada."""
    a = Art()
    lean = lambda *points: poly([tilt(w, y) for w, y in points] + [tilt(-w, y) for w, y in reversed(points)])
    path = lambda *points: line([tilt(x, y) for x, y in points])
    a.fill(lean((3.5, 50), (4, 52), (8, 54), (8.5, 57), (6, 58)), GLASS)
    glass = lean((4, 12), (4, 22), (6, 27), (11, 33), (13.5, 39), (13, 45), (9.5, 50), (4, 52))
    a.fill(glass, GLASS, volume(glass, 3, 8))
    # O líquido fica nivelado, mesmo com a garrafa tombada.
    inner = lean((2.4, 12), (2.6, 22), (4.6, 27.5), (9.4, 33.6), (11.8, 39.4), (11.4, 44.4), (8.4, 48.6), (3, 50.4)) & (YY >= 23)
    glow = np.clip(1 - np.hypot((XX - CX + 3) / 10, (YY - 40) / 9), 0, 1) * 0.5
    a.fill(inner, AMBER, np.clip(volume(inner, 3, 8) * 0.68 + glow, 0, 0.99), outline=False)
    a.flat(inner & (YY == 23), AMBER[4])
    a.flat(path((-9.5, 37), (-8, 33.5), (-4.5, 29)) & inner, AMBER[4])
    a.flat(path((-10.5, 40), (-10, 43)) & inner, AMBER[4])
    dots(a, [(-6, 38), (-1, 36), (-3, 41), (2, 40), (-8, 43), (0, 44), (4, 36), (1, 32), (-4, 46), (5, 42)], AMBER[4], inner)
    dots(a, [(-2, 38), (-5, 42), (2, 43)], ramp('#fffbe0')[0], inner)
    a.fill(lean((6, 9.5), (6.5, 11), (6, 13), (4, 13.5)), PEWTER)
    x, y = tilt(0, 6)
    a.fill(ellipse(x, y, 4, 3.8), PEWTER)
    petals = poly([tilt(*p) for p in ((-8, 6), (-6, 2.5), (-1.5, 1), (1.5, 1), (6, 2.5), (8, 6), (4.6, 4.6), (2.2, 7), (0, 4.6), (-2.2, 7), (-4.6, 4.6))])
    a.fill(petals, GOLD)
    x, y = tilt(0, 0.6)
    a.fill(ellipse(x, y, 1.7, 1.5), GOLD[1:])
    return a


# Da mais fraca para a mais forte, com o mesmo id do jogo. A dos pecados não cura: tira um debuff.
POTIONS = {'small': amphora, 'medium': flask, 'large': lotus, 'full': crown, 'sin': sins}

if __name__ == '__main__':
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for name, draw in POTIONS.items():
        Image.fromarray(draw().px).crop(CROP).save(out / f'{name}.png', optimize=True)
