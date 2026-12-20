import { z } from 'zod'
import { weeklyPeriodsError } from './templates'
import type {
    Kind,
    TemplateDetails,
    TemplateInput,
} from '@/services/AcademicTemplateService'

function latinDigits(value: string) {
    return value.replace(/[۰-۹٠-٩]/g, (digit) =>
        String(digit.charCodeAt(0) & 15),
    )
}

export function formSchema(kind: Kind) {
    const required = z.uuid('یک مورد انتخاب کنید.')
    return z.object({
        title:
            kind === 'plan'
                ? z.string()
                : z.string().trim().min(1, 'عنوان را وارد کنید.'),
        schoolLevel: z.enum(['1', '2']),
        teachingGroupTemplateId: kind === 'subjects' ? required : z.string(),
        gradeTemplateId: kind === 'plan' ? required : z.string(),
        academicTrackTemplateId: z.union([z.literal(''), required]),
        subjectTemplateId: kind === 'plan' ? required : z.string(),
        weeklyPeriods:
            kind !== 'plan'
                ? z.string()
                : z
                      .string()
                      .trim()
                      .refine((value) => {
                          const digits = latinDigits(value)
                          return (
                              /^\d+$/.test(digits) &&
                              Number(digits) >= 1 &&
                              Number(digits) <= 40
                          )
                      }, weeklyPeriodsError),
    })
}

export type FormValues = z.infer<ReturnType<typeof formSchema>>

export function formValues(row?: TemplateDetails): FormValues {
    const plan = row && 'weeklyPeriods' in row ? row : undefined
    return {
        title: row && 'title' in row ? row.title : '',
        schoolLevel:
            row && 'schoolLevel' in row && row.schoolLevel === 2 ? '2' : '1',
        teachingGroupTemplateId:
            row && 'teachingGroupTemplateId' in row
                ? row.teachingGroupTemplateId
                : '',
        gradeTemplateId: plan?.gradeTemplateId ?? '',
        academicTrackTemplateId: plan?.academicTrackTemplateId ?? '',
        subjectTemplateId: plan?.subjectTemplateId ?? '',
        weeklyPeriods: plan ? String(plan.weeklyPeriods) : '',
    }
}

export function templateInput(kind: Kind, values: FormValues): TemplateInput {
    const {
        title,
        schoolLevel,
        teachingGroupTemplateId,
        gradeTemplateId,
        academicTrackTemplateId,
        subjectTemplateId,
        weeklyPeriods,
    } = values
    switch (kind) {
        case 'grades':
            return { title, schoolLevel: schoolLevel === '1' ? 1 : 2 }
        case 'tracks':
        case 'groups':
            return { title }
        case 'subjects':
            return { title, teachingGroupTemplateId }
        case 'plan':
            return {
                gradeTemplateId,
                academicTrackTemplateId: academicTrackTemplateId || null,
                subjectTemplateId,
                weeklyPeriods: Number(latinDigits(weeklyPeriods)),
            }
    }
}
