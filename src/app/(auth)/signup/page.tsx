'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signupSchema, TSignupInput } from '@/lib/validation/schemas';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const router = useRouter();
  const { login, isLoggedIn, checkedAuth } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (checkedAuth && isLoggedIn) {
      router.push('/dashboard');
    }
  }, [checkedAuth, isLoggedIn]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TSignupInput>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: TSignupInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const body = await res.json();
      if (res.ok) {
        // Update Zustand auth store
        login(body.user);
        router.push('/dashboard');
      } else {
        setError(body.message || 'Registration failed');
      }
    } catch (err) {
      setError('A connection error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-background px-4 sm:px-6 lg:px-8 font-sans py-12">
      <div className="max-w-md w-full space-y-8 bg-pure-white border border-border/60 p-8 shadow-sm">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-bold tracking-widest text-charcoal-black uppercase">
            AURA Registration
          </h2>
          <p className="mt-2 text-xs uppercase tracking-widest text-muted-foreground">
            Create your account to unlock private collections
          </p>
        </div>

        {error && (
          <div className="bg-royal-maroon/5 border border-royal-maroon/20 p-3 text-xs text-royal-maroon font-semibold">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-4">
            {/* First Name */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">
                First Name
              </label>
              <input
                type="text"
                {...register('firstName')}
                className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon bg-transparent"
                required
              />
              {errors.firstName && (
                <p className="text-[9px] text-royal-maroon font-semibold">{errors.firstName.message}</p>
              )}
            </div>

            {/* Last Name */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">
                Last Name
              </label>
              <input
                type="text"
                {...register('lastName')}
                className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon bg-transparent"
                required
              />
              {errors.lastName && (
                <p className="text-[9px] text-royal-maroon font-semibold">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          {/* Email Address */}
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">
              Email Address
            </label>
            <input
              type="email"
              {...register('email')}
              className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon bg-transparent"
              required
            />
            {errors.email && (
              <p className="text-[9px] text-royal-maroon font-semibold">{errors.email.message}</p>
            )}
          </div>

          {/* Phone */}
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">
              Phone Number (Optional)
            </label>
            <input
              type="text"
              {...register('phone')}
              className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon bg-transparent"
            />
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">
              Password
            </label>
            <input
              type="password"
              {...register('password')}
              className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon bg-transparent"
              required
            />
            {errors.password && (
              <p className="text-[9px] text-royal-maroon font-semibold">{errors.password.message}</p>
            )}
          </div>

          {/* Referral Code */}
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">
              Friend's Referral Code (Optional)
            </label>
            <input
              type="text"
              {...register('referralCode')}
              placeholder="e.g. AURA-XXXX-XX"
              className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon bg-transparent placeholder-muted-foreground/50"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white font-serif tracking-widest text-xs uppercase font-semibold transition border border-royal-maroon hover:border-antique-gold"
          >
            {isLoading ? 'Creating Private Account...' : 'Register Account'}
          </button>
        </form>

        <div className="text-center pt-2">
          <p className="text-xs text-muted-foreground font-serif">
            Already have an account?{' '}
            <Link href="/login" className="text-royal-maroon font-semibold hover:underline">
              Sign in to your account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
