"""Gera a arte dos mapas do Palidle (arte própria, sem usar imagens de terceiros).

Uso: python scripts/palidle_map.py src/idle/map      (precisa de pillow e numpy)

Segue a técnica dos sprites do jogo: contorno de 1 px em #0d0d1b, rampas de poucos tons com a
sombra puxando para o frio, luz vindo de cima à esquerda e manchas limpas, sem degradê.
Os outros ambientes (praia, deserto, vulcão...) estão em palidle_biomes.py, que usa este arquivo.
Saída por área: <area>.png (chão), <area>_props.png (objetos) e maps.json (recortes e posições).
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

W, H = 2400, 1680
FIELD = (100, 120, W - 200, H - 190)  # igual ao FIELD de engine.js
INK = (13, 13, 27)


def ramp(*colors):
    return np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in colors], np.uint8)


THEMES = {
    'meadow': dict(
        seed=11, grass=ramp('#3a8450', '#4a9a54', '#5cae58', '#82c862'),
        dirt=ramp('#7c5648', '#a87c58', '#c69a6a', '#dcb880'),
        leaf=[ramp('#17454a', '#22644c', '#38894e', '#62ae50', '#a2d65e'), ramp('#1c4a44', '#2f7048', '#529a4a', '#86be50', '#c4e06a')],
        pine=ramp('#143c48', '#1c5650', '#2c7656', '#4e9a5a', '#86c468'),
        flowers=[('#fffbf0', '#f6b052'), ('#f28a88', '#ffe08a'), ('#8fb4f2', '#fffbf0')],
        mix=dict(round=6, pine=1, bush=5, rock=3, log=1, stump=1), inner=150, paths=5),
    'woods': dict(
        seed=47, grass=ramp('#1f4f50', '#286056', '#33725c', '#4c8e64'),
        dirt=ramp('#3c3448', '#54465a', '#6c5a68', '#8a7478'),
        leaf=[ramp('#122c40', '#184648', '#246250', '#3e8258', '#70a862'), ramp('#1a2844', '#264052', '#38605e', '#568268', '#86a878')],
        pine=ramp('#10243c', '#163c48', '#225650', '#3a745a', '#649a66'),
        flowers=[('#a9a4ec', '#fffbf0'), ('#7fd4e8', '#fffbf0')],
        mix=dict(round=5, pine=5, bush=3, rock=2, log=2, stump=2, shroom=3), inner=230, paths=4),
    'hills': dict(
        seed=83, grass=ramp('#8e7440', '#a88c48', '#c0a452', '#dcc46c'),
        dirt=ramp('#6e4440', '#946050', '#b47e60', '#d09e76'),
        leaf=[ramp('#5a2038', '#8c3436', '#c05434', '#e6843c', '#f8b85c'), ramp('#6a3430', '#9c5a30', '#c88a34', '#e8b444', '#fadc78')],
        pine=ramp('#243c48', '#34584c', '#527850', '#7c9c58', '#acc06c'),
        flowers=[('#fffbf0', '#f6b052'), ('#ee5c2c', '#ffe08a')],
        mix=dict(round=4, pine=3, bush=3, rock=6, log=1, stump=1), inner=170, paths=6),
}
BARK = ramp('#3a2230', '#5c3a38', '#825444', '#ac7a58')
CUT = ramp('#a87850', '#d0a06c', '#f0cc94')
STONE = ramp('#46445c', '#6a6a80', '#9496a4', '#bcbec4', '#e4e4dc')


# ---------- base ----------

def canvas(w, h):
    return np.zeros((h, w, 4), np.uint8)


def put(img, mask, colors):
    img[mask, :3] = colors[mask] if colors.ndim == 3 else colors
    img[mask, 3] = 255


def grow(mask):
    out = mask.copy()
    out[1:] |= mask[:-1]
    out[:-1] |= mask[1:]
    out[:, 1:] |= mask[:, :-1]
    out[:, :-1] |= mask[:, 1:]
    return out


def outline(img):
    solid = img[..., 3] > 0
    put(img, grow(solid) & ~solid, np.array(INK, np.uint8))
    return img


def crop(img, floor):
    """Recorta o vazio; devolve a imagem e a âncora (centro do pé)."""
    ys, xs = np.nonzero(img[..., 3])
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    return img[y0:y1, x0:x1], (img.shape[1] // 2 - int(x0), floor - int(y0))


def noise(rng, w, h, cell):
    grid = rng.random((h // cell + 3, w // cell + 3)).astype(np.float32)
    big = Image.fromarray(grid).resize((grid.shape[1] * cell, grid.shape[0] * cell), Image.BICUBIC)
    return np.asarray(big)[:h, :w]


def clean(mask, size=5):
    """Tira pixels soltos da borda de uma mancha."""
    return np.asarray(Image.fromarray(mask.astype(np.uint8) * 255).filter(ImageFilter.ModeFilter(size))) > 127


# ---------- objetos ----------

def leaves(img, rng, lobes, colors, leaf=6):
    """Copa feita de tufos sobrepostos. O tom vem da posição do tufo no volume da copa."""
    h, w = img.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    tufts = []
    for order, (cx, cy, r) in enumerate(lobes):
        n = int(r * r / 5)
        for i in range(n):
            a, d = i * 2.39996 + rng.random() * 0.5, math.sqrt((i + 0.5) / n)
            nx, ny = math.cos(a) * d, math.sin(a) * d
            nz = math.sqrt(max(0, 1 - d * d))
            light = -0.42 * nx - 0.72 * ny + 0.5 * nz
            tufts.append((order, ny + rng.random() * 0.25, cx + nx * (r - leaf * 0.5), cy + ny * (r - leaf * 0.5) * 0.9, light))
        # Fundo cheio, para não sobrar buraco entre os tufos.
        put(img, (xx - cx) ** 2 + ((yy - cy) / 0.92) ** 2 < (r - 2) ** 2, colors[0])
    # De baixo para cima: cada fileira cobre o topo da de baixo, como telhas viradas para a luz.
    tufts.sort(key=lambda t: (t[0], -t[1]))
    for _, _, x, y, light in tufts:
        size = leaf * (0.85 + rng.random() * 0.4)
        dx, dy = xx - x, yy - y
        dist = np.hypot(dx, dy * 1.25)
        spikes = 1 + 0.2 * np.cos(np.arctan2(dy, dx) * 5 + rng.random() * 6)
        inside = dist < size * spikes
        tone = light * 2.5 + 1.35 + np.where(dx * 0.5 + dy < -size * 0.12, 0.55, 0) - np.where(dx * 0.4 + dy > size * 0.42, 0.95, 0)
        put(img, inside, colors[np.clip(np.round(tone), 0, 4).astype(int)])


def trunk(img, cx, top, floor, half, rng):
    for y in range(top, floor + 1):
        t = (y - top) / max(1, floor - top)
        flare = half + (4 * max(0, t - 0.72) / 0.28 if t > 0.72 else 0)
        for x in range(math.floor(cx - flare), math.ceil(cx + flare) + 1):
            u = (x - cx) / flare
            groove = (x * 5 + (y // 5) * 3) % 7 == 0
            tone = 3 if u < -0.45 else 2 if u < 0.15 else 1 if u < 0.65 else 0
            if t < 0.35:
                tone -= 1  # sombra da copa
            img[y, x] = (*BARK[max(0, tone - groove)], 255)


def round_tree(rng, theme):
    img = canvas(124, 140)
    colors = theme['leaf'][rng.integers(len(theme['leaf']))]
    trunk(img, 62, 84, 128, 7, rng)
    s = 0.9 + rng.random() * 0.2
    side = rng.choice([-1, 1])
    lobes = [(62 - side * 22, 74, 21), (62 + side * 24, 70, 20), (62, 82, 19), (62 - side * 15, 48, 23), (62 + side * 14, 44, 22), (62, 62, 25)]
    leaves(img, rng, [(x, y, r * s) for x, y, r in lobes], colors)
    return crop(outline(img), 126)


def pine_tree(rng, theme):
    img = canvas(100, 150)
    c = theme['pine']
    trunk(img, 50, 108, 138, 5, rng)
    tiers = 5
    for i in range(tiers):  # de baixo para cima
        k = tiers - 1 - i
        top, height, half = 8 + k * 20, 38, 13 + k * 7
        for x in range(-half, half + 1):
            u = x / half
            hang = height * (1 - 0.22 * abs(u)) + [0, 2, 5, 7, 4, 1][(x + half + k * 2) % 6]
            start = top + abs(u) ** 0.8 * height * 0.86
            for y in range(int(start), int(top + hang)):
                v = (y - top) / height
                tone = 2.6 - u * 1.3 - v * 1.5
                if y - start < 3:
                    tone += 1.1
                if (x + half + k * 2) % 6 == 5 or (x + y * 2) % 11 == 0:
                    tone -= 0.8
                if top + hang - y < 3:
                    tone -= 0.9
                img[y, 50 + x] = (*c[int(np.clip(round(tone), 0, 4))], 255)
    return crop(outline(img), 136)


def bush(rng, theme):
    img = canvas(80, 60)
    colors = theme['leaf'][rng.integers(len(theme['leaf']))]
    leaves(img, rng, [(24, 40, 13), (55, 41, 12), (39, 34, 17)], colors, leaf=5)
    if rng.random() < 0.5:
        for _ in range(8):
            x, y = 26 + rng.integers(28), 26 + rng.integers(18)
            if img[y, x, 3] and img[y + 1, x + 1, 3]:
                img[y:y + 2, x:x + 2] = (204, 52, 36, 255)
                img[y, x] = (252, 156, 60, 255)
    return crop(outline(img), 50)


def rock(rng, theme):
    w, h = 26 + rng.integers(26), 20 + rng.integers(14)
    img = canvas(w + 20, h + 20)
    yy, xx = np.mgrid[0:h + 20, 0:w + 20]
    cx, cy = (w + 20) / 2, (h + 20) / 2
    u, v = (xx - cx) / (w / 2), (yy - cy) / (h / 2)
    # Silhueta poligonal, com base achatada.
    ang = np.arctan2(v, u)
    corners = np.sort(rng.random(8) * 0.5 + np.arange(8)) / 8 * 2 * math.pi - math.pi
    inside = v < 0.72
    for a in corners:
        inside &= np.cos(ang - a) * np.hypot(u, v) < 0.9 + rng.random() * 0.08
    # Facetas: cada pixel usa o plano da semente mais próxima.
    seeds = rng.random((9, 2)) * 1.8 - 0.9
    near = np.argmin([(u - a) ** 2 + (v - b) ** 2 for a, b in seeds], 0)
    tones = np.array([np.clip(round(1.9 - a * 1.0 - b * 1.9 + rng.random() * 0.4), 0, 4) for a, b in seeds]).astype(int)
    tone = tones[near]
    edge = np.zeros_like(inside)
    edge[:-1] = near[1:] != near[:-1]
    tone = np.where(edge & (tone < 4) & (v < 0.3), tone + 1, tone)
    stone = theme.get('stone', STONE)
    put(img, inside, stone[tone])
    top = inside & ~np.roll(inside, 1, 0)
    put(img, top & (u < 0.4), stone[4])
    moss = inside & (v < -0.3 + 0.2 * np.sin(xx * 0.9)) & (u > -0.2)
    if theme.get('moss', True) and rng.random() < 0.6:
        put(img, moss, theme['leaf'][0][np.where(np.roll(moss, -2, 0), 3, 2)])
    return crop(outline(img), int(cy + h * 0.33))


def log(rng, theme):
    img = canvas(90, 44)
    for x in range(16, 74):
        for y in range(14, 33):
            v = (y - 14) / 18
            tone = 3 if v < 0.2 else 2 if v < 0.5 else 1 if v < 0.8 else 0
            if (x * 3 + (y // 3) * 17) % 23 < 5 and y % 3 == 0:
                tone = max(0, tone - 1)
            img[y, x] = (*BARK[tone], 255)
    yy, xx = np.mgrid[0:44, 0:90]
    d = np.hypot((xx - 74) / 6.5, (yy - 23) / 9.5)
    put(img, d < 1, BARK[1])
    put(img, d < 0.82, CUT[np.where((d * 5).astype(int) % 2 == 0, 2, 1)])
    d2 = np.hypot((xx - 16) / 5, (yy - 23) / 9.4)
    put(img, (d2 < 1) & (xx < 16), BARK[1])
    c = theme['leaf'][0]
    for x in range(24, 58):
        for y in range(13, 13 + [4, 6, 7, 5, 8, 6, 3][(x // 2) % 7]):
            img[y, x] = (*c[3 if y < 15 else 2], 255)
    return crop(outline(img), 31)


def stump(rng, theme):
    img = canvas(50, 44)
    trunk(img, 25, 6, 35, 10, rng)
    yy, xx = np.mgrid[0:44, 0:50]
    d = np.hypot((xx - 25) / 11.5, (yy - 13) / 5.5)
    img[:13][d[:13] >= 1] = 0
    put(img, d < 1, BARK[1])
    put(img, d < 0.85, CUT[np.where((d * 5).astype(int) % 2 == 0, 2, 1)])
    return crop(outline(img), 33)


def shroom(rng, theme):
    img = canvas(56, 48)
    yy, xx = np.mgrid[0:48, 0:56]
    cap = [ramp('#66223a', '#aa4256', '#d8646c', '#f28a88'), ramp('#3c3478', '#5e58b0', '#8f8ce0', '#c0c4fa')][rng.integers(2)]
    stem = ramp('#9e888c', '#cab8b2', '#eae0d4')
    for cx, base, r in [(16, 38, 8), (41, 40, 7), (28, 42, 13)]:
        top = base - int(r * 1.5)
        s = (abs(xx - cx) < r * 0.36) & (yy >= top) & (yy <= base)
        part = canvas(56, 48)
        put(part, s, stem[np.where(xx < cx - 1, 2, np.where(xx < cx + 2, 1, 0))])
        u, v = (xx - cx) / r, (yy - top) / (r * 0.85)
        c = (u * u + v * v < 1) & (v < 0.32)
        put(part, c, cap[np.clip(np.round(1.3 - u * 0.8 - v * 1.6), 0, 3).astype(int)])
        for a, b in [(-0.4, -0.35), (0.25, -0.55), (0.5, -0.05), (-0.1, 0.0)]:
            put(part, c & (np.hypot((u - a) * r, (v - b) * r) < 1.7), np.array([255, 251, 240], np.uint8))
        outline(part)
        solid = part[..., 3] > 0
        img[solid] = part[solid]
    return crop(img, 41)


MAKERS = dict(round=(round_tree, 5), pine=(pine_tree, 2), bush=(bush, 4), rock=(rock, 6), log=(log, 1), stump=(stump, 1), shroom=(shroom, 2))
SHADOW = dict(round=(30, 10), pine=(26, 9), bush=(26, 7), rock=(20, 6), log=(34, 6), stump=(17, 6), shroom=(20, 5))


# ---------- chão ----------

def stamp(ground, x, y, rows, colors):
    """Desenha um motivo pequeno, feito à mão com caracteres."""
    for dy, row in enumerate(rows):
        for dx, ch in enumerate(row):
            if ch in colors and 0 <= y + dy < H and 0 <= x + dx < W:
                ground[y + dy, x + dx] = colors[ch]


TUFTS = [
    ['..l....', '..l..l.', 'l.m..l.', 'm.m.lm.', '.mmdmd.', '..ddd..'],
    ['...l.', 'l..m.', 'm.lm.', '.mmd.', '..d..'],
    ['l...', 'm.l.', '.md.'],
]
FLOWER = ['.kkkk..', 'kppppk.', 'kpccpk.', 'kpccpk.', 'kppppk.', '.kkkk..', '..sl...', '.lsl...', '..s....']
PEBBLES = [['.ll.', 'lmmd', '.dd.'], ['.l..', 'lmd.', '.d..', '...l', '..md']]
BLADES = [
    ['....l....', '.l..l....', '.lm.m..l.', '..m.mm.l.', 'l.mmmm.m.', 'mm.mdmmm.', '.mmmdmd..', '..ddddd..'],
    ['......l..', '..l...l..', '..l..lm..', 'l.m..m..l', '.mmm.m.lm', '.mdmmmmm.', '..dmdmd..', '..ddddd..'],
    ['..l......', '..l..l...', 'l.mm.l..l', '.m.m.mm.m', '.mmmmdmm.', '..mdmdm..', '..ddddd..'],
]


def paint_paths(rng, count):
    yy, xx = np.mgrid[0:H:4, 0:W:4].astype(np.float32)
    best = np.full(yy.shape, 1e9, np.float32)
    for i in range(count):
        flat = i % 2 == 0
        span, wide = (W, H) if flat else (H, W)
        base = wide * (0.2 + 0.6 * (i + rng.random()) / count)
        a, b = rng.random(2) * 6
        along, cross = (xx, yy) if flat else (yy, xx)
        line = base + 130 * np.sin(along / span * 7 + a) + 50 * np.sin(along / span * 17 + b)
        best = np.minimum(best, np.abs(cross - line))
    big = Image.fromarray(best).resize((W, H), Image.BICUBIC)
    return np.asarray(big)


def paint_ground(rng, t):
    g, d = t['grass'], t['dirt']
    patches = noise(rng, W, H, 96) * 0.65 + noise(rng, W, H, 28) * 0.35
    ground = g[np.where(clean(patches > 0.52), 2, 1)]
    dist = paint_paths(rng, t['paths'])
    mask = dist + noise(rng, W, H, 40) * 34 + noise(rng, W, H, 10) * 12 < 48
    mask |= noise(rng, W, H, 150) + noise(rng, W, H, 24) * 0.12 > 0.96
    mask = clean(clean(mask, 7), 5)
    # A grama cai em franja sobre a borda de cima da terra.
    fringe = np.array([2, 4, 3, 1, 3, 5, 4, 2, 1, 3, 4, 2, 5, 3, 1, 2])
    drop = fringe[np.arange(W) % 16]
    above = np.zeros((9, H, W), bool)
    above[0] = mask
    for k in range(1, 9):
        above[k] = np.vstack([np.zeros((k, W), bool), mask[:-k]])
    for k in range(1, 6):
        mask = mask & (above[k] | (drop < k))
    ground[mask] = d[2]
    speck = clean(noise(rng, W, H, 20) > 0.6)
    ground[mask & speck] = d[3]

    def shifted(m, k):
        return np.vstack([np.zeros((k, W), bool), m[:-k]]) if k > 0 else np.vstack([m[-k:], np.zeros((-k, W), bool)])

    for k, tone in ((4, 1), (3, 1), (2, 0), (1, 0)):
        ground[mask & ~shifted(mask, k)] = d[tone]
    side = mask & ~np.roll(mask, 1, 1)
    ground[side] = d[0]
    ground[mask & ~np.roll(mask, -1, 1)] = d[1]
    # Fio de luz na grama logo acima da queda e na borda de baixo.
    ground[~mask & shifted(mask, -1)] = g[0]
    ground[~mask & shifted(mask, -2) & ~shifted(mask, -1)] = g[3]
    ground[~mask & shifted(mask, 1)] = g[3]

    free = lambda x, y, m=8: not mask[max(0, y - 2):y + m, max(0, x - 1):x + m].any()
    if 'veins' in t:  # rachaduras no chão
        crack = np.abs(noise(rng, W, H, 120) * 0.8 + noise(rng, W, H, 30) * 0.2 - 0.5) + noise(rng, W, H, 60) * 0.03
        for wide, color in zip((0.03, 0.024, 0.017), t['veins']):
            ground[~mask & (crack < wide)] = color
    for _ in range(t.get('tufts', 9000)):
        x, y = int(rng.integers(W)), int(rng.integers(H))
        if free(x, y):
            stamp(ground, x, y, TUFTS[rng.integers(3)], dict(l=g[3], m=g[2] if rng.random() < 0.4 else g[3], d=g[0]))
    for _ in range(t.get('beds', 26)):  # canteiros de flores
        cx, cy = int(rng.integers(W)), int(rng.integers(H))
        petal, core = (ramp(c)[0] for c in t['flowers'][rng.integers(len(t['flowers']))])
        for _ in range(14):
            x, y = int(cx + rng.normal() * 34), int(cy + rng.normal() * 22)
            if 0 < x < W - 10 and 0 < y < H - 12 and free(x, y, 10):
                stamp(ground, x, y, FLOWER, dict(p=petal, c=core, s=t['leaf'][0][1], l=t['leaf'][0][3], k=t['leaf'][0][0]))
    for _ in range(1500):
        x, y = int(rng.integers(W - 8)), int(rng.integers(H - 8))
        if mask[y:y + 6, x:x + 6].all():
            stamp(ground, x, y, PEBBLES[rng.integers(2)], dict(l=d[3], m=d[1], d=d[0]))
    for _ in range(t.get('tall', 22)):  # capim alto, em fileiras sobrepostas
        cx, cy = FIELD[0] + rng.random() * FIELD[2], FIELD[1] + rng.random() * FIELD[3]
        rx, ry = 50 + rng.random() * 60, 28 + rng.random() * 34
        for row, y in enumerate(range(int(cy - ry), int(cy + ry), 5)):
            half = rx * math.sqrt(max(0, 1 - ((y - cy) / ry) ** 2))
            half += rng.random() * 14 - 7
            for x in range(int(cx - half) + (row % 2) * 5, int(cx + half), 9):
                px, py = x + int(rng.integers(-2, 3)), y + int(rng.integers(-1, 2))
                # Mais ralo perto da borda, para a moita não terminar numa linha reta.
                far = math.hypot((px - cx) / rx, (py - cy) / ry)
                if free(px, py, 8) and rng.random() > (far - 0.6) * 1.6:
                    leaf = t['leaf'][1]
                    stamp(ground, px, py, BLADES[rng.integers(3)], dict(l=leaf[4], m=leaf[3], d=leaf[2]))
    return ground, mask


def shade(ground, x, y, rx, ry):
    """Sombra chapada no chão, sem degradê."""
    x0, x1, y0, y1 = max(0, x - rx), min(W, x + rx + 1), max(0, y - ry), min(H, y + ry + 1)
    if x0 >= x1 or y0 >= y1:
        return
    yy, xx = np.mgrid[y0:y1, x0:x1]
    m = ((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2 < 1
    part = ground[y0:y1, x0:x1]
    part[m] = (part[m] * np.array([0.58, 0.64, 0.78])).astype(np.uint8)


# ---------- montagem ----------

def place(rng, t, kinds, mask):
    """Posições: mata fechada na borda e objetos espaçados no meio."""
    items = []
    wall = t.get('border', ('round', 'pine'))
    trees = [k for k in kinds if k in wall for _ in range(t['mix'][k])]
    pick = lambda pool: pool[rng.integers(len(pool))]
    for x in range(-10, W + 40, 46):
        for y in (38, 84, H - 18, H + 30):
            items.append((pick(trees), x + rng.integers(-10, 11), y + rng.integers(-9, 10)))
    for y in range(110, H - 40, 38):
        for x in (4, 50, W - 50, W - 4):
            items.append((pick(trees), x + rng.integers(-10, 11), y + rng.integers(-9, 10)))
    pool = [k for k in kinds for _ in range(t['mix'][k])]
    spots = []
    for _ in range(8000):
        if len(spots) == t['inner']:
            break
        x, y = int(FIELD[0] + 20 + rng.random() * (FIELD[2] - 40)), int(FIELD[1] + 50 + rng.random() * (FIELD[3] - 70))
        if mask[max(0, y - 10):y + 10, max(0, x - 26):x + 26].any() or any(math.hypot(x - a, (y - b) * 1.4) < 92 for a, b in spots):
            continue
        spots.append((x, y))
        kind = pick(pool)
        items.append((kind, x, y))
        if kind in t.get('border', ('round', 'pine')) and rng.random() < 0.5:  # quase sempre há algo ao pé da árvore
            items.append((pick(t.get('foot', ['bush', 'rock'])), x + int(rng.choice([-1, 1])) * int(rng.integers(30, 44)), y + int(rng.integers(4, 14))))
    return sorted(((k, int(x), int(y)) for k, x, y in items), key=lambda i: i[2])


def save(path, pixels):
    image = Image.fromarray(pixels)
    if pixels.shape[2] == 3:
        image = image.quantize(256, dither=Image.Dither.NONE)
    image.save(path, optimize=True)


def build(name, out):
    t = THEMES[name]
    rng = np.random.default_rng(t['seed'])
    ground, mask = paint_ground(rng, t)
    kinds = list(t['mix'])
    sprites, by_kind = [], {}
    for kind in kinds:
        maker, count = MAKERS[kind]
        by_kind[kind] = range(len(sprites), len(sprites) + count)
        sprites += [maker(rng, t) for _ in range(count)]
    # Atlas em prateleira única.
    sheet = canvas(sum(s.shape[1] + 1 for s, _ in sprites), max(s.shape[0] for s, _ in sprites))
    frames, x = [], 0
    for s, (ax, ay) in sprites:
        h, w = s.shape[:2]
        sheet[:h, x:x + w] = s
        frames.append([int(v) for v in (x, 0, w, h, ax, ay)])
        x += w + 1
    props = []
    for kind, px, py in place(rng, t, kinds, mask):
        shade(ground, px + 3, py, *SHADOW[kind])
        options = by_kind[kind]
        props.append([int(options[rng.integers(len(options))]), px, py])
    save(out / f'{name}.png', ground)
    save(out / f'{name}_props.png', sheet)
    return dict(frames=frames, props=props)


if __name__ == '__main__':
    target = Path(sys.argv[1])
    names = sys.argv[2:] or list(THEMES)
    index = target / 'maps.json'
    data = json.loads(index.read_text()) if index.exists() else {}
    for area in names:
        data[area] = build(area, target)
    index.write_text(json.dumps(data, separators=(',', ':')))
