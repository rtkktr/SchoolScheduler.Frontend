import { useState } from 'react'
import {
    PiArrowRight,
    PiCheckCircle,
    PiDownloadSimple,
    PiEye,
    PiFileXlsDuotone,
    PiUploadSimple,
    PiWarningCircle,
    PiX,
} from 'react-icons/pi'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Table from '@/components/ui/Table'
import {
    downloadWorkbook,
    importWorkbook,
    previewWorkbook,
    type ImportSummary,
    type ReviewedWorkbook,
} from '@/services/AcademicTemplateService'
import { Paging, Problems } from './Controls'
import { levels, number, weeklyPeriodsLabel } from './templates'

function Totals({ counts }: { counts: ImportSummary }) {
    return (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
                ['پایه', counts.gradeCount],
                ['رشته', counts.academicTrackCount],
                ['گروه آموزشی', counts.teachingGroupCount],
                ['درس', counts.subjectCount],
                ['ردیف برنامه', counts.planEntryCount],
            ].map(([label, count]) => (
                <div
                    key={label}
                    className="rounded-xl bg-gray-50 p-4 dark:bg-gray-900"
                >
                    <dt className="text-sm">{label}</dt>
                    <dd className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">
                        {number(Number(count))}
                    </dd>
                </div>
            ))}
        </dl>
    )
}

function Preview({
    review,
    busy,
    onConfirm,
}: {
    review: ReviewedWorkbook
    busy: boolean
    onConfirm: () => void
}) {
    const [page, setPage] = useState(1)
    const [confirmed, setConfirmed] = useState(false)
    const size = 20
    return (
        <>
            <div className="mb-5">
                <h2 className="mb-4 text-xl">پیش‌نمایش اطلاعات</h2>
                <Totals counts={review} />
            </div>
            <Table
                aria-label="پیش‌نمایش فایل اکسل"
                className="[&_th]:text-sm! [&_th]:tracking-normal! [&_td]:px-2! [&_th]:px-2! [&_td]:[overflow-wrap:anywhere]"
            >
                <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                        <th>ردیف فایل</th>
                        <th className="hidden md:table-cell">مقطع</th>
                        <th className="hidden md:table-cell">پایه</th>
                        <th className="hidden md:table-cell">رشته</th>
                        <th>عنوان درس</th>
                        <th className="hidden md:table-cell">گروه آموزشی</th>
                        <th>{weeklyPeriodsLabel}</th>
                    </tr>
                </thead>
                <tbody>
                    {review.rows
                        .slice((page - 1) * size, page * size)
                        .map((row) => (
                            <tr key={row.rowNumber}>
                                <td>{number(row.rowNumber)}</td>
                                <td className="hidden md:table-cell">
                                    {levels[row.schoolLevel]}
                                </td>
                                <td className="hidden md:table-cell">
                                    {row.gradeTitle}
                                </td>
                                <td className="hidden md:table-cell">
                                    {row.academicTrackTitle ?? 'بدون رشته'}
                                </td>
                                <td>
                                    <strong className="text-gray-900 dark:text-gray-100">
                                        {row.subjectTitle}
                                    </strong>
                                    <div className="mt-1 text-sm leading-6 md:hidden">
                                        <p>{row.teachingGroupTitle}</p>
                                        <p>
                                            {levels[row.schoolLevel]} ·{' '}
                                            {row.gradeTitle}
                                        </p>
                                        <p>
                                            {row.academicTrackTitle ??
                                                'بدون رشته'}
                                        </p>
                                    </div>
                                </td>
                                <td className="hidden md:table-cell">
                                    {row.teachingGroupTitle}
                                </td>
                                <td>{number(row.weeklyPeriods)}</td>
                            </tr>
                        ))}
                </tbody>
            </Table>
            {review.rows.length > size && (
                <Paging
                    page={page}
                    size={size}
                    total={review.rows.length}
                    onPage={setPage}
                />
            )}
            <div className="mt-6 space-y-4 rounded-xl border border-red-200 p-4 dark:border-red-900">
                <p className="flex items-start gap-2 font-semibold text-red-700 dark:text-red-300">
                    <PiWarningCircle className="mt-1 shrink-0 text-xl" />
                    همه الگوهای آموزشی فعلی حذف می‌شوند و اطلاعات این فایل
                    جایگزین آن‌ها می‌شود. این کار قابل بازگشت نیست.
                </p>
                <label className="flex min-h-11 cursor-pointer items-center gap-3">
                    <input
                        type="checkbox"
                        className="size-5 shrink-0 accent-primary"
                        checked={confirmed}
                        disabled={busy}
                        onChange={(event) => setConfirmed(event.target.checked)}
                    />
                    پیش‌نمایش را بررسی کرده‌ام و جایگزینی همه الگوها را تأیید
                    می‌کنم.
                </label>
                <Button
                    variant="solid"
                    className="bg-red-600! hover:bg-red-700!"
                    icon={<PiUploadSimple />}
                    loading={busy}
                    aria-disabled={!confirmed || busy}
                    disabled={!confirmed || busy}
                    onClick={() => {
                        if (confirmed && !busy) onConfirm()
                    }}
                >
                    جایگزینی همه الگوها
                </Button>
            </div>
        </>
    )
}

