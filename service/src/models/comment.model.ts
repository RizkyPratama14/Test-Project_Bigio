import type { Comment } from '../types.ts'
import { nextId, readDb, writeDb } from './db.ts'

export const findComments = (ticketId: number) => readDb().comments.filter((c) => c.ticketId === ticketId)

export function createComment(data: Pick<Comment, 'ticketId' | 'authorId' | 'body'>): Comment {
  const db = readDb()
  const comment: Comment = { id: nextId(db.comments), ...data, createdAt: new Date().toISOString() }
  db.comments.push(comment)
  writeDb(db)
  return comment
}
