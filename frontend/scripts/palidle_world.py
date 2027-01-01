"""Gera o mapa-múndi da janela de áreas: src/idle/worldmap.png, em pixel art, e src/idle/worldSpots.js, com o lugar de cada bioma.

Uso: python -B scripts/palidle_world.py [prévia.png]     (a partir de frontend/; precisa de pillow e numpy)

As posições vêm dos pontos coloridos de ../todos/biomas/mapa_biomas.jpg; o desenho é próprio, com as cores dos mapas do jogo. A Árvore
Mundial tem mapa à parte no original, então aqui ela ganha uma ilha no mar do sudeste.
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SOURCE = Path('../todos/biomas/mapa_biomas.jpg')
SIZE = 200  # lado do mapa inteiro, em pontos; depois só o pedaço com terra é guardado
INK = (13, 13, 27)
SEA = [(24, 50, 92), (32, 66, 112), (56, 112, 150)]
# bioma: cor dos pontos no original e os três tons do desenho (sombra, meio, luz)
LAND = {
    'meadow': ((123, 214, 45), ('#3a8450', '#5cae58', '#82c862')),
    'bamboo': ((28, 176, 130), ('#2e7044', '#68a444', '#c4e06c')),
    'woods': ((14, 104, 22), ('#184648', '#286056', '#3e8258')),
    'desert': ((245, 178, 40), ('#b87840', '#e0a85c', '#f0c47c')),
    'volcano': ((242, 74, 32), ('#584850', '#82706f', '#e4541e')),
    'snow': ((120, 194, 236), ('#a4c0dc', '#e0eef6', '#ffffff')),
    'sakura': ((246, 116, 186), ('#b8547c', '#f8acbc', '#ffdce0')),
    'fallen': ((150, 70, 226), ('#4c3c60', '#705c86', '#9480a4')),
    'sky': ((250, 236, 112), ('#2c6c74', '#50a090', '#ecc454')),
    'beach': ((250, 134, 46), ('#d0a468', '#eed09a', '#f8e4b8')),
    'reserve': ((240, 40, 96), ('#2c7468', '#50a480', '#dcc8a4')),
}
TREE = (168, 158)  # a ilha da Árvore Mundial


def rgb(text):
    return tuple(int(text[i:i + 2], 16) for i in (1, 3, 5))


def spread(mask, steps):
    for _ in range(steps):
        out = mask.copy()
        out[1:] |= mask[:-1]
        out[:-1] |= mask[1:]
        out[:, 1:] |= mask[:, :-1]
        out[:, :-1] |= mask[:, 1:]
        mask = out
    return mask


def lands():
    """{bioma: máscara}: os pontos de cada cor, contados por quadradinho e fechados em manchas."""
    big = np.asarray(Image.open(SOURCE).convert('RGB')).astype(int)
    names = list(LAND)
    far = np.stack([np.abs(big - np.array(LAND[name][0])).sum(-1) for name in names])
    near = far.argmin(0)
    cell = big.shape[0] // SIZE
    votes = np.stack([((near == n) & (far[n] < 62)).reshape(SIZE, cell, SIZE, cell).sum((1, 3)) for n in range(len(names))])
    votes = votes * (votes >= 12)
    # Cada quadradinho fica com o bioma mais votado em volta dele.
    around = sum(np.roll(votes, (dy, dx), (1, 2)) for dy in (-1, 0, 1) for dx in (-1, 0, 1))
    owner = np.where(around.max(0) > 0, around.argmax(0), -1)
    land = owner >= 0
    closed = ~spread(~spread(land, 3), 3)
    sea = np.zeros_like(closed)  # o que não se alcança pela beirada é buraco: vira terra
    sea[0], sea[-1], sea[:, 0], sea[:, -1] = True, True, True, True
    while (more := spread(sea, 1) & ~closed).sum() > sea.sum():
        sea = more | sea
    closed |= ~sea
    while (closed & (owner < 0)).any():
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            side = np.roll(owner, (dy, dx), (0, 1))
            owner = np.where(closed & (owner < 0) & (side >= 0), side, owner)
    return {name: owner == n for n, name in enumerate(names)}


if __name__ == '__main__':
    rng = np.random.default_rng(5)
    masks = lands()
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    island = np.hypot((xx - TREE[0]) / 1.25, yy - TREE[1]) < 12 + 1.6 * np.sin(np.arctan2(yy - TREE[1], xx - TREE[0]) * 5)
    masks['worldtree'] = island
    land = np.any(list(masks.values()), 0)
    img = np.zeros((SIZE, SIZE, 3), np.uint8)
    img[:] = SEA[0]
    img[spread(land, 7)] = SEA[1]
    img[spread(land, 2)] = SEA[2]
    waves = (yy % 9 == 0) & ((xx + yy * 3) % 23 < 4) & ~spread(land, 3)
    img[waves] = SEA[1]
    tones = {**{name: LAND[name][1] for name in LAND}, 'worldtree': ('#6c9468', '#a0c488', '#ece0b8')}
    small = Image.fromarray(rng.random((SIZE // 5, SIZE // 5)).astype(np.float32))
    speck = np.asarray(small.resize((SIZE, SIZE), Image.BICUBIC)) + (rng.random((SIZE, SIZE)) - 0.5) * 0.12
    for name, mask in masks.items():
        low, mid, high = map(rgb, tones[name])
        img[mask] = mid
        img[mask & (speck < 0.3)] = low
        img[mask & (speck > 0.72)] = high
        img[mask & ~np.roll(mask, 1, 0)] = high  # a borda de cima pega luz
        cliff = mask & ~np.roll(land, -1, 0)
        img[cliff] = low
    img[~land & np.roll(land, 1, 0)] = INK  # a queda para o mar
    # Enfeites de cada bioma, desenhados à mão: um no lugar do botão e outros espalhados.
    ART = {
        'volcano': ['....rr....', '...kyyk...', '..krryrk..', '..kddrdk..', '.kdddrddk.', '.kddddddk.', 'kddddddddk'],
        'snow': ['....k....', '...kwk...', '..kwwbk..', '.kwwbbbk.', 'kwbbbbbbk'],
        'sakura': ['..kkkk..', '.kpppPk.', 'kppppPPk', 'kpppPPPk', '.kkttkk.', '...tt...'],
        'woods': ['...k...', '..kgk..', '.kggGk.', '.kgGGk.', 'kggGGGk', '..ktk..'],
        'desert': ['..kk....', '.kck.kk.', '.kckkck.', '.kccck..', '.kckk...', '.kck....'],
        'fallen': ['...k...', '..kqk..', '..kqQk.', '.kkqQk.', 'kqkqQkk', 'kqQQQQk'],
        'meadow': ['..kkk..', '.kgggk.', 'kgggGGk', '.kGGGk.', '..kTk..'],
        'bamboo': ['.k.k.k.', 'kzkzkzk', 'kzkzkzk', 'kZkZkZk', 'kzkzkzk', '.k.k.k.'],
        'beach': ['..kkk.', '.kggGk', 'kGkTkk', '.k.kT.', '...kT.'],
        'reserve': ['.....', 'k.k.k', 'ttttt', 'k.k.k', 'TTTTT', 'k.k.k'],
        'sky': ['....k....', '...kwk...', '..kwwok..', '.kwwwook.', '..kkkkk..'],
        'worldtree': ['.....kkkkkk.....', '...kkyyyyyokk...', '..kyyyyyyyoook..', '.kyyyoyyyyooook.', '.kyyyyyyooyoook.', '..kkyyooyooook..', '....kkttttkkk...', '......kttk......', '......kttk......', '.....kttTTk.....', '....kttTTTTk....'],
    }
    INKS = dict(k='#0d0d1b', r='#e4541e', y='#ffd45c', d='#584850', w='#ffffff', b='#a4c0dc', p='#f8acbc', P='#e07c9c', t='#ac7a58', T='#825444', g='#62ae50', G='#38894e', c='#468c54', q='#58c8cc', Q='#2c94ac', o='#d8a434', z='#98c858', Z='#34783c')
    spots = {}
    for name, mask in masks.items():
        ys, xs = np.nonzero(mask)
        # O lugar do botão: o ponto de terra mais perto do meio da maior concentração.
        dense = [(int(mask[max(0, y - 14):y + 15, max(0, x - 14):x + 15].sum()), -math.hypot(y - ys.mean(), x - xs.mean()), y, x) for y, x in zip(ys, xs)]
        *_, cy, cx = max(dense)
        spots[name] = (int(cx), int(cy))
    spots['worldtree'] = TREE
    # O mais denso dos Campos encosta na reserva: o botão vai para o prado do leste.
    spots['meadow'] = (spots['meadow'][0] + 16, spots['meadow'][1] - 8)
    assert masks['meadow'][spots['meadow'][1], spots['meadow'][0]]
    for name, rows in ART.items():
        half, tall = len(rows[0]) // 2, len(rows) // 2
        at = [spots[name]]
        for y, x in rng.permutation(np.argwhere(masks[name]))[:400]:
            if name in ('worldtree', 'reserve') or not masks[name][y - tall - 1:y + tall + 2, x - half - 1:x + half + 2].all():
                continue
            if all(math.hypot(x - a, (y - b) * 1.3) > 17 for a, b in at):
                at.append((int(x), int(y)))
        for cx, cy in sorted(at, key=lambda spot: spot[1]):
            for dy, row in enumerate(rows):
                for dx, char in enumerate(row):
                    if char != '.':
                        img[cy - tall + dy, cx - half + dx] = rgb(INKS[char])
    ys, xs = np.nonzero(spread(land, 9))
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    out = Image.fromarray(img[y0:y1, x0:x1])
    out.quantize(128, dither=Image.Dither.NONE).save('src/idle/worldmap.png', optimize=True)
    w, h = out.size
    lines = ''.join(f"  {name}: [{(x - x0 + 0.5) / w * 100:.1f}, {(y - y0 + 0.5) / h * 100:.1f}],\n" for name, (x, y) in spots.items())
    Path('src/idle/worldSpots.js').write_text('// Gerado por scripts/palidle_world.py; não edite à mão. Onde fica cada bioma em worldmap.png, em % da largura e da altura.\n'
                                             f'export const WORLD_SIZE = [{w}, {h}]\nexport const WORLD_SPOTS = {{\n{lines}}}\n', encoding='utf-8')
    print(w, h, {name: int(mask.sum()) for name, mask in masks.items()})
    if len(sys.argv) > 1:
        out.resize((w * 5, h * 5), Image.NEAREST).save(sys.argv[1])
