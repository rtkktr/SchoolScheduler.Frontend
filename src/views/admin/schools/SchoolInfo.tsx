import { PiBuildingsDuotone, PiGraduationCapDuotone } from 'react-icons/pi'
import type { School } from '@/services/SchoolService'

export function SchoolIcon({ level }: Pick<School, 'level'>) {
    return level === 1 ? (
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sky-50 text-2xl text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            <PiBuildingsDuotone />
        </span>
    ) : (
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-2xl text-violet-700 dark:bg-violet-950 dark:text-violet-300">
            <PiGraduationCapDuotone />
        </span>
    )
}

export function Status({ active }: { active: boolean }) {
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
                active
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-200'
            }`}
        >
            <span
                className={`size-2 rounded-full ${active ? 'bg-emerald-500' : 'bg-gray-400'}`}
            />
            {active ? 'فعال' : 'غیرفعال'}
        </span>
    )
}
