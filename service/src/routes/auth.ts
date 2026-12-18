import { Router } from 'express'
import { requireAuth } from '../auth.ts'
import { login, logout, me, register } from '../controllers/auth.controller.ts'

export const authRouter = Router()

authRouter.post('/register', register)
authRouter.post('/login', login)
authRouter.post('/logout', logout)
authRouter.get('/me', requireAuth, me)