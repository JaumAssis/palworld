// Regras de balanceamento do Palidle: áreas, raridade, experiência, atributos, elementos e batalhas.
// Só números e contas, sem estado; quem joga com eles é engine.js.
import { LEARNS, MOVES } from './moves.js'
import { AREAS, SPECIES as PALS } from './species.js'
import { HUMANS } from './humans.js'

// Os humanos têm a mesma ficha de um Pal, mas não contam como espécie: ficam fora de SPECIES_IDS, da Palpédia e dos ovos (peopleRules.js).
export { HUMANS }
export const SPECIES = { ...PALS, ...HUMANS }
export const SPECIES_IDS = Object.keys(PALS)
export const ALL_IDS = Object.keys(SPECIES)
export const isHuman = (species) => Object.hasOwn(HUMANS, species)
export const STARTERS = ['lamball', 'cattiva', 'chikipi']
export const STARTER_LEVEL = 5 // o nível em que o primeiro Pal começa
export const STARTER_COINS = 2000 // o que todo jogador novo já tem
export const STARTER_SPHERES = 20 // Pal Spheres

// Maior nível possível, do jogador e dos Pals. Igual em backend/idle/routes.js e admin.js.
export const LEVEL_MAX = 99999

// As áreas, da mais fraca à mais forte. minLevel é o nível do jogador, não o do Pal em campo: abre uma por
// nível no começo, uma a cada 7 no fim, e a última no 500. Os selvagens vão até um pouco além de onde abre a próxima. A dificuldade (tier) cresce junto: os selvagens têm mais vida,
// batem mais forte e pagam mais moedas e XP.
const opensAt = (n) => Math.round(1 + 0.9 * n + 0.02474 * n * n)
export const HUNTS = Object.fromEntries(AREAS.map((area, n) => {
  const minLevel = opensAt(n)
  return [area.id, { ...area, minLevel, levels: [minLevel, opensAt(n + 1) + 4], tier: 1 + (0.4 * n) / AREAS.length }]
}))
export const HUNT_IDS = Object.keys(HUNTS)
export const BIOMES = [...new Set(AREAS.map((a) => a.biome))]
// Antes dos biomas oficiais as áreas tinham outros ids: ambiente e número (meadow_1). Aqui está o ambiente de cada uma, na ordem de força,
// para um progresso antigo cair na área que hoje tem a mesma força.
const OLD_BIOMES = { m: 'meadow', w: 'woods', b: 'beach', h: 'hills', p: 'swamp', d: 'desert', s: 'snow', n: 'night', v: 'volcano', c: 'sakura', t: 'sanctuary' }
const OLD_ORDER = 'mmmmmwwbbhwwbbbhwbbhhhpbhdndnnbnnsnhphdvsnpsdvnvsspnvpnvpsnvcpsncpsnvvcsndcsndsntdntdntdtddvccscttdtvndsccncntddvvnntvcccttttt'
const OLD_AREAS = new Map([...OLD_ORDER].map((letter, n) => [`${OLD_BIOMES[letter]}_${[...OLD_ORDER.slice(0, n + 1)].filter((one) => one === letter).length}`, HUNT_IDS[n]]))
export const huntOf = (id) => (Object.hasOwn(HUNTS, id ?? '') ? id : OLD_AREAS.get(id))
export const huntsOf = (species) => HUNT_IDS.filter((id) => HUNTS[id].day.includes(species) || HUNTS[id].night.includes(species))
export const isNocturnal = (species) => HUNT_IDS.some((id) => HUNTS[id].night.includes(species))

// Dia e noite: 1 hora de verdade são 12 no jogo. Sai do relógio, então é igual para todos e segue com o jogo fechado.
const GAME_SPEED = 12
const DAWN = 6 * 60
const DUSK = 18 * 60
const FADE = 2 // minutos do jogo (10 s de verdade) que o céu leva para escurecer ou clarear
export function gameClock(now) {
  const minutes = Math.floor((now / 60000) * GAME_SPEED) % (24 * 60)
  const night = minutes < DAWN || minutes >= DUSK
  const next = ((night ? DAWN : DUSK) - minutes + 24 * 60) % (24 * 60)
  return { minutes, night, left: Math.ceil(next / GAME_SPEED) } // left: minutos de verdade até trocar
}
// Quanto está escuro, de 0 a 1.
export function darkness(now) {
  const minutes = ((now / 60000) * GAME_SPEED) % (24 * 60)
  const ramp = (from) => Math.min(1, Math.max(0, (minutes - from) / FADE))
  return minutes < 12 * 60 ? 1 - ramp(DAWN) : ramp(DUSK)
}
export const LAST_HUNT = HUNT_IDS.at(-1) // sem teto: acompanha o nível do jogador

