import { MEDALS } from './balance'
import { MIMOG_AT } from './statueRules'
import { useIdleText } from './strings'
import EffigyIcon from './EffigyIcon'

// Medalha 12x14 em pixels. r/R: fita; h/m/s: luz, meio e sombra do metal, que mudam por medalha.
const GRID = ['.krrk..kRRk.', '.krrrkkRRRk.', '..krrrRRRk..', '...krrRRk...', '...kkkkkk...', '..khhhmmmk..', '.khhmmmmmsk.', '.khmmwwmmsk.', '.khmwwwwmsk.', '.khmmwwmmsk.', '.kmmwmmwmsk.', '.kmmmmmmssk.', '..kmmmsssk..', '...kkkkkk...']
const BASE = { k: '#1f1220', w: '#fff7ea', r: '#ef5b5b', R: '#b32f45' }
const METALS = {
  bronze: { h: '#f0b078', m: '#c87a3e', s: '#8a4a22' },
  silver: { h: '#f4f8fc', m: '#b4c2d6', s: '#7886a4' },
  gold: { h: '#fff0a0', m: '#f2c63c', s: '#cf9222' },
  platinum: { h: '#d6f2ea', m: '#5cbcae', s: '#2a7672' },
  diamond: { h: '#e2c8ff', m: '#a070e0', s: '#6238a4' },
}

// Uma forma por cor, em vez de um retângulo por pixel: a Palpédia mostra muitas de uma vez.
const SHAPES = ['k', 'w', 'r', 'R', 'h', 'm', 's'].map((color) => [color, GRID.flatMap((row, y) => [...row].map((c, x) => (c === color ? `M${x} ${y}h1v1h-1z` : ''))).join('')])

function Medal({ id, size }) {
  const colors = { ...BASE, ...METALS[id] }
  return (
    <svg width={size} height={(size * 14) / 12} viewBox="0 0 12 14" shapeRendering="crispEdges" aria-hidden="true">
      {SHAPES.map(([c, d]) => <path key={c} d={d} fill={colors[c]} />)}
    </svg>
  )
}

// As cinco medalhas de uma espécie: as conquistadas em cores, as que faltam apagadas.
export function MedalRow({ caught }) {
  const { t } = useIdleText()
  return (
    <ul className="ph-medals" aria-label={t('medals')}>
      {MEDALS.map(({ id, at, bonus }) => {
        const text = `${t(`medal_${id}`)}: ${at} ${t('catches')}, +${bonus}% ${t('ofAttack')}${at === MIMOG_AT ? ` + ${t('effigy_mimog')}` : ''} (${t(caught >= at ? 'medalWon' : 'medalMissing')})`
        return <li key={id} className={caught >= at ? undefined : 'ph-medal-off'} title={text}><Medal id={id} size={24} /><span className="ph-sr">{text}</span></li>
      })}
    </ul>
  )
}

export function MedalGuide() {
  const { t } = useIdleText()
  return (
    <section className="ph-card ph-medal-guide">
      <strong>{t('medalsTitle')}</strong>
      <p>{t('medalsText')}</p>
      <ul>
        {MEDALS.map(({ id, at, bonus }) => (
          <li key={id}><Medal id={id} size={24} /><b>{t(`medal_${id}`)}</b><span>{at} {t('catches')}</span><span>+{bonus}% {t('ofAttack')}</span>{at === MIMOG_AT && <span className="ph-wiki-named"><EffigyIcon id="mimog" size={24} />{t('effigy_mimog')}</span>}</li>
        ))}
      </ul>
      <p>{t('medalsNote')}</p>
    </section>
  )
}
