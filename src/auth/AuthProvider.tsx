import { useEffect, useState } from 'react'
import AuthContext from './AuthContext'
import { refreshSession, signIn, signOut } from './session'
import { useSessionUser } from '@/store/authStore'
import Loading from '@/components/shared/Loading'
import type { ReactNode } from 'react'

function AuthProvider({ children }: { children: ReactNode }) {
    const [ready, setReady] = useState(false)
    const { user, accessToken, expiresAt } = useSessionUser()

    useEffect(() => {
        void refreshSession().then(() => setReady(true))
    }, [])

    useEffect(() => {
        if (!accessToken) return
        const remaining = expiresAt - Date.now()
        const delay = remaining - Math.min(30000, remaining / 5)
        const timer = window.setTimeout(refreshSession, Math.max(delay, 1000))
        return () => window.clearTimeout(timer)
    }, [accessToken, expiresAt])

    if (!ready) return <Loading loading className="h-screen" />

    return (
        <AuthContext.Provider
            value={{
                authenticated: Boolean(accessToken && user.role),
                user,
                signIn,
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider
