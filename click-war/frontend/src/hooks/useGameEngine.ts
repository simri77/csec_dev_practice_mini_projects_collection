import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import type { FloatingText, GameMetrics, GameState } from "../types";
import { useSoundEffects } from "./useSoundEffects";

export const PRESTIGE_THRESHOLD = 1_000_000;

const INITIAL_STATE: GameState = {
  score: 0,
  totalClicks: 0,
  lifetimeClicks: 0,
  highScore: 0,
  clickPowerLevel: 1,
  autoClickers: 0,
  prestigeLevel: 0,
  muted: false,
};

export function formatCompact(num: number): string {
  if (num < 1000) return Math.floor(num).toLocaleString();
  const units = ["", "K", "M", "B", "T", "Qa"];
  const tier = Math.min(units.length - 1, Math.floor(Math.log10(num) / 3));
  const scaled = num / Math.pow(10, tier * 3);
  return `${scaled.toFixed(scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2)}${units[tier]}`;
}

function getJourneyLabel(lifetimeClicks: number): string {
  if (lifetimeClicks === 0) return "Start your journey";
  if (lifetimeClicks < 100) return "Spark in the void";
  if (lifetimeClicks < 1_000) return "Nebula drifter";
  if (lifetimeClicks < 10_000) return "Starlight weaver";
  if (lifetimeClicks < 100_000) return "Supernova architect";
  return "Cosmic sovereign";
}

function loadGameState(key: string): GameState {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return INITIAL_STATE;
    return { ...INITIAL_STATE, ...JSON.parse(saved) };
  } catch {
    return INITIAL_STATE;
  }
}

export function useGameEngine(userId?: string) {
  const storageKey = `cosmic_clicker_save_v1_${userId ?? "guest"}`;

  const [state, setState] = useState<GameState>(() => loadGameState(storageKey));
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [pulse, setPulse] = useState(false);
  const floatIdRef = useRef(0);
  const hydratedKeyRef = useRef(storageKey);

  const { playTone } = useSoundEffects(state.muted);

  // Reload save when switching between guest and a signed-in user
  useEffect(() => {
    if (hydratedKeyRef.current === storageKey) return;
    hydratedKeyRef.current = storageKey;
    setState(loadGameState(storageKey));
  }, [storageKey]);

  const metrics: GameMetrics = useMemo(() => {
    const multiplier = Number((1 + state.prestigeLevel * 0.5).toFixed(1));
    const baseClickPower = state.clickPowerLevel;
    const clickValue = baseClickPower * multiplier;
    const perSecond = state.autoClickers * multiplier;
    const clickPowerCost = Math.floor(10 * Math.pow(1.45, state.clickPowerLevel - 1));
    const autoClickerCost = Math.floor(10 * Math.pow(1.38, state.autoClickers));
    const canPrestige = state.lifetimeClicks >= PRESTIGE_THRESHOLD;

    return {
      multiplier,
      baseClickPower,
      clickValue,
      perSecond,
      clickPowerCost,
      autoClickerCost,
      canPrestige,
      journeyLabel: getJourneyLabel(state.lifetimeClicks),
    };
  }, [state.autoClickers, state.clickPowerLevel, state.lifetimeClicks, state.prestigeLevel]);

  // Persist save
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, storageKey]);

  // Auto-clicker tick
  useEffect(() => {
    if (metrics.perSecond <= 0) return;

    const interval = window.setInterval(() => {
      setState((prev) => {
        const gain = prev.autoClickers * (1 + prev.prestigeLevel * 0.5);
        const nextScore = prev.score + gain;
        return {
          ...prev,
          score: nextScore,
          highScore: Math.max(prev.highScore, nextScore),
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [metrics.perSecond]);

  const handleMainClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const id = ++floatIdRef.current;

      playTone(520 + Math.min(state.clickPowerLevel * 12, 400));
      setPulse(true);
      window.setTimeout(() => setPulse(false), 110);

      const label = `+${formatCompact(metrics.clickValue)}`;
      setFloatingTexts((prev) => [...prev.slice(-14), { id, x, y, value: label }]);
      window.setTimeout(() => {
        setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
      }, 700);

      setState((prev) => {
        const mult = 1 + prev.prestigeLevel * 0.5;
        const gain = prev.clickPowerLevel * mult;
        const nextScore = prev.score + gain;
        return {
          ...prev,
          score: nextScore,
          totalClicks: prev.totalClicks + 1,
          lifetimeClicks: prev.lifetimeClicks + 1,
          highScore: Math.max(prev.highScore, nextScore),
        };
      });
    },
    [metrics.clickValue, playTone, state.clickPowerLevel]
  );

  const buyClickPower = useCallback(() => {
    if (state.score < metrics.clickPowerCost) return;
    playTone(720);
    setState((prev) => ({
      ...prev,
      score: prev.score - metrics.clickPowerCost,
      clickPowerLevel: prev.clickPowerLevel + 1,
    }));
  }, [metrics.clickPowerCost, playTone, state.score]);

  const buyAutoClicker = useCallback(() => {
    if (state.score < metrics.autoClickerCost) return;
    playTone(660);
    setState((prev) => ({
      ...prev,
      score: prev.score - metrics.autoClickerCost,
      autoClickers: prev.autoClickers + 1,
    }));
  }, [metrics.autoClickerCost, playTone, state.score]);

  const handlePrestige = useCallback(() => {
    if (!metrics.canPrestige) return;
    playTone(880);
    setState((prev) => ({
      ...prev,
      score: 0,
      totalClicks: 0,
      clickPowerLevel: 1,
      autoClickers: 0,
      prestigeLevel: prev.prestigeLevel + 1,
    }));
  }, [metrics.canPrestige, playTone]);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const resetGame = useCallback(() => {
    if (!window.confirm("Reset all Cosmic Clicker progress?")) return;
    localStorage.removeItem(storageKey);
    setState(INITIAL_STATE);
  }, [storageKey]);

  return {
    state,
    metrics,
    floatingTexts,
    pulse,
    handleMainClick,
    buyClickPower,
    buyAutoClicker,
    handlePrestige,
    toggleMute,
    resetGame,
  };
}