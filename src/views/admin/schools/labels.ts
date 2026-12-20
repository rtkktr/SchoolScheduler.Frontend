import type { SchoolAction } from '@/services/SchoolService'

export const levels = { 1: 'متوسطه اول', 2: 'متوسطه دوم' } as const

export const actions = {
    Create: {
        title: 'افزودن مدرسه',
        submit: 'ثبت مدرسه و مدیر',
        success: 'مدرسه و حساب مدیر ثبت شدند.',
    },
    Update: {
        title: 'ویرایش مدرسه',
        submit: 'ذخیره تغییرات',
        success: 'مشخصات مدرسه به‌روز شد.',
    },
    ChangeManagerUsername: {
        title: 'تغییر نام کاربری مدیر',
        submit: 'ذخیره نام کاربری',
        success: 'نام کاربری مدیر تغییر کرد.',
    },
    ResetManagerPassword: {
        title: 'تغییر رمز عبور مدیر',
        submit: 'تغییر رمز عبور',
        success: 'رمز عبور مدیر تغییر کرد.',
    },
    ReplaceManager: {
        title: 'جایگزینی مدیر',
        submit: 'جایگزینی مدیر',
        success: 'مدیر جدید به مدرسه اختصاص یافت.',
    },
    Deactivate: {
        title: 'غیرفعال کردن مدرسه',
        submit: 'غیرفعال کردن مدرسه',
        success: 'مدرسه غیرفعال شد.',
    },
    Reactivate: {
        title: 'فعال کردن مدرسه',
        submit: 'فعال کردن مدرسه',
        success: 'مدرسه فعال شد.',
    },
    DeactivateManager: {
        title: 'غیرفعال کردن حساب مدیر',
        submit: 'غیرفعال کردن حساب',
        success: 'حساب مدیر غیرفعال شد.',
    },
    ReactivateManager: {
        title: 'فعال کردن حساب مدیر',
        submit: 'فعال کردن حساب',
        success: 'حساب مدیر فعال شد.',
    },
} satisfies Record<
    SchoolAction,
    { title: string; submit: string; success: string }
>

export const notes: Partial<Record<SchoolAction, string>> = {
    Deactivate:
        'دسترسی مدیر به این مدرسه متوقف می‌شود. اطلاعات مدرسه باقی می‌ماند و می‌توانید آن را دوباره فعال کنید.',
    Reactivate: 'مدرسه دوباره فعال می‌شود. وضعیت حساب مدیر تغییری نمی‌کند.',
    DeactivateManager:
        'مدیر دیگر نمی‌تواند وارد سامانه شود. وضعیت مدرسه تغییری نمی‌کند.',
    ReactivateManager:
        'مدیر می‌تواند دوباره با همین حساب وارد شود. وضعیت مدرسه تغییری نمی‌کند.',
    ReplaceManager:
        'حساب مدیر فعلی غیرفعال می‌شود. برای مدیر جدید یک نام کاربری و رمز عبور تعیین کنید.',
    ResetManagerPassword:
        'مدیر برای ورود بعدی باید از رمز عبور جدید استفاده کند.',
    ChangeManagerUsername:
        'مدیر برای ورود بعدی باید از نام کاربری جدید استفاده کند.',
}
