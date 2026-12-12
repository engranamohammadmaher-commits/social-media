import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "./api";

const TOKEN_KEY = "route-posts-token";
const USER_KEY = "route-posts-user";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(USER_KEY);
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const persist = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    if (nextUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  const logout = useCallback(() => {
    persist("", null);
  }, [persist]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    apiRequest("/users/profile-data", { token })
      .then((data) => {
        if (active && data?.data?.user) {
          persist(token, data.data.user);
        }
      })
      .catch(() => {
        if (active) {
          logout();
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [token, persist, logout]);

  const login = useCallback(
    async ({ login, password }) => {
      const data = await apiRequest("/users/signin", {
        method: "POST",
        body: { email: login, password },
      });
      persist(data.data.token, data.data.user);
      return data.data.user;
    },
    [persist]
  );

  const register = useCallback(
    async (payload) => {
      const data = await apiRequest("/users/signup", { method: "POST", body: payload });
      persist(data.data.token, data.data.user);
      return data.data.user;
    },
    [persist]
  );

  const refreshUser = useCallback(async () => {
    if (!token) return null;
    const data = await apiRequest("/users/profile-data", { token });
    persist(token, data.data.user);
    return data.data.user;
  }, [token, persist]);

  const updateToken = useCallback(
    (nextToken) => {
      persist(nextToken, user);
    },
    [persist, user]
  );

  const value = useMemo(
    () => ({ token, user, loading, login, register, logout, refreshUser, updateToken }),
    [token, user, loading, login, register, logout, refreshUser, updateToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
