import {
    PiArrowLeft,
    PiCheckCircleDuotone,
    PiCircleDashed,
} from 'react-icons/pi'
import type { SetupProgress } from '@/services/ManagerService'
import ManagerNavigation from './ManagerNavigation'

const fa = new Intl.NumberFormat('fa-IR')

type Props = {
    progress: SetupProgress
    steps: { title: string; completed: boolean }[]
    onContinue: () => void
}

export default function ResumeDashboard({
    progress,
    steps,
    onContinue,
}: Props) {
    const { completedSteps, totalSteps, currentStep } = progress
    const summary = `${fa.format(completedSteps)} مرحله از ${fa.format(totalSteps)} مرحله انجام شده است.`

    return (
        <div className="flex min-h-[calc(100dvh-76px)] flex-col md:flex-row">
            <ManagerNavigation onContinue={onContinue} />
            <div className="mx-auto w-full min-w-0 max-w-[1360px] flex-1 p-4 text-base sm:p-8 lg:p-[34px]">
                <h1 className="mb-6 text-2xl font-bold leading-8 text-inherit">
                    داشبورد مدرسه
                </h1>
                <section
                    aria-labelledby="resume-heading"
                    className="rounded-[20px] border border-[#cbdcff] bg-linear-to-l from-[#f7faff] to-[#e2edff] p-5 lg:p-[30px]"
                >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <h2
                            id="resume-heading"
                            className="text-xl font-bold text-inherit xl:text-2xl"
                        >
                            ادامه راه‌اندازی مدرسه
                        </h2>
                        <p className="text-[#52688b]">{summary}</p>
                        <button
                            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#235bf5] px-5 font-bold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 lg:shrink-0"
                            onClick={onContinue}
                        >
                            <PiArrowLeft aria-hidden size={20} />
                            ادامه راه‌اندازی
                        </button>
                    </div>
                    <div
                        role="progressbar"
                        aria-label="پیشرفت راه‌اندازی مدرسه"
                        aria-valuenow={completedSteps}
                        aria-valuemax={totalSteps}
                        aria-valuetext={summary}
                        className="mt-5 h-2.5 overflow-hidden rounded-full bg-[#e6ebf4]"
                    >
                        <div
                            className="h-full bg-[#235bf5]"
                            style={{
                                width: `${(100 * completedSteps) / totalSteps}%`,
                            }}
                        />
                    </div>
                </section>
                <ol
                    aria-label="مراحل راه‌اندازی مدرسه"
                    className="mt-5 divide-y divide-[#ecf0f8] rounded-[20px] border border-[#dfe7f5] bg-white px-3 py-3 sm:px-8 sm:py-5"
                >
                    {steps.map(({ title, completed }, index) => {
                        const current = index + 1 === currentStep
                        const Icon = completed
                            ? PiCheckCircleDuotone
                            : PiCircleDashed
                        return (
                            <li
                                key={title}
                                aria-current={current ? 'step' : undefined}
                                className="flex min-h-[75px] items-center gap-2 py-3 sm:gap-3 sm:px-4"
                            >
                                <Icon
                                    aria-hidden
                                    className="size-9 shrink-0 rounded-xl bg-[#ebf1ff] p-2 text-[#235bf5] sm:size-11 sm:p-2.5"
                                />
                                <span className="flex-1 font-bold">
                                    {title}
                                </span>
                                {completed ? (
                                    <span className="rounded-lg bg-[#e3f8f2] px-3 py-1.5 text-sm font-bold text-[#007364]">
                                        تکمیل شده
                                    </span>
                                ) : current ? (
                                    <span className="rounded-lg bg-[#ebf1ff] px-3 py-1.5 text-sm font-bold text-[#235bf5]">
                                        مرحله فعلی
                                    </span>
                                ) : (
                                    <span className="text-sm text-[#596e90]">
                                        در انتظار
                                    </span>
                                )}
                            </li>
                        )
                    })}
                </ol>
            </div>
        </div>
    )
}
