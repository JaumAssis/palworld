"""Junta as fichas dos Pals do jogo (os que têm sprite) em src/idle/palInfo.json.

Uso: python scripts/palidle_status.py      (a partir de frontend/)

Lê ../todos/status/status.json, que só tem os textos em português. As traduções ficam em EN;
o que não estiver lá sai só em português, e a ficha avisa.
"""
import json
from pathlib import Path

STATS = ['hp', 'ataque_corpo', 'ataque_distancia', 'defesa', 'suporte', 'stamina']
EN = {
    'Comum': 'Common', 'Normal': 'Neutral', 'Terra': 'Ground', 'Folha': 'Grass', 'Fogo': 'Fire', 'Eletricidade': 'Electric',
    'Trabalho Manual': 'Handiwork', 'Transporte': 'Transporting', 'Agricultura': 'Farming', 'Coleta': 'Gathering', 'Mineração': 'Mining',
    'Lã': 'Wool', 'Carne de Lamball': 'Lamball Mutton', 'Frutinha Vermelha': 'Red Berries', 'Ovo': 'Egg', 'Carne de Chikipi': 'Chikipi Poultry',
    'Medroso': 'Coward', 'Raro': 'Rare', 'Épico': 'Epic', 'Lendário': 'Legendary', 'Água': 'Water', 'Gelo': 'Ice', 'Sombra': 'Dark', 'Dragão': 'Dragon',
    'Desmatamento': 'Lumbering', 'Geração de Eletricidade': 'Generating Electricity', 'Plantio': 'Planting', 'Resfriamento': 'Cooling',
    'Produção de Medicamentos': 'Medicine Production', 'Regar': 'Watering', 'Acendimento': 'Kindling',
    'Imensa Fofura': 'Big Floof', 'Fanfarrão': 'Show-off', 'Pronta para a Panela': 'Ready for the Pot',
    'Escudo Almofadado': 'Fluffy Shield', 'Quem Não Tem Cão': 'Cat Helper', 'Produção de Ovo': 'Egg Layer',
    'Fofura Rolante': 'Roly Poly', 'Soco Incessante': 'Punch Flurry', 'Empurrão de Galinha': 'Chicken Rush', 'Canhão de Ar': 'Air Cannon',
    'Tiro de Poder': 'Power Shot', 'Explosão Suicida': 'Implode', 'Bola Trovão': 'Electric Ball', 'Bomba Poderosa': 'Power Bomb',
    'Rajada Pal': 'Pal Blast', 'Estouro Sagrado': 'Holy Burst', 'Disparo de Lama': 'Mud Shot', 'Cortador de Vento': 'Wind Cutter',
    'Metralhadora de Sementes': 'Seed Machine Gun', 'Tornado de Grama': 'Grass Tornado', 'Tornado de Areia': 'Sand Tornado', 'Tempestade de Fulgor': 'Flare Storm',
}
# Textos longos em inglês, pela ordem: descrição, habilidade de parceiro.
EN_ABOUT = {
    'lamball': ('On a slope it simply rolls all the way down. Too dizzy to move afterwards, it is easily caught, which put it at the very bottom of the food chain.',
                'When used, this Pal becomes a shield you can equip. At a Ranch it sometimes drops Wool.'),
    'cattiva': ('It looks full of itself at first glance, but it is actually very timid. Being looked down on by a Cattiva may well be the worst humiliation of all.',
                'While it is with you, Cattiva carries your things and raises your carrying capacity by 100~200. (Does not stack)'),
    'chikipi': ('Far too weak and far too tasty. Along with Lamball it is one of the frailest Pals. However many are hunted, their numbers keep growing.',
                'At a Ranch it sometimes lays an Egg.'),
}
EN_MOVES = {
    'Fofura Rolante': 'Exclusive to Lamball. It chases the enemy while rolling on the ground, and ends up too dizzy to move.',
    'Soco Incessante': 'Exclusive to Cattiva. It chases the enemy while spinning both arms and landing punch after punch.',
    'Empurrão de Galinha': 'Exclusive to Chikipi. It leaps at the enemy and attacks with its sharp beak.',
    'Canhão de Ar': 'Fires a mass of air that flies at great speed.',
    'Tiro de Poder': 'Gathers energy and fires it as a projectile.',
    'Explosão Suicida': 'Risks its own life to cause an explosion and is left incapacitated.',
    'Bola Trovão': 'Fires a ball of electricity that slowly chases the enemy.',
    'Bomba Poderosa': 'Gathers a large amount of energy and fires it as a gigantic sphere.',
    'Rajada Pal': 'Gathers destructive energy and fires an extremely powerful beam over a wide area ahead.',
    'Estouro Sagrado': 'Causes wide explosions of light on the enemy and everything around it.',
    'Disparo de Lama': 'Fires sticky mud at the enemy.',
    'Cortador de Vento': 'Fires a very fast blade of wind that flies straight at the enemy.',
    'Metralhadora de Sementes': 'Shoots many hard seeds at the enemy ahead.',
    'Tornado de Grama': 'Creates whirlwinds on both sides and sends them at the enemy.',
    'Tornado de Areia': 'Creates sand whirlwinds on both sides and sends them at the enemy.',
    'Tempestade de Fulgor': 'Creates scorching whirlwinds on both sides and sends them at the enemy.',
}
both = lambda text: {'pt': text, **({'en': EN[text]} if text in EN else {})}


def sheet(p):
    about, partner = EN_ABOUT.get(p['id'], (None, None))
    long = lambda pt, en: {'pt': pt, **({'en': en} if en else {})}
    return {
        'number': p['numero'], 'title': both(p['titulo']), 'rarity': both(p['raridade']['nome']),
        'elements': [both(e) for e in p['elementos']],
        'stats': [p['status'][k] for k in STATS],
        'moves': [{
            'name': both(g['nome']), 'level': g['nivel'], 'element': both(g['elemento']), 'power': g['poder'], 'cooldown': g['recarga'],
            'text': long(g['descricao'], EN_MOVES.get(g['nome'])),
        } for g in p['golpes']],
        'partner': {'name': both(p['habilidade_parceiro']['nome']), 'text': long(p['habilidade_parceiro']['descricao'], partner)},
        'passives': [both(x['nome']) for x in p['passivas']],
        'jobs': [{'name': both(k), 'level': v} for k, v in p['trabalhos'].items()],
        'drops': [{'name': both(i['nome']), 'amount': i['quantidade'], 'chance': i['chance']} for i in p['itens']],
        'about': long(p['descricao'], about),
    }


if __name__ == '__main__':
    pals = json.loads(Path('../todos/status/status.json').read_text(encoding='utf-8'))['pals']
    pals = pals if isinstance(pals, list) else list(pals.values())
    found = {p['id']: p for p in pals}
    out = {
        'average': [round(sum(p['status'][k] for p in pals) / len(pals)) for k in STATS],  # de todos os Pals
        'pals': {i: sheet(p) for i, p in found.items() if Path(f'../todos/{i}.png').exists()},
    }
    Path('src/idle/palInfo.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
