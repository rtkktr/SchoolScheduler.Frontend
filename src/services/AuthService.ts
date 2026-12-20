import axios from 'axios'
import { z } from 'zod'
import appConfig from '@/configs/app.config'
import endpointConfig from '@/configs/endpoint.config'
import { ADMIN, MANAGER } from '@/constants/roles.constant'
import type {
    SignInCredential,
    ForgotPassword,
    ResetPassword,
} from '@/@types/auth'
import type { Session } from '@/store/authStore'

// Account calls must never enter the bearer retry interceptor.
const account = axios.create({
    baseURL: appConfig.apiPrefix,
    headers: { 'X-School-Request': '1' },
    timeout: 20000,
})

const claimsSchema = z.object({
    user_id: z.string().min(1),
    username: z.string().min(1),
    role: z.enum([ADMIN, MANAGER]),
    exp: z.number().positive(),
})

const sessionSchema = z.object({
    result: z.literal('Success'),
    data: z.strictObject({
        accessToken: z.jwt(),
        accessTokenExpiresAt: z.string().datetime(),
    }),
})

function readSession(data: unknown): Session {
    const { accessToken, accessTokenExpiresAt } = sessionSchema.parse(data).data
    // Claims drive the UI only. The API validates the JWT and enforces roles.
    const payload = accessToken
        .split('.')[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(payload), (c) => c.charCodeAt(0))
    const { user_id, username, role, exp } = claimsSchema.parse(
        JSON.parse(new TextDecoder().decode(bytes)),
    )
    const expiresAt = Math.min(exp * 1000, Date.parse(accessTokenExpiresAt))
    if (expiresAt <= Date.now()) throw new Error('Expired access token')

    return {
        accessToken,
        expiresAt,
        user: { userId: user_id, userName: username, role, authority: [role] },
    }
}

export async function apiSignIn(credentials: SignInCredential) {
    const response = await account.post(endpointConfig.signIn, credentials)
    return readSession(response.data)
}

export async function apiRefresh() {
    const response = await account.post(endpointConfig.refresh)
    return response.status === 204 ? null : readSession(response.data)
}

export async function apiSignOut() {
    await account.post(endpointConfig.signOut)
}

export async function apiForgotPassword<T>(data: ForgotPassword) {
    return (await account.post<T>(endpointConfig.forgotPassword, data)).data
}

export async function apiResetPassword<T>(data: ResetPassword) {
    return (await account.post<T>(endpointConfig.resetPassword, data)).data
}
