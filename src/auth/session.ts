import { isAxiosError } from 'axios'
import { apiRefresh, apiSignIn, apiSignOut } from '@/services/AuthService'
import { signedOut, useSessionUser } from '@/store/authStore'
import type { AuthResult, SignInCredential } from '@/@types/auth'

// Reusing a rotated refresh token revokes every session for that account.
// Serialize cookie changes across tabs and share a single refresh within a tab.
async function withAccountLock<T>(action: () => Promise<T>): Promise<T> {
    return navigator.locks
        ? await navigator.locks.request('school-account', action)
        : action()
}

const channel =
    typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel('school-account')
        : null
let generation = 0
let refreshing: Promise<void> | undefined
// Only a logout intent survives a disconnect. Never persist tokens or roles.
const pendingLogout = 'school.logoutPending'

function markLogout(pending: boolean) {
    try {
        if (pending) window.localStorage?.setItem(pendingLogout, '1')
        else window.localStorage?.removeItem(pendingLogout)
    } catch {
        // Storage restrictions must not prevent the server logout request.
    }
}

async function revokeSession() {
    await apiSignOut()
    markLogout(false)
}

function clearSession() {
    generation++
    useSessionUser.setState(signedOut)
}

if (channel) {
    channel.onmessage = clearSession
}

export function refreshSession(): Promise<void> {
    if (refreshing) return refreshing

    const current = generation
    const userId = useSessionUser.getState().user.userId
    refreshing = withAccountLock(async () => {
        if (generation !== current) return
        if (window.localStorage?.getItem(pendingLogout)) {
            clearSession()
            await revokeSession()
            return
        }
        const session = await apiRefresh()
        if (generation !== current) return
        if (!session || (userId && session.user.userId !== userId)) {
            clearSession()
            return
        }
        useSessionUser.setState(session)
    })
        .catch(() => {
            if (generation === current) clearSession()
        })
        .finally(() => {
            refreshing = undefined
        })
    return refreshing
}

export async function signIn(credentials: SignInCredential): AuthResult {
    const current = ++generation
    try {
        const session = await withAccountLock(() => apiSignIn(credentials))
        if (generation !== current) throw new Error('Session changed')
        markLogout(false)
        useSessionUser.setState(session)
        channel?.postMessage('changed')
        return { status: 'success', message: '' }
    } catch (error) {
        const status = isAxiosError(error) && error.response?.status
        const invalid = status === 400 || status === 401 || status === 403
        return {
            status: 'failed',
            message: invalid
                ? 'نام کاربری یا رمز عبور درست نیست یا حساب شما غیرفعال است.'
                : 'ورود انجام نشد. اتصال به سرور را بررسی و دوباره تلاش کنید.',
        }
    }
}

export async function signOut() {
    clearSession()
    channel?.postMessage('changed')
    markLogout(true)
    // If the request fails, retry logout before restoring any session.
    await withAccountLock(revokeSession).catch(() => undefined)
}
