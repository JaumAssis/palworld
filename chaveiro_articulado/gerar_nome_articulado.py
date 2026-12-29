#!/usr/bin/env python3
"""
Gerador de NOME ARTICULADO (print-in-place, sem suporte) para chaveiro.

Uso:
    python gerar_nome_articulado.py PROFNANDA
    python gerar_nome_articulado.py "LUCAS" --altura 14 --espessura 10 --saida .

Dependencias (uma vez):
    pip install numpy shapely fonttools manifold3d trimesh lxml networkx

Como funciona (mesmo principio do modelo original):
  * cada letra e um bloco extrudado (altura em Z = --espessura);
  * entre duas pecas ha uma articulacao de DISCO PRESO escondido:
      - a peca da direita tem um pino que sobe da mesa ate um disco com aba, a meia altura;
      - a peca da esquerda tem um cubo com piso e teto que prendem o disco (sem tocar,
        folga --folga); o fundo fica coberto, so aparece o furo pequeno do pino;
  * a primeira letra tem uma ABA COM FURO para a argola de chaveiro;
  * as letras ficam coladas; o cubo do pino fica escondido dentro da letra e a
    proxima letra ganha uma "mordida" curva para encaixar nele;
  * tudo sai separado por folga, entao imprime ja montado, sem suportes.
"""
import argparse
import math
import os

import numpy as np
import manifold3d as m3
import trimesh
import shapely
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from shapely import affinity
from shapely.geometry import MultiPolygon, Point, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

FONTE_PADRAO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "LuckiestGuy-Regular.ttf")
# Luckiest Guy (Apache 2.0): e a fonte do modelo original (conferido por sobreposicao de contornos)
SEG = 64  # segmentos de circulos


# --------------------------------------------------------------------------
# Fonte -> poligono 2D
# --------------------------------------------------------------------------
class _FlatPen(BasePen):
    def __init__(self, gs, steps=14):
        super().__init__(gs)
        self.contours, self.cur, self.steps = [], None, steps

    def _moveTo(self, p):
        self.cur = [p]

    def _lineTo(self, p):
        self.cur.append(p)

    def _curveToOne(self, p1, p2, p3):
        p0 = self._getCurrentPoint()
        for t in np.linspace(0, 1, self.steps + 1)[1:]:
            u = 1 - t
            self.cur.append((
                u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0],
                u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]))

    def _qCurveToOne(self, p1, p2):
        p0 = self._getCurrentPoint()
        for t in np.linspace(0, 1, self.steps + 1)[1:]:
            u = 1 - t
            self.cur.append((u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
                             u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]))

    def _closePath(self):
        if self.cur and len(self.cur) >= 3:
            self.contours.append(self.cur)
        self.cur = None

    _endPath = _closePath


def glyph_poly(font, ch):
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    if ord(ch) not in cmap:
        raise SystemExit(f"A fonte nao tem o caractere '{ch}'")
    pen = _FlatPen(gs)
    gs[cmap[ord(ch)]].draw(pen)
    poly = Polygon()
    for c in pen.contours:
        poly = poly.symmetric_difference(Polygon(c).buffer(0))  # par-impar: vaza contra-formas
    return poly


# --------------------------------------------------------------------------
# Helpers de geometria
# --------------------------------------------------------------------------
def _geoms(g):
    return list(g.geoms) if hasattr(g, "geoms") else [g]


def extrude(geom, z0, z1):
    """Poligono shapely -> Manifold entre z0 e z1."""
    rings = []
    for p in _geoms(geom):
        if p.is_empty or p.geom_type != "Polygon":
            continue
        p = orient(p, 1.0)
        rings.append(np.array(p.exterior.coords)[:-1])
        for h in p.interiors:
            rings.append(np.array(h.coords)[:-1])
    cs = m3.CrossSection(rings, m3.FillRule.Positive)
    return m3.Manifold.extrude(cs, z1 - z0).translate((0, 0, z0))


def cyl(cx, cy, z0, z1, r, r_top=None):
    c = m3.Manifold.cylinder(z1 - z0, r, r if r_top is None else r_top, SEG)
    return c.translate((cx, cy, z0))


