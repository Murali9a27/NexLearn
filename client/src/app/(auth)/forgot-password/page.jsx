'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { forgotPasswordSchema } from '@/lib/validators';
import { authApi } from '@/lib/auth-api';
import { getErrorMessage } from '@/lib/api';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (values) => {
    try {
      await authApi.forgotPassword(values.email);
      setSubmitted(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (submitted) {
    return (
      <div className="card">
        <h1 className="text-2xl font-bold">Check your email</h1>
        <p className="mt-2 text-sm text-neutral-600">
          If an account exists for that email, we've sent a password reset link. The link expires in 30 minutes.
        </p>
        <Link href="/login" className="btn-ghost mt-6 w-full">
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <div className="card">
      <h1 className="text-2xl font-bold">Forgot your password?</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Enter your email and we'll send a reset link.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Button type="submit" loading={isSubmitting} className="w-full">
          Send reset link
        </Button>
        <Link href="/login" className="block text-center text-sm text-brand-700 hover:underline">
          Back to login
        </Link>
      </form>
    </div>
  );
}
