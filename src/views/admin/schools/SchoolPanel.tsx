import { useState } from 'react'
import useSWR from 'swr'
import {
    PiArrowRight,
    PiCaretLeft,
    PiCheckCircle,
    PiKey,
    PiPencilSimple,
    PiPower,
    PiUserCircleDuotone,
    PiUserSwitch,
    PiX,
} from 'react-icons/pi'
import Button from '@/components/ui/Button'
import Drawer from '@/components/ui/Drawer'
import Spinner from '@/components/ui/Spinner'
import {
    getSchool,
    schoolError,
    type SchoolAction,
    type SchoolDetails,
} from '@/services/SchoolService'
import { SchoolIcon, Status } from './SchoolInfo'
import { actions, levels } from './labels'
import SchoolForm from './SchoolForm'
import type { ReactNode } from 'react'

const date = new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'medium',
    timeZone: 'Asia/Tehran',
})

function Details({
    school,
    onAction,
}: {
    school: SchoolDetails
    onAction: (action: SchoolAction) => void
}) {
    const option = (
        action: SchoolAction,
        icon: ReactNode,
        disabled = false,
    ) => (
        <button
            type="button"
            disabled={disabled}
            className="flex min-h-13 w-full items-center gap-3 rounded-xl px-2 text-start font-semibold text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-100 dark:hover:bg-gray-700"
            onClick={() => onAction(action)}
        >
            <span
                className={
                    action.startsWith('Deactivate')
                        ? 'text-xl text-red-500'
                        : 'text-xl text-gray-500'
                }
            >
                {icon}
            </span>
            {actions[action].title}
            <PiCaretLeft className="ms-auto text-gray-400" />
        </button>
    )
    return (
        <div className="space-y-6">
            <section aria-label="مشخصات مدرسه">
                <div className="flex items-center gap-3">
                    <SchoolIcon level={school.level} />
                    <div className="min-w-0 flex-1">
                        <h3 className="text-xl [overflow-wrap:anywhere]">
                            {school.name}
                        </h3>
                        <p>{levels[school.level]}</p>
                    </div>
                    <Status active={school.isActive} />
                </div>
                <dl className="my-5 flex flex-wrap gap-6 rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-900">
                    <div>
                        <dt>تاریخ ثبت</dt>
                        <dd className="mt-1 font-bold text-gray-800 dark:text-gray-100">
                            {date.format(new Date(school.createDate))}
                        </dd>
                    </div>
                    {school.updateDate && (
                        <div>
                            <dt>آخرین ویرایش</dt>
                            <dd className="mt-1 font-bold text-gray-800 dark:text-gray-100">
                                {date.format(new Date(school.updateDate))}
                            </dd>
                        </div>
                    )}
                </dl>
                {option('Update', <PiPencilSimple />)}
                {option(
                    school.isActive ? 'Deactivate' : 'Reactivate',
                    <PiPower />,
                )}
            </section>
            <section
                className="border-t border-gray-200 pt-6 dark:border-gray-700"
                aria-label="حساب مدیر مدرسه"
            >
                <h4 className="mb-4 text-lg">حساب مدیر مدرسه</h4>
                <div className="mb-4 flex items-center gap-3">
                    <PiUserCircleDuotone className="shrink-0 text-4xl text-primary" />
                    <div className="min-w-0 flex-1">
                        <p className="text-sm">نام کاربری</p>
                        <bdi className="font-bold text-gray-900 dark:text-gray-100 break-all">
                            {school.managerUsername}
                        </bdi>
                    </div>
                    <Status active={school.managerIsActive} />
                </div>
                {!school.managerIsActive && (
                    <p className="mb-3 text-sm">
                        برای تغییر نام کاربری یا رمز عبور، ابتدا حساب مدیر را
                        فعال کنید.
                    </p>
                )}
                {option(
                    'ChangeManagerUsername',
                    <PiPencilSimple />,
                    !school.managerIsActive,
                )}
                {option(
                    'ResetManagerPassword',
                    <PiKey />,
                    !school.managerIsActive,
                )}
                {option('ReplaceManager', <PiUserSwitch />)}
                {option(
                    school.managerIsActive
                        ? 'DeactivateManager'
                        : 'ReactivateManager',
                    <PiPower />,
                )}
            </section>
        </div>
    )
}

type Props = {
    id: string
    onClose: () => void
    onSaved: (schoolId: string) => void
}

export default function SchoolPanel({ id, onClose, onSaved }: Props) {
    const creating = id === 'new'
    const [action, setAction] = useState<SchoolAction | undefined>(
        creating ? 'Create' : undefined,
    )
    const [saving, setSaving] = useState(false)
    const [success, setSuccess] = useState('')
    const {
        data: school,
        error,
        mutate,
        isValidating,
    } = useSWR(
        creating ? null : ['school', id],
        ([, schoolId]) => getSchool(schoolId),
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
            dedupingInterval: 0,
            shouldRetryOnError: false,
        },
    )
    const title = action ? actions[action].title : 'جزئیات مدرسه'
    const cancel = () => {
        if (saving) return
        if (!creating && action) setAction(undefined)
        else onClose()
    }

    function saved(newSchoolId?: string) {
        if (!action) return
        setSuccess(actions[action].success)
        setAction(undefined)
        if (!creating) void mutate()
        onSaved(newSchoolId ?? id)
    }

    return (
        <Drawer
            isOpen
            placement="left"
            width={480}
            closable={false}
            contentLabel={title}
            overlayClassName="bg-black/45!"
            className="[&_.drawer-content]:max-w-full"
            headerClass="[&>span]:w-full"
            bodyClass="text-base"
            shouldCloseOnOverlayClick={!saving && !action}
            shouldCloseOnEsc={!saving}
            title={
                <span className="flex items-center gap-2">
                    {!creating && action && (
                        <Button
                            variant="plain"
                            icon={<PiArrowRight />}
                            aria-label="بازگشت"
                            disabled={saving}
                            onClick={cancel}
                        />
                    )}
                    <span className="text-xl font-bold text-gray-900 dark:text-gray-100">
                        {title}
                    </span>
                    <Button
                        aria-label="بستن"
                        className="ms-auto"
                        variant="plain"
                        icon={<PiX />}
                        disabled={saving}
                        onClick={onClose}
                    />
                </span>
            }
            onRequestClose={cancel}
        >
            {success && (
                <p
                    role="status"
                    className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                >
                    <PiCheckCircle className="shrink-0 text-xl" />
                    {success}
                </p>
            )}
            {action ? (
                <SchoolForm
                    action={action}
                    school={school}
                    onCancel={cancel}
                    onSaved={saved}
                    onSaving={setSaving}
                />
            ) : error ? (
                <div role="alert" className="grid gap-4">
                    {schoolError(error)}
                    <Button onClick={() => void mutate()}>تلاش دوباره</Button>
                </div>
            ) : !school || isValidating ? (
                <div role="status" className="flex justify-center gap-2 py-16">
                    <Spinner /> در حال دریافت اطلاعات…
                </div>
            ) : (
                <Details
                    school={school}
                    onAction={(next) => {
                        setSuccess('')
                        setAction(next)
                    }}
                />
            )}
        </Drawer>
    )
}
