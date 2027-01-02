"""Desenha as peças de cabeça já vestidas no personagem do Palidle (arte própria, com as cores e as formas dos ícones).

Uso, em frontend/: python scripts/palidle_hats.py      (precisa de pillow e numpy)

Escreve src/idle/gear/heads.png e heads.js. Cada peça tem três vistas (frente, direita e costas; a esquerda é a direita
espelhada) e duas camadas: a da frente e a de trás, que só aparece onde a cabeça não cobre.

Coordenadas: x = 0 é o meio da cabeça e y = 0 o topo do cabelo, em pixels do personagem. De frente a cabeça vai de -9 a 9,
de lado de -11 a 11 (o rosto fica à direita, de -4 a 8), os olhos nas linhas 14 a 16 (x = 3 e -3; de lado, 4) e o queixo na 22.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from palidle_icons import FINE, INK, Icon, ramp  # noqa: E402

OUT = Path(__file__).resolve().parents[1] / 'src' / 'idle' / 'gear'
SIZE, HEAD, MIDDLE, COLUMNS = 60, 24, 30, 16
VIEWS = ('front', 'right', 'back')


def T(color, warm=0.12):
    """Cinco tons a partir do do meio: a sombra puxa para o azul e a luz, para o amarelo."""
    c = np.array([int(color[i:i + 2], 16) for i in (1, 3, 5)], float)
    dark, light = np.array([28, 18, 58]), np.array([255, 250, 225])
    mix = lambda to, k: c * (1 - k) + to * k
    return np.array([mix(dark, 0.62), mix(dark, 0.32), c, mix(light, 0.32), mix(light, 0.62 + warm)]).clip(0, 255).astype(np.uint8)


GOLD, STEEL, SILVER, WHITE = T('#dca02c'), T('#8a96ac'), T('#b4c0d2'), ramp('#7c88a8', '#b0bad0', '#dce2ec', '#f4f6fa', '#ffffff')
BLACK, DARK, BROWN, RED = ramp('#14141e', '#20202c', '#30303e', '#464656', '#6a6a7c'), T('#3c4258'), T('#8a5a3a'), T('#cc3038')
CREAM, PINK, CYAN = T('#e8dcc4'), T('#f07ca8'), ramp('#1c6c84', '#34a4b8', '#6ce4e8', '#b0fcf8', '#ffffff')


class Layer(Icon):
    """Uma camada, nas coordenadas da cabeça."""
    def __init__(self):
        super().__init__(SIZE)
        self.k = 1

    def _mask(self, draw):
        im = Image.new('L', (SIZE * FINE, SIZE * FINE))
        draw(Shift(ImageDraw.Draw(im)), FINE)
        return np.asarray(im.resize((SIZE, SIZE), Image.BOX)) > 127

    def ball(self, mask, colors, r=0.2):
        super().ball(mask, colors, r * 0.5)

    def arc(self, y, half, bend, thick, x0=None, x1=None):
        """Faixa que dá a volta na cabeça: desce no meio, como tudo o que se vê um pouco de cima."""
        x0, x1 = -half if x0 is None else x0, half if x1 is None else x1
        xs = np.linspace(x0, x1, 25)
        low = [y + bend * math.sqrt(max(0, 1 - (x / half) ** 2)) for x in xs]
        return self.poly(*zip(xs, low), *reversed([(x, v + thick) for x, v in zip(xs, low)]))

    def above(self, y):
        return self.rect(-30, -24, 30, y)


class Shift:
    """Leva o desenho das coordenadas da cabeça para as do quadro."""
    def __init__(self, draw):
        self.draw = draw

    def _move(self, points):
        return [(x + (MIDDLE + 0.5) * FINE, y + HEAD * FINE) for x, y in points]

    def polygon(self, points, **o):
        self.draw.polygon(self._move(points), **o)

    def line(self, points, **o):
        self.draw.line(self._move(points), **o)

    def ellipse(self, box, **o):
        self.draw.ellipse([v for p in self._move([box[:2], box[2:]]) for v in p], **o)

    def rounded_rectangle(self, box, r, **o):
        self.draw.rounded_rectangle([v for p in self._move([box[:2], box[2:]]) for v in p], r, **o)


class Hat:
    """O que as funções recebem: f é a camada da frente, b a de trás e view a vista."""
    def __init__(self, view):
        self.view, self.f, self.b = view, Layer(), Layer()
        self.front, self.side, self.back = (view == v for v in VIEWS)

    def wide(self, front, side):
        return side if self.side else front

    def spot(self, r, f):
        """Um ponto da cabeça: r para o lado, f para a frente. Devolve o x na vista e o quanto está perto de quem olha."""
        return (f, -r) if self.side else (-r, -f) if self.back else (r, f)

    # ---- Partes que várias peças usam.
    def dome(self, colors, top=-2, low=9, front=10.6, side=12, sag=2, how='ball'):
        """Copa que cobre o cabelo até a linha low."""
        half = self.wide(front, side)
        mask = (self.f.ell(0, low, half, low - top) & self.f.above(low)) | self.f.ell(0, low, half, sag)
        return self.f.part(mask, colors, how)

    def brim(self, colors, y, front, side=None, thick=3, x=0):
        return self.f.part(self.f.ell(x, y, self.wide(front, side or front), thick), colors, 'body', tone=2)

    def band(self, colors, y, front, side, thick=2, sag=2, **o):
        return self.f.part(self.f.arc(y, self.wide(front, side), sag, thick), colors, 'body', **o)

    def hood(self, colors, top=-3, low=22.5, front=12, side=13, face=(7.4, 11.4, 21.6), how='ball', x=0, shape=None):
        """Capuz ou cabeça de bicho: cobre tudo e abre no rosto. face: meia largura e linhas da abertura."""
        f, half = self.f, self.wide(front, side)
        middle = (top + low) / 2
        mask = f.ell(x, middle, half, (low - top) / 2) | f.rect(x - half * 0.86, middle - 2, x + half * 0.86, low - 2.5, 4)
        if shape is not None:
            mask = mask | shape
        hole = self.hole(*face) if face else np.zeros_like(mask)
        f.part(mask & ~hole, colors, how)
        return mask & ~hole

    def hole(self, half, top, low):
        f = self.f
        if self.back:
            return np.zeros((SIZE, SIZE), bool)
        if self.side:
            return f.ell(8.5, (top + low) / 2, 7.2, (low - top) / 2) | f.rect(8.5, top + 0.6, 20, low - 0.6)
        return f.ell(0, (top + low) / 2, half, (low - top) / 2) | f.rect(-half * 0.8, (top + low) / 2 - 3, half * 0.8, (top + low) / 2 + 3, 2)

    def ears(self, colors, r, y, wide, tall, lean=2, inner=None, f=0, tip=None, round_=False):
        """Um par de orelhas ou chifres em cima da cabeça, com a base na linha y."""
        for s in (1, -1):
            x, near = self.spot(s * r, f)
            far = self.side and near < 0
            layer = self.b if far else self.f
            x, way = (x + (5 if far else 0), -lean * 0.6) if self.side else (x, lean * (1 if x > 0 else -1))
            top = (x + way, y - tall)
            shape = layer.ell(x + way / 2, y - tall / 2, wide / 2, tall / 2) if round_ else layer.poly((x - wide / 2, y + 1), (x - wide / 2.2 + way * 0.4, y - tall * 0.5), top, (x + wide / 2.2 + way * 0.4, y - tall * 0.5), (x + wide / 2, y + 1))
            layer.part(shape, colors, 'body', tone=2)
            if tip is not None:
                layer.body(shape & layer.above(y - tall * 0.55), tip, tone=2)
            if inner is not None and not self.back:
                k = 0.5
                core = layer.ell(x + way / 2, y - tall * 0.45, wide * k / 2, tall * 0.32) if round_ else layer.poly((x - wide * k / 2, y - 1), (x + way * 0.8, y - tall * 0.78), (x + wide * k / 2, y - 1))
                layer.flat(core, inner[2])

    def eyes(self, r, y, a, b, white=(255, 255, 255), pupil=INK, dot=0.45, f=9.4):
        """Olhos do bicho, na testa da touca."""
        for s in (1, -1):
            x, near = self.spot(s * r, f)
            if near <= 0:
                continue
            a2 = a * (0.7 if self.side else 1)
            if white is not None:
                self.f.flat(self.f.ell(x, y, a2 + 0.8, b + 0.8), INK)
                self.f.flat(self.f.ell(x, y, a2, b), white)
            self.f.flat(self.f.ell(x + (0.5 if self.side else 0), y, max(0.6, a2 * dot), max(0.6, b * dot * 1.2)), pupil)

    def gem(self, colors, y, a=1.8, b=2.4, f=11):
        x, near = self.spot(0, f)
        if near > 0 or self.side:
            self.f.part(self.f.poly((x, y - b), (x + a, y), (x, y + b), (x - a, y)), colors, 'body', tone=3)

    def done(self):
        """As duas camadas prontas. Da de trás saem os pedacinhos que sobrariam em volta da peça da frente."""
        front, back = self.f.done(), self.b.done()
        left = {(y, x) for y, x in zip(*np.nonzero((back[..., 3] > 0) & (front[..., 3] == 0)))}
        back[front[..., 3] > 0] = 0
        while left:
            piece, edge = [], [left.pop()]
            while edge:
                y, x = edge.pop()
                piece.append((y, x))
                near = {(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1)} & left
                left -= near
                edge.extend(near)
            if sum(back[p][:3].max() > 60 for p in piece) < 14:
                for p in piece:
                    back[p] = 0
        return front, back


# ---------------------------------------------------------------- bichos de pelúcia e capuzes
def lamball(h):
    """Touca de lã: bolinhas em volta do rosto, chifrinhos e orelhas caídas."""
    wool = ramp('#8c7468', '#c4ae9c', '#e8dcca', '#f8f2e6', '#ffffff')
    f = h.f
    half = h.wide(11, 12)
    rim = [(half * math.cos(a), 9.6 + 10.6 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 15)[:-1]]
    inside = [(x, y) for y in (2, 7.5, 13, 18) for x in np.arange(-9 + (y % 2) * 2, 10, 5)]
    whole = f.ell(0, 9.6, half, 11)
    for x, y in rim:
        whole = whole | f.ell(x, y, 3)
    hole = h.hole(8, 10, 21.8)
    whole = whole & ~hole
    f.part(whole, wool, tone=2)
    for x, y in sorted(rim + inside, key=lambda p: -p[1]):
        puff = f.ell(x, y, 3) & whole
        ring = f.ell(x, y, 3.8) & whole & ~puff
        f.flat(ring, wool[1])
        f.ball(puff, wool, r=0.12)
        f.flat(f.ell(x - 0.9, y - 1, 1) & whole, wool[4])
    h.ears(T('#e8a050'), 5, 0.5, 4, 4.5, 1)
    for s in (1, -1):
        x, near = h.spot(s * 11, -1)
        if near < 0 and h.side:
            continue
        way = 0 if h.side else 1 if x > 0 else -1
        f.part(f.poly((x - 1.6, 7), (x + 1.8, 7), (x + 2.2 + way * 1.8, 12), (x + way * 2, 14.5), (x - 1.8 + way, 12)), T('#8c5a4c'), tone=2)


def swee(h):
    """Capa de bolinha felpuda, com as pontas de baixo repicadas e as orelhas azuis."""
    fur = T('#e8dcc0')
    mask = h.hood(fur, low=20, front=12, side=13, face=(8, 10.4, 24))
    f = h.f
    for x in np.arange(-11, 12, 3.6):
        lock = f.poly((x - 1.9, 16), (x + 1.9, 16), (x + 0.4, 22.6)) & ~h.hole(8, 10.4, 24)
        f.flat(lock, fur[2 if x < 4 else 1])
    h.ears(T('#38508c'), 7, 1, 6, 8, 2.5, inner=T('#5c7cc4'))
    for s in (1, -1):
        x, near = h.spot(s * 4, 9)
        if near > 0:
            f.flat(f.rect(x - 0.6, 6.4, x + 0.6, 8.4), INK)
    return mask


def depresso(h):
    """Cabeça de Depresso: olheiras de sono na testa, orelhas roxas e topete."""
    blue = T('#3c94c4')
    h.hood(blue, low=22.4, face=(8.2, 10.6, 21.8))
    f, purple = h.f, T('#8858a4')
    h.f.part(f.poly((-2.4, 0), (-1.6, -7), (1.8, -11), (2.4, -5), (3, 0)), purple, tone=2)
    for s in (1, -1):
        x, near = h.spot(s * 11.6, 0)
        if not (h.side and near < 0):
            f.part(f.ell(x, 9, 2.6, 3.6), purple, 'ball')
        x, near = h.spot(s * 4.6, 9)
        if near > 0:
            f.flat(f.ell(x, 5.4, 3.4, 2.8), blue[0])
            f.flat(f.ell(x, 5.8, 2.6, 1.8), WHITE[3])
            f.flat(f.rect(x - 3.4, 2.6, x + 3.4, 5.2), blue[1])
            f.flat(f.ell(x, 6.2, 1.1), RED[1])


def dumud(h):
    """Cabeça de peixe de boca aberta: o rosto aparece entre os dentes."""
    skin, belly = T('#9c8c4c'), T('#ecdcb4')
    h.hood(skin, top=-3, low=22.5, face=(8, 10.4, 21.4))
    f = h.f
    if not h.back:
        hole = h.hole(8, 10.4, 21.4)
        lip = h.hole(9.8, 8.8, 23) & ~hole & (f.px[..., 3] > 0)
        f.body(lip, belly, tone=3)
        for x in ((-4.8, -1.6, 1.6, 4.8) if h.front else (4, 7.2, 10)):
            f.flat(f.poly((x - 1.2, 9.8), (x + 1.2, 9.8), (x, 12.2)), WHITE[4])
    fin = f.poly((-1.6, -1), (-2.6, -7), (0.6, -12), (2.6, -7), (2, -1)) if not h.side else f.poly((-5, 0), (-8, -7), (-3, -11), (2, -5), (3, -1))
    f.part(fin, T('#d8a838'), tone=2)
    for s in (1, -1):
        x, near = h.spot(s * 12, 1)
        if not (h.side and near < 0):
            f.part(f.poly((x - 2, 14), (x + 2, 13), (x + (3 if x > 0 else -3), 20), (x - 1, 19)), T('#c89c48'), tone=2)
    h.eyes(7.4, 5.4, 2.2, 2.2, f=6)


def gloopie(h):
    """Polvinho roxo: tentáculos enrolados dos lados e pintas brancas."""
    ink = ramp('#120c28', '#1e143c', '#30205c', '#4a3484', '#7c60c0')
    glow = T('#7c44d0')
    for s in (1, -1):
        x, near = h.spot(s * 11, -2)
        layer = h.b if h.side and near < 0 else h.f
        way = -0.6 if h.side else 1 if x > 0 else -1
        layer.part(layer.line((x, 14), (x + way * 1.6, 19), (x + way * 2, 23), w=4.4), glow, tone=2)
        layer.part(layer.ell(x + way * 2.4, 23.4, 2.6), glow, 'ball')
        layer.flat(layer.ell(x + way * 2.4, 23.4, 1), glow[0])
    h.hood(ink, low=20.5, face=(8, 10.4, 24))
    h.ears(glow, 6.4, 0, 5, 6, 2, round_=True, inner=T('#c89cf0'))
    f = h.f
    for r, y in ((4.4, 6.6), (-4.4, 6.6)):
        x, near = h.spot(r, 9)
        if near > 0:
            f.flat(f.ell(x, y, 1.9, 1.7), WHITE[3])
    f.flat(f.ell(-6, 1.6, 1.1) | f.ell(1, 0.4, 0.9), glow[4])


def killamari(h):
    """Lula lilás: saia ondulada na testa e dois tentáculos compridos."""
    skin = T('#a894dc')
    for s in (1, -1):
        x, near = h.spot(s * 9.6, -1)
        layer = h.b if h.side and near < 0 else h.f
        layer.part(layer.line((x, 9), (x + (0.6 if x > 0 else -0.6), 20), w=3.8), WHITE, tone=2)
        layer.part(layer.ell(x + (0.6 if x > 0 else -0.6), 21, 2.4, 3), skin, tone=2)
    h.dome(skin, top=-5, low=8, front=11.4, side=12.8, sag=2.4)
    f = h.f
    half = h.wide(11.4, 12.8)
    for x in np.linspace(-half + 1.6, half - 1.6, 6):
        drop = 2.2 * math.sqrt(max(0, 1 - (x / half) ** 2))
        f.part(f.ell(x, 8.6 + drop, 2.4, 2), skin, tone=3)
    f.body(f.ell(-0.5, -3.4, 5.4, 2.2) & (f.px[..., 3] > 0), WHITE, tone=2, rim=False)
    h.ears(skin, 11, 6, 5, 6, 5)


def cattiva(h):
    """Gorro de Cattiva: orelhas com o miolo claro, tufo e cara emburrada."""
    pink = T('#f09c9c')
    h.dome(pink, top=-4, low=9.6, front=11, side=12.4)
    h.ears(pink, 7, 0, 6.4, 9, 3, inner=T('#c45c6c'))
    f = h.f
    f.part(f.poly((-3, -3), (-1, -8), (3, -9.6), (2, -6), (3.6, -3)), pink, tone=3)
    for s in (1, -1):
        x, near = h.spot(s * 4.4, 9)
        if near > 0:
            f.flat(f.ell(x, 5.4, 2.7, 2.3), INK)
            f.flat(f.ell(x, 5.6, 2, 1.6), WHITE[4])
            f.flat(f.ell(x, 5.8, 1.2, 1.4), T('#38b0c8')[2])
            f.flat(f.line((x - 2.8 * s, 2.6 if not h.side else 3.4), (x + 2.8 * s, 4 if not h.side else 3), w=1.2), pink[0])
    x, near = h.spot(0, 11)
    if near > 0 or h.side:
        f.flat(f.ell(x, 8.8, 1.2, 0.8), RED[1])


def chikipi(h):
    """Gorro de galinha: crista, bico e bochechas."""
    f = h.f
    for x, y, r in (((-3, -5, 2.6), (0, -7, 3), (3, -5, 2.6)) if not h.side else ((-4, -4.6, 2.4), (-0.6, -6.6, 3), (3, -5.4, 2.8))):
        f.part(f.ell(x, y, r, r + 0.6), RED, 'ball')
    h.dome(WHITE, top=-4.4, low=9.4, front=11.4, side=12.8)
    h.eyes(5, 4.4, 1.5, 1.9, white=None, dot=1)
    x, near = h.spot(0, 11.6)
    if near > 0 or h.side:
        f.part(f.poly((x - 2.6, 5.6), (x + 2.6, 5.6), (x + (3.4 if h.side else 0), 8.6)), T('#f0a030'), tone=3)
        f.part(f.ell(x + (0.6 if h.side else 0), 9.8, 1.6, 2), RED, tone=2)
    for s in (1, -1):
        x, near = h.spot(s * 11.6, -2)
        if not (h.side and near < 0):
            f.part(f.ell(x, 8, 2.2, 3.4), WHITE, tone=2)


def croajiro(h):
    """Gorro de sapo: olhos saltados no alto e a boca larga."""
    green = T('#6cb430')
    h.dome(green, top=-1.6, low=8.6, front=11.6, side=13)
    f = h.f
    for s in (1, -1):
        x, near = h.spot(s * 6.4, 4)
        far = h.side and near < 0
        layer = h.b if far else f
        x += 2.4 if far else 0
        layer.part(layer.ell(x, -0.6, 3.8, 3.8), green, 'ball')
        if not h.back and not far:
            layer.flat(layer.ell(x + (1 if h.side else 0), -0.2, 2.4, 2.2), WHITE[3])
            layer.flat(layer.rect(x - 1.4 + (1 if h.side else 0), -0.6, x + 1.6 + (1 if h.side else 0), 0.8), INK)
            layer.flat(layer.rect(x - 2.4, -2.6, x + 3, -1), green[1])
    if not h.back:
        f.flat(f.arc(5, h.wide(9, 13), 2.6, 1, *((3, 12.6) if h.side else (None, None))) & (f.px[..., 3] > 0), green[0])


def dazzi(h):
    """Gorro branco de cabelo de Dazzi, com a franja, um tufo e o chifre roxo."""
    hair = T('#d4d8ec')
    f = h.f
    f.part(f.poly((-4, 0), (0, -8), (7, -13), (8, -8), (6, 1)) if not h.side else f.poly((2, 0), (-2, -8), (-10, -12), (-10, -6), (-7, 2)), hair, tone=3)
    h.dome(hair, top=-3.4, low=9, front=11.2, side=12.6)
    half = h.wide(10.6, 12)
    for x, low in zip(np.linspace(-half, half, 7), (18, 12, 13, 11, 13, 12, 18) if h.front else (17, 16, 15, 13, 13, 12, 13) if h.side else (16, 15, 17, 16, 17, 15, 16)):
        f.part(f.poly((x - 2.2, 7), (x + 2.2, 7), (x * 1.02, low)), hair, tone=3 if x < 0 else 2)
    f.body(f.rect(-half + 0.5, 4, half - 0.5, 9), hair, tone=3, rim=False)
    for s in (1, -1):
        x, near = h.spot(s * 6.6, 5)
        if near > 0:
            f.part(f.poly((x - 2, 3.4), (x + 2, 3.4), (x + (1.6 if x > 0 else -1.6), -1.6)), T('#7460c0'), tone=3)


def tarantriss(h):
    """Gorro de aranha: seis olhinhos e as orelhas pontudas de ponta escura."""
    lilac = T('#c89ce4')
    h.dome(lilac, top=-3, low=9, front=11.2, side=12.6)
    h.ears(lilac, 6.4, 0, 7, 14, 3.5, tip=T('#4c2c5c'))
    f = h.f
    for s in (1, -1):
        for r, y, a in ((3, 7, 1.4), (6.6, 5.6, 1.2), (4.4, 3, 0.9)):
            x, near = h.spot(s * r, 9)
            if near > 0:
                f.flat(f.ell(x - (2 if h.side and r > 6 else 0), y, a, a * 1.2), T('#c42c74')[2])
                f.flat(f.ell(x - 0.4 - (2 if h.side and r > 6 else 0), y - 0.5, 0.5), WHITE[4])
        x, near = h.spot(s * 11, 0)
        if not (h.side and near < 0):
            f.part(f.poly((x - 1.8, 6), (x + 1.8, 6), (x + (3 if x > 0 else -3) * (0 if h.side else 1), 14)), lilac, tone=2)


def leezpunk(h):
    """Touca cinza com o moicano amarelo."""
    crest = T('#ecc83c')
    f = h.f
    if h.side:
        f.part(f.poly((9, 1), (9, -6), (5, -5), (4, -11), (-1, -8), (-4, -12.6), (-7, -6), (-12, -7), (-11, 1), (-13, 5), (-9, 7)), crest, tone=3)
    else:
        f.part(f.poly((-3, 1), (-3.4, -6), (-1.6, -5), (0, -12.6), (1.6, -5), (3.4, -6), (3, 1)), crest, tone=3)
    h.dome(T('#6c7080'), top=-2, low=9, front=10.8, side=12)
    if not h.side:
        f.part(f.poly((-2, -1.6), (2, -1.6), (1.4, 3 if h.front else 8), (-1.4, 3 if h.front else 8)), crest, tone=3)
    else:
        f.body(f.arc(-3, 10, -1, 2.4) & f.ell(0, 9, 12, 11), crest, tone=2, rim=False)
    f.flat(f.arc(7, h.wide(10.8, 12), 2, 1) & (f.px[..., 3] > 0), T('#6c7080')[1])


def tocotoco(h, grin=False):
    """Gorro de tucano: crista vermelha para trás e o bicão para a frente."""
    green, beak = T('#48b83c'), T('#f0c02c')
    f = h.f
    if h.side:
        f.part(f.poly((6, -1), (8, -9), (2, -8), (-1, -13), (-5, -9), (-10, -10), (-10, -4), (-14, -1), (-11, 5), (-6, 4)), T('#c02c44'), tone=2)
    else:
        f.part(f.poly((-5, -1), (-6, -8), (-3, -7), (0, -13), (3, -7), (6, -8), (5, -1)), T('#c02c44'), tone=2)
    h.dome(green, top=-3.4, low=9, front=11, side=12.4)
    f.body(f.arc(-2.4, h.wide(8.6, 9.6), -1, 2) & (f.px[..., 3] > 0), beak, tone=2, rim=False)
    if h.side:
        f.part(f.poly((8, 3), (16, 4.4), (21, 9), (20, 11), (14, 9.6), (8, 9.6)), beak, tone=3)
        f.body(f.poly((17, 5.4), (21, 9), (20, 11), (16.6, 10.2)), RED, tone=2)
        if grin:
            f.flat(f.line((9, 7.6), (15, 8), (18, 9), w=1), INK)
    elif h.front:
        f.part(f.poly((-3.4, 4), (3.4, 4), (2.4, 10), (0, 13), (-2.4, 10)), beak, tone=3)
        f.body(f.poly((-2, 10.6), (2, 10.6), (0, 13)), RED, tone=2)
        if grin:
            f.flat(f.line((-2.6, 7), (0, 8.4), (2.6, 7), w=1), INK)
    h.eyes(6.2, 3.8, 2, 1.3 if grin else 2, f=6)


def turtacle(h):
    """Casco de Turtacle: azul, de espinhos vermelhos e barra em dentes."""
    f, spike = h.f, T('#e85c40')
    places = ((-9, -1, -14, -5), (0, -4, 0, -13), (9, -1, 14, -5)) if not h.side else ((-9.6, 0, -15, -4), (-3.6, -4, -5, -12), (4.4, -3.6, 7, -11))
    for x, y, tx, ty in places:
        f.part(f.poly((x - 3, y + 2), (tx, ty), (x + 3, y + 2)), spike, tone=3)
    h.dome(T('#2c5cb8'), top=-5, low=8, front=12, side=13.4)
    half = h.wide(12, 13.4)
    f.flat((f.line((-half * 0.5, -2), (-half * 0.3, 5), w=1) | f.line((half * 0.5, -2), (half * 0.3, 5), w=1) | f.line((-half * 0.3, 5), (half * 0.3, 5), w=1)) & (f.px[..., 3] > 0), T('#2c5cb8')[0])
    f.part(f.arc(7, half, 2.4, 2.4), WHITE, tone=2)
    for x in np.linspace(-half + 2.4, half - 2.4, 5):
        drop = 2.4 * math.sqrt(max(0, 1 - (x / half) ** 2))
        f.part(f.poly((x - 1.8, 9 + drop), (x + 1.8, 9 + drop), (x, 12 + drop)), WHITE, tone=3)
    x, near = h.spot(0, 4)
    if not h.back:
        f.part(f.poly((x - 2.4, 2.6), (x, -4), (x + 2.4, 2.6)), spike, tone=3)


def gumoss(h):
    """Vasinho de terra com o broto de duas folhas."""
    f, leaf = h.f, T('#8cc83c')
    f.part(f.poly((0, -3), (-2, -9), (-9, -13), (-10, -8), (-6, -4)), leaf, tone=3)
    f.part(f.poly((0, -3), (1, -10), (8, -15), (10, -9), (6, -4)), leaf, tone=2)
    f.flat(f.line((-1, -4), (-8, -10.6), w=0.9) | f.line((1, -4), (7.4, -11.4), w=0.9), leaf[1])
    h.dome(T('#8c5434'), top=-4.4, low=8.6, front=11, side=12.4)
    half = h.wide(11, 12.4)
    f.body(f.arc(6.4, half, 2.2, 2.2) & (f.px[..., 3] > 0), T('#6c3c28'), tone=2, rim=False)
    f.flat(f.ell(-4, 1, 0.9) | f.ell(5, 3, 0.9) | f.ell(1, -1.6, 0.7), T('#8c5434')[1])


def jelliette(h):
    """Água-viva: cúpula azul-clara de barra recortada, com o lacinho no alto."""
    f, water = h.f, T('#6cd4dc')
    for x in (-2.8, 2.8):
        f.part(f.ell(x, -6.4, 2.8, 2.2), water, 'ball')
    f.part(f.ell(0, -5.8, 1.5), water, tone=3)
    h.dome(ramp('#7c9cbc', '#a8c4dc', '#d0e4f0', '#ecf8fc', '#ffffff'), top=-4.6, low=8, front=11.8, side=13)
    half = h.wide(11.8, 13)
    f.body(f.ell(0, -3, half * 0.62, 3) & (f.px[..., 3] > 0), water, tone=3, rim=False)
    for x in np.linspace(-half + 2, half - 2, 5):
        f.part(f.ell(x, 8 + 2.2 * math.sqrt(max(0, 1 - (x / half) ** 2)), 2.8, 2), water, tone=3)
    f.flat(f.ell(-5, 3, 1.5) | f.ell(4, 4, 1.8) | f.ell(0, 1, 1), water[2])


# ---------------------------------------------------------------- chapéus de aba
def silk(h):
    f = h.f
    h.brim(BLACK, 7.4, 14, 14.6, 3.2)
    f.part(f.poly((-8, 7), (-8.6, -10), (8.6, -10), (8, 7)) | f.ell(0, 7, 8, 1.8), BLACK, tone=2, slope=0.4)
    f.part(f.ell(0, -10, 8.6, 1.8), BLACK, tone=4)
    f.body(f.arc(2.6, 8.2, 1.8, 3), T('#8c2438'), tone=2)
    f.flat(f.rect(-6.4, -7.6, -5.2, 2), BLACK[4])


def witch(h):
    f, cloth = h.f, ramp('#141826', '#202638', '#303850', '#465272', '#6c7a9c')
    h.brim(cloth, 7.6, 17, 17, 4)
    tip = (6, -19) if not h.side else (-8, -18)
    f.part(f.poly((-9, 6.4), (-6.4, -4), (-2, -11), tip, (2.6 if not h.side else 1, -9), (6, -3), (9, 6.4)) | f.ell(0, 6.4, 9, 2), cloth, tone=2)
    f.flat(f.line((-4, -3), (1, -2), w=1) | f.line((-1.4, -8), (3, -7), w=1), cloth[1])
    f.body(f.arc(3.6, 8.6, 2, 2.8), T('#6c4430'), tone=2)
    x, near = h.spot(0, 7.4)
    if not h.back:
        f.part(f.rect(x - 2.2, 4.8, x + 2.2, 9), GOLD, tone=3)
        f.flat(f.rect(x - 0.8, 6.2, x + 0.8, 7.8), cloth[0])


def farming(h):
    f, straw = h.f, ramp('#8c5c24', '#b88434', '#dcb04c', '#f0d078', '#fcecb0')
    mask = f.poly((-17, 8), (-1.4, -6), (1.4, -6), (17, 8)) | f.ell(0, 8, 17, 3)
    f.part(mask, straw, tone=2)
    for x in range(-15, 16, 5):
        f.flat(f.line((x * 0.1, -5), (x, 8 + 2.6 * math.sqrt(1 - (x / 17) ** 2)), w=0.8) & mask, straw[1])
    for k in (0.36, 0.68):
        f.flat(f.arc(-5 + 13 * k, 16.6 * k + 1, 2.6 * k, 0.9) & mask, straw[1])
    f.flat(f.line((-2, -4), (-12, 5.6), w=1) & mask, straw[4])


def soft(h):
    f, felt = h.f, T('#6c4830')
    half = 16
    f.part(f.poly((-half, 5), (-12, 8), (0, 11.4), (12, 8), (half, 5), (12, 4), (-12, 4)) | f.ell(0, 7, 13, 3.4), felt, tone=2)
    f.part(f.poly((-8.6, 6), (-8, -4), (-5, -6.6), (0, -4.8), (5, -6.6), (8, -4), (8.6, 6)) | f.ell(0, 6, 8.6, 2), felt, tone=2)
    f.flat(f.line((0, -4), (0, 0), w=1.2), felt[1])
    f.body(f.arc(2.8, 8.4, 2, 2.2), CREAM, tone=3)


def bowler(h):
    h.brim(BLACK, 7.6, 13.6, 14.6, 3.2)
    f = h.f
    f.part((f.ell(0, 5, 9.4, 10) & f.above(5.6)) | f.ell(0, 5.6, 9.4, 2), BLACK, 'ball')
    f.body(f.arc(3, 9.2, 2, 2.6), T('#5c5c74'), tone=1)


def explorer(h):
    khaki = T('#d0ac6c')
    h.brim(khaki, 8, 15, 16.4, 3.6)
    f = h.f
    f.part((f.ell(0, 6, 10.6, 10.6) & f.above(6.4)) | f.ell(0, 6.4, 10.6, 2), khaki, 'ball')
    f.part(f.ell(0, -4.4, 1.8, 1.1), khaki, tone=3)
    f.flat(f.line((0, -3), (0, 4), w=0.9) if not h.side else f.line((1, -3), (2, 4), w=0.9), khaki[1])
    f.body(f.arc(3.6, 10.3, 2.2, 2.4), T('#6c4030'), tone=2)
    x, near = h.spot(5, 8)
    if near > 0 or h.side:
        f.flat(f.rect(x - 1, 5, x + 1.2, 8), GOLD[3])


def cawgnito(h):
    """Chapéu preto de aba larga com a máscara de bico branco."""
    f = h.f
    if h.front:
        f.part(f.poly((-7.6, 10), (7.6, 10), (6.4, 16.6), (2.4, 18), (0, 25), (-2.4, 18), (-6.4, 16.6)), WHITE, tone=3)
        for x in (-3.4, 3.4):
            f.flat(f.ell(x, 14.6, 1.9), T('#c44834')[2])
            f.flat(f.ell(x, 14.6, 1.1), INK)
        f.flat(f.line((0, 14), (0, 23), w=0.9), WHITE[1])
    elif h.side:
        f.part(f.poly((-1, 10), (9, 10), (12, 14), (18, 22), (19, 26), (12, 20), (7, 18.6), (0, 17)), WHITE, tone=3)
        f.flat(f.ell(4.6, 14.4, 1.9), T('#c44834')[2])
        f.flat(f.ell(4.8, 14.4, 1.1), INK)
    else:
        f.flat(f.arc(11, 9.6, 1.4, 1.4), WHITE[1])
    h.brim(BLACK, 8, 17.4, 17.4, 3.8)
    f.part(f.poly((-8.6, 6.6), (-7.6, -4), (-3, -6.6), (3, -6.6), (7.6, -4), (8.6, 6.6)) | f.ell(0, 6.6, 8.6, 2), BLACK, tone=2)
    f.body(f.arc(3.2, 8.2, 2, 2.4), T('#6c6c84'), tone=1)


def icelyn(h):
    ice, deep = T('#a8c8e0'), T('#3c9ca4')
    f = h.f
    for s in (1, -1):
        x, near = h.spot(s * 9.4, 1)
        layer = h.b if h.side and near < 0 else f
        curl = layer.line((x, 9), (x + 1.4, 12), (x - 1.2, 15), (x + 1.2, 18), (x, 21), w=2.6)
        layer.part(curl, deep, tone=3)
    h.brim(ice, 7.8, 16.6, 16.6, 3.8)
    tip = (4, -17) if not h.side else (-7, -16)
    f.part(f.poly((-8.6, 6.6), (-5.4, -5), tip, (5, -4), (8.6, 6.6)) | f.ell(0, 6.6, 8.6, 2), ice, tone=3)
    f.body(f.arc(3.6, 8.3, 2, 2.2), deep, tone=2)
    h.gem(deep, 0.6, 1.8, 2.8, f=5)
    x, y = tip
    f.part(f.line((x - 3, y), (x + 3, y), w=1.4) | f.line((x, y - 3), (x, y + 3), w=1.4), CYAN, tone=3)


def katress(h):
    """Chapéu de Katress: ponta dobrada e orelhas de gato por dentro da aba."""
    cloth = T('#8438ac')
    h.brim(cloth, 7.8, 16.6, 16.6, 3.8)
    f = h.f
    tip = ((-8.6, 6.6), (-6, -5), (-1, -11), (4, -14), (8, -11), (4, -9), (6, -3), (8.6, 6.6)) if not h.side else ((-8.6, 6.6), (-7, -4), (-9, -11), (-4, -14), (1, -9), (5, -4), (8.6, 6.6))
    f.part(f.poly(*tip) | f.ell(0, 6.6, 8.6, 2), cloth, tone=2)
    f.flat(f.arc(3.8, 8.4, 2, 1.8) & (f.px[..., 3] > 0), T('#4c1c6c')[2])
    h.ears(WHITE, 10.6, 5, 5.4, 7.4, 2.4, inner=PINK)


def shroomer(h):
    f, cap = h.f, T('#c84434')
    f.part(f.ell(0, 8, 13, 2.6), CREAM, tone=1)
    mask = f.part((f.ell(0, 6.6, 16.4, 13) & f.above(7)) | f.ell(0, 7, 16.4, 3), cap, 'ball')
    for x, y, a, b in ((-8, 0, 3, 2.4), (3, -3.6, 3.4, 2), (11, 3, 2.2, 2), (0.6, 4.6, 2.6, 1.9), (-12.6, 5.6, 1.6, 1.4)):
        x = x if not h.back else -x
        f.flat(f.ell(x, y, a, b) & mask, WHITE[2])
        f.flat(f.ell(x - 0.5, y - 0.5, a * 0.6, b * 0.6) & mask, WHITE[4])


def sibelyx(h):
    """Chapéu claro de abas que viram para cima, com listras azuis."""
    silk_, blue = T('#c8d8ec'), T('#6c94d0')
    h.brim(silk_, 7.6, 15, 15.6, 3.6)
    f = h.f
    f.part((f.ell(0, 5.4, 9.4, 8.6) & f.above(6)) | f.ell(0, 6, 9.4, 2), silk_, 'ball')
    for s in (1, -1):
        x, near = h.spot(s * 12, -1)
        if h.side and near < 0:
            continue
        way = (1 if x > 0 else -1) if not h.side else -1
        wing = f.poly((x - 3.4 * way, 9), (x + 2 * way, 8), (x + 6 * way, -3), (x + 1 * way, -1), (x - 4 * way, 4))
        f.part(wing, silk_, tone=3)
        for k in (0, 3.6):
            f.flat(f.line((x - 1 * way, 6 - k), (x + 2 * way, 3.4 - k), (x + 4.6 * way, 3.6 - k), w=1.1) & wing, blue[2])
    f.body(f.arc(3, 9.2, 2, 2.2), blue, tone=2)


def penking(h):
    """Bicorne azul de Penking, com a barra clara e o tufo vermelho."""
    f, blue = h.f, T('#2874c0')
    f.part(f.poly((0, -5), (-2, -9), (1, -14), (6, -13), (5, -10), (3, -8), (3, -4)), RED, tone=3)
    if h.side:
        hat = f.poly((-13, 6), (-9, -4), (0, -7), (9, -4), (14, 7), (8, 10), (0, 10.6), (-8, 9.6))
    else:
        hat = f.poly((-18, -1), (-11, -2), (-6, -6), (0, -7), (6, -6), (11, -2), (18, -1), (12, 8), (0, 11), (-12, 8))
    f.part(hat, blue, tone=2)
    edge = hat & ~np.roll(hat, -2, 0)
    f.body(edge, T('#6cd0f0'), tone=3, rim=False)
    x, near = h.spot(0, 8)
    if not h.back:
        f.part(f.ell(x, 3, 2.6), GOLD, 'ball')


def tricorne(h):
    f, felt = h.f, T('#4a3a34')
    if h.side:
        hat = f.poly((-14, 1), (-8, -5), (0, -7), (8, -4), (17, 8), (8, 9.6), (-6, 10), (-13, 8))
    elif h.front:
        hat = f.poly((-17, 0), (-10, -4), (-4, -7), (4, -7), (10, -4), (17, 0), (9, 7), (0, 11.6), (-9, 7))
    else:
        hat = f.poly((-17, 0), (-10, -5), (0, -7.6), (10, -5), (17, 0), (13, 9), (-13, 9))
    f.part(hat, felt, tone=2)
    rim = hat & ~np.roll(hat, 2, 0)
    f.body(rim, T('#8a6a4c'), tone=2, rim=False)
    if h.front:
        f.flat(f.line((0, -3), (0, 9), w=1), felt[0])
    f.flat(f.ell(-7 if not h.side else 2, 1, 1.2), GOLD[4])
    f.flat((f.line((-12, 2), (-3, 5), w=1) | f.line((12, 2), (3, 5), w=1)) & hat, felt[1])


def graduation(h):
    f = h.f
    f.part(f.arc(2, h.wide(9.8, 11.4), 2.2, 6), BLACK, tone=1)
    f.part(f.poly((-17, -1.4), (0, -7.4), (17, -1.4), (0, 4.6)), BLACK, tone=3, slope=0.5)
    f.flat(f.ell(0, -1.6, 1.3, 0.9), GOLD[3])
    way = -1 if h.back else 1
    f.part(f.line((0, -1.6), (11 * way, 0.8), (11 * way, 7), w=1.2), GOLD, tone=3)
    f.part(f.rect(11 * way - 1.4, 6, 11 * way + 1.6, 10.6), GOLD, tone=2)


# ---------------------------------------------------------------- coroas, tiaras e enfeites
def crown_base(h, colors, y, tall, spikes, front=9.4, side=10.8, balls=None):
    """Aro que veste a testa, com pontas em volta."""
    half = h.wide(front, side)
    ring, tips = h.f.arc(y, half, 2, 3.4), []
    wide = 2 * half / spikes
    for n in range(spikes):
        x = -half + wide * (n + 0.5)
        base = y + 2 * math.sqrt(max(0, 1 - (x / half) ** 2)) + 1
        tips.append((x * 1.2, base - tall))
        ring = ring | h.f.poly((x - wide / 2, base), tips[-1], (x + wide / 2, base))
    h.f.part(ring, colors, tone=2)
    for x, top in tips if balls is not None else []:
        h.f.part(h.f.ell(x, top, 1.2), balls, tone=3)


def golden_crown(h):
    crown_base(h, GOLD, 3.4, 7.5, 5, balls=GOLD)
    f, half = h.f, h.wide(8.8, 10.2)
    f.flat(f.arc(5.6, half, 2, 0.9) & (f.px[..., 3] > 0), GOLD[0])


def laurel(h):
    """Coroa de louros de ouro, da skin de campeão da Arena: as folhas sobem dos lados e se abrem na testa."""
    f, half = h.f, h.wide(9.8, 11.2)
    line = lambda x: 5 + 2.2 * math.sqrt(max(0, 1 - (x / half) ** 2))
    leaves = []
    for s in ((1,) if h.side else (1, -1)):
        for x in ((7.4, 3, -1.4, -5.8, -9.8) if h.side else (3, 6.4, 9.4)):
            x, way = (x, -1) if h.side else (s * x, s)
            y = line(x) + 0.8
            leaves.append((f.poly((x - way * 1.6, y), (x - way * 1.2, y - 2.6), (x + way * 1.8, y - 5), (x + way * 1.6, y - 1.6)), (x - way, y - 0.8), (x + way * 1.2, y - 3.8)))
    band = f.arc(5, half, 2.2, 1.8)
    f.part(np.logical_or.reduce([band, *(leaf for leaf, *_ in leaves)]), GOLD, tone=3)
    f.flat(band, GOLD[1])
    for _, foot, tip in leaves:
        f.flat(f.line(foot, tip, w=0.9), GOLD[4])
    if not h.back:
        x = half * 0.94 if h.side else 0
        f.part(f.ell(x, line(x) + 0.4, 1.3 if h.side else 1.8, 2), CYAN, tone=2)


def royal(h, velvet, metal):
    """Coroa fechada: veludo, arcos de metal e a barra com pedras."""
    f, half = h.f, h.wide(10.4, 11.8)
    dome = f.part((f.ell(0, 3, half + 1, 10.6) & f.above(4)) | f.ell(0, 4, half, 2), velvet, 'ball')
    for x in ((-half * 0.95, 0, half * 0.95)):
        arch = f.line((x, 3.6), (x * 1.06, -2), (x * 0.7, -6), (0, -7.4), w=1.9)
        f.part(arch & (dome | f.above(-6)), metal, tone=3)
    f.part(f.ell(0, -8.6, 1.9), metal, 'ball')
    f.part(f.line((0, -14), (0, -10), w=1.4) | f.line((-1.8, -12.4), (1.8, -12.4), w=1.4), metal, tone=3)
    f.part(f.arc(3, half + 0.4, 2.2, 4), metal, tone=2)
    for n, x in enumerate(np.linspace(-half * 0.75, half * 0.75, 5)):
        f.flat(f.ell(x, 5 + 2.2 * math.sqrt(1 - (x / half) ** 2), 1.1), (velvet if n % 2 == 0 else CYAN)[3])


def salvation(h):
    """Coroa da Salvação: galhos dourados e véu de água dos lados."""
    veil, branch = T('#6cd8d0'), T('#c8b04c')
    f = h.f
    for s in (1, -1):
        x, near = h.spot(s * 7, 0)
        layer = h.b if h.side and near < 0 else f
        x += 2.4 if layer is h.b else 0
        way = (1 if x > 0 else -1) if not h.side else -1
        horn = layer.line((x, 2), (x + 3 * way, -5), (x + 2 * way, -12), (x + 5 * way, -17), w=2) | layer.line((x + 2.8 * way, -6), (x + 8 * way, -10), (x + 9 * way, -14), w=1.7) | layer.line((x + 2 * way, -11), (x - 1.4 * way, -15), w=1.6)
        layer.part(horn, branch, tone=3)
    for s in (1, -1):
        x, near = h.spot(s * 9.6, -3)
        layer = h.b if h.side and near < 0 else f
        way = (1 if x > 0 else -1) if not h.side else -1
        layer.part(layer.poly((x - 2, 4), (x + 2, 3), (x + 4 * way, 13), (x + 3 * way, 22), (x + 0.5 * way, 17), (x - 1.6 * way, 11)), veil, tone=3)
    h.band(branch, 3.6, 8.8, 10.2, 2.6, 2, tone=2)
    h.gem(CYAN, 6, 2, 2.8)


def headgear(h, colors=GOLD, y=5):
    """Diadema consagrado: asas de ouro que sobem e o rubi na testa."""
    f = h.f
    for s in (1, -1):
        x, near = h.spot(s * 8.6, 2)
        layer = h.b if h.side and near < 0 else f
        x += 2 if layer is h.b else 0
        way = (1 if x > 0 else -1) if not h.side else -1
        layer.part(layer.poly((x - 3 * way, y + 3), (x - 1.4 * way, y - 6), (x + 5 * way, y - 15), (x + 4 * way, y - 7), (x + 8 * way, y - 8), (x + 3.6 * way, y + 2)), colors, tone=3)
        layer.flat(layer.line((x - 0.4 * way, y), (x + 3 * way, y - 9), w=0.9), colors[1])
    h.band(colors, y, 9.2, 10.6, 3, 2.2, tone=2)
    x, near = h.spot(0, 11)
    if not h.back:
        f.part(f.poly((x - 3, y + 3), (x, y - 7), (x + 3, y + 3), (x, y + 8)), colors, tone=3)
        f.part(f.poly((x, y - 2.4), (x + 1.7, y + 1.4), (x, y + 5), (x - 1.7, y + 1.4)), RED, tone=3)


def hairband(h, colors):
    """Tiara de orelha a orelha, rente ao cabelo."""
    f = h.f
    if h.side:
        f.part(f.poly((-2, -1.4), (2, -1.4), (1.6, 10), (-0.8, 10)), colors, tone=2)
    else:
        f.part(f.ell(0, 10, 11.2, 11.6) & ~f.ell(0, 10, 9.4, 9.8) & f.above(9), colors, tone=2)


def long_ears(h):
    h.ears(WHITE, 4.6, 0, 5.6, 19, 3, inner=PINK)
    hairband(h, WHITE)


def ribbuny(h):
    pink = T('#f490bc')
    h.ears(pink, 4.2, 0, 5.8, 15, 2.6, inner=T('#d8487c'))
    hairband(h, pink)
    f = h.f
    x, near = h.spot(6, 6)
    if not h.back:
        x = x - 3 if h.side else x
        f.part(f.poly((x, 2), (x - 5.4, -1.6), (x - 5, 5.6)) | f.poly((x, 2), (x + 5.4, -1.6), (x + 5, 5.6)), T('#e85c94'), tone=3)
        f.part(f.ell(x, 2, 1.7), T('#e85c94'), 'ball')


def herbil(h):
    f = h.f
    for r, tall, colors in ((0, 14, T('#5ca83c')), (5.4, 11, T('#8c6c34')), (-5.4, 11, T('#8c6c34')), (8.6, 7, T('#5ca83c')), (-8.6, 7, T('#5ca83c'))):
        if h.side:
            x, way = -r * 0.5, -r * 0.5
        else:
            x, way = r * 0.86, r * 0.7
        base = 1 + abs(r) * 0.42 if not h.side else 0
        leaf = f.poly((x - 1.4, base), (x - 2.8 + way * 0.6, base - tall * 0.55), (x + way, base - tall), (x + 2.8 + way * 0.6, base - tall * 0.55), (x + 1.4, base))
        f.part(leaf, colors, tone=3)
        f.flat(f.line((x, base - 1), (x + way * 0.85, base - tall * 0.8), w=0.9), colors[1])
    hairband(h, T('#6c4c2c'))


def kingpaca(h):
    f = h.f
    h.ears(RED, 7.4, 2, 5, 9, 4, inner=T('#f0b0a0'))
    trident = f.line((0, 0), (0, -17), w=2)
    if not h.side:
        trident = trident | f.line((0, -5), (-4.6, -7.4), (-4.6, -14), w=1.8) | f.line((0, -5), (4.6, -7.4), (4.6, -14), w=1.8)
        trident = trident | f.poly((-6, -12), (-4.6, -17), (-3.2, -12)) | f.poly((3.2, -12), (4.6, -17), (6, -12))
    trident = trident | f.poly((-1.8, -15), (0, -20.6), (1.8, -15))
    f.part(trident, GOLD, tone=3)
    hairband(h, GOLD)


def lyleen(h):
    """Flor presa do lado do cabelo."""
    f = h.f
    x, near = h.spot(-7, 2)
    layer = f if near > -4 else h.b
    x, y = (x, 4) if not h.side else (0, 5)
    layer.part(layer.poly((x + 2, y + 2), (x + 7, y + 4), (x + 5, y + 8), (x + 1, y + 5)), T('#4c9c44'), tone=3)
    petal = T('#f09050')
    for n in range(5):
        a = n * 2 * math.pi / 5 - math.pi / 2
        cx, cy = x + 4 * math.cos(a), y + 4 * math.sin(a)
        layer.part(layer.ell(cx, cy, 2.7), petal, 'ball')
    layer.flat(layer.ell(x, y, 2.4), petal[1])
    layer.flat(layer.ell(x, y, 1.4), GOLD[4])


def ghangler(h):
    """Antena de Ghangler: a haste sai da testa e a luz pende na frente."""
    f, glow = h.f, T('#94b8f8')
    x, near = h.spot(0, 3)
    end = (x + 9, -5) if h.side else (x + 6, -4) if h.front else (x - 6, -4)
    way = 1 if end[0] > x else -1
    f.part(f.line((x, 1), (x + 1 * way, -7), (x + 5 * way, -11), (end[0], -9), end, w=1.8), BLACK, tone=2)
    lamp = f.ell(end[0], end[1] + 4, 2.8, 3.6) | f.poly((end[0] - 1.4, end[1] + 1.6), (end[0], end[1] - 2), (end[0] + 1.4, end[1] + 1.6))
    f.part(lamp, glow, 'ball')
    f.flat(f.ell(end[0] - 0.6, end[1] + 3.4, 1.1, 1.5), CYAN[4])


def feathers(h):
    """Duas penas azuis de ponta vermelha, presas numa faixa."""
    f = h.f
    x0 = {'front': -6, 'right': -5, 'back': 6}[h.view]
    way = 1 if h.back else -1
    for lean, tall in ((8, 13), (4, 18)):
        tip = (x0 + lean * way, 4 - tall)
        plume = f.poly((x0 - 1, 5), (x0 - 2.4 + lean * way * 0.6, 4 - tall * 0.6), tip, (x0 + 2.6 + lean * way * 0.6, 4 - tall * 0.55), (x0 + 1.4, 5))
        f.part(plume, T('#28b4e0'), tone=3)
        f.body(plume & f.above(4 - tall * 0.72), RED, tone=3)
        f.flat(f.line((x0, 4), (x0 + lean * way * 0.8, 4 - tall * 0.75), w=0.9), T('#28b4e0')[1])
    h.band(BROWN, 4, 8.8, 10.2, 2.4, 2, tone=2)
    half = h.wide(8.8, 10.2)
    for x in np.linspace(-half * 0.7, half * 0.7, 4):
        f.flat(f.ell(x, 5.2 + 2 * math.sqrt(1 - (x / half) ** 2), 0.8), GOLD[3])


def conqueror(h):
    """Chifres que nascem dos lados da cabeça e viram para cima."""
    horn, glow = ramp('#181020', '#281a34', '#40284c', '#644070', '#9c70a8'), T('#e88cf0')
    for s in (1, -1):
        x, near = h.spot(s * 8.6, 1)
        layer = h.b if h.side and near < 0 else h.f
        x += 2.6 if layer is h.b else 0
        way = (1 if x > 0 else -1) if not h.side else -1
        shape = layer.poly((x - 2.6 * way, 5), (x + 2.4 * way, 7), (x + 7.6 * way, 2), (x + 8 * way, -6), (x + 4 * way, -15), (x + 3.6 * way, -7), (x + 1.6 * way, -1))
        layer.part(shape, horn, tone=2)
        layer.body(shape & layer.above(-9), glow, tone=3)
        layer.flat(layer.line((x + 1 * way, 4), (x + 5 * way, 0), (x + 5.6 * way, -6), w=1), glow[2])
    h.band(horn, 4, 8.8, 10.2, 2.2, 2, tone=2)


# ---------------------------------------------------------------- capacetes e viseiras
def helmet(h):
    """Capacete de rebatedor: aba para a frente e proteção de orelha."""
    f, shell = h.f, T('#b82c54')
    if h.side:
        f.part(f.poly((6, 7), (17, 9.6), (17, 11.4), (6, 11)), shell, tone=2)
    h.dome(shell, top=-3, low=9, front=11, side=12.4)
    for s in (1, -1):
        x, near = h.spot(s * 9.8, -1)
        if h.side and near < 0:
            continue
        f.part(f.rect(x - (1.8 if not h.side else 3.4), 7, x + (1.8 if not h.side else 2.6), 18, 1.8), shell, tone=2)
        if h.side:
            f.flat(f.ell(x - 0.4, 13.6, 1.2), shell[0])
    if h.front:
        f.part(f.ell(0, 10.4, 9.4, 2.2), shell, tone=3)
    if h.side:
        f.body(f.poly((-11.5, 6), (11.5, 6), (10, 9.4), (-10.6, 10)) , shell, tone=2, rim=False)


def visor(h, colors, glow=None, extra=None, glass=None, wing=2.6, tall=6):
    """Viseira na altura dos olhos: placa em V, hastes para cima e a tira por trás."""
    f = h.f
    if h.back:
        f.part(f.arc(11.4, 9.4, 1.4, 3), colors, tone=1)
        f.part(f.rect(-2, 11.6, 2, 16), colors, tone=2)
        return
    if h.side:
        f.part(f.poly((-10.6, 11.6), (0, 11.6), (0, 14.4), (-10.4, 14)), colors, tone=1)
        if glass is not None:
            f.part(f.poly((1, 15), (10, 15), (9.4, 21), (3, 19.6)), glass, tone=3)
        plate = f.poly((-5, 10 - wing), (-1.6, 10.6), (9, 10.6), (11.4, 13), (10.6, 11.4 + tall), (3, 10.6 + tall), (-4, 15.6))
    else:
        if glass is not None:
            f.part(f.poly((-8, 15), (8, 15), (5.4, 20.6), (0, 22), (-5.4, 20.6)), glass, tone=3)
        plate = f.poly((-11.6, 10 - wing), (-9, 10.8), (0, 12), (9, 10.8), (11.6, 10 - wing), (11, 15.6), (6, 11 + tall), (0, 12.6 + tall), (-6, 11 + tall), (-11, 15.6))
    f.part(plate, colors, tone=2, slope=1.3)
    if glow is not None:
        lines = f.line((-3, 12.2), (3, 14.6), (10, 14), w=1.1) if h.side else f.line((-10, 12), (-5, 13.6), (0, 16), (5, 13.6), (10, 12), w=1.1)
        f.flat(lines & plate, glow[3])
    if extra is not None:
        for s in (1, -1):
            x, near = h.spot(s * 10.6, -3)
            if not (h.side and near < 0):
                way = 0 if h.side else 1 if x > 0 else -1
                f.part(f.poly((x - 1.6, 13), (x + 2, 13), (x + 1.4 - way * 0.6, 21), (x - 1 - way * 1.6, 20)), extra, tone=2)
                f.flat(f.ell(x, 15, 0.9), (glow if glow is not None else GOLD)[3])


def hallowed_steel(h, low, face):
    """Base dos três elmos consagrados: aço, barra de ouro, asas e rubi."""
    steel = T('#7c8498')
    f = h.f
    if low > 12:
        mask = h.hood(steel, low=low, front=11.6, side=12.8, face=face, how='ball')
    else:
        mask = h.dome(steel, top=-3, low=low, front=11, side=12.4)
    if h.back:
        f.body(f.rect(-1.4, -3, 1.4, low - 1) & mask, GOLD, tone=2)
        f.body(f.arc(low - 3, 11, 1.4, 1.6) & mask, GOLD, tone=2)
    return mask


def hallowed_wings(h, y=6, tall=1.0):
    f = h.f
    for s in (1, -1):
        x, near = h.spot(s * 9.6, 3)
        layer = h.b if h.side and near < 0 else f
        x += 2 if layer is h.b else 0
        way = (1 if x > 0 else -1) if not h.side else -1
        layer.part(layer.poly((x - 2.4 * way, y + 4), (x - 0.6 * way, y - 5 * tall), (x + 4.4 * way, y - 15 * tall), (x + 4 * way, y - 5 * tall), (x + 2.6 * way, y + 3)), GOLD, tone=3)
        layer.flat(layer.line((x, y + 1), (x + 2.8 * way, y - 8 * tall), w=0.9), GOLD[1])
    x, near = h.spot(0, 11.4)
    if not h.back:
        brow = f.poly((-10.6, y - 1), (0, y + 1.6), (10.6, y - 1), (10.6, y + 2), (0, y + 5), (-10.6, y + 2)) if h.front else f.poly((-2, y - 0.6), (12.4, y + 1.4), (12, y + 4.6), (-2, y + 2.4))
        f.part(brow, GOLD, tone=2)
        x = x - 1.6 if h.side else x
        f.part(f.poly((x, y - 4.6), (x + 2, y), (x, y + 4.4), (x - 2, y)), RED, tone=3)


def hallowed_helmet(h):
    hallowed_steel(h, 22, (8, 10.6, 24))
    hallowed_wings(h, 6)
    f = h.f
    if h.front:
        f.part(f.poly((-1.1, 9), (1.1, 9), (0.9, 17.4), (-0.9, 17.4)), GOLD, tone=3)


def hallowed_hood(h):
    hallowed_steel(h, 11, None)
    f = h.f
    for s in (1, -1):
        x, near = h.spot(s * 10, 2)
        if not (h.side and near < 0):
            f.part(f.poly((x - 2, 8), (x + 2, 8), (x + 1.4, 16), (x, 20.6), (x - 1.4, 16)), GOLD, tone=2)
    hallowed_wings(h, 6, 1.15)


def hallowed_mask(h):
    steel = T('#7c8498')
    hallowed_steel(h, 23.4, None)
    f = h.f
    if h.front:
        f.flat(f.rect(-7.6, 13, 7.6, 16.2, 1) | f.rect(-1, 13, 1, 21), INK)
        f.flat(f.rect(-5, 14, -3, 15.2) | f.rect(3, 14, 5, 15.2), RED[3])
        for x in (-5, -3, 3, 5):
            f.flat(f.rect(x - 0.5, 18.4, x + 0.5, 21.4), steel[0])
    elif h.side:
        f.flat(f.rect(2, 13, 12.4, 16.2, 1), INK)
        f.flat(f.rect(7, 14, 9, 15.2), RED[3])
        for x in (4, 6.4, 8.8):
            f.flat(f.rect(x - 0.5, 18.4, x + 0.5, 21), steel[0])
    hallowed_wings(h, 6)
    if h.front:
        for x in (-9.6, 9.6):
            f.part(f.poly((x - 1.3, 9), (x + 1.3, 9), (x * 0.86 + 1, 21), (x * 0.86 - 1, 21)), GOLD, tone=2)


def xenolord(h):
    """Cabeça de Xenolord: focinho de dragão sobre a testa e chifres para trás."""
    scale = ramp('#10141e', '#1c2434', '#2c3a50', '#486080', '#7ca4c4')
    f = h.f
    for s in (1, -1):
        x, near = h.spot(s * 8, -2)
        layer = h.b if h.side and near < 0 else f
        x += 2.4 if layer is h.b else 0
        way = (1 if x > 0 else -1) if not h.side else -1
        layer.part(layer.poly((x - 3 * way, 3), (x + 1 * way, -5), (x + 8 * way, -13), (x + 6 * way, -4), (x + 11 * way, -2), (x + 4 * way, 6)), scale, tone=3)
    h.hood(scale, top=-4, low=21, front=11.6, side=12.8, face=(8, 11, 24))
    f.part(f.poly((-2, -2), (0, -11), (2, -2)) if not h.side else f.poly((-4, -2), (-6, -11), (2, -3)), scale, tone=3)
    if h.side:
        f.part(f.poly((3, 3), (12, 5), (18, 9.6), (17, 12.6), (4, 12)), scale, tone=2)
        f.flat(f.line((8, 11), (17, 11.6), w=1), RED[2])
        f.flat(f.poly((5, 6), (9.6, 7.4), (6, 8.6)), RED[3])
    elif h.front:
        f.part(f.poly((-5, 4), (5, 4), (4, 11), (0, 12.4), (-4, 11)), scale, tone=3)
        for s in (1, -1):
            f.flat(f.poly((s * 4.4, 8), (s * 9.4, 4.6), (s * 8.4, 8)), RED[3])
            f.flat(f.rect(s * 1.8 - 0.6, 10.4, s * 1.8 + 0.6, 11.4), INK)


# ---------------------------------------------------------------- cabelos dos disfarces
def wig(h, hair, front, side, back, low=12, top=-2.6, parting=0, streak=None):
    """Cabelo inteiro: a copa e as mechas de cada vista, (x, meia largura, ponta x, ponta y)."""
    f = h.f
    half = h.wide(10.8, 12.2)
    cover = (f.ell(0, 9, half, 9 - top) & f.above(9)) | (f.rect(-half, 8.6, half, low, 1) if h.back else f.rect(-half, 8, h.wide(-8, -3), low, 1) | (f.rect(8, 8, half, low, 1) if h.front else f.rect(0, 0, 0.2, 0.2)))
    f.part(cover, hair, 'ball')
    for n, (x, w, tx, ty) in enumerate(front if h.front else side if h.side else back):
        base = 7 if h.front and abs(x) < 8 else 6
        lock = f.poly((x - w, base), (x + w, base), ((x + w + tx) / 2 + 0.6, (base + ty) / 2 + 1), (tx, ty), ((x - w + tx) / 2 - 0.6, (base + ty) / 2 + 1))
        tint = streak if streak is not None and n % 3 == 1 else hair
        f.edge(lock & ~cover, INK)
        f.flat(np.roll(lock, 1, 1) & ~lock & (f.px[..., 3] > 0), hair[0])
        f.body(lock, tint, tone=3 if n % 2 else 2)
    crown = f.ell(0, 8, half - 1, 9.4) & cover & f.above(7.4)
    f.body(crown, hair, tone=3, slope=0.9, rim=False)
    for k in np.linspace(-0.8, 0.8, 5):
        f.flat(f.line((parting, top + 1.4), (parting * 0.5 + half * k * 0.75, 3), (half * k, 7.6), w=0.8) & crown, hair[1])
    if streak is not None:
        for k in (-0.55, 0.45):
            f.body(f.line((parting, top + 1.4), (half * k * 0.8, 3), (half * k, 8), w=2.2) & crown, streak, tone=3, rim=False)


BACKS = [(-9, 3, -9, 21), (-5, 3, -5, 23), (0, 3, 0, 23.6), (5, 3, 5, 23), (9, 3, 9, 21)]
SIDES = [(-10, 2.6, -11, 20), (-7, 3, -7.6, 22.6), (-3.4, 2.6, -3.4, 21), (2, 2.4, 3, 13), (6, 2.6, 8.4, 13.4), (10, 2, 11.6, 12.4)]
FRONTS = [(-10, 2, -10.6, 20), (10, 2, 10.6, 20), (-6, 2.6, -7, 13.6), (-1.4, 2.8, -2.8, 13), (3, 2.6, 2.6, 12.4), (7, 2.4, 8, 13.6)]


def marcus(h):
    spikes = T('#d4a850')
    h.f.part(h.f.poly((-10, 4), (-13, -2), (-7, -1), (-7, -6), (-2, -3), (1, -7), (4, -3), (9, -5), (8, 0), (13, 0), (10, 5)), spikes, tone=2)
    wig(h, spikes, [(-10, 2, -12, 18), (10, 2, 12, 18), (-6, 2.6, -8, 13.4), (-1, 2.8, -3.4, 13), (4, 2.6, 3, 12), (8, 2, 9.6, 13)], SIDES, [(-9, 3, -12, 19), (-5, 3, -6, 22), (0, 3, 0, 21), (5, 3, 6, 22), (9, 3, 12, 19)], streak=T('#f4e4b8'))


def victor(h):
    wig(h, ramp('#4c4c5c', '#84848f', '#c4c4cc', '#ececf0', '#ffffff'), [(-10, 2.4, -12, 21), (10, 2.4, 12, 21), (-7, 2.4, -6, 14.6), (-3, 2.6, -5, 13), (2, 2.6, 0.6, 13.6), (6.4, 2.6, 6, 14)], SIDES, BACKS, low=14, streak=ramp('#20202c', '#30303c', '#484856', '#646474', '#84848f'))


def lily(h):
    """Cabelo branco esverdeado com galhinhos e folhas."""
    hair, leaf = T('#d0e4d8'), T('#6cb48c')
    for s in (1, -1):
        x, near = h.spot(s * 7, -1)
        layer = h.b if h.side and near < 0 else h.f
        way = (1 if x > 0 else -1) if not h.side else -1
        layer.part(layer.line((x, 1), (x + 3 * way, -6), (x + 7 * way, -11), w=1.7) | layer.line((x + 2.6 * way, -5), (x + 0.6 * way, -10), w=1.5), T('#c8a454'), tone=3)
    wig(h, hair, [(-10, 2.4, -13, 23), (10, 2.4, 13, 23), (-6, 2.6, -7, 13.4), (-1, 2.8, -2.4, 12.6), (4, 2.6, 4.6, 12.6), (7.6, 2, 8.6, 14)], [(-11, 2.4, -16, 22), (-7.6, 3, -10, 25), (-4, 2.6, -5, 22), (2, 2.4, 3, 13), (6, 2.6, 8.4, 13), (10, 2, 11.6, 12)], [(-9, 3, -13, 22), (-5, 3, -6, 25), (0, 3, 0, 26), (5, 3, 6, 25), (9, 3, 13, 22)])
    for s in (1, -1):
        x, near = h.spot(s * 9.6, 2)
        if not (h.side and near < 0):
            way = (1 if x > 0 else -1) if not h.side else -1
            h.f.part(h.f.poly((x - way, 4), (x + 3 * way, -1), (x + 8 * way, -1), (x + 5 * way, 4)), leaf, tone=3)


def ponytail(h, hair, tie, r=0, y=-2, length=20, wide=4, tip=None):
    """Rabo de cavalo preso no alto, que cai por trás."""
    layer = h.b if h.front else h.f
    x = 0 if not h.side else -8
    if h.side:
        tail = layer.poly((x, y - 2), (x - 6, y - 5), (x - 11, y + 2), (x - 11, y + length * 0.7), (x - 7, y + length), (x - 6, y + length * 0.5), (x - 3, y + 5))
    elif h.back:
        tail = layer.poly((-wide, y), (wide, y), (wide + 1.4, y + length * 0.5), (1, y + length + 3), (-wide - 1, y + length * 0.6))
    else:
        tail = layer.poly((-3, y + 2), (-7, y - 6), (0, y - 9), (7, y - 6), (3, y + 2))
    layer.part(tail, hair, tone=2)
    if h.side or h.back:
        layer.flat(layer.line((x - 7 if h.side else -1.4, y + 1), (x - 8.6 if h.side else -1, y + length * 0.7), w=0.9) & tail, hair[1])
        if tip is not None:
            layer.body(tail & ~layer.above(y + length * 0.6), tip, tone=2)
    knot = h.f if not h.front else h.b
    knot.part(knot.ell(x, y, 3 if not h.side else 2.6, 2), tie, tone=2)


def bjorn(h):
    white, blue = ramp('#6c7894', '#a4b0c8', '#d8e0ec', '#f4f8fc', '#ffffff'), T('#2c6cd0')
    if h.front:
        ponytail(h, white, blue, y=-3)
    wig(h, white, [(-10, 1.8, -13, 23), (10, 1.8, 13, 23), (-6, 2.4, -7, 13), (-1, 2.6, -2, 12), (4, 2.6, 4.6, 12.4), (7.6, 2, 8.4, 13)], SIDES, [(-9, 3, -8, 17), (-5, 3, -4, 18), (0, 3, 0, 18), (5, 3, 4, 18), (9, 3, 8, 17)], streak=blue)
    if not h.front:
        ponytail(h, white, blue, y=0, length=22, tip=blue)
    for s in (1, -1):
        x = s * 4 if not h.side else -8 + s * 2.6
        h.f.part(h.f.poly((x * 0.4 if not h.side else -8, -3), (x * 1.9 if not h.side else x * 1.3, -7), (x * 1.9 if not h.side else x * 1.2, -0.6)), blue, tone=3)


def saya(h):
    hair, tie = T('#5454b4'), T('#d85c94')
    f = h.f
    x = 0 if not h.side else -5
    f.part(f.ell(x, -5.6, 5.4, 4.8), hair, 'ball')
    f.part(f.ell(x, -1.6, 4, 1.5), tie, tone=2)
    wig(h, hair, [(-10.4, 2.4, -11.6, 26), (10.4, 2.4, 11.6, 26), (-7, 2.2, -7.4, 13), (-3, 2.2, -3.2, 12.6), (1, 2.2, 1, 12.6), (5, 2.2, 5, 12.6), (8, 1.8, 8, 13)], [(-10, 2.6, -11, 28), (-6.6, 3, -7, 29), (-3, 2.4, -3, 25), (2, 2.4, 2.6, 13), (6, 2.6, 6.8, 13), (10, 2, 10.6, 12.4)], [(-9, 3, -10, 27), (-5, 3, -5, 29), (0, 3, 0, 29.6), (5, 3, 5, 29), (9, 3, 10, 27)], low=16, streak=T('#a4bcf4'))
    x, near = h.spot(-9.6, 2)
    if not h.back:
        x = x if not h.side else -1
        f.part(f.ell(x, 5, 3.2), GOLD, 'ball')
        f.flat(f.ell(x, 5, 1.2), BROWN[1])
        f.part(f.line((x, 8), (x - 0.6, 17), w=1.6), tie, tone=2)


def zoe(h):
    """Touca de gatinho de Zoe com as marias-chiquinhas, uma rosa e uma preta."""
    pink, black, cap = T('#f490a8'), ramp('#10101e', '#1c1c34', '#2c2e54', '#444a80', '#6c74b0'), ramp('#14121e', '#201c2e', '#322c44', '#4c4464', '#746c90')
    for s, hair in ((-1, pink), (1, black)):
        x, near = h.spot(s * 10, -3)
        layer = h.b if h.side and near < 0 else h.f
        way = (1 if x > 0 else -1) if not h.side else -1
        tail = layer.poly((x - 2 * way, 4), (x + 4 * way, 1), (x + 8 * way, 8), (x + 7 * way, 18), (x + 3 * way, 26), (x + 3.4 * way, 17), (x + 0.6 * way, 10))
        layer.part(tail, hair, tone=2)
        layer.flat(layer.line((x + 2 * way, 5), (x + 5 * way, 11), (x + 4.6 * way, 20), w=0.9) & tail, hair[1])
    f = h.f
    fringe = [(-8, -7.6, 14.6), (-4, -5, 12.6), (4, 5, 12.6), (8, 7.6, 14.6)] if h.front else [(2, 3, 13), (6, 8, 13.6), (9.6, 11, 12.4)] if h.side else [(-8, -8, 17), (-4, -4, 18), (0, 0, 18), (4, 4, 18), (8, 8, 17)]
    for x, tx, ty in fringe:
        f.part(f.poly((x - 2.6, 7), (x + 2.6, 7), (tx, ty)), pink if (x < 0) != h.back or h.side else black, tone=3)
    h.dome(cap, top=-3, low=7.6, front=10.8, side=12.2)
    h.ears(cap, 7, 0, 6, 6.4, 1.6, inner=PINK)
    half = h.wide(10.8, 12.2)
    f.flat(f.arc(6, half, 2, 1) & (f.px[..., 3] > 0), PINK[2])
    x, near = h.spot(-5, 9)
    if not h.back:
        f.part(f.ell(x if not h.side else 3, 3, 1.9), GOLD, 'ball')


def auri(h):
    hair = T('#58a8cc')
    if h.front:
        ponytail(h, hair, BLACK, y=-3)
    wig(h, hair, [(-10.4, 2.4, -12, 25), (10.4, 2.4, 12, 25), (-6, 2.8, -8, 14), (-1, 2.8, -3.6, 13.4), (4, 2.6, 2.4, 12.6), (8, 2, 8.6, 14)], [(-10, 2.6, -12, 23), (-6.6, 3, -8, 25), (-3, 2.4, -4, 22), (2, 2.4, 3, 13.4), (6, 2.6, 8.4, 13.4), (10, 2, 11.6, 12.4)], BACKS, streak=T('#a4e0f0'))
    if not h.front:
        ponytail(h, hair, BLACK, y=0, length=26)
    h.ears(ramp('#141420', '#20202e', '#34344a', '#50506c', '#7c7c9c'), 8, 2, 3.6, 8, 2.6)


def zenara(h):
    hair, bow = T('#c0b0a0'), T('#4c3830')
    x = 0 if not h.side else -6
    for s in (1, -1):
        layer = h.b if h.front else h.f
        way = s if not h.side else s * 0.6
        layer.part(layer.poly((x, -1), (x + 9 * way, -9), (x + 11 * way, 0), (x + 8 * way, 5)), bow, tone=2)
    wig(h, hair, [(-10.4, 2.6, -11.4, 28), (10.4, 2.6, 11.4, 28), (-6, 2.8, -8, 13), (-2, 2.6, -4.6, 11.6), (3, 2.6, 4.6, 11.6), (7, 2.6, 8, 13)], [(-10, 2.6, -11, 28), (-6.6, 3, -7, 30), (-3, 2.4, -3, 27), (2, 2.4, 1, 13), (6, 2.6, 8.4, 12.6), (10, 2, 11.6, 12)], [(-9, 3, -10, 28), (-5, 3, -5, 30), (0, 3, 0, 30.6), (5, 3, 5, 30), (9, 3, 10, 28)], low=18)
    f, half = h.f, h.wide(10, 11.4)
    f.flat(f.arc(3, half, 1.6, 0.9), bow[1])
    for k in np.linspace(-0.8, 0.8, 5):
        y = 3.4 + 1.6 * math.sqrt(1 - k * k)
        f.flat(f.line((half * k - 1, y - 1), (half * k + 1, y + 1), w=0.8) | f.line((half * k - 1, y + 1), (half * k + 1, y - 1), w=0.8), bow[0])


def axel(h):
    """Bandana preta de raios amarelos, com o nó de pontas compridas atrás."""
    cloth, bolt = ramp('#141830', '#202850', '#2e3a74', '#4a5ca4', '#7c90d4'), T('#ecc83c')
    f = h.f
    layer = h.b if h.front else f
    for s in (1, -1):
        x = 0 if not h.side else -10
        way = s if not h.side else -1
        dy = 0 if not h.side else s * 3
        layer.part(layer.poly((x, 4 + dy), (x + 10 * way, 0 + dy), (x + 15 * way, 5 + dy), (x + 9 * way, 7 + dy), (x + 11 * way, 11 + dy), (x, 8 + dy)), bolt if s > 0 else cloth, tone=2)
    h.dome(cloth, top=-2.4, low=8.4, front=10.8, side=12.2)
    half = h.wide(10.8, 12.2)
    for x in ((-6, 3) if not h.side else (-5, 5)):
        zig = f.line((x - 1, -3), (x + 2, 1), (x - 1, 2.6), (x + 3, 9.4), w=1.9) & (f.px[..., 3] > 0)
        f.body(zig, bolt, tone=3, rim=False)
    f.part(f.arc(6.4, half + 0.3, 2.2, 2.6), cloth, tone=3)
    if h.front:
        for x in (-1.5, 1.5):
            f.flat(f.ell(x * 3, 9.6, 1), bolt[3])
    if h.back:
        f.part(f.ell(0, 7.4, 3, 2.2), cloth, tone=3)


# ---------------------------------------------------------------- máscaras inteiras
def splatterina(h):
    """Véu vermelho rasgado, com chifres pretos e pontas de losango."""
    veil = T('#b8202c')
    f = h.f
    lows = np.linspace(-13, 13, 7) if not h.side else np.linspace(-15, 4, 6)
    shape = f.ell(0, 9, 5, 5)
    for n, x in enumerate(lows):
        shape = shape | f.poly((x * 0.62 - 2.6, 4), (x * 0.62 + 2.6, 4), (x + 1.6, 18), (x, 24 + (n % 2) * 3), (x - 1.6, 18))
    h.hood(veil, low=20, front=11.6, side=12.8, face=(8, 9.8, 26), how='body', shape=shape)
    for x in lows:
        f.flat(f.line((x * 0.5, 0), (x * 0.9, 14), w=0.9) & (f.px[..., 3] > 0), veil[1])
        f.part(f.poly((x, 21), (x + 1.4, 23.6), (x, 26.4), (x - 1.4, 23.6)), BLACK, tone=2) if abs(x) > 8 else None
    h.ears(BLACK, 5, 0, 4, 9, 3.4)


def cthulhu(h):
    """Olho de Cthulhu: um olhão que veste a cabeça inteira."""
    f = h.f
    white = ramp('#a48c9c', '#d0b8c0', '#ece0e0', '#faf6f4', '#ffffff')
    for n in range(6):
        a = -1.1 + n * 0.44
        if h.side:
            f.part(f.line((-9 , 10 + a * 7), (-15, 10 + a * 9), (-20 + abs(a) * 3, 10 + a * 13), w=2), RED, tone=2)
        elif h.front:
            h.b.part(h.b.line((0, 10), (18 * math.sin(a), 10 - 18 * math.cos(a)), w=2), RED, tone=2)
    f.part(f.ell(0, 10.4, 13.4, 13.2), white, 'ball', r=0.4)
    veins = f.line((-12, 5), (-8, 7), (-7, 4), w=0.8) | f.line((-11, 15), (-7, 14), (-6, 18), w=0.8) | f.line((11, 4), (7, 6), w=0.8) | f.line((11, 16), (8, 15), (6, 19), w=0.8) | f.line((-3, -2), (-2, 2), w=0.8)
    f.flat(veins & f.ell(0, 10.4, 13, 12.8), T('#d86c70')[2])
    if h.back:
        for n in range(7):
            a = n * 2 * math.pi / 7
            f.part(f.line((3 * math.cos(a), 10 + 3 * math.sin(a)), (10 * math.cos(a), 10 + 11 * math.sin(a)), w=2), RED, tone=2)
        f.part(f.ell(0, 10, 4), RED, 'ball')
        return
    x, a = (9, 4) if h.side else (0, 7)
    f.part(f.ell(x, 11, a, 7), T('#3464c0'), 'ball')
    f.flat(f.ell(x, 11, a * 0.72, 5), T('#54b4e0')[2])
    f.flat(f.ell(x + (0.4 if h.side else 0), 11, a * 0.45, 3.2), INK)
    f.flat(f.ell(x - a * 0.35, 8.4, 1.2 if h.side else 1.7), WHITE[4])


def moon_lord(h):
    """Senhor da Lua: pele cinza, olhos em volta e a barba de tentáculos."""
    skin, glow = T('#707868'), T('#5cc8a4')
    f = h.f
    f.part((f.ell(0, 9, h.wide(11.4, 12.6), 12) | f.rect(-h.wide(9.6, 10.6), 9, h.wide(9.6, 10.6), 19, 3)), skin, 'ball')
    f.body(f.ell(0, -1, 7.6, 3) & (f.px[..., 3] > 0), glow, tone=2, rim=False)
    if not h.back:
        xs = (-8, -4, 0, 4, 8) if h.front else (0, 3.6, 7.2, 10.6)
    else:
        xs = (-8, -4, 0, 4, 8)
    for n, x in enumerate(xs):
        end = 27 + (n % 2) * 3 - (3 if h.back else 0)
        f.part(f.line((x, 17), (x + (0.8 if n % 2 else -0.8), 22), (x + (-0.6 if n % 2 else 1), end), w=3), skin, tone=2)
        f.part(f.ell(x + (-0.6 if n % 2 else 1), end, 1.6), glow, tone=3)
    for r, y, a, b in ((3.6, 13.6, 2.4, 1.6), (-3.6, 13.6, 2.4, 1.6), (6.8, 8.6, 1.6, 1.4), (-6.8, 8.6, 1.6, 1.4), (0, 6, 1.9, 2.6)):
        x, near = h.spot(r, 8.6 if r else 10.4)
        if near > 0 or (h.side and r == 0):
            x -= 4 if h.side and abs(r) > 6 else 0
            f.flat(f.ell(x, y, a + 0.9, b + 0.9), skin[0])
            f.flat(f.ell(x, y, a, b), glow[4])
            if r == 0:
                f.flat(f.ell(x, y, 0.8), skin[0])


def dandilord(h):
    """Abóbora roxa de Dandilord: gomos, pintas e a coroa de espinhos."""
    f, skin, ice = h.f, T('#a04cc0'), T('#8ccce8')
    for x, tall in ((-6, 6), (-3, 9), (0, 11), (3, 9), (6, 6)):
        f.part(f.poly((x - 1.7, -3), (x * 1.25, -4 - tall), (x + 1.7, -3)), ramp('#141420', '#24243a', '#383c5c', '#5c6894', '#9cb4dc'), tone=3)
    f.part(f.ell(0, -3.4, 6.4, 1.8), ice, tone=3)
    half = h.wide(12, 13)
    for x in (-half * 0.62, half * 0.62, 0):
        f.part((f.ell(x, 5, half * 0.48, 8.6) & f.above(6)) | f.ell(x, 6, half * 0.48, 2.6), skin, 'ball')
    for x, y in ((-8, 1), (0, 0), (7, 2), (-3, 5), (4, 5.4)):
        f.flat(f.ell(x, y, 1.1), T('#f0c8f8')[2])
    for x in np.linspace(-half + 1.4, half - 1.4, 7):
        f.part(f.ell(x, 8 + 2.2 * math.sqrt(max(0, 1 - (x / half) ** 2)), 2.1, 2), ice, tone=3)


def maid(h):
    """Tiara de babados brancos, com um laço preto atrás."""
    f = h.f
    if h.side:
        for y in (-1.6, 1.4, 4.4, 7.2):
            f.part(f.ell(-1.6, y, 2.5, 2.3), WHITE, tone=3)
        f.part(f.poly((-0.4, -1.6), (2.2, -1.6), (1.8, 9.4), (-0.4, 9.4)), BLACK, tone=2)
        h.b.part(h.b.poly((-10, 2), (-17, -2), (-16, 8)) | h.b.poly((-10, 5), (-15, 16), (-11, 15)), BLACK, tone=2)
        return
    for n in range(9):
        a = math.radians(12 + n * 19.5)
        f.part(f.ell(math.cos(a) * 11, 8.4 - math.sin(a) * 11.6, 2.7, 2.6), WHITE, tone=3)
    hairband(h, BLACK)
    if h.back:
        f.part(f.poly((0, 5), (-8, 0.4), (-8, 10)) | f.poly((0, 5), (8, 0.4), (8, 10)), BLACK, tone=2)
        f.part(f.poly((-1.6, 6), (-5, 17), (-1.4, 15.6)) | f.poly((1.6, 6), (5, 17), (1.4, 15.6)), BLACK, tone=2)
        f.part(f.ell(0, 5, 2, 2), BLACK, tone=3)


# ---------------------------------------------------------------- as skins do VIP
def tycoon(h):
    """Cartola preta alta, com fita, fivela e fio de ouro."""
    f = h.f
    h.brim(BLACK, 7.2, 14.4, 15, 3.4)
    f.flat(f.arc(8.2, h.wide(14, 14.6), 2.4, 1) & (f.px[..., 3] > 0), GOLD[3])
    lean = -1.5 if h.side else 0
    f.part(f.poly((-8, 6.6), (-9.6 + lean, -12), (9.6 + lean, -12), (8, 6.6)) | f.ell(0, 6.6, 8, 1.8), BLACK, tone=2, slope=0.4)
    f.part(f.ell(lean, -12, 9.6, 2), BLACK, tone=4)
    f.body(f.arc(1.6, 8.4, 1.8, 3.6), GOLD, tone=3)
    f.flat(f.rect(-7 + lean * 0.5, -9, -5.6 + lean * 0.5, 0), BLACK[4])
    if not h.back:
        x = h.wide(0, 7)
        f.part(f.poly((x, -1.4), (x + 3.4, 3.6), (x, 8.6), (x - 3.4, 3.6)), ramp('#5c1c8c', '#8c3cc8', '#bc74f0', '#e0b4fc', '#ffffff'), tone=3)
    if h.front:
        f.flat(f.ell(3, 15, 4) & ~f.ell(3, 15, 3), GOLD[3])
        f.flat(f.line((6.8, 16), (8, 21), w=0.8), GOLD[2])


def neon(h):
    """Fone de ouvido com orelhas de Pal acesas e uma viseira de luz."""
    cyan, pink = CYAN, ramp('#8c1464', '#d02890', '#fc5cc0', '#fca4e0', '#ffffff')
    h.ears(DARK, 6.2, 0.4, 8, 11, 2.4, inner=cyan)
    f = h.f
    visor(h, BLACK, cyan, None, pink)
    if h.side:
        f.part(f.poly((-3.4, -1.4), (0.6, -1.4), (1.4, 9), (-2.6, 9)), DARK, tone=2)
        f.part(f.ell(-1.4, 12.6, 5, 5.6), DARK, tone=3)
        f.part(f.ell(-1.4, 12.6, 3, 3.6), cyan, tone=3)
        return
    hairband(h, DARK)
    for s in (1, -1):
        f.part(f.ell(s * 11, 12.6, 2.8, 5.4), DARK, tone=3)
        f.flat(f.ell(s * 12, 12.6, 1, 3.4), cyan[2])


# ---------------------------------------------------------------- as skins de cada elemento
def jewel(h, colors, y=6.6, a=2, b=2.6):
    """A pedra do meio da testa; de costas não se vê."""
    if not h.back:
        h.gem(colors, y, a, b, f=h.wide(0, 9.6))


def around(h, count, front, side, y, sag=2.2):
    """Pontos em volta da testa, da beirada para o meio: (x, y, de -1 a 1)."""
    half = h.wide(front, side)
    for k in sorted(np.linspace(-0.92, 0.92, count), key=lambda v: -abs(v)):
        yield half * k, y + sag * math.sqrt(1 - k * k), k


def skin_normal(h):
    """Capuz de pelo com orelhas redondas e uma estrela de ouro."""
    fur = T('#e0b888')
    h.ears(fur, 7.6, 0.5, 8, 8, 2, round_=True, inner=ramp('#8c5444', '#b87460', '#f0b8a0', '#f8d0b8', '#fce4d4'))
    h.hood(fur, low=21, face=(8, 9.6, 23))
    f = h.f
    for x in np.arange(-10, 11, 4):
        f.flat(f.poly((x - 1.2, 1.4), (x + 1.2, 1.4), (x, 4.4)) & (f.px[..., 3] > 0), fur[3])
    if not h.back:
        x = h.wide(0, 9.2)
        f.part(f.poly(*[(x + math.cos(a) * r, 6.2 + math.sin(a) * r) for a, r in ((-math.pi / 2 + n * math.pi / 5, 3.6 if n % 2 == 0 else 1.6) for n in range(10))]), GOLD, tone=3)


def skin_grass(h):
    """Coroa de folhas com galhos e uma flor."""
    bark, leaf = T('#9c6c40'), T('#78c048')
    for s in (1, -1):
        x, near = h.spot(s * 6.6, 0)
        layer = h.b if h.side and near < 0 else h.f
        x += 3 if layer is h.b else 0
        way = (1 if x > 0 else -1) if not h.side else -1
        horn = layer.line((x, 3), (x + 2.6 * way, -4), (x + 2 * way, -10), (x + 5 * way, -15), w=2.2) | layer.line((x + 2.4 * way, -4), (x + 7.6 * way, -7), (x + 8.4 * way, -11), w=1.9) | layer.line((x + 2 * way, -9), (x - 1.6 * way, -13), w=1.7)
        layer.part(horn, bark, tone=3)
        for dx, dy in ((5 * way, -15), (8.4 * way, -11), (-1.6 * way, -13)):
            layer.part(layer.ell(x + dx, dy, 2, 1.6), leaf, tone=3)
    f = h.f
    for x, y, k in around(h, 5, 9.6, 11, 4.6):
        f.part(f.poly((x - 3, y + 2.4), (x - 3.4 + k, y - 1.6), (x + k * 4, y - 6.4), (x + 3.4 + k, y - 1.6), (x + 3, y + 2.4), (x, y + 3.4)), leaf, tone=2 if abs(k) > 0.5 else 3)
        f.flat(f.line((x, y + 1.6), (x + k * 1.6, y - 3), w=0.7), leaf[1])
    if not h.back:
        x = h.wide(0, 8.6)
        for n in range(5):
            a = n * 2 * math.pi / 5 - math.pi / 2
            f.part(f.ell(x + 2.6 * math.cos(a), 5.6 + 2.6 * math.sin(a), 1.9), ramp('#a04070', '#d868a0', '#f8a8cc', '#fcd0e4', '#ffffff'), tone=3)
        f.flat(f.ell(x, 5.6, 1.5), GOLD[3])


def skin_ground(h):
    """Elmo de pedra com dois chifres grossos e rachaduras de lava."""
    rock, lava = ramp('#4c4038', '#6c6054', '#94887a', '#b8ac9c', '#dcd0c0'), ramp('#b84010', '#e06018', '#fc9c30', '#fcc858', '#fcf0b0')
    for s in (1, -1):
        x, near = h.spot(s * 9.4, 0)
        layer = h.b if h.side and near < 0 else h.f
        x += 3 if layer is h.b else 0
        way = (1 if x > 0 else -1) if not h.side else -1
        shape = layer.poly((x - 2.4 * way, 6), (x + 3 * way, 8), (x + 8.4 * way, 4), (x + 9 * way, -6), (x + 5.6 * way, -3), (x + 2 * way, -1))
        layer.part(shape, ramp('#5c4030', '#8c6848', '#c49c70', '#e4c898', '#f8ecc8'), tone=2)
        for k in (0, 1):
            layer.flat(layer.line((x + (3 + k * 2.6) * way, 7.4 - k * 1.6), (x + (3.2 + k * 1.6) * way, 0.6 - k * 1.4), w=0.9) & shape, T('#8c6848')[1])
    h.dome(rock, top=-4, low=8, front=11, side=12.4, sag=2.4)
    f = h.f
    solid = f.px[..., 3] > 0
    for points in (((-9, 1), (-5, 3), (-4, 6.4)), ((9, 0), (5.4, 1.6), (5, 5.6), (2.6, 7.6)), ((-2, -3.6), (0, -0.6), (-1, 2.4))):
        f.flat(f.line(*points, w=1.3) & solid, lava[1])
        f.flat(f.line(*points, w=0.6) & solid, lava[3])
    h.band(rock, 7.4, 10.8, 12.2, 2.6, 2.4, tone=3)
    jewel(h, lava, 8)


def skin_water(h):
    """Tiara de ondas, com barbatanas dos lados e uma pérola."""
    sea, foam = T('#2c9cd8'), ramp('#5c98b8', '#98ccdc', '#ccf0f4', '#ecfcfc', '#ffffff')
    for s in (1, -1):
        x, near = h.spot(s * 10.4, -1)
        layer = h.b if h.side and near < 0 else h.f
        x += 2.6 if layer is h.b else 0
        way = (1 if x > 0 else -1) if not h.side else -1
        fin = layer.poly((x - way, 14), (x - way, 5), (x + 7.6 * way, -2), (x + 5.4 * way, 4), (x + 8.4 * way, 6), (x + 5.4 * way, 9.6), (x + 6.4 * way, 13.4), (x + 2 * way, 14))
        layer.part(fin, sea, tone=3)
        for dx, dy in ((6.4, 0), (6.8, 6.4), (5, 12)):
            layer.flat(layer.line((x, 9), (x + dx * way, dy), w=0.8) & fin, sea[1])
    f = h.f
    for x, y, k in around(h, 5, 9.4, 10.8, 5):
        tall = 10 - 5 * abs(k)
        wave = f.poly((x - 3, y + 1.4), (x - 2.6, y - tall * 0.5), (x - 0.4, y - tall), (x + 2.8, y - tall * 0.9), (x + 1.2, y - tall * 0.62), (x + 3, y - tall * 0.2), (x + 3, y + 1.4))
        f.part(wave, sea, tone=3)
        f.body(wave & f.above(y - tall * 0.68), foam, tone=3, rim=False)
    h.band(foam, 5, 9.6, 11, 2.6, 2.2, tone=3)
    if not h.back:
        f.part(f.ell(h.wide(0, 9.4), 8, 2.1), foam, 'ball')


def skin_electric(h):
    """Faixa preta com raios que sobem da testa."""
    bolt = ramp('#986810', '#d8a018', '#fcd030', '#fcec7c', '#ffffe0')
    f = h.f
    for x, y, k in around(h, 3, 8.6, 9.6, 4.6):
        tall, way = 19 - 7 * abs(k), 1 if k >= 0 else -1
        lean, s = k * 7, 1.25
        f.part(f.poly((x - 1 * way * s, y + 1), (x + 0.4 * way * s + lean * 0.3, y - tall * 0.36), (x - 2.8 * way * s + lean * 0.3, y - tall * 0.36), (x - 1 * way * s + lean, y - tall), (x + 2.8 * way * s + lean, y - tall), (x + 1.2 * way * s + lean * 0.6, y - tall * 0.58), (x + 3.8 * way * s + lean * 0.5, y - tall * 0.58)), bolt, tone=3)
    h.band(BLACK, 4.6, 9.8, 11.2, 3.4, 2.2, tone=2)
    for x, y, k in around(h, 4, 9, 10.4, 4.6):
        f.flat(f.ell(x, y + 1.8, 0.8), bolt[3])
    jewel(h, bolt, 8)


def skin_fire(h):
    """Coroa de chamas, da brasa da testa até as pontas."""
    red, hot, glow = T('#d83820'), T('#f88828'), ramp('#e88020', '#f8b030', '#fcdc58', '#fcf0a0', '#ffffff')
    f = h.f
    for layer, back in ((h.b, True), (f, False)):
        for x, y, k in around(h, 6 if back else 5, 10, 11.4, 1 if back else 4.8, -2 if back else 2.2):
            tall = (17 if back else 15) - 7 * abs(k)
            lean = k * 5 - (3 if h.side else 0)
            flame = lambda s, top: layer.poly((x - 3.4 * s, y + 1.4), (x - 3.8 * s + lean * 0.2, y - top * 0.34), (x - 1.2 * s + lean * 0.5, y - top * 0.58), (x + lean, y - top), (x + 1.8 * s + lean * 0.6, y - top * 0.56), (x + 3.6 * s + lean * 0.2, y - top * 0.3), (x + 3.4 * s, y + 1.4))
            layer.part(flame(1, tall), red, tone=2)
            layer.body(flame(0.66, tall * 0.68), hot, tone=3, rim=False)
            layer.flat(flame(0.34, tall * 0.4), glow[2])
    h.band(ramp('#2c1418', '#4c2024', '#743430', '#a45440', '#d08c60'), 4.8, 9.8, 11.2, 2.8, 2.2, tone=2)
    jewel(h, glow, 7.4)


def skin_ice(h):
    """Coroa de cristais de gelo."""
    ice = ramp('#4c7cb8', '#7cb4e0', '#b0dcf8', '#dcf4fc', '#ffffff')
    f = h.f
    for x, y, k in around(h, 7, 9.8, 11.2, 4.8):
        tall = (17 if abs(k) < 0.1 else 12) - 5 * abs(k)
        lean, w = k * 5, 2.4
        crystal = f.poly((x - w, y + 1), (x - w * 1.1 + lean * 0.7, y - tall * 0.7), (x + lean, y - tall), (x + w * 1.1 + lean * 0.7, y - tall * 0.7), (x + w, y + 1))
        f.part(crystal, ice, tone=2)
        f.flat(f.poly((x - w * 0.5, y), (x - w * 0.6 + lean * 0.7, y - tall * 0.66), (x + lean, y - tall * 0.86), (x + lean * 0.5, y)) & crystal, ice[3])
        f.flat(f.line((x + lean * 0.1, y - 1), (x + lean * 0.68, y - tall * 0.7), w=0.6), ice[4])
    h.band(SILVER, 4.8, 9.6, 11, 2.4, 2.2, tone=3)
    jewel(h, ramp('#1c50a0', '#2c78d0', '#58b0f4', '#a4dcfc', '#ffffff'), 7.2)


def skin_dark(h):
    """Capuz da noite, de ponta caída, com uma lua na testa."""
    night, moon = ramp('#0c0818', '#181030', '#2c2050', '#443474', '#6c54a4'), ramp('#7c3cc0', '#a864e8', '#d0a0fc', '#ecd4fc', '#ffffff')
    f = h.f
    tip = f.poly((-10, 2), (-5, -9), (2, -13), (9, -11), (5, -7), (9, 2)) if not h.side else f.poly((-11, 6), (-16, -6), (-22, -5), (-16, -12), (-6, -9), (8, 1))
    h.hood(night, top=-5, low=23.5, front=12.4, side=13.4, face=(7.8, 9, 24), shape=tip)
    if not h.back:
        rim = h.hole(9.2, 7.6, 25) & ~h.hole(7.8, 9, 24) & (f.px[..., 3] > 0)
        f.flat(rim, moon[0])
        x = h.wide(0, 8)
        f.part(f.ell(x, 3, 3.2) & ~f.ell(x + 1.7, 2.2, 2.7), moon, tone=3)
    for x, y in ((-7, -1), (6.6, -4), (-3.6, -5.4), (8.6, 2.6)):
        f.flat(f.ell(x, y, 0.7) & (f.px[..., 3] > 0), moon[2])


def skin_dragon(h):
    """Cabeça de dragão: chifres de ouro, escamas e a viseira do focinho."""
    scale, horn = T('#a83478'), ramp('#8c5c1c', '#c48c2c', '#f0c450', '#fce490', '#fffce0')
    for s in (1, -1):
        x, near = h.spot(s * 6.6, -1)
        layer = h.b if h.side and near < 0 else h.f
        x += 3 if layer is h.b else 0
        way = (1 if x > 0 else -1) if not h.side else -1
        shape = layer.poly((x - 2.4 * way, 3), (x + 2.6 * way, 4.6), (x + 6.6 * way, -2), (x + 7 * way, -9), (x + 11 * way, -16), (x + 3.4 * way, -11), (x + 1.6 * way, -4))
        layer.part(shape, horn, tone=2)
        for k in range(3):
            layer.flat(layer.line((x + (0.6 + k * 1.3) * way, -1 - k * 3.4), (x + (6 + k * 0.6) * way, 0.6 - k * 3.4), w=0.8) & shape, horn[1])
        x, near = h.spot(s * 11, -2)
        if not (h.side and near < 0):
            way = (1 if x > 0 else -1) if not h.side else -1
            h.f.part(h.f.poly((x - way, 5), (x + 7 * way, 1), (x + 5 * way, 7), (x + 7 * way, 11), (x - way, 13)), T('#e070a8'), tone=3)
    h.dome(scale, top=-4, low=8.4, front=11, side=12.4, sag=2.4)
    f = h.f
    solid = f.px[..., 3] > 0
    for row, y in enumerate((-0.4, 2.6, 5.6)):
        for x in np.arange(-12 + (row % 2) * 2, 13, 4):
            f.flat((f.ell(x, y, 2, 1.9) & ~f.ell(x, y - 0.9, 2.1, 1.9)) & solid, scale[1])
    for y, tall in ((-4.6, 4.6), (-3, 3.4)):
        if not h.side:
            continue
        x = -4 if y < -4 else 2
        f.part(f.poly((x - 2.4, y + 2.4), (x - 3, y - tall), (x + 2.2, y + 2)), horn, tone=3)
    if h.front:
        f.part(f.poly((-5, 6.6), (0, 2.6), (5, 6.6), (1.4, 12.4), (0, 13.6), (-1.4, 12.4)), horn, tone=3)
        f.part(f.poly((0, 5), (1.8, 7.6), (0, 10.4), (-1.8, 7.6)), T('#e070a8'), tone=3)
    elif h.side:
        f.part(f.poly((6, 4), (10.4, 5), (13.8, 11.4), (11.6, 12), (7, 9.4)), horn, tone=3)
    h.band(horn, 8, 10.8, 12.2, 1.8, 2.4, tone=2)


# id da peça: (desenho, opções). cut: apaga o cabelo acima desta linha, para chapéus de copa mais estreita que a cabeça.
# mane: pinta o que sobra do cabelo com estes tons, para o disfarce não deixar ver o cabelo de baixo.
def tint(colors):
    return [[int(v) for v in c] for c in colors]


HATS = {
    'lamball_helm': (lamball, {}), 'swee_cap': (swee, {}), 'depresso_helmet': (depresso, {}), 'dumud_helm': (dumud, {}), 'gloopie_hat': (gloopie, {}),
    'killamari_cap': (killamari, {}), 'cattiva_hat': (cattiva, {}), 'chikipi_cap': (chikipi, {}), 'croajiro_cap': (croajiro, {}), 'dazzi_hat': (dazzi, {}),
    'tarantriss_hat': (tarantriss, {}), 'leezpunk_hood': (leezpunk, {}), 'tocotoco_cap': (tocotoco, {}), 'grinning_tocotoco_cap': (lambda h: tocotoco(h, True), {}),
    'turtacle_cap': (turtacle, {}), 'gumoss_cap': (gumoss, {}), 'jelliette_hat': (jelliette, {}), 'dandilord_hat': (dandilord, {}),
    'silk_hat': (silk, {'cut': 7}), 'witch_hat': (witch, {'cut': 7}), 'farming_hat': (farming, {'cut': 7}), 'soft_hat': (soft, {'cut': 6}), 'bowler_hat': (bowler, {'cut': 7}),
    'explorer_cap': (explorer, {'cut': 7}), 'cawgnito_hat': (cawgnito, {'cut': 7}), 'icelyn_hat': (icelyn, {'cut': 7}), 'katress_cap': (katress, {'cut': 7}),
    'shroomer_hat': (shroomer, {'cut': 7}), 'sibelyx_hat': (sibelyx, {'cut': 7}), 'penking_cap': (penking, {'cut': 6}), 'tricorne': (tricorne, {'cut': 5}), 'graduation_cap': (graduation, {'cut': 4}),
    'golden_crown': (golden_crown, {}), 'monarchs_crown': (lambda h: royal(h, T('#c42830'), GOLD), {'cut': 4}), 'witchs_crown': (lambda h: royal(h, T('#a428b0'), SILVER), {'cut': 4}),
    'crown_of_salvation': (salvation, {}), 'hallowed_headgear': (headgear, {}), 'horns_of_supremacy': (conqueror, {}),
    'long_eared_headband': (long_ears, {}), 'ribbuny_headband': (ribbuny, {}), 'herbil_headband': (herbil, {}), 'kingpaca_headband': (kingpaca, {}),
    'lyleen_accessory': (lyleen, {}), 'ghangler_accessory': (ghangler, {}), 'feathered_hair_band': (feathers, {}),
    'helmet': (helmet, {}), 'metal_helm': (lambda h: visor(h, T('#a85c44')), {}), 'refined_metal_helm': (lambda h: visor(h, T('#80807c')), {}),
    'pal_metal_helm': (lambda h: visor(h, T('#74a8ac'), CYAN, DARK), {}), 'plasteel_helmet': (lambda h: visor(h, SILVER, CYAN, None, T('#5c9ce4')), {}),
    'hexolite_helmet': (lambda h: visor(h, T('#98a8b8'), CYAN, BLACK, wing=4), {}), 'ancient_helm': (lambda h: visor(h, WHITE, CYAN, GOLD, wing=1, tall=7.4), {}),
    'hallowed_helmet': (hallowed_helmet, {}), 'hallowed_hood': (hallowed_hood, {}), 'hallowed_mask': (hallowed_mask, {}), 'xenolords_head': (xenolord, {}),
    'marcus_hat': (marcus, {'mane': tint(T('#d4a850'))}), 'victor_hat': (victor, {'mane': tint(ramp('#4c4c5c', '#84848f', '#c4c4cc', '#ececf0', '#ffffff'))}),
    'lily_hat': (lily, {'mane': tint(T('#d0e4d8'))}), 'bjorn_hat': (bjorn, {'mane': tint(ramp('#6c7894', '#a4b0c8', '#d8e0ec', '#f4f8fc', '#ffffff'))}),
    'saya_hat': (saya, {'mane': tint(T('#5454b4'))}), 'zoe_hat': (zoe, {'mane': tint(T('#f490a8'))}), 'auri_hat': (auri, {'mane': tint(T('#58a8cc'))}), 'zenara_hat': (zenara, {'mane': tint(T('#c0b0a0'))}),
    'skin_normal': (skin_normal, {}), 'skin_grass': (skin_grass, {}), 'skin_ground': (skin_ground, {}), 'skin_water': (skin_water, {}), 'skin_electric': (skin_electric, {}),
    'skin_fire': (skin_fire, {}), 'skin_ice': (skin_ice, {}), 'skin_dark': (skin_dark, {}), 'skin_dragon': (skin_dragon, {}),
    'skin_tycoon': (tycoon, {'cut': 7}), 'skin_neon': (neon, {}), 'skin_champion': (laurel, {}), 'skin_maid': (maid, {}), 'axel_hat': (axel, {}), 'splatterina_hat': (splatterina, {}), 'eye_of_cthulhu_mask': (cthulhu, {}), 'moon_lord_mask': (moon_lord, {}),
}


def main():
    cells, table = [], {}
    for key, (draw, options) in HATS.items():
        hats = [Hat(view) for view in VIEWS]
        for hat in hats:
            draw(hat)
        fronts, backs = zip(*(hat.done() for hat in hats))
        table[key] = {'cell': len(cells), **options}
        cells.extend(fronts)
        if any(back[..., 3].any() for back in backs):
            table[key]['behind'] = len(cells)
            cells.extend(backs)
    sheet = np.zeros((-(-len(cells) // COLUMNS) * SIZE, COLUMNS * SIZE, 4), np.uint8)
    for n, cell in enumerate(cells):
        y, x = n // COLUMNS * SIZE, n % COLUMNS * SIZE
        sheet[y:y + SIZE, x:x + SIZE] = cell
    Image.fromarray(sheet).save(OUT / 'heads.png', optimize=True)
    rows = ''.join(f'  {key}: {json.dumps(row)},\n' for key, row in table.items())
    (OUT / 'heads.js').write_text(
        '// Gerado por scripts/palidle_hats.py; não edite à mão.\n'
        '// cell: o primeiro dos três quadros (frente, direita e costas) em heads.png; behind: os da camada de trás;\n'
        '// cut: a linha acima da qual o cabelo some; mane: os tons que cobrem o que sobra dele.\n'
        f'export const SHEET = {{ size: {SIZE}, columns: {COLUMNS}, head: {HEAD}, middle: {MIDDLE} }}\n'
        f'export const HEADS = {{\n{rows}}}\n', encoding='utf-8')
    print(len(HATS), 'peças,', len(cells), 'quadros')


if __name__ == '__main__':
    main()
