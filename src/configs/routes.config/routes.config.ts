import { lazy } from 'react'
import { ADMIN, MANAGER, dashboards } from '@/constants/roles.constant'
import authRoute from './authRoute'
import othersRoute from './othersRoute'
import type { Routes } from '@/@types/routes'

const Home = lazy(() => import('@/views/Home'))

export const publicRoutes: Routes = authRoute

export const protectedRoutes: Routes = [
    {
        key: ADMIN,
        path: dashboards[ADMIN].path,
        component: Home,
        authority: [ADMIN],
        meta: { header: { title: dashboards[ADMIN].title } },
    },
    {
        key: MANAGER,
        path: dashboards[MANAGER].path,
        component: lazy(() => import('@/views/manager')),
        authority: [MANAGER],
        meta: { pageContainerType: 'gutterless' },
    },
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
