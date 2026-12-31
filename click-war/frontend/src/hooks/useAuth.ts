import { useCallback, useEffect, useState } from "react";
import type { AuthResponse, UserProfile } from "../types";

const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const TOKEN_KEY = "cosmic_clicker_token_v1";

function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function setStoredToken(token?: string) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function postAuth(path: string, body: Record<string, unknown>): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || "Authentication failed.");
  }
  return data as AuthResponse;
}

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Hydrate current user from backend session / token
  useEffect(() => {
    let cancelled = false;

    async function fetchMe() {
      const token = getStoredToken();
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        if (!res.ok) {
          if (!cancelled) setUser(null);
          return;
        }

        const data = (await res.json()) as { user?: UserProfile } | UserProfile;
        const resolvedUser = "user" in data && data.user ? data.user : (data as UserProfile);
        if (!cancelled) setUser(resolvedUser);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchMe();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<string | null> => {
    try {
      const data = await postAuth("/api/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });
      setStoredToken(data.token);
      setUser(data.user);
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : "Login failed.";
    }
  }, []);

  const signUp = useCallback(
    async (username: string, email: string, password: string): Promise<string | null> => {
      try {
        const data = await postAuth("/api/auth/register", {
          username: username.trim(),
          email: email.trim().toLowerCase(),
          password,
        });
        setStoredToken(data.token);
        setUser(data.user);
        return null;
      } catch (err) {
        return err instanceof Error ? err.message : "Sign up failed.";
      }
    },
    []
  );

  // Exchanges Google ID token (credential) with your backend
  const loginWithGoogle = useCallback(async (credential: string): Promise<string | null> => {
    try {
      const data = await postAuth("/api/auth/google", { credential });
      setStoredToken(data.token);
      setUser(data.user);
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : "Google sign-in failed.";
    }
  }, []);

  const logout = useCallback(async () => {
    const token = getStoredToken();
    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch {
      // Ignore network errors on logout
    } finally {
      setStoredToken(undefined);
      setUser(null);
    }
  }, []);

  return { user, loading, login, signUp, loginWithGoogle, logout };
}