// Quantas vezes o raro da área aparece, conforme a raridade dele (1 a 10). O resto é o comum.
const RARE_SHARE = [0, 0.4, 0.35, 0.3, 0.27, 0.24, 0.2, 0.16, 0.12, 0.08, 0.05]
export const rareShare = (rare) => RARE_SHARE[Math.min(10, SPECIES[rare].rarity)]
// Chance de captura com a esfera comum, pela raridade da espécie.
export const CATCH_RATE = [0, 0.08, 0.065, 0.05, 0.04, 0.025, 0.02, 0.015, 0.009, 0.006, 0.004]
export const HUMAN_CATCH = 0.5 // um humano é mais difícil que um Pal da mesma raridade
export const catchRate = (id) => CATCH_RATE[Math.min(10, SPECIES[id].rarity)] * (isHuman(id) ? HUMAN_CATCH : 1)
export const CATCH_MAX = 0.6
// Até ter 5 capturas, a chance é maior, para montar a primeira equipe.
export const NEWCOMER = { until: 5, times: 4 }

// Versões especiais. chance é por Pal que aparece.
// catch multiplica a chance de captura da espécie.
export const LUCKY = { chance: 1 / 10000, catch: 0.5, hp: 1.2, atk: 1.15, def: 1.15, talent: 50, reward: 20 }
// Só as espécies que têm o desenho da versão (floor, em species.js).
export const variantsOf = (id) => ['lucky', 'predator'].filter((_, n) => SPECIES[id].floor[2 + n] > 0)
export const PREDATOR = { chance: 1 / 400, hp: 6, atk: 1.5, reward: 15 }

// Quem vence quem. O golpe usa o melhor elemento do atacante.
export const BEATS = { normal: [], grass: ['ground'], ground: ['electric'], electric: ['water'], water: ['fire'], fire: ['grass', 'ice'], ice: ['dragon'], dragon: ['dark'], dark: ['normal'] }
export const ELEMENTS = Object.keys(BEATS)
const STRONG = 1.5
const WEAK = 0.67
export const typeMult = (from, to) => Math.max(...from.map((a) => to.reduce((k, d) => k * (BEATS[a].includes(d) ? STRONG : BEATS[d].includes(a) ? WEAK : 1), 1)))
export const countersOf = (elements) => ELEMENTS.filter((e) => typeMult([e], elements) > 1)

// Experiência. Subir do nível L pede uns 10 + 5,5 × L selvagens do mesmo nível.
export const xpOf = (level) => 6 + 2 * level + 0.4 * level ** 2
export const xpToNext = (level) => Math.round((10 + 5.5 * level) * xpOf(level))
// Quem está no time e de pé, fora de campo, ganha esta parte da XP do Pal em campo, sem tirar nada dele. Com 20%, um reserva que
// começa do zero para de encostar perto de dois terços do nível de quem luta (a conta: 0,2 elevado a 1/4).
export const SHARED_XP = 0.2
// Moedas por selvagem. Tem de pagar a esfera do nível e ainda sobrar para as poções.
export const coinsOf = (level) => 7.2 * level ** 0.75
// O nome da raridade de uma espécie, que nos dados é um número.
export const rarityOf = (id) => {
  const { rarity } = SPECIES[id]
  return rarity <= 4 ? 'common' : rarity <= 7 ? 'rare' : rarity <= 10 ? 'epic' : 'legendary'
}
export const rarityBonus = (id) => 1 + Math.min(10, SPECIES[id].rarity) * 0.05

