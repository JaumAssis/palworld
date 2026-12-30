import { NICK_MAX } from './look'
import { useIdleText } from './strings'

// error: chave do texto do que deu errado, ou null.
export default function NickField({ value, error, onChange }) {
  const { t } = useIdleText()
  return (
    <>
      <label className="pi-nick">
        {t('nick')}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={NICK_MAX}
          autoComplete="off"
          spellCheck="false"
          aria-invalid={Boolean(error)}
          aria-describedby="nick-hint"
        />
      </label>
      <p id="nick-hint" className={error ? 'pi-hint pi-hint-error' : 'pi-hint'} role={error ? 'alert' : undefined}>{t(error ?? 'nickHint')}</p>
    </>
  )
}
