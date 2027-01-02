// As skins de Pal. Ficam na mesma lista das do personagem (save.skins), e a em uso de cada espécie, em save.palWorn: { lamball: 'lamball_tiara' }.
// Vale para todos os Pals comuns daquela espécie; o Lucky continua com a aparência dele. Só muda o desenho.
// O id é espécie_look. As folhas saem de scripts/palidle_palskins.py: src/idle/palskins/<id>.png, _ko, _map e _ko_map (sprites.js).
// group é a aba do app Skins. Uma que se compre ganha também o preço dela em SKIN_PRICES (skins.js).
export const PAL_SKINS = {
  lamball_tiara: { species: 'lamball', look: 'tiara', group: 'skinsToWin' },
}
export const PAL_SKIN_IDS = Object.keys(PAL_SKINS)
export const isPalSkin = (id) => Object.hasOwn(PAL_SKINS, id)
export const palSkinsOf = (species) => PAL_SKIN_IDS.filter((id) => PAL_SKINS[id].species === species)
// Um look é de uma skin daquela espécie?
export const isSkinLook = (species, look) => isPalSkin(`${species}_${look}`)

// O desenho de um Pal: o do Lucky ou, sem ele, o da skin em uso (skin, o id dela). undefined, o comum.
export const lookOf = ({ species, kind, skin }) => kind || (isPalSkin(skin) && PAL_SKINS[skin].species === species ? PAL_SKINS[skin].look : undefined)

// As em uso: só as que a pessoa tem, cada uma na espécie dela.
export const loadPalWorn = (raw, skins) => Object.fromEntries(Object.entries(raw ?? {}).filter(([species, id]) => skins.includes(id) && isPalSkin(id) && PAL_SKINS[id].species === species))

// A lista com a skin em uso em cada Pal. Quem não tem skin continua sendo o mesmo objeto.
export const withSkins = (pals, worn) => (Object.keys(worn ?? {}).length === 0 ? pals : pals.map((pal) => (Object.hasOwn(worn, pal.species) ? { ...pal, skin: worn[pal.species] } : pal)))
