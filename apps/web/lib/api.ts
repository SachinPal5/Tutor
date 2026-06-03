import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (typeof document !== 'undefined') {
    const token = document.cookie
      .split('; ')
      .find(row => row.startsWith('auth-token='))
      ?.split('=')[1];

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      document.cookie = 'auth-token=; Max-Age=0; path=/';
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

export function setAuthCookie(token: string) {
  const maxAge = 7 * 24 * 60 * 60;
  document.cookie = `auth-token=${token}; Max-Age=${maxAge}; path=/; SameSite=Lax`;
}

export function clearAuthCookie() {
  document.cookie = 'auth-token=; Max-Age=0; path=/';
}

export function getTokenPayload(): { userId: string; role: string } | null {
  if (typeof document === 'undefined') return null;
  const token = document.cookie
    .split('; ')
    .find(row => row.startsWith('auth-token='))
    ?.split('=')[1];
  if (!token) return null;
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

export default api;
