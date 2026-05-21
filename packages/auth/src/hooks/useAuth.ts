import { useAuthStore } from '../index';

export function useAuth() {
  const { user, token, groups, permissions, isAuthenticated, setAuth, setToken, logout, hasPermission } = useAuthStore();

  return {
    user,
    token,
    groups,
    permissions,
    isAuthenticated,
    setAuth,
    setToken,
    logout,
    hasPermission,
  };
}
