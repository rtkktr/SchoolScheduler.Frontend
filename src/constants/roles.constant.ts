export const ADMIN = 'Admin'
export const MANAGER = 'Manager'

export const dashboards = {
    [ADMIN]: { path: '/admin', title: 'پنل مدیر سامانه' },
    [MANAGER]: { path: '/manager', title: 'پنل مدیر مدرسه' },
}

export type Role = keyof typeof dashboards
