import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { apiService, setForbiddenHandler, setUnauthorizedHandler, type UserProfile } from "@/services/api";

export type AuthUser = {
  id: number;
  email: string;
  fullName: string;
  role: "USER" | "COMPANION";
  imageUrl?: string | null;
};

type AuthContextValue = {
  user: AuthUser | null;
  isReady: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function mapProfile(p: UserProfile): AuthUser {
  return {
    id: p.id,
    email: p.email,
    fullName: p.fullName,
    role: p.role as AuthUser["role"],
    imageUrl: p.imageUrl,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/", { replace: true });
  }, [navigate]);

  const login = useCallback((token: string, u: AuthUser) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      return;
    }
    const profile = await apiService.getMe();
    const next = mapProfile(profile);
    setUser(next);
    localStorage.setItem("user", JSON.stringify(next));
  }, []);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("token");
      const raw = localStorage.getItem("user");
      if (!token || !raw) {
        setIsReady(true);
        return;
      }
      try {
        setUser(JSON.parse(raw) as AuthUser);
        const profile = await apiService.getMe();
        const next = mapProfile(profile);
        setUser(next);
        localStorage.setItem("user", JSON.stringify(next));
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setIsReady(true);
      }
    };
    void init();
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      const p = typeof window !== "undefined" ? window.location.pathname : "";
      if (p !== "/login" && p !== "/register") {
        navigate("/login", { replace: true });
      }
    });
    setForbiddenHandler((msg) => {
      toast.error(msg);
    });
    return () => {
      setUnauthorizedHandler(null);
      setForbiddenHandler(null);
    };
  }, [navigate]);

  const value = useMemo(
    () => ({
      user,
      isReady,
      login,
      logout,
      refreshProfile,
    }),
    [user, isReady, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
