import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface IUser { id: number; name: string; email: string; actor_type: string; }
interface IAuthState {
  user: IUser | null;
  token: string | null;
  setAuth: (user: IUser, token: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<IAuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        localStorage.setItem('admin_access_token', token);
        set({ user, token });
      },
      logout: () => {
        localStorage.removeItem('admin_access_token');
        set({ user: null, token: null });
      },
      isAuthenticated: () => !!get().token && get().user?.actor_type === 'administrator',
    }),
    { name: 'admin-auth' }
  )
);
