import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface IUser {
  id: number;
  email: string;
  name: string;
  actor_type: 'administrator' | 'contractor' | 'consumer';
}

export interface IAuthState {
  user: IUser | null;
  token: string | null;
  groups: string[];
  permissions: string[];
  isAuthenticated: boolean;
  
  setAuth: (user: IUser, token: string, groups: string[], permissions: string[]) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

export const useAuthStore = create<IAuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      groups: [],
      permissions: [],
      isAuthenticated: false,

      setAuth: (user, token, groups, permissions) =>
        set({ user, token, groups, permissions, isAuthenticated: true }),

      setToken: (token) => set({ token, isAuthenticated: !!token }),

      logout: () =>
        set({ user: null, token: null, groups: [], permissions: [], isAuthenticated: false }),

      hasPermission: (permission: string) => {
        const state = get();
        return state.permissions.includes(permission);
      },
    }),
    {
      name: 'obras-auth-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export * from './hooks/useAuth';
export * from './components/ProtectedRoute';
export * from './components/RoleRoute';
export * from './components/PermissionGate';
