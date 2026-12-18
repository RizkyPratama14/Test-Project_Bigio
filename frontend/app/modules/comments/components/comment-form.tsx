import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useFetcher } from 'react-router'
import type { clientAction } from '../../tickets/pages/ticket-detail'
import type { User } from '../../users/types'

export function CommentForm({ currentUser }: { currentUser: User }) {
  const fetcher = useFetcher<typeof clientAction>()
  const textRef = useRef<HTMLTextAreaElement>(null)
  const [body, setBody] = useState('')

  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data && !fetcher.data.error) setBody('')
  }, [fetcher.state, fetcher.data])

  function send(event: FormEvent) {
    event.preventDefault()
    if (!body.trim()) return textRef.current?.focus()
    fetcher.submit({ intent: 'comment', body }, { method: 'post', encType: 'application/json' })
  }

  return (
    <form className='grid gap-3' onSubmit={send}>
      <p className='meta m-0'>
        Penulis: <strong>{currentUser.name}</strong>
      </p>
      <label>
        Komentar
        <textarea ref={textRef} rows={3} required value={body} onChange={(e) => setBody(e.target.value)} />
      </label>
      <button disabled={fetcher.state !== 'idle'}>Kirim komentar</button>
      {fetcher.data?.error && <p role='alert'>{fetcher.data.error}</p>}
    </form>
  )
}