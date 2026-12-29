// Regras de balanceamento do Palidle: áreas, raridade, experiência, atributos, elementos e batalhas.
// Só números e contas, sem estado; quem joga com eles é engine.js.
import { AREAS, SPECIES } from './species.js'

export { SPECIES }
export const SPECIES_IDS = Object.keys(SPECIES)
export const STARTERS = ['lamball', 'cattiva', 'chikipi']

// As áreas, da mais fraca à mais forte. minLevel é o nível do jogador, não o do Pal em campo: abre uma por
// nível no começo e as últimas perto do 155. A dificuldade (tier) cresce junto: os selvagens têm mais vida,
// batem mais forte e pagam mais moedas e XP.
export const HUNTS = Object.fromEntries(AREAS.map((area, n) => {
  const minLevel = Math.round(1 + 0.9 * n + 0.003 * n * n)
  return [area.id, { ...area, minLevel, levels: [minLevel, minLevel + 5], tier: 1 + (0.4 * n) / AREAS.length }]
}))
export const HUNT_IDS = Object.keys(HUNTS)
export const BIOMES = [...new Set(AREAS.map((a) => a.biome))]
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
const CATCH_RATE = [0, 0.08, 0.065, 0.05, 0.04, 0.025, 0.02, 0.015, 0.009, 0.006, 0.004]
export const catchRate = (id) => CATCH_RATE[Math.min(10, SPECIES[id].rarity)]
export const CATCH_MAX = 0.6
// Até ter 5 capturas, a chance é maior, para montar a primeira equipe.
export const NEWCOMER = { until: 5, times: 4 }

// Versões especiais. chance é por Pal que aparece.
export const LUCKY = { chance: 1 / 1000, hp: 1.2, atk: 1.15, def: 1.15, talent: 50, reward: 20 }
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
export const coinsOf = (level) => 4 * level ** 0.75
export const rarityBonus = (id) => 1 + Math.min(10, SPECIES[id].rarity) * 0.05

// Talentos: [vida, ataque, defesa], de 0 a 100, sorteados em cada Pal. 100 vale +30% no atributo.
// Pal de antes dos talentos conta como 50 em todos.
export const TALENT_MAX = 100
const OLD_TALENTS = [50, 50, 50]
export const talentsOf = (pal) => pal.iv ?? OLD_TALENTS
const talent = (pal, n) => 1 + (talentsOf(pal)[n] / TALENT_MAX) * 0.3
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

// O selvagem tem mais vida e bate mais fraco que um Pal igual do jogador: a luta dura, mas dá para seguir.
export const wildHp = (w) => Math.round((36 + 16 * w.level) * (SPECIES[w.species].hp / 100) * talent(w, 0) * special(w, 'hp') * w.hpTimes)
export const wildAttack = (w) => (0.4 + 0.2 * w.level) * (SPECIES[w.species].atk / 100) * talent(w, 1) * special(w, 'atk') * w.atkTimes

const HOUR = 60 * 60 * 1000
// Força de um chefe sem contar os atributos da espécie, para um andar não sair mais fácil que o anterior
// só porque o Pal dele é fraco. hp já desconta a defesa.
const strength = (species, hp, atk) => {
  const base = SPECIES[species]
  return { hpTimes: (hp * 1e4) / (base.hp * base.def), atkTimes: (atk * 100) / base.atk }
}

// Boss: lendários e chefes de raid, com o nível que têm no Palworld. O de raid não se captura: ao
// vencer, há uma chance (egg) de ganhar um filhote de nível 1.
const legendary = (species, level) => ({ key: `boss_${species}`, group: 'legendary', species, level, ...strength(species, 24, 1.5), seconds: 240, wait: 8 * HOUR, reward: 80, catch: 0.03 })
const raid = (species, level, atk) => ({ key: `boss_${species}`, group: 'raid', species, level, ...strength(species, 36, atk), seconds: 360, wait: 12 * HOUR, reward: 150, egg: 0.1 })
export const BOSSES = [
  legendary('paladius', 60), legendary('necromus', 60), legendary('frostallion', 60), legendary('neptilius', 60),
  legendary('frostallion_dark', 65), legendary('jetragon', 70), legendary('panthalus', 70),
  raid('bellanoir', 35, 1.5), raid('bellanoir_libero', 45, 1.55), raid('blazamut_ryu', 55, 1.6), raid('xenolord', 65, 1.65), raid('hartalis', 70, 1.7),
]
// Torre: os Reinos Selados, um chefe por andar. Níveis de todos/bosses.txt, com os empates subindo de um em um
// para cada andar ser mais forte que o anterior; a vida e o dano também crescem.
export const FLOORS = [
  ['penking', 15, 'Frozen Wings'], ['arsox', 16, 'Ardent'], ['foxcicle', 17, 'Frigid Fox'], ['foxparks_cryst', 18, 'Frost Flower'],
  ['caprity_noct', 23, 'Luxurious Thicket'], ['bushi', 25, 'Swordmaster'], ['vaelet', 27, 'Guardian'], ['wixen', 28, 'Sorcerer'],
  ['blazehowl', 30, 'Myriad Flames'], ['lunaris', 35, 'Mystic'], ['verdash', 36, 'Swift'], ['sibelyx', 40, 'Pristine'],
  ['smokie', 60, 'Little Hero'], ['nitemary', 61, 'Soul'], ['tetroise_primo', 62, 'Wardenstone'], ['neptilius', 63, 'Glacial Core'],
  ['prunelia', 64, 'Indigo'], ['wistella', 66, 'Astral Vow'],
].map(([species, level, realm], n) => ({ key: `realm_${species}`, group: 'tower', floor: n + 1, realm, species, level, ...strength(species, 9 + n * 0.6, 1 + n * 0.025), seconds: 180, wait: 4 * HOUR, reward: 30 + n * 2, catch: 0.08 }))
export const FIRST_CLEAR = 3 // a primeira vitória em cada andar paga 3 vezes

// O cenário da luta é o ambiente do elemento do chefe.
const ARENA = { normal: 'sakura', grass: 'woods', ground: 'desert', electric: 'desert', water: 'beach', fire: 'volcano', ice: 'snow', dark: 'night', dragon: 'sanctuary' } // id do ambiente
export const arenaOf = (species) => ARENA[SPECIES[species].el[0]]
