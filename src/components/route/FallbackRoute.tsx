import appConfig from '@/configs/app.config'
import { useAuth } from '@/auth'
import { dashboards } from '@/constants/roles.constant'
import { Navigate } from 'react-router'

const FallbackRoute = () => {
    const { user } = useAuth()
    const path = user.role
        ? dashboards[user.role].path
        : appConfig.unAuthenticatedEntryPath

    return <Navigate replace to={path} />
}

export default FallbackRoute
