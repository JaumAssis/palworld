"""Gera os ícones detalhados do menu, do celular, dos boosts e do Sacrifício do Palidle (arte própria).

Uso: python scripts/palidle_icons.py src/idle/icons      (de frontend/; precisa de pillow e numpy)

Cada ícone é desenhado em um espaço de 32 x 32 e sai em dois tamanhos: o de 28 pontos aparece 2 vezes maior
(celular, loja e roleta) e o de 36, ponto por ponto (menu) ou menor (buffs e botões). As duas folhas têm os
ícones em fila, na ordem de ICONS, que é a mesma de ART em Icon.jsx.
Depois deste, rode scripts/palidle_boosts.py, que troca os três ícones de boost de XP pelos do jogo.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SIZES = (28, 36)
FINE = 8  # quanto o desenho é maior antes de virar pontos
INK = (31, 18, 32)


def ramp(*colors):
    return np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in colors], np.uint8)


RED = ramp('#7a1f35', '#a82e40', '#d2464c', '#ee6f5f', '#ffab8c')
CREAM = ramp('#b08a68', '#d9bd92', '#f2e2bd', '#fff6dd', '#ffffff')
WOOD = ramp('#4c2a24', '#713f2c', '#985a36', '#c0804a', '#e6b074')
GOLD = ramp('#8a4a1e', '#c0741f', '#eaa52e', '#ffd257', '#fff3b0')
STEEL = ramp('#46506e', '#6f7e9c', '#9dacc6', '#ced9e8', '#ffffff')
BLUE = ramp('#1b2f6e', '#2a4fa0', '#3f7bd0', '#6eb0f0', '#bfe4ff')
GREEN = ramp('#245a3c', '#35814a', '#54ab58', '#86cf70', '#c8f0a0')
SEA = ramp('#1f5f92', '#2f86bc', '#4fb0dc', '#8ad8f0', '#d0f6ff')
SKIN = ramp('#9c5a3e', '#cd8a5e', '#efb687', '#ffd8ae', '#fff0d8')
FUR = ramp('#8a3a1c', '#c0601f', '#ec8f30', '#ffbb5a', '#ffe3a0')
GHOST = ramp('#4a3478', '#6d50a6', '#9676cc', '#c0a4ea', '#e9dcff')
BLOOD = ramp('#6a0f22', '#96192c', '#c92a3a', '#ee5a55', '#ffa594')


class Icon:
    def __init__(self, n):
        self.n, self.k = n, n / 32
        self.px = np.zeros((n, n, 4), np.uint8)

    # ---- Formas, no espaço de 32 x 32.
    def _mask(self, draw):
        im = Image.new('L', (self.n * FINE, self.n * FINE))
        draw(ImageDraw.Draw(im), self.k * FINE)
        return np.asarray(im.resize((self.n, self.n), Image.BOX)) > 127

    def poly(self, *points):
        return self._mask(lambda d, k: d.polygon([(x * k, y * k) for x, y in points], fill=255))

    def rect(self, x0, y0, x1, y1, r=0):
        return self._mask(lambda d, k: d.rounded_rectangle((x0 * k, y0 * k, x1 * k - 1, y1 * k - 1), r * k, fill=255))

    def ell(self, cx, cy, a, b=None):
        b = b or a
        return self._mask(lambda d, k: d.ellipse(((cx - a) * k, (cy - b) * k, (cx + a) * k - 1, (cy + b) * k - 1), fill=255))

    def line(self, *points, w=1.2):
        def draw(d, k):
            width = max(w * k, FINE)
            d.line([(x * k, y * k) for x, y in points], fill=255, width=round(width), joint='curve')
            for x, y in points:
                d.ellipse((x * k - width / 2, y * k - width / 2, x * k + width / 2, y * k + width / 2), fill=255)
        return self._mask(draw)

    # ---- Tinta.
    def flat(self, mask, color):
        self.px[mask] = (*color, 255)

    def body(self, mask, colors, tone=2, slope=1.0, rim=True):
        """Um tom que clareia para cima e para a esquerda, com fio de luz e de sombra nas bordas."""
        ys, xs = np.nonzero(mask)
        if len(ys) == 0:
            return
        yy, xx = np.mgrid[0:self.n, 0:self.n]
        down = (yy - ys.min()) / max(1, np.ptp(ys)) * 0.6 + (xx - xs.min()) / max(1, np.ptp(xs)) * 0.4
        level = np.round(tone + (0.5 - down) * 1.6 * slope).astype(int)
        if rim:
            p = np.pad(mask, 1)
            level = level + (~p[:-2, 1:-1] | ~p[1:-1, :-2]) - (~p[2:, 1:-1] | ~p[1:-1, 2:])
        self.px[mask, :3] = colors[np.clip(level, 0, 4)[mask]]
        self.px[mask, 3] = 255

    def ball(self, mask, colors, r=0.2):
        """Volume arredondado."""
        blur = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(self.n * r * 0.5))
        gy, gx = np.gradient(np.asarray(blur, float) / 255 * self.n * r)
        light = (gx + gy * 1.15) / np.sqrt(1 + gx ** 2 + gy ** 2)
        self.px[mask, :3] = colors[np.clip(np.round(2.1 + light * 2.4), 0, 4).astype(int)[mask]]
        self.px[mask, 3] = 255

    def edge(self, mask, color=INK):
        """Contorno por dentro do desenho, em volta de uma parte dele."""
        p = np.pad(mask, 1)
        self.flat((p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~mask, color)

    def part(self, mask, colors, how='body', **options):
        self.edge(mask)
        getattr(self, how)(mask, colors, **options)
        return mask

    def done(self):
        """O contorno de fora, só onde está vazio."""
        solid = self.px[..., 3] > 0
        p = np.pad(solid, 1)
        around = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~solid
        self.flat(around, INK)
        return self.px


# ---- Os ícones.
def shop(i):
    """Barraca de feira, com um toldo listrado e mercadoria no balcão."""
    i.flat(i.rect(4, 10, 28, 24), ramp('#3a2338')[0])
    i.body(i.rect(6, 12, 26, 17), ramp('#2a1830', '#3a2338', '#4a2e44', '#5c3b50', '#6e4a5c'), tone=1)
    for x in (4, 25.5):
        i.part(i.rect(x, 9, x + 2.6, 30), WOOD, tone=3)
    counter = i.part(i.rect(2, 21, 30, 30), WOOD)
    for y in (24.6, 27.4):
        i.flat(i.rect(3, y, 29, y + 1) & counter, WOOD[1])
    i.part(i.rect(1.4, 19.4, 30.6, 22.4), WOOD, tone=4)
    # mercadoria: uma esfera, um frasco e uma fruta
    i.part(i.ell(10.2, 16.6, 2.9), BLUE, 'ball')
    i.flat(i.rect(7.8, 16.2, 12.6, 17.2) & i.ell(10.2, 16.6, 2.9), CREAM[3])
    i.part(i.poly((14.8, 13.4), (17.4, 13.4), (17.4, 15), (18.8, 17), (18.8, 19.4), (13.4, 19.4), (13.4, 17), (14.8, 15)), GREEN, tone=3)
    i.part(i.ell(22.2, 17.2, 2.4), RED, 'ball')
    # toldo
    for n in range(5):
        x0, x1 = 1 + n * 6, 7 + n * 6
        t0, t1 = 4.5 + n * 4.6, 9.1 + n * 4.6
        colors = RED if n % 2 == 0 else CREAM
        stripe = i.poly((t0, 2), (t1, 2), (x1, 9.6), (x0, 9.6)) | i.ell((x0 + x1) / 2, 9.8, 3, 3.2)
        i.body(stripe, colors, tone=3 if n < 3 else 2)
        i.flat(i.ell((x0 + x1) / 2, 9.8, 3, 3.2) & i.rect(0, 11.4, 32, 14), colors[1])
    i.body(i.rect(3.6, 1, 28.4, 3.2, 1), GOLD, tone=3)


def journal(i):
    """Diário aberto, com linhas escritas e uma pena."""
    i.part(i.poly((1.5, 9), (15, 10.5), (16, 11.5), (17, 10.5), (30.5, 9), (30.5, 28), (17, 29.5), (16, 30.5), (15, 29.5), (1.5, 28)), WOOD, tone=2)
    left = i.part(i.poly((3.4, 6), (9, 5.4), (13.4, 6.4), (15.6, 8.4), (15.6, 27.6), (12.6, 26), (8, 25.4), (3.4, 26)), CREAM, tone=3, slope=0.5)
    right = i.part(i.poly((28.6, 6), (23, 5.4), (18.6, 6.4), (16.4, 8.4), (16.4, 27.6), (19.4, 26), (24, 25.4), (28.6, 26)), CREAM, tone=2, slope=0.6)
    i.flat(i.poly((13.6, 7), (15.6, 8.4), (15.6, 27.6), (13.6, 26.4)) & left, CREAM[1])
    i.flat(i.poly((16.4, 8.4), (17.6, 7.4), (17.6, 26.6), (16.4, 27.6)) & right, CREAM[1])
    ink = ramp('#5a6fa8')[0]
    for n, y in enumerate((9.4, 12.4, 15.4, 18.4, 21.4)):
        i.flat(i.line((5.6, y), (12 if n != 4 else 9, y + 0.7), w=1.1), ink)
    i.flat(i.line((19.6, 10.2), (25.6, 9.4), w=1.1), ink)
    i.flat(i.line((19.6, 13.2), (22.6, 12.8), w=1.1), ink)
    i.flat(i.rect(6, 3.6, 8.2, 11), RED[3])
    # pena
    quill = i.poly((30.6, 1.2), (31, 6), (28.6, 12.6), (23.4, 19), (21.6, 20.4), (21.8, 17), (24, 9.6), (27.4, 4))
    i.part(quill, BLUE, tone=3)
    i.flat(i.line((29.6, 3.6), (26, 11), (21.6, 20.6), w=1), BLUE[4])
    i.flat(i.line((21.8, 20), (20.2, 23.6), w=1.4), INK)


def treasure_map(i):
    """Mapa dobrado em três, com terra, mar, uma trilha e o destino."""
    folds = ((1.5, 6.5, 11, 3), (11, 3, 21, 6.5), (21, 6.5, 30.5, 3))
    for n, (x0, y0, x1, y1) in enumerate(folds):
        tall = 22.5
        sheet = i.poly((x0, y0), (x1, y1), (x1, y1 + tall), (x0, y0 + tall))
        i.body(sheet, CREAM, tone=2 if n % 2 else 3, slope=0.3)
        inner = i.poly((x0 + 1.4 * (n == 0), y0 + 1.7), (x1 - 1.4 * (n == 2), y1 + 1.7), (x1 - 1.4 * (n == 2), y1 + tall - 1.9), (x0 + 1.4 * (n == 0), y0 + tall - 1.9))
        i.body(inner, GREEN, tone=2 if n % 2 else 3, slope=0.3, rim=False)
        sea = (i.ell(5, 24, 8.4, 7) | i.ell(27, 9, 5, 4.4)) & inner
        i.body(sea, SEA, tone=2 if n % 2 else 3, slope=0.2, rim=False)
        shore = (i.ell(5, 24, 9.6, 8.2) | i.ell(27, 9, 6.2, 5.6)) & inner & ~sea
        i.flat(shore, CREAM[2 if n % 2 else 3])
        if n:
            i.flat(i.line((x0, y0 + 0.6), (x0, y0 + tall - 0.6), w=1), CREAM[1])
    # montanhas
    for x, y in ((6.2, 13.4), (9.4, 11.6)):
        i.flat(i.poly((x - 2.8, y + 2.4), (x, y - 3), (x + 2.8, y + 2.4)), WOOD[2])
        i.flat(i.poly((x - 1.1, y - 0.8), (x, y - 3), (x + 1.1, y - 0.8)), CREAM[4])
    # trilha pontilhada e o destino
    for x, y in ((13, 22.4), (15.4, 20.4), (17.4, 18), (19.6, 16.8)):
        i.flat(i.ell(x, y, 0.8), CREAM[4])
    pin = i.poly((20, 13.6), (26.4, 13.6), (23.2, 21.6)) | i.ell(23.2, 12.6, 3.7)
    i.part(pin, RED, 'ball')
    i.flat(i.ell(23.2, 12.5, 1.5), CREAM[4])


def paldex(i):
    """A Palpédia: livro grosso de capa vermelha, com cantos de ouro e uma pata gravada."""
    i.part(i.poly((4, 27), (4, 5), (7, 2), (27, 2), (27, 30), (7, 30)), RED, tone=1)
    i.part(i.poly((5.6, 27), (8, 25), (28, 25), (28, 29), (8, 29)), CREAM, tone=3)
    for y in (26.4, 27.8):
        i.flat(i.line((9, y), (27.4, y), w=0.9), CREAM[1])
    cover = i.part(i.rect(7.4, 1.6, 28.4, 25), RED, tone=2)
    i.flat(i.rect(9, 1.6, 10.2, 25) & cover, RED[1])
    for pts in (((23.4, 1.6), (28.4, 1.6), (28.4, 6.6)), ((23.4, 25), (28.4, 25), (28.4, 20))):
        i.part(i.poly(*pts), GOLD, tone=3)
    # pata gravada na capa, no vermelho mais escuro dela
    i.flat(i.ell(18, 16.6, 4.4, 3.5) | i.ell(18, 14.6, 2.9, 2.4), RED[0])
    for x, y in ((12.7, 12.2), (16, 9), (20, 9), (23.3, 12.2)):
        i.flat(i.ell(x, y, 1.6, 2.1), RED[0])
    # marcador
    i.part(i.poly((12, 24.6), (15, 24.6), (15, 31), (13.5, 29.4), (12, 31)), GOLD, tone=3)


def wiki(i):
    """A Wiki: medalhão azul de borda de ouro, com uma interrogação em relevo."""
    i.ball(i.ell(16, 16, 14.8), GOLD, r=0.3)
    i.part(i.ell(16, 16, 11.4), BLUE, 'ball')
    for x, y in ((16, 2.9), (16, 29.1), (2.9, 16), (29.1, 16)):
        i.flat(i.ell(x, y, 1.1), GOLD[4] if x + y < 32 else GOLD[0])
    mark = i.line((11.6, 12.2), (12.4, 9.8), (15, 8.4), (18, 8.6), (20.2, 10.6), (20, 13.2), (17.4, 15.4), (16.2, 17), (16.2, 18.6), w=3.3) | i.ell(16.2, 23, 2.1)
    i.part(mark, ramp('#c0741f', '#eaa52e', '#ffe08a', '#fff6dd', '#ffffff'), tone=3)


def up_arrow(i, x, y, colors=GREEN):
    i.part(i.poly((x, y - 6), (x + 5.6, y), (x + 2.5, y), (x + 2.5, y + 5.6), (x - 2.5, y + 5.6), (x - 2.5, y), (x - 5.6, y)), colors, tone=3)


def player_xp(i):
    """O treinador, de boné, e a seta de quem sobe de nível."""
    i.part(i.poly((2, 30), (2.6, 25), (6, 21.8), (18, 21.8), (21.6, 25), (22, 30)), BLUE, tone=2)
    i.part(i.poly((8.6, 21), (15.6, 21), (12, 26)), CREAM, tone=3)
    head = i.part(i.rect(5.4, 8, 18.6, 21.6, 5), SKIN, 'ball')
    i.flat(i.poly((5.4, 11), (6.8, 11), (6.6, 16), (5.4, 17)) & head, WOOD[1])
    i.flat(i.poly((18.6, 11), (17.2, 11), (17.4, 16), (18.6, 17)) & head, WOOD[1])
    for x in (9.4, 14.6):
        i.flat(i.rect(x - 0.9, 13.8, x + 0.9, 17), INK)
    cap = i.poly((4.4, 11.6), (4.8, 6.8), (8, 3), (12, 2), (16, 3), (19.2, 6.8), (19.6, 11.6))
    i.part(cap, RED, 'ball')
    i.part(i.rect(3, 10, 21, 12.6, 1.2), RED, tone=3)
    i.part(i.ell(12, 6.8, 2.2), CREAM, tone=4)
    up_arrow(i, 25, 22.6)


def pal_xp(i):
    """Um Pal de orelhas em pé e a mesma seta."""
    for side in (-1, 1):
        i.part(i.poly((12 + side * 3, 9), (12 + side * 10.4, 1.4), (12 + side * 10, 13)), FUR, tone=2)
        i.flat(i.poly((12 + side * 5.8, 8.4), (12 + side * 9, 4.6), (12 + side * 8.8, 10.4)), RED[2])
    head = i.part(i.ell(12, 16.6, 10.6, 9.8), FUR, 'ball')
    i.flat(i.ell(12, 21.4, 5.6, 3.9) & head, CREAM[3])
    i.flat(i.poly((10, 7.4), (14, 7.4), (12, 12.6)) & head, FUR[1])
    for x in (7.43, 16.57):
        i.flat(i.ell(x, 15.8, 1.7, 2.5), INK)
        i.flat(i.ell(x - 0.6, 14.8, 0.7), CREAM[4])
    i.flat(i.poly((10.2, 18.8), (13.8, 18.8), (12, 20.8)), INK)
    i.flat(i.line((9.8, 22.2), (12, 21.6), (14.2, 22.2), w=1), WOOD[1])
    up_arrow(i, 25.2, 24.4)


def star(cx, cy, r, inner=0.5):
    a = [np.pi * n / 5 - np.pi / 2 for n in range(10)]
    return [(cx + np.cos(t) * r * (1 if n % 2 == 0 else inner), cy + np.sin(t) * r * (1 if n % 2 == 0 else inner)) for n, t in enumerate(a)]


def both_xp(i):
    """Estrela de XP dobrado, com as duas setas."""
    pts = star(16, 14.6, 14.4, 0.52)
    i.part(i.poly(*pts), GOLD, tone=2)
    # facetas: cada ponta tem um lado claro e um escuro
    for n in range(0, 10, 2):
        i.flat(i.poly((16, 14.6), pts[n], pts[(n + 9) % 10]) & i.poly(*star(16, 14.6, 13, 0.5)), GOLD[4] if n in (0, 8) else GOLD[3])
        i.flat(i.poly((16, 14.6), pts[n], pts[(n + 1) % 10]) & i.poly(*star(16, 14.6, 13, 0.5)), GOLD[1] if n in (4, 6) else GOLD[2])
    up_arrow(i, 6.6, 24.6, BLUE)
    up_arrow(i, 25.4, 24.6, GREEN)


def cleaver(i):
    """Cutelo de açougueiro, de lâmina larga e cabo de madeira."""
    handle = i.part(i.poly((19.4, 18.8), (23, 15.6), (30.8, 25), (30.4, 28.6), (27.6, 30.4)), WOOD, tone=2)
    for x, y in ((23.2, 20.2), (26.8, 24.6)):
        i.flat(i.ell(x, y, 1) & handle, GOLD[3])
    i.part(i.poly((17.8, 18.6), (22.4, 14), (24.4, 16.4), (20, 21)), GOLD, tone=2)
    blade = i.part(i.poly((1.6, 13.8), (13, 1.8), (16.4, 2), (24, 13), (18.6, 19.6), (9.8, 26.6), (6.8, 25.6)), STEEL, tone=2, slope=1.2)
    # fio da lâmina, brilho, furo e sangue
    i.flat(i.poly((1.6, 13.8), (3.6, 12), (11.4, 23.6), (9.8, 26.6), (6.8, 25.6)) & blade, STEEL[4])
    i.flat(i.line((8.6, 9.6), (16, 20.4), w=1.1) & blade, STEEL[3])
    i.flat(i.line((12, 6.4), (19.6, 17.2), w=1.1) & blade, STEEL[1])
    i.part(i.ell(15, 6.4, 1.4), ramp('#1f1220', '#1f1220', '#1f1220', '#1f1220', '#1f1220'), rim=False)
    gore = (i.ell(5.6, 19.6, 4.4, 3) | i.ell(9.4, 23.8, 3.4, 3.2) | i.ell(3.6, 14.8, 2.4)) & blade
    i.body(gore, BLOOD, tone=2)
    i.part(i.ell(4.6, 28.6, 1.6, 2), BLOOD, tone=3)


def horror(i):
    """Ato horripilante: Pal pálido aos gritos, com as patas no rosto."""
    for side in (-1, 1):
        i.part(i.poly((16 + side * 3.4, 6.6), (16 + side * 12.4, 0.8), (16 + side * 11.6, 12)), GHOST, tone=2)
        i.flat(i.poly((16 + side * 6.8, 6.4), (16 + side * 10.6, 3.8), (16 + side * 10, 9.4)), GHOST[0])
    face = i.part(i.poly((16, 3.4), (22.4, 4.6), (27, 9.4), (27.6, 15.6), (25, 22), (21.6, 28.6), (16, 30.8), (10.4, 28.6), (7, 22), (4.4, 15.6), (5, 9.4), (9.6, 4.6)), GHOST, 'ball')
    # olheiras, olhos arregalados e pupilas miúdas
    for side in (-1, 1):
        x = 16 + side * 5.2
        i.flat(i.ell(x, 13.2, 4.4, 4.9) & face, GHOST[1])
        i.flat(i.ell(x, 12.9, 3.6, 4), INK)
        i.flat(i.ell(x, 12.9, 2.8, 3.2), CREAM[4])
        i.flat(i.ell(x - side * 0.4, 13.4, 1), BLOOD[1])
        i.flat(i.line((x - side * 2.6, 6.6), (x + side * 2.4, 7.8), w=1.2), GHOST[0])
    # a boca do grito
    i.flat(i.ell(16, 23.6, 4, 5.4), INK)
    i.flat(i.ell(16, 23.6, 3.1, 4.5), BLOOD[0])
    i.flat(i.ell(16, 26.4, 2.2, 1.7), BLOOD[3])
    i.flat(i.rect(13.8, 19.4, 15.2, 21.2) | i.rect(16.8, 19.4, 18.2, 21.2), CREAM[4])
    # patas
    for side in (-1, 1):
        i.part(i.ell(16 + side * 11.4, 24, 3.6, 4.8), GHOST, 'ball')
        for y in (21.8, 24.2):
            i.flat(i.line((16 + side * 9.2, y), (16 + side * 11, y + 0.3), w=0.9), GHOST[0])


def loot(i):
    """Itens: caixote de madeira com minério, folha e osso."""
    i.part(i.ell(9.4, 11.4, 5, 4.8), STEEL, 'ball')
    for x, y in ((7.8, 10), (11, 12.4), (10.4, 8.4)):
        i.flat(i.ell(x, y, 1.1), FUR[2])
    i.part(i.poly((12.6, 16), (13.4, 7), (18, 1.8), (20.4, 6.6), (19.6, 16)), GREEN, tone=3)
    i.flat(i.line((17.6, 4.6), (16, 15), w=1), GREEN[1])
    i.part(i.line((21.4, 16), (25.6, 6.6), w=3) | i.ell(24.4, 5, 2) | i.ell(27.6, 6.4, 2), CREAM, tone=3)
    i.part(i.rect(3, 15, 29, 30.4), WOOD, tone=1)
    for y in (15, 20.2, 25.4):
        i.part(i.rect(3, y, 29, y + 4.2), WOOD, tone=2)
    for x in (3, 25):
        i.part(i.rect(x, 14, x + 4, 30.8), WOOD, tone=3)
        for y in (17, 22.3, 27.5):
            i.flat(i.ell(x + 2, y, 0.8), WOOD[0])
    i.part(i.rect(12, 19, 20, 26.4), GOLD, tone=3)
    i.flat(i.ell(16, 22, 1.4) | i.rect(15.4, 22, 16.8, 25), INK)


def leaders(i):
    """Estandarte de um líder: pano roxo com uma chave dourada, pendurado em uma lança."""
    violet = ramp('#3c1f66', '#5a3192', '#7d4bc0', '#a77ce0', '#d8bcff')
    i.part(i.rect(2, 3.6, 30, 6.8, 1), WOOD, tone=3)
    for x in (2.6, 29.4):
        i.part(i.ell(x, 5.2, 2.4), GOLD, 'ball')
    cloth = i.part(i.poly((5, 6.4), (27, 6.4), (27, 26), (21.6, 23.4), (16, 31), (10.4, 23.4), (5, 26)), violet, slope=0.8)
    i.flat(i.rect(5, 6.4, 27, 8) & cloth, violet[0])
    i.body((i.line((6.4, 8), (6.4, 23.8), (10.6, 21.4), (16, 28.6), (21.4, 21.4), (25.6, 23.8), (25.6, 8), w=1.3)) & cloth, GOLD, tone=2, rim=False)
    ring = i.ell(16, 12.4, 4.6) & ~i.ell(16, 12.4, 1.9)
    i.part(i.rect(14.7, 16, 17.3, 24.6), GOLD, tone=3)
    i.part(i.rect(17, 19.4, 20.4, 21.2), GOLD)
    i.part(i.rect(17, 22.4, 21, 24.4), GOLD)
    i.part(ring, GOLD, tone=3)


def palisade(i):
    """Muro de estacas de madeira: a Invasão."""
    for n, (x, y) in enumerate(((2, 9), (8, 5), (14, 2), (20, 6), (26, 9.5))):
        i.part(i.poly((x - 0.4, y + 5), (x + 2.4, y), (x + 5.2, y + 5), (x + 5.2, 29.4), (x - 0.4, 29.4)), WOOD, tone=2 + n % 2)
        i.body(i.poly((x + 0.4, y + 4.6), (x + 2.4, y + 1), (x + 4.4, y + 4.6)), CREAM, tone=2, rim=False)
    for y in (13.4, 22.6):
        i.part(i.rect(0.8, y, 31.2, y + 3.4, r=0.6), WOOD, tone=1)
        for x in (4.4, 10.4, 16.4, 22.4, 28.4):
            i.flat(i.ell(x, y + 1.7, 0.8), STEEL[4])


def thief(i):
    """Rosto com máscara e gorro: o debuff Ladrão."""
    i.part(i.ell(16, 17.4, 10.4, 11), SKIN, 'ball')
    i.part(i.ell(16, 11, 11.4, 8.6) & i.rect(3, 1, 29, 12.6), STEEL, tone=0)
    i.part(i.rect(3.8, 10, 28.2, 13.4, r=1), RED, tone=2)
    i.part(i.rect(4.6, 14.6, 27.4, 20.6, r=2.4), np.array([INK, (52, 40, 60), (70, 56, 80), (92, 76, 102), (120, 102, 130)], np.uint8), tone=1, rim=False)
    for x in (11.2, 20.8):
        i.flat(i.ell(x, 17.4, 2.7, 1.7), CREAM[4])
        i.flat(i.ell(x + 0.7, 17.4, 1), INK)
    i.flat(i.line((12.4, 24.6), (16, 25.6), (20, 23.8), w=1.1), INK)


def market(i):
    """Bandeira de pirata: o Mercado Clandestino."""
    i.part(i.rect(3.4, 2.4, 6.2, 31), WOOD, tone=3)
    i.part(i.ell(4.8, 2.8, 2), GOLD, 'ball')
    cloth = np.array([INK, (44, 36, 56), (62, 52, 78), (86, 74, 104), (118, 104, 136)], np.uint8)
    flag = i.part(i.poly((6.2, 4.6), (12, 3.4), (18, 5), (24, 6), (30.4, 4.4), (29, 13), (30.4, 22.4), (24, 24), (18, 23), (12, 21.4), (6.2, 22.6)), cloth, tone=2)
    for x in (12, 24):
        i.flat(i.line((x, 4), (x - 0.4, 23), w=0.9) & flag, cloth[1])
    for a, b in (((11.4, 18.6), (24.8, 12.4)), ((11.4, 12.4), (24.8, 18.6))):
        i.part(i.line(a, b, w=1.6), CREAM, tone=2)
    i.part(i.ell(18.1, 11.8, 5, 4.6) | i.rect(15.4, 13, 20.8, 18.2, r=1), CREAM, tone=3)
    for x in (16, 20.2):
        i.flat(i.ell(x, 12.2, 1.5), INK)
    i.flat(i.rect(17.6, 14, 18.7, 15.3), INK)
    for x in (16.8, 19.2):
        i.flat(i.rect(x - 0.3, 16.4, x + 0.5, 18.4), INK)


def colosseum(i):
    """O estádio, com arcos e o portão, e uma flâmula em cima."""
    stone = ramp('#8a5a44', '#b98660', '#dcb384', '#f3d9ae', '#fff3d8')
    i.part(i.rect(15.2, 1, 16.8, 9), WOOD, tone=3)
    i.part(i.poly((16.8, 1.4), (25, 3.8), (16.8, 6.4)), RED, tone=3)
    bowl = i.part(i.poly((2, 9.6), (7, 8), (16, 7.4), (25, 8), (30, 9.6), (30, 28.4), (16, 30), (2, 28.4)), stone, tone=2)
    i.flat(i.ell(16, 9.6, 12.4, 1.7), stone[0])
    i.flat(i.rect(2, 18, 30, 19.2) & bowl, stone[0])
    i.flat(i.rect(2, 19.2, 30, 20.4) & bowl, stone[4])
    for x in (6, 11, 16, 21, 26):
        i.flat(i.ell(x, 14, 1.5) | i.rect(x - 1.5, 14, x + 1.5, 17.2), INK)
    for x in (6, 26):
        i.flat(i.ell(x, 23.4, 1.5) | i.rect(x - 1.5, 23.4, x + 1.5, 27.4), INK)
    i.part(i.ell(16, 24, 4.4) | i.rect(11.6, 24, 20.4, 30), GOLD, tone=2)
    i.flat(i.ell(16, 24.4, 2.7) | i.rect(13.3, 24.4, 18.7, 30), INK)


def champion(i):
    """Um troféu com a coroa de louros."""
    for side in (-1, 1):
        for n in range(5):
            a = np.radians(64 - n * 30)
            x, y = 16 + side * np.cos(a) * 12.4, 15 + np.sin(a) * 11.6
            i.part(i.ell(x, y, 2.5, 3.1), GREEN, tone=2 + n % 2)
    i.part(i.line((9.6, 9.4), (7.6, 12), (11.6, 16.4), w=2) | i.line((22.4, 9.4), (24.4, 12), (20.4, 16.4), w=2), GOLD, tone=1)
    i.part(i.rect(14.4, 18, 17.6, 24.4), GOLD, tone=1)
    i.part(i.poly((9.4, 6), (22.6, 6), (21.6, 14.6), (16, 20), (10.4, 14.6)), GOLD, tone=2)
    i.part(i.rect(8.6, 4.4, 23.4, 7.2, 1), GOLD, tone=3)
    i.flat(i.poly((16, 8.6), (17.3, 11), (19.8, 11.3), (17.9, 13), (18.5, 15.6), (16, 14.2), (13.5, 15.6), (14.1, 13), (12.2, 11.3), (14.7, 11)), RED[2])
    i.part(i.rect(10.4, 24, 21.6, 29.4, 1), WOOD, tone=2)
    i.flat(i.rect(13, 25.8, 19, 27.4), GOLD[3])


def maid(i):
    """O vestido de faxineira, da loja de Skins."""
    black, white = ramp('#14141e', '#23232f', '#343444', '#4c4c60', '#74748a'), ramp('#8a96b4', '#b8c4da', '#e2e8f2', '#f6f8fc', '#ffffff')
    for s in (-1, 1):
        i.part(i.ell(16 + s * 7.2, 9, 3.8, 3.8), black, 'ball')
        i.part(i.rect(16 + s * 8.6 - 2.6, 11.4, 16 + s * 8.6 + 2.6, 13.8, 1), white, tone=3)
    i.part(i.poly((11, 6), (21, 6), (20.4, 16), (11.6, 16)), black, tone=2)
    i.part(i.poly((11.6, 15), (20.4, 15), (28.4, 27), (3.6, 27)), black, tone=2)
    for n in range(7):
        i.part(i.ell(4.9 + n * 3.7, 27.4, 2.3, 2.2), white, tone=3)
    i.part(i.poly((13, 9.6), (19, 9.6), (19, 15), (22.6, 23.4), (9.4, 23.4), (13, 15)), white, tone=3)
    i.part(i.rect(11, 14.2, 21, 16.4), white, tone=4)
    i.part(i.poly((16, 7), (11.4, 4.2), (11.4, 9.8)) | i.poly((16, 7), (20.6, 4.2), (20.6, 9.8)), RED, tone=3)
    i.part(i.ell(16, 7, 1.5), RED, tone=4)


def quests(i):
    """Mapa de pirata: pergaminho enrolado nas pontas, a caveira, o caminho pontilhado e o X."""
    paper = ramp('#9c6a34', '#c8964e', '#e8c47c', '#f7dfa4', '#fff2cc')
    i.part(i.poly((5, 6), (27, 6), (26, 11), (27.4, 16), (26, 21), (27, 27), (5, 27), (6, 21), (4.6, 16), (6, 11)), paper, tone=3, slope=0.6)
    for y in (5.4, 27):
        i.part(i.rect(2, y - 2.6, 30, y + 2.4, 2.4), paper, tone=2)
        for x in (4, 28):
            i.part(i.ell(x, y, 2, 2.4), paper, tone=0)
    # a caveira
    bone = ramp('#8a7a70', '#c8bcae', '#f2ece0', '#ffffff', '#ffffff')
    i.part(i.ell(11, 12.4, 3.6, 3.2) | i.rect(9.2, 14, 12.8, 17), bone, tone=3)
    for x in (9.6, 12.4):
        i.flat(i.ell(x, 12.6, 1), INK)
    # o caminho e o X
    for x, y in ((16.4, 14.4), (19.6, 12.4), (22.6, 14), (22.4, 17.4)):
        i.flat(i.ell(x, y, 1), ramp('#5a2e1c')[0])
    i.part(i.line((15.6, 18.4), (21.4, 23), w=2.2) | i.line((21.4, 18.4), (15.6, 23), w=2.2), RED, tone=2)


ICONS = {
    'shop': shop, 'journal': journal, 'map': treasure_map, 'book': paldex, 'help': wiki,
    'playerXp': player_xp, 'palXp': pal_xp, 'bothXp': both_xp, 'cleaver': cleaver, 'fright': horror, 'loot': loot, 'leaders': leaders, 'raid': palisade, 'thief': thief, 'market': market,
    'colosseum': colosseum, 'champion': champion, 'skins': maid, 'quests': quests,
}


# ---- A roleta: moldura parada, que tem luz e sombra. As fatias giram e são pintadas em Wheel.jsx.
WHEEL = 144


def wheel_frame():
    yy, xx = np.mgrid[0:WHEEL, 0:WHEEL] - (WHEEL / 2 - 0.5)
    far = np.hypot(xx, yy)
    px = np.zeros((WHEEL, WHEEL, 4), np.uint8)
    light = -(xx * 0.55 + yy * 0.83) / np.maximum(far, 1)  # 1 no alto à esquerda

    def ring(low, high, colors, bend):
        """Anel com relevo. bend: 1 = saliente, -1 = fundo."""
        mask = (far > low) & (far <= high)
        across = (far - (low + high) / 2) / ((high - low) / 2)
        tone = np.clip(np.round(2 + bend * light * across * 2.2), 0, 4).astype(int)
        px[mask, :3] = colors[tone[mask]]
        px[mask, 3] = 255

    def ink(low, high):
        px[(far > low) & (far <= high)] = (*INK, 255)

    ink(70.5, 72)
    ring(66.5, 70.5, GOLD, 1)
    ink(65.5, 66.5)
    ring(59.5, 65.5, WOOD, 1)
    ink(58.5, 59.5)
    ring(56.5, 58.5, GOLD, -1)
    ink(55.5, 56.5)
    # sombra da moldura sobre as fatias
    shade = (far <= 55.5) & (far > 52) & (light > -0.2)
    px[shade] = (*INK, 90)
    # lâmpadas em volta
    for n in range(16):
        a = np.pi * 2 * n / 16
        d = np.hypot(xx - np.sin(a) * 62.5, yy + np.cos(a) * 62.5)
        px[d <= 3.1] = (*INK, 255)
        px[d <= 2.2] = (*(GOLD[4] if n % 2 == 0 else RED[3]), 255)
        d = np.hypot(xx - np.sin(a) * 62.5 + 0.8, yy + np.cos(a) * 62.5 + 0.8)
        px[d <= 0.8] = (255, 255, 255, 255)
    # miolo
    ink(-1, 13.5)
    ring(9, 12.5, GOLD, 1)
    ink(8, 9)
    ring(-1, 8, RED, 1)
    px[np.hypot(xx + 3, yy + 3.4) <= 1.8] = (*RED[4], 255)
    return px


def pointer():
    """A seta do alto, 2 vezes maior na tela."""
    n = 24
    i = Icon(n)
    i.part(i.poly((3, 2), (29, 2), (29, 9), (16, 31), (3, 9)), RED, tone=2)
    i.part(i.rect(3, 1.6, 29, 8.4), GOLD, tone=3)
    i.flat(i.poly((9, 11.4), (13, 11.4), (15, 23)), RED[4])
    return i.done()


def main():
    out = Path(sys.argv[1])
    out.mkdir(exist_ok=True)
    for n in SIZES:
        sheet = np.zeros((n, n * len(ICONS), 4), np.uint8)
        for at, draw in enumerate(ICONS.values()):
            icon = Icon(n)
            draw(icon)
            sheet[:, at * n:(at + 1) * n] = icon.done()
        Image.fromarray(sheet).save(out / f'icons{n}.png', optimize=True)
    Image.fromarray(wheel_frame()).save(out / 'wheel.png', optimize=True)
    Image.fromarray(pointer()).save(out / 'pointer.png', optimize=True)


if __name__ == '__main__':
    main()
