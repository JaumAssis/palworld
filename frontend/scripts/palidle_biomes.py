"""Gera a arte dos ambientes além dos três primeiros: praia, pântano, deserto, gelo, ruínas, vulcão,
cerejeiras e santuário. Mesmo estilo e mesmas funções de palidle_map.py; aqui só há cores e objetos novos.

Uso: python -B scripts/palidle_biomes.py src/idle/map [área ...]      (precisa de pillow e numpy)
"""
import json
import math
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

import palidle_map as base
from palidle_map import BARK, STONE, canvas, crop, leaves, outline, put, ramp, trunk

SAND_STONE = ramp('#6a4438', '#946450', '#bc8a68', '#dcb48c', '#f4d8b0')
LAVA_STONE = ramp('#1c1622', '#30262e', '#463840', '#5e4c52', '#7c686a')
SNOW_STONE = ramp('#50607c', '#7488a4', '#a0b4c8', '#d4e2ec', '#ffffff')
DARK_STONE = ramp('#44425e', '#66637e', '#8a879e', '#aeaabf', '#d2cfdc')
PALE_STONE = ramp('#6c6a80', '#9490a0', '#bcb6bc', '#dcd6d0', '#f6f0e4')

base.THEMES.update({
    'beach': dict(
        seed=101, grass=ramp('#d0a468', '#e4c084', '#eed09a', '#f8e4b8'), dirt=ramp('#2f86a8', '#48a8c0', '#6cc8d0', '#a8e8e0'),
        leaf=[ramp('#17504a', '#22784c', '#3c9c4c', '#74c050', '#b8e068'), ramp('#1c5a4c', '#2c8458', '#54a854', '#90c858', '#d0e878')],
        pine=ramp('#143c48', '#1c5650', '#2c7656', '#4e9a5a', '#86c468'), stone=SAND_STONE, moss=False,
        flowers=[('#f28a88', '#ffe08a'), ('#fffbf0', '#f6b052')], tufts=2200, tall=5, beds=12,
        mix=dict(palm=8, bush=3, rock=5, log=1), border=('palm',), foot=['bush', 'rock'], inner=120, paths=3),
    'swamp': dict(
        seed=127, grass=ramp('#2c4038', '#3a5440', '#4a6848', '#68844e'), dirt=ramp('#1c3438', '#28484a', '#386058', '#5c8468'),
        leaf=[ramp('#1a2c30', '#284438', '#3e6040', '#64804a', '#98a85c'), ramp('#2a2c30', '#40483a', '#5c6844', '#848c50', '#b4b468')],
        pine=ramp('#182c30', '#24443c', '#386046', '#5c8050', '#8ca45c'), stone=DARK_STONE,
        flowers=[('#c8a4ec', '#fffbf0'), ('#e8e070', '#fffbf0')], tall=34, beds=10,
        mix=dict(round=5, dead=4, bush=4, rock=2, log=3, stump=2, shroom=5), border=('round', 'dead'), foot=['bush', 'shroom'], inner=210, paths=6),
    'desert': dict(
        seed=149, grass=ramp('#b87840', '#d0944c', '#e0a85c', '#f0c47c'), dirt=ramp('#8c5038', '#b06c44', '#c88450', '#dc9e64'),
        leaf=[ramp('#4c4430', '#70643c', '#988848', '#bcac5c', '#dcd080'), ramp('#54402c', '#805c38', '#a87c44', '#cca058', '#e8c47c')],
        pine=ramp('#1c4a40', '#2c6a4c', '#468c54', '#74ac5c', '#acd074'), stone=SAND_STONE, moss=False,
        flowers=[('#ee5c2c', '#ffe08a')], tufts=1800, tall=3, beds=5,
        mix=dict(cactus=6, rock=8, dead=1, bush=3), border=('cactus', 'rock'), foot=['bush', 'rock'], inner=130, paths=4),
    'snow': dict(
        seed=173, grass=ramp('#a4c0dc', '#cce0ee', '#e0eef6', '#ffffff'), dirt=ramp('#5c94c0', '#80b8dc', '#a4d4ec', '#d0f0fa'),
        leaf=[ramp('#4c7090', '#7ca0bc', '#acc8dc', '#dceaf4', '#ffffff')] * 2,
        pine=ramp('#1c3c54', '#2c5a68', '#5c8c98', '#c4dce8', '#ffffff'), stone=SNOW_STONE, moss=False,
        crystal=ramp('#3c78b0', '#5ca8dc', '#8cd4f4', '#c8f0fc', '#ffffff'),
        flowers=[('#8fb4f2', '#fffbf0')], tufts=3000, tall=0, beds=5,
        mix=dict(pine=7, crystal=3, rock=4, stump=1, bush=2), border=('pine',), foot=['bush', 'rock'], inner=150, paths=4),
    'night': dict(
        seed=199, grass=ramp('#67648c', '#7c7aa0', '#8f8db2', '#aaa8c8'), dirt=ramp('#625c7c', '#8a849e', '#a09ab2', '#bab6c8'),
        leaf=[ramp('#2c2454', '#483c80', '#6c58a8', '#9478c8', '#c4acE4'), ramp('#342c50', '#54487c', '#78649a', '#a088b4', '#d0b8d0')],
        pine=ramp('#242c4c', '#38466c', '#546688', '#7c8cac', '#acb8d0'), stone=DARK_STONE, moss=False,
        flowers=[('#a9a4ec', '#fffbf0'), ('#7fd4e8', '#fffbf0')], tufts=6000, tall=12, beds=16,
        mix=dict(round=3, pine=3, dead=5, tomb=5, pillar=3, rock=2, shroom=2), border=('pine', 'dead'), foot=['tomb', 'rock'], inner=190, paths=5),
    'volcano': dict(
        seed=223, grass=ramp('#584850', '#705e62', '#82706f', '#9e8a84'), dirt=ramp('#5c3834', '#8e5646', '#a86a50', '#c48862'),
        leaf=[ramp('#3c1c24', '#5c2c2c', '#844034', '#b06040', '#d88c58')] * 2,
        pine=ramp('#241c28', '#382a34', '#50404a', '#6c5a60', '#8c7c80'), stone=LAVA_STONE, moss=False,
        veins=ramp('#8c241c', '#e4541e', '#ffb43c'), flowers=[('#ee5c2c', '#ffe08a')], tufts=900, tall=0, beds=0,
        mix=dict(rock=8, dead=4, vent=3), border=('rock', 'dead'), foot=['rock'], inner=130, paths=4),
    'sakura': dict(
        seed=251, grass=ramp('#4c8c5c', '#64a868', '#7cbc74', '#a4d48c'), dirt=ramp('#847088', '#ac94a0', '#ccb4b4', '#e8d4cc'),
        leaf=[ramp('#7c3460', '#b8547c', '#e07c9c', '#f8acbc', '#ffdce0'), ramp('#8c4468', '#c86c8c', '#ec98ac', '#fcc4cc', '#fff0f0')],
        pine=ramp('#1c4a48', '#2c6a54', '#48905c', '#78b068', '#b0d484'), stone=PALE_STONE,
        flowers=[('#f8acbc', '#fffbf0'), ('#ffdce0', '#e07c9c'), ('#fffbf0', '#f6b052')], tall=8, beds=60,
        mix=dict(round=8, bush=3, rock=3, lantern=2), border=('round',), foot=['bush', 'rock'], inner=160, paths=5),
    'sanctuary': dict(
        seed=277, grass=ramp('#2c6c74', '#3c8884', '#50a090', '#7cc4a4'), dirt=ramp('#7c6c94', '#a898b4', '#ccc0cc', '#ece4e0'),
        leaf=[ramp('#4c3820', '#8c6428', '#c89434', '#ecc454', '#fcec98'), ramp('#1c4c60', '#2c7078', '#4c9c90', '#84c8a8', '#c8f0c8')],
        pine=ramp('#1c3454', '#28546c', '#408080', '#6cac94', '#b0dcb0'), stone=PALE_STONE,
        crystal=ramp('#4c2c8c', '#7c4cc4', '#ac7cec', '#d8b4fc', '#fcf0ff'),
        flowers=[('#d8b4fc', '#fffbf0'), ('#fcec98', '#fffbf0')], tall=8, beds=30,
        mix=dict(round=4, pine=3, crystal=4, pillar=4, rock=2, bush=2), border=('pine', 'round'), foot=['bush', 'crystal'], inner=170, paths=6),
})


