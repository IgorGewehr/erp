import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, Caixa } from '@/types';
import { authApi, caixaApi } from '@/services/api';

interface Notification {
  id: string;
  titulo: string;
  mensagem: string;
  tipo: 'info' | 'success' | 'warning' | 'error';
  timestamp: number;
}

interface AppState {
  // UI State
  sidebarOpen: boolean;
  theme: 'light' | 'dark';

  // Connection State
  isOnline: boolean;
  pendingSync: number;

  // Auth State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Session State
  caixaAtual: Caixa | null;

  // Notifications
  notifications: Notification[];

  // Actions
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setOnline: (online: boolean) => void;
  setPendingSync: (count: number) => void;
  checkOnlineStatus: () => void;

  // Auth Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;

  // Caixa Actions
  setCaixaAtual: (caixa: Caixa | null) => void;
  fetchCaixaAtual: () => Promise<void>;

  // Notification Actions
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Reset
  reset: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial State
      sidebarOpen: true,
      theme: 'light',
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      pendingSync: 0,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      caixaAtual: null,
      notifications: [],

      // UI Actions
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setTheme: (theme) => set({ theme }),
      setOnline: (online) => set({ isOnline: online }),
      setPendingSync: (count) => set({ pendingSync: count }),

      checkOnlineStatus: () => {
        const online = typeof navigator !== 'undefined' ? navigator.onLine : true;
        set({ isOnline: online });
      },

      // Auth Actions
      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await authApi.login(email, password);
          if (response.success && response.data) {
            set({
              user: response.data.user,
              isAuthenticated: true,
              isLoading: false,
            });
            // Fetch caixa after login
            await get().fetchCaixaAtual();
          } else {
            set({ isLoading: false });
            throw new Error(response.error?.message || 'Login failed');
          }
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        authApi.logout();
        set({
          user: null,
          isAuthenticated: false,
          caixaAtual: null,
        });
      },

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      // Caixa Actions
      setCaixaAtual: (caixa) => set({ caixaAtual: caixa }),

      fetchCaixaAtual: async () => {
        const { user } = get();
        if (!user) return;

        const response = await caixaApi.getAtual(user.id);
        if (response.success) {
          set({ caixaAtual: response.data });
        }
      },

      // Notification Actions
      addNotification: (notification) => {
        const id = Math.random().toString(36).substring(2, 9);
        const newNotification: Notification = {
          ...notification,
          id,
          timestamp: Date.now(),
        };

        set((state) => ({
          notifications: [newNotification, ...state.notifications].slice(0, 50), // Keep max 50
        }));

        // Auto-remove after 5 seconds for non-error notifications
        if (notification.tipo !== 'error') {
          setTimeout(() => {
            get().removeNotification(id);
          }, 5000);
        }
      },

      removeNotification: (id) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      },

      clearNotifications: () => set({ notifications: [] }),

      // Reset
      reset: () =>
        set({
          user: null,
          isAuthenticated: false,
          caixaAtual: null,
          notifications: [],
          pendingSync: 0,
        }),
    }),
    {
      name: 'erp-posto-app',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        // Don't persist user/auth in localStorage for security
      }),
    }
  )
);

// Selector hooks for better performance
export const useSidebarOpen = () => useAppStore((state) => state.sidebarOpen);
export const useTheme = () => useAppStore((state) => state.theme);
export const useIsOnline = () => useAppStore((state) => state.isOnline);
export const useUser = () => useAppStore((state) => state.user);
export const useCaixaAtual = () => useAppStore((state) => state.caixaAtual);
export const useNotifications = () => useAppStore((state) => state.notifications);
