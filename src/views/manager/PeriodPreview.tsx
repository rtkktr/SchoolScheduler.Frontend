import { useState } from 'react'

const days = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه']
const fa = new Intl.NumberFormat('fa-IR')

export default function PeriodPreview() {
    const [counts, setCounts] = useState([4, 4, 4, 4, 4, 5])
    const [active, setActive] = useState(days.map(() => true))
    const total = counts.reduce((sum, n, i) => (active[i] ? sum + n : sum), 0)
    function change(index: number, delta: number) {
        setCounts((previous) =>
            previous.map((n, i) => (i === index ? n + delta : n)),
        )
    }
    return (
        <div className="my-5">
            <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                این صفحه پیش‌نمایش است. تغییرات با خروج از صفحه ذخیره نمی‌شوند.
            </p>
            {days.map((day, i) => (
                <div
                    key={day}
                    className="flex items-center justify-between border-b border-slate-100 py-2"
                >
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            className="size-5 accent-blue-600"
                            checked={active[i]}
                            onChange={() =>
                                setActive((prev) =>
                                    prev.map((v, j) => (i === j ? !v : v)),
                                )
                            }
                        />
                        {day}
                    </label>
                    <div className="flex items-center rounded-xl border border-slate-200">
                        <button
                            aria-label={`افزایش زنگ ${day}`}
                            className="size-11 text-blue-700 disabled:text-slate-400"
                            disabled={!active[i]}
                            onClick={() => change(i, 1)}
                        >
                            +
                        </button>
                        <span className="min-w-7">
                            {active[i] ? fa.format(counts[i]) : '–'}
                        </span>
                        <button
                            aria-label={`کاهش زنگ ${day}`}
                            className="size-11 text-blue-700 disabled:text-slate-400"
                            disabled={!active[i] || counts[i] === 1}
                            onClick={() => change(i, -1)}
                        >
                            −
                        </button>
                    </div>
                </div>
            ))}
            <p
                className="mt-4 rounded-xl bg-blue-50 p-3 text-blue-800"
                aria-live="polite"
            >
                {fa.format(active.filter(Boolean).length)} روز کاری ·{' '}
                {fa.format(total)} زنگ در هفته
            </p>
        </div>
    )
}
