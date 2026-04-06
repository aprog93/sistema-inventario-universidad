'use client';

import React from 'react';
import {
  LayoutDashboard,
  FolderTree,
  Database,
  Wrench,
  ArrowLeftRight,
  HandCoins,
  Brain,
  Target,
  FileText,
  Settings,
  Bot,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useAppStore, type ScreenId } from '@/store/app-store';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

interface NavItem {
  id: ScreenId;
  label: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Panel', icon: LayoutDashboard },
  { id: 'areas', label: 'Áreas', icon: FolderTree },
  { id: 'data', label: 'Equipos', icon: Database },
  { id: 'maintenance', label: 'Mantenimiento', icon: Wrench },
  { id: 'loans', label: 'Préstamos', icon: HandCoins },
  { id: 'movements', label: 'Movimientos', icon: ArrowLeftRight },
  { id: 'reports', label: 'Reportes', icon: FileText },
  { id: 'settings', label: 'Configuración', icon: Settings },
];

export function Sidebar() {
  const { activeScreen, setActiveScreen, sidebarCollapsed, setSidebarCollapsed, sidebarMobileOpen, setSidebarMobileOpen } = useAppStore();
  const isMobile = useIsMobile();

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && sidebarMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50"
          onClick={() => setSidebarMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 flex h-screen flex-col bg-ds-primary transition-all duration-200',
          isMobile
            ? sidebarMobileOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full'
            : sidebarCollapsed ? 'w-[72px]' : 'w-[240px]'
        )}
      >
        {/* Logo area */}
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ds-accent">
              <Bot className="h-5 w-5 text-white" />
            </div>
            {(!sidebarCollapsed || isMobile) && (
              <span className="text-lg font-bold text-white whitespace-nowrap">
                Inventario U
              </span>
            )}
          </div>
          {isMobile && (
            <button
              onClick={() => setSidebarMobileOpen(false)}
              className="rounded-md p-1 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveScreen(item.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-ds-accent/15 text-white'
                    : 'text-white/70 hover:bg-white/10 hover:text-white',
                  sidebarCollapsed && !isMobile && 'justify-center px-2'
                )}
                title={sidebarCollapsed && !isMobile ? item.label : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {(!sidebarCollapsed || isMobile) && (
                  <span className="whitespace-nowrap">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* AI Assistant button */}
        <div className="px-3 pb-2">
          <button
            onClick={() => setActiveScreen('ai-assistant')}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg bg-ds-accent px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-ds-accent-dark',
              sidebarCollapsed && !isMobile && 'justify-center px-2'
            )}
            title={sidebarCollapsed && !isMobile ? 'Asistente IA' : undefined}
          >
            <Bot className="h-5 w-5 shrink-0" />
            {(!sidebarCollapsed || isMobile) && (
              <span className="whitespace-nowrap">Asistente IA</span>
            )}
          </button>
        </div>

        {/* Collapse toggle - desktop only */}
        {!isMobile && (
          <div className="border-t border-white/10 p-3">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="flex w-full items-center justify-center rounded-lg p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-5 w-5" />
              ) : (
                <ChevronLeft className="h-5 w-5" />
              )}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