def borda_meio(poly, ymid, lado):
    """x mais a esquerda/direita do poligono numa faixa fina em y=ymid."""
    inter = poly.intersection(box(poly.bounds[0] - 1, ymid - 0.5, poly.bounds[2] + 1, ymid + 0.5))
    b = inter.bounds
    return b[0] if lado == "min" else b[2]


# --------------------------------------------------------------------------
def construir(nome, altura, espessura, folga, fonte_path, negrito=0.0, gap_min=0.6):
    font = TTFont(fonte_path)
    h_bounds = glyph_poly(font, "H").bounds
    esc = altura / (h_bounds[3] - h_bounds[1])  # escala: altura das maiusculas
    ymid = altura / 2.0

    # ----- parametros da articulacao (mm) -----
    fl = 1.6                 # PISO da letra sob o disco (cobre o fundo do encaixe)
    tt = 3.0                 # espessura do disco/aba (fica no MEIO da letra, nao na mesa)
    cz = folga               # folga vertical
    rp = 1.25                # raio do pino que sobe da mesa ate o disco
    rt = 2.2                 # raio do disco (fica preso entre o piso e o teto da outra letra)
    rhub = rt + folga + 1.0  # raio do cubo escondido na letra
    parede = 0.6             # parede minima entre cavidade e contra-forma da letra
    neck_w = 3.0             # largura da aba no disco (alarga ao entrar na letra)
    neck_flare = 1.0         # alargamento de cada lado ao entrar na letra
    span_min = 3.4           # material minimo (mm) entre a mordida e a cavidade, no meio da letra
    neck_embed = 2.5         # quanto a aba entra na letra seguinte
    z_t0 = fl + cz           # base do disco/aba
    z_t1 = z_t0 + tt         # topo do disco/aba
    z_roof = z_t1 + cz       # teto da cavidade
    rebaixo = 2.0            # profundidade do rebaixo que restaura o desenho da letra na face de cima
    if espessura < z_roof + 1.4:
        raise SystemExit(f"--espessura minima para esse mecanismo: {z_roof + 1.4:.1f} mm")

    # ----- letras 2D (coladas, com "mordida" curva para o cubo da anterior) -----
    pecas = []
    for ch in nome:
        g = affinity.scale(glyph_poly(font, ch), esc, esc, origin=(0, 0))
        if negrito > 0:
            g = g.buffer(negrito, join_style=2, mitre_limit=2.5)
        pecas.append({"nome": ch, "glifo": g})

    for k, p in enumerate(pecas):
        g = p["glifo"]
        if k + 1 == len(pecas):
            p["C"] = None
            p["corpo2d"] = g
            break
        right = borda_meio(g, ymid, "max")
        furos = [Polygon(h) for q in _geoms(g) for h in q.interiors]
        cx = right - 0.6                                  # cubo quase todo dentro da letra
        while any(Point(cx, ymid).buffer(rhub + parede - 0.4).intersects(f) for f in furos):
            cx += 0.2                                     # desvia das contra-formas (A, P, R, O...)
        p["C"] = (cx, ymid)
        hub = Point(cx, ymid).buffer(rhub, SEG)
        p["hub"] = hub
        p["corpo2d"] = unary_union([g, hub])
        # proxima letra: encosta (gap_min) e ganha a mordida curva
        q = pecas[k + 1]
        q["glifo"] = affinity.translate(q["glifo"], g.bounds[2] - q["glifo"].bounds[0] - 6, 0)
        ultima = (k + 1 == len(pecas) - 1)
        if not ultima:
            # letra estreita (I, J...) nao tem material para mordida + cavidade: alarga so em X
            larg = borda_meio(q["glifo"], ymid, "max") - borda_meio(q["glifo"], ymid, "min")
            larg_min = span_min + 0.6 + rt + folga + 0.2
            if larg < larg_min:
                x0 = q["glifo"].bounds[0]
                q["glifo"] = affinity.scale(q["glifo"], larg_min / larg, 1.0, origin=(x0, 0))
        q0 = affinity.translate(q["glifo"], 0, 0)
        passos = 0
        while True:
            passos += 1
            if passos > 1000:
                raise SystemExit(f"Nao consegui posicionar a letra {q['nome']} (muito estreita)")
            qn = q0.difference(hub.buffer(gap_min, SEG))
            ok_dist = g.distance(q0) >= gap_min
            # material minimo entre a mordida (esquerda) e a cavidade do proprio pino (direita):
            # letras estreitas (F, I...) ganham espaco extra em vez de ficarem frageis
            span = (borda_meio(q0, ymid, "max") - 0.6 - (rt + folga)) - borda_meio(qn, ymid, "min")
            if ok_dist and (ultima or span >= span_min):
                break
            q0 = affinity.translate(q0, 0.1, 0)
        q["glifo"] = qn
        if len(_geoms(q["glifo"])) != 1 and any(len(_geoms(g2)) > 1 for g2 in [q["glifo"]]):
            print(f"AVISO: a mordida partiu a letra {q['nome']}")

    # ----- aba de argola na primeira letra -----
    primeira = pecas[0]
    lx = borda_meio(primeira["glifo"], ymid, "min")
    r_out, r_furo = 4.2, 1.9
    ccx = lx - r_out - 0.3
    aba_argola = unary_union([
        Point(ccx, ymid).buffer(r_out, SEG),
        box(ccx, ymid - 2.2, lx + 1.5, ymid + 2.2),
    ]).difference(Point(ccx, ymid).buffer(r_furo, SEG))

    # ----- solidos 3D -----
    H = espessura
    solidos = []
    for k, p in enumerate(pecas):
        corpo = extrude(p["corpo2d"] if k + 1 == len(pecas) else unary_union([p["glifo"], p["hub"]]), 0, H)
        if k == 0:
            corpo = corpo + extrude(aba_argola, 0, 3.0)
        if p["C"] is not None:
            cx, cy = p["C"]
            wedge_pts = [(cx, cy)] + [
                (cx + (rhub + 2) * math.cos(math.radians(a)), cy + (rhub + 2) * math.sin(math.radians(a)))
                for a in np.linspace(-47, 47, 19)]
            cav = [
                cyl(cx, cy, fl, z_roof, rt + folga),                  # camara do disco (com piso embaixo)
                extrude(Polygon(wedge_pts), fl, z_roof),              # fenda por onde sai a aba (a meia altura)
                cyl(cx, cy, -0.1, fl + 0.01, rp + folga),             # furo do piso para o pino
            ]
            for c in cav:
                corpo = corpo - c
            # o cubo preenche espacos vazios do desenho (fendas do E, braco do F...): devolve o desenho
            # da letra como rebaixo na FACE DE CIMA, sem tocar no mecanismo (sobra >= 2.6 mm de teto)
            gb = p["glifo"].bounds
            vazio = p["hub"].difference(p["glifo"]).intersection(box(gb[0], gb[1], gb[2], gb[3]))
            vazio = shapely.set_precision(vazio.buffer(-0.35).buffer(0.35), 0.02)   # tira lascas e quase-coincidencias
            if vazio.area > 1.0:
                corpo = corpo - extrude(vazio, H - rebaixo, H + 0.1)
        if k > 0:
            ant = pecas[k - 1]
            ax, ay = ant["C"]
            left = borda_meio(p["glifo"], ymid, "min")
            xe = left + neck_embed
            xf = ax + rhub + 0.3   # largura constante ate sair do cubo; so depois alarga
            hw = neck_w / 2
            t = (xf - ax) / (xe - ax)
            hw_f = hw + neck_flare * t
            aba = unary_union([Point(ax, ay).buffer(rt, SEG),
                               Polygon([(ax, ymid - hw), (xf, ymid - hw), (xe, ymid - hw - neck_flare),
                                        (xe, ymid + hw + neck_flare), (xf, ymid + hw), (ax, ymid + hw)])])
            # o pescoco nao pode encostar na letra anterior (pe do L, ponta do C...) fora do cubo
            proibido = ant["glifo"].buffer(folga, SEG).difference(Point(ax, ay).buffer(rhub + 0.3, SEG))
            aba = aba.difference(proibido)
            if len(_geoms(aba)) != 1:
                print(f"AVISO: a aba da letra {p['nome']} ficou partida")
            corpo = corpo + extrude(aba, z_t0, z_t1)      # disco + aba a meia altura (ponte entre pino e letra)
            corpo = corpo + cyl(ax, ay, 0, z_t0 + 0.1, rp)  # pino: sobe da mesa, atravessa o piso e segura o disco
        solidos.append(corpo)

    return pecas, solidos, dict(z_roof=z_roof, esc=esc)


