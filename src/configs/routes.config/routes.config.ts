import { lazy } from 'react'
import { ADMIN, dashboards } from '@/constants/roles.constant'
import authRoute from './authRoute'
import othersRoute from './othersRoute'
import type { Routes } from '@/@types/routes'

const Home = lazy(() => import('@/views/Home'))

export const publicRoutes: Routes = authRoute

export const protectedRoutes: Routes = [
    ...Object.entries(dashboards).map(([role, { path, title }]) => ({
        key: role,
        path,
        component: Home,
        authority: [role],
        meta: { header: { title } },
    })),
    {
        key: 'adminSchools',
        path: '/admin/schools',
        component: lazy(() => import('@/views/admin/schools')),
        authority: [ADMIN],
    },
    {
        key: 'academicTemplates',
        path: '/admin/templates',
        component: lazy(() => import('@/views/admin/templates')),
        authority: [ADMIN],
    },
    ...othersRoute,
]
