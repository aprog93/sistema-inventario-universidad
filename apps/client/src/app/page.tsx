'use client';

import React, { lazy, Suspense } from 'react';
import { AuthGate } from '@/components/auth/auth-gate';
import { AppShell } from '@/components/layout/app-shell';
import { useAppStore, type ScreenId } from '@/store/app-store';
import { Skeleton } from '@/components/ui/skeleton';

const Dashboard = lazy(() => import('@/screens/dashboard').then(m => ({ default: m.Dashboard })));
const AreasManagement = lazy(() => import('@/screens/areas-management').then(m => ({ default: m.AreasManagement })));
const DataManagement = lazy(() => import('@/screens/data-management').then(m => ({ default: m.DataManagement })));
const MaintenanceManagement = lazy(() => import('@/screens/maintenance-management').then(m => ({ default: m.MaintenanceManagement })));
const LoansManagement = lazy(() => import('@/screens/loans-management').then(m => ({ default: m.LoansManagement })));
const MovementsManagement = lazy(() => import('@/screens/movements-management').then(m => ({ default: m.MovementsManagement })));
const Analysis = lazy(() => import('@/screens/analysis').then(m => ({ default: m.AnalysisScreen })));
const StrategySimulation = lazy(() => import('@/screens/strategy').then(m => ({ default: m.StrategyScreen })));
const Reports = lazy(() => import('@/screens/reports').then(m => ({ default: m.Reports })));
const Settings = lazy(() => import('@/screens/settings').then(m => ({ default: m.SettingsScreen })));
const AIAssistant = lazy(() => import('@/screens/ai-assistant').then(m => ({ default: m.AIAssistantScreen })));

function ScreenLoader() {
  return (
    <div className="space-y-6 p-1">
      <div className="flex items-center gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-8 w-32" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-80 w-full rounded-lg" />
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );
}

const screenMap: Record<ScreenId, React.LazyExoticComponent<React.ComponentType>> = {
  dashboard: Dashboard,
  areas: AreasManagement,
  data: DataManagement,
  maintenance: MaintenanceManagement,
  loans: LoansManagement,
  movements: MovementsManagement,
  analysis: Analysis,
  strategies: StrategySimulation,
  reports: Reports,
  settings: Settings,
  'ai-assistant': AIAssistant,
};

export default function Home() {
  const activeScreen = useAppStore((s) => s.activeScreen);
  const ScreenComponent = screenMap[activeScreen];

  return (
    <AuthGate>
      <AppShell>
        <Suspense fallback={<ScreenLoader />}>
          <ScreenComponent />
        </Suspense>
      </AppShell>
    </AuthGate>
  );
}
