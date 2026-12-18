import type { Request, Response } from 'express'
import { signToken, toPublicUser, verifyPassword, type AuthRequest } from '../auth.ts'
import { createUser, findUserByEmail } from '../models/user.model.ts'
import { isText } from '../validation.ts'
import { badRequest, created, failure, noContent, ok } from '../views/response.ts'

const COOKIE_OPTS = { httpOnly: true, sameSite: 'lax' as const, path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 }

export function register(req: Request, res: Response) {
    const { name, email, password } = req.body ?? {}
    if (!isText(name)) return badRequest(res, 'Nama wajib diisi')
    if (!isText(email) || !email.includes('@')) return badRequest(res, 'Email tidak valid')
    if (typeof password !== 'string' || password.length < 6) return badRequest(res, 'Password minimal 6 karakter')
    if (findUserByEmail(email)) return failure(res, 409, 'Email sudah terdaftar')

    const user = createUser({ name, email, password })
    const token = signToken(user.id)
    res.cookie('token', token, COOKIE_OPTS)
    created(res, { user: toPublicUser(user), token })
}

export function login(req: Request, res: Response) {
    const { email, password } = req.body ?? {}
    if (!isText(email) || typeof password !== 'string') return badRequest(res, 'Email dan password wajib diisi')

    const user = findUserByEmail(email)
    if (!user || !verifyPassword(password, user.passwordHash)) {
        return failure(res, 401, 'Email atau password salah')
    }

    const token = signToken(user.id)
    res.cookie('token', token, COOKIE_OPTS)
    ok(res, { user: toPublicUser(user), token })
}

export function logout(_req: Request, res: Response) {
    res.clearCookie('token', { path: '/' })
    noContent(res)
}

export function me(req: AuthRequest, res: Response) {
    ok(res, req.user)
}