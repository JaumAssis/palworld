// Monta o servidor do Palidle no Discord: cargos, canais, permissões, regras e proteção automática. Passo a passo em LEIA-ME.md.
// Sem --montar, só mostra o que faria. Nunca apaga nada: o que já existe com o mesmo nome fica como está, então dá para rodar de novo.
import dns from 'node:dns'
import { readFileSync } from 'node:fs'

// Só IPv4: em algumas redes a busca do endereço IPv6 demora mais de 10 s, e o Node desiste da conexão antes.
const lookup = dns.lookup
dns.lookup = (host, options, done) => typeof options === 'function' ? lookup(host, { family: 4 }, options) : lookup(host, { ...(typeof options === 'object' ? options : {}), family: 4 }, done)

const API = 'https://discord.com/api/v10'
const SITE = 'https://paltcg.game-box.live/idle'
const { DISCORD_BOT_TOKEN: token, DISCORD_SERVIDOR: guildId } = process.env
const build = process.argv.includes('--montar')

const stop = (text) => { console.error(text); process.exit(1) }
if (!token) stop('Falta DISCORD_BOT_TOKEN em deploy/discord/.env')
if (!/^\d{17,20}$/.test(guildId ?? '')) stop('Falta DISCORD_SERVIDOR em deploy/discord/.env, ou não é o número do servidor')

async function call(method, path, body) {
  for (let tries = 0; tries < 6; tries++) {
    const res = await fetch(API + path, {
      method,
      headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'DiscordBot (https://paltcg.game-box.live, 1.0)' },
      body: body && JSON.stringify(body),
    })
    const data = res.status === 204 ? null : await res.json().catch(() => null)
    if (res.ok) return data
    if (res.status !== 429) throw Object.assign(new Error(`${method} ${path}: ${res.status} ${data?.message ?? ''} ${JSON.stringify(data?.errors ?? '')}`), { status: res.status })
    await new Promise((done) => setTimeout(done, (data?.retry_after ?? 2) * 1000 + 250)) // o Discord pediu para esperar
  }
  throw new Error(`${path}: o Discord está pedindo para esperar demais. Tente mais tarde.`)
}

// ---- Permissões
const BITS = {
  invite: 0, kick: 1, ban: 2, react: 6, audit: 7, stream: 9, view: 10, send: 11, manageMessages: 13, embed: 14, attach: 15, history: 16, emoji: 18, connect: 20, speak: 21, mute: 22, deafen: 23, move: 24,
  voice: 25, nick: 26, manageNicks: 27, commands: 31, manageThreads: 34, publicThreads: 35, privateThreads: 36, sendThreads: 38, timeout: 40,
}
const can = (names) => String(names.split(' ').reduce((sum, name) => sum | (1n << BigInt(BITS[name])), 0n))
const EVERYONE = 'invite react stream view send embed attach history emoji connect speak voice nick commands publicThreads sendThreads' // sem @everyone e sem gerenciar nada
const STAFF = 'kick ban audit manageMessages manageNicks manageThreads timeout mute deafen move'

const ROLES = [
  { name: 'Equipe', color: 0xffd23f, hoist: true, mentionable: true, permissions: can(STAFF) },
  { name: 'Moderador', color: 0x4fc3f7, hoist: true, mentionable: false, permissions: can(STAFF) },
]

// ---- Canais. lock: só a equipe escreve. staff: só a equipe vê. tickets: cada pessoa abre uma conversa privada.
const [TEXT, VOICE, CATEGORY, NEWS, FORUM] = [0, 2, 4, 5, 15]
const CHANNELS = [
  { group: 'Informações', list: [
    { name: 'boas-vindas', lock: true, topic: 'Comece por aqui.' },
    { name: 'regras', lock: true, topic: 'As regras do servidor e do jogo.' },
    { name: 'novidades', type: NEWS, lock: true, topic: 'Atualizações do Palidle.' },
  ] },
  { group: 'Comunidade', list: [
    { name: 'geral', topic: 'Conversa sobre o jogo.' },
    { name: 'dicas-e-dúvidas', topic: 'Pergunte e ajude. Muita coisa também está na Ajuda do jogo.' },
    { name: 'mostre-seus-pals', topic: 'Capturas, Luckys e times.', slow: 10 },
    { name: 'guildas', topic: 'Procure ou divulgue uma guilda.', slow: 60 },
    { name: 'english', topic: 'English chat.' },
  ] },
  { group: 'Ajuda', list: [
    { name: 'erros', type: FORUM, topic: 'Conte o que aconteceu, em que tela e em que navegador. Um assunto por erro. Não poste senha, e-mail nem outros dados pessoais.', tags: ['Novo', 'Analisando', 'Corrigido'] },
    { name: 'sugestões', type: FORUM, topic: 'Uma ideia por assunto. Antes de criar, veja se já existe.', tags: ['Nova', 'Vamos fazer', 'Já existe', 'Não agora'] },
    { name: 'atendimento', tickets: true, topic: 'Conversa privada com a equipe.' },
  ] },
  { group: 'Voz', list: [{ name: 'Caçando juntos', type: VOICE }] },
  { group: 'Equipe', staff: true, list: [
    { name: 'equipe', topic: 'Só a equipe vê.' },
    { name: 'avisos-da-proteção', topic: 'O que a proteção automática bloqueou.' },
  ] },
]

