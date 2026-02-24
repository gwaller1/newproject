"use client";

/* src/components/auth/AuthContext.tsx */

import {
  createContext, useContext, useState, useCallback,
  useEffect, type ReactNode,
} from "react";

export type UserRole = "admin" | "member";

export type AuthUser = {
  id:        string;
  firstName: string;
  lastName:  string;
  email:     string;
  role:      UserRole;
};

type AuthContextValue = {
  user:            AuthUser | null;
  isAdmin:         boolean;
  isMember:        boolean;
  isLoading:       boolean;
  /** Which view is being rendered — admin can preview member view */
  viewAs:          UserRole;
  setViewAs:       (role: UserRole) => void;
  /** Session expired flag — triggers ReAuthModal */
  sessionExpired:  boolean;
  login:           (email: string, password: string) => Promise<{ error?: string }>;
  logout:          () => void;
  changePassword:  (current: string, next: string) => Promise<{ error?: string }>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Stub users ───────────────────────────────────────────────────────────────

const STUB_USERS: Record<string, { user: AuthUser; password: string }> = {
  "admin@clubmanager.ie": {
    password: "admin123",
    user: {
      id: "admin-1", firstName: "Pádraig", lastName: "Ó'Brien",
      email: "admin@clubmanager.ie", role: "admin",
    },
  },
  "laura.doherty@example.com": {
    password: "member123",
    user: {
      id: "m9", firstName: "Laura", lastName: "Doherty",
      email: "laura.doherty@example.com", role: "member",
    },
  },
};

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,           setUser]           = useState<AuthUser | null>(null);
  const [viewAs,         setViewAs]         = useState<UserRole>("admin");
  const [isLoading,      setIsLoading]      = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  // On mount, rehydrate from sessionStorage (stub — replace with real token check)
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("club_auth_user");
      if (stored) {
        const parsed = JSON.parse(stored) as AuthUser;
        setUser(parsed);
        setViewAs(parsed.role === "admin" ? "admin" : "member");
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (
    email: string,
    password: string,
  ): Promise<{ error?: string }> => {
    // Stub — replace body with real auth call e.g. supabase.auth.signInWithPassword
    await new Promise((r) => setTimeout(r, 600)); // simulate network

    const entry = STUB_USERS[email.toLowerCase().trim()];
    if (!entry || entry.password !== password) {
      return { error: "Incorrect email or password." };
    }

    setUser(entry.user);
    setViewAs(entry.user.role === "admin" ? "admin" : "member");
    setSessionExpired(false);
    sessionStorage.setItem("club_auth_user", JSON.stringify(entry.user));
    return {};
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setViewAs("member");
    setSessionExpired(false);
    sessionStorage.removeItem("club_auth_user");
  }, []);

  const changePassword = useCallback(async (
    current: string,
    next: string,
  ): Promise<{ error?: string }> => {
    // Stub — replace with real password change call
    await new Promise((r) => setTimeout(r, 600));

    if (!user) return { error: "Not authenticated." };

    const entry = STUB_USERS[user.email];
    if (entry?.password !== current) {
      return { error: "Current password is incorrect." };
    }
    if (next.length < 8) {
      return { error: "New password must be at least 8 characters." };
    }

    // In the stub we don't actually mutate — just resolve successfully
    return {};
  }, [user]);

  return (
    <AuthContext.Provider value={{
      user, isAdmin: user?.role === "admin", isMember: user?.role === "member",
      isLoading, viewAs, setViewAs,
      sessionExpired,
      login, logout, changePassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}