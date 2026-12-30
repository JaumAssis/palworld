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
    reset: 'Reiniciar a conta', tipReset: 'Apagar o progresso desta conta', resetNote: 'A pessoa volta à primeira vez no Palidle: escolhe nickname, personagem e primeiro Pal de novo. Apaga o progresso, o nickname, os amigos, a guilda, o lugar nos rankings, o histórico de lutas, os anúncios, os presentes e os pedidos de suporte. Não tem como desfazer. Continuam só o login com a senha, uma suspensão e o registro das ações dos admins.', typeName: 'Para confirmar, escreva o nome da conta:',
    give: 'Dar presente', what: 'O que dar', kind_coins: 'Moedas', kind_doge: 'Dogecoins', kind_token: 'Fichas de chefe', kind_sphere: 'Esferas', kind_potion: 'Poções', kind_boost: 'Boost', kind_egg: 'Ovo', kind_pal: 'Pal',
    which: 'Qual', amount: 'Quantidade', minutes: 'Minutos', lucky: 'Lucky', add: 'Adicionar', tipAdd: 'Pôr este item no presente', remove: 'Tirar', tipRemove: 'Tirar do presente',
    note: 'Recado (opcional)', send: 'Enviar presente', tipSend: 'Mandar para o jogador', giveNote: 'Com o jogo aberto, chega em alguns segundos. Fechado, chega quando a pessoa voltar. Até 10 itens.',
    gifts: 'Presentes enviados', waiting: 'na fila', delivered: 'entregue', log: 'Histórico', empty: 'Nada ainda.',
    refused: 'Progresso recusado', refusedNote: 'Vezes em que o jogo desta conta mandou um ganho que não cabia no tempo jogado. Uma ou outra pode ser falha de conexão ou relógio errado; muitas seguidas indicam trapaça.', refusedLast: 'Última', why_level: 'nível do jogador', why_palLevel: 'nível dos Pals', why_pals: 'Pals que não existiam', why_talents: 'talentos', why_lucky: 'Pals Lucky', why_kills: 'derrotados demais', why_coins: 'moedas ou compras', why_doge: 'Dogecoins', why_tokens: 'fichas de chefe', why_material: 'materiais', why_gear: 'equipamento', why_egg: 'ovos', why_nest: 'incubadora', why_effigy: 'efígies', why_boss: 'vitória em chefe', why_dungeon: 'Masmorras', why_mission: 'missões', why_gift: 'presentes', why_bless: 'Bless', why_ritual: 'Sacrifício', why_fort: 'melhorias da base',
    guild: 'Guilda', guildNote: 'Acaba com a guilda inteira, para nome ou texto ofensivo. Os membros ficam sem guilda, e os pontos se perdem.', typeTag: 'Para confirmar, escreva a sigla:', endGuild: 'Acabar com a guilda', tipGuild: 'Acabar com esta guilda', act_guild: 'acabou com a guilda', done_guild: 'Guilda encerrada.',
    levels: 'Níveis', levelsNote: 'Vale na hora. Se a pessoa estiver jogando, o jogo dela para e pede para continuar.', playerLevel: 'Nível do jogador', setLevel: 'Mudar', tipSetLevel: 'Gravar este nível', act_level: 'mudou o nível do jogador', act_pal: 'mudou o nível de um Pal', done_level: 'Nível mudado.', done_pal: 'Nível do Pal mudado.', error_invalid_level: 'Nível inválido.', error_not_there: 'O time desta conta mudou. Abra a ficha de novo.',
    why_space: 'espaço do depósito',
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
    reset: 'Reset the account', tipReset: 'Erase this account\'s progress', resetNote: 'The person goes back to their first time in Palidle: they choose nickname, character and first Pal again. Erases the progress, the nickname, friends, guild, place in the rankings, fight history, listings, gifts and support requests. It cannot be undone. Only the login with its password, a suspension and the log of admin actions stay.', typeName: 'To confirm, type the account name:',
    give: 'Give a gift', what: 'What to give', kind_coins: 'Coins', kind_doge: 'Dogecoins', kind_token: 'Boss tokens', kind_sphere: 'Spheres', kind_potion: 'Potions', kind_boost: 'Boost', kind_egg: 'Egg', kind_pal: 'Pal',
    which: 'Which', amount: 'Amount', minutes: 'Minutes', lucky: 'Lucky', add: 'Add', tipAdd: 'Put this item in the gift', remove: 'Remove', tipRemove: 'Take it out of the gift',
    note: 'Message (optional)', send: 'Send gift', tipSend: 'Send to the player', giveNote: 'If the game is open, it arrives in a few seconds. If closed, when the person comes back. Up to 10 items.',
    gifts: 'Gifts sent', waiting: 'waiting', delivered: 'delivered', log: 'History', empty: 'Nothing yet.',
    refused: 'Refused progress', refusedNote: 'Times this account sent gains that did not fit the time played. One or two can be a connection problem or a wrong clock; many in a row point to cheating.', refusedLast: 'Last', why_level: 'player level', why_palLevel: 'Pal levels', why_pals: 'Pals from nowhere', why_talents: 'talents', why_lucky: 'Lucky Pals', why_kills: 'too many defeated', why_coins: 'coins or purchases', why_doge: 'Dogecoins', why_tokens: 'boss tokens', why_material: 'materials', why_gear: 'equipment', why_egg: 'eggs', why_nest: 'incubator', why_effigy: 'effigies', why_boss: 'boss victory', why_dungeon: 'dungeons', why_mission: 'missions', why_gift: 'gifts', why_bless: 'Bless', why_ritual: 'Sacrifice', why_fort: 'base upgrades',
    guild: 'Guild', guildNote: 'Ends the whole guild, for an offensive name or text. Members are left without a guild, and the points are lost.', typeTag: 'To confirm, type the tag:', endGuild: 'End the guild', tipGuild: 'End this guild', act_guild: 'ended the guild', done_guild: 'Guild ended.',
    levels: 'Levels', levelsNote: 'It counts right away. If the person is playing, their game stops and asks to continue.', playerLevel: 'Player level', setLevel: 'Change', tipSetLevel: 'Save this level', act_level: 'changed the player level', act_pal: 'changed the level of a Pal', done_level: 'Level changed.', done_pal: 'Pal level changed.', error_invalid_level: 'Invalid level.', error_not_there: 'The team of this account changed. Open the details again.',
    why_space: 'storage space',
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
