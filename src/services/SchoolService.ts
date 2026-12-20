import { isAxiosError } from 'axios'
import { z } from 'zod'
import ApiService from './ApiService'

const school = z.object({
    id: z.uuid(),
    name: z.string(),
    level: z.union([z.literal(1), z.literal(2)]),
    isActive: z.boolean(),
    managerUsername: z.string(),
})

const details = school.extend({
    createDate: z.string(),
    updateDate: z.string().nullable(),
    managerId: z.uuid(),
    managerIsActive: z.boolean(),
})

const page = z.object({
    items: z.array(school),
    totalCount: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
})

export type School = z.infer<typeof school>
export type SchoolDetails = z.infer<typeof details>
export type SchoolQuery = {
    page: number
    pageSize: number
    search?: string
    level?: School['level']
    isActive?: boolean
}

type SchoolFields = Pick<School, 'name' | 'level'>
type Credentials = { managerUsername: string; managerPassword: string }
type Target = { schoolId: string }
type Commands = {
    Create: SchoolFields & Credentials
    Update: Target & SchoolFields
    ChangeManagerUsername: Target & { managerUsername: string }
    ResetManagerPassword: Target & { newPassword: string }
    ReplaceManager: Target & Credentials
    Deactivate: Target
    Reactivate: Target
    DeactivateManager: Target
    ReactivateManager: Target
}

export type SchoolAction = keyof Commands

const base = '/AdminSchools'

async function request<T>(
    action: string,
    schema: z.ZodType<T>,
    options: {
        method: 'GET' | 'POST' | 'PUT'
        params?: SchoolQuery
        data?: Commands[SchoolAction]
    },
) {
    const response = await ApiService.fetchDataWithAxios<
        unknown,
        Commands[SchoolAction]
    >({
        url: `${base}/${action}`,
        ...options,
    })
    return z
        .object({ result: z.literal('Success'), data: schema })
        .parse(response).data
}

export function getSchools(params: SchoolQuery) {
    return request('GetSchools', page, { method: 'GET', params })
}

export function getSchool(id: string) {
    return request(`GetById/${encodeURIComponent(id)}`, details, {
        method: 'GET',
    })
}

export function saveSchool<A extends SchoolAction>(
    action: A,
    data: Commands[A],
) {
    const schema =
        action === 'Create' || action === 'ReplaceManager'
            ? z.uuid()
            : z.literal(true)
    return request<string | true>(action, schema, {
        method: action === 'Create' ? 'POST' : 'PUT',
        data,
    })
}

const messages: Record<string, string> = {
    Error_DuplicateUsername:
        'این نام کاربری قبلاً ثبت شده است. نام دیگری انتخاب کنید.',
    Error_DuplicateSchoolName:
        'مدرسه‌ای با این نام وجود دارد. نام دیگری وارد کنید.',
    Error_NotFound: 'مدرسه پیدا نشد. فهرست مدارس را به‌روز کنید.',
    Error_UserInactive: 'ابتدا حساب مدیر را فعال کنید.',
    Error_SchoolManagerChanged:
        'مدیر مدرسه تغییر کرده است. جزئیات مدرسه را دوباره باز کنید.',
}

export function schoolError(error: unknown) {
    if (isAxiosError<{ result?: string }>(error)) {
        const response = error.response
        if (!response)
            return 'ارتباط با سرور برقرار نشد. اتصال خود را بررسی و دوباره تلاش کنید.'
        const message = messages[response.data?.result ?? '']
        if (message) return message
        if (response.status === 403) return 'دسترسی مدیریت مدارس را ندارید.'
        if (response.status === 400)
            return 'اطلاعات واردشده را بررسی و دوباره تلاش کنید.'
    }
    return 'درخواست انجام نشد. لطفاً دوباره تلاش کنید.'
}
