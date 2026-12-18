import { useEffect, useRef, useState } from 'react'
import { useFetcher } from 'react-router'
import type { User } from '../../users/types'
import type { clientAction } from '../pages/board'
import { PRIORITIES } from '../types'

export function NewTicketForm({ users }: { users: User[] }) {
  const fetcher = useFetcher<typeof clientAction>()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const [showError, setShowError] = useState(false)

  // Tutup popup setelah tiket berhasil dibuat. Form dikosongkan saat popup ditutup.
  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data) {
      if (!fetcher.data.error) {
        setShowError(false)
        dialogRef.current?.close()
      } else {
        setShowError(true)
      }
    }
  }, [fetcher.state, fetcher.data])

  return (
    <>
      <button type='button' className='mb-4' onClick={() => dialogRef.current?.showModal()}>
        Buat tiket baru
      </button>
      <dialog
        className='m-auto w-[min(480px,calc(100%-32px))] rounded-lg border border-gray-200 p-4 text-inherit backdrop:bg-black/40'
        ref={dialogRef}
        aria-labelledby='new-ticket-title'
        onClose={() => {
          formRef.current?.reset()
          setShowError(false)
        }}
      >
        <fetcher.Form method='post' ref={formRef} className='grid gap-3'>
          <h2 id='new-ticket-title'>Buat tiket baru</h2>
          <input type='hidden' name='intent' value='create' />
          <label>
            Judul
            <input name='title' required pattern='.*\S.*' />
          </label>
          <label>
            Deskripsi
            <textarea name='description' rows={3} />
          </label>
          <label>
            Priority
            <select name='priority' defaultValue='Medium'>
              {PRIORITIES.map((priority) => (
                <option key={priority}>{priority}</option>
              ))}
            </select>
          </label>
          <label>
            Assignee
            <select name='assigneeId'>
              <option value=''>Belum ditentukan</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
          <div className='flex justify-end gap-2'>
            <button type='button' className='btn-secondary' onClick={() => dialogRef.current?.close()}>
              Batal
            </button>
            <button disabled={fetcher.state !== 'idle'}>Buat tiket</button>
          </div>
          {showError && fetcher.data?.error && <p role='alert'>{fetcher.data.error}</p>}
        </fetcher.Form>
      </dialog>
    </>
  )
}
