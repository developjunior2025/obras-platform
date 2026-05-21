import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

// Define the shape of our auth state to break circular dependencies if needed
interface AuthState {
  token: string | null;
  setToken: (token: string | null) => void;
  logout: () => void;
}

// A simple way to inject the store or token getter without tight coupling
let getAuthState: () => AuthState | null = () => null;

export const setAuthStoreGetter = (getter: () => AuthState) => {
  getAuthState = getter;
};

export const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env?.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const auth = getAuthState();
    if (auth && auth.token) {
      config.headers.Authorization = `Bearer ${auth.token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor: handle token refresh and generic errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const auth = getAuthState();

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        // Implement refresh token logic here if a refresh token endpoint exists
        // Example: const { data } = await axios.post('/auth/refresh', { token: auth.refreshToken });
        // auth.setToken(data.accessToken);
        // originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        // return apiClient(originalRequest);
        
        // For now, logout if 401
        if (auth) {
          auth.logout();
        }
      } catch (refreshError) {
        if (auth) {
          auth.logout();
        }
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);
