// DashboardPage.tsx — Placeholder completed fully in Module 12.
// Shows a minimal authenticated view so the route guard can be verified.

import { useAuth } from '../../hooks/useAuth';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 p-8">
      <div className="card w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-600 text-2xl font-bold">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <h1 className="text-xl font-bold text-gray-900">Welcome, {user?.name}!</h1>
        <p className="mt-1 text-sm text-gray-500">{user?.email}</p>
        <span className="mt-2 inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700">
          {user?.role}
        </span>
        <p className="mt-6 text-sm text-gray-400">
          Dashboard — full content coming in Module 12.
        </p>
        <button
          onClick={handleLogout}
          className="btn-secondary mt-6 w-full"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
