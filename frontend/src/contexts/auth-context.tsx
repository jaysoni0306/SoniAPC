import * as React from "react";

import { login as loginRequest, register as registerRequest } from "@/api/auth";
import { onUnauthorized, setAuthToken } from "@/api/client";
import { fetchCurrentUser } from "@/api/users";
import type { AuthResponse, Role, UserResponse } from "@/api/types";

const STORAGE_KEY = "journeo.auth";

interface AuthContextValue {
  user: UserResponse | null;
  token: string | null;
  initializing: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: { email: string; password: string; firstName: string; lastName: string }) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
  hasRole: (role: Role) => boolean;
}

interface StoredSession {
  token: string;
  user: UserResponse | null;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

function getStoredSession(): StoredSession | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as StoredSession;
  } catch (error) {
    console.warn("Failed to parse stored session", error);
    return null;
  }
}

function persistSession(session: StoredSession | null) {
  if (typeof window === "undefined") {
    return;
  }
  if (!session) {
    window.localStorage.removeItem(STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<UserResponse | null>(null);
  const [token, setToken] = React.useState<string | null>(null);
  const [initializing, setInitializing] = React.useState(true);

  const logout = React.useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    persistSession(null);
    setInitializing(false);
  }, []);

  const applyAuthResponse = React.useCallback((auth: AuthResponse) => {
    setAuthToken(auth.accessToken);
    setToken(auth.accessToken);
    setUser(auth.user);
    persistSession({ token: auth.accessToken, user: auth.user });
    setInitializing(false);
  }, []);

  const refresh = React.useCallback(async () => {
    if (!token) {
      return;
    }
    const profile = await fetchCurrentUser();
    setUser(profile);
    persistSession({ token, user: profile });
  }, [token]);

  React.useEffect(() => {
    onUnauthorized(() => logout());
    const stored = getStoredSession();
    if (stored?.token) {
      setAuthToken(stored.token);
      setToken(stored.token);
      if (stored.user) {
        setUser(stored.user);
        setInitializing(false);
      } else {
        fetchCurrentUser()
          .then((profile) => {
            setUser(profile);
            persistSession({ token: stored.token, user: profile });
          })
          .catch(() => {
            logout();
          })
          .finally(() => setInitializing(false));
        return () => onUnauthorized(null);
      }
    } else {
      logout();
      setInitializing(false);
    }
    return () => onUnauthorized(null);
  }, [logout]);

  const login = React.useCallback(async (payload: { email: string; password: string }) => {
    const auth = await loginRequest(payload);
    applyAuthResponse(auth);
  }, [applyAuthResponse]);

  const register = React.useCallback(async (payload: { email: string; password: string; firstName: string; lastName: string }) => {
    const auth = await registerRequest(payload);
    applyAuthResponse(auth);
  }, [applyAuthResponse]);

  const hasRole = React.useCallback((role: Role) => {
    if (!user) {
      return false;
    }
    return user.roles.includes(role);
  }, [user]);

  const value = React.useMemo<AuthContextValue>(() => ({
    user,
    token,
    initializing,
    login,
    register,
    logout,
    refresh,
    hasRole
  }), [user, token, initializing, login, register, logout, refresh, hasRole]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
