import { z } from 'zod'
import ApiService from './ApiService'

const schoolSchema = z.object({
    id: z.uuid(),
    name: z.string().trim().min(1),
    level: z.union([z.literal(1), z.literal(2)]),
})

export const setupStatus = {
    notStarted: 1,
    inProgress: 2,
    completed: 3,
} as const

const progressSchema = z.object({
    status: z.enum(setupStatus),
    currentStep: z.int().min(1).max(6),
    completedSteps: z.int().min(0).max(5),
    totalSteps: z.literal(5),
    isPeriodStructureCompleted: z.boolean(),
    isGradeAndTrackSetupCompleted: z.boolean(),
    isAcademicPlanCompleted: z.boolean(),
    isClassSetupCompleted: z.boolean(),
    isTeacherSetupCompleted: z.boolean(),
})

export type CurrentSchool = z.infer<typeof schoolSchema>
export type SetupProgress = z.infer<typeof progressSchema>

async function get<T>(url: string, schema: z.ZodType<T>) {
    const response = await ApiService.fetchDataWithAxios({ url, method: 'GET' })
    return z
        .object({ result: z.literal('Success'), data: schema })
        .parse(response).data
}

export async function getManagerOverview() {
    const [school, progress] = await Promise.all([
        get('/School/GetCurrent', schoolSchema),
        get('/SchoolSetup/GetProgress', progressSchema),
    ])
    return { school, progress }
}
