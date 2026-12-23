"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, apiFetch } from "@/lib/api";
import { signInWithGooglePopup } from "@/lib/firebase";
import type { Role, User } from "@/lib/types";

export function roleHomePath(role: Role): string {
  if (role === "ADMIN") return "/dashboard/admin";
  if (role === "OWNER") return "/dashboard/owner";
  return "/dashboard/player";
}

/** Open-redirect guard: only allow same-origin relative paths like /dashboard/owner/turfs. */
export function safeRedirectPath(raw: string | null | undefined, fallback: string): string {
  if (!raw) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  return raw;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (input: { email: string; password: string }) => Promise<User>;
  register: (input: { name: string; email: string; password: string; role: "PLAYER" | "OWNER" }) => Promise<User>;
  googleLogin: () => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_QUERY_KEY = ["auth", "me"] as const;

function AuthProviderInner({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  const { data: user = null, isLoading } = useQuery<User | null>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await apiFetch<{ user: User }>("/api/auth/me");
        return res.data.user;
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          return null;
        }
        throw err;
      }
    },
    retry: false,
    staleTime: 60_000,
  });

  const login = useCallback(
    async (input: { email: string; password: string }) => {
      const res = await apiFetch<{ user: User }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(input),
      });
      queryClient.setQueryData(AUTH_QUERY_KEY, res.data.user);
      return res.data.user;
    },
    [queryClient],
  );

  const register = useCallback(
    async (input: { name: string; email: string; password: string; role: "PLAYER" | "OWNER" }) => {
      const res = await apiFetch<{ user: User }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(input),
      });
      queryClient.setQueryData(AUTH_QUERY_KEY, res.data.user);
      return res.data.user;
    },
    [queryClient],
  );

  const googleLogin = useCallback(async () => {
    const idToken = await signInWithGooglePopup();
    const res = await apiFetch<{ user: User }>("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ idToken }),
    });
    queryClient.setQueryData(AUTH_QUERY_KEY, res.data.user);
    return res.data.user;
  }, [queryClient]);

  const logout = useCallback(async () => {
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    queryClient.setQueryData(AUTH_QUERY_KEY, null);
    queryClient.clear();
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
  }, [queryClient]);

  return (
    <AuthContext.Provider value={{ user, loading: isLoading, login, register, googleLogin, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AppProviders");
  return ctx;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProviderInner>{children}</AuthProviderInner>
    </QueryClientProvider>
  );
}
