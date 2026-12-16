import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createSeed } from '../seed-data.ts'
import type { Database } from '../types.ts'

const DB_FILE = process.env.DB_FILE ?? fileURLToPath(new URL('../../data/db.json', import.meta.url))

export function writeDb(db: Database): void {
  mkdirSync(dirname(DB_FILE), { recursive: true })
  writeFileSync(DB_FILE, JSON.stringify(db, null, 2))
}

export function readDb(): Database {
  if (!existsSync(DB_FILE)) writeDb(createSeed())
  return JSON.parse(readFileSync(DB_FILE, 'utf8'))
}

export function nextId(items: { id: number }[]): number {
  return Math.max(0, ...items.map((item) => item.id)) + 1
}
