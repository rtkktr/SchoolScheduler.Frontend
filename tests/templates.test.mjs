/* global globalThis */
import { File, Blob } from 'node:buffer'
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
const service = await vite.ssrLoadModule(
    '/src/services/AcademicTemplateService.ts',
)
const { formSchema, formValues, templateInput } = await vite.ssrLoadModule(
    '/src/views/admin/templates/formModel.ts',
)
const { queryFor } = await vite.ssrLoadModule(
    '/src/views/admin/templates/templates.ts',
)
const { describeError } = await vite.ssrLoadModule(
    '/src/views/admin/templates/errors.ts',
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

const base = '/AdminAcademicSetupTemplates/'
const id = '01a29349-83e6-7911-aabb-0052281de4a8'
const groupId = '01a29349-83e6-7911-aabb-0052281de4a9'
const subjectId = '01a29349-83e6-7911-aabb-0052281de4aa'
const plan = {
    gradeTemplateId: id,
    academicTrackTemplateId: null,
    subjectTemplateId: subjectId,
    weeklyPeriods: 4,
}
const group = {
    teachingGroupTemplateId: groupId,
    teachingGroupTemplateTitle: 'علوم',
}
const success = (data) => ({ result: 'Success', data })

for (const [kind, resource, idField, fields, extra] of [
    [
        'grades',
        'GradeTemplate',
        'gradeTemplateId',
        { title: 'هفتم', schoolLevel: 1 },
    ],
    [
        'tracks',
        'AcademicTrackTemplate',
        'academicTrackTemplateId',
        { title: 'تجربی' },
    ],
    [
        'groups',
        'TeachingGroupTemplate',
        'teachingGroupTemplateId',
        { title: 'علوم' },
    ],
    [
        'subjects',
        'SubjectTemplate',
        'subjectTemplateId',
        { title: 'ریاضی', teachingGroupTemplateId: groupId },
        group,
    ],
    [
        'plan',
        'AcademicPlanEntryTemplate',
        'academicPlanEntryTemplateId',
        plan,
        {
            ...group,
            gradeTemplateTitle: 'هفتم',
            academicTrackTemplateTitle: null,
            subjectTemplateTitle: 'ریاضی',
        },
    ],
]) {
    test(
        kind +
            ' CRUD uses authenticated endpoints and only sends editable fields',
        async () => {
            const params = { page: 1, pageSize: 10 }
            const row = { ...fields, ...extra, id }
            const page = { items: [row], totalCount: 1 }
            const details = {
                ...row,
                createDate: '2026-01-02T00:00:00Z',
                updateDate: null,
            }
            mock.onGet(base + 'Get' + resource + 's', { params }).reply(
                200,
                success(page),
            )
            mock.onGet(base + 'Get' + resource + 'ById/' + id).reply(
                200,
                success(details),
            )
            mock.onPost(base + 'Create' + resource, fields).reply(
                200,
                success(id),
            )
            mock.onPut(base + 'Update' + resource, {
                ...fields,
                [idField]: id,
            }).reply(200, success(true))
            mock.onDelete(base + 'Delete' + resource + '/' + id).reply(
                200,
                success(true),
            )

            assert.deepEqual(await service.listTemplates(kind, params), page)
            assert.deepEqual(await service.getTemplate(kind, id), details)
            const form = formSchema(kind).parse(formValues(details))
            assert.deepEqual(templateInput(kind, form), fields)
            assert.equal(await service.saveTemplate(kind, details), id)
            assert.equal(await service.saveTemplate(kind, details, id), true)
            assert.equal(await service.deleteTemplate(kind, id), true)
            for (const request of mock.history)
                assert.equal(
                    request.headers.Authorization,
                    'Bearer admin-session',
                )
        },
    )
}

test('lookups include records beyond the first page', async () => {
    const first = Array.from({ length: 100 }, (_, i) => ({
        id,
        title: String(i),
    }))
    const last = { id: groupId, title: 'علوم' }
    for (const [page, items] of [
        [1, first],
        [2, [last]],
    ]) {
        mock.onGet(base + 'GetTeachingGroupTemplates', {
            params: { page, pageSize: 100 },
        }).reply(200, success({ items, totalCount: 101 }))
    }
    assert.deepEqual(await service.getReferences('groups'), [...first, last])
})

test('filters distinguish all tracks, one track and no track', () => {
    const all = { page: 2, pageSize: 20 }
    const query = (kind, filter = '', track = '') =>
        queryFor(kind, 2, 20, ' تست ', filter, track)
    assert.deepEqual(query('grades', '2'), {
        ...all,
        search: 'تست',
        schoolLevel: 2,
    })
    assert.deepEqual(query('subjects', groupId), {
        ...all,
        search: 'تست',
        teachingGroupTemplateId: groupId,
    })
    assert.deepEqual(query('plan'), all)
    assert.deepEqual(query('plan', id, 'none'), {
        ...all,
        gradeTemplateId: id,
        withoutAcademicTrack: true,
    })
    assert.deepEqual(query('plan', '', id), {
        ...all,
        academicTrackTemplateId: id,
    })
})

test('plan requires grade and subject, accepts optional track and localized integer periods', () => {
    const schema = formSchema('plan')
    const values = {
        ...formValues(),
        gradeTemplateId: id,
        subjectTemplateId: subjectId,
    }
    for (const [text, expected] of [
        [' ۴ ', 4],
        ['١', 1],
        ['40', 40],
    ]) {
        const valid = schema.parse({ ...values, weeklyPeriods: text })
        assert.deepEqual(templateInput('plan', valid), {
            ...plan,
            weeklyPeriods: expected,
        })
    }
    for (const text of ['', '۰', '۴۱', '1.2', '2e1', '-3']) {
        assert.equal(
            schema.safeParse({ ...values, weeklyPeriods: text }).success,
            false,
        )
    }
    const empty = formValues()
    assert.equal(
        schema.safeParse({ ...empty, weeklyPeriods: '4' }).success,
        false,
    )
    assert.equal(
        formSchema('subjects').safeParse({ ...empty, title: 'ریاضی' }).success,
        false,
    )
    assert.equal(
        formSchema('tracks').safeParse({ ...empty, title: '  ' }).success,
        false,
    )
})

const file = new File(['test workbook'], 'مدرسه.xlsx')
const counts = {
    gradeCount: 1,
    academicTrackCount: 0,
    subjectCount: 1,
    teachingGroupCount: 1,
    planEntryCount: 1,
}
const row = {
    rowNumber: 2,
    gradeTitle: 'هفتم',
    schoolLevel: 1,
    academicTrackTitle: null,
    subjectTitle: 'ریاضی',
    teachingGroupTitle: 'علوم',
    weeklyPeriods: 4,
}
const preview = base + 'PreviewAcademicSetupImport'
const commit = base + 'ImportAcademicSetupTemplatesFromExcel'

test('download uses binary data and preview makes no import request until confirmation', async () => {
    const sample = new Blob(['PK'])
    mock.onGet(base + 'DownloadAcademicSetupImportTemplate').reply(200, sample)
    assert.equal(await service.downloadWorkbook(), sample)
    assert.equal(mock.history.get[0].responseType, 'blob')
    mock.onPost(preview).reply(200, success({ ...counts, rows: [row] }))
    const reviewed = await service.previewWorkbook(file)
    assert.equal(mock.history.post.length, 1)
    assert.deepEqual(reviewed.rows, [row])
    assert.equal(reviewed.file, file)
    mock.onPost(commit).reply(200, success(counts))
    assert.deepEqual(await service.importWorkbook(reviewed), counts)
    for (const request of mock.history.post)
        assert.equal(request.data.get('file'), file)
})

test('incomplete previews cannot produce a reviewed workbook', async () => {
    for (const rows of [[], [row, row], [{ ...row, weeklyPeriods: 41 }]]) {
        mock.onPost(preview).replyOnce(200, success({ ...counts, rows }))
        await assert.rejects(service.previewWorkbook(file))
    }
    assert.ok(mock.history.post.every((request) => request.url === preview))
})

test('Persian errors identify dependent items, missing columns and workbook row numbers', () => {
    const errors = (data) =>
        describeError({ isAxiosError: true, response: { status: 400, data } })
    assert.match(errors({ result: 'Error_InUse' })[0], /وابسته/)
    assert.match(errors({ result: 'Error_DuplicateName' })[0], /عنوان/)
    assert.match(
        errors({ result: 'Error_MissingRequiredColumns - ضریب' })[0],
        /ضریب/,
    )
    const issues = errors({
        errors: {
            'Row[6]': [
                "'عنوان درس' is required.",
                "'ضریب' must be an integer between 1 and 40.",
            ],
            'Row[8]': [
                'This subject already appears in the same grade and track on row 2.',
            ],
            'Row[9]': [
                'The plan starting on this row has 41 weekly periods. The maximum is 40.',
            ],
        },
    })
    assert.match(issues[0], /ردیف ۶.*عنوان درس/)
    assert.match(issues[1], /ردیف ۶.*ضریب.*۴۰/)
    assert.match(issues[2], /ردیف ۸.*ردیف ۲/)
    assert.match(issues[3], /ردیف ۹.*مجموع ضرایب.*۴۱.*۴۰/)
})
