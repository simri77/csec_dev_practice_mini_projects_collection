import { formatCompact } from "../hooks/useGameEngine";
import type { GameMetrics, GameState } from "../types";

interface ScorePanelProps {
  state: GameState;
  metrics: GameMetrics;
}

export function ScorePanel({ state, metrics }: ScorePanelProps) {
  return (
    <div className="w-full rounded-2xl border border-purple-400/25 bg-[#170e2e]/85 p-5 shadow-[0_0_45px_-12px_rgba(168,85,247,0.45)]">
      <div className="rounded-xl border border-purple-400/35 bg-[#0c061a] py-6 px-4 text-center shadow-[0_0_35px_rgba(192,132,252,0.22)]">
        <div className="text-5xl sm:text-6xl font-bold tracking-tight text-sky-400">
          {formatCompact(state.score)}
        </div>
      </div>

      <p className="mt-3 text-center text-sm italic text-slate-300/85">
        {metrics.journeyLabel}
      </p>

      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricTile
          label="Total Clicks"
          value={formatCompact(state.totalClicks)}
          color="text-fuchsia-300"
        />
        <MetricTile
          label="Per Second"
          value={`${formatCompact(metrics.perSecond)}/s`}
          color="text-cyan-300"
        />
        <MetricTile
          label="Multiplier"
          value={`×${metrics.multiplier.toFixed(1)}`}
          color="text-purple-300"
        />
        <MetricTile
          label="High Score"
          value={formatCompact(state.highScore)}
          color="text-amber-300"
        />
      </div>
    </div>
  );
}

function MetricTile({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-center">
      <div className={`text-lg font-bold ${color}`}>{value}</div>
      <div className="mt-0.5 text-[11px] text-slate-400">{label}</div>
    </div>
  );
}