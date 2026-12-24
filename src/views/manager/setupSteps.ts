import {
    PiBooks,
    PiChalkboard,
    PiClock,
    PiStudent,
    PiUsersThree,
} from 'react-icons/pi'

export const sections = {
    periods: {
        flag: 'isPeriodStructureCompleted',
        icon: PiClock,
        title: 'روزها و زنگ‌ها',
        description: 'روزهای کاری و تعداد زنگ هر روز را مشخص کنید.',
    },
    grades: {
        flag: 'isGradeAndTrackSetupCompleted',
        icon: PiStudent,
        title: 'پایه‌ها و رشته‌ها',
        description: 'پایه‌ها و رشته‌های مدرسه را انتخاب کنید.',
    },
    plan: {
        flag: 'isAcademicPlanCompleted',
        icon: PiBooks,
        title: 'برنامه درسی',
        description: 'درس‌ها و ضرایب پیشنهادی را بررسی کنید.',
    },
    classes: {
        flag: 'isClassSetupCompleted',
        icon: PiChalkboard,
        title: 'کلاس‌ها',
        description: 'تعداد کلاس‌های هر پایه و رشته را وارد کنید.',
    },
    teachers: {
        flag: 'isTeacherSetupCompleted',
        icon: PiUsersThree,
        title: 'دبیران',
        description: 'فهرست دبیران مدرسه را ثبت کنید.',
    },
} as const

export const steps = Object.values(sections)
