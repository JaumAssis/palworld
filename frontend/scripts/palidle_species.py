"""Gera src/idle/species.js: todos os Pals com sprite, com atributos, raridade, folhas de sprite e onde aparecem.

Uso: python -B scripts/palidle_species.py      (a partir de frontend/; precisa de pillow)

Fontes: ../todos/status/status.json (atributos), todos.json, faltantes.json, bixos.json,
desmaiados.json, lucky.json e predador.json (folhas). As regras de distribuição estão em biome(), pair() e SOURCES.
"""
import json
from pathlib import Path

from PIL import Image

ART = Path('../todos')
ELEMENTS = {'Normal': 'normal', 'Folha': 'grass', 'Terra': 'ground', 'Água': 'water', 'Eletricidade': 'electric', 'Fogo': 'fire', 'Gelo': 'ice', 'Sombra': 'dark', 'Dragão': 'dragon'}

# Quem não aparece solto nos mapas.
LEGENDARY = 'paladius necromus frostallion frostallion_dark neptilius jetragon panthalus'
RAID = 'bellanoir bellanoir_libero blazamut_ryu xenolord hartalis'
REALMS = 'penking arsox foxcicle foxparks_cryst caprity_noct bushi vaelet wixen blazehowl lunaris verdash sibelyx smokie nitemary tetroise_primo prunelia wistella'
# Sem versão Lucky em todos/: não são selvagens. Ficam para a Chocadeira.
EGG = 'pengullet_lux penking_lux kingpaca_ice finsider_ignis ghangler_ignis moldron_cryst celesdir_noct aegidron silvance dandilord astralym xenoguard'
SOURCES = {i: name for name, ids in (('legendary', LEGENDARY), ('raid', RAID), ('realm', REALMS), ('egg', EGG)) for i in ids.split()}
# Exceções à regra de biome(), para todo ambiente ter Pals comuns.
FIXED = {i: b for b, ids in {
    'meadow': 'lamball chikipi vixy', 'woods': 'cattiva direhowl', 'sakura': 'cinnamoth lullu beegarde souffline valentail flopie ribbuny_botan',
    'desert': 'rushoar fuddler hangyu puffolt', 'sanctuary': 'chillet chillet_ignis lapure yakumo celaray nitewing fenglope_lux fenglope',
    'swamp': 'solmora_lux jellroy gloopie croajiro_noct needoll gumoss', 'night': 'vanwyrm_ice',
}.items() for i in ids.split()}


def biome(i, els, r):
    if i in FIXED:
        return FIXED[i]
    first = els[0]
    if 'Dragão' in els and r >= 5 or first == 'Dragão':
        return 'sanctuary'
    if first == 'Normal':
        return 'meadow' if r == 1 else 'woods' if r == 2 else 'hills' if r <= 5 else 'sakura'
    if first == 'Folha':
        return 'meadow' if r == 1 else 'woods' if r <= 4 else 'swamp' if r <= 6 else 'sakura'
    if first == 'Água':
        return 'beach' if r <= 5 else 'swamp' if r <= 8 else 'sanctuary'
    if first in ('Terra', 'Eletricidade'):
        return 'hills' if r <= 4 else 'desert'
    if first in ('Gelo', 'Fogo'):
        return 'snow' if first == 'Gelo' else 'volcano'
    return 'night'  # Sombra: são os noturnos


# Ambientes, do mais brando ao mais perigoso.
BIOMES = ['meadow', 'woods', 'beach', 'hills', 'swamp', 'desert', 'snow', 'night', 'volcano', 'sakura', 'sanctuary']


