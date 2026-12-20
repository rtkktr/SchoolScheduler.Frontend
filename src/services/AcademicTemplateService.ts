import { z } from 'zod'
import api from './axios/AxiosBase'

const base = '/AdminAcademicSetupTemplates'
const resources = {
    grades: ['GradeTemplate', 'gradeTemplateId'],
    tracks: ['AcademicTrackTemplate', 'academicTrackTemplateId'],
    groups: ['TeachingGroupTemplate', 'teachingGroupTemplateId'],
    subjects: ['SubjectTemplate', 'subjectTemplateId'],
    plan: ['AcademicPlanEntryTemplate', 'academicPlanEntryTemplateId'],
} as const

export type Kind = keyof typeof resources
export type ReferenceKind = Exclude<Kind, 'plan'>

const id = z.uuid()
const level = z.union([z.literal(1), z.literal(2)])
const periods = z.number().int().min(1).max(40)
const named = z.object({ id, title: z.string() })
const group = {
    teachingGroupTemplateId: id,
    teachingGroupTemplateTitle: z.string(),
}

const models = {
    grades: named.extend({ schoolLevel: level }),
    tracks: named,
    groups: named,
    subjects: named.extend(group),
    plan: z.object({
        id,
        gradeTemplateId: id,
        gradeTemplateTitle: z.string(),
        academicTrackTemplateId: id.nullable(),
        academicTrackTemplateTitle: z.string().nullable(),
        subjectTemplateId: id,
        subjectTemplateTitle: z.string(),
        ...group,
        weeklyPeriods: periods,
    }),
}
const dates = z.object({
    createDate: z.string(),
    updateDate: z.string().nullable(),
})
export type Template = z.infer<(typeof models)[Kind]>
export type TemplateDetails = Template & z.infer<typeof dates>
export type TemplateQuery = {
    page: number
    pageSize: number
    search?: string
    schoolLevel?: 1 | 2
    teachingGroupTemplateId?: string
    gradeTemplateId?: string
    academicTrackTemplateId?: string
    withoutAcademicTrack?: boolean
}

function data<T>(response: unknown, schema: z.ZodType<T>) {
    return z
        .object({ result: z.literal('Success'), data: schema })
        .parse(response).data
}

export async function listTemplates(kind: Kind, params: TemplateQuery) {
    const response = await api.get(`${base}/Get${resources[kind][0]}s`, {
        params,
    })
    return data(
        response.data,
        z.object({
            items: z.array(models[kind]),
            totalCount: z.number().int().nonnegative(),
        }),
    )
}

// The API caps lists at 100. Selectors must also include later pages.
export async function getReferences(kind: ReferenceKind) {
    const items = []
    for (let page = 1; ; page++) {
        const batch = await listTemplates(kind, { page, pageSize: 100 })
        items.push(...batch.items)
        if (!batch.items.length || items.length >= batch.totalCount)
            return items
    }
}

export async function getTemplate(
    kind: Kind,
    templateId: string,
): Promise<TemplateDetails> {
    const response = await api.get(
        `${base}/Get${resources[kind][0]}ById/${id.parse(templateId)}`,
    )
    return data<TemplateDetails>(response.data, models[kind].and(dates))
}

const title = z.string().trim().min(1, 'عنوان را وارد کنید.')
const fields = {
    grades: z.object({ title, schoolLevel: level }),
    tracks: z.object({ title }),
    groups: z.object({ title }),
    subjects: z.object({ title, teachingGroupTemplateId: id }),
    plan: z.object({
        gradeTemplateId: id,
        academicTrackTemplateId: id.nullable(),
        subjectTemplateId: id,
        weeklyPeriods: periods,
    }),
}
export type TemplateInput = z.infer<(typeof fields)[Kind]>

export async function saveTemplate(
    kind: Kind,
    values: TemplateInput,
    templateId?: string,
) {
    const [resource, idField] = resources[kind]
    const payload = fields[kind].parse(values)
    if (templateId) {
        const updated = await api.put(`${base}/Update${resource}`, {
            ...payload,
            [idField]: id.parse(templateId),
        })
        return data(updated.data, z.literal(true))
    }
    const created = await api.post(`${base}/Create${resource}`, payload)
    return data(created.data, id)
}

export async function deleteTemplate(kind: Kind, templateId: string) {
    const response = await api.delete(
        `${base}/Delete${resources[kind][0]}/${id.parse(templateId)}`,
    )
    return data(response.data, z.literal(true))
}

const count = z.number().int().nonnegative()
const summary = z.object({
    gradeCount: count,
    academicTrackCount: count,
    teachingGroupCount: count,
    subjectCount: count,
    planEntryCount: count,
})
const preview = summary
    .extend({
        rows: z
            .array(
                z.object({
                    rowNumber: z.number().int().positive(),
                    gradeTitle: z.string(),
                    schoolLevel: level,
                    academicTrackTitle: z.string().nullable(),
                    subjectTitle: z.string(),
                    teachingGroupTitle: z.string(),
                    weeklyPeriods: periods,
                }),
            )
            .min(1),
    })
    .refine((value) => value.planEntryCount === value.rows.length)

export type ImportSummary = z.infer<typeof summary>

export async function downloadWorkbook() {
    const response = await api.get<Blob>(
        `${base}/DownloadAcademicSetupImportTemplate`,
        { responseType: 'blob' },
    )
    return response.data
}

async function upload(action: string, file: File) {
    const form = new FormData()
    form.append('file', file)
    return (await api.post(`${base}/${action}`, form)).data
}

export async function previewWorkbook(file: File) {
    const response = await upload('PreviewAcademicSetupImport', file)
    return { file, ...data(response, preview) }
}

export type ReviewedWorkbook = Awaited<ReturnType<typeof previewWorkbook>>

// Keep the exact file reviewed by the admin, including the original filename.
export async function importWorkbook(reviewed: ReviewedWorkbook) {
    const response = await upload(
        'ImportAcademicSetupTemplatesFromExcel',
        reviewed.file,
    )
    return data(response, summary)
}
