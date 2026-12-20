import { useEffect, useState } from 'react'
import useSWR from 'swr'
import {
    PiArrowsClockwise,
    PiBooksDuotone,
    PiCheckCircle,
    PiFunnelX,
    PiMagnifyingGlass,
    PiPencilSimple,
    PiPlus,
    PiTrash,
    PiX,
} from 'react-icons/pi'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Spinner from '@/components/ui/Spinner'
import Table from '@/components/ui/Table'
import {
    listTemplates,
    type Kind,
    type Template,
} from '@/services/AcademicTemplateService'
import {
    itemTitle,
    levels,
    number,
    queryFor,
    sections,
    weeklyPeriodsLabel,
} from './templates'
import { Paging, Problems, ReferenceSelect } from './Controls'
import TemplatePanel, { type Selection } from './TemplatePanel'

function Results({
    kind,
    rows,
    select,
}: {
    kind: Kind
    rows: Template[]
    select: (selection: Selection) => void
}) {
    return (
        <Table
            aria-label={sections[kind].title}
            className="[&_th]:text-sm! [&_th]:tracking-normal! [&_td]:px-4! [&_th]:px-4!"
        >
            <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                    <th>
                        {kind === 'plan'
                            ? 'درس'
                            : 'عنوان ' + sections[kind].item}
                    </th>
                    {kind === 'grades' && <th>مقطع تحصیلی</th>}
                    {kind === 'subjects' && <th>گروه آموزشی</th>}
                    {kind === 'plan' && (
                        <>
                            <th className="hidden md:table-cell">پایه</th>
                            <th className="hidden md:table-cell">رشته</th>
                            <th className="hidden xl:table-cell">
                                گروه آموزشی
                            </th>
                            <th>{weeklyPeriodsLabel}</th>
                        </>
                    )}
                    <th className="text-end!">عملیات</th>
                </tr>
            </thead>
            <tbody>
                {rows.map((row) => {
                    const name = itemTitle(row)
                    return (
                        <tr key={row.id} className="[overflow-wrap:anywhere]">
                            <td>
                                <button
                                    className="min-h-11 text-start font-bold text-gray-900 hover:text-primary dark:text-gray-100"
                                    aria-label={`جزئیات ${name}`}
                                    onClick={() =>
                                        select({ mode: 'details', id: row.id })
                                    }
                                >
                                    {'title' in row
                                        ? row.title
                                        : row.subjectTemplateTitle}
                                </button>
                                {'weeklyPeriods' in row && (
                                    <>
                                        <p className="text-sm md:hidden">
                                            {row.gradeTemplateTitle} ·{' '}
                                            {row.academicTrackTemplateTitle ??
                                                'بدون رشته'}
                                        </p>
                                        <p className="text-sm xl:hidden">
                                            {row.teachingGroupTemplateTitle}
                                        </p>
                                    </>
                                )}
                            </td>
                            {'schoolLevel' in row && (
                                <td>
                                    <span className="rounded-lg bg-primary-subtle px-2 py-1 text-sm font-semibold text-primary-deep dark:text-blue-300">
                                        {levels[row.schoolLevel]}
                                    </span>
                                </td>
                            )}
                            {'teachingGroupTemplateTitle' in row &&
                                'title' in row && (
                                    <td>{row.teachingGroupTemplateTitle}</td>
                                )}
                            {'weeklyPeriods' in row && (
                                <>
                                    <td className="hidden md:table-cell">
                                        {row.gradeTemplateTitle}
                                    </td>
                                    <td className="hidden md:table-cell">
                                        {row.academicTrackTemplateTitle ??
                                            'بدون رشته'}
                                    </td>
                                    <td className="hidden xl:table-cell">
                                        {row.teachingGroupTemplateTitle}
                                    </td>
                                    <td className="font-bold text-gray-800 dark:text-gray-100">
                                        {number(row.weeklyPeriods)}
                                    </td>
                                </>
                            )}
                            <td className="w-28">
                                <div className="flex justify-end">
                                    <Button
                                        variant="plain"
                                        icon={<PiPencilSimple />}
                                        title="ویرایش"
                                        aria-label={`ویرایش ${name}`}
                                        onClick={() =>
                                            select({ mode: 'edit', id: row.id })
                                        }
                                    />
                                    <Button
                                        variant="plain"
                                        className="text-red-600!"
                                        icon={<PiTrash />}
                                        title="حذف"
                                        aria-label={`حذف ${name}`}
                                        onClick={() =>
                                            select({
                                                mode: 'delete',
                                                id: row.id,
                                            })
                                        }
                                    />
                                </div>
                            </td>
                        </tr>
                    )
                })}
            </tbody>
        </Table>
    )
}

