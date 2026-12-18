import { hashPassword, toPublicUser } from '../auth.ts'
import type { PublicUser, User } from '../types.ts'
import { nextId, readDb, writeDb } from './db.ts'

export const findAllUsers = (): PublicUser[] => readDb().users.map(toPublicUser)
export const findUserById = (id: number): User | undefined => readDb().users.find((u) => u.id === id)
export const findUserByEmail = (email: string): User | undefined =>
    readDb().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
export const userExists = (id: number) => readDb().users.some((u) => u.id === id)

export function createUser(data: { name: string; email: string; password: string }): User {
    const db = readDb()
    const user: User = {
        id: nextId(db.users),
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        passwordHash: hashPassword(data.password),
    }
    db.users.push(user)
    writeDb(db)
    return user
}