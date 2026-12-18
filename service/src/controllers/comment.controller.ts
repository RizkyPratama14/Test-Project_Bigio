import type { Request, Response } from 'express'
import type { AuthRequest } from '../auth.ts'
import { createComment, findComments } from '../models/comment.model.ts'
import { findTicket } from '../models/ticket.model.ts'
import { isText } from '../validation.ts'
import { badRequest, created, notFound, ok } from '../views/response.ts'

type Params = { id: string }

export function listComments(req: Request<Params>, res: Response) {
  const ticketId = Number(req.params.id)
  if (!findTicket(ticketId)) return notFound(res)
  ok(res, findComments(ticketId))
}

export function storeComment(req: AuthRequest<Params>, res: Response) {
  const { body } = req.body ?? {}
  if (!isText(body)) return badRequest(res, 'Komentar wajib diisi')

  const ticketId = Number(req.params.id)
  if (!findTicket(ticketId)) return notFound(res)

  created(res, createComment({ ticketId, authorId: req.user!.id, body }))
}