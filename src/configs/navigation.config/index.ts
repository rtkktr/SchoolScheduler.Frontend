import { NAV_ITEM_TYPE_ITEM } from '@/constants/navigation.constant'
import { dashboards } from '@/constants/roles.constant'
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

export default navigationConfig
