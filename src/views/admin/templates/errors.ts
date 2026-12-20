import { isAxiosError } from 'axios'
import { number, weeklyPeriodsError, weeklyPeriodsLabel } from './templates'

const messages: Record<string, string> = {
    Error_Duplicate: 'این درس قبلاً برای همین پایه و رشته ثبت شده است.',
    Error_DuplicateName: 'این عنوان قبلاً ثبت شده است. عنوان دیگری وارد کنید.',
    Error_InUse:
        'این مورد در اطلاعات دیگر استفاده شده است. ابتدا موارد وابسته را تغییر دهید.',
    Error_NotFound:
        'اطلاعات تغییر کرده است. فهرست را به‌روز کنید و دوباره تلاش کنید.',
    Error_FileIsEmpty: 'فایل خالی است. فایل تکمیل‌شده را انتخاب کنید.',
    Error_CouldNotOpenFile:
        'فایل خوانده نشد. از یک فایل معتبر با پسوند xlsx استفاده کنید.',
    Error_FirstWorksheetIsEmpty: 'برگه اول فایل خالی است.',
    Error_NoWorksheetData: 'در برگه اول فایل اطلاعاتی پیدا نشد.',
    Error_NoDataRows: 'حداقل یک ردیف اطلاعات زیر عنوان ستون‌ها وارد کنید.',
}

function rowProblem(message: string) {
    const duplicate = message.match(/^Column '(.+)' appears more than once/)
    if (duplicate) return `ستون «${duplicate[1]}» تکراری است.`
    if (message.startsWith('Enter a grade'))
        return 'پایه هفتم تا دوازدهم را وارد کنید یا پایه و مقطع معتبر بنویسید.'
    if (message.startsWith("'عنوان درس'")) return 'عنوان درس را وارد کنید.'
    if (message.startsWith("'نام گروه'")) return 'نام گروه را وارد کنید.'
    if (message.startsWith(`'${weeklyPeriodsLabel}'`)) return weeklyPeriodsError
    const reference = message.match(/on row (\d+)/)
    if (reference) {
        const row = number(Number(reference[1]))
        return message.startsWith('Subject ')
            ? `گروه آموزشی این درس با ردیف ${row} یکسان نیست.`
            : `این درس در ردیف ${row} برای همین پایه و رشته تکرار شده است.`
    }
    const total = message.match(/has (\d+) weekly periods/)
    if (total)
        return `مجموع ضرایب این پایه و رشته ${number(Number(total[1]))} است. حداکثر مجاز ۴۰ است.`
    return 'اطلاعات واردشده را بررسی کنید.'
}

type Failure = { result?: string; errors?: Record<string, string[]> }

export function describeError(error: unknown): string[] {
    if (!isAxiosError<Failure>(error))
        return ['پاسخ سرور قابل خواندن نیست. صفحه را به‌روز کنید.']
    if (!error.response)
        return ['پاسخ سرور دریافت نشد. اتصال و وضعیت اطلاعات را بررسی کنید.']
    const { data, status } = error.response
    if (status === 403) return ['اجازه مدیریت الگوهای آموزشی را ندارید.']
    if (status === 413)
        return ['حجم فایل زیاد است. یک فایل کوچک‌تر انتخاب کنید.']
    const code = typeof data?.result === 'string' ? data.result : ''
    if (Object.hasOwn(messages, code)) return [messages[code]]
    if (code.startsWith('Error_MissingRequiredColumns - ')) {
        return [
            'ستون‌های الزامی در فایل وجود ندارند. ' +
                code.slice('Error_MissingRequiredColumns - '.length),
        ]
    }
    if (code.startsWith('Error_TooManyRows'))
        return ['فایل باید حداکثر ۱٬۰۰۰ ردیف اطلاعات داشته باشد.']
    const issues = Object.entries(data?.errors ?? {}).flatMap(
        ([field, errors]) => {
            if (!Array.isArray(errors)) return []
            const row = field.match(/^Row\[(\d+)\]$/i)
            const prefix = row ? `ردیف ${number(Number(row[1]))} — ` : ''
            return errors
                .filter((message) => typeof message === 'string')
                .map((message) => prefix + rowProblem(message))
        },
    )
    if (issues.length) return issues
    return [
        status === 400
            ? 'اطلاعات را بررسی کنید و دوباره تلاش کنید.'
            : 'درخواست انجام نشد. لطفاً دوباره تلاش کنید.',
    ]
}
