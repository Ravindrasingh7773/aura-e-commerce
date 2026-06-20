'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, TLoginInput } from '@/lib/validation/schemas';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';
  
  const { login, isLoggedIn, checkedAuth } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (checkedAuth && isLoggedIn) {
      router.push(callbackUrl);
    }
  }, [checkedAuth, isLoggedIn, callbackUrl, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TLoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: TLoginInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const body = await res.json();
      if (res.ok) {
        // Update Zustand auth store
        login(body.user);
        router.push(callbackUrl);
      } else {
        setError(body.message || 'Invalid email or password');
      }
    } catch (err) {
      setError('A connection error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full space-y-8 bg-pure-white border border-border/60 p-8 shadow-sm">
      <div className="text-center">
        <h2 className="font-serif text-3xl font-bold tracking-widest text-charcoal-black uppercase">
          AURA Sign In
        </h2>
        <p className="mt-2 text-xs uppercase tracking-widest text-muted-foreground">
          Access your private collections and registry
        </p>
      </div>

      {error && (
        <div className="bg-royal-maroon/5 border border-royal-maroon/20 p-3 text-xs text-royal-maroon font-semibold">
          {error}
        </div>
      )}

      <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4">
          {/* Email Field */}
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-wider font-semibold text-charcoal-black">
              Email Address
            </label>
            <input
              type="email"
              {...register('email')}
              className="w-full border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-royal-maroon bg-transparent"
              required
            />
            {errors.email && (
              <p className="text-[10px] text-royal-maroon font-semibold">{errors.email.message}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-semibold text-charcoal-black">
                Password
              </label>
              <Link href="/login" className="text-[10px] text-muted-foreground hover:underline">
                Forgot Password?
              </Link>
            </div>
            <input
              type="password"
              {...register('password')}
              className="w-full border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-royal-maroon bg-transparent"
              required
            />
            {errors.password && (
              <p className="text-[10px] text-royal-maroon font-semibold">{errors.password.message}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white font-serif tracking-widest text-xs uppercase font-semibold transition border border-royal-maroon hover:border-antique-gold"
        >
          {isLoading ? 'Verifying Account...' : 'Sign In'}
        </button>
      </form>

      <div className="text-center pt-2">
        <p className="text-xs text-muted-foreground font-serif">
          New to AURA?{' '}
          <Link href="/signup" className="text-royal-maroon font-semibold hover:underline">
            Create a luxury account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-background px-4 sm:px-6 lg:px-8 font-sans">
      <Suspense fallback={
        <div className="max-w-md w-full p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-royal-maroon" />
        </div>
      }>
        <LoginContent />
      </Suspense>
    </div>
  );
}
