import { createContext } from 'react'
import type { AuthResult, SignInCredential, User } from '@/@types/auth'

type Auth = {
    authenticated: boolean
    user: User
    signIn: (values: SignInCredential) => AuthResult
    signOut: () => Promise<void>
}

const AuthContext = createContext<Auth | undefined>(undefined)

export default AuthContext
