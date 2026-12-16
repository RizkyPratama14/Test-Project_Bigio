import { Router } from 'express'
import { listUsers } from '../controllers/user.controller.ts'

export const usersRouter = Router()

usersRouter.get('/', listUsers)