// Talentos: [vida, ataque, defesa], de 0 a 100, sorteados em cada Pal.
// TALENT_STEPS: [talento, % a mais no atributo]. Abaixo do primeiro não há bônus; entre dois, ele cresce aos poucos.
// Pal de antes dos talentos ficou com 50 em todos; ao abrir o jogo ele ganha um sorteio (engine.js, loadSave).
export const TALENT_MAX = 100
export const TALENT_STEPS = [[70, 5], [80, 10], [90, 20], [100, 30]]
export function talentBonus(value) {
  const n = TALENT_STEPS.findLastIndex(([at]) => value >= at)
  if (n < 0) return 0
  const [at, bonus] = TALENT_STEPS[n]
  const [nextAt, nextBonus] = TALENT_STEPS[n + 1] ?? [at + 1, bonus]
  return bonus + ((value - at) / (nextAt - at)) * (nextBonus - bonus)
}
const OLD_TALENTS = [50, 50, 50]
// TALENT_ODDS: [de, até, % das vezes]. Dentro de cada faixa, todos os números têm a mesma chance.
export const TALENT_ODDS = [[0, 69, 85], [70, 79, 8], [80, 89, 4], [90, TALENT_MAX, 3]]
// low: o menor que pode sair, no Lucky e no ovo. Cortar os de baixo deixa os altos mais prováveis.
export function rollTalents(random, low = 0) {
  const each = TALENT_ODDS.map(([from, to, share]) => [Math.max(from, low), to, share / (to - from + 1)]).filter(([from, to]) => from <= to)
  const total = each.reduce((sum, [from, to, weight]) => sum + (to - from + 1) * weight, 0)
  return OLD_TALENTS.map(() => {
    let left = random() * total
    for (const [from, to, weight] of each) {
      const size = (to - from + 1) * weight
      if (left < size) return from + Math.floor(left / weight)
      left -= size
    }
    return TALENT_MAX
  })
}
export const hasOldTalents = ({ iv }) => !Array.isArray(iv) || OLD_TALENTS.every((old, n) => iv[n] === old)
export const talentsOf = (pal) => pal.iv ?? OLD_TALENTS
// plus: % a mais em [vida, ataque, defesa]. Só um Pal criado pelo admin tem (backend/idle/admin.js).
export const PLUS_MAX = 1000
export const loadPlus = (raw) => (Array.isArray(raw) && raw.length === 3 && raw.every((n) => Number.isInteger(n) && n >= 0 && n <= PLUS_MAX) && raw.some((n) => n > 0) ? [...raw] : undefined)
const talent = (pal, n) => (1 + talentBonus(talentsOf(pal)[n]) / 100) * (1 + (pal.plus?.[n] ?? 0) / 100)
const special = (pal, stat) => (pal.kind === 'lucky' ? LUCKY[stat] : 1)

export const maxHpOf = (pal) => Math.round((40 + 10 * pal.level) * (SPECIES[pal.species].hp / 100) * talent(pal, 0) * special(pal, 'hp'))
const attackOf = (pal) => (6 + 2 * pal.level) * (SPECIES[pal.species].atk / 100) * talent(pal, 1) * special(pal, 'atk')
export const defenseOf = (pal) => (SPECIES[pal.species].def / 100) * talent(pal, 2) * special(pal, 'def')

// Marcos de captura de cada espécie: a cada 100, uma medalha e +2% de ataque, até +10%.
// bonus já é o total de quem tem a medalha.
export const MEDALS = ['bronze', 'silver', 'gold', 'platinum', 'diamond'].map((id, n) => ({ id, at: (n + 1) * 100, bonus: (n + 1) * 2 }))
export const attackBonus = (caught) => MEDALS.findLast((m) => caught >= m.at)?.bonus ?? 0

// Os números de um Pal na luta. O dano é o poder dividido pela defesa de quem recebe.
export function palStats(pal, caught) {
  return { maxHp: maxHpOf(pal), power: attackOf(pal) * (1 + attackBonus(caught) / 100), defense: Math.round(defenseOf(pal) * 100), speed: SPECIES[pal.species].speed }
}

// Golpes: além do ataque comum, o Pal usa sozinho até 3 dos que já aprendeu, cada um com a sua recarga. O poder é
// dividido por MOVE_DIVISOR: 200 vale um ataque comum. O elemento que conta é o do golpe, e não o do Pal.
export const MOVE_SLOTS = 3
export const MOVE_DIVISOR = 200
const strongest = (ids) => [...ids].sort((a, b) => MOVES[b].power - MOVES[a].power)
export const learnedMoves = (pal) => (LEARNS[pal.species] ?? []).filter(([, level]) => level <= pal.level).map(([id]) => id)
// Os escolhidos pelo jogador ou, sem escolha, os mais fortes. Sempre do mais forte ao mais fraco.
export function movesOf(pal) {
  const known = learnedMoves(pal)
  const chosen = pal.moves?.filter((id) => known.includes(id)) ?? []
  return strongest(chosen.length > 0 ? chosen : known).slice(0, MOVE_SLOTS)
}
// Marca ou desmarca um golpe. Com as vagas cheias, o novo entra no lugar do mais fraco.
export function toggleMove(pal, id) {
  const now = movesOf(pal)
  return now.includes(id) ? now.filter((other) => other !== id) : [...now.slice(0, MOVE_SLOTS - 1), id]
}

// Velocidade na luta: divide o tempo entre os ataques comuns e a recarga dos golpes. SPEED_BASE é a média das espécies,
// que vão de 36 a 62: a mais lenta espera 22% a mais, e a mais rápida, 29% a menos.
const SPEED_BASE = 44
const HIT_EVERY = 0.8
const hasteOf = (pal) => SPECIES[pal.species].speed / SPEED_BASE
export const hitEvery = (pal) => HIT_EVERY / hasteOf(pal)
export const moveWait = (pal, id) => MOVES[id].cooldown / hasteOf(pal)

