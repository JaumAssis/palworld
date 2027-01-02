import { winsFor } from './skins'
import { useIdleText } from './strings'

// Quantas vitórias já foram, das que a skin pede. wins vem do servidor (loadFeats).
export default function SkinWins({ id, wins = 0 }) {
  const { t, num } = useIdleText()
  const goal = winsFor(id)
  const text = `${num(Math.min(wins, goal))} / ${num(goal)} ${t(id === 'champion' ? 'arenaWeeksWon' : 'duelWinsLower')}`
  return (
    <div className="ph-progress ph-skin-wins">
      <span className="ph-duel-life" role="img" aria-label={text}><b style={{ width: `${Math.min(1, wins / goal) * 100}%` }} /></span>
      <small><b>{text}</b></small>
    </div>
  )
}
