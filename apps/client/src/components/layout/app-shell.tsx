'use client';

import React from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { useAppStore } from '@/store/app-store';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { sidebarCollapsed } = useAppStore();
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-ds-secondary">
      <Sidebar />
      <div
        className={cn(
          'flex min-h-screen flex-col transition-all duration-200',
          isMobile ? 'ml-0' : sidebarCollapsed ? 'ml-[72px]' : 'ml-[240px]'
        )}
      >
        <Header />
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
