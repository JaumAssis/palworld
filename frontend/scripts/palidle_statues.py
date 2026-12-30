"""Gera as estátuas do Palidle (Jetragon, do Bless, e Anubis, das efígies) a partir dos modelos 3D de todos/Estatuas, e os
ícones das efígies de todos/Efiges.

Uso, em frontend/: python scripts/palidle_statues.py      (precisa de pillow e numpy)

Escreve em src/idle/bag/: jetragon_statue.png e anubis_statue.png (corpo inteiro), anubis.png (o ícone do bolso, no tamanho dos
de palidle_bag.py) e effigies.png (uma fila de quadros de ICON px, na ordem de EFFIGIES, em src/idle/statueRules.js).
"""
from functools import cache

import numpy as np
from PIL import Image

from palidle_bag import H, W
from palidle_items import ICON, ROOT, shrink

STATUES = ROOT / 'todos' / 'Estatuas'
OUT = ROOT / 'frontend/src/idle/bag'
EFFIGIES = ['Lifmunk', 'Lamball', 'Pengullet', 'Munchill', 'Rooby', 'Herbil', 'Tanzee', 'Depresso', 'Cattiva', 'Lunaris', 'Relaxaurus', 'Yakumo', 'Mimog']
CANVAS = 580
LIGHT = np.array([-0.5, 0.7, 0.62]) / np.linalg.norm([-0.5, 0.7, 0.62])


@cache
def load(folder):
    """Os triângulos do .obj: posições (n, 3, 3), normais (n, 3, 3), uv (n, 3, 2) e a textura de cada um."""
    path = next(folder.glob('*.obj'))
    names, material = {}, None
    for line in path.with_suffix('.mtl').read_text().splitlines():
        key, _, value = line.partition(' ')
        if key == 'newmtl':
            material = value
        elif key == 'map_Kd':
            names[material] = folder / value
    data, faces, owner = {'v': [], 'vt': [], 'vn': []}, [], []
    for line in path.read_text().splitlines():
        key, *rest = line.split() if line.strip() else ['#']
        if key in data:
            data[key].append([float(x) for x in rest])
        elif key == 'usemtl':
            material = rest[0]
        elif key == 'f':
            corners = [[int(i) - 1 for i in corner.split('/')] for corner in rest]
            for n in range(1, len(corners) - 1):
                faces.append([corners[0], corners[n], corners[n + 1]])
                owner.append(material)
    faces = np.array(faces)
    v, vt, vn = (np.array(data[key]) for key in ('v', 'vt', 'vn'))
    return v[faces[..., 0]], vn[faces[..., 2]], vt[faces[..., 1]][..., :2], np.array(owner), names


def render(folder, yaw, pitch, tint):
    """Desenha o modelo de frente, girado, com luz de cima e da esquerda. tint: a cor da pedra e quanto dela entra."""
    pos, normal, uv, owner, names = load(folder)
    a, b = np.radians(yaw), np.radians(pitch)
    turn = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    tilt = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
    spin = (tilt @ turn).T
    pos, normal = pos @ spin, normal @ spin
    low, high = pos.reshape(-1, 3).min(0), pos.reshape(-1, 3).max(0)
    scale = (CANVAS - 20) / max(high[0] - low[0], high[1] - low[1])
    x = (pos[..., 0] - (low[0] + high[0]) / 2) * scale + CANVAS / 2
    y = CANVAS / 2 - (pos[..., 1] - (low[1] + high[1]) / 2) * scale
    depth = np.full((CANVAS, CANVAS), -np.inf)
    image = np.zeros((CANVAS, CANVAS, 4), np.uint8)
    maps = {name: np.asarray(Image.open(path).convert('RGB').resize((1024, 1024), Image.BOX), float) for name, path in names.items()}
    mean = {name: texture.mean() for name, texture in maps.items()}
    for n in range(len(pos)):
        px, py = x[n], y[n]
        area = (px[1] - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (py[1] - py[0])
        if abs(area) < 1e-9:
            continue
        x0, x1 = max(0, int(px.min())), min(CANVAS - 1, int(px.max()) + 1)
        y0, y1 = max(0, int(py.min())), min(CANVAS - 1, int(py.max()) + 1)
        gy, gx = np.mgrid[y0:y1 + 1, x0:x1 + 1]
        w1 = ((gx - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (gy - py[0])) / area
        w2 = ((px[1] - px[0]) * (gy - py[0]) - (gx - px[0]) * (py[1] - py[0])) / area
        w0 = 1 - w1 - w2
        z = w0 * pos[n, 0, 2] + w1 * pos[n, 1, 2] + w2 * pos[n, 2, 2]
        hit = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6) & (z > depth[y0:y1 + 1, x0:x1 + 1])
        if not hit.any():
            continue
        weights = np.stack([w0[hit], w1[hit], w2[hit]], 1)
        depth[y0:y1 + 1, x0:x1 + 1][hit] = z[hit]
        at = (weights @ uv[n]) % 1
        texture = maps[owner[n]]
        color = texture[((1 - at[:, 1]) * 1023).astype(int), (at[:, 0] * 1023).astype(int)]
        light = weights @ normal[n]
        light /= np.maximum(np.linalg.norm(light, axis=1, keepdims=True), 1e-6)
        shade = 0.36 + 0.7 * (light @ LIGHT).clip(0) + 0.12 * light[:, 1]
        grain = color.mean(1, keepdims=True) / mean[owner[n]]
        stone = np.array(tint[0]) * grain ** 0.8
        color = (color * (1 - tint[1]) + stone * tint[1]) * shade[:, None]
        image[y0:y1 + 1, x0:x1 + 1][hit] = np.concatenate([color.clip(0, 255), np.full((len(color), 1), 255)], 1).astype(np.uint8)
    return Image.fromarray(image)


def bust(statue, box):
    """O ícone do bolso: um pedaço da estátua, do tamanho dos outros."""
    art = shrink(statue.crop(box), 64, 18)
    sheet = Image.new('RGBA', (W, H))
    sheet.paste(art, ((W - art.width) // 2, H - art.height))
    return sheet


if __name__ == '__main__':
    jetragon = render(STATUES / 'Jetragon Statue/jetragon statue', -22, 10, ((168, 172, 186), 0.75))
    anubis = render(STATUES / 'Anubis Statue/Anubis Statue', -68, 10, ((178, 128, 96), 0.25))
    for name, statue in (('jetragon', jetragon), ('anubis', anubis)):
        shrink(statue, 144, 24).save(OUT / f'{name}_statue.png', optimize=True)
    left, top, right, bottom = anubis.getbbox()
    bust(anubis, (left, top, right, top + int((right - left) * 0.75))).save(OUT / 'anubis.png', optimize=True)
    row = Image.new('RGBA', (ICON * len(EFFIGIES), ICON))
    for n, name in enumerate(EFFIGIES):
        folder = f'Estátua de {name}'
        art = shrink(ROOT / 'todos/Efiges' / folder / f'{folder}.png', ICON)
        row.paste(art, (n * ICON + (ICON - art.width) // 2, (ICON - art.height) // 2))
    row.save(OUT / 'effigies.png', optimize=True)
