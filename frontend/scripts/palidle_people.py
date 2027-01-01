"""Gera os NPCs humanos do Palidle: src/idle/humans.js (nomes, status e folhas) e as folhas que faltam, em src/idle/people/: a do desmaio
de quem luta no mapa (<id>_ko.png) e a da aura dos Procurados (<id>_predator.png).

Uso: python -B scripts/palidle_people.py [prévia.png]     (a partir de frontend/; precisa de pillow e numpy)

Fontes: ../todos/npcs_inimigos/npcs_inimigos_pixel (as folhas) e ../todos/npcs_inimigos/npcs_inimigos/inimigos.csv (os status do jogo).
"""
import csv
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path('../todos/npcs_inimigos')
SHEETS = ROOT / 'npcs_inimigos_pixel'
OUT = Path('src/idle/people')

# id no jogo: folha, código na tabela, nome em português | inglês, raridade. A raridade manda na chance de captura.
NIGHT = """cacador_iniciante cacador_iniciante Hunter_Handgun Iniciante dos Caçadores|Syndicate Thug 1
cacador_bastao cacador_iniciante_bastao Hunter_Bat Iniciante de Bastão|Syndicate Bruiser 1
cacador_atirador cacador_atirador Hunter_Rifle Atirador dos Caçadores|Syndicate Gunner 2
cacador_agente cacador_agente Hunter_Shotgun Agente dos Caçadores|Syndicate Hunter 3
cacador_granadeiro cacador_granadeiro Hunter_Grenade Granadeiro dos Caçadores|Syndicate Grenadier 3
cacador_espadachim cacador_espadachim Hunter_Katana Espadachim dos Caçadores|Syndicate Swordsman 4
cacador_besta cacador_atirador_de_besta Hunter_BowGun Besteiro dos Caçadores|Syndicate Crossbowman 4
cacador_limpador cacador_limpador Hunter_FlameThrower Limpador dos Caçadores|Syndicate Cleaner 5
cacador_esmagador cacador_esmagador Hunter_Fat_GatlingGun Esmagador dos Caçadores|Syndicate Crusher 5
cacador_tecnologo cacador_tecnologo Hunter_LaserRifle Tecnólogo dos Caçadores|Syndicate Laser Rifleman 5
cacador_elite cacador_elite Hunter_RocketLauncher Elite dos Caçadores|Syndicate Elite 6
cacador_veterano cacador_veterano Hunter_GrenadeLauncher Veterano dos Caçadores|Syndicate Veteran 6
cacador_interceptor cacador_interceptor Hunter_MissileLauncher Interceptor dos Caçadores|Syndicate Interceptor 7
cacador_anciao cacador_anciao BOSS_Hunter_Fat_GatlingGun_Quest_StrongOldMan Ancião dos Caçadores|Syndicate Elder 8
mercenario_vigoroso mercenario_mercenario_vigoroso Male_Soldier01_EnemyGroup Mercenário Vigoroso|Sturdy Mercenary 4
domador_efervescente mercenario_domador_efervescente = Domador Efervescente|Fizzy Tamer 7
gemea_escopeta mercenario_domadoras_gemeas_1 = Domadora Gêmea da Escopeta|Shotgun Twin Tamer 8
gemea_fuzil mercenario_domadoras_gemeas_2 = Domadora Gêmea do Fuzil|Rifle Twin Tamer 8
fia mercenario_fia Female_SurveyGirl04 Fia|Fia 9"""

FACTIONS = {
    'associacao': 'associacao_fiel associacao_fiel_besta associacao_juiz associacao_juiz_giratoria',
    'chama_eterna': 'chama_eterna_martir chama_eterna_martir_chamas chama_eterna_martir_granadeira chama_eterna_martir_foguete chama_eterna_martir_missil',
    'milicia': 'milicia_guarda milicia_fuzileiro milicia_fuzileiro_besta milicia_fuzileiro_pistola milicia_elite milicia_lamineiro milicia_unidade_de_choque milicia_tecnologo milicia_veterano milicia_limpador milicia_fogueteiro milicia_interceptor',
    'pesquisas': 'pesquisas_agente pesquisas_agente_chamas pesquisas_agente_granadeira pesquisas_agente_missil',
    'ninjas': 'ninjas_ninja_inferior ninjas_ninja_inferior_besta ninjas_ninja_inferior_granada ninjas_ninja_superior ninjas_ninja_superior_besta ninjas_ninja_superior_granada',
    'decaido': 'decaido_guerreiro decaido_guerreiro_clava decaido_guerreiro_granadeira decaido_elite decaido_elite_foguete',
    'celeste': 'celeste_executor',
}

ENGLISH = {'Fiel': 'Believer', 'Juiz': 'Judicator', 'Mártir': 'Martyr', 'Guarda': 'Guard', 'Fuzileiro': 'Rifleman', 'Elite': 'Elite', 'Lamineiro': 'Blader', 'Unidade de Choque': 'Rioter', 'Tecnólogo': 'Technophile', 'Veterano': 'Veteran', 'Limpador': 'Cleaner', 'Fogueteiro': 'Rocketeer', 'Interceptor': 'Interceptor', 'Agente': 'Executioner', 'Ninja Inferior': 'Genin', 'Ninja Superior': 'Jonin', 'Guerreiro': 'Warrior', 'Executor': 'Enforcer'}


