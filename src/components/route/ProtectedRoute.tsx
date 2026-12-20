import appConfig from '@/configs/app.config'
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/auth'

const ProtectedRoute = () => {
    const { authenticated } = useAuth()

    return authenticated ? (
        <Outlet />
    ) : (
        <Navigate replace to={appConfig.unAuthenticatedEntryPath} />
    )
}

export default ProtectedRoute
