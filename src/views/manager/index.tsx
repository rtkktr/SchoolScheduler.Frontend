import { isAxiosError } from 'axios'
import useSWR, { SWRConfig } from 'swr'
import { PiBuildings, PiCalendarCheck } from 'react-icons/pi'
import { useAuth } from '@/auth'
import UserProfileDropdown from '@/components/template/UserProfileDropdown'
import { getManagerOverview } from '@/services/ManagerService'
import Setup from './Setup'

function ManagerPage() {
    const { user } = useAuth()
    const { data, error, mutate, isValidating } = useSWR(
        ['manager-overview', user.userId],
        () => getManagerOverview(),
        { shouldRetryOnError: false },
    )
    const school = data?.school
    const level = school?.level === 1 ? 'متوسطه اول' : 'متوسطه دوم'
    const result = isAxiosError(error) && error.response?.data?.result

    return (
        <div
            dir="rtl"
            lang="fa"
            className="min-h-screen bg-[#f5f7fb] text-[#182b49]"
        >
            <header className="flex min-h-[76px] items-center justify-between gap-3 border-b border-[#dfe7f5] bg-white px-4 py-3 sm:px-10">
                <div className="flex shrink-0 items-center gap-3 text-xl font-bold">
                    <PiCalendarCheck
                        aria-hidden
                        className="size-11 rounded-xl bg-[#235bf5] p-2.5 text-white"
                    />
                    <span className="hidden sm:inline">برنامه‌ریز مدرسه</span>
                </div>
                <div className="flex min-w-0 items-center gap-3">
                    {school && !error && (
                        <>
                            <PiBuildings
                                aria-hidden
                                className="hidden size-6 shrink-0 sm:block"
                            />
                            <div className="flex min-w-0 flex-col sm:flex-row sm:items-center sm:gap-3">
                                <bdi className="truncate text-base font-bold">
                                    {school.name}
                                </bdi>
                                <span className="shrink-0 text-[#596e90]">
                                    {level}
                                </span>
                            </div>
                        </>
                    )}
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#ebf1ff] text-[#235bf5]">
                        <UserProfileDropdown />
                    </div>
                </div>
            </header>
            <div>
                {error ? (
                    <div
                        role="alert"
                        className="mx-auto mt-9 max-w-[710px] rounded-2xl bg-white p-8 text-center text-base"
                    >
                        <p>
                            {result === 'Error_NotFound'
                                ? 'مدرسه‌ای برای حساب شما ثبت نشده است.'
                                : result === 'Error_Forbidden'
                                  ? 'دسترسی به این مدرسه فعال نیست.'
                                  : 'اطلاعات مدرسه دریافت نشد. دوباره تلاش کنید.'}
                        </p>
                        <button
                            className="mt-4 font-bold text-blue-700"
                            disabled={isValidating}
                            onClick={() => void mutate()}
                        >
                            {isValidating ? 'در حال دریافت…' : 'تلاش دوباره'}
                        </button>
                    </div>
                ) : data ? (
                    <Setup
                        key={data.school.id}
                        progress={data.progress}
                        school={data.school}
                        level={level}
                    />
                ) : (
                    <p role="status" className="py-9 text-center">
                        در حال دریافت اطلاعات مدرسه…
                    </p>
                )}
            </div>
        </div>
    )
}

export default function Manager() {
    return (
        <SWRConfig value={{ provider: () => new Map() }}>
            <ManagerPage />
        </SWRConfig>
    )
}
