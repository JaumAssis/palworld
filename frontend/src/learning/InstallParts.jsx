import { useState } from 'react'
import { CodeBlock } from './LearningUI'
import './learning.css'

// Peças dos guias de instalação (/learning/instalacao). O texto dos guias vem de arquivos de dados
// (guides/*.js) e é renderizado SEM dangerouslySetInnerHTML: linhas em branco viram parágrafos e
// trechos entre crases viram <code>. Qualquer outra coisa é mostrada como texto puro.

function renderInline(paragraph) {
  return paragraph.split(/(`[^`]+`)/g).map((part, i) =>
    part.length > 2 && part.startsWith('`') && part.endsWith('`')
      ? <code key={i} className="learn-inline-code">{part.slice(1, -1)}</code>
      : part
  )
}

export function RichText({ text, className = 'learn-intro-body' }) {
  return String(text).split(/\n{2,}/).map((paragraph, i) => (
    <p key={i} className={className}>{renderInline(paragraph.trim())}</p>
  ))
}

// Bloco de código com botão de copiar. Se o navegador negar o acesso à área de transferência, nada
// quebra: a pessoa ainda pode selecionar o texto na mão.
export function CopyableCode({ code, copyLabel, copiedLabel }) {
  const [copied, setCopied] = useState(false)

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // sem permissão para copiar — sem ação
    }
  }

  return (
    <div className="learn-codebox">
      <button type="button" className="learn-copy-btn" onClick={onCopy}>
        {copied ? copiedLabel : copyLabel}
      </button>
      <CodeBlock code={code} />
    </div>
  )
}

export function StepList({ steps, copyLabel, copiedLabel }) {
  return (
    <ol className="learn-steps">
      {steps.map((step, i) => (
        <li key={i} className="learn-step">
          <span className="learn-step-num">{i + 1}</span>
          <div className="learn-step-body">
            <h3 className="learn-step-title">{step.title}</h3>
            <RichText text={step.body} className="learn-step-text" />
            {step.code && <CopyableCode code={step.code} copyLabel={copyLabel} copiedLabel={copiedLabel} />}
          </div>
        </li>
      ))}
    </ol>
  )
}
