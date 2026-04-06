'use client';

import React from 'react';
import { Search, Bell, Menu, LogOut } from 'lucide-react';
import { useAppStore } from '@/store/app-store';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/components/auth/auth-provider';

const screenTitles: Record<string, string> = {
  dashboard: 'Panel general',
  areas: 'Gestión de áreas',
  data: 'Gestión de equipos',
  maintenance: 'Mantenimiento',
  loans: 'Préstamos',
  movements: 'Movimientos',
  analysis: 'Análisis',
  strategies: 'Estrategias',
  reports: 'Reportes',
  settings: 'Configuración',
  'ai-assistant': 'Asistente IA',
};

export function Header() {
  const { activeScreen, setSidebarMobileOpen } = useAppStore();
  const isMobile = useIsMobile();
  const { user, logout } = useAuth();

  const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase() || 'US';

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-ds-border bg-white px-4 md:px-6">
      <div className="flex items-center gap-4">
        {isMobile && (
          <button
            onClick={() => setSidebarMobileOpen(true)}
            className="rounded-md p-2 text-ds-text-secondary hover:bg-ds-secondary"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        <h1 className="text-lg font-semibold text-ds-text">
          {screenTitles[activeScreen] || 'Panel general'}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-text-muted" />
          <input
            type="text"
            placeholder="Buscar..."
            className="h-9 w-64 rounded-lg border border-ds-border bg-ds-secondary pl-9 pr-4 text-sm text-ds-text placeholder:text-ds-text-muted focus:border-ds-accent focus:outline-none focus:ring-1 focus:ring-ds-accent"
          />
        </div>

        {/* Notifications */}
        <button className="relative rounded-lg p-2 text-ds-text-secondary hover:bg-ds-secondary hover:text-ds-text">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-ds-danger" />
        </button>

        {/* User menu */}
        <div className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-ds-secondary">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-ds-accent/10 text-xs font-medium text-ds-accent">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="hidden text-left lg:block">
            <p className="text-sm font-medium text-ds-text">{user ? `${user.first_name} ${user.last_name}` : 'Usuario'}</p>
            <p className="text-xs text-ds-text-secondary">{user?.role?.name || 'Sin rol'}</p>
          </div>
          <button
            onClick={() => void logout()}
            className="rounded-md p-2 text-ds-text-secondary hover:bg-ds-secondary hover:text-ds-text"
            title="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
