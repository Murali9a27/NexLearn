'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { resetPasswordSchema } from '@/lib/validators';
import { authApi } from '@/lib/auth-api';
import { getErrorMessage } from '@/lib/api';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const router = useRouter();
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async (values) => {
    try {
      await authApi.resetPassword(token, values.password);
      setDone(true);
      setTimeout(() => router.push('/login'), 2500);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (done) {
    return (
      <div className="card text-center">
        <h1 className="text-2xl font-bold">Password reset</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Redirecting you to login…
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h1 className="text-2xl font-bold">Set a new password</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Pick something secure. You'll be logged out everywhere else.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" loading={isSubmitting} className="w-full">
          Reset password
        </Button>
        <Link href="/login" className="block text-center text-sm text-brand-700 hover:underline">
          Back to login
        </Link>
      </form>
    </div>
  );
}
