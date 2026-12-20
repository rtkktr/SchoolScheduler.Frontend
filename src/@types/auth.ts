import type { Role } from '@/constants/roles.constant'

export type SignInCredential = {
    username: string
    password: string
}

export type User = {
    userId?: string
    userName?: string
    role?: Role
    authority: Role[]
}

export type AuthResult = Promise<{
    status: 'success' | 'failed'
    message: string
}>

export type ForgotPassword = {
    email: string
}

export type ResetPassword = {
    password: string
}
