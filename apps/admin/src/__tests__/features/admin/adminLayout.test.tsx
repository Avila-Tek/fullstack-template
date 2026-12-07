import type { User } from '@repo/auth';
import { AdminLayout } from '@/src/features/admin/ui/layouts/AdminLayout';
import {
  render,
  screen,
  userEvent,
  waitFor,
} from '../../test-utils/test-utils';

const push = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => '/admin/dashboard',
}));

function buildUser(role: User['role']): User {
  return {
    id: 'a3f1c6de-0000-4000-8000-000000000000',
    email: 'admin@example.com',
    firstName: 'Ada',
    lastName: 'Lovelace',
    status: 'active',
    role,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  };
}

const admin = buildUser({
  id: '2',
  code: 'ADMIN',
  name: 'Admin',
  permissions: [],
});

describe('AdminLayout', () => {
  beforeEach(() => {
    push.mockClear();
  });

  it('should only link to the screens the panel ships', () => {
    render(
      <AdminLayout user={admin} onSignOut={jest.fn()}>
        <p>contenido</p>
      </AdminLayout>
    );

    expect(screen.getByText('contenido')).toBeInTheDocument();
    expect(
      screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    ).toEqual(['/admin/dashboard']);
  });

  it('should sign out through the handler instead of only navigating', async () => {
    const onSignOut = jest.fn();
    render(
      <AdminLayout user={admin} onSignOut={onSignOut}>
        <p>contenido</p>
      </AdminLayout>
    );

    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['an account without role', buildUser(null)],
    [
      'an ordinary account',
      buildUser({ id: '1', code: 'USER', name: 'User', permissions: [] }),
    ],
    ['a visitor without session', null],
  ])('should hide the panel from %s and send it to /login', async (_, user) => {
    render(
      <AdminLayout user={user} onSignOut={jest.fn()}>
        <p>contenido</p>
      </AdminLayout>
    );

    expect(screen.queryByText('contenido')).toBeNull();
    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/login');
    });
  });
});
