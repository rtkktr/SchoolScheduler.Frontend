import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import useSWR from 'swr'
import { PiPencilSimple, PiTrash, PiWarningCircle, PiX } from 'react-icons/pi'
import Button from '@/components/ui/Button'
import Drawer from '@/components/ui/Drawer'
import Input from '@/components/ui/Input'
import { FormItem } from '@/components/ui/Form'
import Spinner from '@/components/ui/Spinner'
import {
    deleteTemplate,
    getTemplate,
    saveTemplate,
    type Kind,
    type ReferenceKind,
    type TemplateDetails,
} from '@/services/AcademicTemplateService'
import {
    date,
    itemTitle,
    levels,
    number,
    sections,
    weeklyPeriodsLabel,
} from './templates'
import { Problems, ReferenceSelect } from './Controls'
import {
    formSchema,
    formValues,
    templateInput,
    type FormValues,
} from './formModel'

type Mode = 'create' | 'details' | 'edit' | 'delete'
export type Selection =
    | { mode: 'create' }
    | { mode: Exclude<Mode, 'create'>; id: string }
type Props = {
    kind: Kind
    selection: Selection
    onClose: () => void
    onSaved: (message: string) => void
}

const verbs = {
    create: 'افزودن',
    details: 'جزئیات',
    edit: 'ویرایش',
    delete: 'حذف',
}
const references = {
    teachingGroupTemplateId: 'groups',
    gradeTemplateId: 'grades',
    academicTrackTemplateId: 'tracks',
    subjectTemplateId: 'subjects',
} as const satisfies Record<string, ReferenceKind>

function Information({ row }: { row: TemplateDetails }) {
    const lines: [string, string][] = []
    if ('title' in row) lines.push(['عنوان', row.title])
    if ('schoolLevel' in row) lines.push(['مقطع', levels[row.schoolLevel]])
    if ('weeklyPeriods' in row)
        lines.push(
            ['پایه', row.gradeTemplateTitle],
            ['رشته', row.academicTrackTemplateTitle ?? 'بدون رشته'],
            ['درس', row.subjectTemplateTitle],
            [weeklyPeriodsLabel, number(row.weeklyPeriods)],
        )
    if ('teachingGroupTemplateTitle' in row)
        lines.push(['گروه آموزشی', row.teachingGroupTemplateTitle])
    lines.push(['تاریخ ثبت', date(new Date(row.createDate))])
    if (row.updateDate)
        lines.push(['آخرین ویرایش', date(new Date(row.updateDate))])
    return (
        <dl className="divide-y divide-gray-100 dark:divide-gray-700">
            {lines.map(([label, text]) => (
                <div
                    key={label}
                    className="flex items-start justify-between gap-5 py-4"
                >
                    <dt className="shrink-0">{label}</dt>
                    <dd className="text-end font-bold text-gray-900 dark:text-gray-100 [overflow-wrap:anywhere]">
                        <bdi>{text}</bdi>
                    </dd>
                </div>
            ))}
        </dl>
    )
}

