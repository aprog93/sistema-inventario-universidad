'use client';

import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from './auth-provider';
import { LoginScreen } from './login-screen';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-ds-secondary p-6">
        <div className="mx-auto max-w-5xl space-y-6 pt-8">
          <Skeleton className="h-12 w-56" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-lg" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return <>{children}</>;
}
