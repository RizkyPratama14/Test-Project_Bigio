import { useState, type KeyboardEvent } from 'react'
import { Form, redirect, useNavigate } from 'react-router'
import { api } from '../../../shared/api'
import type { User } from '../../users/types'
import { NewTicketForm } from '../components/new-ticket-form'
import { TicketCard } from '../components/ticket-card'
import { STATUSES, type Ticket } from '../types'
import type { Route } from './+types/board'


export async function clientLoader() {
  try {
    const [currentUser, tickets, users] = await Promise.all([
      api<User>('/auth/me'),
      api<Ticket[]>('/tickets'),
      api<User[]>('/users'),
    ])
    return { currentUser, tickets, users }
  } catch {
    throw redirect('/login')
  }
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const { intent, id, ...data } = Object.fromEntries(await request.formData())

  try {
    if (intent === 'create') await api('/tickets', 'POST', { ...data, assigneeId: data.assigneeId ? Number(data.assigneeId) : null })
    if (intent === 'status') await api(`/tickets/${id}/status`, 'PATCH', data)
    if (intent === 'delete') await api(`/tickets/${id}`, 'DELETE')
    if (intent === 'balance') await api('/tickets/balance', 'POST')
    return { error: null }
  } catch (error) {
    return { error: (error as Error).message }
  }
}

export default function Board({ loaderData }: Route.ComponentProps) {
  const { currentUser, tickets, users } = loaderData
  const navigate = useNavigate()
  const [assigneeFilter, setAssigneeFilter] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const visibleTickets = tickets.filter((t) => {
    if (assigneeFilter !== null && t.assigneeId !== assigneeFilter) return false
    const q = searchQuery.trim().toLowerCase()
    if (!q) return true
    const cleanId = q.startsWith('#') ? q.slice(1) : q
    return String(t.id) === cleanId || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
  })

  function handleSearchKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && visibleTickets.length === 1) {
      navigate(`/tickets/${visibleTickets[0].id}`)
    }
  }

  async function logout() {
    await api('/auth/logout', 'POST')
    navigate('/login')
  }

  return (
    <>
      <div className='mb-4 flex flex-wrap items-center justify-between gap-2'>
        <p className='meta m-0'>
          Login sebagai <strong>{currentUser.name}</strong> ({currentUser.email})
        </p>
        <div className='flex gap-2'>
          <button
            type='button'
            className='btn-secondary'
            onClick={() => setAssigneeFilter(assigneeFilter === currentUser.id ? null : currentUser.id)}
          >
            {assigneeFilter === currentUser.id ? 'Tampilkan semua' : 'Tiket saya'}
          </button>
          <button type='button' className='btn-secondary' onClick={logout}>
            Keluar
          </button>
        </div>
      </div>

      <NewTicketForm users={users} />
      <div className='mb-4 flex flex-wrap items-center gap-2'>
        {users.map((user) => {
          const activeCount = tickets.filter((t) => t.status !== 'Done' && t.assigneeId === user.id).length
          return (
            <span key={user.id} className='rounded bg-gray-100 px-2.5 py-1 text-sm'>
              {user.name}: <strong>{activeCount}</strong> aktif
            </span>
          )
        })}
        <Form method='post'>
          <input type='hidden' name='intent' value='balance' />
          <button type='submit' className='btn-secondary'>
            Seimbangkan beban
          </button>
        </Form>
      </div>

      <div className='mb-4 flex flex-wrap gap-4'>
        <label className='max-w-60'>
          Assignee
          <select value={assigneeFilter ?? ''} onChange={(e) => setAssigneeFilter(e.target.value ? Number(e.target.value) : null)}>
            <option value=''>Semua</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </label>

        <label className='max-w-72'>
          Cari tiket
          <input
            type='search'
            placeholder='Ketik #ID, judul, atau deskripsi...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
        </label>
      </div>

      <div className='grid grid-cols-[repeat(4,minmax(220px,1fr))] items-start gap-3 overflow-x-auto'>
        {STATUSES.map((status) => {
          const columnTickets = visibleTickets.filter((t) => t.status === status)
          return (
            <section key={status} className='rounded-lg bg-gray-200 p-2.5' aria-label={status}>
              <h2>
                {status} <span className='font-normal text-gray-500'>{columnTickets.length}</span>
              </h2>
              {columnTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} users={users} />
              ))}
            </section>
          )
        })}
      </div>
    </>
  )
}
