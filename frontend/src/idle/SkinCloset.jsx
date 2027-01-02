import { useState } from 'react'
import { PAL_SKINS, isPalSkin } from './palSkins'
import { skinName } from './skinText'
import { PAL_NAMES, useIdleText } from './strings'
import PalSkinUse from './PalSkinUse'
import SkinArt from './SkinArt'
import SkinOver from './SkinOver'
import SkinPicker from './SkinPicker'
import SkinTabs from './SkinTabs'

// As skins de Pal que a pessoa tem.
function PalCloset({ engine, game }) {
  const { t } = useIdleText()
  const owned = game.skins.filter(isPalSkin)
  if (owned.length === 0) return <p className="ph-card">{t('palClosetEmpty')}</p>
  return (
    <>
      <p className="ph-card">{t('palSkinNote')}</p>
      {owned.map((id) => (
        <section key={id} className="ph-card ph-skin-card">
          <span className="ph-skin-stage"><SkinArt id={id} size={128} /></span>
          <div>
            <strong>{skinName(id, t)}</strong>
            <p>{t(game.palWorn[PAL_SKINS[id].species] === id ? 'palSkinWorn' : 'palSkinIdle').replace('{pal}', PAL_NAMES[PAL_SKINS[id].species])}</p>
            <PalSkinUse engine={engine} game={game} id={id} />
          </div>
        </section>
      ))}
    </>
  )
}

// O armário, no Inventário: em uma aba as skins do personagem, e na outra as dos Pals.
export default function SkinCloset({ engine, game }) {
  const [who, setWho] = useState('skinsPerson')
  return (
    <>
      <SkinTabs who={who} onChange={setWho} />
      {who === 'skinsPals' && <PalCloset engine={engine} game={game} />}
      {who === 'skinsPerson' && <SkinPicker owned={game.closet} worn={game.look.costume} trainer={game.trainer} onChoose={engine.setSkin} />}
      {who === 'skinsPerson' && game.closet.length > 0 && <SkinOver engine={engine} game={game} />}
    </>
  )
}
