import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import { findUserById } from './models/user.model.ts'
import type { PublicUser, User } from './types.ts'
import { failure } from './views/response.ts'

const SECRET = process.env.AUTH_SECRET ?? 'dev-secret-ganti-di-production'

export function hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex')
    const derived = scryptSync(password, salt, 64).toString('hex')
    return `${salt}:${derived}`
}

export function verifyPassword(password: string, stored: string): boolean {
    const [salt, key] = stored.split(':')
    if (!salt || !key) return false
    const derived = scryptSync(password, salt, 64)
    return timingSafeEqual(derived, Buffer.from(key, 'hex'))
}

export function signToken(userId: number): string {
    const payload = Buffer.from(JSON.stringify({ sub: userId, iat: Date.now() })).toString('base64url')
    const sig = createHmac('sha256', SECRET).update(payload).digest('base64url')
    return `${payload}.${sig}`
}

export function verifyToken(token: string): number | null {
    const [payload, sig] = token.split('.')
    if (!payload || !sig) return null
    const expected = createHmac('sha256', SECRET).update(payload).digest('base64url')
    if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
    try {
        const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { sub?: number }
        return typeof data.sub === 'number' ? data.sub : null
    } catch {
        return null
    }
}

export function toPublicUser({ passwordHash: _, ...user }: User): PublicUser {
    return user
}

function extractToken(req: Request): string | null {
    const auth = req.headers.authorization
    if (auth?.startsWith('Bearer ')) return auth.slice(7)
    const cookieHeader = req.headers.cookie ?? ''
    for (const part of cookieHeader.split(';')) {
        const [k, ...v] = part.trim().split('=')
        if (k === 'token') return decodeURIComponent(v.join('='))
    }
    return null
}

export type AuthRequest<P = Record<string, string>> = Request<P> & { user?: PublicUser }

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
    const token = extractToken(req)
    const userId = token ? verifyToken(token) : null
    const user = userId ? findUserById(userId) : undefined
    if (!user) return failure(res, 401, 'Silakan login terlebih dahulu')
    req.user = toPublicUser(user)
    next()
}