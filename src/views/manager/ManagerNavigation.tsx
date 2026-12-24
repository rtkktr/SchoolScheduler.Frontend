import {
    PiCalendarDots,
    PiCaretDown,
    PiChalkboard,
    PiClock,
    PiGear,
    PiHouse,
    PiList,
    PiSignOut,
    PiUserCircle,
    PiUsersThree,
} from 'react-icons/pi'
import { useAuth } from '@/auth'
import { useState } from 'react'

const row =
    'flex min-h-[50px] w-full items-center gap-3 rounded-xl px-4 text-start'
const entries = [
    { title: 'دبیران', icon: PiUsersThree, section: 'teachers' },
    { title: 'کلاس‌ها', icon: PiChalkboard, section: 'classes' },
    { title: 'محدودیت‌ها', icon: PiClock, section: 'constraints' },
] as const

type Props =
    | { onContinue: () => void; onOpen?: never }
    | {
          onContinue?: never
          onOpen: (
              section: (typeof entries)[number]['section'] | 'settings',
          ) => void
      }

export default function ManagerNavigation({ onContinue, onOpen }: Props) {
    const { user, signOut } = useAuth()
    const [expanded, setExpanded] = useState(false)
    return (
        <nav
            aria-label="منوی مدیر مدرسه"
            className="flex shrink-0 flex-col border-[#dfe7f5] bg-white px-3 text-base font-medium text-[#425674] max-md:border-b md:w-[244px] md:border-l md:py-6"
        >
            <button
                aria-expanded={expanded}
                aria-controls="manager-menu"
                className={row + ' md:hidden'}
                onClick={() => setExpanded(!expanded)}
            >
                <PiList aria-hidden size={20} /> منوی مدرسه
                <PiCaretDown
                    aria-hidden
                    className={expanded ? 'ms-auto rotate-180' : 'ms-auto'}
                />
            </button>
            <div
                id="manager-menu"
                className={
                    (expanded ? 'flex' : 'hidden') +
                    ' flex-1 flex-col gap-1.5 md:flex'
                }
            >
                <span
                    aria-current="page"
                    className={row + ' bg-[#ebf1ff] font-bold text-[#235bf5]'}
                >
                    <PiHouse aria-hidden size={20} /> داشبورد
                </span>
                <details className="group">
                    <summary
                        className={
                            row + ' cursor-pointer list-none hover:bg-slate-50'
                        }
                    >
                        <PiCalendarDots aria-hidden size={20} /> برنامه هفتگی
                        <PiCaretDown
                            aria-hidden
                            className="ms-auto group-open:rotate-180"
                        />
                    </summary>
                    <p className="px-4 pb-3 text-sm">
                        {onContinue
                            ? 'برای ساخت برنامه هفتگی، ابتدا راه‌اندازی مدرسه را کامل کنید.'
                            : 'ساخت و مشاهده برنامه هفتگی هنوز فعال نیست.'}
                    </p>
                </details>
                {entries.map(({ title, icon: Icon, section }) => (
                    <button
                        key={title}
                        className={row + ' enabled:hover:bg-slate-50'}
                        disabled={!onOpen}
                        onClick={() => onOpen?.(section)}
                    >
                        <Icon aria-hidden size={20} />
                        {title}
                    </button>
                ))}
                <details className="group">
                    <summary
                        className={
                            row + ' cursor-pointer list-none hover:bg-slate-50'
                        }
                    >
                        <PiGear aria-hidden size={20} /> تنظیمات مدرسه
                        <PiCaretDown
                            aria-hidden
                            className="ms-auto group-open:rotate-180"
                        />
                    </summary>
                    <button
                        className="min-h-11 ps-12 text-[#235bf5]"
                        onClick={onContinue ?? (() => onOpen('settings'))}
                    >
                        {onContinue
                            ? 'ادامه راه‌اندازی'
                            : 'وضعیت تنظیمات مدرسه'}
                    </button>
                </details>
                <details className="mt-auto">
                    <summary
                        className={
                            row + ' cursor-pointer list-none hover:bg-slate-50'
                        }
                    >
                        <PiUserCircle aria-hidden size={20} /> حساب کاربری
                    </summary>
                    <p className="break-all ps-12 text-sm">
                        <bdi>{user.userName}</bdi>
                    </p>
                </details>
                <button
                    className={row + ' hover:bg-slate-50'}
                    onClick={() => void signOut()}
                >
                    <PiSignOut aria-hidden size={20} />
                    خروج
                </button>
            </div>
        </nav>
    )
}