const MESSAGES = {
  'boas-vindas': `# Bem-vindo ao Palidle!
Um jogo idle de navegador: o seu Pal luta sozinho, e você captura, treina e monta o seu time. Grátis e sem instalar nada.

**Jogar:** ${SITE}
**Regras:** <#regras>
**Atualizações:** <#novidades>
**Dúvidas:** <#dicas-e-dúvidas>
**Achou um erro?** <#erros>
**Falar em particular com a equipe:** <#atendimento>

-# Projeto de fãs, não oficial. Palworld pertence à Pocketpair, Inc., que não participa do jogo.`,
  regras: `# Regras
1. **Respeito.** Nada de ofensa, preconceito, ameaça ou assédio.
2. **Sem conteúdo sexual, violento ou ilegal.**
3. **Sem spam, golpe ou propaganda.** Convite de outro servidor, só com a equipe.
4. **Não venda nem troque contas ou itens do jogo.**
5. **Jogo limpo.** Não divulgue programas que jogam por você nem erros para ganhar vantagem. Conte o erro em <#atendimento>.
6. **Proteja os seus dados.** Não poste senha, e-mail, telefone ou documento, seus ou de outra pessoa.
7. **A equipe nunca pede a sua senha** nem manda link para "confirmar a conta".
8. **Idade mínima: 13 anos.**

Quem descumpre pode ter a mensagem apagada, ser silenciado ou banido. Valem também os [Termos de Uso](<${SITE}/termos>) e a página de [Privacidade](<${SITE}/privacidade>) do jogo.`,
  atendimento: `# Falar com a equipe
Para conta suspensa, dados pessoais, denúncia, direitos autorais ou falha de segurança.

1. Toque no botão de **tópicos**, no alto deste canal, e em **Criar**.
2. Deixe marcado **Tópico privado**. Assim, só você e a equipe veem.
3. Escreva o assunto e marque <@&Equipe>.

Diga só o seu **nickname** no jogo e o que aconteceu. **Nunca mande senha, e-mail ou documento.**
Para apagar ou ver os seus dados (LGPD), também vale o Suporte dentro do jogo, em Configurações: lá já sabemos que a conta é sua.`,
}

const RULES = (alerts) => {
  const block = (text) => [{ type: 1, metadata: { custom_message: text } }, { type: 2, metadata: { channel_id: alerts } }]
  return [
    { name: 'Spam', trigger_type: 3, actions: block('Esta mensagem parece spam.') },
    { name: 'Ofensas e conteúdo sexual', trigger_type: 4, trigger_metadata: { presets: [2, 3] }, actions: block('Esta palavra não é permitida aqui.') },
    { name: 'Marcar muita gente', trigger_type: 5, trigger_metadata: { mention_total_limit: 6 }, actions: block('Muitas pessoas marcadas de uma vez.') },
    { name: 'Convites e golpes', trigger_type: 1, trigger_metadata: { keyword_filter: ['*discord.gg/*', '*discord.com/invite/*', '*free nitro*', '*nitro grátis*'] }, actions: block('Convites e promoções só com a equipe.') },
  ]
}

// ---- Montagem
const guild = await call('GET', `/guilds/${guildId}`).catch((err) => stop(err.status === 401 ? 'O Discord não aceitou o token do bot.' : [403, 404].includes(err.status) ? 'O bot não está nesse servidor, ou o DISCORD_SERVIDOR é de outro servidor.'
  : err.status ? `O Discord respondeu com erro. (${err.message})`
  : `Não consegui falar com o Discord. Confira a internet e tente de novo. (${err.cause?.code ?? err.message})`))
const channels = await call('GET', `/guilds/${guildId}/channels`)
const nameOf = (name) => name.toLowerCase()
const find = (name, category = false) => channels.find((one) => nameOf(one.name) === nameOf(name) && (one.type === CATEGORY) === category)
console.log(`Servidor: ${guild.name}\n`)

if (!build) {
  for (const { group, list } of CHANNELS) console.log(`${group}\n${list.map(({ name }) => `  ${find(name) ? 'já existe' : 'criar    '}  ${name}`).join('\n')}`)
  console.log(`\nCargos: ${ROLES.map(({ name }) => name).join(', ')}\nProteção: ${RULES('').map(({ name }) => name).join('; ')}\n\nNada foi mudado. Para montar, rode de novo com --montar no fim.`)
  process.exit(0)
}

