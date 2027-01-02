// Salas do Palidle: até 4 pessoas lutam juntas. Entram amigos convidados e, com a sala aberta, quem estiver procurando uma. Cada um roda a própria luta no navegador, como no resto do jogo; aqui só passam os
// convites, quem está na sala e quanto cada um já fez nela (totals), que os outros somam. Nada vai para o banco: a sala some
// quando todos saem. As pessoas são citadas só pelo nickname.
const crypto = require('crypto');
const { cleanNick, nickKey } = require('./nicks');

const SEATS = 4;
const INVITE_MS = 60 * 1000;
const GRACE_MS = 20 * 1000; // quem perde a conexão tem este tempo para voltar
const LOBBY_MS = 30 * 60 * 1000;
const FIGHT_MS = 6 * 60 * 60 * 1000;
const MAX_TOTALS = 200;
const KILLS_SECOND = 2;
const DAMAGE_SECOND = 60; // vezes o ataque básico do nível: bem acima do melhor Pal, com o melhor equipamento
const SHOWN = 30; // salas abertas que uma busca recebe
const WHICH = ['boss', 'tower', 'leaders', 'wanted', 'dungeon'];
const ID_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/;
const TOTAL_RE = /^[a-z][a-z0-9]{0,11}$/;
const LIMITS = { state: [80, 10000], invite: [10, 60000], other: [40, 60000] }; // quantos pedidos em quanto tempo, por conta

const fail = (code) => { throw Object.assign(new Error(code), { code, known: true }); };
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const int = (v, lo, hi) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : lo);
const word = (v) => (typeof v === 'string' && ID_RE.test(v) ? v : null);

