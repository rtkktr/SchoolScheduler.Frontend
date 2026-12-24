import { useState } from 'react'
import {
    PiArrowCounterClockwise,
    PiCalendarDots,
    PiCaretLeft,
    PiCheckCircle,
    PiClockCounterClockwise,
    PiPrinter,
} from 'react-icons/pi'
import Dialog from '@/components/ui/Dialog'
import type { SetupProgress } from '@/services/ManagerService'
import ManagerNavigation from './ManagerNavigation'
import { sections } from './setupSteps'

const date = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    dateStyle: 'full',
    timeZone: 'Asia/Tehran',
})
const stats = ['classes', 'teachers', 'plan', 'grades'] as const
const shortcuts = ['classes', 'teachers', 'plan', 'periods'] as const
const labels = {
    classes: 'کلاس',
    teachers: 'دبیر',
    plan: 'درس',
    grades: 'پایه و رشته',
}
type Panel = keyof typeof sections | 'constraints' | 'settings'
const card = 'rounded-[20px] border border-[#dfe7f5] bg-white p-5 lg:p-8'
const link =
    'flex min-h-11 items-center gap-2 font-semibold text-[#235bf5] hover:underline'
const action =
    'flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#dbe3f1] bg-white px-4 font-bold disabled:cursor-not-allowed disabled:opacity-65'

