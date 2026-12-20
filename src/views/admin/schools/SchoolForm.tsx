import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { PiEye, PiEyeSlash } from 'react-icons/pi'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { FormItem } from '@/components/ui/Form'
import {
    schoolError,
    type SchoolAction,
    type SchoolDetails,
} from '@/services/SchoolService'
import { actions, levels, notes } from './labels'
import { schemaFor, submitSchool, type Values } from './schoolFormModel'

type Props = {
    action: SchoolAction
    school?: SchoolDetails
    onCancel: () => void
    onSaving: (saving: boolean) => void
    onSaved: (newSchoolId?: string) => void
}

export default function SchoolForm({
    action,
    school,
    onCancel,
    onSaving,
    onSaved,
}: Props) {
    const [visible, setVisible] = useState(false)
    const account = action === 'Create' || action === 'ReplaceManager'
    const {
        register,
        handleSubmit,
        setError,
        formState: { isSubmitting, errors },
    } = useForm<Values>({
        resolver: zodResolver(schemaFor(action)),
        defaultValues: {
            name: school?.name ?? '',
            level: school?.level === 2 ? '2' : '1',
            managerUsername: !account && school ? school.managerUsername : '',
            password: '',
            confirmation: '',
        },
    })
    const submit = handleSubmit(async (values) => {
        onSaving(true)
        try {
            const result = await submitSchool(action, values, school)
            // ReplaceManager returns a manager ID, not a school ID.
            onSaved(
                action === 'Create' && typeof result === 'string'
                    ? result
                    : undefined,
            )
        } catch (error) {
            setError('root', { message: schoolError(error) })
        } finally {
            onSaving(false)
        }
    })

    const field = (key: Exclude<keyof Values, 'level'>, label: string) => {
        const secret = key === 'password' || key === 'confirmation'
        return (
            <FormItem
                htmlFor={key}
                label={label}
                invalid={Boolean(errors[key])}
                errorMessage={errors[key]?.message}
            >
                <Input
                    id={key}
                    {...register(key)}
                    aria-invalid={Boolean(errors[key])}
                    dir={secret ? 'ltr' : 'auto'}
                    autoComplete={secret ? 'new-password' : 'off'}
                    spellCheck={false}
                    type={secret && !visible ? 'password' : 'text'}
                    suffix={
                        key === 'password' && (
                            <button
                                type="button"
                                className="grid size-9 place-items-center text-xl"
                                aria-label={
                                    visible
                                        ? 'پنهان کردن رمز عبور'
                                        : 'نمایش رمز عبور'
                                }
                                aria-pressed={visible}
                                onClick={() => setVisible(!visible)}
                            >
                                {visible ? <PiEyeSlash /> : <PiEye />}
                            </button>
                        )
                    }
                />
            </FormItem>
        )
    }

    return (
        <form noValidate onSubmit={submit}>
            {school && (
                <div className="mb-5 rounded-xl bg-gray-50 p-4 dark:bg-gray-900">
                    <h5 className="[overflow-wrap:anywhere]">{school.name}</h5>
                    <span>
                        مدیر فعلی{' '}
                        <bdi className="break-all font-semibold">
                            {school.managerUsername}
                        </bdi>
                    </span>
                </div>
            )}
            {notes[action] && (
                <p className="mb-6 leading-7 text-gray-700 dark:text-gray-200">
                    {notes[action]}
                </p>
            )}
            <fieldset disabled={isSubmitting}>
                {(action === 'Create' || action === 'Update') && (
                    <>
                        {field('name', 'نام مدرسه')}
                        <fieldset className="mb-6">
                            <legend className="mb-2 font-semibold text-gray-800 dark:text-gray-100">
                                دوره تحصیلی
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
                                            {...register('level')}
                                            className="accent-primary"
                                        />
                                        {levels[level]}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    </>
                )}
                {action === 'Create' && (
                    <h4 className="mb-4 border-t border-gray-200 pt-5 text-lg dark:border-gray-700">
                        حساب مدیر مدرسه
                    </h4>
                )}
                {(account || action === 'ChangeManagerUsername') &&
                    field(
                        'managerUsername',
                        action === 'Create'
                            ? 'نام کاربری مدیر'
                            : 'نام کاربری جدید',
                    )}
                {(account || action === 'ResetManagerPassword') && (
                    <>
                        {field(
                            'password',
                            action === 'Create'
                                ? 'رمز عبور مدیر'
                                : 'رمز عبور جدید',
                        )}
                        {field('confirmation', 'تکرار رمز عبور')}
                    </>
                )}
            </fieldset>
            {errors.root && (
                <p
                    className="mb-4 rounded-xl bg-error-subtle p-3 text-red-700 dark:text-red-300"
                    role="alert"
                >
                    {errors.root.message}
                </p>
            )}
            <div className="mt-2 flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-700">
                <Button
                    type="button"
                    disabled={isSubmitting}
                    onClick={onCancel}
                >
                    انصراف
                </Button>
                <Button
                    variant="solid"
                    type="submit"
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    className={
                        action.startsWith('Deactivate')
                            ? 'bg-red-600! hover:bg-red-700!'
                            : ''
                    }
                >
                    {actions[action].submit}
                </Button>
            </div>
        </form>
    )
}