def number(text):
    return float(text.replace(',', '.') or 0)


def table():
    with open(ROOT / 'npcs_inimigos/inimigos.csv', encoding='utf-8-sig') as file:
        return list(csv.DictReader(file, delimiter=';'))


def stats(row):
    """Os status do Palworld, na escala dos Pals daqui (uns 60 a 200). Humano não tem golpes: o ataque comum compensa."""
    life, shot, blow, armor, times = (number(row[key]) for key in ('Vida base', 'Ataque base', 'Corpo a corpo base', 'Defesa base', 'Mult. de vida'))
    return {'hp': min(200, round((60 + 0.6 * life) * min(times, 2))), 'atk': round(60 + 0.8 * max(shot, blow)), 'def': round(40 + 0.6 * armor)}


def spread(mask, steps=1):
    for _ in range(steps):
        out = mask.copy()
        out[1:] |= mask[:-1]
        out[:-1] |= mask[1:]
        out[:, 1:] |= mask[:, :-1]
        out[:, :-1] |= mask[:, 1:]
        mask = out
    return mask


STAR = ['..#..', '.###.', '#####', '.###.', '.#.#.']


def faint(sheet, frame, floor):
    """Linha 0: a queda, de costas, para a arma ficar para cima. Linha 1: no chão, com três estrelas girando em volta da cabeça."""
    body = sheet.crop((0, 4 * frame, frame, 5 * frame))
    out = Image.new('RGBA', (frame * 8, frame * 2))

    def lay(angle, dust=0):
        turned = body.rotate(angle, Image.NEAREST, expand=True)
        turned = turned.crop(turned.getbbox())
        tile = Image.new('RGBA', (frame, frame))
        tile.alpha_composite(turned, (max(0, (frame - turned.width) // 2), max(0, floor - turned.height)))
        px = tile.load()
        for n in range(dust):
            for side in (-1, 1):
                x, y = frame // 2 + side * (18 + dust * 4 + n * 7), floor - 3 - n % 2 * 4
                for dx in range(5 - dust % 3):
                    for dy in range(3):
                        if 0 <= x + dx < frame and y + dy < frame:
                            px[x + dx, y + dy] = (222, 208, 178, 255)
        return tile, turned

    for n, (angle, dust) in enumerate([(4, 0), (14, 0), (30, 0), (52, 0), (74, 0), (90, 1), (90, 2), (90, 3)]):
        out.alpha_composite(lay(angle, dust)[0], (n * frame, 0))
    tile, turned = lay(90)
    head = (frame - turned.width) // 2 + 12
    solid = np.asarray(turned)[:, :24, 3] > 0
    top = floor - turned.height + int(np.nonzero(solid.any(1))[0][0]) - 6  # logo acima da cabeça, e não da arma
    for n in range(8):
        shown = tile.copy()
        px = shown.load()
        for star in range(3):
            turn = (n / 8 + star / 3) * 2 * math.pi
            cx, cy = round(head + math.cos(turn) * 13), round(top + math.sin(turn) * 4)
            for dy, row in enumerate(STAR):
                for dx, char in enumerate(row):
                    x, y = cx - 2 + dx, cy - 2 + dy
                    if 0 <= x < frame and 0 <= y < frame:
                        if char == '#':
                            px[x, y] = (255, 216, 74, 255) if math.sin(turn) > -0.3 else (200, 150, 40, 255)
        out.alpha_composite(shown, (n * frame, frame))
    return out


PAD = 32  # o que a aura precisa a mais em cada quadro


def aura(sheet, frame, floor):
    """A mesma folha dentro de uma chama vermelha que treme, como a dos Predadores. Devolve a folha, o lado do quadro e a linha do chão."""
    side = frame + PAD
    source = np.asarray(sheet).astype(float)
    out = np.zeros((side * 8, side * 8, 4), np.uint8)
    xx = np.arange(side)
    for row in range(8):
        for col in range(8):
            cell = np.zeros((side, side, 4))
            cell[PAD - 4:PAD - 4 + frame, PAD // 2:PAD // 2 + frame] = source[row * frame:(row + 1) * frame, col * frame:(col + 1) * frame]
            body = cell[..., 3] > 120
            # Cada coluna da silhueta sobe em línguas de altura diferente.
            flame = spread(body, 5)
            tall = 5 + 4 * np.sin(xx * 0.55 + col * math.pi / 2) + 3 * np.sin(xx * 1.3 - col * math.pi / 4 * 3)
            up = flame.copy()
            for step in range(1, 13):
                up[:-step] |= flame[step:] & (tall >= step)
            up[PAD - 4 + floor + 2:] = False
            edge = up & ~(np.roll(up, 1, 0) & np.roll(up, -1, 0) & np.roll(up, 1, 1) & np.roll(up, -1, 1))
            tile = np.zeros((side, side, 4), np.uint8)
            tile[up] = (206, 28, 52, 112)
            inner = spread(body, 2) & up
            tile[inner] = (255, 92, 60, 150)
            tile[edge] = (255, 58, 58, 235)
            tint = cell[..., :3] * (0.8, 0.62, 0.66) + (46, 6, 14)
            tile[body] = np.dstack([np.clip(tint, 0, 255), np.full(body.shape, 255)])[body]
            rng = np.random.default_rng(row * 8 + col)
            ys, xs = np.nonzero(edge)
            for n in rng.integers(0, len(ys), 5):  # faíscas
                y, x = max(1, ys[n] - int(rng.integers(3, 9))), xs[n]
                if not up[y, x]:
                    tile[y:y + 2, x:x + 2] = (255, 168, 84, 255)
            out[row * side:(row + 1) * side, col * side:(col + 1) * side] = tile
    return Image.fromarray(out), side, PAD - 4 + floor


def save(img, path):
    img.quantize(96, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(path, optimize=True)


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    info = {one['id']: one for one in json.loads((SHEETS / 'npcs_inimigos.json').read_text(encoding='utf-8'))['inimigos']}
    rows = table()
    by_code = {}
    for row in rows:
        by_code.setdefault(row['Código'], row)
    humans, preview = {}, []

    def add(key, sheet, names, rarity, source, numbers, fights, wanted):
        one = info[sheet]
        frame, floor = one['frame'], one['chao_y']
        art = Image.open(SHEETS / f'{sheet}.png').convert('RGBA')
        assert art.size == (frame * 8, frame * 8), sheet
        floors = [floor, 0, 0, 0]
        if fights:
            ko = faint(art, frame, floor)
            save(ko, OUT / f'{key}_ko.png')
            floors[1] = floor
        if wanted:
            burning, _, floors[3] = aura(art, frame, floor)
            save(burning, OUT / f'{key}_predator.png')
        if fights:
            preview.append((art, ko, burning if wanted else None, frame))
        pt, en = names
        humans[key] = {'name': pt, 'en': en, 'file': one['arquivo'], 'from': source, 'el': ['normal'], 'rarity': rarity, **numbers, 'speed': 44,
                       'floor': floors, 'frame': frame, 'size': 'large' if frame > 96 else 'medium', 'scale': 1, 'fps': [one['fps_andar'], one['fps_parado']]}

    tamer = {'hp': 150, 'atk': 125, 'def': 85}  # os domadores não estão na tabela: ficam entre o Veterano e o Ancião
    for line in NIGHT.split('\n'):
        key, sheet, code, *names, rarity = line.split(' ')
        add(key, sheet, ' '.join(names).split('|'), int(rarity), 'human', stats(by_code[code]) if code != '=' else tamer, True, False)
    for row in rows:
        key = 'procurado_' + row['Inimigo'].split(' ')[-1].lower()
        if row['Facção'] == 'Procurados' and row['Versão'] == 'Comum' and key in info:
            add(key, key, (row['Inimigo'], row['Nome em inglês']), 6, 'wanted', stats(row), True, True)
    for faction, sheets in FACTIONS.items():
        for sheet in sheets.split():
            names = (info[sheet]['nome'], ENGLISH[info[sheet]['nome']])
            add(sheet, sheet, names, 5, faction, {'hp': 100, 'atk': 100, 'def': 100}, False, False)
    assert sum(one['from'] == 'human' for one in humans.values()) == 19 and sum(one['from'] == 'wanted' for one in humans.values()) == 32
    left = sorted(set(info) - {Path(one['file']).stem for one in humans.values()})
    lines = ''.join(f'  {key}: {json.dumps(one, ensure_ascii=False)},\n' for key, one in humans.items())
    Path('src/idle/humans.js').write_text('// Gerado por scripts/palidle_people.py; não edite à mão. from: human, os que aparecem à noite e se capturam; wanted, os\n'
                                          '// Procurados; os outros são a facção do acampamento.\n'
                                          f'export const HUMANS = {{\n{lines}}}\n', encoding='utf-8', newline='\n')
    print(len(humans), 'humanos; fora do jogo:', left, '|', round(sum(path.stat().st_size for path in OUT.iterdir()) / 1e6, 1), 'MB')
    if len(sys.argv) > 1:
        shown = [preview[n] for n in (0, 8, 13, 18, 19, 25, 32)]
        sheet = Image.new('RGBA', (192 * 9, 170 * len(shown)), (92, 150, 84, 255))
        for n, (art, ko, burning, frame) in enumerate(shown):
            tiles = [art.crop((0, 4 * frame, frame, 5 * frame))] + [ko.crop((x * frame, y * frame, (x + 1) * frame, (y + 1) * frame)) for x, y in ((2, 0), (4, 0), (6, 0), (0, 1), (3, 1))]
            if burning:
                side = frame + PAD
                tiles += [burning.crop((x * side, y * side, (x + 1) * side, (y + 1) * side)) for x, y in ((0, 6), (3, 0), (5, 1))]
            for k, tile in enumerate(tiles):
                sheet.alpha_composite(tile, (k * 192, n * 170))
        sheet.save(sys.argv[1])
