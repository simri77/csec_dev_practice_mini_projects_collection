import { formatCompact } from "../hooks/useGameEngine";
import type { GameMetrics, GameState } from "../types";

interface StatisticsPanelProps {
  state: GameState;
  metrics: GameMetrics;
}

export function StatisticsPanel({ state, metrics }: StatisticsPanelProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#170e2e]/85 p-5 backdrop-blur-md">
      <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2 mb-4">
        <span className="text-rose-400">📊</span>
        Statistics
      </h2>

      <dl className="space-y-2.5 text-sm">
        <StatRow
          label="Click Power:"
          value={`${metrics.baseClickPower} × ${metrics.multiplier.toFixed(1)}`}
        />
        <StatRow label="Auto Clickers:" value={String(state.autoClickers)} />
        <StatRow
          label="Clicks Per Second:"
          value={formatCompact(metrics.perSecond)}
        />
        <StatRow label="Prestige Level:" value={String(state.prestigeLevel)} />
        <StatRow
          label="Lifetime Clicks:"
          value={formatCompact(state.lifetimeClicks)}
        />
      </dl>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-slate-400">{label}</dt>
      <dd className="font-medium text-slate-100">{value}</dd>
    </div>
  );
}