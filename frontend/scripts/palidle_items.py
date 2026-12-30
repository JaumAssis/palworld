"""Gera os itens do Palidle: os ícones em pixel art, os chapéus que aparecem no personagem e a lista com os números.

Uso, em frontend/: python scripts/palidle_items.py      (precisa de pillow e numpy)

Lê todos/itens (cada item é uma pasta com .png e .txt) e escreve em src/idle/gear/: icons.png, wear.png, gear.js e recipes.js.
As roupas do corpo não são imagem: src/idle/dress.js pinta o personagem com as cores de lá.
"""
import json
import re
import struct
import subprocess
import unicodedata
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[2]
ITEMS = ROOT / 'todos' / 'itens'
OUT = ROOT / 'frontend' / 'src' / 'idle' / 'gear'

ICON, COLUMNS = 32, 24
WEAR, HEAD_AT = 44, 18  # lado do quadro do chapéu e a linha dele em que fica o topo da cabeça
WEAR_COLUMNS = 12
BACK, HIP = 34, 15  # tamanho da arma nas costas e o do que fica preso no quadril
INK = (24, 18, 34)
RARITIES = ['COMUM', 'INCOMUM', 'RARO', 'ÉPICO', 'LENDÁRIO']


# ---------------------------------------------------------------- leitura dos .txt
def read(folder):
    text = (folder / f'{folder.name}.txt').read_text(encoding='utf-8').replace('\r', '')
    line = lambda key: (re.search(rf'^{key}: *(.+)$', text, re.M) or [None, None])[1]
    blocks = re.findall(r'^RARIDADE: ([^\n]+)\n(.*?)(?=\n\n|\Z)', text, re.M | re.S)
    listed = re.search(r'^COMO FABRICAR\n(.*?)(?=\n\n|\Z)', text, re.M | re.S)
    gives = re.search(r'Rende (\d+)', listed[1]) if listed else None
    effects = re.search(r'^Efeitos: (.+)$', blocks[0][1], re.M) if blocks else None
    return {
        'name': folder.name, 'en': line('Nome em inglês'), 'kind': line('Categoria'), 'game': line('Id no jogo'),
        'tech': int(line('Nível de tecnologia') or 0), 'price': int((line('Preço') or '0').replace('.', '')),
        'rarity': line('Raridade'), 'rars': [RARITIES.index(name) for name, _ in blocks], 'effects': effects[1] if effects else '',
        'needs': re.findall(r'^- (\d+) (.+)$', listed[1], re.M) if listed else [], 'gives': int(gives[1]) if gives else 1,
        'steps': [[part.strip().split(' ', 1) for part in found[1].split(',')] if (found := re.search(r'^Fabricação: (\d.+)$', block, re.M)) else [] for _, block in blocks],
        'about': re.sub(r'\s+', ' ', (re.search(r'O QUE É\n(.*?)\n\n', text, re.S) or ['', ''])[1]),
        'drops': re.findall(r'^- (.+?): (\d+) a (\d+) \(chance ([\d.]+)%\)', text, re.M), 'art': folder / f'{folder.name}.png',
    }


def folders(category):
    return [read(folder) for folder in sorted((ITEMS / category).iterdir()) if folder.is_dir() and not folder.name.startswith('_')]


def slug(name):
    plain = unicodedata.normalize('NFD', name).encode('ascii', 'ignore').decode().lower()
    key = re.sub(r'[^a-z0-9]+', '_', plain.replace("'", '')).strip('_')
    for long, short in (('cold_resistant', 'warm'), ('heat_resistant', 'cool'), ('lightweight', 'light'), ('command_baton_of_the', 'baton')):
        key = key.replace(long, short) # o progresso salvo guarda estes ids: quanto menores, melhor
    return key


# ---------------------------------------------------------------- pixel art
def shrink(art, size, colors=14, outline=True):
    """Reduz a figura a um desenho de poucas cores, borda dura e contorno escuro de 1 px. size: o lado maior."""
    image = Image.open(art).convert('RGBA') if isinstance(art, Path) else art
    image = image.crop(image.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox())
    room = size - 2 if outline else size
    scale = room / max(image.size)
    small = (max(1, round(image.width * scale)), max(1, round(image.height * scale)))
    data = np.asarray(image, float)
    alpha = data[..., 3:] / 255
    pre = Image.merge('RGBA', [Image.fromarray(np.uint8(np.clip(c, 0, 255))) for c in np.moveaxis(np.concatenate([data[..., :3] * alpha, data[..., 3:]], 2), 2, 0)])
    pre = np.asarray(pre.resize(small, Image.BOX), float)
    cover = pre[..., 3]
    rgb = np.uint8(np.clip(pre[..., :3] / np.maximum(cover[..., None] / 255, 0.02), 0, 255))
    flat = Image.fromarray(rgb)
    flat = ImageEnhance.Color(ImageEnhance.Contrast(ImageEnhance.Brightness(flat).enhance(1.14)).enhance(1.15)).enhance(1.25)
    solid = cover > 88
    # As cores saem só do que é sólido: o fundo não gasta lugar na paleta.
    pixels = np.asarray(flat)[solid]
    palette = Image.fromarray(pixels[None]).quantize(colors, Image.MEDIANCUT, dither=Image.NONE)
    flat = np.asarray(flat.quantize(palette=palette, dither=Image.NONE).convert('RGB'))
    pad = 1 if outline else 0
    out = np.zeros((small[1] + 2 * pad, small[0] + 2 * pad, 4), np.uint8)
    body = np.pad(solid, pad)
    out[body, :3] = flat[solid]
    out[body, 3] = 255
    if outline:
        near = np.zeros_like(body)
        near[1:] |= body[:-1]
        near[:-1] |= body[1:]
        near[:, 1:] |= body[:, :-1]
        near[:, :-1] |= body[:, 1:]
        out[near & ~body] = (*INK, 255)
    return Image.fromarray(out)


