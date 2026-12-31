"""Desenha as armas de tiro do Palidle como elas ficam guardadas no personagem (arte própria, com as cores dos ícones).

As grandes vão nas costas, em dois quadros: o inclinado (de frente e de costas) e o quase em pé (de lado).
As pequenas vão num coldre na coxa, só com o cabo para fora. É usado por palidle_items.py.
"""
import numpy as np
from PIL import Image

INK = (24, 18, 34)
SLANT, UPRIGHT = 56, 82  # graus

# De perfil, com o cano para a esquerda. d m l: metal do escuro ao claro; v w: coronha, escuro e claro; a b: detalhe, escuro e claro.
SHAPES = {
    'rifle': """
................ll..............
..............ddmmmd............
.d.........lllllllllll......wwww
dllllllmwwwwwmmmmmmmmmmwwwwwwwww
.ddddddmvwvwvmmbbmmmmmmvvwwwwwww
.......dvvvvvddddddddddv..vvvvvw
.............dmd..vv........vvvv
.............dmmd..vv...........
..............ddd..vv...........
""",
    'shotgun': """
.d..............................
dllllllllllllllllmmmm...........
dmmmmmmmmmmmmmmmlllllmm.........
ddddwwwwwwwwddddmmbbmmmwww......
....vwvwvwvv....mmmmmmmwwwwwwww.
.....vvvvvv.....dddddddvvwwwwwww
................d..d..vv..vvwwww
.................dd........vvvvv
""",
    'musket': """
.d...................m..........
dllllllllllllllllllmmmm.........
dmmmmmwmmmmmwmmmmmmmbbmw........
.wwwwwwwwwwwwwwwwwwwwwwwwww.....
..vvvvvvvvvvvvvvvvwwwwwwwwwwwww.
..................vdd.vvvwwwwwww
...................dd....vvvwwww
...........................vvvvv
""",
    'smg': """
.......d......l.........
......lllllllllllll.....
.dllllmmmmmmmmmmmmmddddd
.ddddmmmbbbbmmmmmmmm...d
.....dddddddddddddddd..d
......dmmd....vwv...dddd
......dmmd....vwv.......
.......dmmd....vwv......
.......dmmd....vvv......
........ddd.............
""",
    'tube': """
.d............dmmmd...........
dld...........dllld..........d
dllllllllllllllllllllllllllldl
dllbbbbllllllaallllllllllllmdl
dmmbbbbmmmmmmaammmmmmmmmmmmmdm
dmmaaaammmmmmaammmmmmmmmmmmmdm
dmdddddddddddddddddddddddddddm
.d.......dwd......dwwd.......d
.........dvd.......dvvd.......
..........d.........dd........
""",
    'gatling': """
............dllld...........
d..d........l...l...........
llllllllllldmmmmmmmmm.......
dmmmmmmmmmmdllllllllllld....
llllllllllldmmbbbbbmmmmmdd..
dmmmmmmmmmmdmmbbbbbmmmmmmwd.
llllllllllldmmmmmmmmmmmmmdw.
dddddddddddddddddddddddd.dw.
d..d.........wwwwww....ddd..
.............wwwwww.........
.............vvvvvv.........
""",
    'flame': """
...............aabbbbbbaa...
..............aabbbbbbbbaa..
b.............aaaaaaaaaaaa..
bdlllllllllllldmmmmmmmd.....
adllllllllllllllllllllmddd..
admmmmmmmmmmmmmmmmmmmmmmwwd.
.ddddddddddddddddddddddd.wwd
.....dwd.....d..dwwd......d.
.....dvd......dd.dvvd.......
......d............dd.......
""",
    'heavy': """
..ll..........ddmmdd..........
dlllllllllllllllllllllll......
dmmmmmmmmmmmmmmlllllllllllwww.
dbbbbbbbbbbbbbmmmmmmmmmmmmwwww
dbbbbbbbbbbbbbmmbbbmmmmmmmvwww
dmmmmmmmmmmmmmmmaaammmmmmm.vww
dddddddddddddmmmmmmmdddddd..vv
....dwwwwd...dmmd..dwd........
.....vvvv....dmmd...dvd.......
..............dd.....d........
""",
    'crossbow': """
....mm........................
...mdd........................
..mm.d........................
.mm...d......lll..............
.m.....d....d..d..............
llmmmmmmmmmmmmmmmmmmwwwwwww...
bwwwwwwwwwwwwwwwwwwwwwwwwwwwww
.vvvvvvvvvvvvvvvdd.vvv..vvvvww
.m.....d........dd........vvvv
.mm...d.......................
..mm.d........................
...mdd........................
....mm........................
""",
    'bow': """
...........wwwwww...........
.......wwwwvvvvvvwwww.......
....wwwvvv.b....b.vvvwww....
..wwvvv..............vvvww..
.wvv....................vvw.
wv........................vw
lllllllllllllllllllllllllllll
""",
    'highbow': """
...........wwwwww...........
......bbwwwvvvvvvwwwbb......
...bbwwwvvbbb..bbbvvwwwbb...
.bbwwv.....b....b.....vwwbb.
dmdvv..................vvdmd
mbm......................mbm
dmdlllllllllllllllllllllldmd
.d.d....................d.d.
....dlllllllllllllllllld....
""",
}


