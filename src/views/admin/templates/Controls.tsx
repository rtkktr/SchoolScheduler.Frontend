import useSWR from 'swr'
import { PiCaretLeft, PiCaretRight, PiWarningCircle } from 'react-icons/pi'
import Button from '@/components/ui/Button'
import Select from '@/components/ui/Select'
import {
    getReferences,
    type ReferenceKind,
} from '@/services/AcademicTemplateService'
import { number, referenceTitle, sections } from './templates'
import { describeError } from './errors'

export function Problems({
    error,
    retry,
}: {
    error: unknown
    retry?: () => void
}) {
    return (
        <div
            role="alert"
            className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200"
        >
            <div className="flex items-start gap-2">
                <PiWarningCircle className="mt-1 shrink-0 text-xl" />
                <ul className="max-h-60 space-y-2 overflow-auto text-start [overflow-wrap:anywhere]">
                    {describeError(error).map((text, index) => (
                        <li key={index}>{text}</li>
                    ))}
                </ul>
            </div>
            {retry && (
                <Button className="mt-3" onClick={retry}>
                    تلاش دوباره
                </Button>
            )}
        </div>
    )
}

type ReferenceProps = {
    kind: ReferenceKind
    value: string
    onChange: (value: string) => void
    label: string
    inputId?: string
    filter?: boolean
    invalid?: boolean
    disabled?: boolean
}

export function ReferenceSelect({
    kind,
    label,
    inputId,
    value,
    onChange,
    filter,
    invalid,
    disabled,
}: ReferenceProps) {
    const { data, isLoading, error, mutate } = useSWR(
        ['template-options', kind],
        ([, key]) => getReferences(key),
        { shouldRetryOnError: false },
    )
    const options = (data ?? []).map((row) => ({
        value: row.id,
        label: referenceTitle(row),
    }))
    if (filter && kind === 'tracks')
        options.unshift({ value: 'none', label: 'بدون رشته' })
    const optional = filter || kind === 'tracks'
    if (error) return <Problems error={error} retry={() => void mutate()} />
    return (
        <div className="min-w-0">
            <Select<{ value: string; label: string }>
                isRtl
                isSearchable
                inputId={inputId}
                aria-label={label}
                isClearable={optional}
                isLoading={isLoading}
                isDisabled={disabled || isLoading}
                value={options.find((option) => option.value === value) ?? null}
                options={options}
                invalid={invalid}
                placeholder={
                    filter ? label : optional ? 'بدون رشته' : `انتخاب ${label}`
                }
                noOptionsMessage={() => 'موردی پیدا نشد'}
                loadingMessage={() => 'در حال دریافت…'}
                menuPlacement="auto"
                maxMenuHeight={220}
                onChange={(option) => onChange(option?.value ?? '')}
            />
            {!optional && data?.length === 0 && (
                <p className="mt-2 text-sm">
                    ابتدا در بخش «{sections[kind].title}» یک مورد ثبت کنید.
                </p>
            )}
        </div>
    )
}

type PagingProps = {
    page: number
    size: number
    total: number
    onPage: (page: number) => void
    onSize?: (size: number) => void
}

export function Paging({ page, size, total, onPage, onSize }: PagingProps) {
    const last = Math.ceil(total / size)
    return (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 p-4 text-sm dark:border-gray-700">
            <span aria-live="polite">
                نمایش {number((page - 1) * size + 1)} تا{' '}
                {number(Math.min(page * size, total))} از {number(total)} ردیف
            </span>
            <div className="flex items-center gap-2">
                {onSize && (
                    <select
                        className="h-11 cursor-pointer rounded-xl bg-gray-100 px-2 font-semibold dark:bg-gray-700"
                        aria-label="تعداد در صفحه"
                        value={size}
                        onChange={(event) => onSize(Number(event.target.value))}
                    >
                        {[10, 20, 50].map((n) => (
                            <option key={n} value={n}>
                                {number(n)} ردیف
                            </option>
                        ))}
                    </select>
                )}
                <Button
                    aria-label="صفحه قبل"
                    aria-disabled={page === 1}
                    disabled={page === 1}
                    icon={<PiCaretRight />}
                    onClick={() => onPage(page - 1)}
                />
                <span>
                    {number(page)} از {number(last)}
                </span>
                <Button
                    aria-label="صفحه بعد"
                    aria-disabled={page >= last}
                    disabled={page >= last}
                    icon={<PiCaretLeft />}
                    onClick={() => onPage(page + 1)}
                />
            </div>
        </footer>
    )
}
