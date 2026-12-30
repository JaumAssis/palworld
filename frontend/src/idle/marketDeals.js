import { apiJson } from '../api'
import { SPECIES } from './balance'
import { valueOf } from './marketRules'

const PATH = '/api/idle/market'

// Os pedidos do Mercado Clandestino. Quem confere e guarda tudo é o servidor (backend/idle/market.js). store null: sem conexão, nada sai.
export function createMarket(engine, store) {
  const deal = (path, body, change) => {
    if (!store) return Promise.reject(new Error('offline'))
    engine.persist()
    return store.trade(`${PATH}/${path}`, body, () => {
      const undo = engine.trade(change)
      if (!undo) throw Object.assign(new Error('trade'), { code: change.ids ? 'market_pal' : 'market_poor' })
      return undo
    })
  }
  return {
    async load() {
      if (!store) throw new Error('offline')
      const { listings } = await apiJson(PATH)
      return listings.filter(({ species }) => Object.hasOwn(SPECIES, species)).map(({ lucky, ...pal }) => ({ ...pal, ...(lucky && { kind: 'lucky' }) }))
    },
    sell: (pals) => deal('sell', { pals: pals.map(({ id }) => id) }, { ids: pals.map(({ id }) => id), coins: pals.reduce((sum, pal) => sum + valueOf(pal), 0) }),
    announce: (pal, { coins, doge }) => deal('announce', { pal: pal.id, coins, doge }, { ids: [pal.id] }),
    buy: ({ id, coins, doge }) => deal('buy', { id, coins, doge }, { coins: -coins, doge: -doge }),
    // Sem mudança aqui: o Pal volta como presente na gravação que o próprio trade provoca.
    cancel: ({ id }) => deal('cancel', { id }, {}),
  }
}
