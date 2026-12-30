"""Gera src/idle/moves.js: os golpes que a luta usa e quando cada espécie aprende cada um.

Uso: python scripts/palidle_moves.py      (a partir de frontend/, depois de palidle_status.py)
"""
import json
from pathlib import Path
from zlib import crc32

ELEMENTS = {'Normal': 'normal', 'Folha': 'grass', 'Terra': 'ground', 'Água': 'water', 'Eletricidade': 'electric', 'Fogo': 'fire', 'Gelo': 'ice', 'Sombra': 'dark', 'Dragão': 'dragon'}
UNUSED = {'Explosão Suicida'}  # derruba quem usa
DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz'


def code(name):
    """Código curto, porque vai no progresso, e que não muda se entrarem golpes novos."""
    n, out = crc32(name.encode('utf-8')) % 36 ** 4, ''
    for _ in range(4):
        n, d = divmod(n, 36)
        out = DIGITS[d] + out
    return 'm' + out


if __name__ == '__main__':
    pals = json.loads(Path('src/idle/palInfo.json').read_text(encoding='utf-8'))['pals']
    moves, learns = {}, {}
    for species, sheet in pals.items():
        learns[species] = []
        for m in sheet['moves']:
            if m['name']['pt'] in UNUSED or not m['power']:  # sem poder, só dão efeitos que a luta não tem
                continue
            key = code(m['name']['pt'])
            move = {'name': m['name'], 'el': ELEMENTS[m['element']['pt']], 'power': m['power'], 'cooldown': m['cooldown']}
            assert moves.setdefault(key, move) == move, f'{key}: dois golpes com o mesmo código, ou o mesmo com números diferentes: {move}'
            learns[species].append([key, m['level']])
    row = lambda items: ''.join(f'  {k}: {json.dumps(v, ensure_ascii=False)},\n' for k, v in items.items())
    Path('src/idle/moves.js').write_text(
        '// Gerado por scripts/palidle_moves.py; não edite à mão.\n'
        f'export const MOVES = {{\n{row(moves)}}}\n\n'
        '// Por espécie: [golpe, nível em que aprende].\n'
        f'export const LEARNS = {{\n{row(learns)}}}\n', encoding='utf-8')
    print(len(moves), 'golpes,', len(learns), 'espécies')
