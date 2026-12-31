import { useCallback } from "react";

export function useSoundEffects(muted: boolean) {
  const playTone = useCallback(
    (freq = 540, durationSec = 0.07, gainPeak = 0.06) => {
      if (muted || typeof window === "undefined") return;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(
        freq * 1.45,
        ctx.currentTime + durationSec * 0.85
      );

      gain.gain.setValueAtTime(gainPeak, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationSec + 0.005);

      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, (durationSec + 0.08) * 1000);
    },
    [muted]
  );

  return { playTone };
}