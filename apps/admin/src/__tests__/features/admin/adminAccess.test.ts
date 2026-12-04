import type { User } from '@repo/auth';
import { canAccessAdminPanel } from '@/src/features/admin/domain/adminAccess';

function buildUser(role: User['role']): User {
  return {
    id: 'a3f1c6de-0000-4000-8000-000000000000',
    email: 'user@example.com',
    firstName: 'Ada',
    lastName: 'Lovelace',
    status: 'active',
    role,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  };
}

describe('canAccessAdminPanel', () => {
  it('should reject an account without role, which is what the template API returns', () => {
    expect(canAccessAdminPanel(buildUser(null))).toBe(false);
  });

  it('should reject an ordinary account', () => {
    expect(
      canAccessAdminPanel(
        buildUser({ id: '1', code: 'USER', name: 'User', permissions: [] })
      )
    ).toBe(false);
  });

  it.each([null, undefined])('should reject %j', (user) => {
    expect(canAccessAdminPanel(user)).toBe(false);
  });

  it('should accept an account with the ADMIN role', () => {
    expect(
      canAccessAdminPanel(
        buildUser({ id: '2', code: 'ADMIN', name: 'Admin', permissions: [] })
      )
    ).toBe(true);
  });
});
