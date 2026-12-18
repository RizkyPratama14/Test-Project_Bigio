import { Link, redirect } from 'react-router'
import { api } from '../../../shared/api'
import { CommentSection } from '../../comments/components/comment-section'
import type { Comment } from '../../comments/types'
import type { User } from '../../users/types'
import { EditTicketForm } from '../components/edit-ticket-form'
import type { Ticket } from '../types'
import type { Route } from './+types/ticket-detail'

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  try {
    const [currentUser, ticket, comments, users] = await Promise.all([
      api<User>('/auth/me'),
      api<Ticket>(`/tickets/${params.id}`),
      api<Comment[]>(`/tickets/${params.id}/comments`),
      api<User[]>('/users'),
    ])
    return { currentUser, ticket, comments, users }
  } catch {
    throw redirect('/login')
  }
}

export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const { intent, ...data } = await request.json()

  try {
    if (intent === 'update') {
      const ticket = await api<Ticket>(`/tickets/${params.id}`, 'PUT', data.ticket)
      return { ticket, error: null }
    }
    await api(`/tickets/${params.id}/comments`, 'POST', data)
    return { ticket: null, error: null }
  } catch (error) {
    return { ticket: null, error: (error as Error).message }
  }
}



function formatDateWib(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return isoDate
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(date)
}

export default function TicketDetail({ loaderData }: Route.ComponentProps) {
  const { currentUser, ticket, comments, users } = loaderData
  return (
    <div className='mx-auto max-w-2xl'>
      <Link to='/'>← Kembali ke papan</Link>
      <p className='meta'>
        Tiket #{ticket.id} · Dibuat {formatDateWib(ticket.createdAt)} · Diperbarui {formatDateWib(ticket.updatedAt)}
      </p>

      <EditTicketForm key={ticket.id} initialTicket={ticket} users={users} />

      <CommentSection ticketId={ticket.id} comments={comments} users={users} currentUser={currentUser} />
    </div>
  )
}