def ramp(dark, mid, light):
    return [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in (dark, mid, light)]


GRAY, DARK, SILVER, WHITE = ramp('3c4252', '6c7488', 'a8b2c4'), ramp('22262f', '3e4654', '6e7a8c'), ramp('5c6a84', '94a4bc', 'dce6f2'), ramp('8c94a8', 'c8d0dc', 'fafcff')
RUST, BLUE, TEAL, OLIVE = ramp('46342c', '74584a', 'a88870'), ramp('16305c', '2a5490', '5c94d0'), ramp('24443c', '44706a', '84b8a8'), ramp('3c4030', '64684c', '9ca078')
VIOLET, BEIGE = ramp('34205c', '603c9c', '9c70d8'), ramp('6c5c3c', 'a08c5c', 'd4c490')
WOOD, OAK, BLACK, NAVY, ORANGE = (('5a3420', '8c5832'), ('6c4a34', 'a4805c'), ('1c1e28', '3a3e4c'), ('142848', '28508c'), ('8c3c1c', 'd87434'))
CYAN, RED, GOLD, GREEN, PURPLE, ICE, STEEL = (('208ca4', '7cf4fc'), ('9c2020', 'f45c3c'), ('b07818', 'fcd458'), ('2c7c34', '8cec6c'), ('6c2ca4', 'd08cfc'), ('58a8d0', 'd4f8ff'), ('4c5468', '8c98ac'))

# id: (forma, metal, coronha, detalhe)
LONG = {
    'old_bow': ('bow', GRAY, OAK, STEEL), 'three_shot_bow': ('bow', GRAY, WOOD, RED), 'compound_bow': ('highbow', DARK, ('2c5c24', '5ca03c'), GREEN),
    'mechanical_bow': ('highbow', GRAY, ('205c80', '3c9cd0'), CYAN), 'advanced_bow': ('highbow', DARK, BLACK, GOLD), 'crossbow': ('crossbow', DARK, WOOD, STEEL),
    'musket': ('musket', GRAY, ORANGE, GOLD), 'single_shot_rifle': ('musket', DARK, WOOD, STEEL),
    'assault_rifle': ('rifle', GRAY, BLACK, STEEL), 'makeshift_assault_rifle': ('rifle', DARK, WOOD, ORANGE), 'heavy_assault_rifle': ('rifle', BLUE, NAVY, ICE),
    'charge_rifle': ('rifle', BEIGE, OAK, GOLD), 'plasma_rifle': ('heavy', WHITE, BLACK, CYAN), 'overheat_rifle': ('heavy', RUST, OAK, RED),
    'laser_rifle': ('heavy', TEAL, BLACK, GREEN), 'semi_auto_rifle': ('rifle', RUST, WOOD, STEEL),
    'pump_action_shotgun': ('shotgun', GRAY, BLACK, STEEL), 'double_barreled_shotgun': ('shotgun', SILVER, WOOD, GOLD), 'core_eject_shotgun': ('heavy', RUST, BLACK, ORANGE),
    'makeshift_shotgun': ('shotgun', DARK, OAK, STEEL), 'energy_shotgun': ('heavy', RUST, NAVY, CYAN), 'vortex_beater': ('heavy', SILVER, NAVY, CYAN),
    'semi_auto_shotgun': ('shotgun', RUST, BLACK, RED), 'prototype_shotgun': ('heavy', BLUE, NAVY, ICE), 'beam_scatter': ('heavy', WHITE, BLACK, ICE),
    'gatling_gun': ('gatling', OLIVE, OAK, STEEL), 'laser_gatling_gun': ('gatling', DARK, BLACK, CYAN), 'flamethrower': ('flame', DARK, BLACK, RED),
    'smg': ('smg', GRAY, BLACK, STEEL), 'combat_smg': ('smg', BLUE, NAVY, ICE), 'makeshift_smg': ('smg', RUST, OAK, ORANGE),
    'plasma_cannon': ('tube', TEAL, BLACK, GREEN), 'plasma_multicutter': ('tube', WHITE, BLACK, CYAN), 'drone_launcher': ('tube', SILVER, BLACK, CYAN),
    'homing_sphere_launcher': ('tube', BEIGE, OAK, PURPLE), 'scatter_sphere_launcher': ('tube', BEIGE, OAK, CYAN), 'single_shot_sphere_launcher': ('tube', BEIGE, OAK, GREEN),
    'rocket_launcher': ('tube', GRAY, BLACK, RED), 'grenade_launcher': ('heavy', OLIVE, BLACK, STEEL), 'tactical_grenade_launcher': ('heavy', BLUE, OAK, STEEL),
    'meteor_launcher': ('tube', VIOLET, NAVY, GOLD), 'guided_missile_launcher': ('tube', DARK, BLACK, GREEN), 'multi_guided_missile_launcher': ('tube', RUST, BLACK, RED),
    'beam_launcher': ('tube', WHITE, BLACK, GOLD),
}
SHORT = {  # id: (cabo, detalhe)
    **{f'decal_gun_{n}': (BLUE, color) for n, color in enumerate((CYAN, RED, GOLD, GREEN, PURPLE), 1)}, 'boost_gun': (BEIGE, GREEN), 'megaboost_gun': (WHITE, GOLD),
    'grappling_gun': (BEIGE, STEEL), 'mega_grappling_gun': (BEIGE, GREEN), 'giga_grappling_gun': (BEIGE, CYAN), 'hyper_grappling_gun': (BEIGE, PURPLE), 'ultra_grappling_gun': (BEIGE, GOLD),
    'handgun': (GRAY, STEEL), 'makeshift_handgun': (RUST, ORANGE), 'marksman_revolver': (SILVER, GOLD), 'old_revolver': (RUST, GOLD),
}
LEATHER = ramp('3c2420', '6a4430', '946444')
HOLSTER = """
.ll..
llmd.
.lmbd
.dmad
LLLLL
MLMMD
MLMGD
MLMMD
.MMD.
.MMD.
..D..
"""