function Editor({
    kind,
    row,
    busy,
    onCancel,
    onSave,
}: {
    kind: Kind
    row?: TemplateDetails
    busy: boolean
    onCancel: () => void
    onSave: (values: FormValues) => Promise<void>
}) {
    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        defaultValues: formValues(row),
        resolver: zodResolver(formSchema(kind)),
    })
    const select = (name: keyof typeof references, label: string) => (
        <FormItem
            htmlFor={name}
            label={label}
            invalid={!!errors[name]}
            errorMessage={errors[name]?.message}
        >
            <Controller
                control={control}
                name={name}
                render={({ field }) => (
                    <ReferenceSelect
                        inputId={name}
                        kind={references[name]}
                        label={label}
                        invalid={!!errors[name]}
                        disabled={busy}
                        value={field.value ?? ''}
                        onChange={field.onChange}
                    />
                )}
            />
        </FormItem>
    )
    return (
        <form noValidate onSubmit={handleSubmit(onSave)}>
            <fieldset disabled={busy}>
                {kind === 'plan' ? (
                    <>
                        {select('gradeTemplateId', 'پایه')}
                        {select('academicTrackTemplateId', 'رشته (اختیاری)')}
                        {select('subjectTemplateId', 'درس')}
                        <FormItem
                            htmlFor="weeklyPeriods"
                            label={weeklyPeriodsLabel}
                            invalid={!!errors.weeklyPeriods}
                            errorMessage={errors.weeklyPeriods?.message}
                        >
                            <Input
                                id="weeklyPeriods"
                                placeholder="۱ تا ۴۰"
                                inputMode="numeric"
                                {...register('weeklyPeriods')}
                            />
                        </FormItem>
                    </>
                ) : (
                    <>
                        <FormItem
                            htmlFor="title"
                            label={`عنوان ${sections[kind].item}`}
                            invalid={!!errors.title}
                            errorMessage={errors.title?.message}
                        >
                            <Input
                                id="title"
                                autoComplete="off"
                                {...register('title')}
                            />
                        </FormItem>
                        {kind === 'grades' && (
                            <fieldset className="mb-6">
                                <legend className="mb-2 font-semibold">
                                    مقطع تحصیلی
                                </legend>
                                <div className="grid grid-cols-2 gap-3">
                                    {([1, 2] as const).map((level) => (
                                        <label
                                            key={level}
                                            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 text-sm font-bold has-checked:border-primary has-checked:bg-primary-subtle has-checked:text-primary dark:border-gray-600"
                                        >
                                            <input
                                                type="radio"
                                                value={level}
                                                {...register('schoolLevel')}
                                                className="accent-primary"
                                            />
                                            {levels[level]}
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                        )}
                        {kind === 'subjects' &&
                            select('teachingGroupTemplateId', 'گروه آموزشی')}
                    </>
                )}
            </fieldset>
            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-700">
                <Button type="button" disabled={busy} onClick={onCancel}>
                    انصراف
                </Button>
                <Button type="submit" variant="solid" loading={busy}>
                    {row ? 'ذخیره تغییرات' : `ثبت ${sections[kind].item}`}
                </Button>
            </div>
        </form>
    )
}

export default function TemplatePanel({
    kind,
    selection,
    onClose,
    onSaved,
}: Props) {
    const [mode, setMode] = useState<Mode>(selection.mode)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<unknown>()
    const {
        data: row,
        error: loadError,
        isValidating,
        mutate,
    } = useSWR(
        selection.mode === 'create' ? null : ['template', kind, selection.id],
        ([, type, id]) => getTemplate(type, id),
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
            dedupingInterval: 0,
            shouldRetryOnError: false,
        },
    )
    const noun = sections[kind].item
    const title = `${verbs[mode]} ${noun}`
    const cancel = () => {
        if (busy) return
        setError(undefined)
        if (selection.mode === 'details' && mode !== 'details')
            setMode('details')
        else onClose()
    }

    async function perform(change: () => Promise<unknown>, message: string) {
        if (busy) return
        setError(undefined)
        setBusy(true)
        try {
            await change()
            onSaved(message)
        } catch (reason) {
            setError(reason)
        } finally {
            setBusy(false)
        }
    }

    return (
        <Drawer
            isOpen
            placement="left"
            width={480}
            contentLabel={title}
            closable={false}
            overlayClassName="bg-black/45!"
            className="[&_.drawer-content]:max-w-full"
            headerClass="[&>span]:w-full"
            bodyClass="text-base"
            shouldCloseOnOverlayClick={mode === 'details'}
            shouldCloseOnEsc={!busy}
            title={
                <span className="flex items-center justify-between gap-2">
                    <span className="text-xl font-bold text-gray-900 dark:text-gray-100">
                        {title}
                    </span>
                    <Button
                        variant="plain"
                        icon={<PiX />}
                        aria-label="بستن"
                        disabled={busy}
                        onClick={onClose}
                    />
                </span>
            }
            onRequestClose={cancel}
        >
            {loadError ? (
                <Problems error={loadError} retry={() => void mutate()} />
            ) : mode !== 'create' && (!row || isValidating) ? (
                <div role="status" className="flex justify-center gap-3 py-12">
                    <Spinner />
                    در حال دریافت اطلاعات…
                </div>
            ) : mode === 'details' && row ? (
                <>
                    <Information row={row} />
                    <div className="mt-6 flex justify-between gap-3">
                        <Button
                            className="text-red-600!"
                            icon={<PiTrash />}
                            onClick={() => setMode('delete')}
                        >
                            حذف
                        </Button>
                        <Button
                            variant="solid"
                            icon={<PiPencilSimple />}
                            onClick={() => setMode('edit')}
                        >
                            ویرایش
                        </Button>
                    </div>
                </>
            ) : mode === 'delete' && row ? (
                <>
                    <div className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200">
                        <PiWarningCircle className="mb-2 text-3xl" />
                        <p className="leading-8 [overflow-wrap:anywhere]">
                            «{itemTitle(row)}» حذف شود؟ این کار قابل بازگشت
                            نیست.
                        </p>
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                        <Button disabled={busy} onClick={cancel}>
                            انصراف
                        </Button>
                        <Button
                            variant="solid"
                            className="bg-red-600! hover:bg-red-700!"
                            loading={busy}
                            onClick={() =>
                                perform(
                                    () => deleteTemplate(kind, row.id),
                                    `${noun} حذف شد.`,
                                )
                            }
                        >
                            تأیید حذف
                        </Button>
                    </div>
                </>
            ) : (
                <Editor
                    kind={kind}
                    row={row}
                    busy={busy}
                    onCancel={cancel}
                    onSave={(values) =>
                        perform(
                            () =>
                                saveTemplate(
                                    kind,
                                    templateInput(kind, values),
                                    row?.id,
                                ),
                            row ? 'تغییرات ذخیره شد.' : `${noun} ثبت شد.`,
                        )
                    }
                />
            )}
            {!!error && (
                <div className="mt-4">
                    <Problems error={error} />
                </div>
            )}
        </Drawer>
    )
}