def palm(rng, theme):
    img = canvas(130, 140)
    lean = rng.choice([-1, 1]) * (10 + rng.random() * 10)
    top, floor = 46, 128
    for y in range(top, floor + 1):
        t = (y - top) / (floor - top)
        cx = 65 + lean * (1 - t) ** 1.6
        half = 3.6 + 2.6 * t
        for x in range(math.floor(cx - half), math.ceil(cx + half) + 1):
            u = (x - cx) / half
            tone = (3 if u < -0.35 else 2 if u < 0.35 else 1) - (1 if (y + int(u * 2)) % 7 < 2 else 0)
            img[y, x] = (*BARK[max(0, tone)], 255)
    c = theme['leaf'][rng.integers(2)]
    hx = 65 + lean
    # Folhas em arco, das de trás para as da frente.
    for a in (-2.5, -0.6, -1.95, -1.2, 2.95, 0.2, 2.35, 0.8):
        length = 44 + rng.random() * 8
        for i in range(int(length * 2)):
            t = i / (length * 2)
            px = hx + math.cos(a) * length * t
            py = top + math.sin(a) * length * 0.62 * t + 30 * t * t
            half = 7.5 * math.sin(math.pi * min(1, t * 0.9 + 0.12))
            for k in range(-round(half), round(half) + 1):
                if (i // 4 + abs(k)) % 5 == 4 and abs(k) > 2:
                    continue  # recortes da folha
                tone = 2 - (k > 1) - (k > 4) + (k < 0) + (k < -3) - (t > 0.85)
                x, y = int(px), int(py + k + abs(k) * 0.25)
                if 0 <= x < 130 and 0 <= y < 140:
                    img[y, x] = (*c[int(np.clip(tone, 0, 4))], 255)
    yy, xx = np.mgrid[0:140, 0:130]
    for dx, dy in ((-5, 5), (4, 6)):
        put(img, np.hypot(xx - hx - dx, yy - top - dy) < 4.4, BARK[1])
        put(img, np.hypot(xx - hx - dx + 1, yy - top - dy + 1) < 2, BARK[3])
    return crop(outline(img), 126)


def cactus(rng, theme):
    img = canvas(80, 100)
    c = theme['pine']

    def pipe(cx, top, floor, r):
        for y in range(top, floor + 1):
            half = r if y - top > r else math.sqrt(max(0, r * r - (r - (y - top)) ** 2))
            for x in range(round(cx - half), round(cx + half) + 1):
                u = (x - cx) / r
                tone = 3 - (u > -0.35) - (u > 0.35) - (u > 0.75)
                if (x - round(cx) + 50) % 5 == 0:
                    tone -= 1
                if (x * 7 + y * 3) % 31 == 0:
                    tone = 4
                img[y, x] = (*c[max(0, tone)], 255)

    tall = int(rng.integers(20, 34))
    for side in (-1, 1):
        if rng.random() < 0.8:
            y = int(rng.integers(48, 62))
            for x in range(18):
                for k in range(-4, 5):
                    img[y + k, 40 + side * x] = (*c[2 if k < 0 else 1], 255)
            pipe(40 + side * 19, y - int(rng.integers(12, 24)), y + 4, 5)
    pipe(40, tall, 88, 9)
    if rng.random() < 0.5:
        yy, xx = np.mgrid[0:100, 0:80]
        put(img, np.hypot(xx - 40, yy - tall) < 4, np.array([242, 138, 136], np.uint8))
        put(img, np.hypot(xx - 40, yy - tall) < 1.8, np.array([255, 224, 138], np.uint8))
    return crop(outline(img), 86)


def dead(rng, theme):
    img = canvas(130, 140)

    def limb(x, y, a, length, width):
        steps = int(length)
        for i in range(steps):
            t = i / steps
            half = max(0.8, width * (1 - t * 0.65))
            a2 = a + math.sin(t * 3 + x) * 0.18
            x += math.cos(a2)
            y += math.sin(a2)
            for k in np.arange(-half, half + 0.5, 0.5):
                px, py = int(x - math.sin(a2) * k), int(y + math.cos(a2) * k)
                if 0 <= px < 130 and 0 <= py < 140:
                    u = -math.sin(a2) * k / half
                    img[py, px] = (*BARK[3 if u < -0.4 else 2 if u < 0.2 else 1 if u < 0.7 else 0], 255)
        if width > 2.2:
            for turn in (-0.7, 0.55):
                limb(x, y, a + turn + rng.random() * 0.3 - 0.15, length * (0.6 + rng.random() * 0.15), width * 0.5)

    trunk(img, 65, 96, 128, 7, rng)
    limb(65, 100, -math.pi / 2 + rng.random() * 0.3 - 0.15, 34, 6.5)
    for side in (-1, 1):
        limb(65, 92, -math.pi / 2 + side * (0.85 + rng.random() * 0.2), 26, 3.6)
    return crop(outline(img), 126)


def crystal(rng, theme):
    img = canvas(84, 90)
    yy, xx = np.mgrid[0:90, 0:84]
    c = theme['crystal']
    for cx, lean, tall, r in ((27, -0.28, 34, 8), (58, 0.3, 30, 8), (42, 0.04, 56 + int(rng.integers(8)), 11)):
        part = canvas(84, 90)
        up = 78 - yy
        u = (xx - cx - lean * up) / r
        tip = np.clip((tall - up) / (r * 1.5), 0, 1)
        inside = (up >= 0) & (up <= tall) & (np.abs(u) <= tip)
        tone = np.where(u < -0.3, 3, np.where(u < 0.35, 2, 1))
        tone = np.where(tip < 1, tone + (u < 0.35), tone)
        put(part, inside, c[np.clip(tone, 0, 4)])
        put(part, inside & (np.abs(u + 0.3) < 0.09), c[4])
        outline(part)
        solid = part[..., 3] > 0
        img[solid] = part[solid]
    return crop(img, 77)


def slab(img, x0, x1, y0, y1, colors, rng, seams=0):
    for y in range(y0, y1):
        for x in range(x0, x1):
            u, v = (x - x0) / (x1 - x0), (y - y0) / (y1 - y0)
            tone = 3 if u < 0.16 or y == y0 else 2 if u < 0.62 else 1
            if v > 0.86:
                tone -= 1
            if seams and (y - y0) % seams == seams - 1:
                tone = 0
            if (x * 13 + (y // 3) * 29) % 47 == 0:
                tone -= 1
            img[y, x] = (*colors[max(0, tone)], 255)


def tomb(rng, theme):
    img = canvas(50, 56)
    c = theme['stone']
    if rng.random() < 0.5:
        slab(img, 14, 36, 18, 46, c, rng)
        yy, xx = np.mgrid[0:56, 0:50]
        head = (np.hypot(xx - 24.5, yy - 18) < 11) & (yy < 18)
        put(img, head, c[np.where(xx < 20, 3, 2)[...]])
        for x, y, w, h in ((24, 18, 2, 12), (20, 22, 10, 2)):
            img[y:y + h, x:x + w, :3] = c[0]
    else:
        slab(img, 21, 29, 8, 46, c, rng)
        slab(img, 12, 38, 17, 24, c, rng)
    slab(img, 10, 40, 43, 49, c, rng)
    return crop(outline(img), 47)


def pillar(rng, theme):
    img = canvas(56, 110)
    c = theme['stone']
    broken = rng.random() < 0.6
    top = int(rng.integers(38, 64)) if broken else 16
    slab(img, 17, 39, top, 94, c, rng, seams=19)
    for x in (22, 28, 34):
        img[top + 1:92, x, :3] = c[1]
    if broken:  # topo quebrado em degraus
        for x in range(17, 39):
            img[top:top + [0, 5, 9, 4, 11, 7, 2, 0][(x - 17) // 3 % 8], x] = 0
    else:
        slab(img, 11, 45, 8, 18, c, rng)
    slab(img, 11, 45, 90, 100, c, rng)
    if theme.get('moss', True):
        leaves(img, rng, [(20, 88, 6), (35, 92, 5)], theme['leaf'][1], leaf=4)
    return crop(outline(img), 98)


def lantern(rng, theme):
    img = canvas(50, 76)
    c = theme['stone']
    slab(img, 20, 30, 36, 62, c, rng)
    slab(img, 13, 37, 60, 68, c, rng)
    slab(img, 15, 35, 22, 37, c, rng)
    img[25:34, 20:30] = (255, 212, 90, 255)
    img[26:33, 22:27] = (255, 246, 196, 255)
    for k in range(9):
        slab(img, 24 - k - 5, 26 + k + 5, 13 + k, 14 + k, c, rng)
    slab(img, 22, 28, 8, 14, c, rng)
    return crop(outline(img), 66)


def vent(rng, theme):
    img = canvas(90, 64)
    yy, xx = np.mgrid[0:64, 0:90]
    c = theme['stone']
    half = 15 + (yy - 16) * 0.62
    u = (xx - 45) / np.maximum(half, 1)
    body = (yy >= 16) & (yy < 54) & (np.abs(u) < 1 + 0.05 * np.sin(yy * 1.3))
    tone = np.where(u < -0.45, 3, np.where(u < 0.2, 2, 1)) - ((xx * 3 + yy * 5) % 17 < 3)
    put(img, body, c[np.clip(tone, 0, 4)])
    d = np.hypot((xx - 45) / 15, (yy - 17) / 6)
    for edge, color in zip((1, 0.86, 0.6), theme['veins']):
        put(img, d < edge, color)
    for x, y, n in ((36, 21, 18), (50, 22, 26), (57, 20, 12)):  # lava escorrendo
        for k in range(n):
            px = x + int(math.sin(k * 0.4 + x) * 2) + (k // 6) * (1 if x > 45 else -1)
            img[y + k, px - 1:px + 2, :3] = theme['veins'][1]
            img[y + k, px, :3] = theme['veins'][2]
    return crop(outline(img), 52)


base.MAKERS.update(palm=(palm, 5), cactus=(cactus, 5), dead=(dead, 4), crystal=(crystal, 4), tomb=(tomb, 4), pillar=(pillar, 4), lantern=(lantern, 1), vent=(vent, 2))
base.SHADOW.update(palm=(22, 7), cactus=(17, 6), dead=(20, 7), crystal=(26, 7), tomb=(18, 5), pillar=(20, 6), lantern=(15, 5), vent=(34, 8))
NAMES = ['beach', 'swamp', 'desert', 'snow', 'night', 'volcano', 'sakura', 'sanctuary']


def job(args):
    return args[0], base.build(*args)


if __name__ == '__main__':
    target = Path(sys.argv[1])
    names = sys.argv[2:] or NAMES
    with ProcessPoolExecutor(4) as pool:
        built = dict(pool.map(job, [(name, target) for name in names]))
    index = target / 'maps.json'
    data = json.loads(index.read_text()) if index.exists() else {}
    data.update(built)
    index.write_text(json.dumps(data, separators=(',', ':')))
