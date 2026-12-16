import { app } from './app.ts'
import { readDb } from './models/db.ts'

const PORT = 3001

readDb() // membuat data/db.json dari seed jika belum ada

app.listen(PORT, (error) => {
  if (error) throw error
  console.log(`Service berjalan di http://localhost:${PORT}`)
})
