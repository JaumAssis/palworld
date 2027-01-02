"""Gera as skins de Pal do Palidle, em src/idle/palskins/. Por enquanto, uma: o Lamball com a tiara de 2027.

Uso: python -B scripts/palidle_palskins.py [prévia.png]     (a partir de frontend/; precisa de pillow)

Cada skin tem 4 folhas: a comum e a do desmaio (_ko), no tamanho da arte, e as duas de novo no tamanho do mapa (_map e _ko_map). No mapa o
Pal é reduzido (scale, em species.js), e os números da tiara, reduzidos junto, não daria para ler: lá o corpo diminui, e a tiara não.
A do desmaio tem 4 linhas: as duas de sempre, para a direita, e as duas para a esquerda, para o 2027 não aparecer ao contrário.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image

ART = Path('../todos')
OUT = Path('src/idle/palskins')
SCALE = json.loads(re.search(r'^  lamball: (\{.*\}),$', Path('src/idle/species.js').read_text(encoding='utf-8'), re.M)[1])['scale']

DIGITS = {'2': '111 001 111 100 111', '0': '111 101 101 101 111', '7': '111 001 001 010 010'}
GOLD = ['#fffbd0', '#ffe87a', '#ffd040', '#f8b428', '#e89018']
DARK = '#3a1c34'
WIDTH, HEIGHT = 21, 11
FOOT = 9  # a linha da tiara que encosta na cabeça


def color(code, shade=1.0):
    return tuple(round(int(code[n:n + 2], 16) * shade) for n in (1, 3, 5)) + (255,)


def tiara(back=False):
    """A tiara em pé: os números em cima de uma faixa dourada com pedrinhas. De costas, os números ficam ao contrário e sem brilho."""
    img = Image.new('RGBA', (WIDTH, HEIGHT))
    dots = {}
    for n, digit in enumerate('2027'):
        for y, line in enumerate(DIGITS[digit].split()):
            for x, on in enumerate(line):
                if on == '1':
                    dots[3 + n * 4 + x, 1 + y] = color(GOLD[y])
    for x in range(WIDTH):  # a faixa, que desce nas pontas
        low = 1 if x in (0, 1, WIDTH - 2, WIDTH - 1) else 0
        dots[x, 7 + low] = color('#ffe070')
        dots[x, 8 + low] = color('#d88818')
    for x, gem in ((4, '#58c8f0'), (10, '#ff5a8a'), (16, '#58c8f0')):
        dots[x, 7] = color(gem)
        dots[x, 8] = color(gem, 0.7)
    for (x, y) in dots:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            at = (x + dx, y + dy)
            if at not in dots and 0 <= at[0] < WIDTH and 0 <= at[1] < HEIGHT:
                img.putpixel(at, color(DARK))
    for at, value in dots.items():
        img.putpixel(at, value)
    if not back:
        return img
    img = img.transpose(Image.FLIP_LEFT_RIGHT)
    img.putdata([(round(r * 0.72), round(g * 0.66), round(b * 0.6), a) for r, g, b, a in img.getdata()])
    return img


def turned(angle):
    """Girada para a direita, sem borrar."""
    if angle == 0:
        return tiara()
    side = 32
    img = Image.new('RGBA', (side, side))
    img.alpha_composite(tiara(), ((side - WIDTH) // 2, (side - HEIGHT) // 2))
    return img.resize((side * 8, side * 8), Image.NEAREST).rotate(-angle, Image.NEAREST).resize((side, side), Image.NEAREST)


def smaller(frame, size):
    """O corpo no tamanho do mapa, com a borda inteira, como resize faz em sprites.js."""
    if frame.width == size:
        return frame
    img = frame.resize((size, size), Image.BOX if size * 2 <= frame.width else Image.LANCZOS)
    img.putalpha(img.getchannel('A').point(lambda a: 255 if a > 120 else 0))
    return img


def frames(sheet):
    side = sheet.width // 8
    return [[sheet.crop((x * side, y * side, (x + 1) * side, (y + 1) * side)) for x in range(8)] for y in range(sheet.height // side)]


def horns(frame):
    """O meio dos chifrinhos, de frente ou de costas."""
    top = frame.getbbox()[1]
    found = [x for y in range(top, top + 7) for x in range(64) for r, _, b, a in [frame.getpixel((x, y))] if a > 40 and r > 200 and r - b > 90]
    return (min(found) + max(found)) / 2


def put(img, piece, x, y, foot=None):
    """Põe a peça com o meio em x e, com foot, a linha foot dela em y; sem ele, o meio dela em y."""
    img.alpha_composite(piece, (round(x - piece.width / 2), round(y - (piece.height / 2 if foot is None else foot))))


SIDE = [35, 29]  # o meio da cabeça para a direita e para a esquerda
# Desmaiando: onde a tiara está em cada quadro e quanto girou. Ela escapa da cabeça, gira no ar e fica de pé no chão, ao lado do Pal.
FALL = [(51, 38, 0), (54, 36, 8), (46, 27, -22), (58, 14, 40), (76, 26, 120), (83, 56, 250), (83, 79, 345), (83, 83, 0)]


def walking(scale):
    rows = frames(Image.open(ART / 'lamball.png').convert('RGBA'))
    size = round(64 * scale)
    out = Image.new('RGBA', (size * 8, size * len(rows)))
    for y, row in enumerate(rows):
        for x, frame in enumerate(row):
            way = y % 4  # direita, esquerda, frente, costas
            at = SIDE[way] if way < 2 else horns(frame) + 0.5
            img = smaller(frame, size)
            put(img, tiara(way == 3), at * scale, frame.getbbox()[1] * scale + 3, FOOT)
            out.paste(img, (x * size, y * size))
    return out


def fainting(scale):
    rows = frames(Image.open(ART / 'desmaiados/lamball.png').convert('RGBA'))
    size = round(96 * scale)
    out = Image.new('RGBA', (size * 8, size * 4))
    for y, row in enumerate(rows):
        for x, frame in enumerate(row):
            px, py, angle = FALL[x] if y == 0 else FALL[-1]
            body = smaller(frame, size)
            for left in (False, True):
                img = body.transpose(Image.FLIP_LEFT_RIGHT) if left else body.copy()
                reach = min(px * scale, size - WIDTH / 2)
                put(img, turned(-angle if left else angle), size - reach if left else reach, py * scale)
                out.paste(img, (x * size, (y + (2 if left else 0)) * size))
    return out


OUT.mkdir(exist_ok=True)
made = {'lamball_tiara': walking(1), 'lamball_tiara_ko': fainting(1), 'lamball_tiara_map': walking(SCALE), 'lamball_tiara_ko_map': fainting(SCALE)}
for name, img in made.items():
    img.save(OUT / f'{name}.png', optimize=True)

if len(sys.argv) > 1:
    wide = max(img.width for img in made.values()) * 2
    page = Image.new('RGBA', (wide, sum(img.height * 2 + 8 for img in made.values())), (90, 122, 90, 255))
    top = 0
    for img in made.values():
        big = img.resize((img.width * 2, img.height * 2), Image.NEAREST)
        page.alpha_composite(big, (0, top))
        top += big.height + 8
    page.save(sys.argv[1])
