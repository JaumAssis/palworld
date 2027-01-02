// A skin que cada Pal usa (frontend/src/idle/palSkins.js). O progresso guarda uma por espécie; quem mostra os Pals de alguém aos outros
// precisa dela em cada um. guard.js já conferiu se a pessoa tem a skin.
const dressed = (save) => {
  const worn = save.palWorn ?? {};
  const dress = (pals = []) => pals.map((pal) => (Object.hasOwn(worn, pal.species) ? { ...pal, skin: worn[pal.species] } : pal));
  return Object.keys(worn).length === 0 ? save : { ...save, team: dress(save.team), box: dress(save.box) };
};

module.exports = { dressed };
