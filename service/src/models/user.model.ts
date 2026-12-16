import { readDb } from './db.ts'

export const findAllUsers = () => readDb().users

export const userExists = (id: number) => readDb().users.some((u) => u.id === id)
