import { isAdmin, type User } from '@repo/auth';

// EXAMPLE role rule of the sample product: only accounts whose role code is
// ADMIN enter the panel. The template API returns users without role, so no
// account passes until the project adds roles or replaces this rule.
// See apps/admin/README.md.
export function canAccessAdminPanel(user: User | null | undefined): boolean {
  return isAdmin(user);
}
