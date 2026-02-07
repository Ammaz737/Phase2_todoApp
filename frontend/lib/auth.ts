// filepath: frontend/lib/auth.ts
// Basic JWT authentication client for Todo App

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
const TOKEN_KEY = 'auth_token';

export interface AuthUser {
  id: string;
  email: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user: AuthUser;
}

// Cookie helper functions
const setCookie = (name: string, value: string, days: number = 7) => {
  if (typeof document === 'undefined') return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
};

const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  return document.cookie.split('; ').reduce((r, v) => {
    const parts = v.split('=');
    return parts[0] === name ? decodeURIComponent(parts[1]) : r;
  }, '');
};

const deleteCookie = (name: string) => {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

// Token management (localStorage + cookies for middleware support)
export const authClient = {
  getToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    // Try localStorage first, then cookie
    return localStorage.getItem(TOKEN_KEY) || getCookie(TOKEN_KEY);
  },

  setToken: (token: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, token);
    setCookie(TOKEN_KEY, token, 7); // 7 days
  },

  removeToken: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
    deleteCookie(TOKEN_KEY);
  },

  isAuthenticated: (): boolean => {
    return !!authClient.getToken();
  },

  // Login user
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Login failed');
    }

    const data = await response.json();
    authClient.setToken(data.access_token);
    return data;
  },

  // Signup new user
  signup: async (credentials: SignupCredentials): Promise<AuthResponse> => {
    const response = await fetch(`${BACKEND_URL}/api/v1/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Signup failed');
    }

    const data = await response.json();
    authClient.setToken(data.access_token);
    return data;
  },

  // Logout user
  logout: (): void => {
    authClient.removeToken();
  },

  // Get current user (decode JWT or fetch from API)
  getCurrentUser: async (): Promise<AuthUser | null> => {
    const token = authClient.getToken();
    if (!token) return null;

    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        authClient.removeToken();
        return null;
      }

      return await response.json();
    } catch (error) {
      authClient.removeToken();
      return null;
    }
  },
};
