import type { Request, Response } from 'express'
import { findAllUsers } from '../models/user.model.ts'
import { ok } from '../views/response.ts'

export function listUsers(_req: Request, res: Response) {
  ok(res, findAllUsers())
}
