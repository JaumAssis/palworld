import { useLanguage } from '../i18n/LanguageContext'

// Textos do painel do admin, fora de strings.js para o jogador não baixar.
const TEXT = {
  pt: {
    support: 'Suporte', noTickets: 'Nenhum pedido esperando resposta.', reply: 'Resposta (o jogador vai ver)', answer: 'Responder', tipAnswer: 'Enviar a resposta e fechar o pedido', seePlayer: 'Ver jogador', goneAccount: 'conta apagada', subject_lost: 'Itens ou Pals perdidos', subject_bug: 'Erro no jogo', subject_account: 'Problema com a conta', subject_other: 'Outro assunto', act_ticket: 'respondeu um pedido de suporte', error_invalid_reply: 'Escreva a resposta.', error_ticket_not_found: 'Este pedido já foi respondido ou apagado.',
    title: 'Admin', name: 'Nome do admin', password: 'Senha', enter: 'Entrar', tipEnter: 'Entrar no painel', leave: 'Sair', tipLeave: 'Sair do painel',
    onlyAdmin: 'Área do administrador. Contas de jogador não entram aqui.',
    players: 'Jogadores', search: 'Buscar pelo nome da conta', find: 'Buscar', tipFind: 'Procurar jogadores', none: 'Nenhum jogador encontrado.',
    prev: 'Anterior', next: 'Próxima', tipPrev: 'Página anterior', tipNext: 'Próxima página', open: 'Abrir a ficha de',
    account: 'Conta', nick: 'Nome no jogo', level: 'Nível', status: 'Situação', active: 'Ativa', bannedState: 'Suspensa', pick: 'Escolha um jogador na lista.',
    since: 'Conta criada', lastSaved: 'Último progresso', never: 'nunca', coins: 'Moedas', doge: 'Dogecoins', defeated: 'Derrotados', tower: 'Andares vencidos', pals: 'Pals (time + depósito)',
    ban: 'Suspender', unban: 'Tirar suspensão', reason: 'Motivo (o jogador vai ver)', tipBan: 'Impedir esta conta de jogar', tipUnban: 'Deixar esta conta jogar de novo',
    banNote: 'Suspende o Palidle e o chat. O resto do site continua liberado, e o progresso fica guardado.', bannedSince: 'Suspensa desde',
    reset: 'Reiniciar a conta', tipReset: 'Apagar o progresso desta conta', resetNote: 'Apaga todo o progresso no Palidle e os presentes que ainda não chegaram. Não tem como desfazer. A conta e a senha continuam.', typeName: 'Para confirmar, escreva o nome da conta:',
    give: 'Dar presente', what: 'O que dar', kind_coins: 'Moedas', kind_doge: 'Dogecoins', kind_token: 'Fichas de chefe', kind_sphere: 'Esferas', kind_potion: 'Poções', kind_boost: 'Boost', kind_pal: 'Pal',
    which: 'Qual', amount: 'Quantidade', minutes: 'Minutos', lucky: 'Lucky', add: 'Adicionar', tipAdd: 'Pôr este item no presente', remove: 'Tirar', tipRemove: 'Tirar do presente',
    note: 'Recado (opcional)', send: 'Enviar presente', tipSend: 'Mandar para o jogador', giveNote: 'Com o jogo aberto, chega em alguns segundos. Fechado, chega quando a pessoa voltar. Até 10 itens.',
    gifts: 'Presentes enviados', waiting: 'na fila', delivered: 'entregue', log: 'Histórico', empty: 'Nada ainda.',
    act_ban: 'suspendeu', act_unban: 'tirou a suspensão', act_reset: 'reiniciou a conta', act_gift: 'deu um presente',
    done_ban: 'Conta suspensa.', done_unban: 'Suspensão retirada.', done_reset: 'Conta reiniciada.', done_gifts: 'Presente enviado.',
    loading: 'Carregando...', retry: 'Tentar de novo', tipRetry: 'Carregar outra vez',
    error_invalid_credentials: 'Nome ou senha incorretos.', error_too_many_attempts: 'Muitas tentativas. Espere 15 minutos.', error_too_many_requests: 'Muitos pedidos seguidos. Espere um minuto.',
    error_not_admin: 'A sua entrada expirou. Entre de novo.', error_player_not_found: 'Jogador não encontrado.', error_confirm_mismatch: 'O nome não confere.', error_invalid_gift: 'Presente inválido: confira os itens.', error_other: 'Não deu certo. Tente de novo.',
  },
  en: {
    support: 'Support', noTickets: 'No requests waiting for an answer.', reply: 'Answer (the player will see it)', answer: 'Answer', tipAnswer: 'Send the answer and close the request', seePlayer: 'See player', goneAccount: 'deleted account', subject_lost: 'Lost items or Pals', subject_bug: 'Game error', subject_account: 'Account problem', subject_other: 'Something else', act_ticket: 'answered a support request', error_invalid_reply: 'Write the answer.', error_ticket_not_found: 'This request was already answered or deleted.',
    title: 'Admin', name: 'Admin name', password: 'Password', enter: 'Log in', tipEnter: 'Enter the panel', leave: 'Log out', tipLeave: 'Leave the panel',
    onlyAdmin: 'Administrator area. Player accounts cannot enter here.',
    players: 'Players', search: 'Search by account name', find: 'Search', tipFind: 'Look for players', none: 'No players found.',
    prev: 'Previous', next: 'Next', tipPrev: 'Previous page', tipNext: 'Next page', open: 'Open the details of',
    account: 'Account', nick: 'In-game name', level: 'Level', status: 'Status', active: 'Active', bannedState: 'Suspended', pick: 'Pick a player from the list.',
    since: 'Account created', lastSaved: 'Last progress', never: 'never', coins: 'Coins', doge: 'Dogecoins', defeated: 'Defeated', tower: 'Floors cleared', pals: 'Pals (team + storage)',
    ban: 'Suspend', unban: 'Lift suspension', reason: 'Reason (the player will see it)', tipBan: 'Stop this account from playing', tipUnban: 'Let this account play again',
    banNote: 'Suspends Palidle and the chat. The rest of the site stays open, and progress is kept.', bannedSince: 'Suspended since',
    reset: 'Reset the account', tipReset: 'Erase this account\'s progress', resetNote: 'Erases all Palidle progress and the gifts that have not arrived yet. It cannot be undone. The account and password stay.', typeName: 'To confirm, type the account name:',
    give: 'Give a gift', what: 'What to give', kind_coins: 'Coins', kind_doge: 'Dogecoins', kind_token: 'Boss tokens', kind_sphere: 'Spheres', kind_potion: 'Potions', kind_boost: 'Boost', kind_pal: 'Pal',
    which: 'Which', amount: 'Amount', minutes: 'Minutes', lucky: 'Lucky', add: 'Add', tipAdd: 'Put this item in the gift', remove: 'Remove', tipRemove: 'Take it out of the gift',
    note: 'Message (optional)', send: 'Send gift', tipSend: 'Send to the player', giveNote: 'If the game is open, it arrives in a few seconds. If closed, when the person comes back. Up to 10 items.',
    gifts: 'Gifts sent', waiting: 'waiting', delivered: 'delivered', log: 'History', empty: 'Nothing yet.',
    act_ban: 'suspended', act_unban: 'lifted the suspension', act_reset: 'reset the account', act_gift: 'gave a gift',
    done_ban: 'Account suspended.', done_unban: 'Suspension lifted.', done_reset: 'Account reset.', done_gifts: 'Gift sent.',
    loading: 'Loading...', retry: 'Try again', tipRetry: 'Load again',
    error_invalid_credentials: 'Wrong name or password.', error_too_many_attempts: 'Too many attempts. Wait 15 minutes.', error_too_many_requests: 'Too many requests in a row. Wait a minute.',
    error_not_admin: 'Your login has expired. Log in again.', error_player_not_found: 'Player not found.', error_confirm_mismatch: 'The name does not match.', error_invalid_gift: 'Invalid gift: check the items.', error_other: 'It did not work. Try again.',
  },
}

export function useAdminText() {
  const { lang } = useLanguage()
  const t = (key) => TEXT[lang]?.[key] ?? TEXT.pt[key] ?? key
  const errorText = (err) => TEXT[lang]?.[`error_${err.code}`] ?? t('error_other')
  // O banco guarda "AAAA-MM-DD HH:MM:SS" em UTC.
  const date = (at) => (at ? new Date(`${at.replace(' ', 'T')}Z`).toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', { dateStyle: 'short', timeStyle: 'short' }) : t('never'))
  return { t, errorText, date }
}
