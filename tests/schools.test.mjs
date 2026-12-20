/* global globalThis */
import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import MockAdapter from 'axios-mock-adapter'

const vite = await createServer({
    configFile: false,
    envFile: false,
    resolve: { alias: { '@': resolve('src') } },
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, ws: false, watch: null },
})
const { default: api } = await vite.ssrLoadModule(
    '/src/services/axios/AxiosBase.ts',
)
const { getSchools, getSchool, schoolError } = await vite.ssrLoadModule(
    '/src/services/SchoolService.ts',
)
const { schemaFor, submitSchool } = await vite.ssrLoadModule(
    '/src/views/admin/schools/schoolFormModel.ts',
)
const { useSessionUser } = await vite.ssrLoadModule('/src/store/authStore.ts')
const mock = new MockAdapter(api, { onNoMatch: 'throwException' })
globalThis.window = { location: { origin: 'https://school.example' } }
useSessionUser.setState({
    accessToken: 'admin-session',
    expiresAt: Date.now() + 60000,
    user: { userId: 'admin', authority: ['Admin'] },
})
beforeEach(() => mock.reset())
after(async () => {
    mock.restore()
    delete globalThis.window
    await vite.close()
})

const schoolId = '01a29349-83e6-7911-aabb-0052281de4a8'
const managerId = '01a29349-83e6-7911-aabb-0052281de4a9'
const school = {
    id: schoolId,
    name: 'امید',
    level: 2,
    isActive: false,
    managerUsername: 'manager',
}
const values = {
    name: ' امید ',
    level: '2',
    managerUsername: ' manager ',
    password: ' test ',
    confirmation: ' test ',
}
const success = (data) => ({ result: 'Success', data })

test('school filters and paging use the authenticated API and preserve false', async () => {
    const params = {
        search: 'امید',
        level: 2,
        isActive: false,
        page: 2,
        pageSize: 10,
    }
    const page = { items: [school], totalCount: 11, page: 2, pageSize: 10 }
    const details = {
        ...school,
        managerId,
        managerIsActive: true,
        createDate: '2026-01-01T00:00:00Z',
        updateDate: null,
    }
    mock.onGet('/AdminSchools/GetSchools', { params }).reply(200, success(page))
    mock.onGet('/AdminSchools/GetById/' + schoolId).reply(200, success(details))
    assert.deepEqual(await getSchools(params), page)
    assert.equal(
        mock.history.get[0].headers.Authorization,
        'Bearer admin-session',
    )
    assert.deepEqual(await getSchool(schoolId), details)
})

test('creation validates required fields, username length and password confirmation', () => {
    const schema = schemaFor('Create')
    for (const invalid of [
        { name: ' ' },
        { level: '3' },
        { managerUsername: ' ' },
        { managerUsername: 'a'.repeat(31) },
        { password: ' ', confirmation: ' ' },
        { confirmation: 'different' },
    ]) {
        assert.equal(schema.safeParse({ ...values, ...invalid }).success, false)
    }
})

test('each school and manager command sends only its own fields', async () => {
    const fields = { name: school.name, level: school.level }
    const manager = {
        managerUsername: school.managerUsername,
        managerPassword: values.password,
    }
    mock.onPost('/AdminSchools/Create', { ...fields, ...manager }).reply(
        200,
        success(schoolId),
    )
    assert.equal(
        await submitSchool('Create', schemaFor('Create').parse(values)),
        schoolId,
    )
    const changes = {
        Update: fields,
        ReplaceManager: manager,
        ChangeManagerUsername: { managerUsername: school.managerUsername },
        ResetManagerPassword: { newPassword: values.password },
        Deactivate: {},
        Reactivate: {},
        DeactivateManager: {},
        ReactivateManager: {},
    }
    for (const [action, payload] of Object.entries(changes)) {
        const response = action === 'ReplaceManager' ? managerId : true
        mock.onPut('/AdminSchools/' + action, { schoolId, ...payload }).reply(
            200,
            success(response),
        )
        assert.equal(
            await submitSchool(action, schemaFor(action).parse(values), school),
            response,
        )
    }
})

test('a username conflict keeps the server error actionable in Persian', async () => {
    mock.onPost('/AdminSchools/Create').reply(400, {
        result: 'Error_DuplicateUsername',
    })
    await assert.rejects(
        submitSchool('Create', schemaFor('Create').parse(values)),
        (error) => schoolError(error).includes('نام کاربری'),
    )
})
