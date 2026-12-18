import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'

const dir = mkdtempSync(join(tmpdir(), 'tiket-'))
process.env.DB_FILE = join(dir, 'db.json')

let baseUrl: string
let close: () => void
let token: string

before(async () => {
  const { app } = await import('../src/app.ts')
  const server = app.listen(0)
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`
  close = () => server.close()

  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'andi@contoh.test', password: 'password123' }),
  })
  const data = (await loginRes.json()) as { token: string }
  token = data.token
})

after(() => {
  close()
  rmSync(dir, { recursive: true, force: true })
})

const post = (path: string, body: object) =>
  fetch(baseUrl + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })

test('GET /tickets mengembalikan data seed', async () => {
  const res = await fetch(`${baseUrl}/tickets`, {
    headers: { authorization: `Bearer ${token}` },
  })
  assert.equal(res.status, 200)
  assert.equal(((await res.json()) as unknown[]).length, 15)
})

test('POST /tickets membuat tiket berstatus New', async () => {
  const res = await post('/tickets', { title: 'Keyboard rusak', description: '', priority: 'Medium' })
  assert.equal(res.status, 201)
  const ticket = (await res.json()) as { status: string; title: string }
  assert.equal(ticket.status, 'New')
  assert.equal(ticket.title, 'Keyboard rusak')
})

test('POST /tickets/:id/comments menolak komentar kosong', async () => {
  const res = await post('/tickets/1/comments', { authorId: 1, body: '   ' })
  assert.equal(res.status, 400)
})

test('PUT /tickets/:id tanpa status tidak menimpa status tiket yang sudah berubah', async () => {
  const moveRes = await fetch(`${baseUrl}/tickets/1/status`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ status: 'Done' }),
  })
  assert.equal(moveRes.status, 200)

  const putRes = await fetch(`${baseUrl}/tickets/1`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({
      title: 'Printer lantai 2 diperbarui',
      description: 'Sudah dicek teknisi.',
      priority: 'High',
      assigneeId: 1,
    }),
  })
  test('GET /tickets menolak akses tanpa login (401)', async () => {
    const res = await fetch(`${baseUrl}/tickets`)
    assert.equal(res.status, 401)
  })
  assert.equal(putRes.status, 200)
  const updated = (await putRes.json()) as { status: string; title: string }
  assert.equal(updated.status, 'Done')
  assert.equal(updated.title, 'Printer lantai 2 diperbarui')
})
