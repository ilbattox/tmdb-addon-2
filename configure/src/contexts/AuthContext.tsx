import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type AuthUser = {
  username: string;
};

type AuthContextType = {
  user: AuthUser | null;
  token: string | null;
  initializing: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
};

const TOKEN_STORAGE_KEY = "tmdb-addon-auth-token";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.json();
    if (data && typeof data.error === "string") return data.error;
  } catch {
    // ignore
  }
  return fallback;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<AuthUser | null>(null);
  const [initializing, setInitializing] = useState<boolean>(() => {
    try {
      return !!localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return false;
    }
  });

  const persistToken = useCallback((newToken: string | null) => {
    try {
      if (newToken) localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      else localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // storage not available
    }
    setToken(newToken);
  }, []);

  const authFetch = useCallback(
    (input: RequestInfo | URL, init: RequestInit = {}) => {
      const headers = new Headers(init.headers || {});
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return fetch(input, { ...init, headers });
    },
    [token]
  );

  useEffect(() => {
    let cancelled = false;

    if (!token) {
      setUser(null);
      setInitializing(false);
      return;
    }

    setInitializing(true);
    (async () => {
      try {
        const response = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) {
          if (response.ok) {
            const data = await response.json();
            setUser({ username: data.username });
          } else {
            persistToken(null);
            setUser(null);
          }
        }
      } catch {
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) setInitializing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, persistToken]);

  const login = useCallback(
    async (username: string, password: string) => {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error(await readError(response, "Login failed"));
      }

      const data = await response.json();
      persistToken(data.token);
      setUser({ username: data.username });
    },
    [persistToken]
  );

  const register = useCallback(
    async (username: string, password: string) => {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error(await readError(response, "Registration failed"));
      }

      const data = await response.json();
      persistToken(data.token);
      setUser({ username: data.username });
    },
    [persistToken]
  );

  const logout = useCallback(async () => {
    try {
      if (token) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch {
      // ignore network errors on logout
    }
    persistToken(null);
    setUser(null);
  }, [token, persistToken]);

  const value = useMemo(
    () => ({ user, token, initializing, login, register, logout, authFetch }),
    [user, token, initializing, login, register, logout, authFetch]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
