import { useState } from 'react'
import Logo from '@/components/template/Logo'
import Alert from '@/components/ui/Alert'
import SignInForm from './components/SignInForm'
import { useThemeStore } from '@/store/themeStore'

export const SignInBase = () => {
    const [message, setMessage] = useState('')
    const mode = useThemeStore((state) => state.mode)

    return (
        <div>
            <div className="mb-8">
                <Logo
                    type="streamline"
                    mode={mode}
                    imgClass="mx-auto"
                    logoWidth={60}
                />
            </div>
            <div className="mb-10">
                <h2 className="mb-2">خوش آمدید!</h2>
                <p className="font-semibold heading-text">
                    لطفاً نام کاربری و رمز عبور خود را وارد کنید.
                </p>
            </div>
            {message && (
                <Alert showIcon className="mb-4" type="danger">
                    <span role="alert">{message}</span>
                </Alert>
            )}
            <SignInForm setMessage={setMessage} />
        </div>
    )
}

export default SignInBase