// onStart(conta): a pessoa começou uma luta em grupo (guard.js). needsCheck(conta): falta o teste de humano (suspects.js), que também vale
// para juntar desconhecidos.
function createParties(db, banOf, onStart = () => {}, needsCheck = () => false) {
  const nickOf = db.prepare('SELECT nick FROM idle_nicks WHERE player_id = ?').pluck();
  const idOf = db.prepare('SELECT player_id FROM idle_nicks WHERE nick_key = ?').pluck();
  const friendsWith = db.prepare('SELECT 1 FROM idle_friends WHERE accepted = 1 AND ((from_id = @me AND to_id = @other) OR (from_id = @other AND to_id = @me))').pluck();
  const saveOf = db.prepare('SELECT data FROM idle_saves WHERE player_id = ?').pluck();

  const here = new Map(); // conta -> conexão com o jogo aberto
  const rooms = new Map();
  const roomOf = new Map(); // conta -> sala
  const invites = new Map(); // conta convidada -> { room, timer }
  const seekers = new Map(); // conta procurando sala -> o tipo de luta
  const used = new Map(); // conta -> { tipo: { count, until } }

  function limit(playerId, kind) {
    const [max, time] = LIMITS[kind];
    const mine = used.get(playerId) ?? used.set(playerId, {}).get(playerId);
    const now = Date.now();
    if (!(mine[kind]?.until > now)) mine[kind] = { count: 0, until: now + time };
    mine[kind].count += 1;
    if (mine[kind].count > max) fail('too_many_requests');
  }

  // O que os outros da sala veem: nickname, nível, personagem e o Pal em campo.
  function newMember(playerId) {
    const save = JSON.parse(saveOf.get(playerId) ?? '{}');
    const nick = nickOf.get(playerId);
    const pal = (save.team ?? []).find((p) => p.id === save.active);
    if (!nick || !pal) fail('party_away');
    return {
      best: Math.max(...[...(save.team ?? []), ...(save.box ?? [])].map((p) => p.level ?? 1)), // o Pal mais forte que a pessoa pode pôr em campo
      playerId, ready: false, gone: false, why: null, timer: null, totals: {},
      card: { nick, level: save.level ?? 1, trainer: save.trainer ?? null, look: save.look ?? null, worn: save.worn ?? null },
      live: { species: pal.species, kind: pal.kind ?? null, skin: save.palWorn?.[pal.species] ?? null, level: pal.level, hp: 100, out: false }
    };
  }

  // O máximo que alguém poderia ter feito até agora: Pals derrotados (k...) pelo ritmo em que aparecem, e dano pelo nível do melhor Pal.
  function mostOf(room, { best }, key) {
    const seconds = (Date.now() - room.started) / 1000 + 10;
    return key.startsWith('k') ? seconds * KILLS_SECOND + 10 : seconds * DAMAGE_SECOND * (6 + 2 * best);
  }

  const view = (room) => ({
    id: room.id, foe: room.foe, started: Boolean(room.started), open: room.open,
    members: [...room.members.values()].map(({ playerId, card, live, ready, why, gone, totals }) => ({ ...card, live, ready, why, gone, totals, host: playerId === room.host }))
  });
  function tell(room, event, data, except) {
    for (const { playerId, gone } of room.members.values()) if (!gone && playerId !== except) here.get(playerId)?.emit(event, data);
  }
  const tellRoom = (room) => tell(room, 'party:room', view(room));

  // ---- Salas abertas. Quem procura recebe só a luta e quantas pessoas há nela: os nomes, só depois de entrar.
  const card = ({ id, foe, members }) => ({ id, foe, size: members.size });
  const welcomes = (room, playerId) => room.open && !room.started && room.members.size < SEATS && !room.members.has(playerId) && !room.out.has(playerId) && here.has(room.host) && !banOf(room.host);
  function announce(room) {
    for (const [playerId, which] of seekers) if (which === room.foe.which && welcomes(room, playerId)) here.get(playerId)?.emit('party:opened', card(room));
  }
  const alone = (playerId) => { if (roomOf.get(playerId)?.members.size > 1) fail('party_busy'); };

  function dropInvite(playerId) {
    const invite = invites.get(playerId);
    if (!invite) return;
    clearTimeout(invite.timer);
    invites.delete(playerId);
    here.get(playerId)?.emit('party:uninvited', { room: invite.room });
  }

  function closeRoom(room, reason) {
    clearTimeout(room.timer);
    if (reason) tell(room, 'party:closed', { room: room.id, reason });
    for (const member of room.members.values()) {
      clearTimeout(member.timer);
      if (roomOf.get(member.playerId) === room) roomOf.delete(member.playerId);
    }
    for (const [playerId, invite] of invites) if (invite.room === room.id) dropInvite(playerId);
    rooms.delete(room.id);
  }

  function leave(playerId) {
    const room = roomOf.get(playerId);
    if (!room) return;
    const member = room.members.get(playerId);
    clearTimeout(member.timer);
    roomOf.delete(playerId);
    if (!room.started) {
      room.members.delete(playerId);
      if (playerId === room.host) closeRoom(room, 'party_closed');
      else {
        tellRoom(room);
        announce(room);
      }
      return;
    }
    // Na luta, o que a pessoa já fez continua valendo para os outros.
    member.gone = true;
    if ([...room.members.values()].every(({ gone }) => gone)) closeRoom(room);
    else tellRoom(room);
  }

  function join(room, playerId) {
    leave(playerId);
    room.members.set(playerId, newMember(playerId));
    roomOf.set(playerId, room);
    if (room.members.size > 1) for (const other of room.members.keys()) seekers.delete(other); // já achou com quem lutar
  }

  const mine = (playerId) => roomOf.get(playerId) ?? fail('party_gone');
  function mineAsHost(playerId) {
    const room = mine(playerId);
    if (room.host !== playerId || room.started) fail('party_gone');
    return room;
  }

  // Cada pedido responde com um objeto; os erros conhecidos viram { error }.
  const HANDLERS = {
    // O jogo abriu ou voltou. room é a sala em que esta página acha que está: uma página nova já perdeu a luta anterior.
    here(playerId, { room }, socket) {
      here.set(playerId, socket);
      const current = roomOf.get(playerId);
      const nick = nickOf.get(playerId) ?? null;
      if (!current) return { nick, room: null };
      if (current.id !== room) {
        leave(playerId);
        return { nick, room: null };
      }
      clearTimeout(current.members.get(playerId).timer);
      return { nick, room: view(current) };
    },
    create(playerId, { foe }) {
      if (!isObject(foe) || !WHICH.includes(foe.which)) fail('party_gone');
      const room = { id: crypto.randomUUID(), host: playerId, started: false, open: false, out: new Set(), members: new Map(), foe: { which: foe.which, n: int(foe.n, 0, foe.which === 'wanted' ? 99999 : 100), grade: int(foe.grade, 0, 2) } };
      join(room, playerId);
      rooms.set(room.id, room);
      room.timer = setTimeout(() => closeRoom(room, 'party_closed'), LOBBY_MS);
      room.timer.unref?.();
      return { room: view(room) };
    },
    invite(playerId, { nick }) {
      const room = mineAsHost(playerId);
      if (room.members.size >= SEATS) fail('party_full');
      const clean = cleanNick(nick);
      const other = clean && idOf.get(nickKey(clean));
      // Mesma resposta para quem não é amigo e para quem não está com o jogo aberto.
      if (!other || !friendsWith.get({ me: playerId, other }) || !here.has(other) || banOf(other)) fail('party_away');
      if (roomOf.has(other) || invites.has(other)) fail('party_busy');
      const timer = setTimeout(() => dropInvite(other), INVITE_MS);
      timer.unref?.();
      invites.set(other, { room: room.id, timer });
      here.get(other).emit('party:invited', { room: room.id, from: nickOf.get(playerId), foe: room.foe });
      return {};
    },
    answer(playerId, { accept }) {
      const invite = invites.get(playerId);
      const room = rooms.get(invite?.room);
      dropInvite(playerId);
      if (!accept) return {};
      if (!room || room.started) fail('party_gone');
      if (room.members.size >= SEATS) fail('party_full');
      join(room, playerId);
      tell(room, 'party:room', view(room), playerId);
      return { room: view(room) };
    },
    // Abre a sala para quem procura uma, ou fecha de novo. Quem já entrou continua.
    open(playerId, { open }) {
      const room = mineAsHost(playerId);
      if (open === true && needsCheck(playerId)) fail('human_needed');
      room.open = open === true;
      if (!room.open) seekers.delete(playerId);
      tell(room, 'party:room', view(room), playerId);
      announce(room);
      return { room: view(room) };
    },
    // Entra na busca e devolve as salas abertas desse tipo de luta. As que abrirem depois chegam em party:opened, e é o jogo que escolhe.
    find(playerId, { which }) {
      if (!WHICH.includes(which)) fail('party_gone');
      if (needsCheck(playerId)) fail('human_needed');
      alone(playerId);
      seekers.set(playerId, which);
      return { rooms: [...rooms.values()].filter((room) => room.foe.which === which && welcomes(room, playerId)).slice(0, SHOWN).map(card) };
    },
    stop(playerId) {
      seekers.delete(playerId);
      return {};
    },
    enter(playerId, { room: id }) {
      if (needsCheck(playerId)) fail('human_needed');
      alone(playerId);
      const room = typeof id === 'string' ? rooms.get(id) : undefined;
      if (!room || !welcomes(room, playerId)) fail('party_gone');
      join(room, playerId);
      tell(room, 'party:room', view(room), playerId);
      return { room: view(room) };
    },
    // O dono tira alguém antes da luta. Quem saiu assim só volta com um convite.
    kick(playerId, { nick }) {
      const room = mineAsHost(playerId);
      const member = [...room.members.values()].find((one) => one.card.nick === nick && one.playerId !== playerId);
      if (!member) fail('party_gone');
      room.out.add(member.playerId);
      here.get(member.playerId)?.emit('party:closed', { room: room.id, reason: 'party_kicked' });
      leave(member.playerId);
      return {};
    },
    leave(playerId) {
      seekers.delete(playerId);
      leave(playerId);
      return {};
    },
    // Como a pessoa está agora. totals só cresce e pode vir em partes: repetir ou perder uma mensagem não estraga a conta.
    state(playerId, { live, ready, why, totals }) {
      const room = mine(playerId);
      const member = room.members.get(playerId);
      if (isObject(live)) {
        const species = word(live.species) ?? member.live.species;
        member.live = { species, kind: live.kind === 'lucky' ? 'lucky' : null, skin: word(live.skin), level: int(live.level, 1, 99999), hp: int(live.hp, 0, 100), out: live.out === true };
      }
      if (!room.started) {
        member.ready = ready === true;
        member.why = word(why);
        tell(room, 'party:room', view(room), playerId);
        return {};
      }
      const news = {};
      for (const [key, value] of Object.entries(isObject(totals) ? totals : {}).slice(0, MAX_TOTALS)) {
        if (!TOTAL_RE.test(key) || (!Object.hasOwn(member.totals, key) && Object.keys(member.totals).length >= MAX_TOTALS)) continue;
        const total = Math.max(member.totals[key] ?? 0, int(value, 0, mostOf(room, member, key)));
        if (total === member.totals[key]) continue;
        member.totals[key] = total;
        news[key] = total;
      }
      tell(room, 'party:member', { room: room.id, nick: member.card.nick, live: member.live, totals: news }, playerId);
      return {};
    },
    start(playerId) {
      const room = mineAsHost(playerId);
      const members = [...room.members.values()];
      if (members.length < 2 || members.some((member) => member.why || !here.has(member.playerId) || (member.playerId !== playerId && !member.ready))) fail('party_not_ready');
      room.started = Date.now();
      members.forEach((member) => seekers.delete(member.playerId));
      members.forEach((member) => onStart(member.playerId));
      clearTimeout(room.timer);
      room.timer = setTimeout(() => closeRoom(room), FIGHT_MS);
      room.timer.unref?.();
      for (const [other, invite] of invites) if (invite.room === room.id) dropInvite(other);
      tell(room, 'party:start', { at: Date.now(), room: view(room) });
      return {};
    }
  };

  // socket já é de uma conta conhecida (server.js).
  return function attach(socket, playerId) {
    for (const [name, handler] of Object.entries(HANDLERS)) {
      socket.on(`party:${name}`, (payload, reply) => {
        const answer = typeof reply === 'function' ? reply : () => {};
        try {
          if (banOf(playerId)) fail('banned');
          limit(playerId, LIMITS[name] ? name : 'other');
          if (name !== 'here' && here.get(playerId) !== socket) fail('party_gone'); // outra aba assumiu
          answer(handler(playerId, isObject(payload) ? payload : {}, socket));
        } catch (err) {
          if (!err.known) console.error('[idle] sala:', err.message);
          answer({ error: err.known ? err.code : 'offline' });
        }
      });
    }
    socket.on('disconnect', () => {
      if (here.get(playerId) !== socket) return;
      here.delete(playerId);
      used.delete(playerId);
      seekers.delete(playerId);
      dropInvite(playerId);
      const member = roomOf.get(playerId)?.members.get(playerId);
      if (!member) return;
      clearTimeout(member.timer);
      member.timer = setTimeout(() => leave(playerId), GRACE_MS);
      member.timer.unref?.();
    });
  };
}

module.exports = { createParties };
