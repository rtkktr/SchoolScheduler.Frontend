import { z } from 'zod'
import {
    saveSchool,
    type SchoolAction,
    type SchoolDetails,
} from '@/services/SchoolService'

export function schemaFor(action: SchoolAction) {
    const school = action === 'Create' || action === 'Update'
    const account = action === 'Create' || action === 'ReplaceManager'
    const username = account || action === 'ChangeManagerUsername'
    const password = account || action === 'ResetManagerPassword'

    return z
        .object({
            name: school
                ? z.string().trim().min(1, 'نام مدرسه را وارد کنید.')
                : z.string(),
            level: z.enum(['1', '2']),
            managerUsername: username
                ? z
                      .string()
                      .trim()
                      .min(1, 'نام کاربری را وارد کنید.')
                      .max(30, 'نام کاربری حداکثر ۳۰ نویسه است.')
                : z.string(),
            password: password
                ? z
                      .string()
                      .refine(
                          (value) => value.trim().length > 0,
                          'رمز عبور را وارد کنید.',
                      )
                : z.string(),
            confirmation: z.string(),
        })
        .refine((values) => values.password === values.confirmation, {
            path: ['confirmation'],
            message: 'تکرار رمز عبور با رمز عبور یکسان نیست.',
        })
}

export type Values = z.infer<ReturnType<typeof schemaFor>>

export async function submitSchool(
    action: SchoolAction,
    values: Values,
    school?: SchoolDetails,
) {
    const { name, level, managerUsername, password } = values
    const fields = { name, level: level === '1' ? 1 : 2 } as const
    const manager = { managerUsername, managerPassword: password }
    if (action === 'Create')
        return saveSchool(action, { ...fields, ...manager })
    if (!school) throw new Error('Missing school')
    const schoolId = school.id
    switch (action) {
        case 'Update':
            return saveSchool(action, { schoolId, ...fields })
        case 'ReplaceManager':
            return saveSchool(action, { schoolId, ...manager })
        case 'ChangeManagerUsername':
            return saveSchool(action, { schoolId, managerUsername })
        case 'ResetManagerPassword':
            return saveSchool(action, { schoolId, newPassword: password })
        default:
            return saveSchool(action, { schoolId })
    }
}
