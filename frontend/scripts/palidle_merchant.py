"""Gera o mercador do Mercado Clandestino do Palidle (arte própria, inspirada no Comerciante Ilegal da Loja).

Uso: python scripts/palidle_merchant.py src/idle/market      (de frontend/; precisa de pillow e numpy)

O desenho é feito em um espaço de 32 x 32 e sai com 96 pontos; na tela, cada ponto aparece 2 vezes maior.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from palidle_icons import INK, WOOD, Icon, ramp  # noqa: E402

SIZE = 96
CLOTH = ramp('#24151a', '#3a2226', '#553236', '#74494a', '#9a6a62')
LINING = ramp('#0c070d', '#150d17', '#1f1420', '#2b1c2b', '#3a283a')
SKIN = ramp('#3d3a40', '#5d5759', '#7e7672', '#a1978c', '#c6bcaa')
TEETH = ramp('#8f7c58', '#c4b184', '#ead9ab', '#fbf2d2', '#ffffff')
EYE = ramp('#a8791a', '#e0b02c', '#ffe14f', '#fff39a', '#ffffff')
GOLD = ramp('#6b3f16', '#a0691f', '#d49a34', '#f5cb5e', '#fff0ae')
MIST = [(38, 27, 74), (52, 38, 102), (72, 54, 134), (100, 80, 166), (138, 120, 200)]
SMOKE = (196, 184, 232)


def swirl(i):
    """O redemoinho roxo do fundo."""
    yy, xx = np.mgrid[0:i.n, 0:i.n] / i.n - 0.5
    far = np.hypot(xx, yy + 0.06)
    wave = np.sin(np.arctan2(yy + 0.06, xx) * 3 + far * 17) * 1.5 + far * 2.2
    for n, color in enumerate(MIST):
        i.flat(np.clip(np.round(wave + 1.4), 0, 4) == n, color)


def merchant(i):
    swirl(i)
    # manto
    i.part(i.poly((-1, 33), (0, 25.6), (5, 21.6), (11, 20), (22, 20), (28, 22), (32, 25.4), (33, 33)), CLOTH, tone=2)
    i.part(i.poly((12, 23), (21.6, 23), (20, 33), (14, 33)), LINING, tone=2)
    for fold in (((25, 23.6), (27.4, 28), (28, 32)), ((22.6, 24), (23.4, 29), (22.8, 32))):
        i.flat(i.line(*fold, w=0.5), CLOTH[1])
    # capuz: a ponta cai para a esquerda
    i.part(i.poly((15.4, 1.6), (19.6, 2.2), (23.4, 5), (25.8, 9.6), (26.4, 15), (25.4, 20.4), (22.4, 24), (17, 25.6), (11.6, 24.6), (8, 21.4), (6.6, 16), (7.4, 10), (10.4, 4.8)), CLOTH, 'ball', r=0.3)
    i.flat(i.line((12.2, 5.4), (9.6, 10), (8.8, 15.4), w=0.6), CLOTH[4])
    i.flat(i.line((9.4, 19), (11, 22.4), w=0.5), CLOTH[1])
    i.part(i.poly((16, 5.4), (20.4, 6.6), (23, 10.4), (23.4, 15.4), (22, 20), (17.4, 22.8), (13, 20.8), (10.8, 16.4), (11, 10.8), (13, 7)), LINING, tone=2, slope=0.6)
    # rosto: a testa some na sombra do capuz
    face = i.poly((11.8, 12), (22.6, 11.4), (22.8, 15.6), (21.4, 19.6), (17.6, 22), (13.8, 20.2), (11.8, 16.4))
    i.body(face, SKIN, tone=2, slope=1.3)
    i.flat(i.poly((11.4, 11), (23, 10.4), (23, 13), (18.8, 13.4), (17.6, 14.4), (16.4, 13.6), (11.4, 13.8)), LINING[1])
    # olhos acesos
    for x, y, a in ((14.5, 11.5, 1.75), (20, 11, 1.6)):
        i.flat(i.ell(x, y, a + 0.55), (74, 52, 26))
        i.ball(i.ell(x, y, a), EYE)
        i.flat(i.ell(x - 0.4, y - 0.4, a * 0.45), EYE[4])
    # nariz
    i.part(i.poly((17, 12.4), (18.4, 12.4), (19.3, 15), (17.4, 15.6), (16.2, 15)), SKIN, tone=3)
    # sorriso
    grin = i.poly((12.4, 15.6), (15, 16.6), (18, 16.8), (22.2, 15), (21.8, 17.8), (19.8, 19.6), (17, 20), (14.4, 19), (12.8, 17.4))
    i.edge(grin)
    i.body(grin, TEETH, tone=3, slope=0.8, rim=False)
    i.flat(i.line((12.6, 17.1), (15, 18.2), (18, 18.4), (22, 16.6), w=0.36) & grin, INK)
    for x in (14, 15.6, 17.2, 18.8, 20.4):
        i.flat(i.line((x, 15), (x + 0.15, 20.4), w=0.3) & grin, TEETH[0])
    i.flat(i.line((11.9, 14.9), (12.6, 15.8), w=0.5), SKIN[0])
    # cachimbo e fumaça
    i.part(i.line((21, 17.6), (24.4, 18.8), (27, 18.6), w=1), WOOD, tone=3)
    i.part(i.poly((26, 15), (30.2, 14.6), (30.2, 18.2), (28.6, 20), (26.6, 19.6)), WOOD, 'ball')
    i.part(i.rect(25.6, 13.9, 30.8, 15.5, r=0.5), WOOD, tone=4)
    i.flat(i.rect(26.6, 14.1, 29.8, 14.7), (255, 140, 60))
    for x, y, a in ((28.4, 11.8, 1), (29.6, 9.2, 1.3), (28, 6.2, 1.7)):
        i.flat(i.ell(x, y, a), SMOKE)
        i.flat(i.ell(x + 0.35, y + 0.4, a * 0.7), MIST[4])
    # broche do manto
    i.part(i.ell(21.4, 24.4, 1.5), GOLD, 'ball')
    i.part(i.ell(21.4, 24.4, 0.6), ramp('#5a1030', '#8a1c40', '#c8324e', '#f0707a', '#ffc0c0'), 'ball')
    # a mão: o dedo aponta para quem olha
    i.part(i.poly((-1, 33), (0.4, 27.4), (3, 25.6), (12.6, 26.4), (13.6, 33)), CLOTH, tone=3)
    i.part(i.poly((2.6, 26), (4.4, 23), (12.4, 23.4), (13.4, 27), (12, 31), (5, 31.4), (2.8, 29.4)), SKIN, 'ball', r=0.3)
    for x, y in ((11.9, 25.2), (11.7, 27.4), (10.7, 29.5)):
        i.part(i.ell(x, y, 1.8, 1.2), SKIN, 'ball')
    i.part(i.poly((2, 28.6), (3.4, 26.8), (8, 28.4), (8.4, 30.2), (6.6, 31.2), (3, 30.8)), SKIN, 'ball', r=0.3)
    i.part(i.ell(6.8, 23.4, 2.7, 3.2), SKIN, 'ball', r=0.3)
    i.part(i.ell(6.7, 22.6, 1.8, 1.9), SKIN, tone=3)
    i.flat(i.ell(6.4, 22, 0.8, 0.7), SKIN[4])


def main():
    out = Path(sys.argv[1])
    out.mkdir(exist_ok=True)
    i = Icon(SIZE)
    merchant(i)
    Image.fromarray(i.px).save(out / 'merchant.png', optimize=True)


if __name__ == '__main__':
    main()
