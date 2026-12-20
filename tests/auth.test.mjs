/* global globalThis */
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { after, beforeEach, test } from 'node:test'
import { resolve } from 'node:path'
import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createServer } from 'vite'

const mock = new MockAdapter(axios, { onNoMatch: 'throwException' })
const vite = await createServer({
    configFile: false,
    envFile: false,
    resolve: { alias: { '@': resolve('src') } },
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, ws: false, watch: null },
})

const { signIn, signOut, refreshSession } = await vite.ssrLoadModule(
    '/src/auth/session.ts',
)
const { useSessionUser, signedOut } = await vite.ssrLoadModule(
    '/src/store/authStore.ts',
)
const { default: api } = await vite.ssrLoadModule(
    '/src/services/axios/AxiosBase.ts',
)
const { default: hasAuthority } = await vite.ssrLoadModule(
    '/src/utils/hooks/useAuthority.ts',
)

const credentials = { username: 'test', password: 'example' }
const origin = 'https://school.example'
const storage = new Map()
globalThis.window = {
    location: { origin },
    localStorage: {
        getItem: (key) => storage.get(key),
        setItem: (key, value) => storage.set(key, value),
        removeItem: (key) => storage.delete(key),
    },
}

function session(role, id = 1) {
    const exp = Math.floor(Date.now() / 1000) + 600
    const encode = (value) =>
        Buffer.from(JSON.stringify(value)).toString('base64url')
    const header = encode({ alg: 'HS256', typ: 'JWT' })
    const payload = encode({
        exp,
        user_id: 'test-id',
        username: 'مدیر',
        role,
        jti: id,
    })
    return {
        result: 'Success',
        data: {
            accessToken: `${header}.${payload}.example`,
            accessTokenExpiresAt: new Date(exp * 1000).toISOString(),
        },
    }
}

beforeEach(() => {
    mock.reset()
    storage.clear()
    useSessionUser.setState(signedOut)
})

after(async () => {
    mock.restore()
    delete globalThis.window
    await vite.close()
})

test('only known roles can sign in and open their own routes', async () => {
    for (const role of ['Admin', 'Manager', 'unknown']) {
        mock.onPost('/Account/Login', credentials).replyOnce(200, session(role))
        const login = await signIn(credentials)
        const { user } = useSessionUser.getState()
        assert.equal(login.status, role === 'unknown' ? 'failed' : 'success')
        assert.equal(
            hasAuthority(user.authority, ['Manager']),
            role === 'Manager',
        )
        assert.equal(hasAuthority(user.authority, ['Admin']), role === 'Admin')
        if (role !== 'unknown') assert.equal(user.userName, 'مدیر')
        useSessionUser.setState(signedOut)
    }
})

test('parallel 401s share one refresh and retry with the rotated access token', async () => {
    const old = session('Admin')
    const fresh = session('Admin', 2)
    mock.onPost('/Account/Login').reply(200, old)
    mock.onPost('/Account/Refresh').reply(200, fresh)
    mock.onGet('/schools').reply(({ headers }) =>
        headers.Authorization === 'Bearer ' + fresh.data.accessToken
            ? [200]
            : [401],
    )
    await signIn(credentials)
    await Promise.all([
        api.get('/schools'),
        api.get('/schools'),
        api.get('/schools'),
    ])
    assert.equal(mock.history.get.length, 6)
    assert.equal(
        mock.history.post.filter((r) => r.url === '/Account/Refresh').length,
        1,
    )
})

test('403 preserves the session, a second 401 ends it without a loop', async () => {
    mock.onPost('/Account/Login').reply(200, session('Manager'))
    mock.onPost('/Account/Refresh').reply(200, session('Manager', 2))
    mock.onPost('/Account/Logout').reply(204)
    mock.onGet('/schools').replyOnce(403).onGet('/schools').reply(401)
    await signIn(credentials)
    await assert.rejects(
        api.get('/schools'),
        (error) => error.response?.status === 403,
    )
    assert.equal(mock.history.post.length, 1)
    await assert.rejects(
        api.get('/schools'),
        (error) => error.response?.status === 401,
    )
    assert.equal(mock.history.get.length, 3)
    assert.equal(useSessionUser.getState().accessToken, '')
})

test('a late refresh cannot undo logout', async () => {
    const pending = Promise.withResolvers()
    mock.onPost('/Account/Refresh').reply(() => pending.promise)
    mock.onPost('/Account/Logout').reply(204)
    const restoring = refreshSession()
    const loggingOut = signOut()
    pending.resolve([200, session('Admin')])
    await Promise.all([restoring, loggingOut])
    assert.equal(useSessionUser.getState().accessToken, '')
})

test('a rejected refresh signs out without replaying the protected request', async () => {
    mock.onPost('/Account/Login').reply(200, session('Manager'))
    mock.onPost('/Account/Refresh').reply(400)
    mock.onGet('/schools').reply(401)
    await signIn(credentials)
    await assert.rejects(api.get('/schools'))
    assert.equal(mock.history.get.length, 1)
    assert.deepEqual(useSessionUser.getState(), signedOut)
})

test('a disconnect during logout cannot sign the user back in on reload', async () => {
    mock.onPost('/Account/Login').reply(200, session('Manager'))
    mock.onPost('/Account/Logout').networkErrorOnce()
    mock.onPost('/Account/Logout').reply(204)
    await signIn(credentials)
    assert.equal(storage.size, 0)
    await signOut()
    assert.deepEqual(useSessionUser.getState(), signedOut)
    await refreshSession()
    assert.deepEqual(
        mock.history.post.map((request) => request.url),
        ['/Account/Login', '/Account/Logout', '/Account/Logout'],
    )
    assert.equal(storage.size, 0)
})

test('account requests leave the refresh cookie to the browser', async () => {
    mock.onPost('/Account/Login', credentials).reply(200, session('Admin'))
    mock.onPost('/Account/Refresh').reply(204)
    mock.onPost('/Account/Logout').reply(204)
    await signIn(credentials)
    await refreshSession()
    assert.deepEqual(useSessionUser.getState(), signedOut)
    await signOut()

    const requests = mock.history.post
    assert.deepEqual(
        requests.map((r) => r.url),
        ['/Account/Login', '/Account/Refresh', '/Account/Logout'],
    )
    for (const request of requests) {
        assert.equal(request.headers['X-School-Request'], '1')
        assert.equal(request.headers.Authorization, undefined)
    }
    assert.equal(requests[1].data, undefined)
    assert.equal(requests[2].data, undefined)
})

test('login rejects an unexpected refresh token in JSON', async () => {
    const response = session('Admin')
    response.data.refreshToken = 'unexpected'
    mock.onPost('/Account/Login').reply(200, response)
    assert.equal((await signIn(credentials)).status, 'failed')
    assert.deepEqual(useSessionUser.getState(), signedOut)
})
