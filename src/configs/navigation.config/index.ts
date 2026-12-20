import { NAV_ITEM_TYPE_ITEM } from '@/constants/navigation.constant'
import { ADMIN, dashboards } from '@/constants/roles.constant'
import type { NavigationTree } from '@/@types/navigation'

const navigationConfig: NavigationTree[] = Object.entries(dashboards).map(
    ([role, { path, title }]) => ({
        key: role,
        path,
        title,
        translateKey: `nav.${role}`,
        icon: 'home',
        type: NAV_ITEM_TYPE_ITEM,
        authority: [role],
        subMenu: [],
    }),
)

navigationConfig.push({
    key: 'adminSchools',
    path: '/admin/schools',
    title: 'مدارس',
    translateKey: 'nav.adminSchools',
    icon: 'schools',
    type: NAV_ITEM_TYPE_ITEM,
    authority: [ADMIN],
    subMenu: [],
})

navigationConfig.push({
    key: 'academicTemplates',
    path: '/admin/templates',
    title: 'الگوهای آموزشی',
    translateKey: 'nav.academicTemplates',
    icon: 'academicTemplates',
    type: NAV_ITEM_TYPE_ITEM,
    authority: [ADMIN],
    subMenu: [],
})

export default navigationConfig
