import { create } from "zustand";

export type ScreenId =
  | "dashboard"
  | "areas"
  | "data"
  | "maintenance"
  | "loans"
  | "movements"
  | "audit"
  | "reports"
  | "settings"
  | "users";

interface AppState {
  activeScreen: ScreenId;
  sidebarCollapsed: boolean;
  sidebarMobileOpen: boolean;
  setActiveScreen: (screen: ScreenId) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSidebarMobileOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeScreen: "dashboard",
  sidebarCollapsed: false,
  sidebarMobileOpen: false,
  setActiveScreen: (screen) => set({ activeScreen: screen, sidebarMobileOpen: false }),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setSidebarMobileOpen: (open) => set({ sidebarMobileOpen: open }),
}));
