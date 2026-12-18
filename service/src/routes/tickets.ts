import { Router } from 'express'
import { listComments, storeComment } from '../controllers/comment.controller.ts'
import { balanceTickets, destroyTicket, listTickets, moveTicket, replaceTicket, showTicket, storeTicket } from '../controllers/ticket.controller.ts'

export const ticketsRouter = Router()

ticketsRouter.get('/', listTickets)
ticketsRouter.post('/balance', balanceTickets)
ticketsRouter.get('/:id', showTicket)
ticketsRouter.post('/', storeTicket)
ticketsRouter.put('/:id', replaceTicket)
ticketsRouter.patch('/:id/status', moveTicket)
ticketsRouter.delete('/:id', destroyTicket)
ticketsRouter.get('/:id/comments', listComments)
ticketsRouter.post('/:id/comments', storeComment)
