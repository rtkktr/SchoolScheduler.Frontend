import { useState } from 'react'
import { PiArrowLeft, PiGraduationCap } from 'react-icons/pi'
import { steps } from './setupSteps'
import { useAuth } from '@/auth'
import {
    setupStatus,
    type CurrentSchool,
    type SetupProgress,
} from '@/services/ManagerService'
import MainDashboard from './MainDashboard'
import PeriodPreview from './PeriodPreview'
import ResumeDashboard from './ResumeDashboard'

const fa = new Intl.NumberFormat('fa-IR')
const iconClass =
    'size-11 shrink-0 rounded-xl bg-[#ebf1ff] p-2.5 text-[#235bf5]'
const secondary = 'min-h-11 px-4 font-bold text-[#235bf5] hover:underline'

type Props = { school: CurrentSchool; level: string; progress: SetupProgress }

function wasDeferred(key: string) {
    try {
        return localStorage.getItem(key) === '1'
    } catch {
        return false
    }
}

export default function Setup({ school, level, progress }: Props) {
    const { user } = useAuth()
    const key = `welcome-deferred:${user.userId}:${school.id}`
    const [deferred, setDeferred] = useState(() => wasDeferred(key))
    const [started, setStarted] = useState(false)
    const welcome = progress.status === setupStatus.notStarted && !deferred
    const step = steps[progress.currentStep - 1]

    function defer() {
        setStarted(false)
        setDeferred(true)
        try {
            localStorage.setItem(key, '1')
        } catch {
            // The current visit still works when browser storage is disabled.
        }
    }

    const statuses = steps.map(({ title, flag }) => ({
        title,
        completed: progress[flag],
    }))

    if (progress.status === setupStatus.completed) {
        return <MainDashboard progress={progress} />
    }

    if (!welcome && !started) {
        return (
            <ResumeDashboard
                progress={progress}
                steps={statuses}
                onContinue={() => setStarted(true)}
            />
        )
    }

    return (
        <div className="mx-auto max-w-[742px] px-4 py-5 sm:py-9">
            <section className="rounded-[20px] border border-[#dfe7f5] bg-white px-4 pb-7 pt-7 text-center text-base sm:px-[65px] sm:pt-[35px]">
                {started && step ? (
                    <>
                        <p className="text-sm text-[#596e90]">
                            مرحله {fa.format(progress.currentStep)} از{' '}
                            {fa.format(progress.totalSteps)}
                        </p>
                        <h1 className="my-2 text-2xl">{step.title}</h1>
                        <p>{step.description}</p>
                        {progress.currentStep === 1 ? (
                            <PeriodPreview />
                        ) : (
                            <p className="my-6">
                                امکان ویرایش این مرحله هنوز فعال نشده است.
                            </p>
                        )}
                        <button className={secondary} onClick={defer}>
                            بازگشت به داشبورد
                        </button>
                    </>
                ) : (
                    <>
                        <PiGraduationCap
                            aria-hidden
                            className={iconClass + ' mx-auto'}
                        />
                        <h1 className="mt-1 text-[24px] font-bold leading-9 text-inherit">
                            به برنامه‌ریز مدرسه خوش آمدید
                        </h1>
                        <p className="mt-1 break-words leading-6 text-[#596e90]">
                            <bdi>{school.name}</bdi> · {level}
                        </p>
                        <ol className="mt-6 text-start">
                            {steps.map(
                                ({ icon: Icon, title, description }, i) => (
                                    <li
                                        key={title}
                                        className="flex min-h-[74px] items-center gap-3 border-b border-[#eaf0f9] py-3"
                                    >
                                        <Icon
                                            aria-hidden
                                            className={iconClass}
                                        />
                                        <div>
                                            <p className="font-bold leading-6">
                                                {fa.format(i + 1)}. {title}
                                            </p>
                                            <p className="mt-1 text-sm leading-5 text-[#596e90]">
                                                {description}
                                            </p>
                                        </div>
                                    </li>
                                ),
                            )}
                        </ol>
                        <button
                            className="mx-auto mt-5 flex min-h-[46px] items-center gap-2 rounded-xl bg-[#235bf5] px-5 font-bold text-white hover:bg-blue-700"
                            onClick={() => setStarted(true)}
                        >
                            <PiArrowLeft aria-hidden size={20} />
                            شروع راه‌اندازی
                        </button>
                        <button className={secondary + ' mt-1'} onClick={defer}>
                            انجام در زمانی دیگر
                        </button>
                    </>
                )}
            </section>
        </div>
    )
}