def centered(image, side):
    cell = Image.new('RGBA', (side, side))
    cell.paste(image, ((side - image.width) // 2, (side - image.height) // 2))
    return cell


# Como cada peça de cabeça fica no personagem. A cabeça tem uns 23 px de largura e 23 de altura; os olhos ficam na linha 15.
#   largura do desenho, linha em que ele termina (contada do topo da cabeça), para que lado a figura olha (r, l ou f)
#   e o jeito: cap = cobre o cabelo; face = cobre a cabeça e deixa o rosto à mostra; full = cobre tudo; band = só pousa em cima.
CAP, BRIM = (27, 12, 'f', 'cap'), (36, 12, 'f', 'cap')
HATS = {
    'Adorno de Ghangler': (13, 8, 'r', 'band'), 'Adorno de Plumas': (15, 6, 'r', 'band'), 'Capacete': (27, 14, 'r', 'cap'),
    'Capacete Consagrado': (26, 13, 'l', 'band'), 'Capacete de Xenolord': (36, 13, 'l', 'cap'), 'Capacete para Virar Depresso': (30, 22, 'l', 'face'),
    'Capelo Universitário': (34, 9, 'f', 'cap'), 'Capuz Consagrado': (32, 23, 'l', 'face'), 'Capuz de Leezpunk': (27, 13, 'r', 'cap'),
    'Cartola': (31, 9, 'f', 'cap'), 'Chapéu de Bruxa': (37, 11, 'f', 'cap'), 'Chapéu de Cattiva': (33, 12, 'l', 'cap'),
    'Chapéu de Cawgnito': (38, 22, 'l', 'face'), 'Chapéu de Chikipi': (28, 12, 'l', 'cap'), 'Chapéu de Croajiro': (30, 11, 'l', 'cap'),
    'Chapéu de Dandilord': (30, 10, 'f', 'cap'), 'Chapéu de Dazzi': (30, 13, 'l', 'cap'), 'Chapéu de Disfarce de Axel': (30, 14, 'l', 'cap'),
    'Chapéu de Disfarce de Björn': (31, 25, 'l', 'face'), 'Chapéu de Disfarce de Lily': (33, 24, 'l', 'face'),
    'Chapéu de Disfarce de Marcus': (30, 24, 'l', 'face'), 'Chapéu de Disfarce de Saya': (30, 27, 'l', 'face'),
    'Chapéu de Disfarce de Victor': (30, 24, 'l', 'face'), 'Chapéu de Disfarce de Zoe': (33, 27, 'l', 'face'),
    'Chapéu de Explorador': (34, 12, 'l', 'cap'), 'Chapéu de Fantasia de Auri': (31, 26, 'l', 'face'), 'Chapéu de Fantasia de Zenara': (28, 27, 'l', 'face'),
    'Chapéu de Fazendeiro': (36, 12, 'f', 'cap'), 'Chapéu de Feltro': (37, 12, 'f', 'cap'), 'Chapéu de Gloopie': (31, 24, 'l', 'face'),
    'Chapéu de Gumoss': (27, 11, 'f', 'cap'), 'Chapéu de Icelyn': (36, 18, 'l', 'face'), 'Chapéu de Jelliette': (30, 11, 'f', 'cap'),
    'Chapéu de Katress': (37, 13, 'l', 'cap'), 'Chapéu de Killamari': (32, 17, 'l', 'face'), 'Chapéu de Penking': (37, 12, 'f', 'cap'),
    'Chapéu de Shroomer': (34, 11, 'f', 'cap'), 'Chapéu de Sibelyx': (35, 11, 'f', 'cap'), 'Chapéu de Splatterina': (33, 20, 'l', 'face'),
    'Chapéu de Swee': (30, 17, 'f', 'face'), 'Chapéu de Tarantriss': (28, 13, 'l', 'cap'), 'Chapéu de Tocotoco': (36, 14, 'l', 'cap'),
    'Chapéu de Tocotoco Sorridente': (36, 14, 'l', 'cap'), 'Chapéu de Turtacle': (32, 13, 'r', 'cap'), 'Chapéu-coco': (31, 11, 'f', 'cap'),
    'Chifre do Conquistador': (31, 7, 'f', 'band'), 'Coroa Real': (24, 7, 'f', 'band'), 'Coroa da Salvação': (37, 15, 'l', 'cap'),
    'Coroa de Bruxa': (24, 7, 'f', 'band'), 'Coroa de Ouro': (25, 7, 'f', 'band'), 'Elmo Antigo': (28, 19, 'l', 'visor'),
    'Elmo Consagrado': (29, 22, 'l', 'face'), 'Elmo de Dumud': (33, 20, 'l', 'face'), 'Elmo de Exolita': (28, 21, 'l', 'visor'),
    'Elmo de Lamball': (32, 18, 'f', 'face'), 'Elmo de Metal': (27, 18, 'l', 'visor'), 'Elmo de Metal Pal': (28, 21, 'l', 'visor'),
    'Elmo de Metal Refinado': (27, 18, 'l', 'visor'), 'Elmo de Plastiaço': (28, 21, 'l', 'visor'), 'Grinalda de Lyleen': (15, 8, 'f', 'band'),
    'Máscara Consagrada': (28, 24, 'l', 'full'), 'Máscara do Olho de Cthulhu': (34, 22, 'l', 'full'), 'Máscara do Senhor da Lua': (26, 26, 'l', 'full'),
    'Tiara de Herbil': (24, 6, 'f', 'band'), 'Tiara de Kingpaca': (24, 6, 'f', 'band'), 'Tiara de Orelhas Longas': (25, 9, 'f', 'band'),
    'Tiara de Ribbuny': (22, 6, 'f', 'band'), 'Tricórnio': (36, 12, 'l', 'cap'),
}


def smooth_back(image):
    """A parte de trás do chapéu: a mesma silhueta, sem olhos nem detalhes."""
    data = np.asarray(image).copy()
    solid = data[..., 3] > 0
    ink = solid & (data[..., :3].astype(int) == INK).all(2)
    paint = solid & ~ink
    source = data[..., :3].astype(float)
    result = data.copy()
    for y, x in zip(*np.nonzero(paint)):
        box = (slice(max(0, y - 4), y + 5), slice(max(0, x - 5), x + 6))
        result[y, x, :3] = np.median(source[box][paint[box]], 0)
    return Image.fromarray(result)


def visor_back(image):
    """Por trás, um visor é só a tira que o prende."""
    colors = np.asarray(image)
    colors = colors[(colors[..., 3] > 0) & (colors[..., :3].sum(2) > 150)][:, :3]
    tone = tuple(int(v) for v in np.median(colors, 0))
    cell = Image.new('RGBA', (24, 5), (*INK, 255))
    cell.paste((*tone, 255), (0, 1, 24, 4))
    cell.paste((*(min(255, v + 40) for v in tone), 255), (0, 1, 24, 2))
    return cell


def hat_cells(item):
    """Os três quadros do chapéu: de frente, virado para a direita e por trás."""
    width, bottom, looks, way = HATS[item['name']]
    source = Image.open(item['art']).convert('RGBA')
    box = source.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
    longest = width * max(1, (box[3] - box[1]) / (box[2] - box[0]))
    art = shrink(item['art'], round(longest), 12)
    if art.height > HEAD_AT + bottom:
        art = art.crop((0, art.height - HEAD_AT - bottom, art.width, art.height)) if way != 'cap' else shrink(item['art'], HEAD_AT + bottom, 12)
    flipped = art.transpose(Image.FLIP_LEFT_RIGHT)
    back = visor_back(art) if way == 'visor' else smooth_back(flipped) if way != 'band' else flipped
    cells = []
    for view, image in (('front', art), ('right', flipped if looks == 'l' else art), ('back', back)):
        cell = Image.new('RGBA', (WEAR, WEAR))
        low = 13 if way == 'visor' and view == 'back' else bottom
        cell.paste(image, ((WEAR - image.width) // 2, HEAD_AT + low - image.height))
        cells.append(cell)
    return cells


# ---------------------------------------------------------------- números
# level: nível do jogador para vestir. Os bônus são em %, na raridade comum; quem tem várias raridades cresce com elas (gearRules.js).
def level_of(tech):
    return 1 + round(499 * ((max(1, min(80, tech)) - 1) / 79) ** 1.7)


ELEMENT = {'Fogo': 'fire', 'Gelo': 'ice', 'Água': 'water', 'Elétrico': 'electric', 'Grama': 'grass', 'Terra': 'ground', 'Escuridão': 'dark', 'Dracônico': 'dragon', 'Não Elemental': 'normal'}
# Peças sem nível de tecnologia no site: o nível que elas teriam.
TECH = {
    'Brilho Noturno': 60, 'Cetro da Elizabee': 20, 'Espingarda do Vórtice': 62, 'Excalibur': 66, 'Lança-Mísseis Múltiplo': 70, 'Lendário Espada-Gato': 72, 'Lâmina da Terra': 74, 'Terraprisma': 78,
    'Armadura de Placas Consagradas': 66, 'Capacete Consagrado': 60, 'Capuz Consagrado': 62, 'Elmo Consagrado': 64, 'Máscara Consagrada': 66, 'Máscara do Olho de Cthulhu': 70, 'Máscara do Senhor da Lua': 74,
    'Chapéu de Fazendeiro': 5, 'Capacete': 8, 'Tiara de Orelhas Longas': 11, 'Chapéu de Explorador': 14, 'Chapéu-coco': 18, 'Chapéu de Feltro': 22, 'Capelo Universitário': 26, 'Cartola': 30, 'Chapéu de Bruxa': 34, 'Tricórnio': 38,
}
# De onde vêm: area = selvagens das áreas do nível da peça; species = daquele Pal; boss = daqueles chefes; chest = dos baús das Masmorras, desse andar em diante.
HATS_OF = {'Adorno de Ghangler': 'ghangler', 'Capuz de Leezpunk': 'leezpunk', 'Elmo de Dumud': 'dumud', 'Elmo de Lamball': 'lamball', 'Grinalda de Lyleen': 'lyleen', 'Tiara de Herbil': 'herbil', 'Tiara de Kingpaca': 'kingpaca', 'Tiara de Ribbuny': 'ribbuny', 'Chapéu de Tocotoco Sorridente': 'tocotoco', 'Capacete para Virar Depresso': 'depresso', 'Armadura para Virar Depresso': 'depresso', 'Cetro da Elizabee': 'elizabee'}
REALMS = 'penking arsox foxcicle foxparks_cryst caprity_noct bushi vaelet wixen blazehowl lunaris verdash sibelyx smokie nitemary tetroise_primo neptilius prunelia wistella'.split()
DISGUISES = ['Zoe', 'Lily', 'Axel', 'Marcus', 'Victor', 'Saya', 'Björn', 'Auri', 'Zenara']
CHESTS = {
    'Coroa de Ouro': 20, 'Coroa Real': 40, 'Coroa de Bruxa': 50, 'Chifre do Conquistador': 60, 'Coroa da Salvação': 70, 'Chapéu de Dandilord': 60, 'Capacete Consagrado': 40, 'Capuz Consagrado': 40, 'Elmo Consagrado': 50,
    'Máscara Consagrada': 50, 'Armadura de Placas Consagradas': 60, 'Máscara do Olho de Cthulhu': 70, 'Máscara do Senhor da Lua': 80, 'Espada-Gato': 30, 'Brilho Noturno': 50, 'Espingarda do Vórtice': 60, 'Excalibur': 60,
    'Lança-Mísseis Múltiplo': 60, 'Lendário Espada-Gato': 90, 'Lâmina da Terra': 80, 'Terraprisma': 90,
}
BOSSES = {
    'Capacete de Xenolord': ['boss_xenolord'], 'Chapéu de Penking': ['realm_penking'], 'Chapéu de Sibelyx': ['realm_sibelyx'],
    **{f'Chapéu de {"Fantasia" if name in ("Auri", "Zenara") else "Disfarce"} de {name}': [f'realm_{REALMS[n]}', f'realm_{REALMS[n + 9]}'] for n, name in enumerate(DISGUISES)},
}

# Acessórios: só os que mudam em % a luta dos Pals. (inglês, vaga, elemento, bônus, nível, origem)
WHISTLES = [('de Fogo', 'Fire', 'fire'), ('de Gelo', 'Ice', 'ice'), ('de Água', 'Water', 'water'), ('Elétrico', 'Electric', 'electric'), ('de Grama', 'Grass', 'grass'), ('de Terra', 'Ground', 'ground'), ('de Escuridão', 'Dark', 'dark'), ('Dracônico', 'Dragon', 'dragon'), ('Não Elemental', 'Neutral', 'normal')]
BATONS = [
    ('da Ascensão', 'of Ascension', 'normal', {'boss': ['boss_paladius', 'boss_hartalis']}), ('da Realeza Marinha', 'of the Sea Royalty', 'water', {'boss': ['boss_neptilius', 'boss_panthalus']}),
    ('do Dragão Divino', 'of the Divine Dragon', 'dragon', {'boss': ['boss_jetragon']}), ('do Monarca do Breu', 'of the Dark Monarch', 'dark', {'boss': ['boss_necromus', 'boss_bellanoir', 'boss_bellanoir_libero', 'boss_frostallion_dark']}),
    ('do Monarca dos Espíritos', 'of the Spirit Monarch', 'grass', {'boss': ['realm_verdash', 'realm_prunelia']}), ('do Regente da Terra', 'of the Earth Ruler', 'ground', {'chest': 70}),
    ('do Regente do Fogo', 'of the Fire Ruler', 'fire', {'boss': ['boss_blazamut_ryu', 'realm_blazehowl']}), ('do Regente do Gelo', 'of the Ice Ruler', 'ice', {'boss': ['boss_frostallion', 'realm_sibelyx']}),
    ('do Regente dos Raios', 'of the Lightning Ruler', 'electric', {'chest': 70}),
]
TALISMANS = [('Anubis', 'anubis', 'ground'), ('Blazamut', 'blazamut', 'fire'), ('Frostallion', None, 'ice'), ('Hartalis', None, 'normal'), ('Jetragon', None, 'dragon'), ('Lyleen', 'lyleen', 'grass'), ('Lyleen Noct', 'lyleen_noct', 'dark'), ('Neptilius', None, 'water'), ('Orserk', 'orserk', 'electric')]
RINGS = [('Blazehowl', None, 'fire', 'grass'), ('Cryolinx', 'cryolinx', 'ice', 'dragon'), ('Elphidran', 'elphidran', 'dragon', 'dark'), ('Faleris', 'faleris', 'fire', 'ice'), ('Faleris Aqua', 'faleris_aqua', 'water', 'fire'), ('Fenglope Lux', 'fenglope_lux', 'electric', 'water'), ('Katress', 'katress', 'dark', 'normal'), ('Menasting Terra', 'menasting_terra', 'ground', 'electric'), ('Vaelet', None, 'grass', 'ground')]
ACCESSORIES = {
    'Apito do Apoio de Ataque': ('Attack Whistle', 'neck', {'atk': 3}, 40, {'chest': 10}), 'Apito do Apoio de Defesa': ('Defense Whistle', 'neck', {'def': 3}, 40, {'chest': 10}),
    **{f'Apito do Apoio {pt}': (f'{en} Whistle', 'neck', {'el': [el, 5]}, 40, {'chest': 10}) for pt, en, el in WHISTLES},
    **{f'Bastão de Comando {pt}': (f'Command Baton {en}', 'weapon', {'atk': 6, 'el': [el, 10]}, 250, source) for pt, en, el, source in BATONS},
    **{f'Proteção de {name}': (f'{name} Talisman', 'neck', {'def': 5, 'el': [el, 5]}, 150, {'species': wild} if wild else {'boss': [f'boss_{slug(name)}']}) for name, wild, el in TALISMANS},
    **{f'Anel de {name}': (f'{name} Ring', 'ring', {'el': [el, 6], 'res': [res, 6]}, 100, {'species': wild} if wild else {'boss': [f'realm_{slug(name)}']}) for name, wild, el, res in RINGS},
    'Amuleto de Reptyro': ('Reptyro Amulet', 'neck', {'heat': 2, 'res': ['fire', 10]}, 150, {'species': 'reptyro'}), 'Amuleto de Wumpo': ('Wumpo Amulet', 'neck', {'cold': 2, 'res': ['ice', 10]}, 150, {'species': 'wumpo'}),
    'Amuleto de Comerciante Itinerante': ('Traveling Merchant Amulet', 'neck', {'loot': 15, 'cold': 2, 'heat': 2}, 150, {'chest': 40}), 'Amuleto da Equipe de Reconhecimento': ('Recon Team Amulet', 'neck', {'hp': 8, 'cold': 2, 'heat': 2}, 200, {'chest': 60}),
    'Roupa de Baixo Quente': ('Cold Resistant Undershirt', 'under', {'cold': 1}, 30, {'species': 'chillet'}), 'Roupa de Baixo Refrescante': ('Heat Resistant Undershirt', 'under', {'heat': 1}, 30, {'species': 'foxparks'}),
    'Roupa de Baixo Quente e Refrescante': ('Multiclimate Undershirt', 'under', {'cold': 1, 'heat': 1}, 100, {'chest': 20}),
    'Emblema de Dogen': ('Dogen Emblem', 'neck', {'atk': 5}, 120, {'species': 'dogen'}), 'Emblema de Silvegis': ('Silvegis Emblem', 'neck', {'def': 6}, 120, {'species': 'silvegis'}),
}
GRENADES = {'Dracônica': 'dragon', 'Elétrica': 'electric', 'Enegrecedora': 'dark', 'Incendiária': 'fire', 'Inundante': 'water', 'Regelante': 'ice', 'Soterrante': 'ground', 'Verdejante': 'grass'}


def resistance(item):
    found = re.search(r'Redução de Dano (?:de )?(.+?) Nv', item['effects'])
    climate = {stat: int(level[1]) for stat, word in (('cold', 'Frio'), ('heat', 'Calor')) if (level := re.search(rf'Resistência ao {word} Nv\. (\d)', item['effects']))}
    return {**({'res': [ELEMENT[found[1]], 4]} if found else {}), **climate}


def weapon_bonus(item):
    tech, name, kind = item['tech'], item['name'], item['kind']
    if kind == 'Gancho':
        return {'coins': round(3 + tech * 0.2)}
    if kind == 'Detector de metais':
        return {'loot': 30}
    if 'Lança-Esferas' in name:
        return {'catch': {26: 5, 38: 8, 55: 12}[tech]}
    if 'Decalque' in name:
        return {'atk': 1}
    if 'Curadora' in name:
        return {'hp': 5}
    if 'Machado' in name or 'Picareta' in name:
        return {'atk': round(1 + tech * 0.05, 1), 'loot': {1: 5, 11: 10, 34: 15, 44: 25}[tech]}
    element = next((el for word, el in GRENADES.items() if word in name), None)
    if element:
        return {'atk': round(1 + tech * 0.05, 1), 'el': [element, 6]}
    return {'atk': round(2 + tech * 0.125, 1), **({'el': ['grass', 4]} if 'Elizabee' in name else {})}


def armor_bonus(item):
    tech, kind = item['tech'], item['kind']
    if kind == 'Escudo':
        return {'def': round(2 + tech * 0.075, 1)}
    if kind == 'Corpo':
        return {'hp': round(2 + tech * 0.1, 1), 'def': round(1 + tech * 0.06, 1), **resistance(item), **({'coins': 4} if ' Leve' in item['name'] else {})}
    if 'Disfarce' in item['name'] or 'Fantasia' in item['name']:
        return {'coins': 5}
    if tech >= 23 and ('Elmo' in item['name'] or 'Consagrad' in item['name'] or 'Máscara' in item['name']):
        return {'def': round(1 + tech * 0.06, 1), 'hp': round(1 + tech * 0.03, 1), **resistance(item)}
    return {'hp': 1, 'def': 1, **resistance(item)}


# ---------------------------------------------------------------- materiais
MATERIALS_EN = {
    'Adorno de Pluma de Penking': 'Penking Plume', 'Alma de Pal Grande': 'Large Pal Soul', 'Alma de Pal Média': 'Medium Pal Soul', 'Alma de Pal Pequena': 'Small Pal Soul', 'Alma de Pal Suprema': 'Giant Pal Soul', 'Areia Estelar': 'Star Sand',
    'Bela Flor': 'Beautiful Flower', 'Carvão Mineral': 'Coal', 'Chifre': 'Horn', 'Couro': 'Leather', 'Crista de Leezpunk': 'Leezpunk Crest', 'Cromita': 'Chromite', 'Diamante': 'Diamond', 'Enxofre': 'Sulfur', 'Esmeralda': 'Emerald', 'Exolita': 'Hexolite',
    'Exoquartzo': 'Hexolite Quartz', 'Fibra': 'Fiber', 'Fibra de Carbono': 'Carbon Fiber', 'Folha de Gumoss': 'Gumoss Leaf', 'Fragmento de Escuridão': 'Dark Fragment', 'Fragmento de Meteorito': 'Meteorite Fragment', 'Fragmento de Palúdio': 'Paldium Fragment',
    'Fulgorita Não Elemental': 'Neutral Fulgurite', 'Fulgorita da Escuridão': 'Dark Fulgurite', 'Fulgorita da Grama': 'Grass Fulgurite', 'Fulgorita da Terra': 'Ground Fulgurite', 'Fulgorita da Água': 'Water Fulgurite', 'Fulgorita do Dragão': 'Dragon Fulgurite', 'Fulgorita do Fogo': 'Fire Fulgurite', 'Fulgorita do Gelo': 'Ice Fulgurite', 'Fulgorita do Raio': 'Electric Fulgurite',
    'Glândula de Veneno': 'Venom Gland', 'Laço de Ribbuny': 'Ribbuny Ribbon', 'Lingote de Metal': 'Ingot', 'Lã': 'Wool', 'Lã de Swee': 'Swee Hair', 'Madeira Dura': 'Hard Wood', 'Minério Metálico': 'Ore', 'Minério de Marganês': 'Manganese Ore', 'Muco de Pal Aquático': 'Pal Fluids',
    'Nuvem de Dazzi': 'Dazzi Cloud', 'Núcleo Hipertérmico': 'Hyperthermic Core', 'Núcleo da Civilização Antiga': 'Ancient Civilization Core', 'Osso': 'Bone', 'Pano': 'Cloth', 'Pano Requintado': 'High Quality Cloth', 'Pelo de Katress': 'Katress Hair', 'Plastiaço': 'Plasteel', 'Pluma de Tocotoco': 'Tocotoco Feather',
    'Pólvora': 'Gunpowder', 'Quartzo Puro': 'Pure Quartz', 'Rubi': 'Ruby', 'Safira': 'Sapphire', 'Soralite': 'Soralite', 'Tentáculo de Killamari': 'Killamari Tentacle', 'Óleo cru': 'Crude Oil', 'Óleo de Pal Requintado': 'High Quality Pal Oil', 'Órgão Elétrico': 'Electric Organ', 'Órgão de Congelamento': 'Ice Organ', 'Órgão de Ignição': 'Flame Organ',
    'Madeira': 'Wood', 'Pedra': 'Stone', 'Paloxita': 'Paloxite', 'Barra Consagrada': 'Hallowed Bar', 'Casca de Árvore Antiga': 'Ancient Bark', 'Osso de Criatura Antiga': 'Ancient Creature Bone', 'Rocha de Lava Antiga': 'Ancient Lava Rock', 'Semente de Cebola': 'Onion Seeds', 'Semente de Tomate': 'Tomato Seeds',
    'Biobateria': 'Bio Battery', 'Carvão Vegetal': 'Charcoal', 'Cimento': 'Cement', 'Circuito Elétrico': 'Circuit Board', 'Computador': 'Computer', 'Corrosivo': 'Corrosive Solvent', 'Lingote de Marganês': 'Manganese Ingot', 'Lingote de Metal Pal': 'Pal Metal Ingot', 'Lingote de Metal Refinado': 'Refined Ingot',
    'Lingote de Paloxita': 'Paloxite Ingot', 'Lingote de Soralite': 'Soralite Ingot', 'Material de Refrigeração Absoluta': 'Bio Coolant', 'Núcleo de IA': 'AI Core', 'Polímero': 'Polymer', 'Prego': 'Nail', 'Tábua de Madeira': 'Wooden Board', 'Tábua de Madeira Requintada': 'Fine Wooden Board',
    'Núcleo de Predador': 'Predator Core', 'Peça da Civilização Antiga': 'Ancient Civilization Parts',
}
ANY = {'Núcleo de Predador': 'predator', 'Peça da Civilização Antiga': 'boss', 'Núcleo da Civilização Antiga': 'bossRare'}  # caem de qualquer Predador ou de qualquer chefe
# No Palworld saem do cenário, e não dos Pals: aqui, de qualquer selvagem dos ambientes dados. ambientes, chance (antes de MATERIAL_RATE), de, até.
FOUND = {
    'Madeira': [None, 1, 1, 3], 'Pedra': [None, 1, 1, 3], 'Paloxita': [['sanctuary'], 0.5, 1, 2], 'Barra Consagrada': [['night'], 0.5, 1, 3],
    'Casca de Árvore Antiga': [['woods'], 0.25, 1, 1], 'Osso de Criatura Antiga': [['desert'], 0.25, 1, 1], 'Rocha de Lava Antiga': [['volcano'], 0.25, 1, 1],
}
UNKNOWN = {'Mel', 'Cogumelo de Caverna', 'Água Benta da Árvore Mundial', 'Moeda de Ouro'}  # sem desenho em todos/itens, ou dinheiro: ficam fora das receitas
FLOOR_PRICE = {'Comum': 3, 'Incomum': 12, 'Raro': 40, 'Épico': 90, 'Lendário': 200}


def needs_of(pairs):
    return {slug(MATERIALS_EN[name]): int(amount) for amount, name in pairs if name not in UNKNOWN}


PARTS = [2, 2, 2, 5, 10]  # por raridade: o que só cai de chefe ou baú pede ao menos isto de Peça da Civilização Antiga


def recipe(item, pairs, rarity, source):
    """A receita do Palworld, com dois ajustes: a granada, que lá some ao ser usada, custa dez vezes mais, e troféu de chefe não sai de graça."""
    needs = needs_of(pairs)
    if len(needs) < len(pairs) and sum(needs.values()) < 3:
        return None  # quase tudo o que ela pede não existe aqui
    if item['kind'] == 'Arremesso':
        needs = {key: amount * 10 for key, amount in needs.items()}
    if 'boss' in source or 'chest' in source:
        parts = 'ancient_civilization_parts'
        needs[parts] = max(needs.get(parts, 0), PARTS[rarity])
    return needs


def species_names():
    text = (ROOT / 'frontend/src/idle/species.js').read_text(encoding='utf-8')
    return {name: key for key, name in re.findall(r'^  (\w+): \{"name": "([^"]+)"', text, re.M)}


# Armaduras têm detalhe demais para 32 px: o ícone delas é a própria roupa vestida, tirada de dress.js.
DRESS = """
import { readFileSync, writeSync } from 'node:fs'
const { dress } = await import(process.argv[1])
const input = readFileSync(0)
const [width, ...ids] = JSON.parse(input.subarray(4, 4 + input.readUInt32LE(0)))
const sheet = new Uint8ClampedArray(input.subarray(4 + input.readUInt32LE(0)))
for (const body of ids) {
  const data = sheet.slice()
  dress(data, sheet, width, 96, 'jogador', { body })
  let sent = 0
  while (sent < data.length) sent += writeSync(1, data, sent)
}
"""


def body_icons(ids):
    sheet = Image.open(ROOT / 'todos/Player/jogador.png').convert('RGBA')
    head = json.dumps([sheet.width, *ids]).encode()
    url = (ROOT / 'frontend/src/idle/dress.js').as_uri()
    raw = subprocess.run(['node', '--input-type=module', '-e', DRESS, url], input=struct.pack('<I', len(head)) + head + sheet.tobytes(), capture_output=True, check=True).stdout
    size = sheet.width * sheet.height * 4
    x, y = 48 - ICON // 2, 6 * 96 + 46  # parado, de frente: do pescoço às coxas
    for n in range(len(ids)):
        yield Image.frombytes('RGBA', sheet.size, raw[n * size:(n + 1) * size]).crop((x, y, x + ICON, y + ICON))


def build():
    gear, materials, hats, icons = {}, {}, [], []
    recipes, made = {}, {}

    def icon(item):
        icons.append(centered(shrink(item['art'], ICON, 14), ICON))
        return len(icons) - 1

    def add(item, slot, en, bonus, level, source, rarities):
        key = slug(en)
        assert key not in gear and len(key) < 30, key
        entry = {'slot': slot, 'name': item['name'], 'en': en, 'level': level, 'rars': rarities, 'bonus': bonus, 'from': source, 'icon': icon(item)}
        if item['name'] in HATS:
            entry['wear'] = len(hats)
            if HATS[item['name']][3] == 'face':
                entry['face'] = True
            hats.extend(hat_cells(item))
        elif slot in ('weapon', 'shield'):
            hip = slot == 'shield' or item['kind'] in ('Pistola', 'Arremesso', 'Gancho') or item['name'] in ('Cutelo', 'Brilho Noturno')
            entry['wear'] = len(hats)
            if hip and slot == 'weapon':
                entry['hip'] = True
            hats.append(centered(shrink(item['art'], HIP if hip else BACK, 9 if hip else 14), WEAR))
        gear[key] = entry
        steps = {rarity: needs for rarity, pairs in zip(rarities, item['steps'] or [item['needs']]) if pairs and (needs := recipe(item, pairs, rarity, source))}
        if steps:
            recipes[key] = steps

    for item in folders('Acessório'):
        if item['name'] in ACCESSORIES:
            en, slot, bonus, level, source = ACCESSORIES[item['name']]
            add(item, slot, en, bonus, level, source, [RARITIES.index(item['rarity'].upper())])
    names = species_names()
    for category, bonus_of in (('Arma', weapon_bonus), ('Armadura', armor_bonus)):
        for item in folders(category):
            if item['kind'] == 'Vara de pesca':
                continue
            name = item['name']
            item['tech'] = item['tech'] or TECH.get(name, 0)
            pal = HATS_OF.get(name) or names.get(name.removeprefix('Chapéu de ').strip())
            source = {'boss': BOSSES[name]} if name in BOSSES else {'chest': CHESTS[name]} if name in CHESTS else {'species': pal} if pal else {'area': True}
            assert item['tech'] or 'area' not in source, name
            slot = {'Cabeça': 'head', 'Corpo': 'body', 'Escudo': 'shield'}.get(item['kind'], 'weapon')
            level = level_of(item['tech']) if item['tech'] else {'boss': 20, 'chest': 60}.get(next(iter(source)), 1)
            add(item, slot, item['en'], bonus_of(item), level, source, item['rars'])
    lost = set()
    for item in folders('Material'):
        if item['name'] not in MATERIALS_EN:
            continue
        drops = {names[pal]: [float(chance) / 100, int(low), int(high)] for pal, low, high, chance in item['drops'] if pal in names}
        lost |= {pal for pal, *_ in item['drops'] if pal not in names}
        source = {'any': ANY[item['name']]} if item['name'] in ANY else {'found': FOUND[item['name']]} if item['name'] in FOUND else {'pals': drops}
        needs = needs_of(item['needs'])
        if needs:
            made[slug(MATERIALS_EN[item['name']])] = {'gives': item['gives'], 'needs': needs}
        assert drops or needs or 'pals' not in source, item['name']
        rarity = item['rarity']
        materials[slug(MATERIALS_EN[item['name']])] = {'name': item['name'], 'en': MATERIALS_EN[item['name']], 'rarity': list(FLOOR_PRICE).index(rarity), 'price': max(FLOOR_PRICE[rarity], round(item['price'] ** 0.5)), **source, 'icon': icon(item)}
    for key, one in made.items():  # fabricar para vender não dá lucro
        cost = sum(materials[part]['price'] * amount for part, amount in one['needs'].items())
        materials[key]['price'] = max(1, min(materials[key]['price'], cost // one['gives']))
    print('Pals citados que o jogo não tem:', sorted(lost))

    OUT.mkdir(exist_ok=True)
    wear = Image.new('RGBA', (WEAR_COLUMNS * WEAR, -(-len(hats) // WEAR_COLUMNS) * WEAR))
    for n, cell in enumerate(hats):
        wear.paste(cell, (n % WEAR_COLUMNS * WEAR, n // WEAR_COLUMNS * WEAR))
    wear.save(OUT / 'wear.png', optimize=True)

    table = lambda rows: ''.join(f'  {key}: {json.dumps(row, ensure_ascii=False)},\n' for key, row in rows.items())
    (OUT / 'gear.js').write_text(
        '// Gerado por scripts/palidle_items.py a partir de todos/itens; não edite à mão.\n'
        f'export const ICONS = {{ size: {ICON}, columns: {COLUMNS}, count: {len(icons)} }}\n'
        f'export const WEAR = {{ size: {WEAR}, columns: {WEAR_COLUMNS}, head: {HEAD_AT} }}\n'
        f'export const GEAR = {{\n{table(gear)}}}\n'
        f'export const MATERIALS = {{\n{table(materials)}}}\n', encoding='utf-8')
    (OUT / 'recipes.js').write_text(
        '// Gerado por scripts/palidle_items.py a partir de todos/itens; não edite à mão.\n'
        f'// Peças: {{ id: {{ raridade: {{ material: quantos }} }} }}. Materiais: quantos saem por vez (gives) e o que gastam.\nexport const RECIPES = {{\n{table(recipes)}}}\n'
        f'export const MADE = {{\n{table(made)}}}\n', encoding='utf-8')
    bodies = [key for key, piece in gear.items() if piece['slot'] == 'body']
    for key, cell in zip(bodies, body_icons(bodies)):
        icons[gear[key]['icon']] = cell
    sheet = Image.new('RGBA', (COLUMNS * ICON, -(-len(icons) // COLUMNS) * ICON))
    for n, cell in enumerate(icons):
        sheet.paste(cell, (n % COLUMNS * ICON, n // COLUMNS * ICON))
    sheet.save(OUT / 'icons.png', optimize=True)
    print(len(gear), 'peças,', len(materials), 'materiais,', len(recipes), 'peças com receita,', len(made), 'materiais fabricáveis,', len(hats), 'quadros de roupa,', sheet.size, wear.size)


if __name__ == '__main__':
    build()
