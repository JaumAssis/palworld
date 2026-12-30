import { apiJson } from '../api'

// Pedidos de suporte. Iguais aos de backend/idle/support.js.
export const SUBJECTS = ['lost', 'bug', 'account', 'other']
export const TEXT_MIN = 10
export const TEXT_MAX = 1000
const ERRORS = { invalid_ticket: 'ticketInvalid', too_many_tickets: 'ticketFull', too_many_requests: 'tooFast', ticket_not_found: 'ticketGone', not_authenticated: 'sessionEnded' }
export const supportError = (err) => ERRORS[err.code] ?? 'offline'

const call = async (path, options) => (await apiJson(`/api/idle/support${path}`, options)).tickets
export const loadTickets = () => call('')
export const openTicket = (subject, text) => call('', { method: 'POST', body: JSON.stringify({ subject, text }) })
export const deleteTicket = (id) => call(`/${id}`, { method: 'DELETE' })
