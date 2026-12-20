import { useSearchParams } from 'react-router'
import { SWRConfig } from 'swr'
import {
    PiBookOpenDuotone,
    PiCalendarDotsDuotone,
    PiGraduationCapDuotone,
    PiMicrosoftExcelLogoDuotone,
    PiStudentDuotone,
    PiUsersThreeDuotone,
} from 'react-icons/pi'
import Button from '@/components/ui/Button'
import type { Kind } from '@/services/AcademicTemplateService'
import { sections } from './templates'
import TemplateList from './TemplateList'
import WorkbookImport from './WorkbookImport'

const icons = {
    grades: PiStudentDuotone,
    tracks: PiGraduationCapDuotone,
    groups: PiUsersThreeDuotone,
    subjects: PiBookOpenDuotone,
    plan: PiCalendarDotsDuotone,
}
const kinds = Object.keys(sections) as Kind[]

export default function Templates() {
    const [params, setParams] = useSearchParams()
    const active = kinds.find((kind) => kind === params.get('tab')) ?? 'grades'
    const open = (tab: Kind) => setParams({ tab })
    return (
        <section
            className="mx-auto w-full max-w-7xl pb-6 text-base"
            aria-label="الگوهای آموزشی"
        >
            {params.get('import') === 'excel' ? (
                <WorkbookImport
                    onBack={() => open(active)}
                    onViewPlan={() => open('plan')}
                />
            ) : (
                <>
                    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl">الگوهای آموزشی</h1>
                            <p className="mt-1 text-sm">
                                اطلاعات پایه و برنامه درسی پیش‌فرض مدارس
                            </p>
                        </div>
                        <Button
                            className="text-emerald-700! dark:text-emerald-300!"
                            icon={
                                <PiMicrosoftExcelLogoDuotone className="text-2xl" />
                            }
                            onClick={() =>
                                setParams({ tab: active, import: 'excel' })
                            }
                        >
                            ورود از اکسل
                        </Button>
                    </header>
                    <nav
                        aria-label="بخش‌های الگوهای آموزشی"
                        className="mb-5 flex flex-wrap gap-2"
                    >
                        {kinds.map((kind) => {
                            const Icon = icons[kind]
                            const current = active === kind
                            return (
                                <button
                                    key={kind}
                                    aria-current={current ? 'page' : undefined}
                                    className={`inline-flex min-h-12 items-center gap-2 rounded-xl border px-3 text-sm font-bold transition-colors sm:px-4 ${current ? 'border-primary bg-primary-subtle text-primary-deep dark:text-blue-300' : 'border-transparent text-gray-600 hover:bg-white dark:text-gray-300 dark:hover:bg-gray-800'}`}
                                    onClick={() => open(kind)}
                                >
                                    <Icon className="text-xl" />
                                    {sections[kind].title}
                                </button>
                            )
                        })}
                    </nav>
                    {/* Rebuild lookup lists when switching sections or returning from an import. */}
                    <SWRConfig
                        key={active}
                        value={{ provider: () => new Map() }}
                    >
                        <TemplateList kind={active} />
                    </SWRConfig>
                </>
            )}
        </section>
    )
}
