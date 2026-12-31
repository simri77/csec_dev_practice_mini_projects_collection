interface TopBarProps {
  muted: boolean;
  onToggleMute: () => void;
  onReset: () => void;
}

export function TopBar({ muted, onToggleMute, onReset }: TopBarProps) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0d071d]/70 backdrop-blur-md">
      <div className="flex items-center gap-2.5 text-purple-200 font-semibold tracking-wide">
        <span className="text-fuchsia-400 text-lg">✦</span>
        <span>Cosmic Clicker</span>
      </div>

      <div className="flex items-center gap-2">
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