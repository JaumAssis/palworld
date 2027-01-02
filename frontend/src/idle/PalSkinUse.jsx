import { PAL_SKINS } from './palSkins'
import { skinName } from './skinText'
import { PAL_NAMES, useIdleText } from './strings'

// Põe ou tira a skin de um Pal. Vale para todos os comuns da espécie.
export default function PalSkinUse({ engine, game, id }) {
  const { t } = useIdleText()
  const { species } = PAL_SKINS[id]
  const on = game.palWorn[species] === id
  const hint = t(on ? 'tipPalSkinOff' : 'tipPalSkinOn').replace('{pal}', PAL_NAMES[species])
  return <button className="ph-btn" title={hint} aria-label={`${skinName(id, t)}: ${hint}`} aria-pressed={on} onClick={() => engine.setPalSkin(id, !on)}>{t(on ? 'palSkinOff' : 'palSkinOn')}</button>
}
