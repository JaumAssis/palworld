"""Gera a arte das Masmorras: caverna, mina ilegal e caverna com coisas estranhas crescendo.
Mesmo estilo e mesmas funções de palidle_map.py; aqui só há cores e objetos novos.

Uso: python -B scripts/palidle_dungeons.py src/idle/map [cenário ...]      (precisa de pillow e numpy)
"""
import json
import math
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

import palidle_biomes as biomes
import palidle_map as base
from palidle_map import BARK, canvas, crop, outline, put, ramp

CAVE_STONE = ramp('#26283c', '#3c4058', '#565c76', '#787f98', '#a4aabc')
MINE_STONE = ramp('#2c2028', '#48343a', '#66494a', '#8a6658', '#b08c74')
ODD_STONE = ramp('#241c3a', '#392c56', '#524074', '#735c96', '#a08abc')
STEEL = ramp('#2c3040', '#4c5468', '#7a8498', '#b4bccc')
RUST = ramp('#4c2024', '#803828', '#b4582c', '#e08c44')

base.THEMES.update({
    'cave': dict(
        seed=307, grass=ramp('#2c3044', '#3a3f56', '#474d65', '#5e657e'), dirt=ramp('#1f4a5c', '#2c6a7c', '#3c8898', '#74c0c4'),
        leaf=[ramp('#1c3440', '#28504c', '#3c7058', '#649464', '#a0c07c')] * 2,
        pine=CAVE_STONE, stone=CAVE_STONE, moss=True, crystal=ramp('#28508c', '#3c80bc', '#64b4e0', '#acE4f4', '#ffffff'),
        flowers=[('#7fd4e8', '#fffbf0')], tufts=900, tall=0, beds=4,
        mix=dict(spire=7, rock=7, crystal=3, shroom=1), border=('spire',), foot=['rock'], inner=120, paths=2),
    'mine': dict(
        seed=331, grass=ramp('#4a3836', '#5c4642', '#6c544c', '#87695a'), dirt=ramp('#3a2a2c', '#7a5844', '#94704e', '#b08c60'),
        leaf=[ramp('#4c4430', '#70643c', '#988848', '#bcac5c', '#dcd080')] * 2,
        pine=MINE_STONE, stone=MINE_STONE, moss=False,
        flowers=[('#e8b444', '#fff0a0')], tufts=400, tall=0, beds=0,
        mix=dict(spire=4, rock=5, ore=5, frame=3, cart=3, crate=4, lamp=3), border=('spire',), foot=['rock', 'crate'], inner=130, paths=5),
    'growth': dict(
        seed=353, grass=ramp('#2e2444', '#3e3058', '#4c3c69', '#655088'), dirt=ramp('#1c4038', '#2c6450', '#3c8460', '#78bc78'),
        leaf=[ramp('#4c1444', '#80206c', '#b8388c', '#e868a4', '#ffacc8')] * 2,
        pine=ODD_STONE, stone=ODD_STONE, moss=False, veins=ramp('#6c1c58', '#a82c78', '#ec5c9c'),
        flowers=[('#8cf0b4', '#fffbf0'), ('#ff8cc0', '#fff0a0')], tufts=2600, tall=6, beds=34,
        mix=dict(spire=3, glow=7, tendril=6, pod=5, rock=2), border=('spire', 'glow'), foot=['pod', 'tendril'], inner=170, paths=3),
})


