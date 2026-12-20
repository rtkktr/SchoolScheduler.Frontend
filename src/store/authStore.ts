import { create } from 'zustand'
import type { User } from '@/@types/auth'

export type Session = {
    accessToken: string
    expiresAt: number
    user: User
}

export const signedOut: Session = {
    accessToken: '',
    expiresAt: 0,
    user: { authority: [] },
}

// Keep the access token and role in memory. Reloads restore them via Refresh.
export const useSessionUser = create<Session>()(() => signedOut)
