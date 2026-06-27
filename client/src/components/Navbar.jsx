'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/auth-store';
import { authApi } from '@/lib/auth-api';
import { getErrorMessage } from '@/lib/api';

export default function Navbar() {
  const router = useRouter();
  const { user, clear } = useAuthStore();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      // Even if server call fails, clear local state
      console.warn(getErrorMessage(err));
    }
    clear();
    toast.success('Logged out');
    router.push('/');
  };

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-brand-700">
          LearnPlatform
        </Link>

        <nav className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm text-neutral-600 sm:inline">
                {user.name}
              </span>
              <Link href="/dashboard" className="btn-ghost">
                Dashboard
              </Link>
              <button onClick={handleLogout} className="btn-ghost">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">
                Log in
              </Link>
              <Link href="/register" className="btn-primary">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