# Nomes das áreas de cada ambiente, da mais fraca à mais forte: português | inglês.
NAMES = {
    'meadow': """Campina do Orvalho|Dewdrop Meadow
Pasto das Brisas|Breezy Pasture
Colina dos Primeiros Passos|First Steps Knoll
Prado do Vento Livre|Free Wind Prairie
Planalto do Trovão Distante|Distant Thunder Plateau""",
    'woods': """Bosque dos Sussurros|Whispering Grove
Trilha da Raiz Torta|Crooked Root Trail
Mata do Galho Partido|Broken Bough Woods
Selva dos Olhos Verdes|Green Eyes Jungle
Coração da Mata Ancestral|Heart of the Ancient Woods""",
    'beach': """Enseada das Conchas|Seashell Cove
Areal da Maré Mansa|Gentle Tide Sands
Baía dos Coqueiros|Palm Bay
Recife do Sal Vivo|Living Salt Reef
Costa da Correnteza|Riptide Coast
Gruta da Maré Cheia|High Tide Grotto
Baía da Tormenta|Tempest Bay
Abismo das Ondas Negras|Black Wave Abyss
Trono do Maremoto|Tidal Wave Throne""",
    'hills': """Colinas do Outono|Autumn Hills
Encosta das Folhas Rubras|Red Leaf Slope
Ladeira da Faísca|Spark Hillside
Serra do Cascalho|Gravel Ridge
Mirante dos Raios|Lightning Overlook
Penhasco do Eco Bravo|Fierce Echo Cliff
Desfiladeiro dos Titãs|Titan Gorge
Pico do Rei Outonal|Autumn King's Peak""",
    'swamp': """Brejo da Névoa|Misty Bog
Charco dos Cogumelos|Mushroom Mire
Lodaçal das Sombras|Shadow Mudflats
Mangue do Silêncio|Silent Mangrove
Pântano dos Afogados|Marsh of the Drowned
Raízes do Veneno|Venom Roots
Lamaçal da Fera Antiga|Mire of the Elder Beast
Ventre do Pântano Morto|Belly of the Dead Swamp""",
    'desert': """Dunas da Miragem|Mirage Dunes
Areias Escaldantes|Scorching Sands
Vale dos Cactos|Cactus Valley
Leito do Rio Seco|Dry Riverbed
Cânion da Poeira|Dust Canyon
Mar de Areia Rubra|Red Sand Sea
Planície do Sol Cruel|Cruel Sun Plain
Garganta dos Escorpiões|Scorpion Throat
Ossário das Dunas|Boneyard Dunes
Cidade Soterrada|Buried City
Muralha da Tempestade de Areia|Sandstorm Wall
Tumba dos Mil Relâmpagos|Tomb of a Thousand Bolts
Fortaleza de Pedra Viva|Living Stone Fortress
Olho do Deserto|Eye of the Desert
Pirâmide do Juízo Final|Pyramid of Doomsday""",
    'snow': """Clareira da Primeira Neve|First Snow Glade
Trilha do Sopro Frio|Cold Breath Trail
Lago de Vidro|Glass Lake
Bosque Congelado|Frozen Grove
Vale do Vento Cortante|Cutting Wind Vale
Encosta da Avalanche|Avalanche Slope
Gruta dos Cristais Azuis|Blue Crystal Cavern
Tundra dos Uivos|Howling Tundra
Muralha do Inverno|Winter's Wall
Geleira Partida|Shattered Glacier
Cume da Nevasca Negra|Black Blizzard Summit
Palácio do Gelo Eterno|Palace of Eternal Ice
Coração do Zero Absoluto|Heart of Absolute Zero""",
    'night': """Alameda do Crepúsculo|Twilight Lane
Jardim das Lápides|Garden of Headstones
Ruínas Esquecidas|Forgotten Ruins
Vila dos Ausentes|Village of the Absent
Bosque Sem Lua|Moonless Woods
Capela Partida|Broken Chapel
Travessa dos Lamentos|Wailing Passage
Cemitério dos Corvos|Raven Graveyard
Poço dos Murmúrios|Well of Murmurs
Mansão do Último Suspiro|Last Breath Manor
Catacumbas Geladas|Chilling Catacombs
Salão das Velas Mortas|Hall of Dead Candles
Labirinto dos Pesadelos|Nightmare Labyrinth
Cripta do Sangue Frio|Cold Blood Crypt
Ponte das Almas|Bridge of Souls
Espelho da Meia-Noite|Midnight Mirror
Torre do Eclipse|Eclipse Tower
Biblioteca dos Segredos Mortais|Library of Deadly Secrets
Santuário Profanado|Defiled Shrine
Fosso dos Condenados|Pit of the Damned
Corte da Noite Eterna|Court of Endless Night
Portão do Submundo|Underworld Gate
Trono das Trevas|Throne of Darkness""",
    'volcano': """Campo das Cinzas|Ashen Field
Trilha da Brasa|Ember Trail
Encosta Fumegante|Smoldering Slope
Vale do Enxofre|Sulfur Vale
Rio de Magma|Magma River
Forja Rachada|Cracked Forge
Planície Calcinada|Charred Plain
Fornalha dos Gigantes|Furnace of Giants
Fenda Incandescente|Incandescent Rift
Cratera da Fúria|Crater of Fury
Caldeira do Dragão Rubro|Red Dragon Caldera
Inferno de Obsidiana|Obsidian Inferno
Núcleo do Vulcão Imortal|Core of the Undying Volcano""",
    'sakura': """Jardim das Pétalas|Petal Garden
Caminho das Lanternas|Lantern Path
Pomar da Primavera|Spring Orchard
Ponte das Cerejeiras|Cherry Blossom Bridge
Templo do Vento Rosa|Pink Wind Temple
Bosque dos Mil Botões|Grove of a Thousand Buds
Pátio dos Guerreiros|Warriors' Courtyard
Dojo da Lâmina Florida|Blooming Blade Dojo
Vale das Raposas Sagradas|Vale of the Sacred Foxes
Jardim Proibido|Forbidden Garden
Castelo da Flor de Aço|Steel Blossom Castle
Trono da Imperatriz|Empress's Throne
Árvore da Eternidade|Tree of Eternity""",
    'sanctuary': """Escadaria das Nuvens|Stairway of Clouds
Jardim de Cristal|Crystal Garden
Planalto dos Guardiões|Guardians' Plateau
Ninho dos Dragões|Dragons' Nest
Pilares do Firmamento|Pillars of the Firmament
Vale das Escamas Douradas|Vale of Golden Scales
Observatório das Estrelas|Star Observatory
Mar de Cristal Suspenso|Floating Crystal Sea
Arena dos Antigos|Arena of the Ancients
Cidadela Celeste|Celestial Citadel
Portal dos Imortais|Gate of the Immortals
Coroa dos Dragões Reais|Crown of the Royal Dragons
Altar da Criação|Altar of Creation
Fim do Mundo|World's End""",
}


