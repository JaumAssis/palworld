import { apiJson } from '../api'

// Sinais de que um programa joga no lugar da pessoa. Daqui saem só contagens; quem decide o que fazer com elas é o servidor
// (backend/idle/suspects.js), e punição é sempre com uma pessoa. As automações do próprio jogo não clicam, então não contam.
export const SIGN_DAYS = 30 // quantos dias o servidor guarda; igual ao de suspects.js
const SEND_EVERY = 5 * 60 * 1000
const RUN = 40 // cliques seguidos para medir o ritmo
const PAUSE = 60 * 1000 // uma pausa maior que isto começa outra sequência
const SAME = 0.03 // variação dos intervalos: a mão de uma pessoa passa de 0,1

// O ritmo é de máquina? times: os instantes dos cliques, em ms.
export function isSteady(times) {
  const gaps = times.slice(1).map((at, n) => at - times[n])
  const mean = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length
  return mean > 0 && Math.sqrt(gaps.reduce((sum, gap) => sum + (gap - mean) ** 2, 0) / gaps.length) / mean < SAME
}

// Conta enquanto o jogo está aberto. onCheck(true) avisa que o servidor pediu o teste de humano. Devolve a função que para.
export function watchSigns(onCheck) {
  const driver = navigator.webdriver === true
  let fake = 0
  let steady = 0
  let active = driver
  let times = [] // só fica aqui: os instantes nunca saem do navegador

  function onPointer(e) {
    if (!e.isTrusted) return
    active = true
    if (times.length > 0 && e.timeStamp - times.at(-1) > PAUSE) times = []
    times.push(e.timeStamp)
    if (times.length <= RUN) return
    if (isSteady(times)) steady += 1
    times = []
  }
  function onClick(e) {
    if (e.isTrusted) return
    active = true
    fake += 1
  }
  function send() {
    if (!active) return
    const body = JSON.stringify({ driver, fake, steady })
    fake = 0
    steady = 0
    active = driver
    apiJson('/api/idle/signs', { method: 'POST', body }).then(({ check }) => onCheck(check === true), () => {}) // sem conexão, a contagem se perde, e tudo bem
  }

  window.addEventListener('pointerdown', onPointer, true)
  window.addEventListener('click', onClick, true)
  const timer = setInterval(send, SEND_EVERY)
  return () => {
    clearInterval(timer)
    window.removeEventListener('pointerdown', onPointer, true)
    window.removeEventListener('click', onClick, true)
  }
}
