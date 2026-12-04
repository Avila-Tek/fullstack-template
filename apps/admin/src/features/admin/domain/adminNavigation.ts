export interface AdminNavItem {
  href: string;
  label: string;
  iconPath: string;
}

// Only screens that exist under src/app/admin. The entries of the sample
// product without a screen are kept in example/adminPanel/sampleNavItems.ts.
export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    href: '/admin/dashboard',
    label: 'Dashboard',
    iconPath:
      'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
  },
];

export function isActiveNavItem(
  item: AdminNavItem,
  pathname: string | null
): boolean {
  return pathname === item.href || !!pathname?.startsWith(`${item.href}/`);
}
