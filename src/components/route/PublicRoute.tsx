import { Outlet } from 'react-router'
import { useAuth } from '@/auth'
import FallbackRoute from './FallbackRoute'

const PublicRoute = () => {
    const { authenticated } = useAuth()
    return authenticated ? <FallbackRoute /> : <Outlet />
}

export default PublicRoute
