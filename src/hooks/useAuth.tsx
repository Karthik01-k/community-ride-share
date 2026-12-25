import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { api, ApiUser, getToken, setToken } from "@/lib/api";

export type LoginRole = "passenger" | "driver" | "admin";

interface AuthContextValue {
  user: ApiUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, expectedRole?: LoginRole) => Promise<ApiUser>;
  register: (
    name: string,
    email: string,
    password: string,
    phone?: string,
    role?: "passenger" | "driver"
  ) => Promise<ApiUser>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { user } = await api.auth.me();
      setUser(user);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string, expectedRole?: LoginRole) => {
    const { token, user } = await api.auth.login({ email, password, expectedRole });
    setToken(token);
    setUser(user);
    return user;
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    phone?: string,
    role: "passenger" | "driver" = "passenger"
  ) => {
    const { token, user } = await api.auth.register({ name, email, password, phone, role });
    setToken(token);
    setUser(user);
    return user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