def validar(solidos, pecas):
    print("\n== Validacao ==")
    ok = True
    for i, s in enumerate(solidos):
        mesh = s.to_mesh()
        comp = trimesh.Trimesh(mesh.vert_properties[:, :3], mesh.tri_verts, process=False).split(only_watertight=False)
        stat = "ok" if len(comp) == 1 else f"ATENCAO {len(comp)} pedacos"
        if len(comp) != 1:
            ok = False
        print(f"  peca {i} ({pecas[i]['nome']}): {stat}, volume {s.volume():.0f} mm3")
    for i in range(len(solidos) - 1):
        for j in range(i + 1, len(solidos)):
            inter = (solidos[i] ^ solidos[j]).volume()
            if inter > 1e-6:
                print(f"  COLISAO entre {i} e {j}: {inter:.3f} mm3")
                ok = False
        g = solidos[i].min_gap(solidos[i + 1], 3.0)
        print(f"  folga minima {pecas[i]['nome']}-{pecas[i+1]['nome']}: {g:.2f} mm")
        if g < 0.25:
            ok = False
    print("  RESULTADO:", "tudo certo" if ok else "PROBLEMAS ACIMA")
    return ok


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("nome")
    ap.add_argument("--altura", type=float, default=14.0, help="altura das letras em mm (padrao 14, igual ao original)")
    ap.add_argument("--espessura", type=float, default=10.0, help="espessura (Z) em mm (padrao 10)")
    ap.add_argument("--folga", type=float, default=0.4, help="folga das articulacoes em mm (padrao 0.4)")
    ap.add_argument("--negrito", type=float, default=0.0, help="engrossa as letras (mm por lado)")
    ap.add_argument("--fonte", default=FONTE_PADRAO)
    ap.add_argument("--saida", default=os.path.dirname(os.path.abspath(__file__)))
    a = ap.parse_args()

    nome = a.nome.upper().replace(" ", "")
    pecas, solidos, info = construir(nome, a.altura, a.espessura, a.folga, a.fonte, a.negrito)
    ok = validar(solidos, pecas)

    meshes = []
    for s in solidos:
        mm = s.to_mesh()
        meshes.append(trimesh.Trimesh(mm.vert_properties[:, :3], mm.tri_verts, process=False))
    todo = trimesh.util.concatenate(meshes)
    # limpeza: as booleanas deixam lascas de volume zero nas quinas (fenda x cavidade); remove-as
    todo.merge_vertices()
    todo.update_faces(todo.nondegenerate_faces())
    corpos = [c for c in todo.split(only_watertight=False) if len(c.faces) > 20]
    descartados = len(todo.split(only_watertight=False)) - len(corpos)
    todo = trimesh.util.concatenate(corpos)
    todo.merge_vertices()
    print(f"Limpeza: {descartados} lascas removidas; corpos finais: {len(corpos)}; fechado: {todo.is_watertight}")
    ext = todo.extents
    print(f"\nTamanho final: {ext[0]:.1f} x {ext[1]:.1f} x {ext[2]:.1f} mm")
    if ext[0] > 245:
        print("AVISO: maior que 245 mm; use --altura menor.")

    # centraliza na mesa (A1 = 256x256) e apoia em z=0
    c = todo.bounds.mean(axis=0)
    todo.apply_translation([128 - c[0], 128 - c[1], -todo.bounds[0][2]])

    os.makedirs(a.saida, exist_ok=True)
    base = os.path.join(a.saida, f"{nome}_articulado")
    todo.export(base + ".stl")
    todo.export(base + ".3mf")
    print("Arquivos:", base + ".3mf", "/", base + ".stl")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
