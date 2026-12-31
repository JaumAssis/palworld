"""Monta as figuras dos boosts de XP com os sprites que já estão em todos/ (nada é redesenhado).

Rode de frontend/:  python -B scripts/palidle_boosts.py
Grava src/idle/icons/boosts.png (3 quadros de 80 x 68: personagem, Pal, os dois) e troca os mesmos
três ícones, em tamanho menor, nas folhas icons28.png e icons36.png.
"""
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent.parent
TODOS = HERE.parent / 'todos'
ICONS = HERE / 'src' / 'idle' / 'icons'
W, H = 80, 68
FIRST = 5  # playerXp, palXp e bothXp são os ícones 5, 6 e 7 da lista ART de Icon.jsx
GREEN, LIGHT, DARK = (76, 175, 80, 255), (150, 230, 130, 255), (22, 18, 34, 255)


def front(path, frame):
    """O quadro parado, de frente, sem as sobras vazias em volta."""
    cell = Image.open(path).convert('RGBA').crop((0, 6 * frame, frame, 7 * frame))
    return cell.crop(cell.getbbox())


def bust(name, rows):
    """Só o rosto e os ombros do personagem."""
    body = front(TODOS / 'Player' / f'{name}.png', 96).crop((0, 0, 24, rows))
    return body.crop(body.getbbox())


def arrow():
    """A seta verde de aumento."""
    rows = ['.....##.....', '....#ll#....', '...#lggg#...', '..#lggggg#..', '.#lggggggg#.', '#lggggggggg#',
            '####lggg####', '...#lggg#...', '...#lggg#...', '...#lggg#...', '...######...']
    img = Image.new('RGBA', (12, len(rows)))
    for y, row in enumerate(rows):
        for x, dot in enumerate(row):
            if dot != '.':
                img.putpixel((x, y), {'#': DARK, 'l': LIGHT, 'g': GREEN}[dot])
    return img


def compose(size, parts):
    img = Image.new('RGBA', size)
    for part, x, y in parts:
        layer = Image.new('RGBA', size)
        layer.paste(part, (x, y))  # pode sair pela borda
        img.alpha_composite(layer)
    return img


def double(img):
    return img.resize((img.width * 2, img.height * 2), Image.NEAREST)


man, woman = bust('jogador', 29), bust('jogadora', 29)
pals = {name: front(TODOS / f'{name}.png', 64) for name in ('cattiva', 'lamball', 'chikipi')}


def trio():
    """Cattiva atrás, no meio; Lamball e Chikipi na frente, cortados embaixo para os três rostos aparecerem."""
    return [(pals['cattiva'], 20, 0), (pals['lamball'], -4, 27), (pals['chikipi'], W - pals['chikipi'].width, 27)]


up = arrow()
duo = [(double(man), 0, H - 2 * man.height), (double(woman), W - 2 * woman.width, H - 2 * woman.height)]
both = [(man, 0, 0), (woman, W - woman.width, 0), *trio()]
corner = (up, W - up.width, H - up.height)
wide = [compose((W, H), [*parts, corner]) for parts in (duo, trio(), both)]

sheet = Image.new('RGBA', (3 * W, H))
for n, img in enumerate(wide):
    sheet.paste(img, (n * W, 0))
sheet.save(ICONS / 'boosts.png', optimize=True)

# Nas folhas pequenas, os rostos cabem no tamanho original; o trio é reduzido.
for cell in (28, 36):
    path = ICONS / f'icons{cell}.png'
    icons = Image.open(path).convert('RGBA')
    for n, img in enumerate(wide):
        if n == 0:
            img = compose((42, 36), [(man, 0, 7), (woman, 42 - woman.width, 7), (up, 15, 0)])
        img = img.crop(img.getbbox())
        img.thumbnail((cell, cell), Image.LANCZOS)
        square = Image.new('RGBA', (cell, cell))
        square.paste(img, ((cell - img.width) // 2, (cell - img.height) // 2))
        icons.paste(square, ((FIRST + n) * cell, 0))
    icons.save(path, optimize=True)