def spire(rng, theme):
    """Coluna de pedra pontuda, em facetas. Lado a lado, na borda, fecha a parede da caverna."""
    img = canvas(120, 150)
    c = theme['stone']
    yy, xx = np.mgrid[0:150, 0:120]
    for cx, tall, r in ((38, 58 + int(rng.integers(20)), 20), (84, 48 + int(rng.integers(22)), 19), (60, 92 + int(rng.integers(26)), 27)):
        part = canvas(120, 150)
        up = 136 - yy
        lean = rng.random() * 0.12 - 0.06
        half = r * np.clip(1 - up / tall, 0, 1) ** 0.62
        u = (xx - cx - lean * up) / np.maximum(half, 0.5)
        ridge = 0.12 * np.sin(up * 0.16 + cx)
        inside = (up >= 0) & (up <= tall) & (np.abs(u) <= 1)
        tone = np.where(u < -0.55 + ridge, 3, np.where(u < -0.05 + ridge, 2, np.where(u < 0.55 - ridge, 1, 0)))
        tone = tone - ((up + (xx // 3) * 5) % 23 == 0) + ((np.abs(u + 0.55 - ridge) < 0.07) & (up > 10))
        put(part, inside, c[np.clip(tone, 0, 4)])
        outline(part)
        solid = part[..., 3] > 0
        img[solid] = part[solid]
    return crop(img, 135)


def box(img, x0, x1, y0, y1, colors, light=True):
    for y in range(y0, y1):
        for x in range(x0, x1):
            tone = 2 if y < y0 + 3 and light else 1 if (x - x0) / (x1 - x0) < 0.7 else 0
            img[y, x] = (*colors[min(len(colors) - 1, tone + (1 if light else 0))], 255)


def ore(rng, theme):
    """Pedra com veio de minério: ouro, cobre ou azul."""
    img, foot = biomes.base.rock(rng, {**theme, 'moss': False})
    glint = [ramp('#a86c1c', '#f2c63c', '#fff0a0'), ramp('#7c3420', '#e07c3c', '#ffc890'), ramp('#24609c', '#4fc3f7', '#d6f8ff')][rng.integers(3)]
    img = img.copy()
    h, w = img.shape[:2]
    for _ in range(9):
        x, y = int(rng.integers(5, max(6, w - 7))), int(rng.integers(4, max(5, h - 6)))
        if img[y:y + 4, x:x + 4, 3].all() and (img[y:y + 4, x:x + 4, :3].sum(2) > 80).all():
            for dy, row in enumerate(('.lm.', 'lmmd', 'mmdd', '.dd.')):
                for dx, ch in enumerate(row):
                    if ch != '.':
                        img[y + dy, x + dx, :3] = glint['dml'.index(ch)]
    return img, foot


def frame(rng, theme):
    """Escora de madeira que segura o teto."""
    img = canvas(110, 96)
    for x0 in (16, 82):
        for y in range(18, 84):
            for x in range(x0, x0 + 11):
                u = (x - x0) / 10
                img[y, x] = (*BARK[max(0, (3 if u < 0.2 else 2 if u < 0.6 else 1) - ((x * 5 + y // 6) % 7 == 0))], 255)
    for y in range(10, 23):
        for x in range(8, 102):
            img[y, x] = (*BARK[max(0, (3 if y < 13 else 2 if y < 18 else 1) - ((y * 5 + x // 9) % 8 == 0))], 255)
    for side in (0, 1):  # mãos-francesas
        for k in range(15):
            for t in range(6):
                x = 27 + k if side == 0 else 81 - k
                y = 38 - k + t
                img[y, x] = (*BARK[2 if t < 2 else 1], 255)
    for x, y in ((21, 16), (87, 16), (21, 78), (87, 78)):
        img[y:y + 2, x:x + 2, :3] = STEEL[3]
    return crop(outline(img), 82)


def cart(rng, theme):
    """Vagonete cheio de minério, sobre um pedaço de trilho."""
    img = canvas(90, 74)
    for x in range(8, 82):
        img[62:64, x] = (*STEEL[2 if x % 9 else 1], 255)
        if x % 14 < 5:
            img[60:67, x] = (*BARK[1 if x % 14 else 2], 255)
    yy, xx = np.mgrid[0:74, 0:90]
    load = ramp('#a86c1c', '#d89c2c', '#f2c63c', '#fff0a0') if rng.random() < 0.5 else ramp('#26283c', '#3c4058', '#565c76', '#787f98')
    for cx, cy, r in ((32, 28, 9), (57, 28, 9), (45, 23, 11), (24, 31, 6), (66, 31, 6)):
        d = np.hypot(xx - cx, yy - cy)
        put(img, d < r, load[np.clip(((cx - xx) + (cy - yy)) / r * 1.1 + 1.6, 0, 3).astype(int)])
    for y in range(30, 56):
        inset = (y - 30) // 4
        for x in range(15 + inset, 75 - inset):
            u = (x - 15) / 60
            tone = 3 if y < 33 else 2 if u < 0.25 else 1 if u < 0.75 else 0
            img[y, x] = (*(STEEL if y < 34 or (x - 15) % 20 < 2 else RUST)[tone], 255)
    for cx in (31, 59):
        d = np.hypot(xx - cx, yy - 57)
        put(img, d < 7, STEEL[0])
        put(img, d < 5, STEEL[2])
        put(img, d < 2, STEEL[0])
    return crop(outline(img), 63)


def crate(rng, theme):
    """Caixas empilhadas; algumas com o aviso vermelho de quem não deveria estar ali."""
    img = canvas(70, 70)
    places = [(8, 34, 34, 60), (36, 60, 36, 60)] + ([(20, 44, 12, 36)] if rng.random() < 0.6 else [])
    for n, (x0, x1, y0, y1) in enumerate(places):
        part = canvas(70, 70)
        for y in range(y0, y1):
            for x in range(x0, x1):
                rim = x < x0 + 3 or x >= x1 - 3 or y < y0 + 3 or y >= y1 - 3
                slash = abs((x - x0) - (y - y0)) < 2
                tone = 3 if rim and (x < x0 + 3 or y < y0 + 3) else 2 if rim or slash else 1 if (y - y0) % 6 else 0
                part[y, x] = (*BARK[tone], 255)
        if n == len(places) - 1 and rng.random() < 0.6:
            cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
            part[cy - 5:cy + 5, cx - 5:cx + 5, :3] = (196, 44, 40)
            for k in range(-3, 4):
                part[cy + k, cx + k, :3] = part[cy + k, cx - k, :3] = (255, 240, 220)
        outline(part)
        solid = part[..., 3] > 0
        img[solid] = part[solid]
    return crop(img, 59)


def lamp(rng, theme):
    """Lampião aceso num poste."""
    img = canvas(44, 80)
    for y in range(12, 70):
        for x in range(12, 17):
            img[y, x] = (*BARK[3 - (x - 12) // 2], 255)
    for x in range(12, 32):
        img[12:16, x] = (*BARK[2], 255)
    img[16:20, 28:30] = (*STEEL[2], 255)
    box(img, 23, 35, 20, 23, STEEL)
    img[23:35, 24:34] = (244, 168, 52, 255)
    img[25:34, 26:32] = (255, 226, 120, 255)
    img[27:32, 28:30] = (255, 251, 232, 255)
    box(img, 23, 35, 35, 38, STEEL)
    return crop(outline(img), 68)


def glow(rng, theme):
    """Cogumelo gigante que brilha."""
    img = canvas(120, 140)
    yy, xx = np.mgrid[0:140, 0:120]
    cap = [ramp('#144c5c', '#1c8484', '#3cc4a4', '#8cf0b4', '#e8ffd8'), ramp('#5c1450', '#a02878', '#e0509c', '#ff8cc0', '#ffdcec'), ramp('#2c2478', '#4c44b8', '#7c78ec', '#b0b4ff', '#eceCff')][rng.integers(3)]
    stem = ramp('#54487c', '#8878a8', '#c0b0cc', '#ece0ec')
    grown = [(34, 124, 15), (90, 122, 13), (62, 128, 27 + int(rng.integers(8)))]
    for cx, foot, r in grown:
        part = canvas(120, 140)
        top = foot - int(r * 2.1)
        sway = np.sin((yy - top) * 0.05) * r * 0.12
        s = (np.abs(xx - cx - sway) < r * 0.24 + 3 * np.clip((yy - foot + 10) / 10, 0, 1)) & (yy >= top) & (yy <= foot)
        put(part, s, stem[np.where(xx < cx - r * 0.08, 3, np.where(xx < cx + r * 0.1, 2, 1))])
        u, v = (xx - cx) / r, (yy - top) / (r * 0.78)
        under = (np.hypot(u, v * 2.6 - 0.75) < 0.94) & (v > 0.1)
        put(part, under, cap[np.where((xx - cx) % 5 < 2, 0, 1)])
        c = (u * u + v * v < 1) & (v < 0.24 + 0.05 * np.cos(u * 9))
        put(part, c, cap[np.clip(np.round(1.9 - u * 0.9 - v * 1.5), 0, 3).astype(int)])
        for a, b, k in ((-0.5, -0.25, 0.12), (0.18, -0.6, 0.13), (0.5, -0.12, 0.1), (-0.08, -0.15, 0.09), (-0.3, -0.68, 0.08)):
            put(part, c & (np.hypot(u - a, (v - b) * 0.8) < k), cap[4])
        outline(part)
        solid = part[..., 3] > 0
        img[solid] = part[solid]
    return crop(img, 126)


def tendril(rng, theme):
    """Tentáculos que saem do chão, com ventosas claras."""
    img = canvas(100, 110)
    c = theme['leaf'][0]
    for x0, turn, tall in ((34, -1, 46), (68, 1, 40 + int(rng.integers(12))), (50, int(rng.choice([-1, 1])), 66 + int(rng.integers(14)))):
        part = canvas(100, 110)
        x, y, a = x0, 98, -math.pi / 2
        steps = int(tall * 1.5)
        for i in range(steps):
            t = i / steps
            half = 6.5 * (1 - t) ** 0.8 + 1.2
            a += turn * (0.004 + 0.085 * t ** 3) - turn * 0.02 * math.sin(t * 5)
            x += math.cos(a)
            y += math.sin(a)
            for k in np.arange(-half, half + 0.5, 0.5):
                px, py = int(x - math.sin(a) * k), int(y + math.cos(a) * k)
                if 0 <= px < 100 and 0 <= py < 110:
                    u = -math.sin(a) * k / half
                    part[py, px] = (*c[3 if u < -0.5 else 2 if u < 0.15 else 1 if u < 0.7 else 0], 255)
            if i % 9 == 4 and half > 2.4:
                px, py = int(x + math.sin(a) * turn * half * -0.35), int(y)
                if 1 <= px < 98 and 1 <= py < 108:
                    part[py:py + 2, px:px + 2, :3] = c[4]
        outline(part)
        solid = part[..., 3] > 0
        img[solid] = part[solid]
    return crop(img, 97)


def pod(rng, theme):
    """Casulos translúcidos com algo dentro."""
    img = canvas(80, 70)
    yy, xx = np.mgrid[0:70, 0:80]
    shell = ramp('#1c4a40', '#2c8060', '#54b878', '#a0ec94', '#ecffc8')
    root = theme['leaf'][0]
    for cx, cy, r in ((24, 46, 11), (57, 47, 10), (40, 38, 16)):
        part = canvas(80, 70)
        base_ = (np.hypot((xx - cx) / (r * 1.15), (yy - cy - r * 0.95) / (r * 0.34)) < 1)
        put(part, base_, root[np.where(xx < cx, 2, 1)])
        u, v = (xx - cx) / r, (yy - cy) / (r * 1.25)
        e = u * u + v * v < 1
        put(part, e, shell[np.clip(np.round(2.1 - u * 0.9 - v * 1.1), 0, 3).astype(int)])
        put(part, np.hypot(u - 0.08, v - 0.18) < 0.42, shell[0])
        put(part, np.hypot(u + 0.06, v - 0.08) < 0.1, np.array([255, 140, 192], np.uint8))
        put(part, np.hypot(u + 0.42, v + 0.48) < 0.14, shell[4])
        outline(part)
        solid = part[..., 3] > 0
        img[solid] = part[solid]
    return crop(img, 60)


base.MAKERS.update(spire=(spire, 5), ore=(ore, 5), frame=(frame, 1), cart=(cart, 3), crate=(crate, 4), lamp=(lamp, 1), glow=(glow, 5), tendril=(tendril, 4), pod=(pod, 3))
base.SHADOW.update(spire=(40, 11), ore=(20, 6), frame=(44, 6), cart=(34, 7), crate=(28, 7), lamp=(9, 4), glow=(32, 9), tendril=(28, 8), pod=(28, 7))
NAMES = ['cave', 'mine', 'growth']


def job(args):
    return args[0], base.build(*args)


if __name__ == '__main__':
    target = Path(sys.argv[1])
    names = sys.argv[2:] or NAMES
    with ProcessPoolExecutor(3) as pool:
        built = dict(pool.map(job, [(name, target) for name in names]))
    index = target / 'maps.json'
    data = json.loads(index.read_text()) if index.exists() else {}
    data.update(built)
    index.write_text(json.dumps(data, separators=(',', ':')))
