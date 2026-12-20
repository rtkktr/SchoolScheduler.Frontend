import type {
    Kind,
    Template,
    TemplateQuery,
} from '@/services/AcademicTemplateService'

// Match the weeklyPeriods column in the backend's Excel template.
export const weeklyPeriodsLabel = 'ضریب'
export const weeklyPeriodsError = `${weeklyPeriodsLabel} باید عددی صحیح از ۱ تا ۴۰ باشد.`

export const sections = {
    grades: {
        title: 'پایه‌ها',
        item: 'پایه',
        description: 'مقطع تحصیلی هر پایه را تعیین کنید.',
    },
    tracks: {
        title: 'رشته‌ها',
        item: 'رشته',
        description: 'رشته‌های تحصیلی مورد نیاز برنامه درسی را ثبت کنید.',
    },
    groups: {
        title: 'گروه‌های آموزشی',
        item: 'گروه آموزشی',
        description: 'درس‌های مرتبط را در یک گروه آموزشی قرار دهید.',
    },
    subjects: {
        title: 'درس‌ها',
        item: 'درس',
        description: 'برای هر درس یک گروه آموزشی انتخاب کنید.',
    },
    plan: {
        title: 'برنامه درسی',
        item: 'ردیف برنامه',
        description: `${weeklyPeriodsLabel} هر درس را به تفکیک پایه و رشته تعیین کنید.`,
    },
} satisfies Record<Kind, { title: string; item: string; description: string }>

export const levels = { 1: 'متوسطه اول', 2: 'متوسطه دوم' } as const
export const number = new Intl.NumberFormat('fa-IR').format
export const date = new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'medium',
    timeZone: 'Asia/Tehran',
}).format

export function itemTitle(row: Template) {
    if ('title' in row) return row.title
    return [
        row.subjectTemplateTitle,
        row.gradeTemplateTitle,
        row.academicTrackTemplateTitle ?? 'بدون رشته',
    ].join(' · ')
}

export function referenceTitle(row: Template) {
    if ('schoolLevel' in row) return `${row.title} · ${levels[row.schoolLevel]}`
    if ('teachingGroupTemplateTitle' in row && 'title' in row)
        return `${row.title} · ${row.teachingGroupTemplateTitle}`
    return itemTitle(row)
}

export function queryFor(
    kind: Kind,
    page: number,
    pageSize: number,
    search: string,
    filter: string,
    track: string,
): TemplateQuery {
    const query: TemplateQuery = { page, pageSize }
    if (kind !== 'plan' && search.trim()) query.search = search.trim()
    if (kind === 'grades' && filter) query.schoolLevel = filter === '1' ? 1 : 2
    if (kind === 'subjects' && filter) query.teachingGroupTemplateId = filter
    if (kind === 'plan') {
        if (filter) query.gradeTemplateId = filter
        if (track === 'none') query.withoutAcademicTrack = true
        else if (track) query.academicTrackTemplateId = track
    }
    return query
}
