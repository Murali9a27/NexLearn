'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { authApi } from '@/lib/auth-api';
import { getErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [errorMsg, setErrorMsg] = useState('');
  const setUser = useAuthStore((s) => s.setUser);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        await authApi.verifyEmail(token);
        // If the user is logged in, refresh their profile so the UI updates
        if (user) {
          try {
            const me = await authApi.me();
            setUser(me.data.data.user);
          } catch {
            /* non-blocking */
          }
        }
        setStatus('success');
      } catch (err) {
        setErrorMsg(getErrorMessage(err));
        setStatus('error');
      }
    })();
  }, [token]);

  return (
    <div className="card text-center">
      {status === 'verifying' && (
        <>
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
          <p className="mt-4 text-sm text-neutral-600">Verifying your email…</p>
        </>
      )}

      {status === 'success' && (
        <>
          <h1 className="text-2xl font-bold text-neutral-900">Email verified</h1>
          <p className="mt-2 text-sm text-neutral-600">
            You're all set. Your account is now fully active.
          </p>
          <Link href="/dashboard" className="btn-primary mt-6 inline-flex">
            Go to dashboard
          </Link>
        </>
      )}

      {status === 'error' && (
        <>
          <h1 className="text-2xl font-bold text-neutral-900">Verification failed</h1>
          <p className="mt-2 text-sm text-neutral-600">{errorMsg}</p>
          <p className="mt-1 text-sm text-neutral-600">
            The link may have expired. Log in and request a new one from your dashboard.
          </p>
          <Link href="/login" className="btn-ghost mt-6 inline-flex">
            Back to login
          </Link>
        </>
      )}
    </div>
  );
}
