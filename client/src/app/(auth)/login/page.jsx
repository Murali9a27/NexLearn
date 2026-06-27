'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { loginSchema } from '@/lib/validators';
import { authApi } from '@/lib/auth-api';
import { getErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/dashboard';
  const setAuth = useAuthStore((s) => s.setAuth);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    try {
      const res = await authApi.login(values);
      const { user, accessToken } = res.data.data;
      setAuth(user, accessToken);
      toast.success('Welcome back');
      router.push(nextPath);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="card">
      <h1 className="text-2xl font-bold text-neutral-900">Log in</h1>
      <p className="mt-1 text-sm text-neutral-600">
        New here?{' '}
        <Link href="/register" className="font-medium text-brand-700 hover:underline">
          Create an account
        </Link>
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <Input label="Email" type="email" autoComplete="email"
          error={errors.email?.message} {...register('email')} />
        <Input label="Password" type="password" autoComplete="current-password"
          error={errors.password?.message} {...register('password')} />

        <div className="text-right">
          <Link href="/forgot-password" className="text-sm font-medium text-brand-700 hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" loading={isSubmitting} className="w-full">
          Log in
        </Button>
      </form>
    </div>
  );
}

// Next.js requires useSearchParams() to be wrapped in Suspense for static generation.
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="card"><div className="h-32 animate-pulse rounded bg-neutral-100" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
