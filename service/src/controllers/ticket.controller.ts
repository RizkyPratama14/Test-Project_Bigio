import type { Request, Response } from 'express'
import { createTicket, deleteTicket, findAllTickets, findLeastLoadedUserId, findTicket, rebalanceTickets, updateTicket } from '../models/ticket.model.ts'
import { isPriority, isStatus, isText } from '../validation.ts'
import { badRequest, created, noContent, notFound, ok } from '../views/response.ts'

type Params = { id: string }

export function listTickets(req: Request, res: Response) {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : ''
  const tickets = findAllTickets()
  if (!q) return ok(res, tickets)

  const cleanId = q.startsWith('#') ? q.slice(1) : q
  const filtered = tickets.filter(
    (t) =>
      String(t.id) === cleanId ||
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
  )
  ok(res, filtered)
}

export function showTicket(req: Request<Params>, res: Response) {
  const ticket = findTicket(Number(req.params.id))
  if (!ticket) return notFound(res)
  ok(res, ticket)
}

export function storeTicket(req: Request, res: Response) {
  const { title, description = '', priority, assigneeId = null } = req.body ?? {}
  if (!isText(title)) return badRequest(res, 'Judul wajib diisi')
  if (typeof description !== 'string') return badRequest(res, 'Deskripsi tidak valid')
  if (!isPriority(priority)) return badRequest(res, 'Priority tidak valid')

  const parsedAssigneeId =
    assigneeId === null || assigneeId === undefined || assigneeId === ''
      ? null
      : Number(assigneeId)

  if (parsedAssigneeId !== null && Number.isNaN(parsedAssigneeId)) {
    return badRequest(res, 'Assignee tidak valid')
  }

  const finalAssigneeId = parsedAssigneeId ?? findLeastLoadedUserId()
  created(res, createTicket({ title: title.trim(), description, priority, assigneeId: finalAssigneeId }))
}

export function replaceTicket(req: Request<Params>, res: Response) {
  const { title, description, status, priority, assigneeId } = req.body ?? {}
  if (!isText(title)) return badRequest(res, 'Judul wajib diisi')
  if (typeof description !== 'string') return badRequest(res, 'Deskripsi tidak valid')
  if (status !== undefined && !isStatus(status)) return badRequest(res, 'Status tidak valid')
  if (!isPriority(priority)) return badRequest(res, 'Priority tidak valid')

  const parsedAssigneeId =
    assigneeId === null || assigneeId === undefined || assigneeId === ''
      ? null
      : Number(assigneeId)

  if (parsedAssigneeId !== null && Number.isNaN(parsedAssigneeId)) {
    return badRequest(res, 'Assignee tidak valid')
  }

  const ticket = updateTicket(Number(req.params.id), {
    title,
    description,
    ...(status !== undefined ? { status } : {}),
    priority,
    assigneeId: parsedAssigneeId,
  })
  if (!ticket) return notFound(res)
  ok(res, ticket)
}

export function moveTicket(req: Request<Params>, res: Response) {
  const { status } = req.body ?? {}
  if (!isStatus(status)) return badRequest(res, 'Status tidak valid')

  const ticket = updateTicket(Number(req.params.id), { status })
  if (!ticket) return notFound(res)
  ok(res, ticket)
}

export function destroyTicket(req: Request<Params>, res: Response) {
  if (!deleteTicket(Number(req.params.id))) return notFound(res)
  noContent(res)
}

export function balanceTickets(_req: Request, res: Response) {
  ok(res, rebalanceTickets())
}