const problems = []
const attempt = (what, work) => work().catch((err) => { problems.push(`${what}: ${err.message}`) })

await call('PATCH', `/guilds/${guildId}/roles/${guildId}`, { permissions: can(EVERYONE) })
const roles = Object.fromEntries(guild.roles.map(({ name, id }) => [name, id]))
for (const role of ROLES) roles[role.name] ??= (await call('POST', `/guilds/${guildId}/roles`, role)).id
await attempt('Cargo do dono', () => call('PUT', `/guilds/${guildId}/members/${guild.owner_id}/roles/${roles.Equipe}`))
console.log('Cargos prontos')

const team = (allow) => ROLES.map(({ name }) => ({ id: roles[name], type: 0, allow: can(allow), deny: '0' }))
function accessOf({ lock, tickets }, staff) {
  if (staff) return [{ id: guildId, type: 0, allow: '0', deny: can('view') }, ...team('view')]
  if (lock) return [{ id: guildId, type: 0, allow: '0', deny: can('send publicThreads privateThreads sendThreads') }, ...team('send')]
  if (tickets) return [{ id: guildId, type: 0, allow: can('privateThreads sendThreads'), deny: can('send publicThreads') }, ...team('send manageThreads')]
  return []
}

const made = new Set()
async function create(data) {
  const channel = await call('POST', `/guilds/${guildId}/channels`, data)
  channels.push(channel)
  made.add(channel.name)
  return channel
}
const groups = {}
for (const { group, staff } of CHANNELS) groups[group] = (find(group, true) ?? await create({ name: group, type: CATEGORY, permission_overwrites: accessOf({}, staff) })).id

async function addChannels(wanted) {
  for (const { group, staff, list } of CHANNELS) {
    for (const one of list) {
      if (!wanted(one.type ?? TEXT) || find(one.name)) continue
      const data = { name: one.name, type: one.type ?? TEXT, parent_id: groups[group], permission_overwrites: accessOf(one, staff), ...(one.topic && { topic: one.topic }), ...(one.slow && { rate_limit_per_user: one.slow }), ...(one.tags && { available_tags: one.tags.map((name) => ({ name })) }) }
      await attempt(`Canal ${one.name}`, () => create(data))
    }
  }
}
const late = (type) => type === NEWS || type === FORUM // só existem em um servidor da Comunidade
await addChannels((type) => !late(type))

const idOf = (name) => find(name)?.id
await attempt('Modo Comunidade', () => call('PATCH', `/guilds/${guildId}`, {
  features: [...new Set([...guild.features, 'COMMUNITY'])], rules_channel_id: idOf('regras'), public_updates_channel_id: idOf('equipe'), system_channel_id: idOf('geral'),
  verification_level: 2, default_message_notifications: 1, explicit_content_filter: 2, preferred_locale: 'pt-BR', // conta com mais de 5 minutos; avisa só quando marcam; confere imagens de todos
  ...(!guild.icon && { icon: `data:image/png;base64,${readFileSync(new URL('../../frontend/public/palidle-icone-192.png', import.meta.url)).toString('base64')}` }),
}))
await addChannels(late)
console.log('Canais prontos')

for (const [name, text] of Object.entries(MESSAGES)) {
  if (!made.has(name)) continue // já existia: não escreve de novo
  const content = text.replace(/<#([^>]+)>/g, (_, one) => (idOf(one) ? `<#${idOf(one)}>` : `#${one}`)).replace('<@&Equipe>', `<@&${roles.Equipe}>`)
  await attempt(`Mensagem de ${name}`, async () => {
    const { id } = await call('POST', `/channels/${idOf(name)}/messages`, { content, allowed_mentions: { parse: [] }, flags: 4 }) // sem notificar ninguém nem abrir prévia de link
    await call('PUT', `/channels/${idOf(name)}/pins/${id}`)
  })
}
console.log('Mensagens prontas')

const current = (await call('GET', `/guilds/${guildId}/auto-moderation/rules`)).map(({ name }) => name)
for (const rule of RULES(idOf('avisos-da-proteção'))) {
  if (!current.includes(rule.name)) await attempt(`Proteção ${rule.name}`, () => call('POST', `/guilds/${guildId}/auto-moderation/rules`, { event_type: 1, enabled: true, exempt_roles: Object.values(ROLES).map(({ name }) => roles[name]), ...rule }))
}
console.log('Proteção pronta')

await attempt('Convite', async () => {
  const { code } = await call('POST', `/channels/${idOf('boas-vindas')}/invites`, { max_age: 0, max_uses: 0 })
  console.log(`\nConvite que não vence: https://discord.gg/${code}`)
})
if (problems.length > 0) {
  console.log(`\nIsto não deu certo:\n- ${problems.join('\n- ')}`)
  process.exitCode = 1
} else console.log('\nTudo pronto. Agora tire o bot do servidor e apague o token do .env (LEIA-ME.md, passo 5).')
