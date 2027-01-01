"""Gera src/idle/species.js: todos os Pals com sprite, com atributos, raridade, folhas de sprite e onde aparecem.

Uso: python -B scripts/palidle_species.py      (a partir de frontend/; precisa de pillow)

Fontes: ../todos/status/status.json (atributos), todos.json, faltantes.json, bixos.json,
desmaiados.json, lucky.json e predador.json (folhas). Quem vive onde: ../todos/biomas/pals_por_bioma.csv.
As regras de distribuição estão em settle(), couples() e SOURCES.
"""
import csv
import json
import unicodedata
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
# Biomas oficiais (../todos/biomas), do mais brando ao mais perigoso: nome na tabela, id e quantas áreas tem.
BIOMES = {'Campos': ('meadow', 14), 'Bambuzal': ('bamboo', 8), 'Ilhas Solitárias': ('beach', 10), 'Floresta': ('woods', 13), 'Zonas de Caça Proibida': ('reserve', 8), 'Vulcão': ('volcano', 11), 'Deserto': ('desert', 10), 'Neve': ('snow', 11), 'Ilha das Cerejeiras': ('sakura', 11), 'Terra Decaída': ('fallen', 12), 'Ilhas do Céu': ('sky', 8), 'Árvore Mundial': ('worldtree', 10)}
RANK = {name: n for n, name in enumerate(BIOMES)}
# Quem não está na tabela oficial, por só aparecer em masmorra ou meteoro.
ELSEWHERE = {'mau': 'Campos', 'mau_cryst': 'Neve', 'katress_ignis': 'Vulcão', 'xenovader': 'Terra Decaída'}
# Quanto custa pôr um Pal em um bioma, conforme como ele aparece lá.
PRESENCE = {'Solto': 0, 'Chefe Alfa': 1.5, 'Pesca': 3, 'Chefe': 3, 'Reino Selado': 3, 'Aura da Árvore': 4}