export default function WorkbookImport({
    onBack,
    onViewPlan,
}: {
    onBack: () => void
    onViewPlan: () => void
}) {
    const [file, setFile] = useState<File>()
    const [review, setReview] = useState<ReviewedWorkbook>()
    const [result, setResult] = useState<ImportSummary>()
    const [pending, setPending] = useState<'download' | 'preview' | 'import'>()
    const [error, setError] = useState<unknown>()
    const [issue, setIssue] = useState('')
    const busy = Boolean(pending)

    function choose(next?: File) {
        if (busy) return
        setReview(undefined)
        setError(undefined)
        setFile(undefined)
        setIssue('')
        if (!next) return
        if (!/\.xlsx$/i.test(next.name))
            setIssue('یک فایل اکسل با پسوند xlsx انتخاب کنید.')
        else if (!next.size)
            setIssue('فایل خالی است. فایل تکمیل‌شده را انتخاب کنید.')
        else setFile(next)
    }

    async function download() {
        setPending('download')
        setError(undefined)
        try {
            const blob = await downloadWorkbook()
            const link = document.createElement('a')
            link.href = URL.createObjectURL(blob)
            link.download = 'academic-setup-import-template.xlsx'
            link.click()
            setTimeout(() => URL.revokeObjectURL(link.href), 1000)
        } catch (reason) {
            setError(reason)
        } finally {
            setPending(undefined)
        }
    }

    async function preview() {
        if (!file || busy) return
        setPending('preview')
        setError(undefined)
        try {
            setReview(await previewWorkbook(file))
        } catch (reason) {
            setError(reason)
        } finally {
            setPending(undefined)
        }
    }

    async function confirm() {
        if (!review || review.file !== file || busy) return
        setPending('import')
        setError(undefined)
        try {
            setResult(await importWorkbook(review))
        } catch (reason) {
            setError(reason)
        } finally {
            setReview(undefined)
            setPending(undefined)
        }
    }

    return (
        <div className="space-y-5">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Button
                        aria-label="بازگشت به الگوها"
                        icon={<PiArrowRight />}
                        disabled={busy}
                        onClick={onBack}
                    />
                    <h1 className="text-2xl">ورود از اکسل</h1>
                </div>
                {!result && (
                    <Button
                        icon={<PiDownloadSimple />}
                        loading={pending === 'download'}
                        disabled={busy}
                        onClick={download}
                    >
                        دانلود فایل نمونه
                    </Button>
                )}
            </header>
            {result ? (
                <Card bodyClass="space-y-6">
                    <h2
                        role="status"
                        className="flex items-center gap-2 text-xl text-emerald-700 dark:text-emerald-300"
                    >
                        <PiCheckCircle className="text-3xl" />
                        الگوها با موفقیت جایگزین شدند.
                    </h2>
                    <Totals counts={result} />
                    <Button variant="solid" onClick={onViewPlan}>
                        مشاهده برنامه درسی
                    </Button>
                </Card>
            ) : (
                <>
                    <Card bodyClass="space-y-5">
                        {!review && (
                            <>
                                <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                    <PiWarningCircle className="mt-1 shrink-0 text-xl" />
                                    <p>
                                        با ثبت نهایی، تمام الگوهای آموزشی فعلی
                                        با محتوای فایل جایگزین می‌شوند.
                                        پیش‌نمایش تغییری در اطلاعات ایجاد
                                        نمی‌کند.
                                    </p>
                                </div>
                                <div>
                                    <h2 className="mb-2 text-lg">
                                        آماده‌سازی فایل
                                    </h2>
                                    <ul className="list-inside list-disc space-y-1 text-sm leading-7">
                                        <li>
                                            در برگه اول فایل نمونه، حداکثر ۱٬۰۰۰
                                            ردیف وارد کنید. عنوان ستون‌ها را
                                            تغییر ندهید.
                                        </li>
                                        <li>
                                            ستون «رشته» می‌تواند خالی باشد. برای
                                            پایه‌های هفتم تا دوازدهم، مقطع
                                            به‌صورت خودکار تشخیص داده می‌شود.
                                        </li>
                                        <li>
                                            در ستون «{weeklyPeriodsLabel}» عدد
                                            صحیحی از ۱ تا ۴۰ وارد کنید. مجموع
                                            ضرایب هر پایه و رشته نباید بیشتر از
                                            ۴۰ باشد.
                                        </li>
                                    </ul>
                                </div>
                            </>
                        )}
                        {!file ? (
                            <label className="relative grid cursor-pointer justify-items-center gap-2 rounded-2xl border-2 border-dashed border-gray-300 p-7 text-center hover:border-primary focus-within:ring-2 focus-within:ring-primary dark:border-gray-600">
                                <PiFileXlsDuotone className="text-5xl text-emerald-600" />
                                <span className="font-bold text-gray-900 dark:text-gray-100">
                                    انتخاب فایل اکسل
                                </span>
                                <span className="text-sm">
                                    فایل با پسوند xlsx را اینجا رها کنید یا برای
                                    انتخاب کلیک کنید.
                                </span>
                                <input
                                    type="file"
                                    aria-label="انتخاب فایل اکسل"
                                    accept=".xlsx"
                                    disabled={busy}
                                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                    onChange={(event) =>
                                        choose(event.target.files?.[0])
                                    }
                                />
                            </label>
                        ) : (
                            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-900">
                                <PiFileXlsDuotone className="shrink-0 text-3xl text-emerald-600" />
                                <bdi className="min-w-0 flex-1 break-all font-bold">
                                    {file.name}
                                </bdi>
                                <Button
                                    disabled={busy}
                                    icon={<PiX />}
                                    onClick={() => choose()}
                                >
                                    تغییر فایل
                                </Button>
                            </div>
                        )}
                        {issue && (
                            <p
                                role="alert"
                                className="text-red-700 dark:text-red-300"
                            >
                                {issue}
                            </p>
                        )}
                        {!!error && <Problems error={error} />}
                        {!review && file && (
                            <Button
                                variant="solid"
                                disabled={busy}
                                icon={<PiEye />}
                                loading={pending === 'preview'}
                                onClick={preview}
                            >
                                نمایش پیش‌نمایش
                            </Button>
                        )}
                    </Card>
                    {review && (
                        <Card>
                            <Preview
                                review={review}
                                busy={busy}
                                onConfirm={confirm}
                            />
                        </Card>
                    )}
                </>
            )}
        </div>
    )
}
