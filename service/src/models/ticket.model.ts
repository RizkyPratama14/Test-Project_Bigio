import type { Ticket } from '../types.ts'
import { nextId, readDb, writeDb } from './db.ts'

type NewTicket = Pick<Ticket, 'title' | 'description' | 'priority' | 'assigneeId'>
type TicketChanges = Partial<Pick<Ticket, 'title' | 'description' | 'status' | 'priority' | 'assigneeId'>>

export const findAllTickets = () => readDb().tickets

export const findTicket = (id: number) => readDb().tickets.find((t) => t.id === id)

export function createTicket(data: NewTicket): Ticket {
  const db = readDb()
  const now = new Date().toISOString()
  const ticket: Ticket = { id: nextId(db.tickets), ...data, status: 'New', createdAt: now, updatedAt: now }
  db.tickets.push(ticket)
  writeDb(db)
  return ticket
}

export function updateTicket(id: number, changes: TicketChanges): Ticket | undefined {
  const db = readDb()
  const ticket = db.tickets.find((t) => t.id === id)
  if (!ticket) return undefined
  Object.assign(ticket, changes, { updatedAt: new Date().toISOString() })
  writeDb(db)
  return ticket
}

export function deleteTicket(id: number): boolean {
  const db = readDb()
  const index = db.tickets.findIndex((t) => t.id === id)
  if (index === -1) return false
  db.tickets.splice(index, 1)
  db.comments = db.comments.filter((c) => c.ticketId !== id)
  writeDb(db)
  return true
}

export function findLeastLoadedUserId(): number | null {
  const db = readDb()
  if (db.users.length === 0) return null

  const counts = new Map<number, number>(db.users.map((u) => [u.id, 0]))
  for (const t of db.tickets) {
    if (t.status !== 'Done' && t.assigneeId !== null && counts.has(t.assigneeId)) {
      counts.set(t.assigneeId, counts.get(t.assigneeId)! + 1)
    }
  }

  return [...counts.entries()].sort((a, b) => a[1] - b[1])[0][0]
}

export function rebalanceTickets(): Ticket[] {
  const db = readDb()
  if (db.users.length === 0) return db.tickets

  const active = db.tickets.filter((t) => t.status !== 'Done')
  const targetMin = Math.floor(active.length / db.users.length)
  const counts = new Map<number, number>(db.users.map((u) => [u.id, 0]))
  const pool: Ticket[] = []

  // Pertahankan maksimal targetMin tiket aktif per user, sisanya masuk pool
  for (const t of active) {
    if (t.assigneeId !== null && counts.has(t.assigneeId) && counts.get(t.assigneeId)! < targetMin) {
      counts.set(t.assigneeId, counts.get(t.assigneeId)! + 1)
    } else {
      pool.push(t)
    }
  }

  // Distribusikan sisa tiket ke user dengan beban paling sedikit (selisih maksimal 1)
  const now = new Date().toISOString()
  for (const t of pool) {
    const nextUserId = [...counts.entries()].sort((a, b) => a[1] - b[1])[0][0]
    if (t.assigneeId !== nextUserId) {
      t.assigneeId = nextUserId
      t.updatedAt = now
    }
    counts.set(nextUserId, counts.get(nextUserId)! + 1)
  }

  writeDb(db)
  return db.tickets
}