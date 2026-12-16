import { writeDb } from './models/db.ts'
import { createSeed } from './seed-data.ts'

writeDb(createSeed())
console.log('Data contoh berhasil dibuat ulang.')