# Nomes das áreas de cada bioma, da mais fraca à mais forte: português | inglês. Com um terceiro, usa outro mapa.
NAMES = {
    'meadow': """Campina do Orvalho|Dewdrop Meadow
Pasto das Brisas|Breezy Pasture
Colina dos Primeiros Passos|First Steps Knoll
Prado do Vento Livre|Free Wind Prairie
Várzea dos Moinhos|Windmill Lowland
Planalto do Trovão Distante|Distant Thunder Plateau
Colinas do Outono|Autumn Hills|hills
Encosta das Folhas Rubras|Red Leaf Slope|hills
Ladeira da Faísca|Spark Hillside|hills
Serra do Cascalho|Gravel Ridge|hills
Mirante dos Raios|Lightning Overlook|hills
Penhasco do Eco Bravo|Fierce Echo Cliff|hills
Desfiladeiro dos Titãs|Titan Gorge|hills
Pico do Rei Outonal|Autumn King's Peak|hills""",
    'bamboo': """Trilha dos Brotos|Sprout Trail
Bambuzal da Neblina|Misty Bamboo
Riacho da Flauta|Flute Creek
Clareira do Chá|Tea Glade
Encosta dos Mil Colmos|Slope of a Thousand Canes
Passo do Tigre|Tiger's Pass
Mirante de Jade|Jade Overlook
Confins do Verde Fundo|Deep Green Reaches""",
    'beach': """Enseada das Conchas|Seashell Cove
Areal da Maré Mansa|Gentle Tide Sands
Baía dos Coqueiros|Palm Bay
Ilhota do Náufrago|Castaway Islet
Recife do Sal Vivo|Living Salt Reef
Costa da Correnteza|Riptide Coast
Gruta da Maré Cheia|High Tide Grotto
Baía da Tormenta|Tempest Bay
Abismo das Ondas Negras|Black Wave Abyss
Trono do Maremoto|Tidal Wave Throne""",
    'woods': """Bosque dos Sussurros|Whispering Grove
Trilha da Raiz Torta|Crooked Root Trail
Mata do Galho Partido|Broken Bough Woods
Selva dos Olhos Verdes|Green Eyes Jungle
Clareira dos Vaga-lumes|Firefly Glade
Coração da Mata Ancestral|Heart of the Ancient Woods
Brejo da Névoa|Misty Bog|swamp
Charco dos Cogumelos|Mushroom Mire|swamp
Lodaçal das Sombras|Shadow Mudflats|swamp
Mangue do Silêncio|Silent Mangrove|swamp
Pântano dos Afogados|Marsh of the Drowned|swamp
Raízes do Veneno|Venom Roots|swamp
Ventre do Pântano Morto|Belly of the Dead Swamp|swamp""",
    'reserve': """Portão da Reserva|Reserve Gate
Campo Vigiado|Watched Field
Bosque Cercado|Fenced Grove
Lagoa Intocada|Untouched Lagoon
Trilha dos Guardas|Rangers' Trail
Vale Sem Armadilhas|Trapless Vale
Refúgio dos Raros|Refuge of the Rare
Coração Proibido|Forbidden Heart""",
    'volcano': """Campo das Cinzas|Ashen Field
Trilha da Brasa|Ember Trail
Encosta Fumegante|Smoldering Slope
Vale do Enxofre|Sulfur Vale
Rio de Magma|Magma River
Forja Rachada|Cracked Forge
Planície Calcinada|Charred Plain
Fenda Incandescente|Incandescent Rift
Cratera da Fúria|Crater of Fury
Inferno de Obsidiana|Obsidian Inferno
Núcleo do Vulcão Imortal|Core of the Undying Volcano""",
    'desert': """Dunas da Miragem|Mirage Dunes
Areias Escaldantes|Scorching Sands
Vale dos Cactos|Cactus Valley
Leito do Rio Seco|Dry Riverbed
Cânion da Poeira|Dust Canyon
Mar de Areia Rubra|Red Sand Sea
Ossário das Dunas|Boneyard Dunes
Cidade Soterrada|Buried City
Fortaleza de Pedra Viva|Living Stone Fortress
Olho do Deserto|Eye of the Desert""",
    'snow': """Clareira da Primeira Neve|First Snow Glade
Trilha do Sopro Frio|Cold Breath Trail
Lago de Vidro|Glass Lake
Bosque Congelado|Frozen Grove
Vale do Vento Cortante|Cutting Wind Vale
Encosta da Avalanche|Avalanche Slope
Gruta dos Cristais Azuis|Blue Crystal Cavern
Tundra dos Uivos|Howling Tundra
Geleira Partida|Shattered Glacier
Palácio do Gelo Eterno|Palace of Eternal Ice
Coração do Zero Absoluto|Heart of Absolute Zero""",
    'sakura': """Jardim das Pétalas|Petal Garden
Caminho das Lanternas|Lantern Path
Pomar da Primavera|Spring Orchard
Ponte das Cerejeiras|Cherry Blossom Bridge
Templo do Vento Rosa|Pink Wind Temple
Bosque dos Mil Botões|Grove of a Thousand Buds
Pátio dos Guerreiros|Warriors' Courtyard
Dojo da Lâmina Florida|Blooming Blade Dojo
Vale das Raposas Sagradas|Vale of the Sacred Foxes
Castelo da Flor de Aço|Steel Blossom Castle
Trono da Imperatriz|Empress's Throne""",
    'fallen': """Praia dos Destroços|Wreckage Shore
Planície Partida|Sundered Plain
Campo dos Espinhos|Field of Thorns
Vale do Céu Rasgado|Torn Sky Vale
Bosque de Ferro|Iron Grove
Garganta do Meteoro|Meteor Gorge
Jardim das Lápides|Garden of Headstones|night
Ruínas Esquecidas|Forgotten Ruins|night
Vila dos Ausentes|Village of the Absent|night
Labirinto dos Pesadelos|Nightmare Labyrinth|night
Portão do Submundo|Underworld Gate|night
Trono das Trevas|Throne of Darkness|night""",
    'sky': """Escadaria das Nuvens|Stairway of Clouds
Jardim de Cristal|Crystal Garden
Planalto dos Guardiões|Guardians' Plateau
Ninho dos Dragões|Dragons' Nest
Observatório das Estrelas|Star Observatory
Mar de Cristal Suspenso|Floating Crystal Sea
Arena dos Antigos|Arena of the Ancients
Cidadela Celeste|Celestial Citadel""",
    'worldtree': """Raízes do Mundo|Roots of the World
Galeria da Seiva Dourada|Golden Sap Gallery
Vale das Folhas Eternas|Vale of Eternal Leaves
Tronco dos Mil Séculos|Trunk of a Thousand Ages
Poço da Primeira Luz|Well of First Light
Ninho do Zênite|Zenith Nest
Portal dos Imortais|Gate of the Immortals
Coroa dos Dragões Reais|Crown of the Royal Dragons
Altar da Criação|Altar of Creation
Fim do Mundo|World's End""",
}


