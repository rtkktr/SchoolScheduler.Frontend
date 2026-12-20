/* global fetch */
import assert from 'node:assert/strict'
import { env } from 'node:process'
import { test } from 'node:test'

// Use a dedicated test user. This exercises the real proxy, .NET and database.
const username = env.AUTH_TEST_USERNAME
const password = env.AUTH_TEST_PASSWORD
const origin = new URL(env.AUTH_TEST_ORIGIN || 'http://localhost:4173')

test(
    'the API rotates the refresh cookie and clears it on logout',
    {
        skip: !username || !password,
    },
    async () => {
        assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname))
        let cookie = ''
        async function post(action, from = origin.origin) {
            return fetch(new URL('/api/Account/' + action, origin), {
                method: 'POST',
                redirect: 'error',
                headers: {
                    Origin: from,
                    'X-School-Request': '1',
                    'Content-Type': 'application/json',
                    Cookie: cookie,
                },
                body:
                    action === 'Login'
                        ? JSON.stringify({ username, password })
                        : undefined,
            })
        }

        assert.equal((await post('Refresh')).status, 204)
        assert.equal(
            (await post('Refresh', 'https://other.invalid')).status,
            403,
        )
        try {
            for (const action of ['Login', 'Refresh']) {
                const response = await post(action)
                assert.equal(response.status, 200)
                const header = response.headers.get('set-cookie') || ''
                const next = header.split(';')[0]
                assert.ok(next.startsWith('school_refresh=') && next !== cookie)
                cookie = next
                for (const flag of [
                    'httponly',
                    'secure',
                    'samesite=strict',
                    'path=/api/account',
                ]) {
                    assert.ok(
                        header.toLowerCase().split('; ').includes(flag),
                        flag,
                    )
                }
                assert.match(
                    response.headers.get('cache-control') || '',
                    /no-store/,
                )
                const { result, data } = await response.json()
                assert.equal(result, 'Success')
                assert.deepEqual(Object.keys(data).sort(), [
                    'accessToken',
                    'accessTokenExpiresAt',
                ])
            }
        } finally {
            if (cookie) {
                const response = await post('Logout')
                assert.equal(response.status, 204)
                assert.ok(
                    response.headers
                        .get('set-cookie')
                        ?.startsWith('school_refresh=;'),
                )
            }
        }
    },
)