export default function TemplateList({ kind }: { kind: Kind }) {
    const [page, setPage] = useState(1)
    const [size, setSize] = useState(10)
    const [search, setSearch] = useState('')
    const [term, setTerm] = useState('')
    const [filter, setFilter] = useState('')
    const [track, setTrack] = useState('')
    const [selection, setSelection] = useState<Selection>()
    const [message, setMessage] = useState('')
    const params = queryFor(kind, page, size, term, filter, track)
    const { data, error, mutate, isLoading } = useSWR(
        ['templates', kind, params],
        ([, key, query]) => listTemplates(key, query),
        { shouldRetryOnError: false },
    )
    const filtered = Boolean(search || filter || track)
    const { item, description, title } = sections[kind]

    useEffect(() => {
        if (search.trim() === term) return
        const timer = setTimeout(() => {
            setTerm(search.trim())
            setPage(1)
        }, 350)
        return () => clearTimeout(timer)
    }, [search, term])

    useEffect(() => {
        if (data && page > 1 && data.items.length === 0)
            setPage(Math.max(1, Math.ceil(data.totalCount / size)))
    }, [data, page, size])

    function reset() {
        setSearch('')
        setTerm('')
        setFilter('')
        setTrack('')
        setPage(1)
    }

    function saved(notice: string) {
        setSelection(undefined)
        setMessage(notice)
        void mutate()
    }

    return (
        <>
            <Card bodyClass="p-0!">
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl">{title}</h2>
                            {data && (
                                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-sm font-semibold dark:bg-gray-700">
                                    {number(data.totalCount)}
                                </span>
                            )}
                        </div>
                        <p className="mt-1 text-sm">{description}</p>
                    </div>
                    <Button
                        variant="solid"
                        icon={<PiPlus />}
                        onClick={() => setSelection({ mode: 'create' })}
                    >
                        افزودن {item}
                    </Button>
                </div>
                {message && (
                    <div
                        role="status"
                        className="mx-5 mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                    >
                        <PiCheckCircle className="text-xl" />
                        {message}
                        <button
                            aria-label="بستن پیام"
                            className="ms-auto grid size-11 place-items-center"
                            onClick={() => setMessage('')}
                        >
                            <PiX />
                        </button>
                    </div>
                )}
                <div className="flex flex-wrap items-start gap-3 px-5 pb-5">
                    {kind !== 'plan' && (
                        <div className="min-w-0 flex-[1_1_210px]">
                            <Input
                                aria-label="جستجو در عنوان"
                                placeholder={`جستجو در ${title}`}
                                prefix={
                                    <PiMagnifyingGlass className="text-xl" />
                                }
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>
                    )}
                    {kind === 'grades' && (
                        <select
                            aria-label="مقطع تحصیلی"
                            className="h-12 flex-[0_1_200px] cursor-pointer rounded-xl bg-gray-100 px-3 font-semibold dark:bg-gray-700"
                            value={filter}
                            onChange={(event) => {
                                setFilter(event.target.value)
                                setPage(1)
                            }}
                        >
                            <option value="">همه مقاطع</option>
                            <option value="1">{levels[1]}</option>
                            <option value="2">{levels[2]}</option>
                        </select>
                    )}
                    {(kind === 'subjects' || kind === 'plan') && (
                        <div className="min-w-0 flex-[1_1_210px]">
                            <ReferenceSelect
                                filter
                                kind={kind === 'subjects' ? 'groups' : 'grades'}
                                label={
                                    kind === 'subjects'
                                        ? 'همه گروه‌ها'
                                        : 'همه پایه‌ها'
                                }
                                value={filter}
                                onChange={(value) => {
                                    setFilter(value)
                                    setPage(1)
                                }}
                            />
                        </div>
                    )}
                    {kind === 'plan' && (
                        <div className="min-w-0 flex-[1_1_210px]">
                            <ReferenceSelect
                                filter
                                kind="tracks"
                                label="همه رشته‌ها"
                                value={track}
                                onChange={(value) => {
                                    setTrack(value)
                                    setPage(1)
                                }}
                            />
                        </div>
                    )}
                    {filtered ? (
                        <Button
                            title="حذف فیلترها"
                            aria-label="حذف فیلترها"
                            icon={<PiFunnelX />}
                            onClick={reset}
                        />
                    ) : (
                        <Button
                            title="به‌روزرسانی فهرست"
                            aria-label="به‌روزرسانی فهرست"
                            icon={<PiArrowsClockwise />}
                            disabled={isLoading}
                            onClick={() => void mutate()}
                        />
                    )}
                </div>
                {error ? (
                    <div className="p-5">
                        <Problems error={error} retry={() => void mutate()} />
                    </div>
                ) : !data || isLoading ? (
                    <div
                        role="status"
                        className="flex justify-center gap-3 py-16"
                    >
                        <Spinner />
                        در حال دریافت اطلاعات…
                    </div>
                ) : data.items.length === 0 ? (
                    <div className="grid justify-items-center gap-3 border-t border-gray-100 px-5 py-14 text-center dark:border-gray-700">
                        <span className="grid size-16 place-items-center rounded-2xl bg-primary-subtle text-4xl text-primary">
                            {filtered ? (
                                <PiMagnifyingGlass />
                            ) : (
                                <PiBooksDuotone />
                            )}
                        </span>
                        <h3 className="text-lg">
                            {filtered
                                ? 'موردی پیدا نشد'
                                : 'هنوز موردی ثبت نشده است'}
                        </h3>
                        {filtered ? (
                            <Button onClick={reset}>نمایش همه</Button>
                        ) : (
                            <p>
                                از «افزودن {item}» یا «ورود از اکسل» استفاده
                                کنید.
                            </p>
                        )}
                    </div>
                ) : (
                    <>
                        <Results
                            kind={kind}
                            rows={data.items}
                            select={setSelection}
                        />
                        <Paging
                            page={page}
                            size={size}
                            total={data.totalCount}
                            onPage={setPage}
                            onSize={(n) => {
                                setSize(n)
                                setPage(1)
                            }}
                        />
                    </>
                )}
            </Card>
            {selection && (
                <TemplatePanel
                    kind={kind}
                    selection={selection}
                    onClose={() => setSelection(undefined)}
                    onSaved={saved}
                />
            )}
        </>
    )
}
