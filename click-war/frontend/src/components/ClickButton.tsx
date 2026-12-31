import type React from "react";
import type { FloatingText } from "../types";

interface ClickButtonProps {
  pulse: boolean;
  floatingTexts: FloatingText[];
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export function ClickButton({ pulse, floatingTexts, onClick }: ClickButtonProps) {
  return (
    <div className="relative flex items-center justify-center py-4">
      <button
        type="button"
        onClick={onClick}
        className={`relative h-56 w-56 sm:h-64 sm:w-64 rounded-full bg-gradient-to-br from-indigo-400 via-purple-400 to-sky-300 text-slate-950 font-extrabold tracking-widest shadow-[0_0_70px_rgba(168,85,247,0.55)] hover:brightness-105 active:scale-95 transition-transform duration-100 flex flex-col items-center justify-center gap-2 cursor-pointer select-none ${
          pulse ? "scale-[0.97]" : "scale-100"
        }`}
      >
        <span className="text-4xl">⚡</span>
        <span className="text-xl">CLICK!</span>

        {floatingTexts.map((ft) => (
          <span
            key={ft.id}
            style={{ left: ft.x, top: ft.y }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-lg font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] animate-bounce"
          >
            {ft.value}
          </span>
        ))}
      </button>
    </div>
  );
}