def pixels(text, inks):
    rows = text.strip('\n').split('\n')
    out = np.zeros((len(rows), max(map(len, rows)), 4), np.uint8)
    for y, row in enumerate(rows):
        for x, letter in enumerate(row):
            if letter != '.':
                out[y, x] = (*inks[letter], 255)
    return out


def outlined(image):
    art = np.pad(image, ((1, 1), (1, 1), (0, 0)))
    body = art[..., 3] > 0
    near = np.zeros_like(body)
    near[1:] |= body[:-1]
    near[:-1] |= body[1:]
    near[:, 1:] |= body[:, :-1]
    near[:, :-1] |= body[:, 1:]
    art[near & ~body] = (*INK, 255)
    return art


def turned(art, degrees, side):
    """Gira sem misturar cores: cada ponto fica com a cor que mais aparece dentro dele."""
    fine = 5
    turn, h, w = np.deg2rad(degrees), *art.shape[:2]
    axis = (np.arange(side * fine) + 0.5) / fine - side / 2
    x, y = np.meshgrid(axis, axis)
    u = np.floor(x * np.cos(turn) + y * np.sin(turn) + w / 2).astype(int)
    v = np.floor(-x * np.sin(turn) + y * np.cos(turn) + h / 2).astype(int)
    inside = (u >= 0) & (u < w) & (v >= 0) & (v < h)
    big = np.zeros((side * fine, side * fine, 4), np.uint8)
    big[inside] = art[v[inside], u[inside]]
    out = np.zeros((side, side, 4), np.uint8)
    for row in range(side):
        for col in range(side):
            block = big[row * fine:(row + 1) * fine, col * fine:(col + 1) * fine].reshape(-1, 4)
            solid = block[block[:, 3] > 0]
            if len(solid) > fine * fine * 0.45:
                colors, counts = np.unique(solid, axis=0, return_counts=True)
                out[row, col] = colors[counts.argmax()]
    return out


def cells(key, side):
    """Os quadros da arma, ou None se ela não é de tiro. Dois para as costas ou um só para o coldre."""
    rgb = lambda pair: [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) if isinstance(c, str) else c for c in pair]
    if key in LONG:
        shape, metal, stock, detail = LONG[key]
        if isinstance(stock[0], str):
            stock = rgb(stock)
        art = pixels(SHAPES[shape], dict(zip('dmlvwab', [*metal, *stock, *rgb(detail)])))
        return [Image.fromarray(outlined(turned(art, degrees, side - 2))) for degrees in (SLANT, UPRIGHT)]
    if key in SHORT:
        grip, detail = SHORT[key]
        art = outlined(pixels(HOLSTER, dict(zip('dmlabDMLG', [*grip, *rgb(detail), *LEATHER, (240, 204, 104)]))))
        cell = Image.new('RGBA', (side, side))
        cell.paste(Image.fromarray(art), ((side - art.shape[1]) // 2, (side - art.shape[0]) // 2))
        return [cell]
    return None
