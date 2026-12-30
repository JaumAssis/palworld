"""Gera os ícones dos ovos do Palidle, um por elemento, a partir de todos/itens/Material.

Uso, em frontend/: python scripts/palidle_eggs.py      (precisa de pillow e numpy)

Escreve src/idle/bag/eggs.png: uma fila de quadros de ICON px, na ordem de EGG_TYPES, em src/idle/eggRules.js.
"""
from PIL import Image

from palidle_items import ICON, ITEMS, ROOT, shrink

EGGS = ['Ardente', 'Úmido', 'Verdejante', 'Eletrizado', 'Congelante', 'Rugoso', 'Negro', 'de Dragão', 'Comum']

if __name__ == '__main__':
    sheet = Image.new('RGBA', (ICON * len(EGGS), ICON))
    for n, name in enumerate(EGGS):
        folder = f'Ovo {name} (Comum)'
        art = shrink(ITEMS / 'Material' / folder / f'{folder}.png', ICON)
        sheet.paste(art, (n * ICON + (ICON - art.width) // 2, (ICON - art.height) // 2))
    sheet.save(ROOT / 'frontend/src/idle/bag/eggs.png', optimize=True)
