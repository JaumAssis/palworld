import { createContext, useContext, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { socket } from '../socket'

// O servidor só lê a sessão quando a conexão abre: sem reconectar, o chat não reconheceria quem
// acabou de entrar e continuaria valendo para quem acabou de sair.
export const refreshSocket = () => socket.disconnect().connect()

// O que falta fazer antes de sair da conta: o jogo aberto põe aqui o envio do progresso.
export const BeforeLeave = createContext(async () => {})

// Sair da conta, para os botões do jogo. Sem conta, a rota do jogo volta sozinha para /idle.
export function useLeave() {
  const { logout } = useAuth()
  const beforeLeave = useContext(BeforeLeave)
  const [failed, setFailed] = useState(false)
  const leave = () => {
    setFailed(false)
    beforeLeave().then(logout).then(refreshSocket).catch(() => setFailed(true))
  }
  return { leave, failed }
}
