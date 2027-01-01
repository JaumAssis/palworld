"""Gera a capa do Palidle: a que aparece quando alguém manda o link da /idle e a deitada, 16:9, para divulgar em outros sites.

Uso: python scripts/palidle_cover.py public      (de frontend/; precisa de pillow)

Só junta artes que o jogo já tem: o campo da Invasão, os Pals e o jogador de todos/, e as letras de PixelTitle.jsx e PixelText.jsx.
"""
import re
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageDraw

SRC = Path('src/idle')
SPRITES = Path('../todos')
W, H = 1200, 630  # a do link; main troca pela deitada na segunda volta
WIDE = 1280, 720
SHOW = Path('../divulgacao')
DOT = 3
INK = '#0d0d1b'
GROUND = 572  # onde todos pisam
# (folha, onde fica o meio). O jogador vem de Player/.
CAST = [('vixy', 95), ('penking', 260), ('Player/jogadora', 438), ('lamball', 580), ('anubis', 738), ('jetragon', 990)]


def sprite(name):
    """O Pal parado, de frente, no tamanho que tem no jogo."""
    img = Image.open(SPRITES / f'{name}.png').convert('RGBA')
    side = img.width // 8
    one = img.crop((0, 6 * side, side, 7 * side))
    scale = 1
    if '/' not in name:
        scale = float(re.search(rf'\b{name}: \{{.*?"scale": ([\d.]+)', (SRC / 'species.js').read_text('utf-8'))[1])
    one = one.crop(one.getbbox())
    small = one.resize((round(one.width * scale), round(one.height * scale)), Image.LANCZOS) if scale != 1 else one
    small.putalpha(small.getchannel('A').point(lambda a: 255 if a > 120 else 0))
    return small.resize((small.width * DOT, small.height * DOT), Image.NEAREST)


def title(draw, dot, top):
    text = (SRC / 'PixelTitle.jsx').read_text('utf-8')
    glyphs = {k: re.findall(r"'([#.]+)'", v) for k, v in re.findall(r"^  ([A-Z]): \[(.*)\],$", text, re.M)}
    colors = re.findall(r"'(#\w{6})'", re.search(r'ROW_COLORS = \[(.*)\]', text)[1])
    cells, x = [], 0
    for letter in 'PALIDLE':
        cells += [(x + i, y) for y, row in enumerate(glyphs[letter]) for i, c in enumerate(row) if c == '#']
        x += len(glyphs[letter][0]) + 2
    left = (W - (x - 2) * dot) // 2
    box = lambda x, y, w=1, h=1: (left + x * dot, top + y * dot, left + (x + w) * dot - 1, top + (y + h) * dot - 1)
    for cx, cy in cells:
        draw.rectangle(box(cx - 1, cy - 1, 3, 4), fill=INK)
    for cx, cy in cells:
        draw.rectangle(box(cx, cy + 1), fill='#8e3420')
    for cx, cy in cells:
        draw.rectangle(box(cx, cy), fill=colors[cy])


def phrase(draw, words, dot, top):
    """Uma linha com o alfabeto do jogo. *palavra* sai em amarelo."""
    text = (SRC / 'PixelText.jsx').read_text('utf-8')
    font = dict(re.findall(r"'?([A-Z\d.,!?])'?: '([#. ]+)'", text))
    marks = {'\u0300': (['.#...', '..#..'], 0), '\u0301': (['...#.', '..#..'], 0), '\u0302': (['..#..', '.#.#.'], 0), '\u0303': (['.#..#', '#.##.'], 0), '\u0327': (['..#..', '.#...'], 10)}
    cells, x = [], 0
    for word in words.split():
        color = '#ffd23f' if '*' in word else '#fffbf0'
        wide = 0
        for c in unicodedata.normalize('NFD', word.replace('*', '')).upper():
            if c in marks:
                shape, at = marks[c]
                cells += [(x - wide - 1 + i, y + at, color) for y, row in enumerate(shape) for i, d in enumerate(row) if d == '#']
                continue
            rows = font[c].split()
            wide = len(rows[0])
            cells += [(x + i, y + 3, color) for y, row in enumerate(rows) for i, d in enumerate(row) if d == '#']
            x += wide + 1
        x += 3
    left = W // 2 - (x - 4) * dot // 2
    for cx, cy, _ in cells:
        draw.rectangle((left + (cx - 1) * dot, top + (cy - 1) * dot, left + (cx + 2) * dot - 1, top + (cy + 2) * dot - 1), fill=INK)
    for cx, cy, color in cells:
        draw.rectangle((left + cx * dot, top + cy * dot, left + (cx + 1) * dot - 1, top + (cy + 1) * dot - 1), fill=color)


def cover(path):
    field = Image.open(SRC / 'raid/field.png').convert('RGBA')
    field = field.resize((field.width * DOT, field.height * DOT), Image.NEAREST)
    left, top = (field.width - W) // 2, field.height - H - 60
    img = field.crop((left, top, left + W, top + H))
    draw = ImageDraw.Draw(img)
    ground = GROUND + H - 630
    for name, x in CAST:
        one, x = sprite(name), x + (W - 1200) // 2
        draw.ellipse((x - one.width // 3, ground - 12, x + one.width // 3, ground + 9), fill='#7a4c30')
        img.alpha_composite(one, (x - one.width // 2, ground - one.height))
    extra = (H - 630) // 3
    title(draw, 15, 34 + extra)
    phrase(draw, 'Seu Pal *vai* *à* *luta.* Você relaxa.', 5, 178 + extra)
    img.convert('RGB').quantize(255, dither=Image.Dither.NONE).save(path, optimize=True)


def main(out):
    global W, H
    cover(Path(out) / 'palidle-capa.png')
    W, H = WIDE
    SHOW.mkdir(exist_ok=True)
    cover(SHOW / 'palidle-capa-16x9.png')


if __name__ == '__main__':
    main(sys.argv[1])
