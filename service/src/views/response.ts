import type { Response } from 'express'

export const ok = (res: Response, data: unknown) => res.json(data)
export const created = (res: Response, data: unknown) => res.status(201).json(data)
export const noContent = (res: Response) => res.status(204).end()
export const badRequest = (res: Response, message: string) => res.status(400).json({ message })
export const notFound = (res: Response) => res.status(404).json({ message: 'Tiket tidak ditemukan' })
export const failure = (res: Response, status: number, message: string) => res.status(status).json({ message })
