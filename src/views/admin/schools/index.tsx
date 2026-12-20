import { useEffect, useState } from 'react'
import useSWR, { SWRConfig } from 'swr'
import {
    PiArrowsClockwise,
    PiBuildingsDuotone,
    PiCaretDown,
    PiCaretLeft,
    PiCaretRight,
    PiFunnelX,
    PiMagnifyingGlass,
    PiPlus,
    PiUserCircle,
    PiX,
} from 'react-icons/pi'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Spinner from '@/components/ui/Spinner'
import Table from '@/components/ui/Table'
import {
    getSchools,
    schoolError,
    type SchoolQuery,
} from '@/services/SchoolService'
import { SchoolIcon, Status } from './SchoolInfo'
import { levels } from './labels'
import SchoolPanel from './SchoolPanel'
import type { ReactNode } from 'react'

const number = new Intl.NumberFormat('fa-IR')
const initial: SchoolQuery = { page: 1, pageSize: 10 }

function Filter({
    label,
    value,
    onChange,
    children,
}: {
    label: string
    value: string | number
    onChange: (value: string) => void
    children: ReactNode
}) {
    return (
        <label className="relative flex items-center">
            <select
                className="input h-12 cursor-pointer pe-9"
                aria-label={label}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            >
                {children}
            </select>
            <PiCaretDown className="pointer-events-none absolute end-3" />
        </label>
    )
}

