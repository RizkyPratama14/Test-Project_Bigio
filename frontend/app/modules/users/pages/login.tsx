import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../../../shared/api'

export default function LoginPage() {
    const navigate = useNavigate()
    const [mode, setMode] = useState<'login' | 'register'>('login')
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    async function submit(e: FormEvent) {
        e.preventDefault()
        setError(null)
        setLoading(true)
        try {
            const path = mode === 'login' ? '/auth/login' : '/auth/register'
            const body = mode === 'login' ? { email, password } : { name, email, password }
            await api(path, 'POST', body)
            navigate('/')
        } catch (err) {
            setError((err as Error).message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='mx-auto max-w-sm panel'>
            <h1>{mode === 'login' ? 'Masuk' : 'Daftar Akun'}</h1>
            <form className='grid gap-3' onSubmit={submit}>
                {mode === 'register' && (
                    <label>
                        Nama
                        <input required value={name} onChange={(e) => setName(e.target.value)} />
                    </label>
                )}
                <label>
                    Email
                    <input type='email' required value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label>
                    Password
                    <input type='password' required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>
                {error && <p role='alert'>{error}</p>}
                <button disabled={loading}>{mode === 'login' ? 'Masuk' : 'Daftar'}</button>
            </form>
            <button type='button' className='btn-secondary mt-3 w-full' onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
                {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
            </button>
        </div>
    )
}