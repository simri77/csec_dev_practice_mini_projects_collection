import { useEffect, useRef, useState } from "react";
import type React from "react";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: Record<string, string | number>
          ) => void;
        };
      };
    };
  }
}

interface AuthModalProps {
  open: boolean;
  initialMode?: "login" | "signin";
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<string | null>;
  onSignUp: (username: string, email: string, password: string) => Promise<string | null>;
  onGoogleAuth: (credential: string) => Promise<string | null>;
}

export function AuthModal({
  open,
  initialMode = "login",
  onClose,
  onLogin,
  onSignUp,
  onGoogleAuth,
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signin">(initialMode);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode, open]);

  useEffect(() => {
    if (!open || !googleBtnRef.current) return;
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const googleId = window.google?.accounts?.id;
    if (!clientId || !googleId) return;

    googleBtnRef.current.innerHTML = "";
    googleId.initialize({
      client_id: clientId,
      callback: async (response) => {
        if (!response.credential) {
          setError("Google did not return a credential.");
          return;
        }
        setSubmitting(true);
        setError(null);
        const err = await onGoogleAuth(response.credential);
        setSubmitting(false);
        if (err) {
          setError(err);
          return;
        }
        onClose();
      },
    });

    googleId.renderButton(googleBtnRef.current, {
      theme: "filled_black",
      size: "large",
      width: 360,
      text: mode === "login" ? "signin_with" : "signup_with",
    });
  }, [open, mode, onClose, onGoogleAuth]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const err =
      mode === "login"
        ? await onLogin(email, password)
        : await onSignUp(username, email, password);

    setSubmitting(false);
    if (err) {
      setError(err);
      return;
    }

    setUsername("");
    setEmail("");
    setPassword("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-purple-400/30 bg-[#170e2e] p-6 shadow-[0_0_60px_rgba(168,85,247,0.35)]">
        <div className="flex items-center justify-between mb-5">
          <div className="flex gap-2 rounded-xl bg-[#0c061a] p-1 border border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                mode === "login" ? "bg-purple-500/30 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                mode === "signin" ? "bg-purple-500/30 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Sign In
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="h-8 w-8 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signin" && (
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Commander Name</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="NovaPilot"
                className="w-full rounded-xl border border-white/15 bg-[#0c061a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="pilot@cosmic.io"
              className="w-full rounded-xl border border-white/15 bg-[#0c061a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/15 bg-[#0c061a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-linear-to-r from-indigo-400 via-purple-400 to-sky-300 py-2.5 text-sm font-bold text-slate-950 hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
          >
            {submitting ? "Connecting..." : mode === "login" ? "Login" : "Create Account & Sign In"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-white/10" />
          <span>or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <div className="flex justify-center">
          <div ref={googleBtnRef} />
        </div>
      </div>
    </div>
  );
}