function SchoolList() {
    const [query, setQuery] = useState(initial)
    const [search, setSearch] = useState('')
    const [selected, setSelected] = useState<string>()
    const { data, isLoading, error, mutate } = useSWR(
        ['schools', query],
        ([, params]) => getSchools(params),
        { shouldRetryOnError: false },
    )
    const { page, pageSize, level, isActive } = query
    const total = data?.totalCount ?? 0
    const filtered = Boolean(query.search || level || isActive !== undefined)
    const lastPage = Math.max(1, Math.ceil(total / pageSize))

    const filter = (fields: Partial<SchoolQuery>) =>
        setQuery((current) => ({ ...current, ...fields, page: 1 }))

    useEffect(() => {
        const value = search.trim() || undefined
        if (value === query.search) return
        const timer = setTimeout(() => filter({ search: value }), 350)
        return () => clearTimeout(timer)
    }, [search, query.search])

    // A status change can remove the last school from a filtered page.
    useEffect(() => {
        if (data && page > lastPage) {
            setQuery((current) => ({ ...current, page: lastPage }))
        }
    }, [data, lastPage, page])

    const clear = () => {
        setSearch('')
        setQuery({ ...initial, pageSize })
    }

    return (
        <section
            aria-label="مدیریت مدارس"
            className="mx-auto w-full max-w-7xl pb-6 text-base"
        >
            <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl">مدیریت مدارس</h1>
                    <p className="mt-1 hidden text-sm sm:block">
                        مشخصات مدارس و حساب مدیران مدرسه
                    </p>
                </div>
                <Button
                    variant="solid"
                    icon={<PiPlus />}
                    onClick={() => setSelected('new')}
                >
                    افزودن مدرسه
                </Button>
            </header>
            <Card bodyClass="p-0!" className="overflow-hidden">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 sm:p-5 xl:grid-cols-[1fr_auto_auto]">
                    <div>
                        <Input
                            aria-label="جستجوی مدارس"
                            placeholder="نام مدرسه یا نام کاربری مدیر"
                            value={search}
                            prefix={<PiMagnifyingGlass className="text-xl" />}
                            suffix={
                                search && (
                                    <button
                                        aria-label="پاک کردن جستجو"
                                        className="grid size-8 place-items-center"
                                        onClick={() => setSearch('')}
                                    >
                                        <PiX />
                                    </button>
                                )
                            }
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                    <div className="col-span-2 row-start-2 grid grid-cols-2 gap-3 xl:col-span-1 xl:row-auto xl:grid-cols-[180px_170px]">
                        <Filter
                            label="دوره تحصیلی"
                            value={level ?? ''}
                            onChange={(value) =>
                                filter({
                                    level:
                                        value === '1'
                                            ? 1
                                            : value === '2'
                                              ? 2
                                              : undefined,
                                })
                            }
                        >
                            <option value="">همه دوره‌ها</option>
                            <option value="1">{levels[1]}</option>
                            <option value="2">{levels[2]}</option>
                        </Filter>
                        <Filter
                            label="وضعیت مدرسه"
                            value={isActive?.toString() ?? ''}
                            onChange={(value) =>
                                filter({
                                    isActive: value
                                        ? value === 'true'
                                        : undefined,
                                })
                            }
                        >
                            <option value="">همه وضعیت‌ها</option>
                            <option value="true">فعال</option>
                            <option value="false">غیرفعال</option>
                        </Filter>
                    </div>
                    {filtered ? (
                        <Button
                            aria-label="حذف فیلترها"
                            title="حذف فیلترها"
                            icon={<PiFunnelX />}
                            onClick={clear}
                        />
                    ) : (
                        <Button
                            aria-label="به‌روزرسانی فهرست"
                            title="به‌روزرسانی فهرست"
                            icon={<PiArrowsClockwise />}
                            disabled={isLoading}
                            onClick={() => void mutate()}
                        />
                    )}
                </div>
                {error ? (
                    <div
                        role="alert"
                        className="grid justify-items-center gap-4 px-4 py-16 text-center"
                    >
                        {schoolError(error)}
                        <Button onClick={() => void mutate()}>
                            تلاش دوباره
                        </Button>
                    </div>
                ) : isLoading || !data ? (
                    <div
                        role="status"
                        className="flex items-center justify-center gap-3 py-20"
                    >
                        <Spinner /> در حال دریافت مدارس…
                    </div>
                ) : total === 0 ? (
                    <div className="grid justify-items-center gap-3 border-t border-gray-100 px-5 py-16 text-center dark:border-gray-700">
                        <span className="grid size-20 place-items-center rounded-3xl bg-primary-subtle text-5xl text-primary">
                            {filtered ? (
                                <PiMagnifyingGlass />
                            ) : (
                                <PiBuildingsDuotone />
                            )}
                        </span>
                        <h2 className="mt-2 text-xl">
                            {filtered
                                ? 'مدرسه‌ای پیدا نشد'
                                : 'هنوز مدرسه‌ای ثبت نشده است'}
                        </h2>
                        {filtered ? (
                            <Button onClick={clear}>نمایش همه مدارس</Button>
                        ) : (
                            <p>
                                با «افزودن مدرسه» اولین مدرسه و حساب مدیر آن را
                                ثبت کنید.
                            </p>
                        )}
                    </div>
                ) : (
                    <>
                        <Table
                            aria-label="فهرست مدارس"
                            className="[&_th]:text-sm! [&_th]:tracking-normal! [&_td]:px-4! [&_th]:px-4!"
                        >
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th>نام مدرسه</th>
                                    <th className="hidden md:table-cell">
                                        دوره تحصیلی
                                    </th>
                                    <th className="hidden lg:table-cell">
                                        نام کاربری مدیر
                                    </th>
                                    <th className="hidden sm:table-cell">
                                        وضعیت مدرسه
                                    </th>
                                    <th className="text-end!">عملیات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.items.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="hidden sm:block">
                                                    <SchoolIcon
                                                        level={item.level}
                                                    />
                                                </div>
                                                <div className="max-w-[40vw] space-y-1 lg:max-w-xs">
                                                    <button
                                                        className="text-start font-bold text-gray-900 hover:text-primary dark:text-gray-100 [overflow-wrap:anywhere]"
                                                        onClick={() =>
                                                            setSelected(item.id)
                                                        }
                                                    >
                                                        {item.name}
                                                    </button>
                                                    <p className="text-sm md:hidden">
                                                        {levels[item.level]}
                                                    </p>
                                                    <bdi className="block text-sm lg:hidden [overflow-wrap:anywhere]">
                                                        {item.managerUsername}
                                                    </bdi>
                                                    <div className="sm:hidden">
                                                        <Status
                                                            active={
                                                                item.isActive
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="hidden md:table-cell">
                                            {levels[item.level]}
                                        </td>
                                        <td className="hidden lg:table-cell">
                                            <span className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                                                <PiUserCircle className="shrink-0 text-xl text-gray-400" />
                                                <bdi className="max-w-48 break-all">
                                                    {item.managerUsername}
                                                </bdi>
                                            </span>
                                        </td>
                                        <td className="hidden sm:table-cell">
                                            <Status active={item.isActive} />
                                        </td>
                                        <td className="text-end">
                                            <Button
                                                variant="plain"
                                                className="px-2! text-primary!"
                                                icon={<PiCaretLeft />}
                                                iconAlignment="end"
                                                aria-label={`مدیریت ${item.name}`}
                                                onClick={() =>
                                                    setSelected(item.id)
                                                }
                                            >
                                                مدیریت
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 p-4 text-sm dark:border-gray-700">
                            <span aria-live="polite">
                                نمایش {number.format((page - 1) * pageSize + 1)}{' '}
                                تا{' '}
                                {number.format(
                                    Math.min(page * pageSize, total),
                                )}{' '}
                                از {number.format(total)} مدرسه
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                                <Filter
                                    label="تعداد در صفحه"
                                    value={pageSize}
                                    onChange={(value) =>
                                        filter({ pageSize: Number(value) })
                                    }
                                >
                                    {[10, 20, 50].map((size) => (
                                        <option key={size} value={size}>
                                            {number.format(size)} ردیف
                                        </option>
                                    ))}
                                </Filter>
                                <Button
                                    aria-label="صفحه قبل"
                                    aria-disabled={page === 1}
                                    disabled={page === 1}
                                    icon={<PiCaretRight />}
                                    onClick={() =>
                                        setQuery({ ...query, page: page - 1 })
                                    }
                                />
                                <span className="px-2" aria-label="صفحه فعلی">
                                    {number.format(page)} از{' '}
                                    {number.format(lastPage)}
                                </span>
                                <Button
                                    aria-label="صفحه بعد"
                                    aria-disabled={page >= lastPage}
                                    disabled={page >= lastPage}
                                    icon={<PiCaretLeft />}
                                    onClick={() =>
                                        setQuery({ ...query, page: page + 1 })
                                    }
                                />
                            </div>
                        </footer>
                    </>
                )}
            </Card>
            {selected && (
                <SchoolPanel
                    id={selected}
                    onClose={() => setSelected(undefined)}
                    onSaved={(id) => {
                        setSelected(id)
                        void mutate()
                    }}
                />
            )}
        </section>
    )
}

// Scope school data to the open admin screen, including across sign-outs.
export default function Schools() {
    return (
        <SWRConfig value={{ provider: () => new Map() }}>
            <SchoolList />
        </SWRConfig>
    )
}
