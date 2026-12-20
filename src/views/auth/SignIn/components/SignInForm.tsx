import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { FormItem, Form } from '@/components/ui/Form'
import PasswordInput from '@/components/shared/PasswordInput'
import { useAuth } from '@/auth'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { SignInCredential } from '@/@types/auth'

const validationSchema = z.object({
    username: z.string().trim().min(1, 'لطفاً نام کاربری خود را وارد کنید.'),
    password: z.string().min(1, 'لطفاً رمز عبور خود را وارد کنید.'),
})

type SignInFormProps = {
    setMessage: (message: string) => void
}

const SignInForm = ({ setMessage }: SignInFormProps) => {
    const { signIn } = useAuth()
    const {
        handleSubmit,
        formState: { errors, isSubmitting },
        control,
    } = useForm<SignInCredential>({
        defaultValues: { username: '', password: '' },
        resolver: zodResolver(validationSchema),
    })

    const onSignIn = async (values: SignInCredential) => {
        setMessage('')
        const result = await signIn(values)
        if (result.status === 'failed') {
            setMessage(result.message)
        }
    }

    return (
        <Form onSubmit={handleSubmit(onSignIn)}>
            <FormItem
                label="نام کاربری"
                htmlFor="username"
                invalid={Boolean(errors.username)}
                errorMessage={errors.username?.message}
            >
                <Controller
                    name="username"
                    control={control}
                    render={({ field }) => (
                        <Input
                            id="username"
                            placeholder="نام کاربری"
                            autoComplete="username"
                            autoCapitalize="none"
                            spellCheck={false}
                            {...field}
                        />
                    )}
                />
            </FormItem>
            <FormItem
                label="رمز عبور"
                htmlFor="password"
                invalid={Boolean(errors.password)}
                errorMessage={errors.password?.message}
            >
                <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                        <PasswordInput
                            id="password"
                            placeholder="رمز عبور"
                            autoComplete="current-password"
                            {...field}
                        />
                    )}
                />
            </FormItem>
            <Button
                block
                loading={isSubmitting}
                disabled={isSubmitting}
                variant="solid"
                type="submit"
            >
                {isSubmitting ? 'در حال ورود...' : 'ورود'}
            </Button>
        </Form>
    )
}

export default SignInForm
