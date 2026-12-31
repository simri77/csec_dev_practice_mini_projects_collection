import type { UserProfile } from "../types";

interface TopBarProps {
  user: UserProfile | null;
  muted: boolean;
  onOpenAuth: (mode: "login" | "signin") => void;
  onLogout: () => void;
  onToggleMute: () => void;
  onReset: () => void;
}

export function TopBar({
  user,
  muted,
  onOpenAuth,
  onLogout,
  onToggleMute,
  onReset,
}: TopBarProps) {
  return (
    <header className="w-full flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#0d071d]/80 backdrop-blur-md">
      <div className="flex items-center gap-2.5 text-purple-200 font-semibold tracking-wide">
        <span className="text-fuchsia-400 text-lg">✦</span>
        <span>Cosmic Clicker</span>
      </div>

      <div className="flex items-center gap-2">
        {user ? (
          <>
            <span className="hidden sm:inline text-xs text-purple-200/90 px-2.5 py-1.5 rounded-lg bg-purple-500/15 border border-purple-400/25">
              {user.username}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="h-9 px-3 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition cursor-pointer"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="h-9 px-3 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth("signin")}
              className="h-9 px-3 rounded-lg bg-purple-500/25 border border-purple-400/40 hover:bg-purple-500/35 text-xs font-medium text-purple-100 transition cursor-pointer"
            >
              Sign In
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? "Unmute sound" : "Mute sound"}
          className="h-9 w-9 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 transition cursor-pointer"
        >
          {muted ? "🔇" : "🔊"}
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset game"
          title="Reset progress"
          className="h-9 w-9 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 transition cursor-pointer"
        >
          ↺
        </button>
      </div>
    </header>
  );
}