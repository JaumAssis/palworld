# Ícone do Palidle: o Lamball de todos/ em um quadro dourado, com as cores do logo. O da aba e o do celular vão para frontend/public/;
# o grande e o animado, para divulgar o jogo em outros sites, vão para divulgacao/.
# Uso: python frontend/scripts/palidle_icon.py
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'frontend/public'
SHOW = ROOT / 'divulgacao'
N = 64
CELL = 64
FOOT = 56  # onde ele pisa
INK = (22, 15, 28, 255)
GOLD = [(255, 224, 138, 255), (240, 172, 60, 255), (200, 98, 34, 255)]
SKY = [(74, 144, 210), (96, 166, 224), (126, 190, 236), (160, 212, 244)]
GRASS = [(112, 184, 80), (86, 158, 70), (66, 130, 62)]


def inside(x, y, edge, cut):
    """Dentro do quadrado a edge pixels da borda, com os cantos cortados em degraus."""
    a, b = min(x, N - 1 - x) - edge, min(y, N - 1 - y) - edge
    return a >= 0 and b >= 0 and a + b >= cut


def tile(edge, line):
    """O quadro: contorno escuro, moldura dourada e o campo atrás. edge: largura da moldura."""
    img = Image.new('RGBA', (N, N))
    for y in range(N):
        for x in range(N):
            if not inside(x, y, 0, 7):
                continue
            if not inside(x, y, line, 6):
                color = INK
            elif not inside(x, y, line + edge, 5):
                color = GOLD[0] if y < N * 0.3 else GOLD[1] if y < N * 0.7 else GOLD[2]
            elif not inside(x, y, line * 2 + edge, 4):
                color = INK
            elif y < 42:
                color = (*SKY[min(3, (y + (x + y) % 2) // 11)], 255)
            else:
                color = (*GRASS[min(2, (y - 42 + (x + y) % 2) // 6)], 255)
            img.putpixel((x, y), color)
    return img


def lamball(pose=0):
    """O Lamball de frente (terceira fileira da folha), sem a sobra em volta. pose: o passo, de 0 a 3."""
    sheet = Image.open(ROOT / 'todos/lamball.png').convert('RGBA')
    one = sheet.crop((CELL * pose, CELL * 2, CELL * (pose + 1), CELL * 3))
    one.putalpha(one.getchannel('A').point(lambda a: 255 if a > 110 else 0))
    return one.crop(one.getbbox())


def outlined(img):
    """Com um contorno escuro de 1 pixel, para se soltar do fundo."""
    out = Image.new('RGBA', (img.width + 2, img.height + 2))
    dark = Image.new('RGBA', img.size, INK)
    for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)):
        out.paste(dark, (dx, dy), img)
    out.paste(img, (1, 1), img)
    return out


def shadow(img, half):
    """A sombra no chão. half: metade da largura; encolhe quando ele pula."""
    for sx in range(N // 2 - half, N // 2 + half):
        for sy in range(FOOT - 3, FOOT + 1):
            if img.getpixel((sx, sy))[:3] in GRASS:
                img.putpixel((sx, sy), (48, 100, 52, 255))


def full():
    img, pal = tile(3, 2), outlined(lamball())
    shadow(img, pal.width // 2 - 5)
    img.alpha_composite(pal, ((N - pal.width) // 2, FOOT - pal.height))
    return img


# ---- O animado. 24 quadros: ele anda, pisca e, no fim, pula e solta moedas.
FRAMES = 24
STEP_MS = 90
HOP = {13: 1, 14: 4, 15: 6, 16: 7, 17: 6, 18: 4, 19: 1}  # quadro: altura do pulo
CLOUD = ['..####....', '.#######..', '##########']
COIN = {
    'wide': ['..#####..', '.#+++++#.', '#++---++#', '#+-+++-o#', '#+-+++-o#', '#+-+++-o#', '#++---oo#', '.#+oooo#.', '..#####..'],
    'thin': ['..#..', '.#+#.', '#++o#', '#++o#', '#++o#', '#++o#', '#++o#', '.#o#.', '..#..'],
}
COIN_COLORS = {'#': INK, '+': (255, 214, 74, 255), '-': (214, 128, 26, 255), 'o': (236, 158, 36, 255)}
# de onde cada moeda sai e para onde vai, em pixels por quadro
COINS = [(18, 34, -1.5, -5.2), (46, 34, 1.5, -5.2), (27, 30, -0.8, -6.4), (37, 30, 0.8, -6.4)]


def stamp(img, rows, colors, left, top, only=None):
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            px, py = left + x, top + y
            if c in colors and 0 <= px < N and 0 <= py < N and img.getpixel((px, py))[3] and (only is None or img.getpixel((px, py))[:3] in only):
                img.putpixel((px, py), colors[c])


def blink(pal):
    """Fecha os olhos: o brilho deles vira a cor do rosto, com um risco."""
    mid, face = pal.width // 2, pal.getpixel((pal.width // 2, 17))
    lit = [(x, y) for y in range(13, 21) for x in range(mid - 9, mid + 9) if 2 < abs(x - mid + 0.5) < 9 and pal.getpixel((x, y))[0] > 190 and pal.getpixel((x, y))[2] < 130]
    row = sum(y for _, y in lit) // max(1, len(lit))
    for left in (mid - 7, mid + 3):
        for x in range(left, left + 4):
            for y in range(row - 2, row + 3):
                pal.putpixel((x, y), INK if y == row + 1 else face)
    return pal


def animated():
    base, frames = tile(3, 2), []
    for n in range(FRAMES):
        img, up = base.copy(), HOP.get(n, 0)
        for start, y in ((4, 9), (36, 20)):  # a volta de cada nuvem fecha com a da animação
            x = (start + n * 72 // FRAMES) % 72 - 9
            stamp(img, CLOUD, {'#': (240, 250, 255, 255)}, x, y, SKY)
        pose = 1 if up else n // 2 % 4
        pal = lamball(pose)
        if n in (7, 8):
            pal = blink(pal)
        pal = outlined(pal)
        shadow(img, pal.width // 2 - 5 - up)
        img.alpha_composite(pal, ((N - pal.width) // 2, FOOT - pal.height - up))
        for x in range(N):  # o brilho que corre pela moldura
            for y in range(N):
                if img.getpixel((x, y)) in GOLD and not inside(x, y, 5, 5) and 0 <= x + y - (n * 8 - 20) < 9:
                    img.putpixel((x, y), (255, 250, 226, 255))
        t = n - 14
        if t >= 0:
            for i, (x, y, dx, dy) in enumerate(COINS):
                side = COIN['wide' if (t + i) % 4 < 2 else 'thin']
                stamp(img, side, COIN_COLORS, round(x + dx * t) - len(side[0]) // 2, round(y + dy * t + 1.15 * t * t) - 4)
        frames.append(img)
    return frames


def save_gif(frames, path, size):
    """Uma paleta só para todos os quadros, sem pontilhado, e os cantos transparentes."""
    strip = Image.new('RGB', (N, N * len(frames)))
    for n, img in enumerate(frames):
        strip.paste(img.convert('RGB'), (0, N * n))
    palette = strip.quantize(255, dither=Image.Dither.NONE)
    out = []
    for img in frames:
        flat = img.convert('RGB').quantize(palette=palette, dither=Image.Dither.NONE)
        flat.paste(255, mask=img.getchannel('A').point(lambda a: 0 if a else 255))
        out.append(flat.resize((size, size), Image.NEAREST))
    out[0].save(path, save_all=True, append_images=out[1:], duration=STEP_MS, loop=0, transparency=255, disposal=2, optimize=False)


def small():
    """Para a aba do navegador, onde cabem 16 pixels: só o rosto, em 32, com uma moldura fina."""
    size = 32
    img, pal = Image.new('RGBA', (size, size)), outlined(lamball())
    left, top = (pal.width - size) // 2, -2
    for y in range(size):
        for x in range(size):
            a, b = min(x, size - 1 - x), min(y, size - 1 - y)
            if a + b < 4:
                continue
            if a < 2 or b < 2 or a + b < 6:
                img.putpixel((x, y), GOLD[0] if y < 10 else GOLD[1] if y < 22 else GOLD[2])
                continue
            px, py = x + left, y + top
            dot = pal.getpixel((px, py)) if 0 <= py < pal.height else (0, 0, 0, 0)
            img.putpixel((x, y), dot if dot[3] else (*SKY[0], 255))
    return img


def main():
    img = full()
    tab = small()
    tab.save(OUT / 'palidle-aba.png', optimize=True)
    SHOW.mkdir(exist_ok=True)
    img.resize((1024, 1024), Image.NEAREST).save(SHOW / 'palidle-icone.png', optimize=True)
    save_gif(animated(), SHOW / 'palidle-icone-animado.gif', 512)
    img.resize((192, 192), Image.NEAREST).save(OUT / 'palidle-icone-192.png', optimize=True)


if __name__ == '__main__':
    main()