def pair(homes, rarity):
    """Áreas de dois Pals: um da metade mais comum do ambiente e um da metade mais rara, os dois em ordem."""
    out = []
    for n, home in enumerate(BIOMES):
        ids = sorted(homes[home], key=lambda i: rarity[i])  # empates ficam na ordem da Palpédia
        if len(ids) % 2:  # sobrou um: o mais comum do ambiente aparece em duas áreas
            ids.insert(0, ids[0])
        half = len(ids) // 2
        groups = [[ids[k], ids[half + k]] for k in range(half)]
        for k, group in enumerate(groups):
            power = sum(rarity[i] for i in group) / len(group) + n * 0.25 + k * 0.05
            out.append((0 if 'lamball' in group else power, home, group))
    return [(home, group) for _, home, group in sorted(out, key=lambda x: x[0])]


def by_time(order):
    """Dupla do dia e da noite de cada área. Os noturnos só aparecem à noite, em todas as áreas: nas Ruínas,
    cada área tem os seus; nas outras, os das Ruínas, divididos por igual e na mesma ordem. De dia, as Ruínas recebem
    o comum e o raro das duas áreas anteriores."""
    dark = [n for n, (home, _) in enumerate(order) if home == 'night']
    light = [n for n, (home, _) in enumerate(order) if home != 'night']
    out = []
    for n, (home, group) in enumerate(order):
        if home == 'night':
            a, b = [m for m in light if m < n][-2:]
            out.append((home, [order[a][1][0], order[b][1][1]], group))
        else:
            out.append((home, group, order[dark[light.index(n) * len(dark) // len(light)]][1]))
    return out


# Tamanho no mapa: até quantos metros vai cada classe e quantos pixels o Pal ocupa. O jogador tem 71.
SIZES = [('tiny', 0.95, 34), ('small', 1.4, 42), ('medium', 2.1, 56), ('large', 3.3, 76), ('giant', 99, 104)]
# Quem é comprido e muito fino some na conta de baixo: a escala é escolhida à mão.
SCALES = {'skutlass': 2, 'skutlass_ignis': 2}
METERS = {'chikipi': 0.7, 'lamball': 0.9, 'cattiva': 1.0}  # sem altura nos arquivos


def size(i, sheet):
    """Classe e escala do desenho. Conta também o comprimento, para um Pal baixo e comprido não encolher demais."""
    image = Image.open(ART / f'{i}.png').convert('RGBA')
    frame = image.width // 8

    def box(row):
        cell = image.crop((0, frame * row, frame, frame * (row + 1)))
        x0, y0, x1, y1 = cell.getchannel('A').point(lambda a: 255 * (a > 40)).getbbox()
        return x1 - x0, y1 - y0

    (length, _), (_, height) = box(4), box(6)  # de lado e de frente
    extent = max(height, length * 0.8)
    meters = METERS.get(i, sheet.get('altura_m', 1.5)) * extent / height
    if frame == 128:  # desenhado para ser grande
        meters = max(meters, 2)
    name, _, pixels = next(c for c in SIZES if meters <= c[1])
    # Só os gigantes crescem, e pouco: esticar demais estragaria o pixel art.
    return {'size': name, 'scale': SCALES.get(i) or round(min(1.35 if name == 'giant' else 1, pixels / extent), 2)}


def read(path):
    return json.loads((ART / path).read_text(encoding='utf-8'))


def listed(data):
    return {b['id']: b for b in (data if isinstance(data, list) else data['bichos'])}


if __name__ == '__main__':
    sheets = {**listed(read('todos.json')), **listed(read('faltantes.json'))}
    down = listed(read('desmaiados/desmaiados.json'))
    lucky = listed(read('sprites_variantes/lucky/lucky.json'))
    predator = listed(read('sprites_variantes/predador/predador.json'))
    lines, count, homes, rarity = [], {}, {b: [] for b in BIOMES}, {}
    for p in read('status/status.json')['pals']:
        i, s, r = p['id'], p['status'], p['raridade']['nivel']
        if not (ART / f'{i}.png').exists():
            continue
        sheet = sheets.get(i, {'chao_y': 62, 'fps_andar': 10, 'fps_parado': 6})
        source = SOURCES.get(i, 'wild')
        data = {
            'name': p['nome'], 'no': p['numero'], 'el': [ELEMENTS[e] for e in p['elementos']] or ['normal'], 'rarity': r,
            'hp': s['hp'], 'atk': max(s['ataque_corpo'], s['ataque_distancia']), 'def': s['defesa'],
            'speed': round(min(62, max(36, 30 + (s['vel_corrida'] or 800) / 40))),
            # Linha do chão nas folhas: normal, desmaiado, Lucky e Predador (0 = não tem).
            'floor': [sheet['chao_y'], down[i]['chao_y'], lucky.get(i, {}).get('chao_y', 0), predator.get(i, {}).get('chao_y', 0)],
            **size(i, sheet),
            'fps': [sheet['fps_andar'], sheet['fps_parado']],
            'from': source, 'biome': biome(i, p['elementos'], r) if source == 'wild' else None,
        }
        rarity[i] = r
        if source == 'wild':
            homes[data['biome']].append(i)
        count[source] = count.get(source, 0) + 1
        lines.append(f'  {i}: {json.dumps(data, ensure_ascii=False)},\n')
    areas, order = [], {b: 0 for b in BIOMES}
    for home, day, night in by_time(pair(homes, rarity)):
        names = NAMES[home].split('\n')
        pt, en = names[order[home]].split('|')
        order[home] += 1
        areas.append({'id': f'{home}_{order[home]}', 'biome': home, 'name': {'pt': pt, 'en': en}, 'day': day, 'night': night})
    for home, used in order.items():
        print(home, used, end=' ')
    for home, used in order.items():
        assert used == len(NAMES[home].split('\n')), f'{home}: {used} áreas'
    assert len({a['name'][lang] for a in areas for lang in ('pt', 'en')}) == 2 * len(areas), 'nome repetido'
    Path('src/idle/species.js').write_text(
        '// Gerado por scripts/palidle_species.py; não edite à mão.\nexport const SPECIES = {\n' + ''.join(lines) + '}\n'
        '// Da mais fraca à mais forte. day e night são quem aparece em cada período: o comum da área e o raro.\nexport const AREAS = [\n'
        + ''.join(f'  {json.dumps(a, ensure_ascii=False)},\n' for a in areas) + ']\n', encoding='utf-8')
    print(len(lines), 'Pals,', len(areas), 'áreas', count)
