import { useState } from 'react'
import { movesOf } from './balance'
import { MOVES } from './moves'
import { useIdleText } from './strings'
import { useLanguage } from '../i18n/LanguageContext'
import { Moves } from './PalInfo'
import { Stats } from './PalSheet'
import info from './palInfo.json'

const NOTHING = { caught: {}, bonus: { hp: 0, atk: 0, def: 0 } } // na Arena não contam medalhas nem equipamento
const TABS = { palStats: Stats, palMoves: Moves }

// A ficha de um Pal sorteado na Arena: status, talentos e golpes, sem nada para mudar.
export default function DraftSheet({ pal }) {
  const { t } = useIdleText()
  const { lang } = useLanguage()
  const [tab, setTab] = useState('palStats')
  const Content = TABS[tab]
  return (
    <>
      <p className="ph-note">{t('inUse')}: {movesOf(pal).map((id) => MOVES[id].name[lang] ?? MOVES[id].name.pt).join(', ')}</p>
      <div className="ph-tabs ph-shop-tabs">
        {Object.keys(TABS).map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      <Content pal={pal} sheet={info.pals[pal.species]} game={NOTHING} />
    </>
  )
}