// O selvagem tem mais vida e bate mais fraco que um Pal igual do jogador: a luta dura, mas dá para seguir.
export const wildHp = (w) => Math.round((36 + 16 * w.level) * (SPECIES[w.species].hp / 100) * talent(w, 0) * special(w, 'hp') * w.hpTimes)
export const wildAttack = (w) => (0.4 + 0.2 * w.level) * (SPECIES[w.species].atk / 100) * talent(w, 1) * special(w, 'atk') * w.atkTimes

const HOUR = 60 * 60 * 1000
// Força de um chefe, ou de um Pal das Masmorras, sem contar os atributos da espécie, para um andar não sair mais fácil que o anterior
// só porque o Pal dele é fraco. hp já desconta a defesa.
export const strength = (species, hp, atk) => {
  const base = SPECIES[species]
  return { hpTimes: (hp * 1e4) / (base.hp * base.def), atkTimes: (atk * 100) / base.atk }
}

// Um chefe também usa os golpes dele, os mesmos que um Pal do jogador usaria, com esta força a mais. Os humanos não têm golpes.
export const BOSS_MOVE = 2

// Quanto o chefe bate mais forte em um Pal de nível menor que o dele: com metade do nível, o dobro.
export const underLevel = (foe, pal) => Math.min(4, Math.max(1, foe.level / pal.level))

// Boss: lendários e chefes de raid, os objetivos de longo prazo, do nível 200 ao 1000. Só aceitam jogador do nível
// deles. O de raid não se captura: ao
// vencer, há uma chance (egg) de ganhar um filhote de nível 1.
const legendary = (species, level) => ({ key: `boss_${species}`, group: 'legendary', species, level, ...strength(species, 34, 2.4), seconds: 240, wait: 8 * HOUR, reward: 80, catch: 0.03 })
const raid = (species, level, atk) => ({ key: `boss_${species}`, group: 'raid', species, level, ...strength(species, 46, atk), seconds: 360, wait: 12 * HOUR, reward: 150, egg: 0.1 })
export const BOSSES = [
  legendary('paladius', 200), legendary('necromus', 240), legendary('frostallion', 300), legendary('neptilius', 420),
  legendary('frostallion_dark', 550), legendary('jetragon', 700), legendary('panthalus', 900),
  raid('bellanoir', 365, 2.2), raid('bellanoir_libero', 480, 2.25), raid('blazamut_ryu', 625, 1.95), raid('xenolord', 800, 2.35), raid('hartalis', 1000, 2.4),
]
// Torre: os Reinos Selados, um chefe por andar, na ordem de todos/bosses.txt. Os níveis se intercalam com as áreas e
// os chefes, para sempre haver um próximo desafio; a vida e o dano também crescem.
export const FLOORS = [
  ['penking', 20, 'Frozen Wings'], ['arsox', 32, 'Ardent'], ['foxcicle', 45, 'Frigid Fox'], ['foxparks_cryst', 60, 'Frost Flower'],
  ['caprity_noct', 75, 'Luxurious Thicket'], ['bushi', 90, 'Swordmaster'], ['vaelet', 110, 'Guardian'], ['wixen', 130, 'Sorcerer'],
  ['blazehowl', 150, 'Myriad Flames'], ['lunaris', 175, 'Mystic'], ['verdash', 215, 'Swift'], ['sibelyx', 260, 'Pristine'],
  ['smokie', 310, 'Little Hero'], ['nitemary', 340, 'Soul'], ['tetroise_primo', 390, 'Wardenstone'], ['neptilius', 440, 'Glacial Core'],
  ['prunelia', 500, 'Indigo'], ['wistella', 600, 'Astral Vow'],
].map(([species, level, realm], n) => ({ key: `realm_${species}`, group: 'tower', floor: n + 1, realm, species, level, ...strength(species, 12.5 + n * 0.7, 1.5 + n * 0.04), seconds: 180, wait: 4 * HOUR, reward: 30 + n * 2, catch: 0.08 }))
export const FIRST_CLEAR = 3 // a primeira vitória em cada andar paga 3 vezes

// O cenário da luta é o mapa do elemento do chefe.
const ARENA = { normal: 'sakura', grass: 'woods', ground: 'desert', electric: 'desert', water: 'beach', fire: 'volcano', ice: 'snow', dark: 'night', dragon: 'sky' } // id do mapa
export const arenaOf = (species) => ARENA[SPECIES[species].el[0]]
