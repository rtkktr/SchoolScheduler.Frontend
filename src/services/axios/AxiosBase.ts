import axios from 'axios'
import appConfig from '@/configs/app.config'
import { refreshSession, signOut } from '@/auth/session'
import { useSessionUser } from '@/store/authStore'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'

type SessionRequest = InternalAxiosRequestConfig & {
    retried?: boolean
    userId?: string
}

const AxiosBase = axios.create({
    timeout: 60000,
    baseURL: appConfig.apiPrefix,
})

AxiosBase.interceptors.request.use(async (config: SessionRequest) => {
    const target = new URL(AxiosBase.getUri(config), window.location.origin)
    if (
        target.origin !== window.location.origin ||
        !target.pathname.startsWith(appConfig.apiPrefix + '/')
    ) {
        throw new Error('Expected a local API endpoint')
    }

    const session = useSessionUser.getState()
    if (session.accessToken && session.expiresAt <= Date.now()) {
        await refreshSession()
    }
    const { accessToken, user } = useSessionUser.getState()
    if (!accessToken || user.userId !== session.user.userId) {
        throw new Error('Session expired')
    }

    config.userId = user.userId
    config.headers.set('Authorization', `Bearer ${accessToken}`)
    return config
})

AxiosBase.interceptors.response.use(undefined, async (error: AxiosError) => {
    const config: SessionRequest | undefined = error.config
    const { accessToken, user } = useSessionUser.getState()
    if (
        error.response?.status !== 401 ||
        !config ||
        !accessToken ||
        config.userId !== user.userId
    ) {
        throw error
    }

    // A concurrent request may have already refreshed the failed token.
    const current =
        config.headers.get('Authorization') === `Bearer ${accessToken}`
    if (config.retried) {
        if (current) await signOut()
        throw error
    }
    if (current) await refreshSession()

    if (useSessionUser.getState().user.userId !== config.userId) throw error
    config.retried = true
    return AxiosBase.request(config)
})

export default AxiosBase
