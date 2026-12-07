'use client';

import type { User } from '@repo/auth';
import { projectIdentity } from '@repo/utils';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { canAccessAdminPanel } from '../../domain/adminAccess';
import {
  ADMIN_NAV_ITEMS,
  isActiveNavItem,
} from '../../domain/adminNavigation';

interface AdminLayoutProps {
  children: ReactNode;
  user: User | null | undefined;
  isLoading?: boolean;
  onSignOut: () => void | Promise<void>;
}

export function AdminLayout({
  children,
  user,
  isLoading = false,
  onSignOut,
}: AdminLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isAdmin = canAccessAdminPanel(user);

  useEffect(() => {
    if (isLoading) return;

    if (!user || !isAdmin) {
      router.push('/login');
    }
  }, [user, isAdmin, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex-shrink-0">
        <div className="p-6">
          <h1 className="text-xl font-bold">Admin Panel</h1>
          <p className="text-sm text-gray-400 mt-1">{projectIdentity.name}</p>
        </div>

        <nav className="mt-6 px-4 space-y-2">
          {ADMIN_NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                isActiveNavItem(item, pathname)
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              <svg
                className="w-5 h-5 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={item.iconPath}
                />
              </svg>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-auto p-4">
          <div className="border-t border-gray-800 pt-4">
            <div className="flex items-center px-4 py-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-medium">
                {user?.firstName?.[0] || user?.email?.[0] || 'A'}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-white">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="mt-2 flex items-center px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Cerrar sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