export default function MainDashboard({
    progress,
}: {
    progress: SetupProgress
}) {
    const [panel, setPanel] = useState<Panel | null>(null)
    const close = () => setPanel(null)
    const title =
        panel === 'settings'
            ? 'وضعیت تنظیمات مدرسه'
            : panel === 'constraints'
              ? 'محدودیت‌های دبیران'
              : panel
                ? sections[panel].title
                : ''
    return (
        <div className="flex min-h-[calc(100dvh-76px)] flex-col md:flex-row">
            <ManagerNavigation onOpen={setPanel} />
            <div className="mx-auto w-full min-w-0 max-w-[1360px] flex-1 p-4 text-base sm:p-8 lg:p-[34px]">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                    <h1 className="text-2xl font-bold leading-8 text-inherit">
                        داشبورد مدرسه
                    </h1>
                    <time className="text-sm text-[#596e90]">
                        {date.format(new Date())}
                    </time>
                </div>
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                    {stats.map((key) => {
                        const { icon: Icon, title } = sections[key]
                        return (
                            <button
                                key={key}
                                aria-label={`وضعیت ${title}`}
                                className="flex min-h-24 items-center gap-2 rounded-2xl border border-[#dfe7f5] bg-white p-3 text-start hover:border-blue-400 sm:gap-3 sm:p-5"
                                onClick={() => setPanel(key)}
                            >
                                <Icon
                                    aria-hidden
                                    className={
                                        'size-9 shrink-0 rounded-xl p-2 sm:size-11 sm:p-2.5 ' +
                                        (key === 'teachers'
                                            ? 'bg-[#fff2dc] text-amber-700'
                                            : 'bg-[#ebf1ff] text-[#235bf5]')
                                    }
                                />
                                <span className="flex-1">
                                    <span
                                        className="block text-2xl font-bold"
                                        title="تعداد در دسترس نیست"
                                    >
                                        —
                                    </span>
                                    <span className="text-sm text-[#596e90]">
                                        {labels[key]}
                                    </span>
                                </span>
                                <PiCaretLeft
                                    aria-hidden
                                    className="hidden sm:block"
                                />
                            </button>
                        )
                    })}
                </div>
                <section className="my-5 rounded-[20px] border border-[#cbdcff] bg-linear-to-l from-[#f7faff] to-[#e2edff] p-5 lg:p-[30px]">
                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-bold">
                        <span className="rounded-lg bg-[#e3f8f2] px-3 py-1.5 text-[#007364]">
                            راه‌اندازی تکمیل شده
                        </span>
                        <button
                            disabled
                            className="flex cursor-not-allowed items-center gap-2 text-[#596e90]"
                        >
                            <PiClockCounterClockwise aria-hidden size={18} />
                            سوابق برنامه‌ها
                        </button>
                    </div>
                    <h2 className="mb-2 mt-4 text-2xl text-inherit">
                        برنامه هفتگی مدرسه
                    </h2>
                    <p className="text-[#52688b]">
                        ساخت، مشاهده و چاپ برنامه هفتگی هنوز فعال نیست.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        <button
                            disabled
                            className={action + ' bg-[#235bf5]! text-white'}
                        >
                            <PiCalendarDots aria-hidden size={20} />
                            مشاهده برنامه هفتگی
                        </button>
                        <button disabled className={action}>
                            <PiPrinter aria-hidden size={20} />
                            چاپ
                        </button>
                        <button disabled className={action}>
                            <PiArrowCounterClockwise aria-hidden size={20} />
                            ساخت برنامه
                        </button>
                    </div>
                </section>
                <div className="grid gap-5 xl:grid-cols-[1.18fr_1fr]">
                    <section className={card}>
                        <h2 className="mb-4 text-xl text-inherit">
                            دسترسی سریع
                        </h2>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                            {shortcuts.map((key) => {
                                const { icon: Icon, title } = sections[key]
                                return (
                                    <button
                                        key={key}
                                        className={link}
                                        onClick={() => setPanel(key)}
                                    >
                                        <Icon
                                            aria-hidden
                                            className="shrink-0"
                                            size={18}
                                        />
                                        {title}
                                    </button>
                                )
                            })}
                        </div>
                    </section>
                    <section className={card}>
                        <h2 className="mb-5 text-xl text-inherit">
                            وضعیت اطلاعات دبیران
                        </h2>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span>مرحله ثبت دبیران</span>
                            <span className="rounded-lg bg-[#e3f8f2] px-3 py-1.5 text-sm font-bold text-[#007364]">
                                {progress.isTeacherSetupCompleted
                                    ? 'تکمیل شده'
                                    : 'ناتمام'}
                            </span>
                        </div>
                        <p className="mt-3 text-sm text-[#596e90]">
                            آمار دبیران و ساعت‌های حضور در دسترس نیست.
                        </p>
                        <button
                            className={link + ' mt-2'}
                            onClick={() => setPanel('constraints')}
                        >
                            <PiCaretLeft aria-hidden />
                            محدودیت‌های دبیران
                        </button>
                    </section>
                </div>
            </div>
            <Dialog
                isOpen={!!panel}
                contentLabel={title}
                onClose={close}
                onRequestClose={close}
            >
                <div dir="rtl" className="text-base">
                    <h2 className="mb-5 ps-1 pe-8 text-xl">{title}</h2>
                    {panel === 'constraints' ? (
                        <p>
                            مشاهده و ویرایش محدودیت‌های دبیران هنوز فعال نیست.
                        </p>
                    ) : (
                        <>
                            {Object.entries(sections)
                                .filter(
                                    ([key]) =>
                                        panel === 'settings' || key === panel,
                                )
                                .map(([key, section]) => (
                                    <p
                                        key={key}
                                        className="flex items-center justify-between gap-3 border-b border-slate-100 py-3"
                                    >
                                        {section.title}
                                        <span className="flex items-center gap-1 text-sm text-emerald-700">
                                            {progress[section.flag] && (
                                                <PiCheckCircle
                                                    aria-hidden
                                                    size={18}
                                                />
                                            )}
                                            {progress[section.flag]
                                                ? 'تکمیل شده'
                                                : 'ناتمام'}
                                        </span>
                                    </p>
                                ))}
                            <p className="mt-4 text-sm text-[#596e90]">
                                نمایش جزئیات و ویرایش اطلاعات هنوز فعال نیست.
                            </p>
                        </>
                    )}
                    <button className={link + ' ms-auto mt-4'} onClick={close}>
                        بستن
                    </button>
                </div>
            </Dialog>
        </div>
    )
}
