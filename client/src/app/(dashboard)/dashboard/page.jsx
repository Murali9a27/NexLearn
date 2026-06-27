'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import RequireAuth from '@/components/RequireAuth';
import Button from '@/components/ui/Button';
import { useAuthStore } from '@/store/auth-store';
import { authApi } from '@/lib/auth-api';
import { getErrorMessage } from '@/lib/api';

function DashboardContent() {
  const user = useAuthStore((s) => s.user);
  const [resending, setResending] = useState(false);

  const handleResend = async () => {
    setResending(true);
    try {
      await authApi.resendVerification();
      toast.success('Verification email sent');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900">
          Welcome, {user.name.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Signed in as {user.email} · Role: {user.role}
        </p>
      </div>

      {!user.isEmailVerified && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div>
            <p className="text-sm font-medium text-amber-900">
              Your email isn't verified yet
            </p>
            <p className="text-xs text-amber-800">
              Some features stay locked until you confirm your address.
            </p>
          </div>
          <Button onClick={handleResend} loading={resending} variant="ghost">
            Resend email
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="card">
          <h3 className="font-semibold">My courses</h3>
          <p className="mt-1 text-sm text-neutral-600">Nothing yet — browse the catalogue.</p>
        </div>
        <div className="card">
          <h3 className="font-semibold">Progress</h3>
          <p className="mt-1 text-sm text-neutral-600">Pick up where you left off.</p>
        </div>
        <div className="card">
          <h3 className="font-semibold">Certificates</h3>
          <p className="mt-1 text-sm text-neutral-600">Earned certificates show here.</p>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