def plain(text):
    return ''.join(c for c in unicodedata.normalize('NFD', text.lower()) if c.isascii() and c.isalnum())


def official(pals):
    """{id: {bioma: custo}} e quem só aparece à noite, pela tabela oficial."""
    ids = {plain(p['nome']): i for i, p in pals.items()}
    lives, times = {i: {} for i in pals}, {i: set() for i in pals}
    with open(ART / 'biomas/pals_por_bioma.csv', encoding='utf-8-sig', newline='') as file:
        for row in csv.DictReader(file, delimiter=';'):
            i = ids[plain(row['Pal'])] if plain(row['Pal']) in ids else None
            if i is None:
                continue
            cost = PRESENCE[row['Tipo']]
            lives[i][row['Bioma']] = min(cost, lives[i].get(row['Bioma'], 9))
            if row['Tipo'] == 'Solto':
                times[i].add(row['Horário'])
    for i, name in ELSEWHERE.items():
        lives[i] = {name: 0}
    # Os de Sombra também são noturnos, como sempre foram aqui.
    dark = {i for i, p in pals.items() if p['elementos'][:1] == ['Sombra'] or times[i] and times[i] <= {'Só à noite', 'Mais à noite'}}
    return lives, dark


def settle(ids, lives, rarity, room):
    """Põe cada Pal em um dos biomas em que ele vive, de modo que os raros fiquem nos mais perigosos e nenhum bioma passe de room
    lugares. É o casamento de menor custo, feito com caminhos aumentantes."""
    def cost(i, name):
        return lives[i][name] + 0.35 * abs(min(10, rarity[i]) - 1 - RANK[name] * 9 / (len(BIOMES) - 1))
    home = {}
    held = {name: [] for name in BIOMES}
    for i in ids:
        # Bellman-Ford entre biomas: tirar alguém de um para outro libera lugar.
        best = {name: (cost(i, name), [(i, name)]) for name in lives[i]}
        changed = True
        while changed:
            changed = False
            for name, (total, path) in list(best.items()):
                for other in held[name]:
                    for to in lives[other]:
                        if to == name or any(moved == other for moved, _ in path):
                            continue
                        new = total + cost(other, to) - cost(other, name)
                        if new < best.get(to, (1e9,))[0] - 1e-9:
                            best[to] = (new, [*path, (other, to)])
                            changed = True
        free = [(total, RANK[name], path) for name, (total, path) in best.items() if len(held[name]) < room[name]]
        assert free, f'sem lugar para {i}'
        for moved, name in min(free)[2]:
            if moved in home:
                held[home[moved]].remove(moved)
            home[moved] = name
            held[name].append(moved)
    return home


