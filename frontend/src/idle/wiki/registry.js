import { MedalGuide } from '../Medals'
import * as views from './views'
import * as details from './details'

// O que cada "@nome" de pages.js mostra.
export const VIEWS = {
  elements: views.ElementTable, skies: views.SkyTable, moves: views.MoveTable, catch: views.CatchTable, areas: views.AreaTable, humans: views.HumanTable, camps: views.CampTable, temperature: views.TemperatureTable, pals: views.PalList, medals: MedalGuide,
  talents: views.TalentTable, xp: views.XpTable, missions: views.MissionTable, gifts: views.GiftTable, nests: views.NestTable, eggs: views.EggList, bless: views.BlessTable, effigies: views.EffigyTable, sacrifice: views.SacrificeTable, shop: views.ShopTable, storage: views.StorageTable, market: views.MarketTable, boss: views.BossTable, tower: views.TowerTable, leaders: views.LeaderTable, fort: views.FortTable, ranks: views.RankTable, chests: views.ChestTable, caves: views.CaveList,
  pieces: views.PieceList, materials: views.MaterialList, made: views.MadeTable, titles: views.TitleTable, skins: views.SkinTable, orbs: views.OrbTable,
}
// As páginas de uma coisa só, pelo começo do endereço.
export const DETAILS = { pal: details.PalPage, gear: details.GearPage, mat: details.MaterialPage, move: details.MovePage, area: details.AreaPage }