def couples(name, homes, size, ids, lives, rarity, short=None):
    """Duplas [comum, raro] do bioma, da mais fraca à mais forte. Quem falta para completar vem de quem também vive nele."""
    own = sorted((i for i in ids if homes[i] == name), key=lambda i: rarity[i])
    size = short or size
    level = 1 + RANK[name] * 9 / (len(BIOMES) - 1)
    others = [i for i in ids if homes[i] != name]
    others.sort(key=lambda i: (lives[i].get(name, 9), abs(rarity[i] - level)))
    guests = others[:max(0, size * 2 - len(own))]
    pals = sorted([*own, *guests], key=lambda i: rarity[i])
    return [[pals[k], pals[size + k]] for k in range(size)]


def areas_of(lives, dark, rarity):
    """As áreas em ordem de força: (bioma, posição no bioma, dupla do dia, dupla da noite)."""
    order = sorted(rarity, key=lambda i: (len(lives[i]), rarity[i]))
    day, night = [i for i in order if i not in dark], [i for i in order if i in dark]
    room = {name: 2 * size for name, (_, size) in BIOMES.items()}
    homes = settle(day, lives, rarity, room)
    homes.update(settle(night, lives, rarity, {name: 8 for name in BIOMES}))
    out = []
    for name, (_, size) in BIOMES.items():
        mine = sum(homes[i] == name for i in night)
        pairs = max(3, (mine + 1) // 2)
        dusk = couples(name, homes, size, night, lives, rarity, pairs)
        for k, pair in enumerate(couples(name, homes, size, day, lives, rarity)):
            power = sum(min(10, rarity[i]) for i in pair) / 2 + RANK[name] * 0.45 + k * 0.05
            out.append([0 if 'lamball' in pair else power, name, k, pair, dusk[k * pairs // size]])
    # A última área, sem teto de nível, é o fim da Árvore Mundial.
    out.sort(key=lambda x: x[0] if x[1:3] != ['Árvore Mundial', BIOMES['Árvore Mundial'][1] - 1] else 99)
    return homes, out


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
    pals = {p['id']: p for p in read('status/status.json')['pals'] if (ART / f"{p['id']}.png").exists()}
    lives, dark = official(pals)
    homes, order = areas_of(lives, dark, {i: p['raridade']['nivel'] for i, p in pals.items() if i not in SOURCES})
    lines, count = [], {}
    for i, p in pals.items():
        s, r = p['status'], p['raridade']['nivel']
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
            'from': source, 'biome': BIOMES[homes[i]][0] if source == 'wild' else None,
        }
        count[source] = count.get(source, 0) + 1
        lines.append(f'  {i}: {json.dumps(data, ensure_ascii=False)},\n')
    areas = []
    for n, (_, name, k, day, night) in enumerate(order):
        home, size = BIOMES[name]
        names = [line.split('|') for line in NAMES[home].split('\n')]
        assert len(names) == size, f'{home}: {len(names)} nomes'
        pt, en, *other = names[k]
        areas.append({'id': f'area_{n + 1}', 'biome': home, 'map': (other or [home])[0], 'name': {'pt': pt, 'en': en}, 'day': day, 'night': night})
    shown = {i for a in areas for i in a['day'] + a['night']}
    assert shown == set(homes), set(homes) - shown
    assert len(areas) == 126, len(areas)  # os progressos salvos contam com isto (OLD_AREAS, em balance.js)
    assert len({a['name'][lang] for a in areas for lang in ('pt', 'en')}) == 2 * len(areas), 'nome repetido'
    Path('src/idle/species.js').write_text(
        '// Gerado por scripts/palidle_species.py; não edite à mão.\nexport const SPECIES = {\n' + ''.join(lines) + '}\n'
        '// Da mais fraca à mais forte. biome é o bioma oficial e map, o desenho; day e night são quem aparece em cada período: o comum e o raro.\nexport const AREAS = [\n'
        + ''.join(f'  {json.dumps(a, ensure_ascii=False)},\n' for a in areas) + ']\n', encoding='utf-8')
    print(len(lines), 'Pals,', len(areas), 'áreas', count)
